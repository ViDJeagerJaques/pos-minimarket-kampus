import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { writeAudit } from "./audit.ts";
import { assertActor, canSeeInactive, requireAdmin } from "./authz.ts";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  SessionInvalidError,
  ValidationError,
} from "./errors.ts";
import type {
  Actor,
  AddIdentityPriceInput,
  CategoryDto,
  CreateCategoryInput,
  CreateProductInput,
  CreateSaleIdentityInput,
  CreateSupplierInput,
  IdentityPriceDto,
  LookupOptions,
  PackageCompositionApprovalDto,
  PackageCompositionDto,
  PackageComponentInput,
  ProductDto,
  SaleIdentityDto,
  SaleIdentityKind,
  SaleIdentityLookupDto,
  SaleIdentityRatioStatus,
  SupplierDto,
  UpdateProductInput,
} from "./types.ts";

const MAX_NAME_LENGTH = 120;
const MAX_SKU_LENGTH = 64;
const MAX_BARCODE_LENGTH = 64;
const MAX_QUERY_LENGTH = 80;
const MAX_REASON_LENGTH = 200;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

type ProductRow = {
  id: number;
  category_id: number;
  category_name: string;
  sku: string;
  name: string;
  price_rp: number;
  active: number;
  stock_on_hand: number;
};

type SaleIdentityRow = {
  id: number;
  product_id: number;
  kind: string;
  code: string;
  label: string;
  base_num: number;
  base_den: number;
  active: number;
  ratio_status: string;
  version: number;
};

type IdentityPriceRow = {
  id: number;
  identity_id: number;
  price_rp: number;
  effective_at_ms: number;
  changed_by: number;
  reason: string;
};

type PackageComponentRow = {
  component_product_id: number;
  qty_base: number;
};

type PackageCompositionApprovalRow = {
  package_identity_id: number;
  composition_version: number;
  base_num: number;
  base_den: number;
  rounding_policy: string;
  approved_by: number;
  approved_at_ms: number;
};

