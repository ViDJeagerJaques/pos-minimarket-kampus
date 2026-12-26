/**
 * MOCK DATA SOURCE — MODE DEMO (TASK-007).
 *
 * - Berjalan sepenuhnya di memori browser; tanpa jaringan, tanpa SQLite.
 * - TIDAK ada operasi checkout/penjualan/pembayaran/stok. Endpoint tersebut
 *   menunggu TASK-016 dan keputusan TASK-001 (K-05/K-06), jadi UI tidak boleh
 *   menampilkan pembayaran sukses.
 * - Login DEMO tidak memverifikasi kata sandi. Autentikasi asli (hash, sesi,
 *   role di backend) adalah TASK-009.
 *   TODO(security): ganti dengan POST /auth/login di backend lokal (127.0.0.1),
 *   sesi via cookie HttpOnly/SameSite + CSRF atau token di memori sesuai
 *   keputusan D-08 TASK-001. Jangan simpan token di localStorage.
 * - Penyembunyian menu di UI bukan otorisasi; backend wajib menolak (DEC-014).
 */
import {
  DEMO_ACCOUNTS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_SUPPLIERS,
  type DemoProduct,
} from "../demo/demoData";
import { ApiError } from "./errors";
import type {
  AccountSummary,
  CatalogProduct,
  CatalogQuery,
  CategorySummary,
  CheckoutStatusResult,
  CommitCheckoutInput,
  CommitCheckoutResult,
  ConfigureDiscountRuleInput,
  ConfigureTaxTreatmentInput,
  CreateAccountInput,
  CreatePriceProposalInput,
  CreateProductInput,
  DailyReport,
  DiscountEvaluationResult,
  DiscountRuleDto,
  EvaluateCheckoutDiscountsInput,
  LoginResult,
  MarkupMarginSimulationResult,
  PaymentReport,
  PosDataSource,
  PrepareCheckoutInput,
  PrepareCheckoutResult,
  PriceProposalDto,
  ProductSummary,
  SessionUser,
  ShiftSummary,
  SimulateMarkupMarginInput,
  StockReport,
  SupplierSummary,
  TaxTreatmentDto,
  UpdateProductInput,
} from "./types";

const MAX_QUERY_LENGTH = 64;
const BARCODE_PATTERN = /^[0-9A-Za-z\-]{1,64}$/;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function categoryName(categoryId: number): string {
  return DEMO_CATEGORIES.find((item) => item.id === categoryId)?.name ?? "Tanpa kategori (DEMO)";
}

function toCatalogProduct(product: DemoProduct, priceRp = product.priceRp): CatalogProduct {
  return {
    id: product.id,
    categoryId: product.categoryId,
    categoryName: categoryName(product.categoryId),
    sku: product.sku,
    name: product.name,
    priceRp,
    active: product.active,
    barcodes: [...product.barcodes],
    supplierIds: [...product.supplierIds],
    stockOnHand: product.stock,
  };
}

function toSummary(product: DemoProduct, priceRp = product.priceRp): ProductSummary {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    priceRp,
    stock: product.stock,
    active: product.active,
  };
}

export function normalizeBarcode(raw: string): string | null {
  const trimmed = raw.trim();
  return BARCODE_PATTERN.test(trimmed) ? trimmed : null;
}

/** Catatan operasi yang dipanggil — dipakai tes untuk membuktikan tidak ada mutasi. */
export interface CallLogEntry {
  operation: string;
  isMutation: boolean;
}

