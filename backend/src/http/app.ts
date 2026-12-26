import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { backupRootFor, createBackup, verifyBackup, restoreBackupToTestCopy, InvalidBackupError } from "../backup/service.ts";
import type { AuthService } from "../auth/service.ts";
import { AuthError, InvalidCredentialsError, ValidationError } from "../auth/errors.ts";
import { ACTIVE_ROLES, type ActiveRole, type Role, type SessionStore, type SessionUser } from "../auth/session.ts";
import { CatalogError, ForbiddenError } from "../catalog/errors.ts";
import type { CatalogService } from "../catalog/service.ts";
import type {
  Actor,
  CreateCategoryInput,
  CreateProductInput,
  CreateSupplierInput,
  UpdateProductInput,
} from "../catalog/types.ts";
import {
  createLoginRateLimiter,
  DEFAULT_LOGIN_IP_MAX_ATTEMPTS,
  LoginRateLimitError,
  type LoginRateLimiter,
} from "../security/loginRateLimiter.ts";
import type { SecurityLogger } from "../security/securityLog.ts";
import type { ShiftService } from "../shift/service.ts";
import { ShiftError } from "../shift/errors.ts";
import { CheckoutError } from "../checkout/errors.ts";
import type {
  CheckoutService,
  createAllocationCandidateService,
  createCheckoutCandidateService,
  createCreditCandidateService,
  createMemberCandidateService,
} from "../checkout/service.ts";
import { PrintError } from "../print/errors.ts";
import type { PrintService } from "../print/service.ts";
import type { createDemoConfigManager } from "../sync/sheetsDemoConfig.ts";
import type { SheetsSyncService } from "../sync/sheetsSync.ts";
import type { MemberBillingSummaryRow, ReportService } from "../reports/service.ts";
import type { createExcelSync } from "../reports/excelSync.ts";
import { InventoryError } from "../inventory/errors.ts";
import type { AdjustmentService, InventoryCandidateService } from "../inventory/adjustments.ts";
import { ReceivingError } from "../receiving/errors.ts";
import type { ReceivingService } from "../receiving/service.ts";

/**
 * Server HTTP loopback dengan dependensi nol. Ini adapter tipis, bukan
 * pengganti Express: TECH_STACK.md mencantumkan Express sebagai kandidat
 * (DEC-010) dan mengizinkan revisi. Adapter ini menjalankan aturan yang sama
 * (JSON, batas ukuran, Host/Origin loopback, sesi, RBAC per handler) agar
 * TASK-009 bisa diuji end-to-end tanpa dependensi native/CDN.
 */

export type HttpAppOptions = {
  backupDbPath?: string;
  verifyBackupForListing?: typeof verifyBackup;
  backupEnv?: NodeJS.ProcessEnv;
  auth: AuthService;
  sessions: SessionStore;
  securityLog: SecurityLogger;
  /** Service katalog TASK-010; bila tidak diisi, route katalog tidak aktif. */
  catalog?: CatalogService;
  /** Service shift TASK-014; bila tidak diisi, route shift tidak aktif. */
  shift?: ShiftService;
  /** Service checkout TASK-016; bila tidak diisi, route checkout tidak aktif. */
  checkout?: CheckoutService;
  /** Service kandidat V2-WP-027 (split CASH+QRIS & validator EDC manual); gate BIZ-25 fail-closed. */
  checkoutCandidate?: ReturnType<typeof createCheckoutCandidateService>;
  /** Service kandidat V2-WP-030 (master member & identifikasi); gate BIZ-12 fail-closed. */
  memberCandidate?: ReturnType<typeof createMemberCandidateService>;
  /** Service kandidat V2-WP-032 (alokasi bulanan member); gate BIZ-13 fail-closed. */
  allocationCandidate?: ReturnType<typeof createAllocationCandidateService>;
  /** Service kandidat V2-WP-033 (kredit, piutang, pelunasan); gate BIZ-15 fail-closed. */
  creditCandidate?: ReturnType<typeof createCreditCandidateService>;
  /** Rekap tagihan member kandidat V2-WP-033 (query database); gate BIZ-15 fail-closed. */
  memberBillingSummary?: (
    actor: SessionUser,
    filter: { memberId?: number; periodKey?: string; onlyOutstanding?: boolean },
  ) => MemberBillingSummaryRow[];
  /** Laporan pembayaran: ADMIN semua, CASHIER transaksi sendiri. */
  reports?: ReportService;
  excelSync?: ReturnType<typeof createExcelSync>;
  /** Service struk/cetak ulang TASK-021; POST hanya CASHIER pemilik sale. */
  print?: PrintService;
  /** Service penerimaan barang TASK-025; ADMIN saja. */
  receiving?: ReceivingService;
  /** Koreksi stok TASK-039; ADMIN, kunci retry dan audit atomik. */
  adjustments?: AdjustmentService;
  /** Service kandidat V2-WP-025 (batch, expiry, stock opname); gate BIZ-11 fail-closed. */
  inventoryCandidate?: InventoryCandidateService;
  /** Sinkronisasi penjualan ke Google Sheets (Ide #10); opsional & tidak menghambat checkout. */
  sheetsSync?: SheetsSyncService;
  sheetsConfig?: ReturnType<typeof createDemoConfigManager>;
  /** Direktori build frontend (mis. resources/frontend/dist) untuk sajikan same-origin. */
  staticDir?: string;
  loginRateLimiter?: LoginRateLimiter;
  loginIpRateLimiter?: LoginRateLimiter;
  now?: () => number;
  maxBodyBytes?: number;
};

/**
 * V2-WP-015 — pemeriksaan peran global, terpisah dari izin per route.
 * STOCK_CREW adalah identifier yang dikenal aplikasi, tetapi bukan peran aktif;
 * meskipun suatu route kelak mencantumkannya atau tidak menyebut daftar role,
 * guard global tetap menolak.
 */
export function isRoleGloballyAllowed(role: Role): boolean {
  return ACTIVE_ROLES.includes(role as ActiveRole);
}

export type RouteAccessDecision = "ALLOW" | "AUTH_REQUIRED" | "FORBIDDEN";

export function authorizeRoute(
  actor: { role: Role } | null,
  route: { roles: readonly Role[] | null; authenticated?: boolean },
): RouteAccessDecision {
  const requiresAuth = route.roles !== null || route.authenticated === true;
  if (!requiresAuth) {
    return "ALLOW";
  }
  if (!actor) {
    return "AUTH_REQUIRED";
  }
  if (!isRoleGloballyAllowed(actor.role)) {
    return "FORBIDDEN";
  }
  if (route.roles !== null && !route.roles.includes(actor.role)) {
    return "FORBIDDEN";
  }
  return "ALLOW";
}

type RequestContext = {
  requestId: string;
  method: string;
  pathname: string;
  searchParams: URLSearchParams;
  headers: IncomingMessage["headers"];
  remoteAddress: string;
  token: string | null;
  actor: SessionUser | null;
  params: Record<string, string>;
  body: unknown;
};

type HandlerResult = { status?: number; data?: unknown };
type Handler = (ctx: RequestContext) => unknown;
type Route = {
  method: string;
  pattern: RegExp;
  roles: readonly Role[] | null;
  authenticated?: boolean;
  handler: Handler;
};

const LOOPBACK_HOST = /^(?:127\.0\.0\.1|localhost)(?::\d+)?$/i;
const LOOPBACK_ORIGIN = /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/i;

const STATIC_CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
};

function tryServeStatic(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
  staticRoot: string,
): boolean {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return false;
  }
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  if (decodedPath.includes("\0") || decodedPath.includes("\\")) {
    return false;
  }
  const relative = decodedPath === "/" ? "index.html" : decodedPath.replace(/^\/+/, "");
  if (relative.length === 0 || relative.split("/").some((part) => part === "..")) {
    return false;
  }
  const candidate = path.resolve(staticRoot, relative);
  if (candidate !== staticRoot && !candidate.startsWith(`${staticRoot}${path.sep}`)) {
    return false;
  }
  let realTarget: string;
  try {
    realTarget = realpathSync(candidate);
  } catch {
    return false;
  }
  if (realTarget !== staticRoot && !realTarget.startsWith(`${staticRoot}${path.sep}`)) {
    return false;
  }
  if (!statSync(realTarget).isFile()) {
    return false;
  }
  const ext = path.extname(realTarget).toLowerCase();
  const contentType = STATIC_CONTENT_TYPES[ext];
  if (!contentType) {
    return false;
  }
  const content = readFileSync(realTarget);
  res.statusCode = 200;
  res.setHeader("Content-Type", contentType);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  if (ext === ".html") {
    res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  }
  res.end(req.method === "HEAD" ? undefined : content);
  return true;
}