function normalizeText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${field} harus berupa teks.`, field);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new ValidationError(`${field} tidak boleh kosong.`, field);
  }
  if (trimmed.length > maxLength) {
    throw new ValidationError(`${field} maksimum ${maxLength} karakter.`, field);
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError(`${field} memuat karakter kontrol.`, field);
  }
  return trimmed;
}

/**
 * Barcode diperlakukan sebagai string agar nol di depan tidak hilang dan angka
 * yang dikirim sebagai number ditolak (DATABASE.md §7, DATA_PROTECTION.md §4).
 */
function normalizeBarcode(value: unknown, field = "barcode"): string {
  if (typeof value !== "string") {
    throw new ValidationError("Barcode harus berupa teks, bukan angka.", field);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new ValidationError("Barcode tidak boleh kosong.", field);
  }
  if (trimmed.length > MAX_BARCODE_LENGTH) {
    throw new ValidationError(`Barcode maksimum ${MAX_BARCODE_LENGTH} karakter.`, field);
  }
  if (!/^[\x21-\x7e]+$/.test(trimmed)) {
    throw new ValidationError("Barcode hanya boleh karakter ASCII yang terlihat tanpa spasi.", field);
  }
  return trimmed;
}

function normalizeSku(value: unknown): string {
  const sku = normalizeText(value, "sku", MAX_SKU_LENGTH);
  if (/\s/.test(sku)) {
    throw new ValidationError("SKU tidak boleh memuat spasi.", "sku");
  }
  return sku;
}

/** Uang disimpan sebagai INTEGER rupiah; float/NaN/negatif ditolak. */
function assertPriceRp(value: unknown, field = "priceRp"): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new ValidationError(
      `${field} harus bilangan bulat rupiah yang tidak negatif.`,
      field,
    );
  }
  return value;
}

function assertId(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new ValidationError(`${field} harus ID positif.`, field);
  }
  return value;
}

function assertLimit(value: number | undefined): number {
  if (value === undefined) {
    return DEFAULT_LIMIT;
  }
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new ValidationError("limit harus bilangan bulat positif.", "limit");
  }
  return Math.min(value, MAX_LIMIT);
}

function assertOffset(value: number | undefined): number {
  if (value === undefined) {
    return 0;
  }
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new ValidationError("offset harus bilangan bulat tidak negatif.", "offset");
  }
  return value;
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

function isUniqueConstraint(message: string, column: string): boolean {
  return message.includes("UNIQUE constraint failed") && message.includes(column);
}

const SALE_IDENTITY_KINDS: readonly SaleIdentityKind[] = ["BASE", "UNIT", "VARIANT", "PACKAGE"];
const SALE_IDENTITY_RATIO_STATUSES: readonly SaleIdentityRatioStatus[] = [
  "UNVERIFIED",
  "APPROVED",
];

function normalizeSaleIdentityKind(value: unknown): SaleIdentityKind {
  if (typeof value !== "string" || !SALE_IDENTITY_KINDS.includes(value as SaleIdentityKind)) {
    throw new ValidationError("kind harus BASE, UNIT, VARIANT, atau PACKAGE.", "kind");
  }
  return value as SaleIdentityKind;
}

function normalizeIdentityCode(value: unknown): string {
  const code = normalizeText(value, "code", MAX_SKU_LENGTH);
  if (/\s/.test(code)) {
    throw new ValidationError("Kode identitas tidak boleh memuat spasi.", "code");
  }
  return code;
}

function assertPositiveSafeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new ValidationError(`${field} harus bilangan bulat positif.`, field);
  }
  return value;
}

function assertTimestamp(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new ValidationError(`${field} harus timestamp bilangan bulat tidak negatif.`, field);
  }
  return value;
}

function gcd(left: number, right: number): number {
  let a = left;
  let b = right;
  while (b !== 0) {
    const next = a % b;
    a = b;
    b = next;
  }
  return a;
}

function normalizeIdentityRatio(
  kind: SaleIdentityKind,
  baseNumInput: unknown,
  baseDenInput: unknown,
): { baseNum: number; baseDen: number } {
  if (kind === "BASE" || kind === "PACKAGE") {
    const baseNum = baseNumInput === undefined ? 1 : assertPositiveSafeInteger(baseNumInput, "baseNum");
    const baseDen = baseDenInput === undefined ? 1 : assertPositiveSafeInteger(baseDenInput, "baseDen");
    if (baseNum !== 1 || baseDen !== 1) {
      throw new ValidationError(`Rasio identitas ${kind} harus 1/1.`, "baseNum");
    }
    return { baseNum: 1, baseDen: 1 };
  }
  if (baseNumInput === undefined || baseDenInput === undefined) {
    throw new ValidationError("baseNum dan baseDen wajib diisi untuk UNIT/VARIANT.", "baseNum");
  }
  const baseNum = assertPositiveSafeInteger(baseNumInput, "baseNum");
  const baseDen = assertPositiveSafeInteger(baseDenInput, "baseDen");
  const divisor = gcd(baseNum, baseDen);
  return { baseNum: baseNum / divisor, baseDen: baseDen / divisor };
}

function isForeignKeyConstraint(message: string): boolean {
  return message.includes("FOREIGN KEY constraint failed");
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export type CatalogServiceDeps = {
  /** Jam backend (epoch ms). Dapat diganti pada tes, bukan dari input klien. */
  now?: () => number;
};

export type CatalogService = ReturnType<typeof createCatalogService>;

export type PricingRoundingPolicy = "ROUND" | "FLOOR" | "CEIL";
export type TaxTreatmentMode = "NONE" | "INCLUDED" | "EXCLUDED";
export type PricingFormulaMode = "MARKUP" | "MARGIN";
export type DiscountRuleKind = "NOMINAL" | "PERCENT_BPS";

export type MarkupMarginSimulationResult = {
  costRp: number;
  sellingPriceRp: number;
  diffRp: number;
  markupBps: number;
  marginBps: number;
  markupPct: number;
  marginPct: number;
  persisted: false;
};

export type TaxTreatmentDto = {
  id: number;
  code: string;
  name: string;
  taxMode: TaxTreatmentMode;
  rateBps: number;
  roundingPolicy: PricingRoundingPolicy;
  version: number;
  effectiveAtMs: number;
  active: boolean;
  createdBy: number;
  createdAtMs: number;
};

export type PriceProposalDto = {
  id: number;
  productId: number;
  beforePriceRp: number;
  costBasisRp: number;
  taxTreatmentId: number | null;
  mode: PricingFormulaMode;
  rateBps: number;
  roundingPolicy: PricingRoundingPolicy;
  roundingStepRp: number;
  proposedPriceRp: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  proposedBy: number;
  proposedAtMs: number;
  reviewedBy: number | null;
  reviewedAtMs: number | null;
  reviewReason: string | null;
};

export type DiscountRuleDto = {
  id: number;
  code: string;
  name: string;
  kind: DiscountRuleKind;
  value: number;
  maxDiscountRp: number | null;
  minSubtotalRp: number | null;
  stackable: boolean;
  allowedRoles: Array<"ADMIN" | "CASHIER">;
  active: boolean;
  createdBy: number;
  createdAtMs: number;
  version: string;
};

function computeDiscountRuleVersion(rule: {
  code: string;
  name: string;
  kind: DiscountRuleKind;
  value: number;
  maxDiscountRp: number | null;
  minSubtotalRp: number | null;
  stackable: boolean;
  allowedRoles: Array<"ADMIN" | "CASHIER">;
  active: boolean;
}): string {
  return createHash("sha256")
    .update(
      JSON.stringify([
        rule.code,
        rule.name,
        rule.kind,
        rule.value,
        rule.maxDiscountRp,
        rule.minSubtotalRp,
        rule.stackable,
        rule.allowedRoles,
        rule.active,
      ]),
    )
    .digest("hex")
    .slice(0, 16);
}

export type SupplierQuotationDto = {
  id: number;
  supplierId: number;
  supplierName: string;
  productId: number;
  productSku: string;
  productName: string;
  unitCode: string;
  quotedPriceRp: number;
  quotedAtMs: number;
  validUntilMs: number | null;
  note: string | null;
  recordedBy: number;
  recordedAtMs: number;
  isActualCost: false;
  costBasis: "QUOTATION";
};

export type SupplierQuotationComparisonRow = {
  quotationId: number;
  supplierId: number;
  supplierName: string;
  unitCode: string;
  quotedPriceRp: number;
  quotedAtMs: number;
  validUntilMs: number | null;
  priceDiffFromLowestRp: number;
  isLowest: boolean;
};

export type SupplierQuotationComparisonResult = {
  productId: number;
  productSku: string;
  productName: string;
  unitCode: string;
  asOfMs: number;
  fromMs: number | null;
  isActualCost: false;
  costBasis: "QUOTATION";
  quotes: SupplierQuotationComparisonRow[];
};

export function createCatalogService(db: DatabaseSync, deps: CatalogServiceDeps = {}) {
  const now = deps.now ?? (() => Date.now());
  let pricingSchemaReady = false;
  let supplierQuotationSchemaReady = false;
  let searchIndexReady = false;

  function ensureSearchIndex(): void {
    if (searchIndexReady) return;
    db.exec(`
      CREATE INDEX IF NOT EXISTS ix_products_sku_nocase ON products(sku COLLATE NOCASE);
      CREATE INDEX IF NOT EXISTS ix_product_barcodes_barcode_nocase ON product_barcodes(barcode COLLATE NOCASE);

      CREATE VIRTUAL TABLE IF NOT EXISTS products_search_fts USING fts5(
        name,
        sku,
        category_name,
        barcodes,
        tokenize='trigram'
      );

      CREATE TRIGGER IF NOT EXISTS trg_products_fts_ai
      AFTER INSERT ON products
      BEGIN
        INSERT INTO products_search_fts(rowid, name, sku, category_name, barcodes)
        VALUES (
          NEW.id,
          NEW.name,
          NEW.sku,
          COALESCE((SELECT name FROM categories WHERE id = NEW.category_id), ''),
          COALESCE((SELECT GROUP_CONCAT(barcode, ' ') FROM product_barcodes WHERE product_id = NEW.id), '')
        );
      END;

      CREATE TRIGGER IF NOT EXISTS trg_products_fts_au
      AFTER UPDATE OF name, sku, category_id ON products
      BEGIN
        DELETE FROM products_search_fts WHERE rowid = OLD.id;
        INSERT INTO products_search_fts(rowid, name, sku, category_name, barcodes)
        VALUES (
          NEW.id,
          NEW.name,
          NEW.sku,
          COALESCE((SELECT name FROM categories WHERE id = NEW.category_id), ''),
          COALESCE((SELECT GROUP_CONCAT(barcode, ' ') FROM product_barcodes WHERE product_id = NEW.id), '')
        );
      END;

      CREATE TRIGGER IF NOT EXISTS trg_products_fts_ad
      AFTER DELETE ON products
      BEGIN
        DELETE FROM products_search_fts WHERE rowid = OLD.id;
      END;

      CREATE TRIGGER IF NOT EXISTS trg_product_barcodes_fts_ai
      AFTER INSERT ON product_barcodes
      BEGIN
        DELETE FROM products_search_fts WHERE rowid = NEW.product_id;
        INSERT INTO products_search_fts(rowid, name, sku, category_name, barcodes)
        SELECT p.id, p.name, p.sku, c.name,
               COALESCE((SELECT GROUP_CONCAT(b.barcode, ' ') FROM product_barcodes b WHERE b.product_id = p.id), '')
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.id = NEW.product_id;
      END;

      CREATE TRIGGER IF NOT EXISTS trg_product_barcodes_fts_ad
      AFTER DELETE ON product_barcodes
      BEGIN
        DELETE FROM products_search_fts WHERE rowid = OLD.product_id;
        INSERT INTO products_search_fts(rowid, name, sku, category_name, barcodes)
        SELECT p.id, p.name, p.sku, c.name,
               COALESCE((SELECT GROUP_CONCAT(b.barcode, ' ') FROM product_barcodes b WHERE b.product_id = p.id), '')
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.id = OLD.product_id;
      END;

      CREATE TRIGGER IF NOT EXISTS trg_categories_fts_au
      AFTER UPDATE OF name ON categories
      BEGIN
        DELETE FROM products_search_fts WHERE rowid IN (SELECT id FROM products WHERE category_id = NEW.id);
        INSERT INTO products_search_fts(rowid, name, sku, category_name, barcodes)
        SELECT p.id, p.name, p.sku, NEW.name,
               COALESCE((SELECT GROUP_CONCAT(b.barcode, ' ') FROM product_barcodes b WHERE b.product_id = p.id), '')
        FROM products p
        WHERE p.category_id = NEW.id;
      END;
    `);
    const missingRow = db
      .prepare(
        "SELECT 1 FROM products p WHERE NOT EXISTS (SELECT 1 FROM products_search_fts f WHERE f.rowid = p.id) LIMIT 1",
      )
      .get();
    if (missingRow) {
      db.exec(`
        INSERT INTO products_search_fts(rowid, name, sku, category_name, barcodes)
        SELECT p.id, p.name, p.sku, c.name,
               COALESCE((SELECT GROUP_CONCAT(b.barcode, ' ') FROM product_barcodes b WHERE b.product_id = p.id), '')
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE NOT EXISTS (SELECT 1 FROM products_search_fts f WHERE f.rowid = p.id);
      `);
    }
    searchIndexReady = true;
  }

  function buildFtsTrigramQuery(query: string): { ftsQuery: string | null } {
    const tokens = query.split(/\s+/).filter(Boolean);
    const trigramTokens = tokens.filter((token) => Array.from(token).length >= 3);
    if (trigramTokens.length === 0) {
      return { ftsQuery: null };
    }
    const ftsQuery = trigramTokens.map((token) => `"${token.replace(/"/g, '""')}"`).join(" ");
    return { ftsQuery };
  }

  function ensureSupplierQuotationTables(): void {
    if (supplierQuotationSchemaReady) return;
    db.exec(`
      CREATE TABLE IF NOT EXISTS supplier_quotations (
        id INTEGER PRIMARY KEY,
        supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        unit_code TEXT NOT NULL CHECK (length(trim(unit_code)) > 0),
        quoted_price_rp INTEGER NOT NULL CHECK (quoted_price_rp >= 0),
        quoted_at_ms INTEGER NOT NULL CHECK (quoted_at_ms >= 0),
        valid_until_ms INTEGER CHECK (valid_until_ms IS NULL OR valid_until_ms >= quoted_at_ms),
        note TEXT,
        recorded_by INTEGER NOT NULL REFERENCES users(id),
        recorded_at_ms INTEGER NOT NULL CHECK (recorded_at_ms >= 0)
      ) STRICT;

      CREATE INDEX IF NOT EXISTS idx_supplier_quotations_lookup
        ON supplier_quotations (product_id, unit_code, supplier_id, quoted_at_ms DESC, id DESC);

      CREATE TRIGGER IF NOT EXISTS trg_supplier_quotations_no_update
      BEFORE UPDATE ON supplier_quotations
      BEGIN
        SELECT RAISE(ABORT, 'Histori penawaran supplier bersifat immutable.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_supplier_quotations_no_delete
      BEFORE DELETE ON supplier_quotations
      BEGIN
        SELECT RAISE(ABORT, 'Histori penawaran supplier bersifat immutable.');
      END;
    `);
    supplierQuotationSchemaReady = true;
  }

  function ensurePricingCandidateTables(): void {
    if (pricingSchemaReady) return;
    db.exec(`
      CREATE TABLE IF NOT EXISTS pricing_tax_treatments (
        id INTEGER PRIMARY KEY,
        code TEXT NOT NULL CHECK (length(trim(code)) > 0),
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        tax_mode TEXT NOT NULL CHECK (tax_mode IN ('NONE', 'INCLUDED', 'EXCLUDED')),
        rate_bps INTEGER NOT NULL CHECK (rate_bps BETWEEN 0 AND 10000),
        rounding_policy TEXT NOT NULL CHECK (rounding_policy IN ('ROUND', 'FLOOR', 'CEIL')),
        version INTEGER NOT NULL CHECK (version > 0),
        effective_at_ms INTEGER NOT NULL CHECK (effective_at_ms >= 0),
        active INTEGER NOT NULL DEFAULT 0 CHECK (active IN (0, 1)),
        created_by INTEGER NOT NULL REFERENCES users(id),
        created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
        UNIQUE (code, version)
      ) STRICT;

      CREATE TABLE IF NOT EXISTS pricing_price_proposals (
        id INTEGER PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id),
        before_price_rp INTEGER NOT NULL CHECK (before_price_rp >= 0),
        cost_basis_rp INTEGER NOT NULL CHECK (cost_basis_rp > 0),
        tax_treatment_id INTEGER REFERENCES pricing_tax_treatments(id),
        mode TEXT NOT NULL CHECK (mode IN ('MARKUP', 'MARGIN')),
        rate_bps INTEGER NOT NULL CHECK (rate_bps >= 0),
        rounding_policy TEXT NOT NULL CHECK (rounding_policy IN ('ROUND', 'FLOOR', 'CEIL')),
        rounding_step_rp INTEGER NOT NULL CHECK (rounding_step_rp > 0),
        proposed_price_rp INTEGER NOT NULL CHECK (proposed_price_rp >= 0),
        reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
        status TEXT NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
        proposed_by INTEGER NOT NULL REFERENCES users(id),
        proposed_at_ms INTEGER NOT NULL CHECK (proposed_at_ms >= 0),
        reviewed_by INTEGER REFERENCES users(id),
        reviewed_at_ms INTEGER,
        review_reason TEXT
      ) STRICT;

      CREATE TABLE IF NOT EXISTS pricing_discount_rules (
        id INTEGER PRIMARY KEY,
        code TEXT NOT NULL UNIQUE CHECK (length(trim(code)) > 0),
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        kind TEXT NOT NULL CHECK (kind IN ('NOMINAL', 'PERCENT_BPS')),
        value INTEGER NOT NULL CHECK (value >= 0),
        max_discount_rp INTEGER CHECK (max_discount_rp IS NULL OR max_discount_rp >= 0),
        min_subtotal_rp INTEGER CHECK (min_subtotal_rp IS NULL OR min_subtotal_rp >= 0),
        stackable INTEGER NOT NULL CHECK (stackable IN (0, 1)),
        allowed_roles_json TEXT NOT NULL,
        active INTEGER NOT NULL DEFAULT 0 CHECK (active IN (0, 1)),
        created_by INTEGER NOT NULL REFERENCES users(id),
        created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0)
      ) STRICT;
    `);
    pricingSchemaReady = true;
  }

  function withTransaction<T>(operation: () => T): T {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = operation();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch {
        // Error asli tetap dilempar.
      }
      throw error;
    }
  }

  /**
   * Defense-in-depth: actor harus berasal dari akun aktif dan `role` yang
   * dikirim harus sama dengan role tersimpan. TASK-009 tetap wajib
   * memverifikasi token sesi; cek ini mencegah penulisan dengan sesi basi atau
   * objek actor yang dipalsukan pemanggil.
   */
  function assertActiveActor(actor: Actor): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1 || String(row.role) !== actor.role) {
      throw new SessionInvalidError();
    }
  }

  /** Validasi bentuk actor lalu cocokkan dengan akun tersimpan (semua operasi). */
  function requireVerifiedActor(actorInput: Actor): Actor {
    const actor = assertActor(actorInput);
    assertActiveActor(actor);
    return actor;
  }

  function requireCategory(categoryId: number): void {
    const row = db.prepare("SELECT 1 AS found FROM categories WHERE id = ?").get(categoryId) as
      | { found: number }
      | undefined;
    if (!row) {
      throw new ValidationError("Kategori tidak ditemukan.", "categoryId");
    }
  }

  function requireSuppliers(supplierIds: number[]): void {
    const statement = db.prepare("SELECT 1 AS found FROM suppliers WHERE id = ?");
    for (const supplierId of supplierIds) {
      if (!statement.get(supplierId)) {
        throw new ValidationError(`Supplier ${supplierId} tidak ditemukan.`, "supplierIds");
      }
    }
  }

  function requireProductRow(productId: number): ProductRow {
    const row = db
      .prepare(
        `SELECT p.id, p.category_id, c.name AS category_name, p.sku, p.name,
                p.price_rp, p.active,
                COALESCE((SELECT SUM(m.delta) FROM inventory_movements m
                          WHERE m.product_id = p.id), 0) AS stock_on_hand
         FROM products p JOIN categories c ON c.id = p.category_id
         WHERE p.id = ?`,
      )
      .get(productId) as ProductRow | undefined;
    if (!row) {
      throw new NotFoundError("Produk tidak ditemukan.");
    }
    return row;
  }

  function toProductDto(row: ProductRow): ProductDto {
    const barcodes = (
      db
        .prepare("SELECT barcode FROM product_barcodes WHERE product_id = ? ORDER BY barcode")
        .all(row.id) as Array<{ barcode: string }>
    ).map((entry) => entry.barcode);
    const supplierIds = (
      db
        .prepare("SELECT supplier_id FROM product_suppliers WHERE product_id = ? ORDER BY supplier_id")
        .all(row.id) as Array<{ supplier_id: number }>
    ).map((entry) => Number(entry.supplier_id));
    return {
      id: Number(row.id),
      categoryId: Number(row.category_id),
      categoryName: String(row.category_name),
      sku: String(row.sku),
      name: String(row.name),
      priceRp: Number(row.price_rp),
      active: Number(row.active) === 1,
      barcodes,
      supplierIds,
      stockOnHand: Number(row.stock_on_hand),
    };
  }

  function requireSaleIdentityRow(identityId: number): SaleIdentityRow {
    const row = db
      .prepare(
        `SELECT id, product_id, kind, code, label, base_num, base_den,
                active, ratio_status, version
         FROM sale_identities WHERE id = ?`,
      )
      .get(identityId) as SaleIdentityRow | undefined;
    if (!row) {
      throw new NotFoundError("Identitas penjualan tidak ditemukan.");
    }
    return row;
  }

  function requireVisibleSaleIdentity(identityId: number, includeInactive: boolean): SaleIdentityRow {
    const row = db
      .prepare(
        `SELECT si.id, si.product_id, si.kind, si.code, si.label,
                si.base_num, si.base_den, si.active, si.ratio_status, si.version,
                p.active AS product_active
         FROM sale_identities si
         JOIN products p ON p.id = si.product_id
         WHERE si.id = ?`,
      )
      .get(identityId) as (SaleIdentityRow & { product_active: number }) | undefined;
    if (!row) {
      throw new NotFoundError("Identitas penjualan tidak ditemukan.");
    }
    if (
      !includeInactive &&
      (Number(row.active) !== 1 || Number(row.product_active) !== 1)
    ) {
      throw new NotFoundError("Identitas penjualan tidak ditemukan.");
    }
    return row;
  }

  function readIdentityBarcodes(identityId: number): string[] {
    return (
      db
        .prepare("SELECT barcode FROM identity_barcodes WHERE identity_id = ? ORDER BY barcode")
        .all(identityId) as Array<{ barcode: string }>
    ).map((entry) => entry.barcode);
  }

  function toSaleIdentityDto(row: SaleIdentityRow): SaleIdentityDto {
    const status = String(row.ratio_status);
    if (!SALE_IDENTITY_RATIO_STATUSES.includes(status as SaleIdentityRatioStatus)) {
      throw new Error(`Status rasio identitas tidak dikenal: ${status}`);
    }
    return {
      id: Number(row.id),
      productId: Number(row.product_id),
      kind: String(row.kind) as SaleIdentityKind,
      code: String(row.code),
      label: String(row.label),
      baseNum: Number(row.base_num),
      baseDen: Number(row.base_den),
      active: Number(row.active) === 1,
      ratioStatus: status as SaleIdentityRatioStatus,
      version: Number(row.version),
      barcodes: readIdentityBarcodes(Number(row.id)),
    };
  }

  function toIdentityPriceDto(row: IdentityPriceRow): IdentityPriceDto {
    return {
      id: Number(row.id),
      identityId: Number(row.identity_id),
      priceRp: Number(row.price_rp),
      effectiveAtMs: Number(row.effective_at_ms),
      changedBy: Number(row.changed_by),
      reason: String(row.reason),
    };
  }

  function toPackageCompositionApprovalDto(
    row: PackageCompositionApprovalRow,
  ): PackageCompositionApprovalDto {
    return {
      packageIdentityId: Number(row.package_identity_id),
      compositionVersion: Number(row.composition_version),
      baseNum: Number(row.base_num),
      baseDen: Number(row.base_den),
      roundingPolicy: "EXACT",
      approvedBy: Number(row.approved_by),
      approvedAtMs: Number(row.approved_at_ms),
    };
  }

  function normalizeBarcodeList(barcodes: string[] | undefined): string[] {
    if (barcodes === undefined) {
      return [];
    }
    if (!Array.isArray(barcodes)) {
      throw new ValidationError("barcodes harus berupa daftar teks.", "barcodes");
    }
    const normalized: string[] = [];
    for (const barcode of barcodes) {
      const value = normalizeBarcode(barcode);
      if (normalized.includes(value)) {
        throw new ValidationError(`Barcode ganda di dalam permintaan: ${value}.`, "barcodes");
      }
      normalized.push(value);
    }
    return normalized;
  }

  function normalizeSupplierIds(supplierIds: unknown): number[] {
    if (!Array.isArray(supplierIds)) {
      throw new ValidationError("supplierIds harus berupa daftar ID.", "supplierIds");
    }
    const normalized: number[] = [];
    for (const supplierId of supplierIds) {
      const value = assertId(supplierId, "supplierIds");
      if (!normalized.includes(value)) {
        normalized.push(value);
      }
    }
    return normalized;
  }

  // ---------------------------------------------------------------------------
  // Kategori & supplier
  // ---------------------------------------------------------------------------

  function listCategories(actorInput: Actor): CategoryDto[] {
    requireVerifiedActor(actorInput);
    const rows = db
      .prepare("SELECT id, name FROM categories ORDER BY name COLLATE NOCASE")
      .all() as Array<{ id: number; name: string }>;
    return rows.map((row) => ({ id: Number(row.id), name: String(row.name) }));
  }

  function createCategory(actorInput: Actor, input: CreateCategoryInput): CategoryDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    return withTransaction(() => {
      assertActiveActor(actor);
      let result: { lastInsertRowid: number | bigint };
      try {
        result = db.prepare("INSERT INTO categories (name) VALUES (?)").run(name);
      } catch (error) {
        if (isUniqueConstraint(errorMessage(error), "categories.name")) {
          throw new ConflictError("DUPLICATE_CATEGORY", "Nama kategori sudah dipakai.", "name");
        }
        throw error;
      }
      const categoryId = Number(result.lastInsertRowid);
      writeAudit(db, {
        actorId: actor.userId,
        action: "CATEGORY_CREATED",
        entityType: "categories",
        entityId: categoryId,
        details: { name },
        nowMs: now(),
      });
      return { id: categoryId, name };
    });
  }

  function renameCategory(actorInput: Actor, categoryId: number, input: CreateCategoryInput): CategoryDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(categoryId, "categoryId");
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    return withTransaction(() => {
      assertActiveActor(actor);
      const current = db.prepare("SELECT name FROM categories WHERE id = ?").get(id) as
        | { name: string }
        | undefined;
      if (!current) {
        throw new NotFoundError("Kategori tidak ditemukan.");
      }
      if (String(current.name) === name) {
        return { id, name };
      }
      try {
        db.prepare("UPDATE categories SET name = ? WHERE id = ?").run(name, id);
      } catch (error) {
        if (isUniqueConstraint(errorMessage(error), "categories.name")) {
          throw new ConflictError("DUPLICATE_CATEGORY", "Nama kategori sudah dipakai.", "name");
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "CATEGORY_RENAMED",
        entityType: "categories",
        entityId: id,
        details: { oldName: String(current.name), newName: name },
        nowMs: now(),
      });
      return { id, name };
    });
  }

  function listSuppliers(actorInput: Actor): SupplierDto[] {
    requireVerifiedActor(actorInput);
    const rows = db
      .prepare("SELECT id, name FROM suppliers ORDER BY name COLLATE NOCASE")
      .all() as Array<{ id: number; name: string }>;
    return rows.map((row) => ({ id: Number(row.id), name: String(row.name) }));
  }

  function createSupplier(actorInput: Actor, input: CreateSupplierInput): SupplierDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    return withTransaction(() => {
      assertActiveActor(actor);
      const result = db.prepare("INSERT INTO suppliers (name) VALUES (?)").run(name);
      const supplierId = Number(result.lastInsertRowid);
      writeAudit(db, {
        actorId: actor.userId,
        action: "SUPPLIER_CREATED",
        entityType: "suppliers",
        entityId: supplierId,
        details: { name },
        nowMs: now(),
      });
      return { id: supplierId, name };
    });
  }

  function renameSupplier(actorInput: Actor, supplierId: number, input: CreateSupplierInput): SupplierDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(supplierId, "supplierId");
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    return withTransaction(() => {
      assertActiveActor(actor);
      const current = db.prepare("SELECT name FROM suppliers WHERE id = ?").get(id) as
        | { name: string }
        | undefined;
      if (!current) {
        throw new NotFoundError("Supplier tidak ditemukan.");
      }
      if (String(current.name) === name) {
        return { id, name };
      }
      db.prepare("UPDATE suppliers SET name = ? WHERE id = ?").run(name, id);
      writeAudit(db, {
        actorId: actor.userId,
        action: "SUPPLIER_RENAMED",
        entityType: "suppliers",
        entityId: id,
        details: { oldName: String(current.name), newName: name },
        nowMs: now(),
      });
      return { id, name };
    });
  }

  // ---------------------------------------------------------------------------
  // Produk & barcode
  // ---------------------------------------------------------------------------

  function listProducts(actorInput: Actor, options: LookupOptions = {}): ProductDto[] {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const limit = assertLimit(options.limit);
    const offset = assertOffset(options.offset);
    const barcode =
      options.barcode === undefined || options.barcode === "" ? null : normalizeBarcode(options.barcode);
    // Tipe runtime diperiksa sebelum `trim()` agar input non-string tetap
    // menghasilkan ValidationError (422), bukan TypeError mentah.
    const rawQuery = options.query;
    if (rawQuery !== undefined && typeof rawQuery !== "string") {
      throw new ValidationError("query harus berupa teks.", "query");
    }
    const query =
      rawQuery === undefined || rawQuery.trim() === ""
        ? null
        : normalizeText(rawQuery, "query", MAX_QUERY_LENGTH);

    let rows: ProductRow[];
    if (query !== null) {
      ensureSearchIndex();
      const { ftsQuery } = buildFtsTrigramQuery(query);
      const pattern = `%${escapeLike(query)}%`;
      const ftsClause =
        ftsQuery !== null
          ? "AND p.id IN (SELECT rowid FROM products_search_fts WHERE products_search_fts MATCH ?)"
          : "";
      const ftsParams = ftsQuery !== null ? [ftsQuery] : [];
      rows = db
        .prepare(
          `SELECT p.id, p.category_id, c.name AS category_name, p.sku, p.name,
                  p.price_rp, p.active,
                  COALESCE((SELECT SUM(m.delta) FROM inventory_movements m
                            WHERE m.product_id = p.id), 0) AS stock_on_hand
           FROM products p
           JOIN categories c ON c.id = p.category_id
           WHERE (? = 1 OR p.active = 1)
             ${ftsClause}
             AND (p.name LIKE ? ESCAPE '\\' COLLATE NOCASE
                  OR p.sku LIKE ? ESCAPE '\\' COLLATE NOCASE
                  OR c.name LIKE ? ESCAPE '\\' COLLATE NOCASE
                  OR EXISTS (
                    SELECT 1 FROM product_barcodes b
                    WHERE b.product_id = p.id AND b.barcode LIKE ? ESCAPE '\\' COLLATE NOCASE))
             AND (? IS NULL OR EXISTS (
                   SELECT 1 FROM product_barcodes b
                   WHERE b.product_id = p.id AND b.barcode = ?))
           ORDER BY p.active DESC, p.name COLLATE NOCASE, p.id ASC
           LIMIT ? OFFSET ?`,
        )
        .all(
          includeInactive ? 1 : 0,
          ...ftsParams,
          pattern,
          pattern,
          pattern,
          pattern,
          barcode,
          barcode,
          limit,
          offset,
        ) as ProductRow[];
    } else {
      rows = db
        .prepare(
          `SELECT p.id, p.category_id, c.name AS category_name, p.sku, p.name,
                  p.price_rp, p.active,
                  COALESCE((SELECT SUM(m.delta) FROM inventory_movements m
                            WHERE m.product_id = p.id), 0) AS stock_on_hand
           FROM products p
           JOIN categories c ON c.id = p.category_id
           WHERE (? = 1 OR p.active = 1)
             AND (? IS NULL OR EXISTS (
                   SELECT 1 FROM product_barcodes b
                   WHERE b.product_id = p.id AND b.barcode = ?))
           ORDER BY p.active DESC, p.name COLLATE NOCASE, p.id ASC
           LIMIT ? OFFSET ?`,
        )
        .all(includeInactive ? 1 : 0, barcode, barcode, limit, offset) as ProductRow[];
    }
    return rows.map(toProductDto);
  }

  function getProduct(actorInput: Actor, productId: number, options: LookupOptions = {}): ProductDto {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const id = assertId(productId, "productId");
    const row = requireProductRow(id);
    if (!includeInactive && Number(row.active) !== 1) {
      // CASHIER tidak boleh mengetahui produk nonaktif lewat lookup penjualan.
      throw new NotFoundError("Produk tidak ditemukan.");
    }
    return toProductDto(row);
  }

  /**
   * Lookup scan barcode. CASHIER hanya mendapat produk aktif; barcode tidak
   * dikenal atau produk nonaktif menghasilkan `null` (AC-02.02, AC-03.01).
   */
  function findByBarcode(
    actorInput: Actor,
    barcodeInput: string,
    options: LookupOptions = {},
  ): ProductDto | null {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const barcode = normalizeBarcode(barcodeInput);
    const row = db
      .prepare(
        `SELECT p.id, p.category_id, c.name AS category_name, p.sku, p.name,
                p.price_rp, p.active,
                COALESCE((SELECT SUM(m.delta) FROM inventory_movements m
                          WHERE m.product_id = p.id), 0) AS stock_on_hand
         FROM products p
         JOIN categories c ON c.id = p.category_id
         JOIN product_barcodes b ON b.product_id = p.id
         WHERE b.barcode = ? AND (? = 1 OR p.active = 1)`,
      )
      .get(barcode, includeInactive ? 1 : 0) as ProductRow | undefined;
    return row ? toProductDto(row) : null;
  }

  function createProduct(actorInput: Actor, input: CreateProductInput): ProductDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const categoryId = assertId(input?.categoryId, "categoryId");
    const sku = normalizeSku(input?.sku);
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    const priceRp = assertPriceRp(input?.priceRp);
    const barcodes = normalizeBarcodeList(input?.barcodes);
    const supplierIds = normalizeSupplierIds(input?.supplierIds === undefined ? [] : input.supplierIds);

    return withTransaction(() => {
      assertActiveActor(actor);
      requireCategory(categoryId);
      requireSuppliers(supplierIds);
      let productId: number;
      try {
        const result = db
          .prepare(
            `INSERT INTO products (category_id, sku, name, price_rp, active)
             VALUES (?, ?, ?, ?, 1)`,
          )
          .run(categoryId, sku, name, priceRp);
        productId = Number(result.lastInsertRowid);
      } catch (error) {
        const message = errorMessage(error);
        if (isUniqueConstraint(message, "products.sku")) {
          throw new ConflictError("DUPLICATE_SKU", "SKU sudah dipakai produk lain.", "sku");
        }
        if (isForeignKeyConstraint(message)) {
          throw new ValidationError("Referensi kategori tidak valid.", "categoryId");
        }
        throw error;
      }

      const insertBarcode = db.prepare(
        "INSERT INTO product_barcodes (barcode, product_id) VALUES (?, ?)",
      );
      const linkedIdentityBarcode = db.prepare(
        "SELECT 1 AS found FROM identity_barcodes WHERE barcode = ?",
      );
      for (const barcode of barcodes) {
        if (linkedIdentityBarcode.get(barcode)) {
          throw new ConflictError(
            "DUPLICATE_BARCODE",
            `Barcode ${barcode} sudah dipakai identitas penjualan.`,
            "barcodes",
          );
        }
        try {
          insertBarcode.run(barcode, productId);
        } catch (error) {
          const message = errorMessage(error);
          if (message.includes("product_barcodes")) {
            throw new ConflictError(
              "DUPLICATE_BARCODE",
              `Barcode ${barcode} sudah dipakai produk lain.`,
              "barcodes",
            );
          }
          throw error;
        }
      }

      const insertSupplier = db.prepare(
        "INSERT INTO product_suppliers (product_id, supplier_id) VALUES (?, ?)",
      );
      for (const supplierId of supplierIds) {
        insertSupplier.run(productId, supplierId);
      }

      writeAudit(db, {
        actorId: actor.userId,
        action: "PRODUCT_CREATED",
        entityType: "products",
        entityId: productId,
        details: { sku, name, priceRp, barcodeCount: barcodes.length },
        nowMs: now(),
      });
      for (const barcode of barcodes) {
        writeAudit(db, {
          actorId: actor.userId,
          action: "BARCODE_CHANGED",
          entityType: "products",
          entityId: productId,
          details: { barcode, change: "ADDED" },
          nowMs: now(),
        });
      }
      return toProductDto(requireProductRow(productId));
    });
  }

  function updateProduct(
    actorInput: Actor,
    productId: number,
    input: UpdateProductInput,
  ): ProductDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(productId, "productId");

    const hasName = input?.name !== undefined;
    const hasCategory = input?.categoryId !== undefined;
    const hasPrice = input?.priceRp !== undefined;
    const hasActive = input?.active !== undefined;
    if (!hasName && !hasCategory && !hasPrice && !hasActive) {
      throw new ValidationError("Tidak ada atribut produk yang diubah.", "patch");
    }
    const name = hasName ? normalizeText(input.name, "name", MAX_NAME_LENGTH) : null;
    const categoryId = hasCategory ? assertId(input.categoryId, "categoryId") : null;
    const priceRp = hasPrice ? assertPriceRp(input.priceRp) : null;
    if (hasActive && typeof input.active !== "boolean") {
      throw new ValidationError("active harus boolean.", "active");
    }

    return withTransaction(() => {
      assertActiveActor(actor);
      const current = requireProductRow(id);
      if (categoryId !== null) {
        requireCategory(categoryId);
      }

      const changedFields: string[] = [];
      if (name !== null && name !== String(current.name)) {
        db.prepare("UPDATE products SET name = ? WHERE id = ?").run(name, id);
        changedFields.push("name");
      }
      if (categoryId !== null && categoryId !== Number(current.category_id)) {
        db.prepare("UPDATE products SET category_id = ? WHERE id = ?").run(categoryId, id);
        changedFields.push("categoryId");
      }
      if (hasActive && (input.active === true ? 1 : 0) !== Number(current.active)) {
        db.prepare("UPDATE products SET active = ? WHERE id = ?").run(
          input.active === true ? 1 : 0,
          id,
        );
        changedFields.push("active");
      }
      if (priceRp !== null && priceRp !== Number(current.price_rp)) {
        // Hanya master harga yang berubah; snapshot di `sale_items` tidak disentuh.
        db.prepare("UPDATE products SET price_rp = ? WHERE id = ?").run(priceRp, id);
        writeAudit(db, {
          actorId: actor.userId,
          action: "PRICE_CHANGED",
          entityType: "products",
          entityId: id,
          details: {
            sku: String(current.sku),
            oldPriceRp: Number(current.price_rp),
            newPriceRp: priceRp,
          },
          nowMs: now(),
        });
      }
      if (changedFields.length > 0) {
        writeAudit(db, {
          actorId: actor.userId,
          action: "PRODUCT_UPDATED",
          entityType: "products",
          entityId: id,
          details: { sku: String(current.sku), changedFields },
          nowMs: now(),
        });
      }
      return toProductDto(requireProductRow(id));
    });
  }

  function setProductSuppliers(
    actorInput: Actor,
    productId: number,
    supplierIdsInput: number[],
  ): ProductDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(productId, "productId");
    const supplierIds = normalizeSupplierIds(supplierIdsInput);

    return withTransaction(() => {
      assertActiveActor(actor);
      const current = requireProductRow(id);
      requireSuppliers(supplierIds);
      db.prepare("DELETE FROM product_suppliers WHERE product_id = ?").run(id);
      const insert = db.prepare(
        "INSERT INTO product_suppliers (product_id, supplier_id) VALUES (?, ?)",
      );
      for (const supplierId of supplierIds) {
        insert.run(id, supplierId);
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRODUCT_UPDATED",
        entityType: "products",
        entityId: id,
        details: { sku: String(current.sku), changedFields: ["supplierIds"], supplierIds },
        nowMs: now(),
      });
      return toProductDto(requireProductRow(id));
    });
  }

  function addBarcode(actorInput: Actor, productId: number, barcodeInput: string): ProductDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(productId, "productId");
    const barcode = normalizeBarcode(barcodeInput);

    return withTransaction(() => {
      assertActiveActor(actor);
      const current = requireProductRow(id);
      const linkedIdentityBarcode = db
        .prepare("SELECT 1 AS found FROM identity_barcodes WHERE barcode = ?")
        .get(barcode);
      if (linkedIdentityBarcode) {
        throw new ConflictError(
          "DUPLICATE_BARCODE",
          `Barcode ${barcode} sudah dipakai identitas penjualan.`,
          "barcode",
        );
      }
      try {
        db.prepare("INSERT INTO product_barcodes (barcode, product_id) VALUES (?, ?)").run(
          barcode,
          id,
        );
      } catch (error) {
        if (errorMessage(error).includes("product_barcodes")) {
          throw new ConflictError(
            "DUPLICATE_BARCODE",
            `Barcode ${barcode} sudah dipakai produk lain.`,
            "barcode",
          );
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "BARCODE_CHANGED",
        entityType: "products",
        entityId: id,
        details: { sku: String(current.sku), barcode, change: "ADDED" },
        nowMs: now(),
      });
      return toProductDto(requireProductRow(id));
    });
  }

  function removeBarcode(actorInput: Actor, productId: number, barcodeInput: string): ProductDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(productId, "productId");
    const barcode = normalizeBarcode(barcodeInput);

    return withTransaction(() => {
      assertActiveActor(actor);
      const current = requireProductRow(id);
      const existing = db
        .prepare("SELECT 1 AS found FROM product_barcodes WHERE product_id = ? AND barcode = ?")
        .get(id, barcode) as { found: number } | undefined;
      if (!existing) {
        throw new NotFoundError("Barcode tidak terdaftar pada produk ini.");
      }
      db.prepare("DELETE FROM product_barcodes WHERE product_id = ? AND barcode = ?").run(id, barcode);
      writeAudit(db, {
        actorId: actor.userId,
        action: "BARCODE_CHANGED",
        entityType: "products",
        entityId: id,
        details: { sku: String(current.sku), barcode, change: "REMOVED" },
        nowMs: now(),
      });
      return toProductDto(requireProductRow(id));
    });
  }

  // ---------------------------------------------------------------------------
  // Domain kandidat identitas jual, barcode, harga, varian, dan paket
  // (V2-WP-017). Tidak dihubungkan ke route HTTP/UI/checkout; semua record
  // baru default nonaktif dan rasio UNVERIFIED.
  // ---------------------------------------------------------------------------

  function listSaleIdentities(
    actorInput: Actor,
    productIdInput?: number,
    options: { includeInactive?: boolean } = {},
  ): SaleIdentityDto[] {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const productId =
      productIdInput === undefined ? null : assertId(productIdInput, "productId");
    const rows = db
      .prepare(
        `SELECT si.id, si.product_id, si.kind, si.code, si.label, si.base_num,
                si.base_den, si.active, si.ratio_status, si.version
         FROM sale_identities si
         JOIN products p ON p.id = si.product_id
         WHERE (? IS NULL OR si.product_id = ?)
           AND (? = 1 OR (si.active = 1 AND p.active = 1))
         ORDER BY si.kind, si.code COLLATE NOCASE, si.id`,
      )
      .all(productId, productId, includeInactive ? 1 : 0) as SaleIdentityRow[];
    return rows.map(toSaleIdentityDto);
  }

  function createSaleIdentity(
    actorInput: Actor,
    input: CreateSaleIdentityInput,
  ): SaleIdentityDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const productId = assertId(input?.productId, "productId");
    const kind = normalizeSaleIdentityKind(input?.kind);
    const code = normalizeIdentityCode(input?.code);
    const label = normalizeText(input?.label, "label", MAX_NAME_LENGTH);
    const ratio = normalizeIdentityRatio(kind, input?.baseNum, input?.baseDen);

    return withTransaction(() => {
      assertActiveActor(actor);
      requireProductRow(productId);
      if (kind === "PACKAGE") {
        const componentRef = db
          .prepare(
            "SELECT 1 AS found FROM package_components WHERE component_product_id = ? LIMIT 1",
          )
          .get(productId);
        if (componentRef) {
          throw new ValidationError(
            "Produk sudah dipakai sebagai komponen paket; identitas PACKAGE tidak boleh dibuat untuk produk ini.",
            "productId",
          );
        }
      }
      let identityId: number;
      try {
        const result = db
          .prepare(
            `INSERT INTO sale_identities (
               product_id, kind, code, label, base_num, base_den,
               active, ratio_status, version
             ) VALUES (?, ?, ?, ?, ?, ?, 0, 'UNVERIFIED', 1)`,
          )
          .run(productId, kind, code, label, ratio.baseNum, ratio.baseDen);
        identityId = Number(result.lastInsertRowid);
      } catch (error) {
        const message = errorMessage(error);
        if (isUniqueConstraint(message, "sale_identities.code")) {
          throw new ConflictError("DUPLICATE_SKU", `Kode identitas ${code} sudah dipakai.`, "code");
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRODUCT_UPDATED",
        entityType: "sale_identities",
        entityId: identityId,
        details: {
          change: "SALE_IDENTITY_CREATED",
          productId,
          kind,
          code,
          baseNum: ratio.baseNum,
          baseDen: ratio.baseDen,
          active: false,
          ratioStatus: "UNVERIFIED",
        },
        nowMs: now(),
      });
      return toSaleIdentityDto(requireSaleIdentityRow(identityId));
    });
  }

  function addIdentityBarcode(
    actorInput: Actor,
    identityIdInput: number,
    barcodeInput: string,
  ): SaleIdentityDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const identityId = assertId(identityIdInput, "identityId");
    const barcode = normalizeBarcode(barcodeInput);

    return withTransaction(() => {
      assertActiveActor(actor);
      requireSaleIdentityRow(identityId);
      const legacy = db
        .prepare("SELECT 1 AS found FROM product_barcodes WHERE barcode = ?")
        .get(barcode);
      const existing = db
        .prepare("SELECT 1 AS found FROM identity_barcodes WHERE barcode = ?")
        .get(barcode);
      if (legacy || existing) {
        throw new ConflictError(
          "DUPLICATE_BARCODE",
          `Barcode ${barcode} sudah dipakai.`,
          "barcode",
        );
      }
      try {
        db.prepare("INSERT INTO identity_barcodes (barcode, identity_id) VALUES (?, ?)").run(
          barcode,
          identityId,
        );
      } catch (error) {
        if (errorMessage(error).includes("identity_barcodes")) {
          throw new ConflictError(
            "DUPLICATE_BARCODE",
            `Barcode ${barcode} sudah dipakai.`,
            "barcode",
          );
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "BARCODE_CHANGED",
        entityType: "sale_identities",
        entityId: identityId,
        details: { identityId, barcode, change: "ADDED", status: "CANDIDATE" },
        nowMs: now(),
      });
      return toSaleIdentityDto(requireSaleIdentityRow(identityId));
    });
  }

  function listIdentityBarcodes(
    actorInput: Actor,
    identityIdInput: number,
    options: { includeInactive?: boolean } = {},
  ): string[] {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const identityId = assertId(identityIdInput, "identityId");
    requireVisibleSaleIdentity(identityId, includeInactive);
    return readIdentityBarcodes(identityId);
  }

  function addIdentityPrice(
    actorInput: Actor,
    identityIdInput: number,
    input: AddIdentityPriceInput,
  ): IdentityPriceDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const identityId = assertId(identityIdInput, "identityId");
    const priceRp = assertPriceRp(input?.priceRp, "priceRp");
    const effectiveAtMs =
      input?.effectiveAtMs === undefined
        ? now()
        : assertTimestamp(input.effectiveAtMs, "effectiveAtMs");
    const reason = normalizeText(input?.reason, "reason", MAX_REASON_LENGTH);

    return withTransaction(() => {
      assertActiveActor(actor);
      const identity = requireSaleIdentityRow(identityId);
      const previous = db
        .prepare(
          `SELECT price_rp FROM identity_prices
           WHERE identity_id = ? AND effective_at_ms < ?
           ORDER BY effective_at_ms DESC, id DESC LIMIT 1`,
        )
        .get(identityId, effectiveAtMs) as { price_rp: number } | undefined;
      let priceId: number;
      try {
        const result = db
          .prepare(
            `INSERT INTO identity_prices (
               identity_id, price_rp, effective_at_ms, changed_by, reason
             ) VALUES (?, ?, ?, ?, ?)`,
          )
          .run(identityId, priceRp, effectiveAtMs, actor.userId, reason);
        priceId = Number(result.lastInsertRowid);
      } catch (error) {
        const message = errorMessage(error);
        if (message.includes("UNIQUE constraint failed") && message.includes("identity_prices")) {
          throw new ConflictError(
            "DUPLICATE_SKU",
            "Harga untuk waktu efektif tersebut sudah tersimpan.",
            "effectiveAtMs",
          );
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRICE_CHANGED",
        entityType: "sale_identities",
        entityId: identityId,
        details: {
          productId: Number(identity.product_id),
          identityId,
          code: String(identity.code),
          oldPriceRp: previous ? Number(previous.price_rp) : null,
          newPriceRp: priceRp,
          effectiveAtMs,
          reason,
          ratioStatus: String(identity.ratio_status),
        },
        nowMs: now(),
      });
      const row = db
        .prepare(
          `SELECT id, identity_id, price_rp, effective_at_ms, changed_by, reason
           FROM identity_prices WHERE id = ?`,
        )
        .get(priceId) as IdentityPriceRow;
      return toIdentityPriceDto(row);
    });
  }

  function getIdentityPrice(
    actorInput: Actor,
    identityIdInput: number,
    options: { atMs?: number; includeInactive?: boolean } = {},
  ): IdentityPriceDto | null {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const identityId = assertId(identityIdInput, "identityId");
    const atMs =
      options.atMs === undefined ? now() : assertTimestamp(options.atMs, "atMs");
    requireVisibleSaleIdentity(identityId, includeInactive);
    const row = db
      .prepare(
        `SELECT id, identity_id, price_rp, effective_at_ms, changed_by, reason
         FROM identity_prices
         WHERE identity_id = ? AND effective_at_ms <= ?
         ORDER BY effective_at_ms DESC, id DESC LIMIT 1`,
      )
      .get(identityId, atMs) as IdentityPriceRow | undefined;
    return row ? toIdentityPriceDto(row) : null;
  }

  function lookupSaleIdentityByBarcode(
    actorInput: Actor,
    barcodeInput: string,
    options: { atMs?: number; includeInactive?: boolean } = {},
  ): SaleIdentityLookupDto | null {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const barcode = normalizeBarcode(barcodeInput);
    const atMs =
      options.atMs === undefined ? now() : assertTimestamp(options.atMs, "atMs");
    const row = db
      .prepare(
        `SELECT si.id, si.product_id, si.kind, si.code, si.label,
                si.base_num, si.base_den, si.active, si.ratio_status, si.version
         FROM identity_barcodes ib
         JOIN sale_identities si ON si.id = ib.identity_id
         JOIN products p ON p.id = si.product_id
         WHERE ib.barcode = ? AND (? = 1 OR (si.active = 1 AND p.active = 1))`,
      )
      .get(barcode, includeInactive ? 1 : 0) as SaleIdentityRow | undefined;
    if (!row) {
      return null;
    }
    const price = db
      .prepare(
        `SELECT price_rp, effective_at_ms
         FROM identity_prices
         WHERE identity_id = ? AND effective_at_ms <= ?
         ORDER BY effective_at_ms DESC, id DESC LIMIT 1`,
      )
      .get(Number(row.id), atMs) as { price_rp: number; effective_at_ms: number } | undefined;
    return {
      ...toSaleIdentityDto(row),
      priceRp: price ? Number(price.price_rp) : null,
      priceEffectiveAtMs: price ? Number(price.effective_at_ms) : null,
    };
  }

  function createPackageComposition(
    actorInput: Actor,
    packageIdentityIdInput: number,
    componentsInput: PackageComponentInput[],
  ): PackageCompositionDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const packageIdentityId = assertId(packageIdentityIdInput, "packageIdentityId");
    if (!Array.isArray(componentsInput) || componentsInput.length === 0) {
      throw new ValidationError("Komponen paket wajib berupa daftar tidak kosong.", "components");
    }
    const seen = new Set<number>();
    const normalized: Array<{ componentProductId: number; qtyBase: number }> = [];
    for (const component of componentsInput) {
      if (typeof component !== "object" || component === null) {
        throw new ValidationError("Komponen paket tidak valid.", "components");
      }
      const componentProductId = assertId(component.componentProductId, "componentProductId");
      const qtyBase = assertPositiveSafeInteger(component.qtyBase, "qtyBase");
      if (seen.has(componentProductId)) {
        throw new ValidationError(
          `Produk komponen ${componentProductId} ganda di dalam paket.`,
          "components",
        );
      }
      seen.add(componentProductId);
      normalized.push({ componentProductId, qtyBase });
    }
    normalized.sort((left, right) => left.componentProductId - right.componentProductId);

    return withTransaction(() => {
      assertActiveActor(actor);
      const packageRow = requireSaleIdentityRow(packageIdentityId);
      if (String(packageRow.kind) !== "PACKAGE") {
        throw new ValidationError(
          "Komposisi hanya boleh dibuat untuk identitas paket.",
          "packageIdentityId",
        );
      }
      const findProduct = db.prepare("SELECT 1 AS found FROM products WHERE id = ?");
      const findPackageProduct = db.prepare(
        "SELECT 1 AS found FROM sale_identities WHERE product_id = ? AND kind = 'PACKAGE' LIMIT 1",
      );
      for (const component of normalized) {
        if (!findProduct.get(component.componentProductId)) {
          throw new ValidationError(
            `Produk komponen ${component.componentProductId} tidak ditemukan.`,
            "components",
          );
        }
        if (component.componentProductId === Number(packageRow.product_id)) {
          throw new ValidationError(
            "Paket tidak boleh memuat produknya sendiri (siklus).",
            "components",
          );
        }
        if (findPackageProduct.get(component.componentProductId)) {
          throw new ValidationError(
            "Paket bersarang atau siklus belum diizinkan tanpa SOP.",
            "components",
          );
        }
      }
      const maxRow = db
        .prepare(
          `SELECT MAX(composition_version) AS version
           FROM package_components WHERE package_identity_id = ?`,
        )
        .get(packageIdentityId) as { version: number | null } | undefined;
      const version = Number(maxRow?.version ?? 0) + 1;
      const insert = db.prepare(
        `INSERT INTO package_components (
           package_identity_id, composition_version, component_product_id, qty_base
         ) VALUES (?, ?, ?, ?)`,
      );
      for (const component of normalized) {
        insert.run(packageIdentityId, version, component.componentProductId, component.qtyBase);
      }
      // Versi baru membatalkan persetujuan versi lama secara eksplisit agar tidak
      // ada komposisi yang tetap dianggap disetujui secara implisit.
      db.prepare(
        "DELETE FROM package_composition_approvals WHERE package_identity_id = ?",
      ).run(packageIdentityId);
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRODUCT_UPDATED",
        entityType: "sale_identities",
        entityId: packageIdentityId,
        details: {
          change: "PACKAGE_COMPOSITION_CREATED",
          packageIdentityId,
          packageProductId: Number(packageRow.product_id),
          compositionVersion: version,
          componentCount: normalized.length,
          approvalRevoked: true,
        },
        nowMs: now(),
      });
      return {
        packageIdentityId,
        version,
        components: normalized.map((component) => ({ ...component })),
      };
    });
  }

  /**
   * Menyetujui satu versi komposisi paket secara eksplisit. Persetujuan ini
   * mengikat versi, satuan dasar 1/1, rasio, dan kebijakan pembulatan EXACT;
   * tidak mengaktifkan identitas maupun membuka penjualan toko.
   */
  function approvePackageComposition(
    actorInput: Actor,
    packageIdentityIdInput: number,
    versionInput: number,
  ): PackageCompositionApprovalDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const packageIdentityId = assertId(packageIdentityIdInput, "packageIdentityId");
    const version = assertPositiveSafeInteger(versionInput, "version");

    return withTransaction(() => {
      assertActiveActor(actor);
      const identity = requireSaleIdentityRow(packageIdentityId);
      if (String(identity.kind) !== "PACKAGE") {
        throw new ValidationError(
          "Persetujuan komposisi hanya untuk identitas paket.",
          "packageIdentityId",
        );
      }
      if (Number(identity.base_num) !== 1 || Number(identity.base_den) !== 1) {
        throw new ValidationError(
          "Satuan dasar paket harus 1/1 sebelum komposisi disetujui.",
          "packageIdentityId",
        );
      }
      const composition = db
        .prepare(
          `SELECT 1 AS found FROM package_components
           WHERE package_identity_id = ? AND composition_version = ? LIMIT 1`,
        )
        .get(packageIdentityId, version);
      if (!composition) {
        throw new NotFoundError(`Komposisi paket versi ${version} tidak ditemukan.`);
      }
      db.prepare(
        `INSERT INTO package_composition_approvals (
           package_identity_id, composition_version, base_num, base_den,
           rounding_policy, approved_by, approved_at_ms
         ) VALUES (?, ?, 1, 1, 'EXACT', ?, ?)
         ON CONFLICT(package_identity_id) DO UPDATE SET
           composition_version = excluded.composition_version,
           base_num = excluded.base_num,
           base_den = excluded.base_den,
           rounding_policy = excluded.rounding_policy,
           approved_by = excluded.approved_by,
           approved_at_ms = excluded.approved_at_ms`,
      ).run(packageIdentityId, version, actor.userId, now());
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRODUCT_UPDATED",
        entityType: "sale_identities",
        entityId: packageIdentityId,
        details: {
          change: "PACKAGE_COMPOSITION_APPROVED",
          packageIdentityId,
          compositionVersion: version,
          baseNum: 1,
          baseDen: 1,
          roundingPolicy: "EXACT",
        },
        nowMs: now(),
      });
      const row = db
        .prepare(
          `SELECT package_identity_id, composition_version, base_num, base_den,
                  rounding_policy, approved_by, approved_at_ms
           FROM package_composition_approvals WHERE package_identity_id = ?`,
        )
        .get(packageIdentityId) as PackageCompositionApprovalRow;
      return toPackageCompositionApprovalDto(row);
    });
  }

  function getPackageCompositionApproval(
    actorInput: Actor,
    packageIdentityIdInput: number,
    options: { includeInactive?: boolean } = {},
  ): PackageCompositionApprovalDto | null {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const packageIdentityId = assertId(packageIdentityIdInput, "packageIdentityId");
    const identity = requireVisibleSaleIdentity(packageIdentityId, includeInactive);
    if (String(identity.kind) !== "PACKAGE") {
      throw new ValidationError("Identitas yang diminta bukan paket.", "packageIdentityId");
    }
    const row = db
      .prepare(
        `SELECT package_identity_id, composition_version, base_num, base_den,
                rounding_policy, approved_by, approved_at_ms
         FROM package_composition_approvals WHERE package_identity_id = ?`,
      )
      .get(packageIdentityId) as PackageCompositionApprovalRow | undefined;
    return row ? toPackageCompositionApprovalDto(row) : null;
  }

  function getPackageComposition(
    actorInput: Actor,
    packageIdentityIdInput: number,
    versionInput?: number,
    options: { includeInactive?: boolean } = {},
  ): PackageCompositionDto {
    const actor = requireVerifiedActor(actorInput);
    const includeInactive = canSeeInactive(actor, options.includeInactive);
    const packageIdentityId = assertId(packageIdentityIdInput, "packageIdentityId");
    const requestedVersion =
      versionInput === undefined ? null : assertPositiveSafeInteger(versionInput, "version");
    const packageRow = requireVisibleSaleIdentity(packageIdentityId, includeInactive);
    if (String(packageRow.kind) !== "PACKAGE") {
      throw new ValidationError("Identitas yang diminta bukan paket.", "packageIdentityId");
    }
    let version = requestedVersion;
    if (version === null) {
      const maxRow = db
        .prepare(
          `SELECT MAX(composition_version) AS version
           FROM package_components WHERE package_identity_id = ?`,
        )
        .get(packageIdentityId) as { version: number | null } | undefined;
      if (!maxRow || maxRow.version === null) {
        throw new NotFoundError("Komposisi paket belum ada.");
      }
      version = Number(maxRow.version);
    }
    const rows = db
      .prepare(
        `SELECT component_product_id, qty_base
         FROM package_components
         WHERE package_identity_id = ? AND composition_version = ?
         ORDER BY component_product_id`,
      )
      .all(packageIdentityId, version) as PackageComponentRow[];
    if (rows.length === 0) {
      throw new NotFoundError("Komposisi paket tidak ditemukan.");
    }
    return {
      packageIdentityId,
      version,
      components: rows.map((row) => ({
        componentProductId: Number(row.component_product_id),
        qtyBase: Number(row.qty_base),
      })),
    };
  }

  function assertPricingRoundingPolicy(value: unknown, field = "roundingPolicy"): PricingRoundingPolicy {
    if (value !== "ROUND" && value !== "FLOOR" && value !== "CEIL") {
      throw new ValidationError(
        `${field} wajib salah satu dari ROUND, FLOOR, atau CEIL (tidak ada default produksi).`,
        field,
      );
    }
    return value;
  }

  function applyRationalStepRounding(
    numerator: bigint,
    denominator: bigint,
    policy: PricingRoundingPolicy,
    stepRp: bigint,
  ): number {
    if (denominator <= 0n || stepRp <= 0n || numerator < 0n) {
      throw new ValidationError("Hasil perhitungan harga tidak valid.", "proposedPriceRp");
    }
    const scaledDenom = denominator * stepRp;
    const quotient = numerator / scaledDenom;
    const remainder = numerator % scaledDenom;
    let roundedUnits = quotient;
    if (policy === "CEIL") {
      if (remainder > 0n) roundedUnits += 1n;
    } else if (policy === "ROUND") {
      if (remainder * 2n >= scaledDenom) roundedUnits += 1n;
    }
    const result = roundedUnits * stepRp;
    if (result > BigInt(Number.MAX_SAFE_INTEGER) || result < 0n) {
      throw new ValidationError("Harga hasil pembulatan melebihi batas integer aman.", "proposedPriceRp");
    }
    return Number(result);
  }

  function simulateMarkupVsMargin(
    actorInput: Actor,
    input: { costRp?: unknown; sellingPriceRp?: unknown },
  ): MarkupMarginSimulationResult {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const costRp = assertPositiveSafeInteger(input?.costRp, "costRp");
    const sellingPriceRp = assertPositiveSafeInteger(input?.sellingPriceRp, "sellingPriceRp");
    const diffRp = sellingPriceRp - costRp;
    const markupBps = Math.round((diffRp * 10000) / costRp);
    const marginBps = Math.round((diffRp * 10000) / sellingPriceRp);
    return {
      costRp,
      sellingPriceRp,
      diffRp,
      markupBps,
      marginBps,
      markupPct: Number(((diffRp * 100) / costRp).toFixed(2)),
      marginPct: Number(((diffRp * 100) / sellingPriceRp).toFixed(2)),
      persisted: false,
    };
  }

  function configureTaxTreatment(
    actorInput: Actor,
    input: {
      code?: unknown;
      name?: unknown;
      taxMode?: unknown;
      rateBps?: unknown;
      roundingPolicy?: unknown;
      version?: unknown;
      effectiveAtMs?: unknown;
      active?: unknown;
    },
  ): TaxTreatmentDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const code = normalizeIdentityCode(input?.code);
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    if (
      input?.taxMode !== "NONE" &&
      input?.taxMode !== "INCLUDED" &&
      input?.taxMode !== "EXCLUDED"
    ) {
      throw new ValidationError("taxMode wajib NONE, INCLUDED, atau EXCLUDED.", "taxMode");
    }
    const taxMode = input.taxMode as TaxTreatmentMode;
    if (
      typeof input?.rateBps !== "number" ||
      !Number.isSafeInteger(input.rateBps) ||
      input.rateBps < 0 ||
      input.rateBps > 10000
    ) {
      throw new ValidationError(
        "rateBps wajib bilangan bulat 0-10000 secara eksplisit (tidak hardcode 11%).",
        "rateBps",
      );
    }
    const rateBps = input.rateBps;
    if (taxMode === "NONE" && rateBps !== 0) {
      throw new ValidationError("taxMode NONE wajib memiliki rateBps = 0.", "rateBps");
    }
    const roundingPolicy = assertPricingRoundingPolicy(input?.roundingPolicy);
    const version = assertPositiveSafeInteger(input?.version, "version");
    if (
      typeof input?.effectiveAtMs !== "number" ||
      !Number.isSafeInteger(input.effectiveAtMs) ||
      input.effectiveAtMs < 0
    ) {
      throw new ValidationError("effectiveAtMs wajib epoch ms non-negatif.", "effectiveAtMs");
    }
    const effectiveAtMs = input.effectiveAtMs;
    const active = input?.active === true ? 1 : 0;
    const nowMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      let insertedId: number;
      try {
        const res = db
          .prepare(
            `INSERT INTO pricing_tax_treatments
               (code, name, tax_mode, rate_bps, rounding_policy, version, effective_at_ms, active, created_by, created_at_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            code,
            name,
            taxMode,
            rateBps,
            roundingPolicy,
            version,
            effectiveAtMs,
            active,
            actor.userId,
            nowMs,
          );
        insertedId = Number(res.lastInsertRowid);
      } catch (error) {
        if (errorMessage(error).includes("UNIQUE constraint failed")) {
          throw new ConflictError("DUPLICATE_SKU", `Perlakuan pajak ${code} versi ${version} sudah ada.`, "version");
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "TAX_TREATMENT_CONFIGURED",
        entityType: "pricing_tax_treatments",
        entityId: insertedId,
        details: { code, taxMode, rateBps, version, effectiveAtMs, active: active === 1 },
        nowMs,
      });
      return {
        id: insertedId,
        code,
        name,
        taxMode,
        rateBps,
        roundingPolicy,
        version,
        effectiveAtMs,
        active: active === 1,
        createdBy: actor.userId,
        createdAtMs: nowMs,
      };
    });
  }

  function listTaxTreatments(actorInput: Actor): TaxTreatmentDto[] {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const rows = db
      .prepare(
        `SELECT id, code, name, tax_mode, rate_bps, rounding_policy, version, effective_at_ms,
                active, created_by, created_at_ms
         FROM pricing_tax_treatments
         ORDER BY code, version DESC`,
      )
      .all() as Array<{
      id: number;
      code: string;
      name: string;
      tax_mode: TaxTreatmentMode;
      rate_bps: number;
      rounding_policy: PricingRoundingPolicy;
      version: number;
      effective_at_ms: number;
      active: number;
      created_by: number;
      created_at_ms: number;
    }>;
    return rows.map((row) => ({
      id: Number(row.id),
      code: String(row.code),
      name: String(row.name),
      taxMode: row.tax_mode,
      rateBps: Number(row.rate_bps),
      roundingPolicy: row.rounding_policy,
      version: Number(row.version),
      effectiveAtMs: Number(row.effective_at_ms),
      active: Number(row.active) === 1,
      createdBy: Number(row.created_by),
      createdAtMs: Number(row.created_at_ms),
    }));
  }

  function mapProposalRow(row: {
    id: number;
    product_id: number;
    before_price_rp: number;
    cost_basis_rp: number;
    tax_treatment_id: number | null;
    mode: PricingFormulaMode;
    rate_bps: number;
    rounding_policy: PricingRoundingPolicy;
    rounding_step_rp: number;
    proposed_price_rp: number;
    reason: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    proposed_by: number;
    proposed_at_ms: number;
    reviewed_by: number | null;
    reviewed_at_ms: number | null;
    review_reason: string | null;
  }): PriceProposalDto {
    return {
      id: Number(row.id),
      productId: Number(row.product_id),
      beforePriceRp: Number(row.before_price_rp),
      costBasisRp: Number(row.cost_basis_rp),
      taxTreatmentId: row.tax_treatment_id === null ? null : Number(row.tax_treatment_id),
      mode: row.mode,
      rateBps: Number(row.rate_bps),
      roundingPolicy: row.rounding_policy,
      roundingStepRp: Number(row.rounding_step_rp),
      proposedPriceRp: Number(row.proposed_price_rp),
      reason: String(row.reason),
      status: row.status,
      proposedBy: Number(row.proposed_by),
      proposedAtMs: Number(row.proposed_at_ms),
      reviewedBy: row.reviewed_by === null ? null : Number(row.reviewed_by),
      reviewedAtMs: row.reviewed_at_ms === null ? null : Number(row.reviewed_at_ms),
      reviewReason: row.review_reason === null ? null : String(row.review_reason),
    };
  }

  function createPriceProposal(
    actorInput: Actor,
    input: {
      productId?: unknown;
      expectedCurrentPriceRp?: unknown;
      costBasisRp?: unknown;
      taxTreatmentId?: unknown;
      mode?: unknown;
      rateBps?: unknown;
      roundingPolicy?: unknown;
      roundingStepRp?: unknown;
      reason?: unknown;
    },
  ): PriceProposalDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const productId = assertId(input?.productId, "productId");
    const expectedCurrentPriceRp = assertPriceRp(
      input?.expectedCurrentPriceRp,
      "expectedCurrentPriceRp",
    );
    const costBasisRp = assertPositiveSafeInteger(input?.costBasisRp, "costBasisRp");
    const taxTreatmentId =
      input?.taxTreatmentId === undefined || input?.taxTreatmentId === null
        ? null
        : assertId(input.taxTreatmentId, "taxTreatmentId");
    if (input?.mode !== "MARKUP" && input?.mode !== "MARGIN") {
      throw new ValidationError("mode wajib MARKUP atau MARGIN.", "mode");
    }
    const mode = input.mode as PricingFormulaMode;
    if (
      typeof input?.rateBps !== "number" ||
      !Number.isSafeInteger(input.rateBps) ||
      input.rateBps < 0
    ) {
      throw new ValidationError("rateBps wajib bilangan bulat non-negatif.", "rateBps");
    }
    const rateBps = input.rateBps;
    if (mode === "MARGIN" && rateBps >= 10000) {
      throw new ValidationError("Margin harus kurang dari 100% (< 10000 bps).", "rateBps");
    }
    const roundingPolicy = assertPricingRoundingPolicy(input?.roundingPolicy);
    const roundingStepRp = assertPositiveSafeInteger(input?.roundingStepRp, "roundingStepRp");
    const reason = normalizeText(input?.reason, "reason", MAX_REASON_LENGTH);
    const nowMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      const product = requireProductRow(productId);
      if (Number(product.price_rp) !== expectedCurrentPriceRp) {
        throw new ConflictError(
          "VALIDATION_ERROR",
          `Harga saat ini (${product.price_rp}) sudah berubah dari ${expectedCurrentPriceRp}; muat ulang dan pertahankan draft usulan.`,
          "expectedCurrentPriceRp",
        );
      }
      let taxRateBps = 0;
      let taxMode: TaxTreatmentMode = "NONE";
      if (taxTreatmentId !== null) {
        const tax = db
          .prepare("SELECT id, tax_mode, rate_bps FROM pricing_tax_treatments WHERE id = ?")
          .get(taxTreatmentId) as
          | { id: number; tax_mode: TaxTreatmentMode; rate_bps: number }
          | undefined;
        if (!tax) {
          throw new NotFoundError(`Perlakuan pajak ${taxTreatmentId} tidak ditemukan.`);
        }
        taxMode = tax.tax_mode;
        taxRateBps = Number(tax.rate_bps);
      }
      const baseNum =
        BigInt(costBasisRp) *
        (mode === "MARKUP" ? 10000n + BigInt(rateBps) : 10000n);
      const baseDen = mode === "MARKUP" ? 10000n : 10000n - BigInt(rateBps);
      const totalNum =
        taxMode === "EXCLUDED" ? baseNum * (10000n + BigInt(taxRateBps)) : baseNum;
      const totalDen = taxMode === "EXCLUDED" ? baseDen * 10000n : baseDen;
      const proposedPriceRp = applyRationalStepRounding(
        totalNum,
        totalDen,
        roundingPolicy,
        BigInt(roundingStepRp),
      );

      const res = db
        .prepare(
          `INSERT INTO pricing_price_proposals
             (product_id, before_price_rp, cost_basis_rp, tax_treatment_id, mode, rate_bps,
              rounding_policy, rounding_step_rp, proposed_price_rp, reason, status,
              proposed_by, proposed_at_ms)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)`,
        )
        .run(
          productId,
          Number(product.price_rp),
          costBasisRp,
          taxTreatmentId,
          mode,
          rateBps,
          roundingPolicy,
          roundingStepRp,
          proposedPriceRp,
          reason,
          actor.userId,
          nowMs,
        );
      const proposalId = Number(res.lastInsertRowid);
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRICE_PROPOSAL_CREATED",
        entityType: "pricing_price_proposals",
        entityId: proposalId,
        details: {
          productId,
          beforePriceRp: Number(product.price_rp),
          proposedPriceRp,
          mode,
          rateBps,
        },
        nowMs,
      });
      const created = db
        .prepare("SELECT * FROM pricing_price_proposals WHERE id = ?")
        .get(proposalId) as Parameters<typeof mapProposalRow>[0];
      return mapProposalRow(created);
    });
  }

  function approvePriceProposal(
    actorInput: Actor,
    proposalIdInput: number,
    input: { reviewReason?: unknown },
  ): PriceProposalDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const proposalId = assertId(proposalIdInput, "proposalId");
    const reviewReason = normalizeText(input?.reviewReason, "reviewReason", MAX_REASON_LENGTH);
    const nowMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      const row = db
        .prepare("SELECT * FROM pricing_price_proposals WHERE id = ?")
        .get(proposalId) as Parameters<typeof mapProposalRow>[0] | undefined;
      if (!row) {
        throw new NotFoundError(`Usulan harga ${proposalId} tidak ditemukan.`);
      }
      if (row.status !== "PENDING") {
        throw new ConflictError("VALIDATION_ERROR", `Usulan harga ${proposalId} sudah berstatus ${row.status}.`, "status");
      }
      const product = requireProductRow(Number(row.product_id));
      if (Number(product.price_rp) !== Number(row.before_price_rp)) {
        throw new ConflictError(
          "VALIDATION_ERROR",
          "Harga produk telah berubah sejak usulan dibuat; ajukan usulan baru.",
          "beforePriceRp",
        );
      }
      const newPriceRp = Number(row.proposed_price_rp);
      db.prepare("UPDATE products SET price_rp = ? WHERE id = ?").run(
        newPriceRp,
        Number(row.product_id),
      );
      db.prepare(
        `UPDATE pricing_price_proposals
         SET status = 'APPROVED', reviewed_by = ?, reviewed_at_ms = ?, review_reason = ?
         WHERE id = ?`,
      ).run(actor.userId, nowMs, reviewReason, proposalId);
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRICE_CHANGED",
        entityType: "products",
        entityId: Number(row.product_id),
        details: {
          sku: String(product.sku),
          oldPriceRp: Number(row.before_price_rp),
          newPriceRp,
          reason: reviewReason,
          proposalId,
        },
        nowMs,
      });
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRICE_PROPOSAL_APPROVED",
        entityType: "pricing_price_proposals",
        entityId: proposalId,
        details: {
          productId: Number(row.product_id),
          oldPriceRp: Number(row.before_price_rp),
          newPriceRp,
          reviewReason,
        },
        nowMs,
      });
      const updated = db
        .prepare("SELECT * FROM pricing_price_proposals WHERE id = ?")
        .get(proposalId) as Parameters<typeof mapProposalRow>[0];
      return mapProposalRow(updated);
    });
  }

  function rejectPriceProposal(
    actorInput: Actor,
    proposalIdInput: number,
    input: { reviewReason?: unknown },
  ): PriceProposalDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const proposalId = assertId(proposalIdInput, "proposalId");
    const reviewReason = normalizeText(input?.reviewReason, "reviewReason", MAX_REASON_LENGTH);
    const nowMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      const row = db
        .prepare("SELECT * FROM pricing_price_proposals WHERE id = ?")
        .get(proposalId) as Parameters<typeof mapProposalRow>[0] | undefined;
      if (!row) {
        throw new NotFoundError(`Usulan harga ${proposalId} tidak ditemukan.`);
      }
      if (row.status !== "PENDING") {
        throw new ConflictError("VALIDATION_ERROR", `Usulan harga ${proposalId} sudah berstatus ${row.status}.`, "status");
      }
      db.prepare(
        `UPDATE pricing_price_proposals
         SET status = 'REJECTED', reviewed_by = ?, reviewed_at_ms = ?, review_reason = ?
         WHERE id = ?`,
      ).run(actor.userId, nowMs, reviewReason, proposalId);
      writeAudit(db, {
        actorId: actor.userId,
        action: "PRICE_PROPOSAL_REJECTED",
        entityType: "pricing_price_proposals",
        entityId: proposalId,
        details: { productId: Number(row.product_id), reviewReason },
        nowMs,
      });
      const updated = db
        .prepare("SELECT * FROM pricing_price_proposals WHERE id = ?")
        .get(proposalId) as Parameters<typeof mapProposalRow>[0];
      return mapProposalRow(updated);
    });
  }

  function listPriceProposals(actorInput: Actor, productIdInput?: number): PriceProposalDto[] {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const productId =
      productIdInput === undefined ? null : assertId(productIdInput, "productId");
    const rows = db
      .prepare(
        `SELECT * FROM pricing_price_proposals
         WHERE (? IS NULL OR product_id = ?)
         ORDER BY id DESC`,
      )
      .all(productId, productId) as Array<Parameters<typeof mapProposalRow>[0]>;
    return rows.map(mapProposalRow);
  }

  function parseDiscountRuleFields(input: {
    code?: unknown;
    name?: unknown;
    kind?: unknown;
    value?: unknown;
    maxDiscountRp?: unknown;
    minSubtotalRp?: unknown;
    stackable?: unknown;
    allowedRoles?: unknown;
    active?: unknown;
  }) {
    const code = normalizeIdentityCode(input?.code);
    const name = normalizeText(input?.name, "name", MAX_NAME_LENGTH);
    if (input?.kind !== "NOMINAL" && input?.kind !== "PERCENT_BPS") {
      throw new ValidationError("kind diskon wajib NOMINAL atau PERCENT_BPS.", "kind");
    }
    const kind = input.kind as DiscountRuleKind;
    if (typeof input?.value !== "number" || !Number.isSafeInteger(input.value) || input.value < 0) {
      throw new ValidationError("value diskon wajib bilangan bulat non-negatif.", "value");
    }
    const value = input.value;
    if (kind === "PERCENT_BPS" && value > 10000) {
      throw new ValidationError("Diskon persen tidak boleh melebihi 100% (10000 bps).", "value");
    }
    const maxDiscountRp =
      input?.maxDiscountRp === undefined || input?.maxDiscountRp === null
        ? null
        : assertPriceRp(input.maxDiscountRp, "maxDiscountRp");
    const minSubtotalRp =
      input?.minSubtotalRp === undefined || input?.minSubtotalRp === null
        ? null
        : assertPriceRp(input.minSubtotalRp, "minSubtotalRp");
    if (typeof input?.stackable !== "boolean") {
      throw new ValidationError("stackable wajib boolean.", "stackable");
    }
    const stackable = input.stackable ? 1 : 0;
    if (!Array.isArray(input?.allowedRoles) || input.allowedRoles.length === 0) {
      throw new ValidationError("allowedRoles wajib berisi minimal satu role.", "allowedRoles");
    }
    const allowedRoles: Array<"ADMIN" | "CASHIER"> = [];
    for (const r of input.allowedRoles) {
      if (r !== "ADMIN" && r !== "CASHIER") {
        throw new ValidationError("allowedRoles hanya mendukung ADMIN atau CASHIER.", "allowedRoles");
      }
      if (!allowedRoles.includes(r)) allowedRoles.push(r);
    }
    if (typeof input?.active !== "boolean") {
      throw new ValidationError("active wajib boolean.", "active");
    }
    const active = input.active ? 1 : 0;
    return { code, name, kind, value, maxDiscountRp, minSubtotalRp, stackable, allowedRoles, active };
  }

  function configureDiscountRule(
    actorInput: Actor,
    input: {
      code?: unknown;
      name?: unknown;
      kind?: unknown;
      value?: unknown;
      maxDiscountRp?: unknown;
      minSubtotalRp?: unknown;
      stackable?: unknown;
      allowedRoles?: unknown;
      active?: unknown;
    },
  ): DiscountRuleDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const {
      code,
      name,
      kind,
      value,
      maxDiscountRp,
      minSubtotalRp,
      stackable,
      allowedRoles,
      active,
    } = parseDiscountRuleFields(input);
    const nowMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      let id: number;
      try {
        const res = db
          .prepare(
            `INSERT INTO pricing_discount_rules
               (code, name, kind, value, max_discount_rp, min_subtotal_rp, stackable,
                allowed_roles_json, active, created_by, created_at_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            code,
            name,
            kind,
            value,
            maxDiscountRp,
            minSubtotalRp,
            stackable,
            JSON.stringify(allowedRoles),
            active,
            actor.userId,
            nowMs,
          );
        id = Number(res.lastInsertRowid);
      } catch (error) {
        if (errorMessage(error).includes("UNIQUE constraint failed")) {
          throw new ConflictError("DUPLICATE_SKU", `Aturan diskon ${code} sudah ada.`, "code");
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "DISCOUNT_RULE_CONFIGURED",
        entityType: "pricing_discount_rules",
        entityId: id,
        details: { code, kind, value, stackable: stackable === 1, active: active === 1 },
        nowMs,
      });
      const dtoCore = {
        code,
        name,
        kind,
        value,
        maxDiscountRp,
        minSubtotalRp,
        stackable: stackable === 1,
        allowedRoles,
        active: active === 1,
      };
      return {
        id,
        ...dtoCore,
        createdBy: actor.userId,
        createdAtMs: nowMs,
        version: computeDiscountRuleVersion(dtoCore),
      };
    });
  }

  function updateDiscountRule(
    actorInput: Actor,
    ruleIdInput: number,
    input: {
      code?: unknown;
      name?: unknown;
      kind?: unknown;
      value?: unknown;
      maxDiscountRp?: unknown;
      minSubtotalRp?: unknown;
      stackable?: unknown;
      allowedRoles?: unknown;
      active?: unknown;
      expectedVersion?: unknown;
    },
  ): DiscountRuleDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const id = assertId(ruleIdInput, "discountRuleId");
    if (
      input.expectedVersion !== undefined &&
      (typeof input.expectedVersion !== "string" || input.expectedVersion.trim().length === 0)
    ) {
      throw new ValidationError("expectedVersion tidak valid.", "expectedVersion");
    }
    const definedKeys = Object.keys(input).filter(
      (key) => key !== "expectedVersion" && input[key as keyof typeof input] !== undefined,
    );
    const isStatusOnly = definedKeys.length === 1 && definedKeys[0] === "active";
    if (isStatusOnly && typeof input.active !== "boolean") {
      throw new ValidationError("active wajib boolean.", "active");
    }
    const nowMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      const existing = db
        .prepare(
          `SELECT id, code, name, kind, value, max_discount_rp, min_subtotal_rp,
                  stackable, allowed_roles_json, active, created_by, created_at_ms
           FROM pricing_discount_rules
           WHERE id = ?`,
        )
        .get(id) as
        | {
            id: number;
            code: string;
            name: string;
            kind: DiscountRuleKind;
            value: number;
            max_discount_rp: number | null;
            min_subtotal_rp: number | null;
            stackable: number;
            allowed_roles_json: string;
            active: number;
            created_by: number;
            created_at_ms: number;
          }
        | undefined;
      if (!existing) {
        throw new NotFoundError(`Aturan diskon ${id} tidak ditemukan.`);
      }
      const existingAllowedRoles = JSON.parse(existing.allowed_roles_json) as Array<
        "ADMIN" | "CASHIER"
      >;
      const existingCore = {
        code: existing.code,
        name: existing.name,
        kind: existing.kind,
        value: Number(existing.value),
        maxDiscountRp:
          existing.max_discount_rp === null ? null : Number(existing.max_discount_rp),
        minSubtotalRp:
          existing.min_subtotal_rp === null ? null : Number(existing.min_subtotal_rp),
        stackable: existing.stackable === 1,
        allowedRoles: existingAllowedRoles,
        active: existing.active === 1,
      };
      const currentVersion = computeDiscountRuleVersion(existingCore);
      if (input.expectedVersion !== undefined && input.expectedVersion !== currentVersion) {
        throw new ConflictError(
          "CONFLICT",
          "Aturan diskon sudah diubah admin lain. Muat ulang data sebelum menyimpan.",
          "expectedVersion",
        );
      }
      if (isStatusOnly) {
        const nextActive = input.active === true;
        db.prepare(`UPDATE pricing_discount_rules SET active = ? WHERE id = ?`).run(
          nextActive ? 1 : 0,
          id,
        );
        writeAudit(db, {
          actorId: actor.userId,
          action: "DISCOUNT_RULE_CONFIGURED",
          entityType: "pricing_discount_rules",
          entityId: id,
          details: {
            code: existing.code,
            active: nextActive,
            statusOnly: true,
          },
          nowMs,
        });
        const dtoCore = { ...existingCore, active: nextActive };
        return {
          id,
          ...dtoCore,
          createdBy: Number(existing.created_by),
          createdAtMs: Number(existing.created_at_ms),
          version: computeDiscountRuleVersion(dtoCore),
        };
      }
      const parsed = parseDiscountRuleFields({
        code: input.code !== undefined ? input.code : existingCore.code,
        name: input.name !== undefined ? input.name : existingCore.name,
        kind: input.kind !== undefined ? input.kind : existingCore.kind,
        value: input.value !== undefined ? input.value : existingCore.value,
        maxDiscountRp:
          input.maxDiscountRp !== undefined ? input.maxDiscountRp : existingCore.maxDiscountRp,
        minSubtotalRp:
          input.minSubtotalRp !== undefined ? input.minSubtotalRp : existingCore.minSubtotalRp,
        stackable: input.stackable !== undefined ? input.stackable : existingCore.stackable,
        allowedRoles:
          input.allowedRoles !== undefined ? input.allowedRoles : existingCore.allowedRoles,
        active: input.active !== undefined ? input.active : existingCore.active,
      });
      try {
        db.prepare(
          `UPDATE pricing_discount_rules
           SET code = ?, name = ?, kind = ?, value = ?, max_discount_rp = ?, min_subtotal_rp = ?,
               stackable = ?, allowed_roles_json = ?, active = ?
           WHERE id = ?`,
        ).run(
          parsed.code,
          parsed.name,
          parsed.kind,
          parsed.value,
          parsed.maxDiscountRp,
          parsed.minSubtotalRp,
          parsed.stackable,
          JSON.stringify(parsed.allowedRoles),
          parsed.active,
          id,
        );
      } catch (error) {
        if (errorMessage(error).includes("UNIQUE constraint failed")) {
          throw new ConflictError("DUPLICATE_SKU", `Aturan diskon ${parsed.code} sudah ada.`, "code");
        }
        throw error;
      }
      writeAudit(db, {
        actorId: actor.userId,
        action: "DISCOUNT_RULE_CONFIGURED",
        entityType: "pricing_discount_rules",
        entityId: id,
        details: {
          code: parsed.code,
          kind: parsed.kind,
          value: parsed.value,
          stackable: parsed.stackable === 1,
          active: parsed.active === 1,
          updated: true,
        },
        nowMs,
      });
      const dtoCore = {
        code: parsed.code,
        name: parsed.name,
        kind: parsed.kind,
        value: parsed.value,
        maxDiscountRp: parsed.maxDiscountRp,
        minSubtotalRp: parsed.minSubtotalRp,
        stackable: parsed.stackable === 1,
        allowedRoles: parsed.allowedRoles,
        active: parsed.active === 1,
      };
      return {
        id,
        ...dtoCore,
        createdBy: Number(existing.created_by),
        createdAtMs: Number(existing.created_at_ms),
        version: computeDiscountRuleVersion(dtoCore),
      };
    });
  }

  function listDiscountRules(actorInput: Actor): DiscountRuleDto[] {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensurePricingCandidateTables();
    const rows = db
      .prepare(
        `SELECT id, code, name, kind, value, max_discount_rp, min_subtotal_rp,
                stackable, allowed_roles_json, active, created_by, created_at_ms
         FROM pricing_discount_rules
         ORDER BY id DESC`,
      )
      .all() as Array<{
      id: number;
      code: string;
      name: string;
      kind: DiscountRuleKind;
      value: number;
      max_discount_rp: number | null;
      min_subtotal_rp: number | null;
      stackable: number;
      allowed_roles_json: string;
      active: number;
      created_by: number;
      created_at_ms: number;
    }>;
    return rows.map((row) => {
      const dtoCore = {
        code: String(row.code),
        name: String(row.name),
        kind: row.kind,
        value: Number(row.value),
        maxDiscountRp: row.max_discount_rp === null ? null : Number(row.max_discount_rp),
        minSubtotalRp: row.min_subtotal_rp === null ? null : Number(row.min_subtotal_rp),
        stackable: Number(row.stackable) === 1,
        allowedRoles: JSON.parse(String(row.allowed_roles_json)) as Array<"ADMIN" | "CASHIER">,
        active: Number(row.active) === 1,
      };
      return {
        id: Number(row.id),
        ...dtoCore,
        createdBy: Number(row.created_by),
        createdAtMs: Number(row.created_at_ms),
        version: computeDiscountRuleVersion(dtoCore),
      };
    });
  }

  function evaluateCheckoutDiscounts(
    actorInput: Actor,
    input: { subtotalRp?: unknown; ruleCodes?: unknown; allowInactiveCandidate?: boolean },
  ): { subtotalRp: number; totalDiscountRp: number; finalTotalRp: number; appliedCodes: string[] } {
    const actor = requireVerifiedActor(actorInput);
    ensurePricingCandidateTables();
    const subtotalRp = assertPriceRp(input?.subtotalRp, "subtotalRp");
    if (!Array.isArray(input?.ruleCodes)) {
      throw new ValidationError("ruleCodes wajib berupa array.", "ruleCodes");
    }
    const codes: string[] = [];
    const seenCodes = new Set<string>();
    for (const rawCode of input.ruleCodes) {
      const normalized = normalizeIdentityCode(rawCode);
      if (seenCodes.has(normalized)) {
        throw new ValidationError(
          `Aturan diskon "${normalized}" duplikat tidak diizinkan.`,
          "ruleCodes",
        );
      }
      seenCodes.add(normalized);
      codes.push(normalized);
    }
    let totalDiscountRp = 0;
    let nonStackableCount = 0;
    const appliedCodes: string[] = [];

    for (const code of codes) {
      const row = db
        .prepare("SELECT * FROM pricing_discount_rules WHERE code = ?")
        .get(code) as
        | {
            code: string;
            kind: DiscountRuleKind;
            value: number;
            max_discount_rp: number | null;
            min_subtotal_rp: number | null;
            stackable: number;
            allowed_roles_json: string;
            active: number;
          }
        | undefined;
      if (!row) {
        throw new NotFoundError(`Aturan diskon "${code}" tidak ditemukan.`);
      }
      if (Number(row.active) !== 1 && input?.allowInactiveCandidate !== true) {
        throw new ValidationError(`Aturan diskon "${code}" belum aktif.`, "ruleCodes");
      }
      const allowedRoles = JSON.parse(String(row.allowed_roles_json)) as string[];
      if (!allowedRoles.includes(actor.role)) {
        throw new ForbiddenError(`Role ${actor.role} tidak berizin memakai diskon "${code}".`);
      }
      if (row.min_subtotal_rp !== null && subtotalRp < Number(row.min_subtotal_rp)) {
        throw new ValidationError(
          `Subtotal ${subtotalRp} kurang dari minimum ${row.min_subtotal_rp} untuk "${code}".`,
          "subtotalRp",
        );
      }
      if (Number(row.stackable) !== 1) {
        nonStackableCount += 1;
      }
      if (nonStackableCount > 0 && codes.length > 1) {
        throw new ValidationError(`Diskon "${code}" tidak dapat ditumpuk dengan diskon lain.`, "ruleCodes");
      }
      let discount =
        row.kind === "NOMINAL"
          ? Number(row.value)
          : Math.floor((subtotalRp * Number(row.value)) / 10000);
      if (row.max_discount_rp !== null && discount > Number(row.max_discount_rp)) {
        discount = Number(row.max_discount_rp);
      }
      totalDiscountRp += discount;
      appliedCodes.push(String(row.code));
    }

    const finalTotalRp = subtotalRp - totalDiscountRp;
    if (finalTotalRp < 0) {
      throw new ValidationError(
        `Total setelah diskon tidak boleh negatif (${finalTotalRp}).`,
        "ruleCodes",
      );
    }
    return { subtotalRp, totalDiscountRp, finalTotalRp, appliedCodes };
  }

  function deleteSupplier(actorInput: Actor, supplierIdInput: number): { id: number; deleted: true } {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    const id = assertId(supplierIdInput, "supplierId");

    return withTransaction(() => {
      assertActiveActor(actor);
      const existing = db
        .prepare("SELECT id, name FROM suppliers WHERE id = ?")
        .get(id) as { id: number; name: string } | undefined;
      if (!existing) {
        throw new NotFoundError(`Supplier ${id} tidak ditemukan.`);
      }
      try {
        db.prepare("DELETE FROM product_suppliers WHERE supplier_id = ?").run(id);
        db.prepare("DELETE FROM suppliers WHERE id = ?").run(id);
      } catch (error) {
        if (errorMessage(error).includes("FOREIGN KEY constraint failed")) {
          throw new ConflictError(
            "VALIDATION_ERROR",
            `Supplier ${existing.name} masih dirujuk oleh penerimaan atau histori penawaran.`,
            "supplierId",
          );
        }
        throw error;
      }
      return { id, deleted: true };
    });
  }

  function recordSupplierQuotation(
    actorInput: Actor,
    input: {
      supplierId?: unknown;
      productId?: unknown;
      unitCode?: unknown;
      quotedPriceRp?: unknown;
      quotedAtMs?: unknown;
      validUntilMs?: unknown;
      note?: unknown;
    },
  ): SupplierQuotationDto {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensureSupplierQuotationTables();
    const supplierId = assertId(input?.supplierId, "supplierId");
    const productId = assertId(input?.productId, "productId");
    const unitCode = normalizeIdentityCode(input?.unitCode);
    const quotedPriceRp = assertPriceRp(input?.quotedPriceRp, "quotedPriceRp");
    if (
      typeof input?.quotedAtMs !== "number" ||
      !Number.isSafeInteger(input.quotedAtMs) ||
      input.quotedAtMs < 0
    ) {
      throw new ValidationError("quotedAtMs wajib epoch ms non-negatif.", "quotedAtMs");
    }
    const quotedAtMs = input.quotedAtMs;
    let validUntilMs: number | null = null;
    if (input?.validUntilMs !== undefined && input?.validUntilMs !== null) {
      if (
        typeof input.validUntilMs !== "number" ||
        !Number.isSafeInteger(input.validUntilMs) ||
        input.validUntilMs < quotedAtMs
      ) {
        throw new ValidationError(
          "validUntilMs wajib epoch ms >= quotedAtMs.",
          "validUntilMs",
        );
      }
      validUntilMs = input.validUntilMs;
    }
    const note =
      input?.note === undefined || input?.note === null || String(input.note).trim() === ""
        ? null
        : normalizeText(input.note, "note", MAX_REASON_LENGTH);
    const recordedAtMs = now();

    return withTransaction(() => {
      assertActiveActor(actor);
      const supplier = db
        .prepare("SELECT id, name FROM suppliers WHERE id = ?")
        .get(supplierId) as { id: number; name: string } | undefined;
      if (!supplier) {
        throw new ValidationError(`Supplier ${supplierId} tidak ditemukan.`, "supplierId");
      }
      const product = requireProductRow(productId);
      const res = db
        .prepare(
          `INSERT INTO supplier_quotations
             (supplier_id, product_id, unit_code, quoted_price_rp, quoted_at_ms,
              valid_until_ms, note, recorded_by, recorded_at_ms)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          supplierId,
          productId,
          unitCode,
          quotedPriceRp,
          quotedAtMs,
          validUntilMs,
          note,
          actor.userId,
          recordedAtMs,
        );
      return {
        id: Number(res.lastInsertRowid),
        supplierId,
        supplierName: String(supplier.name),
        productId,
        productSku: String(product.sku),
        productName: String(product.name),
        unitCode,
        quotedPriceRp,
        quotedAtMs,
        validUntilMs,
        note,
        recordedBy: actor.userId,
        recordedAtMs,
        isActualCost: false,
        costBasis: "QUOTATION",
      };
    });
  }

  function listSupplierQuotationHistory(
    actorInput: Actor,
    filter: {
      supplierId?: unknown;
      productId?: unknown;
      unitCode?: unknown;
      fromMs?: unknown;
      toMs?: unknown;
    } = {},
  ): SupplierQuotationDto[] {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensureSupplierQuotationTables();
    const supplierId =
      filter.supplierId === undefined || filter.supplierId === null
        ? null
        : assertId(filter.supplierId, "supplierId");
    const productId =
      filter.productId === undefined || filter.productId === null
        ? null
        : assertId(filter.productId, "productId");
    const unitCode =
      filter.unitCode === undefined || filter.unitCode === null || String(filter.unitCode).trim() === ""
        ? null
        : normalizeIdentityCode(filter.unitCode);
    const fromMs =
      filter.fromMs === undefined || filter.fromMs === null
        ? null
        : (() => {
            if (typeof filter.fromMs !== "number" || !Number.isSafeInteger(filter.fromMs) || filter.fromMs < 0) {
              throw new ValidationError("fromMs wajib epoch ms non-negatif.", "fromMs");
            }
            return filter.fromMs;
          })();
    const toMs =
      filter.toMs === undefined || filter.toMs === null
        ? null
        : (() => {
            if (typeof filter.toMs !== "number" || !Number.isSafeInteger(filter.toMs) || filter.toMs < 0) {
              throw new ValidationError("toMs wajib epoch ms non-negatif.", "toMs");
            }
            return filter.toMs;
          })();

    const rows = db
      .prepare(
        `SELECT sq.id, sq.supplier_id, s.name AS supplier_name,
                sq.product_id, p.sku AS product_sku, p.name AS product_name,
                sq.unit_code, sq.quoted_price_rp, sq.quoted_at_ms, sq.valid_until_ms,
                sq.note, sq.recorded_by, sq.recorded_at_ms
         FROM supplier_quotations sq
         JOIN suppliers s ON s.id = sq.supplier_id
         JOIN products p ON p.id = sq.product_id
         WHERE (? IS NULL OR sq.supplier_id = ?)
           AND (? IS NULL OR sq.product_id = ?)
           AND (? IS NULL OR sq.unit_code = ?)
           AND (? IS NULL OR sq.quoted_at_ms >= ?)
           AND (? IS NULL OR sq.quoted_at_ms <= ?)
         ORDER BY sq.quoted_at_ms DESC, sq.id DESC`,
      )
      .all(
        supplierId,
        supplierId,
        productId,
        productId,
        unitCode,
        unitCode,
        fromMs,
        fromMs,
        toMs,
        toMs,
      ) as Array<{
      id: number;
      supplier_id: number;
      supplier_name: string;
      product_id: number;
      product_sku: string;
      product_name: string;
      unit_code: string;
      quoted_price_rp: number;
      quoted_at_ms: number;
      valid_until_ms: number | null;
      note: string | null;
      recorded_by: number;
      recorded_at_ms: number;
    }>;

    return rows.map((row) => ({
      id: Number(row.id),
      supplierId: Number(row.supplier_id),
      supplierName: String(row.supplier_name),
      productId: Number(row.product_id),
      productSku: String(row.product_sku),
      productName: String(row.product_name),
      unitCode: String(row.unit_code),
      quotedPriceRp: Number(row.quoted_price_rp),
      quotedAtMs: Number(row.quoted_at_ms),
      validUntilMs: row.valid_until_ms === null ? null : Number(row.valid_until_ms),
      note: row.note === null ? null : String(row.note),
      recordedBy: Number(row.recorded_by),
      recordedAtMs: Number(row.recorded_at_ms),
      isActualCost: false,
      costBasis: "QUOTATION",
    }));
  }

  function compareSupplierQuotations(
    actorInput: Actor,
    input: {
      productId?: unknown;
      unitCode?: unknown;
      asOfMs?: unknown;
      fromMs?: unknown;
    },
  ): SupplierQuotationComparisonResult {
    const actor = requireVerifiedActor(actorInput);
    requireAdmin(actor);
    ensureSupplierQuotationTables();
    const productId = assertId(input?.productId, "productId");
    const unitCode = normalizeIdentityCode(input?.unitCode);
    const asOfMs =
      input?.asOfMs === undefined || input?.asOfMs === null
        ? now()
        : (() => {
            if (typeof input.asOfMs !== "number" || !Number.isSafeInteger(input.asOfMs) || input.asOfMs < 0) {
              throw new ValidationError("asOfMs wajib epoch ms non-negatif.", "asOfMs");
            }
            return input.asOfMs;
          })();
    const fromMs =
      input?.fromMs === undefined || input?.fromMs === null
        ? null
        : (() => {
            if (typeof input.fromMs !== "number" || !Number.isSafeInteger(input.fromMs) || input.fromMs < 0) {
              throw new ValidationError("fromMs wajib epoch ms non-negatif.", "fromMs");
            }
            if (input.fromMs > asOfMs) {
              throw new ValidationError("fromMs tidak boleh lebih besar dari asOfMs.", "fromMs");
            }
            return input.fromMs;
          })();

    const product = requireProductRow(productId);
    const rows = db
      .prepare(
        `SELECT sq.id, sq.supplier_id, s.name AS supplier_name, sq.unit_code,
                sq.quoted_price_rp, sq.quoted_at_ms, sq.valid_until_ms
         FROM supplier_quotations sq
         JOIN suppliers s ON s.id = sq.supplier_id
         WHERE sq.product_id = ?
           AND sq.unit_code = ?
           AND sq.quoted_at_ms <= ?
           AND (? IS NULL OR sq.quoted_at_ms >= ?)
           AND (sq.valid_until_ms IS NULL OR sq.valid_until_ms >= ?)
         ORDER BY sq.quoted_at_ms DESC, sq.id DESC`,
      )
      .all(productId, unitCode, asOfMs, fromMs, fromMs, asOfMs) as Array<{
      id: number;
      supplier_id: number;
      supplier_name: string;
      unit_code: string;
      quoted_price_rp: number;
      quoted_at_ms: number;
      valid_until_ms: number | null;
    }>;

    // Ambil penawaran terbaru per supplier pada basis satuan & rentang tanggal yang setara.
    const latestBySupplier = new Map<number, (typeof rows)[number]>();
    for (const row of rows) {
      const sid = Number(row.supplier_id);
      if (!latestBySupplier.has(sid)) {
        latestBySupplier.set(sid, row);
      }
    }
    const candidates = Array.from(latestBySupplier.values()).sort(
      (a, b) => Number(a.quoted_price_rp) - Number(b.quoted_price_rp) || Number(b.quoted_at_ms) - Number(a.quoted_at_ms),
    );
    const lowestPrice = candidates.length > 0 ? Number(candidates[0]!.quoted_price_rp) : 0;

    return {
      productId,
      productSku: String(product.sku),
      productName: String(product.name),
      unitCode,
      asOfMs,
      fromMs,
      isActualCost: false,
      costBasis: "QUOTATION",
      quotes: candidates.map((row) => ({
        quotationId: Number(row.id),
        supplierId: Number(row.supplier_id),
        supplierName: String(row.supplier_name),
        unitCode: String(row.unit_code),
        quotedPriceRp: Number(row.quoted_price_rp),
        quotedAtMs: Number(row.quoted_at_ms),
        validUntilMs: row.valid_until_ms === null ? null : Number(row.valid_until_ms),
        priceDiffFromLowestRp: Number(row.quoted_price_rp) - lowestPrice,
        isLowest: Number(row.quoted_price_rp) === lowestPrice,
      })),
    };
  }

  return {
    listCategories,
    createCategory,
    renameCategory,
    listSuppliers,
    createSupplier,
    renameSupplier,
    deleteSupplier,
    recordSupplierQuotation,
    listSupplierQuotationHistory,
    compareSupplierQuotations,
    listProducts,
    getProduct,
    findByBarcode,
    createProduct,
    updateProduct,
    setProductSuppliers,
    addBarcode,
    removeBarcode,
    listSaleIdentities,
    createSaleIdentity,
    addIdentityBarcode,
    listIdentityBarcodes,
    addIdentityPrice,
    getIdentityPrice,
    lookupSaleIdentityByBarcode,
    createPackageComposition,
    getPackageComposition,
    approvePackageComposition,
    getPackageCompositionApproval,
    simulateMarkupVsMargin,
    configureTaxTreatment,
    listTaxTreatments,
    createPriceProposal,
    approvePriceProposal,
    rejectPriceProposal,
    listPriceProposals,
    configureDiscountRule,
    updateDiscountRule,
    listDiscountRules,
    evaluateCheckoutDiscounts,
  };
}