export function createMockDataSource(options: { latencyMs?: number } = {}): PosDataSource & {
  readonly callLog: readonly CallLogEntry[];
} {
  const latencyMs = options.latencyMs ?? 0;
  const callLog: CallLogEntry[] = [];
  let currentUser: SessionUser | null = null;
  const taxTreatments: TaxTreatmentDto[] = [];
  const priceProposals: PriceProposalDto[] = [];
  const discountRules: DiscountRuleDto[] = [];
  const demoPriceOverrides = new Map<number, number>();
  let nextTaxId = 1;
  let nextProposalId = 1;
  let nextDiscountRuleId = 1;

  function effectivePrice(product: DemoProduct): number {
    return demoPriceOverrides.get(product.id) ?? product.priceRp;
  }

  function requireMockAdmin(): SessionUser {
    if (!currentUser) {
      throw new ApiError(401, "AUTH_REQUIRED", "Sesi tidak aktif.");
    }
    if (currentUser.role !== "ADMIN") {
      throw new ApiError(403, "FORBIDDEN", "Operasi ini khusus ADMIN.");
    }
    return currentUser;
  }

  const delay = () =>
    latencyMs > 0 ? new Promise<void>((resolve) => setTimeout(resolve, latencyMs)) : Promise.resolve();

  return {
    authMode: "DEMO",
    catalogMode: "DEMO",
    callLog,

    async login(username: string, password: string): Promise<LoginResult> {
      callLog.push({ operation: "login", isMutation: false });
      await delay();
      const normalized = username.trim().toLowerCase();
      const account = DEMO_ACCOUNTS.find((item) => item.username === normalized);
      // DEMO: sandi hanya wajib terisi, tidak diverifikasi. Jangan tiru di backend.
      if (!account || !account.active || password.length === 0) {
        return { ok: false, code: "INVALID_CREDENTIALS" };
      }
      const user: SessionUser = {
        userId: DEMO_ACCOUNTS.indexOf(account) + 1,
        username: account.username,
        displayName: account.displayName,
        role: account.role,
      };
      currentUser = user;
      return { ok: true, user };
    },

    async logout(): Promise<void> {
      callLog.push({ operation: "logout", isMutation: false });
      currentUser = null;
      await delay();
    },

    async getProfile(): Promise<SessionUser> {
      callLog.push({ operation: "getProfile", isMutation: false });
      await delay();
      if (currentUser === null) {
        throw new ApiError(401, "AUTH_REQUIRED", "Sesi DEMO tidak tersedia.");
      }
      return currentUser;
    },

    async changePassword() {
      throw new ApiError(0, "DEMO_UNSUPPORTED", "Ubah sandi memerlukan backend lokal, tidak tersedia pada mock DEMO.");
    },

    async resetAccountPassword() {
      throw new ApiError(0, "DEMO_UNSUPPORTED", "Reset sandi akun memerlukan backend lokal, tidak tersedia pada mock DEMO.");
    },

    async getSheetsSyncStatus() {
      return { enabled: false, pendingCount: 0 };
    },

    async syncSheetsNow() {
      return { enabled: false, sentCount: 0, pendingCount: 0 };
    },

    async listAccounts(): Promise<AccountSummary[]> {
      callLog.push({ operation: "listAccounts", isMutation: false });
      await delay();
      return DEMO_ACCOUNTS.map((account, index) => ({
        id: index + 1,
        username: account.username,
        role: account.role,
        active: account.active,
      }));
    },

    async getBootstrapStatus() {
      return { needsSetup: false };
    },

    async bootstrapAdmin() {
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO memakai akun di memori dan tidak menyimpan admin ke database.",
      );
    },

    async createAccount(_input: CreateAccountInput): Promise<AccountSummary> {
      callLog.push({ operation: "createAccount", isMutation: false });
      await delay();
      // Mode DEMO tidak menyimpan akun. Jangan menampilkan sukses palsu.
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan akun. Jalankan backend lokal untuk mengelola akun.",
      );
    },

    async setAccountActive(_userId: number, _active: boolean): Promise<AccountSummary> {
      callLog.push({ operation: "setAccountActive", isMutation: false });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak mengubah status akun. Jalankan backend lokal untuk mengelola akun.",
      );
    },

    async listCategories(): Promise<CategorySummary[]> {
      callLog.push({ operation: "listCategories", isMutation: false });
      await delay();
      return DEMO_CATEGORIES.map((item) => ({ ...item }));
    },

    async createCategory(_name: string): Promise<CategorySummary> {
      callLog.push({ operation: "createCategory", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan kategori. Jalankan backend lokal untuk mengelola katalog.",
      );
    },

    async listSuppliers(): Promise<SupplierSummary[]> {
      callLog.push({ operation: "listSuppliers", isMutation: false });
      await delay();
      return DEMO_SUPPLIERS.map((item) => ({ ...item }));
    },

    async createSupplier(_name: string): Promise<SupplierSummary> {
      callLog.push({ operation: "createSupplier", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan supplier. Jalankan backend lokal untuk mengelola katalog.",
      );
    },

    async listCatalogProducts(options: CatalogQuery = {}): Promise<CatalogProduct[]> {
      callLog.push({ operation: "listCatalogProducts", isMutation: false });
      await delay();
      const needle = (options.query ?? "").trim().toLowerCase().slice(0, MAX_QUERY_LENGTH);
      const barcode = (options.barcode ?? "").trim();
      const limitRaw = options.limit ?? DEFAULT_LIMIT;
      const limit = Number.isSafeInteger(limitRaw)
        ? Math.min(Math.max(limitRaw, 1), MAX_LIMIT)
        : DEFAULT_LIMIT;
      const offsetRaw = options.offset ?? 0;
      const offset = Number.isSafeInteger(offsetRaw) && offsetRaw >= 0 ? offsetRaw : 0;
      const rows = DEMO_PRODUCTS.filter((item) => {
        if (options.includeInactive !== true && !item.active) return false;
        if (barcode.length > 0 && !item.barcodes.includes(barcode)) return false;
        if (needle.length > 0) {
          return (
            item.name.toLowerCase().includes(needle) ||
            item.sku.toLowerCase().includes(needle) ||
            item.barcodes.some((code) => code.toLowerCase().includes(needle))
          );
        }
        return true;
      });
      return rows.slice(offset, offset + limit).map((row) => toCatalogProduct(row, effectivePrice(row)));
    },

    async createProduct(_input: CreateProductInput): Promise<CatalogProduct> {
      callLog.push({ operation: "createProduct", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan produk. Jalankan backend lokal untuk mengelola katalog.",
      );
    },

    async updateProduct(_productId: number, _input: UpdateProductInput): Promise<CatalogProduct> {
      callLog.push({ operation: "updateProduct", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak mengubah produk. Jalankan backend lokal untuk mengelola katalog.",
      );
    },

    async addBarcode(_productId: number, _barcode: string): Promise<CatalogProduct> {
      callLog.push({ operation: "addBarcode", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menambah barcode. Jalankan backend lokal untuk mengelola katalog.",
      );
    },

    async removeBarcode(_productId: number, _barcode: string): Promise<CatalogProduct> {
      callLog.push({ operation: "removeBarcode", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menghapus barcode. Jalankan backend lokal untuk mengelola katalog.",
      );
    },

    async findActiveProductByBarcode(barcode: string): Promise<ProductSummary | null> {
      callLog.push({ operation: "findActiveProductByBarcode", isMutation: false });
      await delay();
      const normalized = normalizeBarcode(barcode);
      if (!normalized) {
        return null;
      }
      const product = DEMO_PRODUCTS.find((item) => item.active && item.barcodes.includes(normalized));
      return product ? toSummary(product, effectivePrice(product)) : null;
    },

    async searchActiveProducts(query: string): Promise<ProductSummary[]> {
      callLog.push({ operation: "searchActiveProducts", isMutation: false });
      await delay();
      const needle = query.trim().toLowerCase().slice(0, MAX_QUERY_LENGTH);
      if (needle.length === 0) {
        return [];
      }
      return DEMO_PRODUCTS.filter(
        (item) =>
          item.active &&
          (item.name.toLowerCase().includes(needle) ||
            item.sku.toLowerCase().includes(needle) ||
            item.barcodes.some((code) => code.includes(needle))),
      ).map((row) => toSummary(row, effectivePrice(row)));
    },

    async listProducts(): Promise<ProductSummary[]> {
      callLog.push({ operation: "listProducts", isMutation: false });
      await delay();
      return DEMO_PRODUCTS.map((row) => toSummary(row, effectivePrice(row)));
    },

    async getCurrentShift(): Promise<ShiftSummary | null> {
      callLog.push({ operation: "getCurrentShift", isMutation: false });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak memiliki shift tersimpan. Jalankan backend lokal untuk membuka shift.",
      );
    },

    async openShift(_input?: { openingCashRp?: number }): Promise<ShiftSummary> {
      callLog.push({ operation: "openShift", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan shift. Jalankan backend lokal untuk membuka shift.",
      );
    },

    async getShiftClosePreview() { throw new ApiError(0, "DEMO_UNSUPPORTED", "Mode DEMO tidak memiliki rekap shift."); },
    async getShiftClosing() { throw new ApiError(0, "DEMO_UNSUPPORTED", "Mode DEMO tidak memiliki hasil penutupan."); },
    async closeShift() { throw new ApiError(0, "DEMO_UNSUPPORTED", "Mode DEMO tidak menutup shift."); },

    async prepareCheckout(_input: PrepareCheckoutInput): Promise<PrepareCheckoutResult> {
      callLog.push({ operation: "prepareCheckout", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak membuat quote checkout. Jalankan backend lokal untuk checkout.",
      );
    },

    async commitCheckout(_input: CommitCheckoutInput): Promise<CommitCheckoutResult> {
      callLog.push({ operation: "commitCheckout", isMutation: true });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan penjualan. Jalankan backend lokal untuk checkout.",
      );
    },

    async getCheckoutStatus(_attemptKey: string): Promise<CheckoutStatusResult> {
      callLog.push({ operation: "getCheckoutStatus", isMutation: false });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan status upaya. Jalankan backend lokal untuk checkout.",
      );
    },

    async getRecentSales() { return []; },

    async adjustStock() { throw new ApiError(0, "DEMO_UNSUPPORTED", "Mode DEMO tidak menyimpan koreksi stok."); },
    async listBackups() { return []; },
    async createBackup() { throw new ApiError(0, "DEMO_UNSUPPORTED", "Mode DEMO tidak membuat cadangan."); },
    async restoreBackupTest() { throw new ApiError(0, "DEMO_UNSUPPORTED", "Mode DEMO tidak memulihkan cadangan."); },
    async getSaleReceipt() {
      callLog.push({ operation: "getSaleReceipt", isMutation: false });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan transaksi. Jalankan backend lokal untuk melihat struk.",
      );
    },

    async printSaleReceipt() {
      callLog.push({ operation: "printSaleReceipt", isMutation: false });
      await delay();
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak mencetak. Jalankan backend lokal untuk struk virtual.",
      );
    },

    async getPaymentReport(): Promise<PaymentReport> {
      callLog.push({ operation: "getPaymentReport", isMutation: false });
      await delay();
      // Angka sintetis untuk pratinjau UI; bukan data transaksi nyata.
      return {
        cash: { totalRp: 125_000, count: 5 },
        // Ringkasan harus cocok dengan satu baris rincian DEMO di bawah.
        qrisManual: { totalRp: 25_000, count: 1, verifiedCount: 1 },
        totalRp: 150_000,
        qrisSales: [
          {
            saleId: 9001,
            saleNo: "DEMO-QRIS-001",
            committedAtMs: 1_700_000_000_000,
            totalRp: 25_000,
            cashierUsername: "kasir.demo",
            verifiedBy: 2,
            verifiedAtMs: 1_700_000_000_000,
            evidenceRef: null,
            status: "verified",
          },
        ],
      };
    },

    async receiveGoods() {
      callLog.push({ operation: "receiveGoods", isMutation: true });
      await delay();
      // MODE DEMO tidak menyimpan penerimaan/mutasi; jangan mengubah stok sintetis.
      throw new ApiError(
        0,
        "DEMO_UNSUPPORTED",
        "Mode DEMO tidak menyimpan penerimaan. Jalankan backend lokal untuk menambah stok.",
      );
    },

    async getDailyReport(filter): Promise<DailyReport> {
      callLog.push({ operation: "getDailyReport", isMutation: false });
      await delay();
      // Dua shift sintetis, mengikuti rentang yang diminta; bukan transaksi nyata.
      const sales: DailyReport["sales"] = [
        { saleId: 9001, saleNo: "DEMO-DAILY-001", committedAtMs: filter.startMs,
          shiftId: 7, cashierUsername: "kasir.demo", method: "CASH", amountRp: 125_000, items: [{ sku: "DEMO-REPORT-1", name: "Barang laporan DEMO", quantity: 5, unitPriceRp: 25000, lineTotalRp: 125000 }] },
        { saleId: 9002, saleNo: "DEMO-DAILY-002", committedAtMs: filter.startMs,
          shiftId: 8, cashierUsername: "kasir.demo2", method: "QRIS_MANUAL", amountRp: 25_000, items: [{ sku: "DEMO-REPORT-1", name: "Barang laporan DEMO", quantity: 1, unitPriceRp: 25000, lineTotalRp: 25000 }] },
      ].filter((sale) => filter.shiftId == null || sale.shiftId === filter.shiftId) as DailyReport["sales"];
      const cash = sales.filter((sale) => sale.method === "CASH");
      const qris = sales.filter((sale) => sale.method === "QRIS_MANUAL");
      return {
        startMs: filter.startMs, endMs: filter.endMs, shiftId: filter.shiftId ?? null,
        cash: { totalRp: cash.reduce((sum, sale) => sum + sale.amountRp, 0), count: cash.length },
        qrisManual: { totalRp: qris.reduce((sum, sale) => sum + sale.amountRp, 0), count: qris.length, verifiedCount: qris.length },
        totalRp: sales.reduce((sum, sale) => sum + sale.amountRp, 0), saleCount: sales.length,
        sales, salesTruncated: false, generatedAtMs: Date.now(),
      };
    },

    async getStockReport(filter = {}): Promise<StockReport> {
      callLog.push({ operation: "getStockReport", isMutation: false });
      await delay();
      // Saldo dan mutasi sintetis untuk pratinjau UI, bukan data nyata.
      const now = 1_700_000_000_000;
      return {
        generatedAtMs: now,
        lowStockThreshold: filter.lowStockThreshold ?? 0,
        products: [
          {
            productId: 1,
            sku: "DEMO-001",
            name: "Barang DEMO",
            onHand: 7,
            opening: 10,
            receipt: 5,
            sale: 8,
            adjustment: 0,
            matched: true,
            low: 7 <= (filter.lowStockThreshold ?? 0),
            zero: false,
            movements: [
              {
                id: 1,
                kind: "OPENING",
                delta: 10,
                createdAtMs: now - 300_000,
                actorId: 1,
                sourceType: "OPENING",
                sourceId: null,
                sourceRef: "DEMO-OPEN-1",
                sourceQuantity: null,
                adjustmentReason: null,
              },
              {
                id: 2,
                kind: "RECEIPT",
                delta: 5,
                createdAtMs: now - 200_000,
                actorId: 1,
                sourceType: "RECEIPT_ITEM",
                sourceId: 2,
                sourceRef: "rcv_demo_1",
                sourceQuantity: 5,
                adjustmentReason: null,
              },
              {
                id: 3,
                kind: "SALE",
                delta: -8,
                createdAtMs: now - 100_000,
                actorId: 2,
                sourceType: "SALE_ITEM",
                sourceId: 3,
                sourceRef: "S-000001",
                sourceQuantity: 8,
                adjustmentReason: null,
              },
            ],
            movementsTruncated: false,
          },
        ],
      };
    },
    async simulateMarkupVsMargin(input: SimulateMarkupMarginInput): Promise<MarkupMarginSimulationResult> {
      requireMockAdmin();
      if (!Number.isSafeInteger(input.costRp) || input.costRp <= 0) {
        throw new ApiError(400, "VALIDATION_ERROR", "costRp wajib bilangan bulat positif.");
      }
      if (!Number.isSafeInteger(input.sellingPriceRp) || input.sellingPriceRp <= 0) {
        throw new ApiError(400, "VALIDATION_ERROR", "sellingPriceRp wajib bilangan bulat positif.");
      }
      const diffRp = input.sellingPriceRp - input.costRp;
      return {
        costRp: input.costRp,
        sellingPriceRp: input.sellingPriceRp,
        diffRp,
        markupBps: Math.round((diffRp * 10000) / input.costRp),
        marginBps: Math.round((diffRp * 10000) / input.sellingPriceRp),
        markupPct: Number(((diffRp * 100) / input.costRp).toFixed(2)),
        marginPct: Number(((diffRp * 100) / input.sellingPriceRp).toFixed(2)),
        persisted: false,
      };
    },
    async listTaxTreatments(): Promise<TaxTreatmentDto[]> {
      requireMockAdmin();
      return [...taxTreatments];
    },
    async configureTaxTreatment(input: ConfigureTaxTreatmentInput): Promise<TaxTreatmentDto> {
      const actor = requireMockAdmin();
      const code = input.code.trim().toUpperCase();
      if (!code) throw new ApiError(400, "VALIDATION_ERROR", "Kode perlakuan pajak wajib diisi.");
      if (input.taxMode === "NONE" && input.rateBps !== 0) {
        throw new ApiError(400, "VALIDATION_ERROR", "taxMode NONE wajib memiliki rateBps = 0.");
      }
      if (!Number.isSafeInteger(input.rateBps) || input.rateBps < 0 || input.rateBps > 10000) {
        throw new ApiError(400, "VALIDATION_ERROR", "rateBps wajib bilangan bulat 0-10000.");
      }
      if (taxTreatments.some((t) => t.code === code && t.version === input.version)) {
        throw new ApiError(409, "DUPLICATE_SKU", `Perlakuan pajak ${code} versi ${input.version} sudah ada.`);
      }
      const created: TaxTreatmentDto = {
        id: nextTaxId++,
        code,
        name: input.name.trim(),
        taxMode: input.taxMode,
        rateBps: input.rateBps,
        roundingPolicy: input.roundingPolicy,
        version: input.version,
        effectiveAtMs: input.effectiveAtMs,
        active: input.active,
        createdBy: actor.userId,
        createdAtMs: Date.now(),
      };
      taxTreatments.unshift(created);
      return created;
    },
    async listPriceProposals(productId?: number): Promise<PriceProposalDto[]> {
      requireMockAdmin();
      return productId === undefined
        ? [...priceProposals]
        : priceProposals.filter((p) => p.productId === productId);
    },
    async createPriceProposal(input: CreatePriceProposalInput): Promise<PriceProposalDto> {
      const actor = requireMockAdmin();
      const product = DEMO_PRODUCTS.find((p) => p.id === input.productId);
      if (!product) throw new ApiError(404, "NOT_FOUND", `Produk ${input.productId} tidak ditemukan.`);
      const currentPrice = demoPriceOverrides.get(product.id) ?? product.priceRp;
      if (currentPrice !== input.expectedCurrentPriceRp) {
        throw new ApiError(
          409,
          "VALIDATION_ERROR",
          `Harga saat ini (${currentPrice}) sudah berubah dari ${input.expectedCurrentPriceRp}; muat ulang dan pertahankan draft usulan.`,
        );
      }
      if (input.mode === "MARGIN" && input.rateBps >= 10000) {
        throw new ApiError(400, "VALIDATION_ERROR", "Margin harus kurang dari 100% (< 10000 bps).");
      }
      const tax = input.taxTreatmentId !== null ? taxTreatments.find((t) => t.id === input.taxTreatmentId) : null;
      const base =
        input.mode === "MARKUP"
          ? (input.costBasisRp * (10000 + input.rateBps)) / 10000
          : (input.costBasisRp * 10000) / (10000 - input.rateBps);
      const withTax = tax && tax.taxMode === "EXCLUDED" ? (base * (10000 + tax.rateBps)) / 10000 : base;
      const step = Math.max(1, input.roundingStepRp);
      const proposedPriceRp =
        input.roundingPolicy === "FLOOR"
          ? Math.floor(withTax / step) * step
          : input.roundingPolicy === "CEIL"
            ? Math.ceil(withTax / step) * step
            : Math.round(withTax / step) * step;
      const created: PriceProposalDto = {
        id: nextProposalId++,
        productId: product.id,
        beforePriceRp: currentPrice,
        costBasisRp: input.costBasisRp,
        taxTreatmentId: input.taxTreatmentId,
        mode: input.mode,
        rateBps: input.rateBps,
        roundingPolicy: input.roundingPolicy,
        roundingStepRp: step,
        proposedPriceRp,
        reason: input.reason.trim(),
        status: "PENDING",
        proposedBy: actor.userId,
        proposedAtMs: Date.now(),
        reviewedBy: null,
        reviewedAtMs: null,
        reviewReason: null,
      };
      priceProposals.unshift(created);
      return created;
    },
    async approvePriceProposal(proposalId: number, reviewReason: string): Promise<PriceProposalDto> {
      const actor = requireMockAdmin();
      const proposal = priceProposals.find((p) => p.id === proposalId);
      if (!proposal) throw new ApiError(404, "NOT_FOUND", `Usulan harga ${proposalId} tidak ditemukan.`);
      if (proposal.status !== "PENDING") {
        throw new ApiError(409, "VALIDATION_ERROR", `Usulan harga ${proposalId} sudah berstatus ${proposal.status}.`);
      }
      const product = DEMO_PRODUCTS.find((p) => p.id === proposal.productId);
      if (!product) throw new ApiError(404, "NOT_FOUND", "Produk tidak ditemukan.");
      const currentPrice = demoPriceOverrides.get(product.id) ?? product.priceRp;
      if (currentPrice !== proposal.beforePriceRp) {
        throw new ApiError(409, "VALIDATION_ERROR", "Harga produk telah berubah sejak usulan dibuat; ajukan usulan baru.");
      }
      if (!reviewReason.trim()) throw new ApiError(400, "VALIDATION_ERROR", "Alasan persetujuan wajib diisi.");
      demoPriceOverrides.set(product.id, proposal.proposedPriceRp);
      proposal.status = "APPROVED";
      proposal.reviewedBy = actor.userId;
      proposal.reviewedAtMs = Date.now();
      proposal.reviewReason = reviewReason.trim();
      return { ...proposal };
    },
    async rejectPriceProposal(proposalId: number, reviewReason: string): Promise<PriceProposalDto> {
      const actor = requireMockAdmin();
      const proposal = priceProposals.find((p) => p.id === proposalId);
      if (!proposal) throw new ApiError(404, "NOT_FOUND", `Usulan harga ${proposalId} tidak ditemukan.`);
      if (proposal.status !== "PENDING") {
        throw new ApiError(409, "VALIDATION_ERROR", `Usulan harga ${proposalId} sudah berstatus ${proposal.status}.`);
      }
      if (!reviewReason.trim()) throw new ApiError(400, "VALIDATION_ERROR", "Alasan penolakan wajib diisi.");
      proposal.status = "REJECTED";
      proposal.reviewedBy = actor.userId;
      proposal.reviewedAtMs = Date.now();
      proposal.reviewReason = reviewReason.trim();
      return { ...proposal };
    },
    async listDiscountRules(): Promise<DiscountRuleDto[]> {
      requireMockAdmin();
      return [...discountRules];
    },
    async configureDiscountRule(input: ConfigureDiscountRuleInput): Promise<DiscountRuleDto> {
      const actor = requireMockAdmin();
      const code = input.code.trim().toUpperCase();
      if (!code) throw new ApiError(400, "VALIDATION_ERROR", "Kode diskon wajib diisi.");
      if (!Number.isInteger(input.value) || input.value <= 0) {
        throw new ApiError(422, "VALIDATION_ERROR", "Nilai diskon wajib bilangan bulat positif.");
      }
      if (input.kind === "PERCENT_BPS" && input.value > 10000) {
        throw new ApiError(422, "VALIDATION_ERROR", "Persentase diskon maksimal 100% (10000 bps).");
      }
      if (discountRules.some((r) => r.code === code)) {
        throw new ApiError(409, "DUPLICATE_SKU", `Aturan diskon ${code} sudah ada.`);
      }
      const created: DiscountRuleDto = {
        id: nextDiscountRuleId++,
        code,
        name: input.name.trim(),
        kind: input.kind,
        value: input.value,
        maxDiscountRp: input.maxDiscountRp,
        minSubtotalRp: input.minSubtotalRp,
        stackable: input.stackable,
        allowedRoles: [...input.allowedRoles],
        active: input.active,
        createdBy: actor.userId,
        createdAtMs: Date.now(),
        version: `mock-v1-${code}`,
      };
      discountRules.unshift(created);
      return created;
    },
    async updateDiscountRule(
      ruleId: number,
      input: Partial<ConfigureDiscountRuleInput> & { expectedVersion?: string },
    ): Promise<DiscountRuleDto> {
      requireMockAdmin();
      const idx = discountRules.findIndex((r) => r.id === ruleId);
      if (idx === -1) {
        throw new ApiError(404, "NOT_FOUND", `Aturan diskon ${ruleId} tidak ditemukan.`);
      }
      const existing = discountRules[idx]!;
      if (input.expectedVersion !== undefined && input.expectedVersion !== existing.version) {
        throw new ApiError(
          409,
          "CONFLICT",
          "Aturan diskon sudah diubah admin lain. Muat ulang data sebelum menyimpan.",
        );
      }
      const nextCode = input.code !== undefined ? input.code.trim().toUpperCase() : existing.code;
      const nextName = input.name !== undefined ? input.name.trim() : existing.name;
      const nextKind = input.kind ?? existing.kind;
      const nextValue = input.value ?? existing.value;
      if (!nextCode || !nextName) {
        throw new ApiError(422, "VALIDATION_ERROR", "Kode dan nama aturan diskon wajib diisi.");
      }
      if (!Number.isInteger(nextValue) || nextValue <= 0) {
        throw new ApiError(422, "VALIDATION_ERROR", "Nilai diskon wajib bilangan bulat positif.");
      }
      if (nextKind === "PERCENT_BPS" && nextValue > 10000) {
        throw new ApiError(422, "VALIDATION_ERROR", "Persentase diskon maksimal 100% (10000 bps).");
      }
      if (discountRules.some((r) => r.code === nextCode && r.id !== ruleId)) {
        throw new ApiError(409, "DUPLICATE_SKU", `Aturan diskon ${nextCode} sudah ada.`);
      }
      const nextVersion = `mock-v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const updated: DiscountRuleDto = {
        ...existing,
        code: nextCode,
        name: nextName,
        kind: nextKind,
        value: nextValue,
        maxDiscountRp:
          input.maxDiscountRp !== undefined ? input.maxDiscountRp : existing.maxDiscountRp,
        minSubtotalRp:
          input.minSubtotalRp !== undefined ? input.minSubtotalRp : existing.minSubtotalRp,
        stackable: input.stackable ?? existing.stackable,
        allowedRoles:
          input.allowedRoles !== undefined ? [...input.allowedRoles] : [...existing.allowedRoles],
        active: input.active ?? existing.active,
        version: nextVersion,
      };
      discountRules[idx] = updated;
      return updated;
    },
    async evaluateCheckoutDiscounts(
      input: EvaluateCheckoutDiscountsInput,
    ): Promise<DiscountEvaluationResult> {
      const actor = currentUser;
      if (!actor) throw new ApiError(401, "AUTH_REQUIRED", "Sesi tidak aktif.");
      const seen = new Set<string>();
      let totalDiscountRp = 0;
      let nonStackableCount = 0;
      const appliedCodes: string[] = [];
      for (const raw of input.ruleCodes) {
        const code = raw.trim().toUpperCase();
        if (seen.has(code)) throw new ApiError(400, "VALIDATION_ERROR", `Aturan diskon "${code}" duplikat tidak diizinkan.`);
        seen.add(code);
        const rule = discountRules.find((r) => r.code === code);
        if (!rule) throw new ApiError(404, "NOT_FOUND", `Aturan diskon "${code}" tidak ditemukan.`);
        if (!rule.active && input.allowInactiveCandidate !== true) {
          throw new ApiError(400, "VALIDATION_ERROR", `Aturan diskon "${code}" belum aktif.`);
        }
        if (actor.role !== "ADMIN" && actor.role !== "CASHIER") {
          throw new ApiError(403, "FORBIDDEN", `Role ${actor.role} tidak berizin memakai diskon "${code}".`);
        }
        if (!rule.allowedRoles.includes(actor.role)) {
          throw new ApiError(403, "FORBIDDEN", `Role ${actor.role} tidak berizin memakai diskon "${code}".`);
        }
        if (rule.minSubtotalRp !== null && input.subtotalRp < rule.minSubtotalRp) {
          throw new ApiError(400, "VALIDATION_ERROR", `Subtotal ${input.subtotalRp} kurang dari minimum ${rule.minSubtotalRp}.`);
        }
        if (!rule.stackable) nonStackableCount += 1;
        if (nonStackableCount > 0 && input.ruleCodes.length > 1) {
          throw new ApiError(400, "VALIDATION_ERROR", `Diskon "${code}" tidak dapat ditumpuk dengan diskon lain.`);
        }
        let d = rule.kind === "NOMINAL" ? rule.value : Math.floor((input.subtotalRp * rule.value) / 10000);
        if (rule.maxDiscountRp !== null && d > rule.maxDiscountRp) d = rule.maxDiscountRp;
        totalDiscountRp += d;
        appliedCodes.push(rule.code);
      }
      const finalTotalRp = input.subtotalRp - totalDiscountRp;
      if (finalTotalRp < 0) {
        throw new ApiError(400, "VALIDATION_ERROR", `Total setelah diskon tidak boleh negatif (${finalTotalRp}).`);
      }
      return { subtotalRp: input.subtotalRp, totalDiscountRp, finalTotalRp, appliedCodes };
    },
  };
}