function asObject(value: unknown): Record<string, unknown> {
  if (value === undefined || value === null) {
    return {};
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new ValidationError("Body harus objek JSON.", "body");
  }
  return value as Record<string, unknown>;
}

function extractBearer(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (typeof header !== "string") {
    return null;
  }
  const [scheme, ...rest] = header.split(" ");
  const value = rest.join(" ");
  if (scheme !== "Bearer" || value.length === 0) {
    return null;
  }
  return value;
}

function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers["content-type"] ?? "").toLowerCase();
    if (!contentType.includes("application/json")) {
      reject(new ValidationError("Content-Type harus application/json.", "contentType"));
      return;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    let settled = false;
    let tooLarge = false;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        tooLarge = true;
        if (!settled) {
          settled = true;
          reject(new ValidationError("Permintaan terlalu besar.", "body"));
        }
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (settled) {
        return;
      }
      settled = true;
      if (tooLarge) {
        reject(new ValidationError("Permintaan terlalu besar.", "body"));
        return;
      }
      if (size === 0) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown);
      } catch {
        reject(new ValidationError("JSON tidak valid.", "body"));
      }
    });
    req.on("error", (error) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(payload));
}

function sendError(res: ServerResponse, requestId: string, error: unknown): void {
  if (error instanceof AuthError) {
    if (error.retryAfterSeconds !== null) {
      res.setHeader("Retry-After", String(error.retryAfterSeconds));
    }
    sendJson(res, error.httpStatus, {
      error: {
        code: error.code,
        message: error.message,
        requestId,
        retryable: error.retryable,
      },
    });
    return;
  }
  if (error instanceof CatalogError) {
    // Pesan domain katalog sudah aman (tanpa SQL/stack) dan dipakai UI untuk
    // menampilkan konflik SKU/barcode atau validasi input.
    sendJson(res, error.httpStatus, {
      error: {
        code: error.code,
        message: error.message,
        requestId,
        field: error.field,
        retryable: false,
      },
    });
    return;
  }
  if (error instanceof ShiftError) {
    sendJson(res, error.httpStatus, {
      error: {
        code: error.code,
        message: error.message,
        requestId,
        retryable: false,
      },
    });
    return;
  }
  if (error instanceof CheckoutError) {
    sendJson(res, error.httpStatus, {
      error: {
        code: error.code,
        message: error.message,
        requestId,
        field: error.field,
        retryable: false,
      },
    });
    return;
  }
  if (error instanceof ReceivingError || error instanceof InventoryError) {
    sendJson(res, error.httpStatus, {
      error: {
        code: error.code,
        message: error.message,
        requestId,
        field: error.field,
        retryable: false,
      },
    });
    return;
  }
  if (error instanceof PrintError) {
    sendJson(res, error.httpStatus, {
      error: {
        code: error.code,
        message: error.message,
        requestId,
        retryable: error.retryable,
      },
    });
    return;
  }
  // Detail internal tidak pernah dikirim ke renderer (ERROR_HANDLING.md §1).
  sendJson(res, 500, {
    error: {
      code: "INTERNAL_ERROR",
      message: "Ada gangguan sistem.",
      requestId,
      retryable: false,
    },
  });
}

function catalogQuery(ctx: RequestContext) {
  const rawLimit = ctx.searchParams.get("limit");
  const limit =
    rawLimit === null || rawLimit.trim() === "" ? undefined : Number(rawLimit);
  const rawOffset = ctx.searchParams.get("offset");
  const offset =
    rawOffset === null || rawOffset.trim() === "" ? undefined : Number(rawOffset);
  const includeInactiveRaw = ctx.searchParams.get("includeInactive");
  return {
    query: ctx.searchParams.get("query") ?? undefined,
    barcode: ctx.searchParams.get("barcode") ?? undefined,
    // Parser boolean eksplisit: nilai lain dianggap false, bukan truthy.
    includeInactive: includeInactiveRaw === "true" || includeInactiveRaw === "1",
    limit,
    offset,
  };
}

/**
 * Route katalog tipis di atas service TASK-010. `Actor` diambil dari sesi
 * terverifikasi, bukan body. Endpoint kategori/supplier belum tercantum di
 * API_CONTRACT (TASK-001 K-12); statusnya usulan yang dicatat di laporan
 * TASK-012, bukan kontrak final.
 */
function assertPricingCandidateGate(): void {
  const isLiveDeployment =
    process.env.NODE_ENV === "production" || process.env.POS_DB_PROFILE === "operational";
  if (isLiveDeployment && process.env.POS_BIZ_04_07_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur kandidat harga/pajak/diskon (V2-WP-020) ditahan pada deployment produksi sebelum pengesahan BIZ-04 s.d. BIZ-07.",
    );
  }
}

function assertSupplierPricingGate(): void {
  const isLiveDeployment =
    process.env.NODE_ENV === "production" || process.env.POS_DB_PROFILE === "operational";
  if (isLiveDeployment && process.env.POS_BIZ_04_06_08_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur kandidat penawaran/histori harga supplier (V2-WP-021) ditahan pada deployment produksi sebelum pengesahan BIZ-04 s.d. BIZ-06 & BIZ-08.",
    );
  }
}

function parseOptionalIntParam(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === "") return undefined;
  return Number(raw);
}

function createCatalogRoutes(catalog: CatalogService): Route[] {
  const actorOf = (ctx: RequestContext): Actor => ctx.actor as Actor;
  return [
    {
      method: "GET",
      pattern: /^\/categories$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: catalog.listCategories(actorOf(ctx)) }),
    },
    {
      method: "POST",
      pattern: /^\/categories$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: catalog.createCategory(actorOf(ctx), asObject(ctx.body) as unknown as CreateCategoryInput),
      }),
    },
    {
      method: "GET",
      pattern: /^\/suppliers$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: catalog.listSuppliers(actorOf(ctx)) }),
    },
    {
      method: "POST",
      pattern: /^\/suppliers$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: catalog.createSupplier(actorOf(ctx), asObject(ctx.body) as unknown as CreateSupplierInput),
      }),
    },
    {
      method: "PATCH",
      pattern: /^\/suppliers\/(?<id>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: catalog.renameSupplier(
          actorOf(ctx),
          Number(ctx.params.id),
          asObject(ctx.body) as unknown as CreateSupplierInput,
        ),
      }),
    },
    {
      method: "DELETE",
      pattern: /^\/suppliers\/(?<id>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertSupplierPricingGate();
        return {
          data: catalog.deleteSupplier(actorOf(ctx), Number(ctx.params.id)),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/suppliers\/quotations$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertSupplierPricingGate();
        return {
          status: 201,
          data: catalog.recordSupplierQuotation(actorOf(ctx), asObject(ctx.body)),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/suppliers\/quotations$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertSupplierPricingGate();
        return {
          data: catalog.listSupplierQuotationHistory(actorOf(ctx), {
            supplierId: parseOptionalIntParam(ctx.searchParams.get("supplierId")),
            productId: parseOptionalIntParam(ctx.searchParams.get("productId")),
            unitCode: ctx.searchParams.get("unitCode") ?? undefined,
            fromMs: parseOptionalIntParam(ctx.searchParams.get("fromMs")),
            toMs: parseOptionalIntParam(ctx.searchParams.get("toMs")),
          }),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/suppliers\/quotations\/compare$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertSupplierPricingGate();
        return {
          data: catalog.compareSupplierQuotations(actorOf(ctx), {
            productId: parseOptionalIntParam(ctx.searchParams.get("productId")),
            unitCode: ctx.searchParams.get("unitCode") ?? undefined,
            asOfMs: parseOptionalIntParam(ctx.searchParams.get("asOfMs")),
            fromMs: parseOptionalIntParam(ctx.searchParams.get("fromMs")),
          }),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/products$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: catalog.listProducts(actorOf(ctx), catalogQuery(ctx)) }),
    },
    {
      method: "POST",
      pattern: /^\/products$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: catalog.createProduct(actorOf(ctx), asObject(ctx.body) as unknown as CreateProductInput),
      }),
    },
    {
      method: "PATCH",
      pattern: /^\/products\/(?<id>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: catalog.updateProduct(
          actorOf(ctx),
          Number(ctx.params.id),
          asObject(ctx.body) as unknown as UpdateProductInput,
        ),
      }),
    },
    {
      method: "POST",
      pattern: /^\/products\/(?<id>\d+)\/suppliers$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        const body = asObject(ctx.body);
        if (!Array.isArray(body.supplierIds)) {
          throw new ValidationError("supplierIds harus berupa daftar ID.", "supplierIds");
        }
        return {
          data: catalog.setProductSuppliers(
            actorOf(ctx),
            Number(ctx.params.id),
            body.supplierIds as number[],
          ),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/products\/(?<id>\d+)\/barcodes$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: catalog.addBarcode(
          actorOf(ctx),
          Number(ctx.params.id),
          asObject(ctx.body).barcode as string,
        ),
      }),
    },
    {
      method: "DELETE",
      pattern: /^\/products\/(?<id>\d+)\/barcodes\/(?<barcode>[^/]+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        let barcode: string;
        try {
          barcode = decodeURIComponent(ctx.params.barcode ?? "");
        } catch {
          throw new ValidationError("Barcode pada URL tidak valid.", "barcode");
        }
        return {
          data: catalog.removeBarcode(actorOf(ctx), Number(ctx.params.id), barcode),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/simulate$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return { data: catalog.simulateMarkupVsMargin(actorOf(ctx), asObject(ctx.body)) };
      },
    },
    {
      method: "GET",
      pattern: /^\/pricing\/tax-treatments$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return { data: catalog.listTaxTreatments(actorOf(ctx)) };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/tax-treatments$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return {
          status: 201,
          data: catalog.configureTaxTreatment(actorOf(ctx), asObject(ctx.body)),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/pricing\/proposals$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        const rawProductId = ctx.searchParams.get("productId");
        const productId = rawProductId !== null && rawProductId.trim().length > 0 ? Number(rawProductId) : undefined;
        return { data: catalog.listPriceProposals(actorOf(ctx), productId) };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/proposals$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return {
          status: 201,
          data: catalog.createPriceProposal(actorOf(ctx), asObject(ctx.body)),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/proposals\/(?<id>\d+)\/approve$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return {
          data: catalog.approvePriceProposal(actorOf(ctx), Number(ctx.params.id), asObject(ctx.body)),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/proposals\/(?<id>\d+)\/reject$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return {
          data: catalog.rejectPriceProposal(actorOf(ctx), Number(ctx.params.id), asObject(ctx.body)),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/pricing\/discount-rules$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return { data: catalog.listDiscountRules(actorOf(ctx)) };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/discount-rules$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return {
          status: 201,
          data: catalog.configureDiscountRule(actorOf(ctx), asObject(ctx.body)),
        };
      },
    },
    {
      method: "PATCH",
      pattern: /^\/pricing\/discount-rules\/(?<id>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return {
          data: catalog.updateDiscountRule(
            actorOf(ctx),
            Number(ctx.params.id),
            asObject(ctx.body),
          ),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/pricing\/discount-rules\/evaluate$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => {
        assertPricingCandidateGate();
        return { data: catalog.evaluateCheckoutDiscounts(actorOf(ctx), asObject(ctx.body)) };
      },
    },
  ];
}

/**
 * Route shift TASK-014. `POST /shifts/open` khusus CASHIER (ADMIN ditolak 403,
 * baseline konservatif AUTHORIZATION.md §3/SECURITY.md §4). `GET
 * /shifts/current` mengembalikan shift aktif milik kasir; kasir lain null.
 */
function assertClosingReceiptOperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_17_APPROVED !== "1") {
    throw new ForbiddenError(
      "Struk tutup shift kandidat dinonaktifkan pada profil operasional sampai BIZ-17/VAL-05 disahkan tertulis.",
    );
  }
}

function createShiftRoutes(shift: ShiftService): Route[] {
  const actorOf = (ctx: RequestContext): SessionUser => ctx.actor as SessionUser;
  return [
    {
      method: "POST",
      pattern: /^\/shifts\/open$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({ data: shift.openShift(actorOf(ctx), asObject(ctx.body)) }),
    },
    {
      method: "GET",
      pattern: /^\/shifts\/current$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: shift.getCurrentShift(actorOf(ctx)) }),
    },
    {
      method: "GET",
      pattern: /^\/shifts\/(?<id>\d+)\/close\/preview$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({ data: shift.getClosePreview(actorOf(ctx), Number(ctx.params.id)) }),
    },
    {
      method: "GET",
      pattern: /^\/shifts\/(?<id>\d+)\/close$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({ data: shift.getClosing(actorOf(ctx), Number(ctx.params.id)) }),
    },
    {
      method: "GET",
      pattern: /^\/shifts\/(?<id>\d+)\/close\/receipt$/,
      roles: ["CASHIER"],
      handler: (ctx) => {
        assertClosingReceiptOperationalGate();
        return { data: shift.getClosingReceipt(actorOf(ctx), Number(ctx.params.id)) };
      },
    },
    {
      method: "POST",
      pattern: /^\/shifts\/(?<id>\d+)\/close$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({
        data: shift.closeShift(actorOf(ctx), Number(ctx.params.id), asObject(ctx.body)),
      }),
    },
    // Wiring HTTP minimal V2-WP-036 untuk domain V2-WP-035.
    // Gate operasional BIZ-09 fail-closed & pemisahan tugas ditegakkan di ShiftService.
    // Tidak ada route PUT/PATCH/DELETE karena histori kas bersifat immutable.
    {
      method: "GET",
      pattern: /^\/shifts\/(?<id>\d+)\/cash-ledger$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({
        data: shift.getCashLedgerSummary(actorOf(ctx), Number(ctx.params.id)),
      }),
    },
    {
      method: "POST",
      pattern: /^\/shifts\/(?<id>\d+)\/cash-approvals$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({
        data: shift.requestCashExpenseApproval(actorOf(ctx), {
          ...asObject(ctx.body),
          shiftId: Number(ctx.params.id),
        }),
      }),
    },
    {
      method: "POST",
      pattern: /^\/shifts\/cash-approvals\/(?<approvalId>\d+)\/decision$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: shift.approveCashExpense(
          actorOf(ctx),
          Number(ctx.params.approvalId),
          asObject(ctx.body),
        ),
      }),
    },
    {
      method: "POST",
      pattern: /^\/shifts\/(?<id>\d+)\/cash-movements$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({
        data: shift.recordCashMovement(actorOf(ctx), {
          ...asObject(ctx.body),
          shiftId: Number(ctx.params.id),
        }),
      }),
    },
  ];
}

function createCheckoutRoutes(
  checkout: CheckoutService,
  sheetsSync?: SheetsSyncService,
): Route[] {
  const actorOf = (ctx: RequestContext): SessionUser => ctx.actor as SessionUser;
  return [
    {
      method: "POST",
      pattern: /^\/checkouts\/prepare$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({ data: checkout.prepare(actorOf(ctx), asObject(ctx.body)) }),
    },
    {
      method: "POST",
      pattern: /^\/checkouts\/commit$/,
      roles: ["CASHIER"],
      handler: (ctx) => {
        const actor = actorOf(ctx);
        const result = checkout.commit(actor, asObject(ctx.body));
        if (sheetsSync) {
          try {
            sheetsSync.notifySaleCommitted(result, actor.username);
          } catch {
            // Kegagalan sinkronisasi tidak boleh mengganggu hasil checkout.
          }
        }
        return { data: result };
      },
    },
    {
      method: "GET",
      pattern: /^\/checkouts\/([^/]+)$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => {
        let attemptKey: string;
        try {
          attemptKey = decodeURIComponent(ctx.params["1"] ?? "");
        } catch {
          throw new ValidationError("attemptKey pada URL tidak valid.", "attemptKey");
        }
        return { data: checkout.getStatus(actorOf(ctx), attemptKey) };
      },
    },
  ];
}

function assertReceivingCandidateGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_08_APPROVED !== "1") {
    throw new ForbiddenError(
      "Alur penerimaan kandidat dinonaktifkan pada profil operasional sampai BIZ-08/BIZ-10 disahkan tertulis.",
    );
  }
}

/** Route penerimaan barang TASK-025 + wiring HTTP minimal V2-WP-024 ke V2-WP-023. */
function createReceivingRoutes(receiving: ReceivingService): Route[] {
  return [
    {
      method: "POST",
      pattern: /^\/goods-receipts$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: receiving.receiveGoods(ctx.actor as SessionUser, asObject(ctx.body)),
      }),
    },
    {
      method: "GET",
      pattern: /^\/receiving\/price-history$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertSupplierPricingGate();
        return {
          data: receiving.listPurchasePriceHistory(ctx.actor as SessionUser, {
            supplierId: parseOptionalIntParam(ctx.searchParams.get("supplierId")),
            productId: parseOptionalIntParam(ctx.searchParams.get("productId")),
            unitCode: ctx.searchParams.get("unitCode") ?? undefined,
            fromMs: parseOptionalIntParam(ctx.searchParams.get("fromMs")),
            toMs: parseOptionalIntParam(ctx.searchParams.get("toMs")),
            limit: parseOptionalIntParam(ctx.searchParams.get("limit")),
          }),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/receiving\/drafts$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          status: 201,
          data: receiving.createReceivingDraft(ctx.actor as SessionUser, asObject(ctx.body) as never),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/receiving\/drafts\/(?<id>\d+)\/items\/scan$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.addDraftItemByBarcode(
            ctx.actor as SessionUser,
            Number(ctx.params.id),
            asObject(ctx.body) as never,
          ),
        };
      },
    },
    {
      method: "PUT",
      pattern: /^\/receiving\/drafts\/(?<id>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.updateReceivingDraft(
            ctx.actor as SessionUser,
            Number(ctx.params.id),
            asObject(ctx.body) as never,
          ),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/receiving\/drafts\/(?<id>\d+)\/submit$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.submitReceivingDraft(ctx.actor as SessionUser, Number(ctx.params.id)),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/receiving\/drafts\/(?<id>\d+)\/approve$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.approveReceivingDraft(
            ctx.actor as SessionUser,
            Number(ctx.params.id),
            asObject(ctx.body),
          ),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/receiving\/drafts\/(?<id>\d+)\/commit$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.commitReceivingDraft(
            ctx.actor as SessionUser,
            Number(ctx.params.id),
            asObject(ctx.body),
          ),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/receiving\/history$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.listReceivingHistory(ctx.actor as SessionUser, {
            limit: parseOptionalIntParam(ctx.searchParams.get("limit")),
            supplierId: parseOptionalIntParam(ctx.searchParams.get("supplierId")),
            productId: parseOptionalIntParam(ctx.searchParams.get("productId")),
            fromMs: parseOptionalIntParam(ctx.searchParams.get("fromMs")),
            toMs: parseOptionalIntParam(ctx.searchParams.get("toMs")),
          }),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/receiving\/(?<receiptId>\d+)\/invoices$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.getReceivingInvoices(
            ctx.actor as SessionUser,
            Number(ctx.params.receiptId),
          ),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/receiving\/(?<receiptId>\d+)\/tax-invoice$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          data: receiving.getTaxInvoice(ctx.actor as SessionUser, Number(ctx.params.receiptId)),
        };
      },
    },
    {
      method: "POST",
      pattern: /^\/receiving\/attachments$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        return {
          status: 201,
          data: receiving.attachInvoiceFile(ctx.actor as SessionUser, asObject(ctx.body)),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/receiving\/attachments\/(?<attachmentId>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => {
        assertReceivingCandidateGate();
        const att = receiving.openInvoiceAttachment(
          ctx.actor as SessionUser,
          Number(ctx.params.attachmentId),
        );
        return {
          data: {
            ...att,
            contentBase64: att.contentBytes.toString("base64"),
            contentBytes: undefined,
          },
        };
      },
    },
  ];
}

/** Route laporan QRIS terpisah dari kas; ADMIN saja (DEC-014). */
function createReportRoutes(reports: ReportService): Route[] {
  const requiredBound = (raw: string | null, field: string): number | null => {
    if (raw === null) return null;
    if (raw.trim().length === 0) {
      throw new ValidationError(`${field} wajib diisi.`, field);
    }
    return Number(raw);
  };
  return [
    { method: "GET", pattern: /^\/reports\/excel-sales$/, roles: ["ADMIN"], handler: ctx => ({ data: reports.getExcelSales(ctx.actor as SessionUser) }) },
    {
      method: "GET",
      pattern: /^\/reports\/payments$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: reports.getPaymentReport(ctx.actor as SessionUser) }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/daily$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getDailyReport(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
          shiftId: ctx.searchParams.get("shiftId") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/stock$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getStockReport(ctx.actor as SessionUser, {
          lowStockThreshold: ctx.searchParams.get("lowStockThreshold") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/sales-history$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getDesktopSalesHistory(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
          shiftId: ctx.searchParams.get("shiftId") ?? undefined,
          limit: ctx.searchParams.get("limit") ?? undefined,
          cursorCommittedAtMs: ctx.searchParams.get("cursorCommittedAtMs") ?? undefined,
          cursorSaleId: ctx.searchParams.get("cursorSaleId") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/profit-margin$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getProfitMarginDataset(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
          shiftId: ctx.searchParams.get("shiftId") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/supplier-purchases$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getSupplierPurchasesDataset(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/top-products$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getTopProductsDataset(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
          shiftId: ctx.searchParams.get("shiftId") ?? undefined,
          sortBy: ctx.searchParams.get("sortBy") ?? undefined,
          limit: ctx.searchParams.get("limit") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/membership$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getMembershipAllocationDataset(ctx.actor as SessionUser, {
          periodKey: ctx.searchParams.get("periodKey") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/receivables$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getReceivablesDataset(ctx.actor as SessionUser, {
          periodKey: ctx.searchParams.get("periodKey") ?? undefined,
          onlyOutstanding: ctx.searchParams.get("onlyOutstanding") === "true",
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/operational-finance$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getOperationalFinanceDataset(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
          shiftId: ctx.searchParams.get("shiftId") ?? undefined,
        }),
      }),
    },
    {
      method: "GET",
      pattern: /^\/reports\/desktop\/shift-deposits$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: reports.getShiftDepositsDataset(ctx.actor as SessionUser, {
          startMs: requiredBound(ctx.searchParams.get("start"), "start"),
          endMs: requiredBound(ctx.searchParams.get("end"), "end"),
          shiftId: ctx.searchParams.get("shiftId") ?? undefined,
        }),
      }),
    },
  ];
}

/**
 * Route struk TASK-021. `GET` (baca/repratinjau) boleh ADMIN dan CASHIER,
 * tetapi `POST /print` HANYA CASHIER — sesuai AUTHORIZATION §3/AUTH-07 dan
 * audit TASK-001 K-03. Izin cetak ADMIN masih menunggu keputusan David;
 * jangan dibuka lewat route ini.
 */
function createPrintRoutes(print: PrintService): Route[] {
  const actorOf = (ctx: RequestContext): SessionUser => ctx.actor as SessionUser;
  return [
    {
      method: "GET",
      pattern: /^\/sales\/recent$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => {
        const numParam = (name: string) => {
          const raw = ctx.searchParams.get(name);
          return raw === null || raw.trim() === "" ? undefined : Number(raw);
        };
        return {
          data: print.getRecentSales(actorOf(ctx), {
            startMs: numParam("startMs"),
            endMs: numParam("endMs"),
            limit: numParam("limit"),
            offset: numParam("offset"),
          }),
        };
      },
    },
    {
      method: "GET",
      pattern: /^\/sales\/(?<id>\d+)\/receipt$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: print.getReceipt(actorOf(ctx), Number(ctx.params.id)) }),
    },
    {
      method: "POST",
      pattern: /^\/sales\/(?<id>\d+)\/print$/,
      roles: ["CASHIER"],
      handler: (ctx) => ({ data: print.print(actorOf(ctx), Number(ctx.params.id), ctx.body) }),
    },
    {
      method: "GET",
      pattern: /^\/print\/config$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: print.getPrinterConfig(actorOf(ctx)) }),
    },
    {
      method: "POST",
      pattern: /^\/print\/config$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({ data: print.setPrinterConfig(actorOf(ctx), ctx.body) }),
    },
    {
      method: "POST",
      pattern: /^\/print\/test-slip$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => ({ data: print.printTestSlip(actorOf(ctx)) }),
    },
  ];
}

export function createHttpApp(options: HttpAppOptions): (req: IncomingMessage, res: ServerResponse) => void {
  const maxBodyBytes = options.maxBodyBytes ?? 64 * 1024;
  const staticRoot = options.staticDir ? realpathSync(path.resolve(options.staticDir)) : null;
  const { auth, sessions, securityLog } = options;
  const loginRateLimiter =
    options.loginRateLimiter ?? createLoginRateLimiter({ now: options.now });
  const loginIpRateLimiter =
    options.loginIpRateLimiter ??
    createLoginRateLimiter({
      maxAttempts: DEFAULT_LOGIN_IP_MAX_ATTEMPTS,
      now: options.now,
    });

  const routes: Route[] = [
    {
      method: "GET",
      pattern: /^\/auth\/bootstrap-status$/,
      roles: null,
      handler: () => ({ data: auth.getBootstrapStatus() }),
    },
    {
      method: "POST",
      pattern: /^\/auth\/bootstrap-admin$/,
      roles: null,
      handler: (ctx) => ({
        status: 201,
        data: auth.bootstrapAdmin(asObject(ctx.body) as { username?: unknown; password?: unknown }),
      }),
    },
    {
      method: "POST",
      pattern: /^\/auth\/login$/,
      roles: null,
      handler: (ctx) => {
        const payload = asObject(ctx.body) as { username?: unknown; password?: unknown };
        const normalizedUsername =
          typeof payload.username === "string" ? payload.username.trim().toLowerCase() : "";
        const ipKey = `ip:${ctx.remoteAddress}`;
        const rateLimitKey = `${ctx.remoteAddress}:${normalizedUsername}`;

        try {
          loginIpRateLimiter.assertAllowed(ipKey);
          loginRateLimiter.assertAllowed(rateLimitKey);
        } catch (error) {
          if (error instanceof LoginRateLimitError) {
            securityLog.log({
              action: "ACCESS_DENIED",
              requestId: ctx.requestId,
              username: normalizedUsername.length > 0 ? normalizedUsername : undefined,
              result: "DENIED",
            });
          }
          throw error;
        }

        try {
          const result = auth.login(payload);
          loginRateLimiter.reset(rateLimitKey);
          return { data: result };
        } catch (error) {
          if (error instanceof InvalidCredentialsError || error instanceof ValidationError) {
            loginRateLimiter.recordFailure(rateLimitKey);
            loginIpRateLimiter.recordFailure(ipKey);
          }
          throw error;
        }
      },
    },
    {
      method: "POST",
      pattern: /^\/auth\/password$/,
      roles: ["ADMIN", "CASHIER", "SYSTEM_ADMIN"],
      handler: (ctx) => {
        const actor = ctx.actor as SessionUser;
        const key = `password:${actor.userId}`;
        loginRateLimiter.assertAllowed(key);
        try {
          const data = auth.changePassword(actor, asObject(ctx.body));
          loginRateLimiter.reset(key);
          return { data };
        } catch (error) {
          if (error instanceof ValidationError) loginRateLimiter.recordFailure(key);
          throw error;
        }
      },
    },
    {
      method: "POST",
      pattern: /^\/auth\/logout$/,
      roles: ["ADMIN", "CASHIER", "SYSTEM_ADMIN"],
      handler: (ctx) => ({ data: auth.logout(ctx.actor as SessionUser, ctx.token as string) }),
    },
    {
      method: "GET",
      pattern: /^\/auth\/me$/,
      roles: ["ADMIN", "CASHIER", "SYSTEM_ADMIN"],
      handler: (ctx) => ({ data: auth.me(ctx.actor as SessionUser) }),
    },
    {
      method: "POST",
      pattern: /^\/auth\/recovery\/consume$/,
      roles: null,
      handler: (ctx) => {
        const ipKey = `recovery:${ctx.remoteAddress}`;
        loginIpRateLimiter.assertAllowed(ipKey);
        try {
          const data = auth.consumeRecoveryToken(asObject(ctx.body));
          loginIpRateLimiter.reset(ipKey);
          return { data };
        } catch (error) {
          if (error instanceof InvalidCredentialsError || error instanceof ValidationError) {
            loginIpRateLimiter.recordFailure(ipKey);
          }
          throw error;
        }
      },
    },
    {
      method: "GET",
      pattern: /^\/system\/health$/,
      roles: ["ADMIN", "SYSTEM_ADMIN"],
      handler: (ctx) => ({
        data: {
          ...auth.getSystemHealth(ctx.actor as SessionUser),
          backupConfigured: Boolean(options.backupDbPath),
        },
      }),
    },
    {
      method: "POST",
      pattern: /^\/system\/recovery-tokens$/,
      roles: ["SYSTEM_ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: auth.issueRecoveryToken(
          ctx.actor as SessionUser,
          asObject(ctx.body) as { targetUserId?: unknown; ttlMs?: unknown },
        ),
      }),
    },
    {
      method: "POST",
      pattern: /^\/system\/recovery-tokens\/(?<id>\d+)\/revoke$/,
      roles: ["SYSTEM_ADMIN"],
      handler: (ctx) => ({
        data: auth.revokeRecoveryToken(ctx.actor as SessionUser, Number(ctx.params.id)),
      }),
    },
    {
      method: "GET",
      pattern: /^\/users$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({ data: auth.listUsers(ctx.actor as SessionUser) }),
    },
    {
      method: "POST",
      pattern: /^\/users$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: auth.createUser(
          ctx.actor as SessionUser,
          asObject(ctx.body) as Parameters<AuthService["createUser"]>[1],
        ),
      }),
    },
    {
      method: "PATCH",
      pattern: /^\/users\/(?<id>\d+)$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: auth.updateUser(
          ctx.actor as SessionUser,
          Number(ctx.params.id),
          asObject(ctx.body),
        ),
      }),
    },
    {
      method: "POST",
      pattern: /^\/users\/(?<id>\d+)\/password$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        data: auth.resetUserPassword(
          ctx.actor as SessionUser,
          Number(ctx.params.id),
          asObject(ctx.body),
        ),
      }),
    },
  ];

  if (options.catalog) {
    routes.push(...createCatalogRoutes(options.catalog));
  }
  if (options.shift) {
    routes.push(...createShiftRoutes(options.shift));
  }
  if (options.checkout) {
    routes.push(...createCheckoutRoutes(options.checkout, options.sheetsSync));
  }
  if (options.checkoutCandidate) {
    const candidate = options.checkoutCandidate;
    const assertBiz25HttpGate = () => {
      const isOperational =
        process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
      if (isOperational && process.env.POS_BIZ_25_APPROVED !== "1") {
        throw new ForbiddenError(
          "Fitur checkout kandidat (V2-WP-027/028) dinonaktifkan pada profil operasional sampai BIZ-01/BIZ-25 disahkan tertulis.",
        );
      }
    };
    routes.push(
      {
        method: "POST",
        pattern: /^\/checkouts\/split$/,
        roles: ["CASHIER"],
        handler: (ctx) => {
          assertBiz25HttpGate();
          const result = candidate.commitSplitCheckout(ctx.actor as SessionUser, asObject(ctx.body));
          if (options.sheetsSync) {
            try {
              options.sheetsSync.notifySaleCommitted(result, (ctx.actor as SessionUser).username);
            } catch {
              // Kegagalan sinkronisasi tidak boleh mengganggu hasil checkout split.
            }
          }
          return { status: 201, data: result };
        },
      },
      {
        method: "POST",
        pattern: /^\/checkouts\/edc\/validate$/,
        roles: ["CASHIER"],
        handler: (ctx) => {
          assertBiz25HttpGate();
          return {
            data: candidate.validateEdcManualPayment(
              asObject(ctx.body) as Parameters<typeof candidate.validateEdcManualPayment>[0],
            ),
          };
        },
      },
    );
  }
  if (options.memberCandidate) {
    const members = options.memberCandidate;
    const assertBiz12HttpGate = () => {
      const isOperational =
        process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
      if (isOperational && process.env.POS_BIZ_12_APPROVED !== "1") {
        throw new ForbiddenError(
          "Fitur member kandidat (V2-WP-030) dinonaktifkan pada profil operasional sampai BIZ-12..16 & VAL-02 disahkan tertulis.",
        );
      }
    };
    routes.push(
      {
        method: "POST",
        pattern: /^\/members$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz12HttpGate();
          const created = members.createMember(
            ctx.actor as SessionUser,
            asObject(ctx.body) as Parameters<typeof members.createMember>[1],
          );
          return { status: 201, data: created };
        },
      },
      {
        method: "GET",
        pattern: /^\/members\/lookup$/,
        roles: ["ADMIN", "CASHIER"],
        handler: (ctx) => {
          assertBiz12HttpGate();
          return {
            data: members.lookupMembers(ctx.actor as SessionUser, {
              code: ctx.searchParams.get("code") ?? undefined,
              q: ctx.searchParams.get("q") ?? undefined,
              includeInactive: ctx.searchParams.get("includeInactive") === "true",
              limit: ctx.searchParams.has("limit") ? Number(ctx.searchParams.get("limit")) : undefined,
            }),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/status$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz12HttpGate();
          return {
            data: members.setMemberStatus(
              ctx.actor as SessionUser,
              Number(ctx.params.id),
              asObject(ctx.body) as Parameters<typeof members.setMemberStatus>[2],
            ),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/credit-eligibility$/,
        roles: ["ADMIN", "CASHIER"],
        handler: (ctx) => {
          assertBiz12HttpGate();
          return {
            data: members.assertMemberEligibleForCredit(
              ctx.actor as SessionUser,
              Number(ctx.params.id),
            ),
          };
        },
      },
    );
  }
  if (options.allocationCandidate) {
    const allocation = options.allocationCandidate;
    const assertBiz13HttpGate = () => {
      const isOperational =
        process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
      if (isOperational && process.env.POS_BIZ_13_APPROVED !== "1") {
        throw new ForbiddenError(
          "Fitur alokasi bulanan kandidat (V2-WP-032) dinonaktifkan pada profil operasional sampai BIZ-12..16 disahkan tertulis.",
        );
      }
    };
    routes.push(
      {
        method: "GET",
        pattern: /^\/members\/(?<id>\d+)\/allocation-balance$/,
        roles: ["ADMIN", "CASHIER"],
        handler: (ctx) => {
          assertBiz13HttpGate();
          return {
            data: allocation.getAllocationBalance(ctx.actor as SessionUser, {
              memberId: Number(ctx.params.id),
              periodKey: ctx.searchParams.get("periodKey") ?? "",
            }),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/allocation\/top-up$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz13HttpGate();
          return {
            status: 201,
            data: allocation.topUpAllocation(ctx.actor as SessionUser, {
              ...asObject(ctx.body),
              memberId: Number(ctx.params.id),
            } as Parameters<typeof allocation.topUpAllocation>[1]),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/allocation-checkouts$/,
        roles: ["CASHIER"],
        handler: (ctx) => {
          assertBiz13HttpGate();
          const result = allocation.commitAllocationCheckout(ctx.actor as SessionUser, {
            ...asObject(ctx.body),
            memberId: Number(ctx.params.id),
          } as Parameters<typeof allocation.commitAllocationCheckout>[1]);
          if (options.sheetsSync && result.cashRemainderRp > 0) {
            try {
              options.sheetsSync.notifySaleCommitted(
                {
                  saleId: result.saleId,
                  saleNo: result.saleNo,
                  attemptKey: result.attemptKey,
                  requestHash: result.requestHash,
                  status: "COMMITTED",
                  totalRp: result.cashRemainderRp,
                  committedAtMs: result.committedAtMs,
                  payment: {
                    method: "CASH",
                    amountRp: result.cashRemainderRp,
                    cashReceivedRp: result.cashReceivedRp,
                    changeRp: result.changeRp,
                    verifiedBy: null,
                    verifiedAtMs: null,
                    evidenceRef: null,
                  },
                },
                (ctx.actor as SessionUser).username,
              );
            } catch {
              // Kegagalan antrean sync tidak boleh menggagalkan checkout alokasi.
            }
          }
          return { status: 201, data: result };
        },
      },
    );
  }
  if (options.creditCandidate) {
    const credit = options.creditCandidate;
    const assertBiz15HttpGate = () => {
      const isOperational =
        process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
      if (isOperational && process.env.POS_BIZ_15_APPROVED !== "1") {
        throw new ForbiddenError(
          "Fitur kredit & piutang kandidat (V2-WP-033) dinonaktifkan pada profil operasional sampai BIZ-12..16 disahkan tertulis.",
        );
      }
    };
    routes.push(
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/credit-policy$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz15HttpGate();
          return {
            data: credit.configureCreditPolicy(ctx.actor as SessionUser, {
              ...asObject(ctx.body),
              memberId: Number(ctx.params.id),
            } as Parameters<typeof credit.configureCreditPolicy>[1]),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/credit-checkouts$/,
        roles: ["CASHIER"],
        handler: (ctx) => {
          assertBiz15HttpGate();
          const result = credit.commitCreditCheckout(ctx.actor as SessionUser, {
            ...asObject(ctx.body),
            memberId: Number(ctx.params.id),
          } as Parameters<typeof credit.commitCreditCheckout>[1]);
          if (options.sheetsSync && result.cashRemainderRp > 0) {
            try {
              options.sheetsSync.notifySaleCommitted(
                {
                  saleId: result.saleId,
                  saleNo: result.saleNo,
                  attemptKey: result.attemptKey,
                  requestHash: result.requestHash,
                  status: "COMMITTED",
                  totalRp: result.cashRemainderRp,
                  committedAtMs: result.committedAtMs,
                  payment: {
                    method: "CASH",
                    amountRp: result.cashRemainderRp,
                    cashReceivedRp: result.cashReceivedRp,
                    changeRp: result.changeRp,
                    verifiedBy: null,
                    verifiedAtMs: null,
                    evidenceRef: null,
                  },
                },
                (ctx.actor as SessionUser).username,
              );
            } catch {
              // Kegagalan antrean sync tidak boleh menggagalkan checkout kredit.
            }
          }
          return { status: 201, data: result };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/receivable-repayments$/,
        roles: ["ADMIN", "CASHIER"],
        handler: (ctx) => {
          assertBiz15HttpGate();
          return {
            status: 201,
            data: credit.repayReceivable(ctx.actor as SessionUser, {
              ...asObject(ctx.body),
              memberId: Number(ctx.params.id),
            } as Parameters<typeof credit.repayReceivable>[1]),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/members\/(?<id>\d+)\/salary-deduction-settlements$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz15HttpGate();
          return {
            status: 201,
            data: credit.settleSalaryDeduction(ctx.actor as SessionUser, {
              ...asObject(ctx.body),
              memberId: Number(ctx.params.id),
            } as Parameters<typeof credit.settleSalaryDeduction>[1]),
          };
        },
      },
      {
        method: "GET",
        pattern: /^\/members\/(?<id>\d+)\/billing-statement$/,
        roles: ["ADMIN", "CASHIER"],
        handler: (ctx) => {
          assertBiz15HttpGate();
          return {
            data: credit.getBillingStatement(ctx.actor as SessionUser, {
              memberId: Number(ctx.params.id),
              periodKey: ctx.searchParams.get("periodKey") ?? "",
            }),
          };
        },
      },
      {
        method: "GET",
        pattern: /^\/members\/(?<id>\d+)\/transaction-history$/,
        roles: ["ADMIN", "CASHIER"],
        handler: (ctx) => {
          assertBiz15HttpGate();
          return {
            data: credit.getMemberTransactionHistory(ctx.actor as SessionUser, {
              memberId: Number(ctx.params.id),
            }),
          };
        },
      },
    );
  }
  if (options.memberBillingSummary) {
    const summary = options.memberBillingSummary;
    routes.push({
      method: "GET",
      pattern: /^\/reports\/member-billing$/,
      roles: ["ADMIN", "CASHIER"],
      handler: (ctx) => {
        const isOperational =
          process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
        if (isOperational && process.env.POS_BIZ_15_APPROVED !== "1") {
          throw new ForbiddenError(
            "Fitur rekap tagihan member kandidat (V2-WP-033) dinonaktifkan pada profil operasional sampai BIZ-12..16 disahkan tertulis.",
          );
        }
        const rawMemberId = ctx.searchParams.get("memberId");
        const rawPeriod = ctx.searchParams.get("periodKey");
        return {
          data: summary(ctx.actor as SessionUser, {
            memberId:
              rawMemberId !== null && rawMemberId.trim().length > 0
                ? Number(rawMemberId)
                : undefined,
            periodKey:
              rawPeriod !== null && rawPeriod.trim().length > 0 ? rawPeriod : undefined,
            onlyOutstanding: ctx.searchParams.get("onlyOutstanding") === "true",
          }),
        };
      },
    });
  }
  if (options.excelSync) {
    const excel = options.excelSync;
    routes.push(
      { method: "GET", pattern: /^\/sync\/excel$/, roles: ["ADMIN"], handler: () => ({ data: excel.status() }) },
      { method: "POST", pattern: /^\/sync\/excel\/config$/, roles: ["ADMIN"], handler: ctx => ({ data: excel.configure(asObject(ctx.body)) }) },
      { method: "POST", pattern: /^\/sync\/excel\/run$/, roles: ["ADMIN"], handler: ctx => ({ data: excel.sync(ctx.actor as SessionUser) }) },
    );
  }
  if (options.sheetsConfig) {
    const configManager = options.sheetsConfig;
    routes.push(
      { method: "GET", pattern: /^\/sync\/sheets\/config$/, roles: ["ADMIN"], handler: () => ({ data: configManager.status() }) },
      { method: "POST", pattern: /^\/sync\/sheets\/config$/, roles: ["ADMIN"], handler: ctx => ({ data: configManager.save(asObject(ctx.body)) }) },
      { method: "POST", pattern: /^\/sync\/sheets\/ping$/, roles: ["ADMIN"], handler: async ctx => ({ data: await configManager.ping(asObject(ctx.body)) }) },
    );
  }
  routes.push(
    {
      method: "GET",
      pattern: /^\/sync\/sheets\/status$/,
      roles: ["ADMIN"],
      handler: () => ({
        data: options.sheetsSync?.getStatus
          ? options.sheetsSync.getStatus()
          : {
              enabled: Boolean(options.sheetsSync?.enabled),
              pendingCount: options.sheetsSync?.getPendingCount() ?? 0,
            },
      }),
    },
    {
      method: "POST",
      pattern: /^\/sync\/sheets\/flush$/,
      roles: ["ADMIN"],
      handler: async (ctx) => {
        const bodyObj =
          ctx.body !== null && typeof ctx.body === "object" && !Array.isArray(ctx.body)
            ? (ctx.body as Record<string, unknown>)
            : null;
        const rawMaxItems = bodyObj?.maxItems;
        const maxItems =
          typeof rawMaxItems === "number" &&
          Number.isInteger(rawMaxItems) &&
          rawMaxItems >= 1 &&
          rawMaxItems <= 100
            ? rawMaxItems
            : undefined;
        return {
          data: options.sheetsSync
            ? await options.sheetsSync.syncNow(maxItems !== undefined ? { maxItems } : undefined)
            : { enabled: false, sentCount: 0, pendingCount: 0 },
        };
      },
    },
  );
  if (options.reports) {
    routes.push(...createReportRoutes(options.reports));
  }
  if (options.print) {
    routes.push(...createPrintRoutes(options.print));
  }
  if (options.adjustments) {
    const adjustments = options.adjustments;
    routes.push({
      method: "POST",
      pattern: /^\/inventory\/adjustments$/,
      roles: ["ADMIN"],
      handler: (ctx) => ({
        status: 201,
        data: adjustments.adjustStock(ctx.actor as SessionUser, asObject(ctx.body)),
      }),
    });
  }
  if (options.inventoryCandidate) {
    const candidate = options.inventoryCandidate;
    const assertBiz11HttpGate = () => {
      const isOperational =
        process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
      if (isOperational && process.env.POS_BIZ_11_APPROVED !== "1") {
        throw new ForbiddenError(
          "Fitur batch/expiry/opname kandidat dinonaktifkan pada profil operasional sampai BIZ-11 disahkan tertulis.",
        );
      }
    };
    routes.push(
      {
        method: "GET",
        pattern: /^\/inventory\/batches$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          const productId = parseOptionalIntParam(ctx.searchParams.get("productId"));
          return {
            data: candidate.listBatches(ctx.actor as SessionUser, productId === undefined ? {} : { productId }),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/batches$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          return {
            status: 201,
            data: candidate.recordBatch(ctx.actor as SessionUser, asObject(ctx.body)),
          };
        },
      },
      {
        method: "GET",
        pattern: /^\/inventory\/batches\/expiring$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          const asOfDate = ctx.searchParams.get("asOfDate") ?? undefined;
          const withinDays = parseOptionalIntParam(ctx.searchParams.get("withinDays"));
          const productId = parseOptionalIntParam(ctx.searchParams.get("productId"));
          const rawInclude = ctx.searchParams.get("includeExpired");
          const includeExpired =
            rawInclude === null ? undefined : rawInclude === "true" || rawInclude === "1";
          return {
            data: candidate.listExpiringBatches(ctx.actor as SessionUser, {
              asOfDate,
              withinDays,
              productId,
              includeExpired,
            }),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/opname$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          return {
            status: 201,
            data: candidate.openOpnameSession(ctx.actor as SessionUser, asObject(ctx.body)),
          };
        },
      },
      {
        method: "GET",
        pattern: /^\/inventory\/opname\/(?<id>\d+)$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          return {
            data: candidate.getOpnameSession(ctx.actor as SessionUser, Number(ctx.params.id)),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/opname\/(?<id>\d+)\/counts$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          const body = asObject(ctx.body);
          return {
            data: candidate.recordOpnameCount(ctx.actor as SessionUser, {
              ...body,
              sessionId: Number(ctx.params.id),
            }),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/opname\/(?<id>\d+)\/submit$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          return {
            data: candidate.submitOpnameSession(ctx.actor as SessionUser, Number(ctx.params.id)),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/opname\/(?<id>\d+)\/approve$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          return {
            data: candidate.approveOpnameSession(ctx.actor as SessionUser, Number(ctx.params.id)),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/opname\/(?<id>\d+)\/apply$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          const body = asObject(ctx.body);
          return {
            data: candidate.applyOpnameSession(ctx.actor as SessionUser, {
              ...body,
              sessionId: Number(ctx.params.id),
            }),
          };
        },
      },
      {
        method: "POST",
        pattern: /^\/inventory\/opname\/(?<id>\d+)\/cancel$/,
        roles: ["ADMIN"],
        handler: (ctx) => {
          assertBiz11HttpGate();
          const body = asObject(ctx.body);
          return {
            data: candidate.cancelOpnameSession(ctx.actor as SessionUser, {
              ...body,
              sessionId: Number(ctx.params.id),
            }),
          };
        },
      },
    );
  }
  if (options.backupDbPath) {
    const dbPath = options.backupDbPath;
    const env = options.backupEnv ?? process.env;
    const verificationCache = new Map<string, { size: number; mtimeMs: number; valid: boolean }>();
    function backupPath(name: unknown): string {
      if (typeof name !== "string" || !/^pos_[a-zA-Z0-9_-]+\.sqlite$/.test(name)) throw new ValidationError("Nama cadangan tidak valid.", "name");
      const root = backupRootFor(dbPath, env);
      const candidate = path.join(root, name);
      if (!existsSync(candidate) || path.dirname(realpathSync(candidate)) !== realpathSync(root)) throw new ValidationError("Cadangan tidak ditemukan.", "name");
      return candidate;
    }
    routes.push({ method: "GET", pattern: /^\/backups$/, roles: ["ADMIN", "SYSTEM_ADMIN"], handler: () => {
      const root = backupRootFor(dbPath, env);
      if (!existsSync(root)) return { data: [] };
      return { data: readdirSync(root).filter(name => /^pos_[a-zA-Z0-9_-]+\.sqlite$/.test(name)).sort().reverse().map(name => {
        try {
          const file = backupPath(name);
          const stat = statSync(file);
          let cached = verificationCache.get(name);
          if (!cached || cached.size !== stat.size || cached.mtimeMs !== stat.mtimeMs) {
            try {
              (options.verifyBackupForListing ?? verifyBackup)(file);
              cached = { size: stat.size, mtimeMs: stat.mtimeMs, valid: true };
              verificationCache.set(name, cached);
            } catch (error) {
              verificationCache.delete(name);
              if (!(error instanceof InvalidBackupError)) throw error;
              cached = { size: stat.size, mtimeMs: stat.mtimeMs, valid: false };
              verificationCache.set(name, cached);
            }
          }
          return { name, valid: cached.valid, createdAtMs: cached.valid ? Math.trunc(stat.mtimeMs) : null };
        } catch { verificationCache.delete(name); return { name, valid: false, createdAtMs: null }; }
      }) };
    } });
    routes.push({ method: "POST", pattern: /^\/backups$/, roles: ["ADMIN", "SYSTEM_ADMIN"], handler: ctx => {
      try { const report = createBackup({ dbPath, env, actorId: (ctx.actor as SessionUser).userId }); return { data: { name: report.fileName, valid: true, createdAtMs: report.createdAtMs } }; }
      catch { throw new ValidationError("Cadangan gagal dibuat. Periksa tujuan dan izin penulisan.", "backup"); }
    } });
    routes.push({ method: "POST", pattern: /^\/backups\/restore-test$/, roles: ["ADMIN", "SYSTEM_ADMIN"], handler: ctx => {
      const input = asObject(ctx.body);
      try { const result = restoreBackupToTestCopy({ backupPath: backupPath(input.name), env }); return { data: { destinationPath: result.destinationPath } }; }
      catch { throw new ValidationError("Pemulihan salinan uji gagal. Periksa cadangan dan tujuan.", "backup"); }
    } });
  }
  if (options.receiving) {
    routes.push(...createReceivingRoutes(options.receiving));
  }

  return async (req, res) => {
    const requestId = randomUUID();
    try {
      const host = String(req.headers.host ?? "");
      if (!LOOPBACK_HOST.test(host)) {
        sendJson(res, 403, {
          error: { code: "FORBIDDEN", message: "Asal permintaan tidak diizinkan.", requestId, retryable: false },
        });
        return;
      }
      const origin = req.headers.origin;
      if (typeof origin === "string" && !LOOPBACK_ORIGIN.test(origin)) {
        sendJson(res, 403, {
          error: { code: "FORBIDDEN", message: "Asal permintaan tidak diizinkan.", requestId, retryable: false },
        });
        return;
      }

      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      let pathname = url.pathname;
      if (staticRoot && !pathname.startsWith("/api/") && pathname !== "/api") {
        if (tryServeStatic(req, res, pathname, staticRoot)) {
          return;
        }
      }
      if (pathname.startsWith("/api/v1/")) {
        pathname = pathname.slice("/api/v1".length);
      } else if (pathname !== "/api/v1") {
        sendJson(res, 404, {
          error: { code: "NOT_FOUND", message: "Endpoint tidak ditemukan.", requestId, retryable: false },
        });
        return;
      }
      if (pathname === "") {
        pathname = "/";
      }

      const token = extractBearer(req);
      const actor = token === null ? null : sessions.verify(token);

      let route: Route | undefined;
      let params: Record<string, string> = {};
      for (const candidate of routes) {
        if (candidate.method !== req.method) {
          continue;
        }
        const match = candidate.pattern.exec(pathname);
        if (!match) {
          continue;
        }
        route = candidate;
        if (match.groups) {
          params = { ...match.groups };
        }
        for (let index = 1; index < match.length; index += 1) {
          params[`${index}`] = match[index] ?? "";
        }
        break;
      }

      if (!route) {
        sendJson(res, 404, {
          error: { code: "NOT_FOUND", message: "Endpoint tidak ditemukan.", requestId, retryable: false },
        });
        return;
      }

      const decision = authorizeRoute(actor, route);
      if (decision === "AUTH_REQUIRED") {
        sendJson(res, 401, {
          error: { code: "AUTH_REQUIRED", message: "Sesi tidak valid atau sudah berakhir.", requestId, retryable: false },
        });
        return;
      }
      if (decision === "FORBIDDEN") {
        securityLog.log({
          action: "ACCESS_DENIED",
          requestId,
          username: actor!.username,
          userId: actor!.userId,
          result: "DENIED",
        });
        sendJson(res, 403, {
          error: { code: "FORBIDDEN", message: "Akses hanya untuk petugas berwenang.", requestId, retryable: false },
        });
        return;
      }

      const contentLength = Number(req.headers["content-length"] ?? 0);
      const chunked = req.headers["transfer-encoding"] !== undefined;
      const hasBody = chunked || contentLength > 0;
      const body =
        (req.method === "POST" || req.method === "PATCH") && hasBody
          ? await readJsonBody(req, maxBodyBytes)
          : undefined;

      // Validasi ulang sesi & otorisasi sesudah parsing body pada rute terproteksi.
      const currentActor =
        route.roles !== null || route.authenticated === true
          ? token === null
            ? null
            : sessions.verify(token)
          : actor;
      if (route.roles !== null || route.authenticated === true) {
        const postBodyDecision = authorizeRoute(currentActor, route);
        if (postBodyDecision === "AUTH_REQUIRED") {
          sendJson(res, 401, {
            error: { code: "AUTH_REQUIRED", message: "Sesi tidak valid atau sudah berakhir.", requestId, retryable: false },
          });
          return;
        }
        if (postBodyDecision === "FORBIDDEN") {
          securityLog.log({
            action: "ACCESS_DENIED",
            requestId,
            username: currentActor!.username,
            userId: currentActor!.userId,
            result: "DENIED",
          });
          sendJson(res, 403, {
            error: { code: "FORBIDDEN", message: "Akses hanya untuk petugas berwenang.", requestId, retryable: false },
          });
          return;
        }
      }

      const result = (await route.handler({
        requestId,
        method: req.method ?? "GET",
        pathname,
        searchParams: url.searchParams,
        headers: req.headers,
        remoteAddress: req.socket?.remoteAddress ?? "127.0.0.1",
        token,
        actor: currentActor,
        params,
        body,
      })) as HandlerResult | undefined;

      sendJson(res, result?.status ?? 200, {
        data: result?.data ?? null,
        requestId,
      });
    } catch (error) {
      sendError(res, requestId, error);
    }
  };
}

export type RunningServer = {
  server: Server;
  port: number;
  url: string;
  close: () => Promise<void>;
};

/** Bind hanya 127.0.0.1; jangan 0.0.0.0 (SECURITY.md §2). */
export function startHttpServer(
  options: HttpAppOptions & { port?: number },
): Promise<RunningServer> {
  const handler = createHttpApp(options);
  const server = createServer(handler);
  const envPort = Number(process.env.POS_HTTP_PORT ?? 0);
  const port = options.port ?? (Number.isFinite(envPort) && envPort > 0 ? envPort : 0);
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      const address = server.address();
      const actualPort = typeof address === "object" && address !== null ? address.port : port;
      resolve({
        server,
        port: actualPort,
        url: `http://127.0.0.1:${actualPort}`,
        /**
         * V2-WP-053 / NEG-01: tutup secara tertib. `server.close()` menunggu
         * permintaan yang sedang berjalan (termasuk commit checkout) selesai.
         * Koneksi idle ditutup lebih awal; paksa hanya setelah batas waktu agar
         * tidak memotong transaksi yang masih menulis SQLite.
         */
        close: () =>
          new Promise<void>((done, fail) => {
            let forceTimer: ReturnType<typeof setTimeout> | undefined;
            const finish = (error?: Error) => {
              if (forceTimer) clearTimeout(forceTimer);
              if (error) fail(error);
              else done();
            };
            server.close((error) => finish(error ?? undefined));
            server.closeIdleConnections?.();
            forceTimer = setTimeout(() => {
              server.closeAllConnections?.();
            }, 30_000);
          }),
      });
    });
  });
}
