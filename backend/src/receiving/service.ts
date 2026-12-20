import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { writeReceivingAudit } from "./audit.ts";
import { ReceiptConflictError, IdempotencyConflictError, NotFoundError, ValidationError } from "./errors.ts";

/**
 * Penerimaan barang TASK-025 (DEMO). Tidak ada tabel draft: draft adalah niat
 * di klien yang dibatalkan dengan membuangnya, sehingga tidak ada saldo yang
 * berubah. `receiptKey` adalah identitas upaya; `request_hash` kanonis dibuat
 * backend dari isi penerimaan, bukan dipercaya dari klien.
 *
 * Semua dokumen + item + mutasi ledger + audit ditulis dalam satu transaksi.
 */
export type ReceiptItemInput = { productId: unknown; quantity: unknown };

export type ReceiveGoodsInput = {
  receiptKey?: unknown;
  supplierId?: unknown;
  items?: unknown;
  supplierRef?: unknown;
};

export type ReceiptResultItem = {
  receiptItemId: number;
  productId: number;
  sku: string;
  name: string;
  quantity: number;
  movementId: number;
};

export type ReceiptResult = {
  receiptId: number;
  receiptKey: string;
  requestHash: string;
  supplierId: number;
  supplierRef: string | null;
  committedAtMs: number;
  totalQuantity: number;
  items: ReceiptResultItem[];
  /** true bila hasil diambil dari penerimaan yang sudah tersimpan (retry identik). */
  duplicate: boolean;
};

export type ReceivingDraftStatus = "DRAFT" | "SUBMITTED" | "APPROVED" | "COMMITTED";

export type ReceivingInvoiceDocType = "PURCHASE_INVOICE" | "TAX_INVOICE";

export type ReceivingBarcodeLookupResult = {
  productId: number;
  sku: string;
  name: string;
  barcode: string;
  sellingPriceRp: number;
};

export type ReceivingDraftItemInput = {
  productId: unknown;
  actualQuantity: unknown;
  expectedQuantity?: unknown;
  purchasePriceRp: unknown;
};

export type ReceivingPurchaseInvoiceInput = {
  invoiceNumber: unknown;
  invoiceDateMs: unknown;
  declaredTotalRp?: unknown;
};

export type ReceivingTaxInvoiceInput = {
  taxInvoiceNumber: unknown;
  invoiceDateMs: unknown;
  taxAmountRp: unknown;
  npwpRef?: unknown;
};

export type CreateReceivingDraftInput = {
  supplierId?: unknown;
  supplierRef?: unknown;
  items?: unknown;
  purchaseInvoice?: unknown;
  taxInvoice?: unknown;
  paymentTerm?: unknown;
  dueDateMs?: unknown;
  consignment?: unknown;
};

export type ReceivingDraftItemDto = {
  id: number;
  productId: number;
  sku: string;
  name: string;
  actualQuantity: number;
  expectedQuantity: number | null;
  purchasePriceRp: number;
};

export type ReceivingInvoiceDto = {
  id: number;
  receiptId: number | null;
  draftId: number | null;
  supplierId: number;
  docType: ReceivingInvoiceDocType;
  invoiceNumber: string;
  invoiceDateMs: number;
  amountRp: number;
  taxAmountRp: number | null;
  npwpRef: string | null;
};

export type ReceivingDraftDto = {
  id: number;
  supplierId: number;
  supplierRef: string | null;
  status: ReceivingDraftStatus;
  version: number;
  createdBy: number;
  committedReceiptId: number | null;
  items: ReceivingDraftItemDto[];
  purchaseInvoice: ReceivingInvoiceDto | null;
  taxInvoice: ReceivingInvoiceDto | null;
};

export type ReceivingApprovalDto = {
  id: number;
  draftId: number;
  draftVersion: number;
  approvedBy: number;
  approvedAtMs: number;
  note: string | null;
  invalidatedAtMs: number | null;
};

export type ReceivingAttachmentDto = {
  id: number;
  draftId: number | null;
  receiptId: number | null;
  docType: ReceivingInvoiceDocType;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  contentHash: string;
  storagePath: string;
  retentionUntilMs: number;
  uploadedBy: number;
  uploadedAtMs: number;
};

export type ReceivingHistoryItemDto = {
  receiptItemId: number;
  productId: number;
  sku: string;
  name: string;
  quantity: number;
  purchasePriceRp: number | null;
  movementId: number;
};

export type ReceivingHistoryEntryDto = {
  receiptId: number;
  receiptKey: string;
  supplierId: number;
  supplierName: string;
  supplierRef: string | null;
  receivedBy: number;
  receivedByUsername: string;
  committedAtMs: number;
  totalQuantity: number;
  items: ReceivingHistoryItemDto[];
  invoices: ReceivingInvoiceDto[];
  attachmentCount: number;
};

export type ReceivingService = {
  receiveGoods(actor: SessionUser, input: ReceiveGoodsInput): ReceiptResult;
  lookupProductByBarcode(actor: SessionUser, barcode: unknown): ReceivingBarcodeLookupResult;
  createReceivingDraft(actor: SessionUser, input: CreateReceivingDraftInput): ReceivingDraftDto;
  addDraftItemByBarcode(
    actor: SessionUser,
    draftId: unknown,
    input: { barcode: unknown; actualQuantity: unknown; expectedQuantity?: unknown; purchasePriceRp: unknown },
  ): ReceivingDraftDto;
  updateReceivingDraft(
    actor: SessionUser,
    draftId: unknown,
    input: Omit<CreateReceivingDraftInput, "supplierId">,
  ): ReceivingDraftDto;
  submitReceivingDraft(actor: SessionUser, draftId: unknown): ReceivingDraftDto;
  approveReceivingDraft(
    actor: SessionUser,
    draftId: unknown,
    input?: { note?: unknown; expectedVersion?: unknown },
  ): { draft: ReceivingDraftDto; approval: ReceivingApprovalDto };
  commitReceivingDraft(
    actor: SessionUser,
    draftId: unknown,
    input: { receiptKey?: unknown },
  ): ReceiptResult;
  getReceivingInvoices(actor: SessionUser, receiptId: unknown): ReceivingInvoiceDto[];
  getTaxInvoice(actor: SessionUser, receiptId: unknown): ReceivingInvoiceDto | null;
  attachInvoiceFile(
    actor: SessionUser,
    input: {
      draftId?: unknown;
      receiptId?: unknown;
      docType?: unknown;
      fileName?: unknown;
      mimeType?: unknown;
      contentBytes?: unknown;
      contentBase64?: unknown;
    },
  ): ReceivingAttachmentDto;
  openInvoiceAttachment(
    actor: SessionUser,
    attachmentId: unknown,
  ): ReceivingAttachmentDto & { contentBytes: Buffer };
  listReceivingHistory(
    actor: SessionUser,
    options?: {
      limit?: unknown;
      supplierId?: unknown;
      productId?: unknown;
      fromMs?: unknown;
      toMs?: unknown;
      cursor?: { committedAtMs?: unknown; receiptId?: unknown };
    },
  ): ReceivingHistoryEntryDto[];
  listPurchasePriceHistory(
    actor: SessionUser,
    options?: {
      supplierId?: unknown;
      productId?: unknown;
      unitCode?: unknown;
      fromMs?: unknown;
      toMs?: unknown;
      limit?: unknown;
    },
  ): PurchasePriceHistoryEntryDto[];
};

export type PurchasePriceHistoryEntryDto = {
  receiptItemId: number;
  receiptId: number;
  receiptKey: string;
  supplierId: number;
  supplierName: string;
  productId: number;
  sku: string;
  productName: string;
  unitCode: "BASE";
  quantity: number;
  purchasePriceRp: number | null;
  costRecorded: boolean;
  costBasis: "ACTUAL_RECEIPT";
  receivedBy: number;
  receivedByUsername: string;
  committedAtMs: number;
};

const RECEIPT_HASH_VERSION = "goods-receipt-v1";
const MAX_RECEIPT_KEY_LENGTH = 128;
const MAX_SUPPLIER_REF_LENGTH = 120;
const MAX_QUANTITY = 1_000_000;

function assertReceiptKey(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("receiptKey harus berupa teks.", "receiptKey");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_RECEIPT_KEY_LENGTH) {
    throw new ValidationError(
      `receiptKey harus 1-${MAX_RECEIPT_KEY_LENGTH} karakter.`,
      "receiptKey",
    );
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError("receiptKey memuat karakter kontrol.", "receiptKey");
  }
  return trimmed;
}

function assertPositiveInt(value: unknown, field: string, max = Number.MAX_SAFE_INTEGER): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value <= 0 ||
    value > max
  ) {
    throw new ValidationError(`${field} harus bilangan bulat 1-${max}.`, field);
  }
  return value;
}

function assertSupplierRef(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new ValidationError("supplierRef harus berupa teks.", "supplierRef");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.length > MAX_SUPPLIER_REF_LENGTH) {
    throw new ValidationError(
      `supplierRef maksimum ${MAX_SUPPLIER_REF_LENGTH} karakter.`,
      "supplierRef",
    );
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError("supplierRef memuat karakter kontrol.", "supplierRef");
  }
  return trimmed;
}

function parseItems(raw: unknown): Array<{ productId: number; quantity: number }> {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ValidationError("items wajib berisi minimal satu item.", "items");
  }
  const seen = new Set<number>();
  const items: Array<{ productId: number; quantity: number }> = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      throw new ValidationError("Setiap item harus objek { productId, quantity }.", "items");
    }
    const obj = entry as ReceiptItemInput;
    const productId = assertPositiveInt(obj.productId, "items.productId");
    if (seen.has(productId)) {
      throw new ValidationError(`productId ganda di items: ${productId}.`, "items");
    }
    seen.add(productId);
    items.push({
      productId,
      quantity: assertPositiveInt(obj.quantity, "items.quantity", MAX_QUANTITY),
    });
  }
  items.sort((a, b) => a.productId - b.productId);
  return items;
}

function computeRequestHash(intent: {
  receiptKey: string;
  supplierId: number;
  receivedBy: number;
  supplierRef: string | null;
  items: Array<{ productId: number; quantity: number }>;
}): { hex: string; bytes: Buffer } {
  const canonical = JSON.stringify({
    version: RECEIPT_HASH_VERSION,
    receiptKey: intent.receiptKey,
    supplierId: intent.supplierId,
    receivedBy: intent.receivedBy,
    supplierRef: intent.supplierRef,
    items: intent.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
  });
  const bytes = createHash("sha256").update(canonical, "utf8").digest();
  return { hex: bytes.toString("hex"), bytes };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function createReceivingService(
  db: DatabaseSync,
  deps: { now?: () => number; beforeInvoiceCommit?: (receiptId: number) => void } = {},
): ReceivingService {
  const now = deps.now ?? (() => Date.now());
  let candidateSchemaReady = false;

  function ensureCandidateTables(): void {
    if (candidateSchemaReady) return;
    db.exec(`
      CREATE TABLE IF NOT EXISTS receiving_drafts (
        id INTEGER PRIMARY KEY,
        supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
        supplier_ref TEXT,
        status TEXT NOT NULL CHECK (status IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'COMMITTED')),
        version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
        created_by INTEGER NOT NULL REFERENCES users(id),
        committed_receipt_id INTEGER REFERENCES goods_receipts(id),
        created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
        updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0)
      ) STRICT;

      CREATE TABLE IF NOT EXISTS receiving_draft_items (
        id INTEGER PRIMARY KEY,
        draft_id INTEGER NOT NULL REFERENCES receiving_drafts(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id),
        actual_quantity INTEGER NOT NULL CHECK (actual_quantity > 0),
        expected_quantity INTEGER CHECK (expected_quantity IS NULL OR expected_quantity >= 0),
        purchase_price_rp INTEGER NOT NULL CHECK (purchase_price_rp >= 0),
        UNIQUE (draft_id, product_id)
      ) STRICT;

      CREATE TABLE IF NOT EXISTS receiving_approvals (
        id INTEGER PRIMARY KEY,
        draft_id INTEGER NOT NULL REFERENCES receiving_drafts(id) ON DELETE CASCADE,
        draft_version INTEGER NOT NULL CHECK (draft_version > 0),
        approved_by INTEGER NOT NULL REFERENCES users(id),
        approved_at_ms INTEGER NOT NULL CHECK (approved_at_ms >= 0),
        note TEXT,
        invalidated_at_ms INTEGER
      ) STRICT;

      CREATE TABLE IF NOT EXISTS receipt_item_costs (
        receipt_item_id INTEGER PRIMARY KEY REFERENCES receipt_items(id),
        purchase_price_rp INTEGER NOT NULL CHECK (purchase_price_rp >= 0)
      ) STRICT;

      CREATE TABLE IF NOT EXISTS receiving_invoices (
        id INTEGER PRIMARY KEY,
        receipt_id INTEGER REFERENCES goods_receipts(id),
        draft_id INTEGER REFERENCES receiving_drafts(id) ON DELETE CASCADE,
        supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
        doc_type TEXT NOT NULL CHECK (doc_type IN ('PURCHASE_INVOICE', 'TAX_INVOICE')),
        invoice_number TEXT NOT NULL CHECK (length(trim(invoice_number)) > 0),
        invoice_date_ms INTEGER NOT NULL CHECK (invoice_date_ms >= 0),
        amount_rp INTEGER NOT NULL CHECK (amount_rp >= 0),
        tax_amount_rp INTEGER CHECK (tax_amount_rp IS NULL OR tax_amount_rp >= 0),
        npwp_ref TEXT,
        UNIQUE (supplier_id, doc_type, invoice_number)
      ) STRICT;

      CREATE TABLE IF NOT EXISTS receiving_attachments (
        id INTEGER PRIMARY KEY,
        draft_id INTEGER REFERENCES receiving_drafts(id) ON DELETE CASCADE,
        receipt_id INTEGER REFERENCES goods_receipts(id),
        doc_type TEXT NOT NULL CHECK (doc_type IN ('PURCHASE_INVOICE', 'TAX_INVOICE')),
        file_name TEXT NOT NULL CHECK (length(trim(file_name)) > 0),
        mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
        size_bytes INTEGER NOT NULL CHECK (size_bytes BETWEEN 1 AND 5242880),
        content_hash TEXT NOT NULL CHECK (length(content_hash) = 64),
        storage_path TEXT NOT NULL UNIQUE,
        content_bytes BLOB NOT NULL,
        retention_until_ms INTEGER NOT NULL CHECK (retention_until_ms >= 0),
        uploaded_by INTEGER NOT NULL REFERENCES users(id),
        uploaded_at_ms INTEGER NOT NULL CHECK (uploaded_at_ms >= 0)
      ) STRICT;
    `);
    candidateSchemaReady = true;
  }

  function assertReceivingReaderRole(actor: SessionUser): void {
    const role = actor.role as string;
    if (role !== "ADMIN" && role !== "STOCK_CREW") {
      throw new ForbiddenError("Hanya ADMIN atau STOCK_CREW yang boleh mengakses penerimaan.");
    }
  }

  function assertActiveReceivingReader(actor: SessionUser): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1) {
      throw new AuthRequiredError("Sesi pengguna tidak lagi valid.");
    }
    const role = String(row.role);
    if (role !== "ADMIN" && role !== "STOCK_CREW") {
      throw new ForbiddenError("Hanya ADMIN atau STOCK_CREW yang boleh mengakses penerimaan.");
    }
  }

  function assertActiveAdmin(actor: SessionUser): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1) {
      throw new AuthRequiredError("Sesi ADMIN tidak lagi valid.");
    }
    if (String(row.role) !== "ADMIN") {
      throw new ForbiddenError("Hanya ADMIN yang boleh menerima barang.");
    }
  }

  function loadResult(receiptId: number, duplicate: boolean): ReceiptResult {
    const receipt = db
      .prepare(
        `SELECT id, receipt_key, request_hash, supplier_id, supplier_ref, committed_at_ms
         FROM goods_receipts WHERE id = ?`,
      )
      .get(receiptId) as
      | {
          id: number;
          receipt_key: string;
          request_hash: Uint8Array;
          supplier_id: number;
          supplier_ref: string | null;
          committed_at_ms: number;
        }
      | undefined;
    if (!receipt) {
      throw new NotFoundError("Penerimaan tidak ditemukan.");
    }
    const rows = db
      .prepare(
        `SELECT ri.id AS receipt_item_id, ri.product_id, p.sku, p.name, ri.quantity,
                m.id AS movement_id
         FROM receipt_items ri
         JOIN products p ON p.id = ri.product_id
         LEFT JOIN inventory_movements m
           ON m.receipt_item_id = ri.id AND m.product_id = ri.product_id
         WHERE ri.receipt_id = ?
         ORDER BY ri.id`,
      )
      .all(receiptId) as Array<{
      receipt_item_id: number;
      product_id: number;
      sku: string;
      name: string;
      quantity: number;
      movement_id: number | null;
    }>;
    const items: ReceiptResultItem[] = rows.map((row) => {
      if (row.movement_id === null) {
        throw new Error("Mutasi penerimaan tidak lengkap.");
      }
      return {
        receiptItemId: Number(row.receipt_item_id),
        productId: Number(row.product_id),
        sku: String(row.sku),
        name: String(row.name),
        quantity: Number(row.quantity),
        movementId: Number(row.movement_id),
      };
    });
    return {
      receiptId: Number(receipt.id),
      receiptKey: String(receipt.receipt_key),
      requestHash: Buffer.from(receipt.request_hash).toString("hex"),
      supplierId: Number(receipt.supplier_id),
      supplierRef: receipt.supplier_ref === null ? null : String(receipt.supplier_ref),
      committedAtMs: Number(receipt.committed_at_ms),
      totalQuantity: items.reduce((total, item) => total + item.quantity, 0),
      items,
      duplicate,
    };
  }

  return {
    receiveGoods(actor, input) {
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Hanya ADMIN yang boleh menerima barang.");
      }
      const receiptKey = assertReceiptKey(input?.receiptKey);
      const supplierId = assertPositiveInt(input?.supplierId, "supplierId");
      const items = parseItems(input?.items);
      const supplierRef = assertSupplierRef(input?.supplierRef);
      const hash = computeRequestHash({
        receiptKey,
        supplierId,
        receivedBy: actor.userId,
        supplierRef,
        items,
      });
      const committedAtMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveAdmin(actor);

        // Idempotensi diperiksa sebelum validasi katalog: retry harus mengembalikan
        // hasil lama apa pun kondisi katalog saat ini.
        const existing = db
          .prepare("SELECT id, request_hash FROM goods_receipts WHERE receipt_key = ?")
          .get(receiptKey) as { id: number; request_hash: Uint8Array } | undefined;
        if (existing) {
          if (Buffer.compare(Buffer.from(existing.request_hash), hash.bytes) !== 0) {
            throw new IdempotencyConflictError();
          }
          const result = loadResult(Number(existing.id), true);
          db.exec("COMMIT");
          return result;
        }

        const supplier = db.prepare("SELECT id FROM suppliers WHERE id = ?").get(supplierId) as
          | { id: number }
          | undefined;
        if (!supplier) {
          throw new NotFoundError(`Supplier ${supplierId} tidak ditemukan.`);
        }
        const productStmt = db.prepare("SELECT id, sku, name, active FROM products WHERE id = ?");
        for (const item of items) {
          const product = productStmt.get(item.productId) as
            | { id: number; sku: string; name: string; active: number }
            | undefined;
          if (!product) {
            throw new NotFoundError(`Produk ${item.productId} tidak ditemukan.`);
          }
          if (Number(product.active) !== 1) {
            throw new ValidationError(`Produk "${product.sku}" tidak aktif.`, "items");
          }
        }

        let receiptId: number;
        try {
          const inserted = db
            .prepare(
              `INSERT INTO goods_receipts
                 (receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
               VALUES (?, ?, ?, ?, ?, ?)`,
            )
            .run(receiptKey, hash.bytes, supplierId, actor.userId, committedAtMs, supplierRef);
          receiptId = Number(inserted.lastInsertRowid);
        } catch (error) {
          if (errorMessage(error).includes("UNIQUE constraint failed")) {
            throw new IdempotencyConflictError();
          }
          throw error;
        }

        const insertItem = db.prepare(
          "INSERT INTO receipt_items (receipt_id, product_id, quantity) VALUES (?, ?, ?)",
        );
        const insertMovement = db.prepare(
          `INSERT INTO inventory_movements
             (product_id, kind, delta, receipt_item_id, actor_id, created_at_ms)
           VALUES (?, 'RECEIPT', ?, ?, ?, ?)`,
        );
        let totalQuantity = 0;
        for (const item of items) {
          const itemResult = insertItem.run(receiptId, item.productId, item.quantity);
          const receiptItemId = Number(itemResult.lastInsertRowid);
          insertMovement.run(
            item.productId,
            item.quantity,
            receiptItemId,
            actor.userId,
            committedAtMs,
          );
          totalQuantity += item.quantity;
        }

        writeReceivingAudit(db, {
          actorId: actor.userId,
          action: "GOODS_RECEIPT_COMMITTED",
          entityType: "goods_receipts",
          entityId: receiptId,
          details: { receiptKey, supplierId, itemCount: items.length, totalQuantity },
          nowMs: committedAtMs,
        });
        db.exec("COMMIT");
        return loadResult(receiptId, false);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    lookupProductByBarcode(actor, barcodeInput) {
      assertReceivingReaderRole(actor);
      if (typeof barcodeInput !== "string" || barcodeInput.trim().length === 0) {
        throw new ValidationError("barcode wajib diisi.", "barcode");
      }
      const barcode = barcodeInput.trim();
      assertActiveReceivingReader(actor);
      const row = db
        .prepare(
          `SELECT p.id AS product_id, p.sku, p.name, p.price_rp, p.active, pb.barcode
           FROM product_barcodes pb
           JOIN products p ON p.id = pb.product_id
           WHERE pb.barcode = ?`,
        )
        .get(barcode) as
        | {
            product_id: number;
            sku: string;
            name: string;
            price_rp: number;
            active: number;
            barcode: string;
          }
        | undefined;
      if (!row) {
        throw new NotFoundError(`Barcode "${barcode}" tidak ditemukan.`);
      }
      if (Number(row.active) !== 1) {
        throw new ValidationError(`Produk "${row.sku}" tidak aktif.`, "barcode");
      }
      return {
        productId: Number(row.product_id),
        sku: String(row.sku),
        name: String(row.name),
        barcode: String(row.barcode),
        sellingPriceRp: Number(row.price_rp),
      };
    },

    createReceivingDraft(actor, input) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      if (
        input?.paymentTerm !== undefined ||
        input?.dueDateMs !== undefined ||
        input?.consignment !== undefined
      ) {
        throw new ValidationError(
          "Pembelian tempo, utang supplier, dan konsinyasi ditahan menunggu keputusan BIZ-10/U-09.",
          "paymentTerm",
        );
      }
      const supplierId = assertPositiveInt(input?.supplierId, "supplierId");
      const supplierRef = assertSupplierRef(input?.supplierRef);
      const items = parseCandidateItems(input?.items);
      const purchaseInvoice = parsePurchaseInvoiceInput(input?.purchaseInvoice, items);
      const taxInvoice = parseTaxInvoiceInput(input?.taxInvoice);
      const nowMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveReceivingReader(actor);
        const supplier = db.prepare("SELECT id FROM suppliers WHERE id = ?").get(supplierId) as
          | { id: number }
          | undefined;
        if (!supplier) {
          throw new NotFoundError(`Supplier ${supplierId} tidak ditemukan.`);
        }
        assertProductsActive(db, items);
        const inserted = db
          .prepare(
            `INSERT INTO receiving_drafts
               (supplier_id, supplier_ref, status, version, created_by, created_at_ms, updated_at_ms)
             VALUES (?, ?, 'DRAFT', 1, ?, ?, ?)`,
          )
          .run(supplierId, supplierRef, actor.userId, nowMs, nowMs);
        const draftId = Number(inserted.lastInsertRowid);
        replaceDraftItems(db, draftId, items);
        replaceDraftInvoices(db, draftId, supplierId, purchaseInvoice, taxInvoice);
        const result = loadDraft(db, draftId);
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
    },

    addDraftItemByBarcode(actor, draftIdInput, input) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      const draftId = assertPositiveInt(draftIdInput, "draftId");
      const product = this.lookupProductByBarcode(actor, input?.barcode);
      const actualQuantity = assertPositiveInt(input?.actualQuantity, "actualQuantity", MAX_QUANTITY);
      const hasExplicitExpected =
        input !== null &&
        typeof input === "object" &&
        Object.prototype.hasOwnProperty.call(input, "expectedQuantity") &&
        input.expectedQuantity !== undefined;
      const explicitExpectedQuantity = !hasExplicitExpected
        ? undefined
        : input.expectedQuantity === null
          ? null
          : assertNonNegativeInt(input.expectedQuantity, "expectedQuantity", MAX_QUANTITY);
      const purchasePriceRp = assertNonNegativeInt(input?.purchasePriceRp, "purchasePriceRp");
      const nowMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveReceivingReader(actor);
        const draft = requireEditableDraft(db, draftId);
        const existingItem = db
          .prepare(
            `SELECT id, actual_quantity, expected_quantity FROM receiving_draft_items
             WHERE draft_id = ? AND product_id = ?`,
          )
          .get(draftId, product.productId) as
          | { id: number; actual_quantity: number; expected_quantity: number | null }
          | undefined;
        if (existingItem) {
          const nextActualQuantity = Number(existingItem.actual_quantity) + actualQuantity;
          if (!Number.isSafeInteger(nextActualQuantity) || nextActualQuantity > MAX_QUANTITY) {
            throw new ValidationError(
              `actualQuantity kumulatif melebihi batas maksimum ${MAX_QUANTITY}.`,
              "actualQuantity",
            );
          }
          const nextExpectedQuantity =
            explicitExpectedQuantity === undefined
              ? existingItem.expected_quantity === null
                ? null
                : Number(existingItem.expected_quantity)
              : explicitExpectedQuantity;
          db.prepare(
            `UPDATE receiving_draft_items
             SET actual_quantity = ?, expected_quantity = ?, purchase_price_rp = ?
             WHERE id = ?`,
          ).run(
            nextActualQuantity,
            nextExpectedQuantity,
            purchasePriceRp,
            Number(existingItem.id),
          );
        } else {
          db.prepare(
            `INSERT INTO receiving_draft_items
               (draft_id, product_id, actual_quantity, expected_quantity, purchase_price_rp)
             VALUES (?, ?, ?, ?, ?)`,
          ).run(
            draftId,
            product.productId,
            actualQuantity,
            explicitExpectedQuantity === undefined ? null : explicitExpectedQuantity,
            purchasePriceRp,
          );
        }
        invalidateDraftApprovalIfNeeded(db, draft, actor.userId, nowMs, "Item draft diubah via barcode");
        const result = loadDraft(db, draftId);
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
    },

    updateReceivingDraft(actor, draftIdInput, input) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      if (
        input?.paymentTerm !== undefined ||
        input?.dueDateMs !== undefined ||
        input?.consignment !== undefined
      ) {
        throw new ValidationError(
          "Pembelian tempo, utang supplier, dan konsinyasi ditahan menunggu keputusan BIZ-10/U-09.",
          "paymentTerm",
        );
      }
      const draftId = assertPositiveInt(draftIdInput, "draftId");
      const items = input?.items === undefined ? undefined : parseCandidateItems(input.items);
      const supplierRef =
        input?.supplierRef === undefined ? undefined : assertSupplierRef(input.supplierRef);
      const nowMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveReceivingReader(actor);
        const draft = requireEditableDraft(db, draftId);
        const nextItems =
          items ??
          (loadDraft(db, draftId).items.map((item) => ({
            productId: item.productId,
            actualQuantity: item.actualQuantity,
            expectedQuantity: item.expectedQuantity,
            purchasePriceRp: item.purchasePriceRp,
          })) as ParsedCandidateItem[]);
        if (items !== undefined) {
          assertProductsActive(db, nextItems);
          replaceDraftItems(db, draftId, nextItems);
        }
        if (supplierRef !== undefined) {
          db.prepare("UPDATE receiving_drafts SET supplier_ref = ? WHERE id = ?").run(
            supplierRef,
            draftId,
          );
        }
        if (input?.purchaseInvoice !== undefined || input?.taxInvoice !== undefined) {
          const currentDraft = loadDraft(db, draftId);
          const purchaseInvoice =
            input?.purchaseInvoice !== undefined
              ? parsePurchaseInvoiceInput(input.purchaseInvoice, nextItems)
              : currentDraft.purchaseInvoice
                ? {
                    invoiceNumber: currentDraft.purchaseInvoice.invoiceNumber,
                    invoiceDateMs: currentDraft.purchaseInvoice.invoiceDateMs,
                    amountRp: currentDraft.purchaseInvoice.amountRp,
                  }
                : null;
          const taxInvoice =
            input?.taxInvoice !== undefined
              ? parseTaxInvoiceInput(input.taxInvoice)
              : currentDraft.taxInvoice
                ? {
                    invoiceNumber: currentDraft.taxInvoice.invoiceNumber,
                    invoiceDateMs: currentDraft.taxInvoice.invoiceDateMs,
                    taxAmountRp: currentDraft.taxInvoice.taxAmountRp ?? 0,
                    npwpRef: currentDraft.taxInvoice.npwpRef,
                  }
                : null;
          replaceDraftInvoices(db, draftId, draft.supplierId, purchaseInvoice, taxInvoice);
        }
        invalidateDraftApprovalIfNeeded(db, draft, actor.userId, nowMs, "Draft penerimaan diperbarui");
        const result = loadDraft(db, draftId);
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
    },

    submitReceivingDraft(actor, draftIdInput) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      const draftId = assertPositiveInt(draftIdInput, "draftId");
      const nowMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveReceivingReader(actor);
        const draft = requireEditableDraft(db, draftId);
        if (draft.status !== "DRAFT") {
          throw new ReceiptConflictError("Hanya draft berstatus DRAFT yang dapat diajukan.", "status");
        }
        const loaded = loadDraft(db, draftId);
        if (loaded.items.length === 0) {
          throw new ValidationError("Draft penerimaan wajib memiliki minimal satu item.", "items");
        }
        for (const item of loaded.items) {
          if (item.expectedQuantity !== null && item.expectedQuantity !== item.actualQuantity) {
            throw new ReceiptConflictError(
              `Selisih kuantitas pada produk ${item.sku}: diharapkan ${item.expectedQuantity}, aktual ${item.actualQuantity}. Draft ditahan.`,
              "items",
            );
          }
        }
        if (loaded.purchaseInvoice) {
          const computedTotal = computeCheckedItemsTotalRp(loaded.items);
          if (loaded.purchaseInvoice.amountRp !== computedTotal) {
            throw new ReceiptConflictError(
              `Selisih total faktur (${loaded.purchaseInvoice.amountRp}) vs total item (${computedTotal}). Draft ditahan.`,
              "purchaseInvoice",
            );
          }
        }
        db.prepare(
          "UPDATE receiving_drafts SET status = 'SUBMITTED', updated_at_ms = ? WHERE id = ?",
        ).run(nowMs, draftId);
        writeReceivingAudit(db, {
          actorId: actor.userId,
          action: "GOODS_RECEIPT_SUBMITTED",
          entityType: "receiving_drafts",
          entityId: draftId,
          details: { version: draft.version, itemCount: loaded.items.length },
          nowMs,
        });
        const updated = loadDraft(db, draftId);
        db.exec("COMMIT");
        return updated;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    approveReceivingDraft(actor, draftIdInput, input) {
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Hanya ADMIN berizin yang dapat menyetujui penerimaan.");
      }
      ensureCandidateTables();
      const draftId = assertPositiveInt(draftIdInput, "draftId");
      const note =
        input?.note === undefined || input?.note === null ? null : assertSupplierRef(input.note);
      const expectedVersion =
        input?.expectedVersion === undefined || input?.expectedVersion === null
          ? null
          : assertPositiveInt(input.expectedVersion, "expectedVersion");
      const nowMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveAdmin(actor);
        const draft = requireEditableDraft(db, draftId);
        if (expectedVersion !== null && draft.version !== expectedVersion) {
          throw new ReceiptConflictError(
            `Versi draft (${draft.version}) tidak cocok dengan versi yang ditinjau (${expectedVersion}).`,
            "version",
          );
        }
        if (draft.status !== "SUBMITTED") {
          throw new ReceiptConflictError(
            "Draft harus diajukan (SUBMITTED) sebelum dapat disetujui.",
            "status",
          );
        }
        const inserted = db
          .prepare(
            `INSERT INTO receiving_approvals
               (draft_id, draft_version, approved_by, approved_at_ms, note, invalidated_at_ms)
             VALUES (?, ?, ?, ?, ?, NULL)`,
          )
          .run(draftId, draft.version, actor.userId, nowMs, note);
        db.prepare(
          "UPDATE receiving_drafts SET status = 'APPROVED', updated_at_ms = ? WHERE id = ?",
        ).run(nowMs, draftId);
        writeReceivingAudit(db, {
          actorId: actor.userId,
          action: "GOODS_RECEIPT_APPROVED",
          entityType: "receiving_drafts",
          entityId: draftId,
          details: { version: draft.version, approvalId: Number(inserted.lastInsertRowid) },
          nowMs,
        });
        const updatedDraft = loadDraft(db, draftId);
        const approval = loadApprovalById(db, Number(inserted.lastInsertRowid));
        db.exec("COMMIT");
        return { draft: updatedDraft, approval };
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    commitReceivingDraft(actor, draftIdInput, input) {
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Hanya ADMIN berizin yang dapat mengesahkan commit penerimaan.");
      }
      ensureCandidateTables();
      const draftId = assertPositiveInt(draftIdInput, "draftId");
      const receiptKey = assertReceiptKey(input?.receiptKey);
      const committedAtMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveAdmin(actor);
        const loadedDraft = loadDraft(db, draftId);
        const itemsForHash = loadedDraft.items
          .map((item) => ({ productId: item.productId, quantity: item.actualQuantity }))
          .sort((a, b) => a.productId - b.productId);
        const hash = computeDraftCommitHash({
          draftId,
          receiptKey,
          supplierId: loadedDraft.supplierId,
          receivedBy: actor.userId,
          supplierRef: loadedDraft.supplierRef,
          items: itemsForHash,
        });

        // NEG-01: Cek idempotensi attempt/receiptKey sebelum validasi katalog agar retry valid tetap berhasil.
        const existing = db
          .prepare("SELECT id, request_hash FROM goods_receipts WHERE receipt_key = ?")
          .get(receiptKey) as { id: number; request_hash: Uint8Array } | undefined;
        if (existing) {
          const existingId = Number(existing.id);
          const existingHash = Buffer.from(existing.request_hash);
          const legacyDraftHash = computeRequestHash({
            receiptKey,
            supplierId: loadedDraft.supplierId,
            receivedBy: actor.userId,
            supplierRef: loadedDraft.supplierRef,
            items: itemsForHash,
          });
          const hashMatches =
            Buffer.compare(existingHash, hash.bytes) === 0 ||
            Buffer.compare(existingHash, legacyDraftHash.bytes) === 0;
          if (loadedDraft.committedReceiptId !== existingId || !hashMatches) {
            throw new IdempotencyConflictError();
          }
          const result = loadResult(existingId, true);
          db.exec("COMMIT");
          return result;
        }

        if (loadedDraft.status !== "APPROVED") {
          throw new ReceiptConflictError(
            "Penerimaan wajib berstatus APPROVED sebelum commit.",
            "status",
          );
        }
        const activeApproval = db
          .prepare(
            `SELECT id FROM receiving_approvals
             WHERE draft_id = ? AND draft_version = ? AND invalidated_at_ms IS NULL
             ORDER BY id DESC LIMIT 1`,
          )
          .get(draftId, loadedDraft.version) as { id: number } | undefined;
        if (!activeApproval) {
          throw new ReceiptConflictError(
            "Persetujuan penerimaan tidak valid atau sudah dibatalkan.",
            "approval",
          );
        }

        assertProductsActive(
          db,
          loadedDraft.items.map((item) => ({
            productId: item.productId,
            actualQuantity: item.actualQuantity,
            expectedQuantity: item.expectedQuantity,
            purchasePriceRp: item.purchasePriceRp,
          })),
        );

        const insertedReceipt = db
          .prepare(
            `INSERT INTO goods_receipts
               (receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run(
            receiptKey,
            hash.bytes,
            loadedDraft.supplierId,
            actor.userId,
            committedAtMs,
            loadedDraft.supplierRef,
          );
        const receiptId = Number(insertedReceipt.lastInsertRowid);

        const insertItem = db.prepare(
          "INSERT INTO receipt_items (receipt_id, product_id, quantity) VALUES (?, ?, ?)",
        );
        const insertCost = db.prepare(
          "INSERT INTO receipt_item_costs (receipt_item_id, purchase_price_rp) VALUES (?, ?)",
        );
        const insertMovement = db.prepare(
          `INSERT INTO inventory_movements
             (product_id, kind, delta, receipt_item_id, actor_id, created_at_ms)
           VALUES (?, 'RECEIPT', ?, ?, ?, ?)`,
        );
        let totalQuantity = 0;
        for (const item of loadedDraft.items) {
          const itemResult = insertItem.run(receiptId, item.productId, item.actualQuantity);
          const receiptItemId = Number(itemResult.lastInsertRowid);
          insertCost.run(receiptItemId, item.purchasePriceRp);
          insertMovement.run(
            item.productId,
            item.actualQuantity,
            receiptItemId,
            actor.userId,
            committedAtMs,
          );
          totalQuantity += item.actualQuantity;
        }

        if (deps.beforeInvoiceCommit) {
          deps.beforeInvoiceCommit(receiptId);
        }

        db.prepare("UPDATE receiving_invoices SET receipt_id = ? WHERE draft_id = ?").run(
          receiptId,
          draftId,
        );
        db.prepare("UPDATE receiving_attachments SET receipt_id = ? WHERE draft_id = ?").run(
          receiptId,
          draftId,
        );
        db.prepare(
          `UPDATE receiving_drafts
           SET status = 'COMMITTED', committed_receipt_id = ?, updated_at_ms = ?
           WHERE id = ?`,
        ).run(receiptId, committedAtMs, draftId);

        writeReceivingAudit(db, {
          actorId: actor.userId,
          action: "GOODS_RECEIPT_COMMITTED",
          entityType: "goods_receipts",
          entityId: receiptId,
          details: {
            receiptKey,
            draftId,
            supplierId: loadedDraft.supplierId,
            itemCount: loadedDraft.items.length,
            totalQuantity,
          },
          nowMs: committedAtMs,
        });
        db.exec("COMMIT");
        return loadResult(receiptId, false);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    getReceivingInvoices(actor, receiptIdInput) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      assertActiveReceivingReader(actor);
      const receiptId = assertPositiveInt(receiptIdInput, "receiptId");
      return loadInvoicesByReceiptId(db, receiptId);
    },

    getTaxInvoice(actor, receiptIdInput) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      assertActiveReceivingReader(actor);
      const receiptId = assertPositiveInt(receiptIdInput, "receiptId");
      const invoices = loadInvoicesByReceiptId(db, receiptId);
      return invoices.find((inv) => inv.docType === "TAX_INVOICE") ?? null;
    },

    attachInvoiceFile(actor, input) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      const draftId =
        input?.draftId === undefined || input?.draftId === null
          ? null
          : assertPositiveInt(input.draftId, "draftId");
      const receiptId =
        input?.receiptId === undefined || input?.receiptId === null
          ? null
          : assertPositiveInt(input.receiptId, "receiptId");
      if (draftId === null && receiptId === null) {
        throw new ValidationError("draftId atau receiptId wajib diisi.", "draftId");
      }
      const docType = assertDocType(input?.docType);
      const validatedFile = validateAttachmentPayload(
        input?.fileName,
        input?.mimeType,
        input?.contentBytes,
        input?.contentBase64,
      );
      const nowMs = now();
      const retentionUntilMs = nowMs + 365 * 24 * 60 * 60 * 1000;
      const storagePath = `receiving-attachments/${validatedFile.contentHash}.${validatedFile.ext}`;

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveReceivingReader(actor);
        let effectiveReceiptId: number | null = receiptId;
        if (draftId !== null) {
          const draftRow = db
            .prepare("SELECT id, status, committed_receipt_id FROM receiving_drafts WHERE id = ?")
            .get(draftId) as
            | { id: number; status: ReceivingDraftStatus; committed_receipt_id: number | null }
            | undefined;
          if (!draftRow) {
            throw new NotFoundError(`Draft penerimaan ${draftId} tidak ditemukan.`);
          }
          if (draftRow.status === "COMMITTED") {
            const committedId =
              draftRow.committed_receipt_id === null ? null : Number(draftRow.committed_receipt_id);
            if (committedId === null) {
              throw new ReceiptConflictError("Draft committed tidak memiliki receiptId terkait.", "draftId");
            }
            if (receiptId !== null && receiptId !== committedId) {
              throw new ReceiptConflictError(
                `receiptId (${receiptId}) tidak cocok dengan penerimaan committed (${committedId}) dari draft ini.`,
                "receiptId",
              );
            }
            effectiveReceiptId = committedId;
          } else {
            if (receiptId !== null) {
              throw new ReceiptConflictError(
                "Draft belum committed sehingga tidak dapat ditautkan ke receiptId.",
                "receiptId",
              );
            }
            effectiveReceiptId = null;
          }
        } else if (receiptId !== null) {
          const r = db.prepare("SELECT id FROM goods_receipts WHERE id = ?").get(receiptId);
          if (!r) throw new NotFoundError(`Penerimaan ${receiptId} tidak ditemukan.`);
        }
        const inserted = db
          .prepare(
            `INSERT INTO receiving_attachments
               (draft_id, receipt_id, doc_type, file_name, mime_type, size_bytes, content_hash,
                storage_path, content_bytes, retention_until_ms, uploaded_by, uploaded_at_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            draftId,
            effectiveReceiptId,
            docType,
            validatedFile.safeName,
            validatedFile.mimeType,
            validatedFile.bytes.length,
            validatedFile.contentHash,
            storagePath,
            validatedFile.bytes,
            retentionUntilMs,
            actor.userId,
            nowMs,
          );
        const attachmentId = Number(inserted.lastInsertRowid);
        writeReceivingAudit(db, {
          actorId: actor.userId,
          action: "GOODS_RECEIPT_INVOICE_ATTACHED",
          entityType: "receiving_attachments",
          entityId: attachmentId,
          details: {
            docType,
            mimeType: validatedFile.mimeType,
            sizeBytes: validatedFile.bytes.length,
            contentHash: validatedFile.contentHash,
          },
          nowMs,
        });
        const dto = loadAttachmentById(db, attachmentId);
        db.exec("COMMIT");
        return dto;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        if (errorMessage(error).includes("UNIQUE constraint failed")) {
          throw new ReceiptConflictError("Lampiran faktur dengan hash yang sama sudah tersimpan.", "contentHash");
        }
        throw error;
      }
    },

    openInvoiceAttachment(actor, attachmentIdInput) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      assertActiveReceivingReader(actor);
      const attachmentId = assertPositiveInt(attachmentIdInput, "attachmentId");
      const row = db
        .prepare(
          `SELECT id, draft_id, receipt_id, doc_type, file_name, mime_type, size_bytes,
                  content_hash, storage_path, content_bytes, retention_until_ms, uploaded_by, uploaded_at_ms
           FROM receiving_attachments WHERE id = ?`,
        )
        .get(attachmentId) as
        | {
            id: number;
            draft_id: number | null;
            receipt_id: number | null;
            doc_type: ReceivingInvoiceDocType;
            file_name: string;
            mime_type: string;
            size_bytes: number;
            content_hash: string;
            storage_path: string;
            content_bytes: Uint8Array;
            retention_until_ms: number;
            uploaded_by: number;
            uploaded_at_ms: number;
          }
        | undefined;
      if (!row) {
        throw new NotFoundError(`Lampiran ${attachmentId} tidak ditemukan.`);
      }
      return {
        id: Number(row.id),
        draftId: row.draft_id === null ? null : Number(row.draft_id),
        receiptId: row.receipt_id === null ? null : Number(row.receipt_id),
        docType: row.doc_type,
        fileName: String(row.file_name),
        mimeType: String(row.mime_type),
        sizeBytes: Number(row.size_bytes),
        contentHash: String(row.content_hash),
        storagePath: String(row.storage_path),
        retentionUntilMs: Number(row.retention_until_ms),
        uploadedBy: Number(row.uploaded_by),
        uploadedAtMs: Number(row.uploaded_at_ms),
        contentBytes: Buffer.from(row.content_bytes),
      };
    },

    listReceivingHistory(actor, options = {}) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      assertActiveReceivingReader(actor);
      const limit =
        options?.limit === undefined ? 50 : assertPositiveInt(options.limit, "limit", 200);
      const supplierFilter =
        options?.supplierId === undefined
          ? null
          : assertPositiveInt(options.supplierId, "supplierId");
      const productFilter =
        options?.productId === undefined
          ? null
          : assertPositiveInt(options.productId, "productId");
      const fromMs =
        options?.fromMs === undefined
          ? null
          : assertNonNegativeInt(options.fromMs, "fromMs");
      const toMs =
        options?.toMs === undefined
          ? null
          : assertNonNegativeInt(options.toMs, "toMs");
      const cursorCommittedAtMs =
        options?.cursor?.committedAtMs === undefined
          ? null
          : assertNonNegativeInt(options.cursor.committedAtMs, "cursor.committedAtMs");
      const cursorReceiptId =
        options?.cursor?.receiptId === undefined
          ? null
          : assertPositiveInt(options.cursor.receiptId, "cursor.receiptId");
      if ((cursorCommittedAtMs === null) !== (cursorReceiptId === null)) {
        throw new ValidationError(
          "cursor wajib menyertakan committedAtMs dan receiptId sekaligus.",
          "cursor",
        );
      }
      const receiptRows = db
        .prepare(
          `SELECT gr.id, gr.receipt_key, gr.supplier_id, s.name AS supplier_name, gr.supplier_ref,
                  gr.received_by, u.username AS received_by_username, gr.committed_at_ms
           FROM goods_receipts gr
           JOIN suppliers s ON s.id = gr.supplier_id
           JOIN users u ON u.id = gr.received_by
           WHERE (? IS NULL OR gr.supplier_id = ?)
             AND (? IS NULL OR EXISTS (
               SELECT 1 FROM receipt_items ri_f
               WHERE ri_f.receipt_id = gr.id AND ri_f.product_id = ?
             ))
             AND (? IS NULL OR gr.committed_at_ms >= ?)
             AND (? IS NULL OR gr.committed_at_ms <= ?)
             AND (? IS NULL OR gr.committed_at_ms < ? OR (gr.committed_at_ms = ? AND gr.id < ?))
           ORDER BY gr.committed_at_ms DESC, gr.id DESC
           LIMIT ?`,
        )
        .all(
          supplierFilter,
          supplierFilter,
          productFilter,
          productFilter,
          fromMs,
          fromMs,
          toMs,
          toMs,
          cursorCommittedAtMs,
          cursorCommittedAtMs,
          cursorCommittedAtMs,
          cursorReceiptId,
          limit,
        ) as Array<{
        id: number;
        receipt_key: string;
        supplier_id: number;
        supplier_name: string;
        supplier_ref: string | null;
        received_by: number;
        received_by_username: string;
        committed_at_ms: number;
      }>;

      return receiptRows.map((receipt) => {
        const receiptId = Number(receipt.id);
        const itemRows = db
          .prepare(
            `SELECT ri.id AS receipt_item_id, ri.product_id, p.sku, p.name, ri.quantity,
                    ric.purchase_price_rp, m.id AS movement_id
             FROM receipt_items ri
             JOIN products p ON p.id = ri.product_id
             LEFT JOIN receipt_item_costs ric ON ric.receipt_item_id = ri.id
             JOIN inventory_movements m ON m.receipt_item_id = ri.id AND m.product_id = ri.product_id
             WHERE ri.receipt_id = ?
             ORDER BY ri.id`,
          )
          .all(receiptId) as Array<{
          receipt_item_id: number;
          product_id: number;
          sku: string;
          name: string;
          quantity: number;
          purchase_price_rp: number | null;
          movement_id: number;
        }>;
        const items: ReceivingHistoryItemDto[] = itemRows.map((item) => ({
          receiptItemId: Number(item.receipt_item_id),
          productId: Number(item.product_id),
          sku: String(item.sku),
          name: String(item.name),
          quantity: Number(item.quantity),
          purchasePriceRp: item.purchase_price_rp === null ? null : Number(item.purchase_price_rp),
          movementId: Number(item.movement_id),
        }));
        const attachmentCountRow = db
          .prepare("SELECT COUNT(*) AS total FROM receiving_attachments WHERE receipt_id = ?")
          .get(receiptId) as { total: number };
        return {
          receiptId,
          receiptKey: String(receipt.receipt_key),
          supplierId: Number(receipt.supplier_id),
          supplierName: String(receipt.supplier_name),
          supplierRef: receipt.supplier_ref === null ? null : String(receipt.supplier_ref),
          receivedBy: Number(receipt.received_by),
          receivedByUsername: String(receipt.received_by_username),
          committedAtMs: Number(receipt.committed_at_ms),
          totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
          items,
          invoices: loadInvoicesByReceiptId(db, receiptId),
          attachmentCount: Number(attachmentCountRow.total),
        };
      });
    },
    listPurchasePriceHistory(actor, options = {}) {
      assertReceivingReaderRole(actor);
      ensureCandidateTables();
      assertActiveReceivingReader(actor);
      const supplierId =
        options.supplierId === undefined || options.supplierId === null
          ? null
          : assertPositiveInt(options.supplierId, "supplierId");
      const productId =
        options.productId === undefined || options.productId === null
          ? null
          : assertPositiveInt(options.productId, "productId");
      const normalizedUnit =
        options.unitCode === undefined ||
        options.unitCode === null ||
        String(options.unitCode).trim() === ""
          ? null
          : String(options.unitCode).trim().toUpperCase();
      const fromMs =
        options.fromMs === undefined || options.fromMs === null
          ? null
          : assertNonNegativeInt(options.fromMs, "fromMs");
      const toMs =
        options.toMs === undefined || options.toMs === null
          ? null
          : assertNonNegativeInt(options.toMs, "toMs");
      const limit =
        options.limit === undefined || options.limit === null
          ? 100
          : Math.min(Math.max(1, assertPositiveInt(options.limit, "limit")), 500);

      // Saat ini receipt_items hanya menyimpan satuan dasar ('BASE').
      // Jangan mencampur satuan lain secara diam-diam.
      if (normalizedUnit !== null && normalizedUnit !== "BASE") {
        return [];
      }

      const rows = db
        .prepare(
          `SELECT ri.id AS receipt_item_id, gr.id AS receipt_id, gr.receipt_key,
                  gr.supplier_id, s.name AS supplier_name,
                  ri.product_id, p.sku, p.name AS product_name,
                  ri.quantity, ric.purchase_price_rp,
                  gr.received_by, u.username AS received_by_username,
                  gr.committed_at_ms
           FROM receipt_items ri
           JOIN goods_receipts gr ON gr.id = ri.receipt_id
           JOIN suppliers s ON s.id = gr.supplier_id
           JOIN products p ON p.id = ri.product_id
           JOIN users u ON u.id = gr.received_by
           LEFT JOIN receipt_item_costs ric ON ric.receipt_item_id = ri.id
           WHERE (? IS NULL OR gr.supplier_id = ?)
             AND (? IS NULL OR ri.product_id = ?)
             AND (? IS NULL OR gr.committed_at_ms >= ?)
             AND (? IS NULL OR gr.committed_at_ms <= ?)
           ORDER BY gr.committed_at_ms DESC, ri.id DESC
           LIMIT ?`,
        )
        .all(
          supplierId,
          supplierId,
          productId,
          productId,
          fromMs,
          fromMs,
          toMs,
          toMs,
          limit,
        ) as Array<{
        receipt_item_id: number;
        receipt_id: number;
        receipt_key: string;
        supplier_id: number;
        supplier_name: string;
        product_id: number;
        sku: string;
        product_name: string;
        quantity: number;
        purchase_price_rp: number | null;
        received_by: number;
        received_by_username: string;
        committed_at_ms: number;
      }>;

      return rows.map((row) => ({
        receiptItemId: Number(row.receipt_item_id),
        receiptId: Number(row.receipt_id),
        receiptKey: String(row.receipt_key),
        supplierId: Number(row.supplier_id),
        supplierName: String(row.supplier_name),
        productId: Number(row.product_id),
        sku: String(row.sku),
        productName: String(row.product_name),
        unitCode: "BASE",
        quantity: Number(row.quantity),
        purchasePriceRp: row.purchase_price_rp === null ? null : Number(row.purchase_price_rp),
        costRecorded: row.purchase_price_rp !== null,
        costBasis: "ACTUAL_RECEIPT",
        receivedBy: Number(row.received_by),
        receivedByUsername: String(row.received_by_username),
        committedAtMs: Number(row.committed_at_ms),
      }));
    },
  };
}

type ParsedCandidateItem = {
  productId: number;
  actualQuantity: number;
  expectedQuantity: number | null;
  purchasePriceRp: number;
};

type ParsedPurchaseInvoice = {
  invoiceNumber: string;
  invoiceDateMs: number;
  amountRp: number;
};

type ParsedTaxInvoice = {
  invoiceNumber: string;
  invoiceDateMs: number;
  taxAmountRp: number;
  npwpRef: string | null;
};

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_EXTENSIONS: Record<string, readonly string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "application/pdf": ["pdf"],
};
const BLOCKED_EXTENSIONS = new Set([
  "exe",
  "bat",
  "cmd",
  "ps1",
  "sh",
  "msi",
  "dll",
  "js",
  "vbs",
  "scr",
  "com",
  "pif",
  "jar",
]);

function assertNonNegativeInt(
  value: unknown,
  field: string,
  max = Number.MAX_SAFE_INTEGER,
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > max
  ) {
    throw new ValidationError(`${field} harus bilangan bulat 0-${max}.`, field);
  }
  return value;
}

function assertCleanText(value: unknown, field: string, maxLen: number): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${field} harus berupa teks.`, field);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) {
    throw new ValidationError(`${field} harus 1-${maxLen} karakter.`, field);
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError(`${field} memuat karakter kontrol.`, field);
  }
  return trimmed;
}

function parseCandidateItems(raw: unknown): ParsedCandidateItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ValidationError("items wajib berisi minimal satu item.", "items");
  }
  const seen = new Set<number>();
  const parsed: ParsedCandidateItem[] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      throw new ValidationError("Setiap item harus objek.", "items");
    }
    const obj = entry as ReceivingDraftItemInput;
    const productId = assertPositiveInt(obj.productId, "items.productId");
    if (seen.has(productId)) {
      throw new ValidationError(`productId ganda di items: ${productId}.`, "items");
    }
    seen.add(productId);
    const actualQuantity = assertPositiveInt(
      obj.actualQuantity,
      "items.actualQuantity",
      MAX_QUANTITY,
    );
    const expectedQuantity =
      obj.expectedQuantity === undefined || obj.expectedQuantity === null
        ? null
        : assertNonNegativeInt(obj.expectedQuantity, "items.expectedQuantity", MAX_QUANTITY);
    const purchasePriceRp = assertNonNegativeInt(obj.purchasePriceRp, "items.purchasePriceRp");
    parsed.push({ productId, actualQuantity, expectedQuantity, purchasePriceRp });
  }
  parsed.sort((a, b) => a.productId - b.productId);
  return parsed;
}

function computeDraftCommitHash(intent: {
  draftId: number;
  receiptKey: string;
  supplierId: number;
  receivedBy: number;
  supplierRef: string | null;
  items: Array<{ productId: number; quantity: number }>;
}): { hex: string; bytes: Buffer } {
  const canonical = JSON.stringify({
    version: "goods-receipt-draft-v1",
    draftId: intent.draftId,
    receiptKey: intent.receiptKey,
    supplierId: intent.supplierId,
    receivedBy: intent.receivedBy,
    supplierRef: intent.supplierRef,
    items: intent.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
  });
  const bytes = createHash("sha256").update(canonical, "utf8").digest();
  return { hex: bytes.toString("hex"), bytes };
}

function computeCheckedItemsTotalRp(
  items: Array<{ actualQuantity: number; purchasePriceRp: number }>,
): number {
  let total = 0n;
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  for (const item of items) {
    total += BigInt(item.actualQuantity) * BigInt(item.purchasePriceRp);
    if (total > maxSafe) {
      throw new ValidationError(
        "Total nominal penerimaan melebihi batas integer persis.",
        "items",
      );
    }
  }
  return Number(total);
}

function parsePurchaseInvoiceInput(
  raw: unknown,
  items: ParsedCandidateItem[],
): ParsedPurchaseInvoice | null {
  if (raw === undefined || raw === null) {
    return null;
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    throw new ValidationError("purchaseInvoice harus berupa objek.", "purchaseInvoice");
  }
  const obj = raw as ReceivingPurchaseInvoiceInput;
  const invoiceNumber = assertCleanText(obj.invoiceNumber, "purchaseInvoice.invoiceNumber", 80);
  const invoiceDateMs = assertNonNegativeInt(obj.invoiceDateMs, "purchaseInvoice.invoiceDateMs");
  const computedTotal = computeCheckedItemsTotalRp(items);
  const amountRp =
    obj.declaredTotalRp === undefined || obj.declaredTotalRp === null
      ? computedTotal
      : assertNonNegativeInt(obj.declaredTotalRp, "purchaseInvoice.declaredTotalRp");
  return { invoiceNumber, invoiceDateMs, amountRp };
}

function parseTaxInvoiceInput(raw: unknown): ParsedTaxInvoice | null {
  if (raw === undefined || raw === null) {
    return null;
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    throw new ValidationError("taxInvoice harus berupa objek.", "taxInvoice");
  }
  const obj = raw as ReceivingTaxInvoiceInput;
  const invoiceNumber = assertCleanText(obj.taxInvoiceNumber, "taxInvoice.taxInvoiceNumber", 80);
  const invoiceDateMs = assertNonNegativeInt(obj.invoiceDateMs, "taxInvoice.invoiceDateMs");
  const taxAmountRp = assertNonNegativeInt(obj.taxAmountRp, "taxInvoice.taxAmountRp");
  const npwpRef =
    obj.npwpRef === undefined || obj.npwpRef === null
      ? null
      : assertCleanText(obj.npwpRef, "taxInvoice.npwpRef", 40);
  return { invoiceNumber, invoiceDateMs, taxAmountRp, npwpRef };
}

function assertProductsActive(db: DatabaseSync, items: ParsedCandidateItem[]): void {
  const stmt = db.prepare("SELECT id, sku, active FROM products WHERE id = ?");
  for (const item of items) {
    const product = stmt.get(item.productId) as
      | { id: number; sku: string; active: number }
      | undefined;
    if (!product) {
      throw new NotFoundError(`Produk ${item.productId} tidak ditemukan.`);
    }
    if (Number(product.active) !== 1) {
      throw new ValidationError(`Produk "${product.sku}" tidak aktif.`, "items");
    }
  }
}

function replaceDraftItems(
  db: DatabaseSync,
  draftId: number,
  items: ParsedCandidateItem[],
): void {
  db.prepare("DELETE FROM receiving_draft_items WHERE draft_id = ?").run(draftId);
  const insert = db.prepare(
    `INSERT INTO receiving_draft_items
       (draft_id, product_id, actual_quantity, expected_quantity, purchase_price_rp)
     VALUES (?, ?, ?, ?, ?)`,
  );
  for (const item of items) {
    insert.run(
      draftId,
      item.productId,
      item.actualQuantity,
      item.expectedQuantity,
      item.purchasePriceRp,
    );
  }
}

function replaceDraftInvoices(
  db: DatabaseSync,
  draftId: number,
  supplierId: number,
  purchaseInvoice: ParsedPurchaseInvoice | null,
  taxInvoice: ParsedTaxInvoice | null,
): void {
  db.prepare("DELETE FROM receiving_invoices WHERE draft_id = ?").run(draftId);
  const insert = db.prepare(
    `INSERT INTO receiving_invoices
       (receipt_id, draft_id, supplier_id, doc_type, invoice_number, invoice_date_ms,
        amount_rp, tax_amount_rp, npwp_ref)
     VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  try {
    if (purchaseInvoice) {
      insert.run(
        draftId,
        supplierId,
        "PURCHASE_INVOICE",
        purchaseInvoice.invoiceNumber,
        purchaseInvoice.invoiceDateMs,
        purchaseInvoice.amountRp,
        null,
        null,
      );
    }
    if (taxInvoice) {
      insert.run(
        draftId,
        supplierId,
        "TAX_INVOICE",
        taxInvoice.invoiceNumber,
        taxInvoice.invoiceDateMs,
        taxInvoice.taxAmountRp,
        taxInvoice.taxAmountRp,
        taxInvoice.npwpRef,
      );
    }
  } catch (error) {
    if (errorMessage(error).includes("UNIQUE constraint failed")) {
      throw new ReceiptConflictError(
        "Nomor faktur sudah digunakan untuk supplier dan jenis dokumen ini.",
        "invoiceNumber",
      );
    }
    throw error;
  }
}

function requireDraftRow(
  db: DatabaseSync,
  draftId: number,
): { id: number; supplierId: number; status: ReceivingDraftStatus; version: number } {
  const row = db
    .prepare("SELECT id, supplier_id, status, version FROM receiving_drafts WHERE id = ?")
    .get(draftId) as
    | { id: number; supplier_id: number; status: ReceivingDraftStatus; version: number }
    | undefined;
  if (!row) {
    throw new NotFoundError(`Draft penerimaan ${draftId} tidak ditemukan.`);
  }
  return {
    id: Number(row.id),
    supplierId: Number(row.supplier_id),
    status: row.status,
    version: Number(row.version),
  };
}

function requireEditableDraft(
  db: DatabaseSync,
  draftId: number,
): { id: number; supplierId: number; status: ReceivingDraftStatus; version: number } {
  const draft = requireDraftRow(db, draftId);
  if (draft.status === "COMMITTED") {
    throw new ReceiptConflictError("Draft penerimaan yang sudah COMMITTED tidak dapat diubah.", "status");
  }
  return draft;
}

function invalidateDraftApprovalIfNeeded(
  db: DatabaseSync,
  draft: { id: number; status: ReceivingDraftStatus; version: number },
  actorId: number,
  nowMs: number,
  reason: string,
): void {
  const nextVersion = draft.version + 1;
  db.prepare(
    `UPDATE receiving_drafts
     SET status = 'DRAFT', version = ?, updated_at_ms = ?
     WHERE id = ?`,
  ).run(nextVersion, nowMs, draft.id);
  if (draft.status === "APPROVED" || draft.status === "SUBMITTED") {
    db.prepare(
      `UPDATE receiving_approvals
       SET invalidated_at_ms = ?
       WHERE draft_id = ? AND invalidated_at_ms IS NULL`,
    ).run(nowMs, draft.id);
    if (draft.status === "APPROVED") {
      writeReceivingAudit(db, {
        actorId,
        action: "GOODS_RECEIPT_APPROVAL_INVALIDATED",
        entityType: "receiving_drafts",
        entityId: draft.id,
        details: { previousVersion: draft.version, nextVersion, reason },
        nowMs,
      });
    }
  }
}

function mapInvoiceRow(row: {
  id: number;
  receipt_id: number | null;
  draft_id: number | null;
  supplier_id: number;
  doc_type: ReceivingInvoiceDocType;
  invoice_number: string;
  invoice_date_ms: number;
  amount_rp: number;
  tax_amount_rp: number | null;
  npwp_ref: string | null;
}): ReceivingInvoiceDto {
  return {
    id: Number(row.id),
    receiptId: row.receipt_id === null ? null : Number(row.receipt_id),
    draftId: row.draft_id === null ? null : Number(row.draft_id),
    supplierId: Number(row.supplier_id),
    docType: row.doc_type,
    invoiceNumber: String(row.invoice_number),
    invoiceDateMs: Number(row.invoice_date_ms),
    amountRp: Number(row.amount_rp),
    taxAmountRp: row.tax_amount_rp === null ? null : Number(row.tax_amount_rp),
    npwpRef: row.npwp_ref === null ? null : String(row.npwp_ref),
  };
}

function loadDraft(db: DatabaseSync, draftId: number): ReceivingDraftDto {
  const row = db
    .prepare(
      `SELECT id, supplier_id, supplier_ref, status, version, created_by, committed_receipt_id
       FROM receiving_drafts WHERE id = ?`,
    )
    .get(draftId) as
    | {
        id: number;
        supplier_id: number;
        supplier_ref: string | null;
        status: ReceivingDraftStatus;
        version: number;
        created_by: number;
        committed_receipt_id: number | null;
      }
    | undefined;
  if (!row) {
    throw new NotFoundError(`Draft penerimaan ${draftId} tidak ditemukan.`);
  }
  const itemRows = db
    .prepare(
      `SELECT di.id, di.product_id, p.sku, p.name, di.actual_quantity, di.expected_quantity, di.purchase_price_rp
       FROM receiving_draft_items di
       JOIN products p ON p.id = di.product_id
       WHERE di.draft_id = ?
       ORDER BY di.id`,
    )
    .all(draftId) as Array<{
    id: number;
    product_id: number;
    sku: string;
    name: string;
    actual_quantity: number;
    expected_quantity: number | null;
    purchase_price_rp: number;
  }>;
  const invoiceRows = db
    .prepare(
      `SELECT id, receipt_id, draft_id, supplier_id, doc_type, invoice_number, invoice_date_ms,
              amount_rp, tax_amount_rp, npwp_ref
       FROM receiving_invoices WHERE draft_id = ? ORDER BY id`,
    )
    .all(draftId) as Array<{
    id: number;
    receipt_id: number | null;
    draft_id: number | null;
    supplier_id: number;
    doc_type: ReceivingInvoiceDocType;
    invoice_number: string;
    invoice_date_ms: number;
    amount_rp: number;
    tax_amount_rp: number | null;
    npwp_ref: string | null;
  }>;
  const mappedInvoices = invoiceRows.map(mapInvoiceRow);
  return {
    id: Number(row.id),
    supplierId: Number(row.supplier_id),
    supplierRef: row.supplier_ref === null ? null : String(row.supplier_ref),
    status: row.status,
    version: Number(row.version),
    createdBy: Number(row.created_by),
    committedReceiptId: row.committed_receipt_id === null ? null : Number(row.committed_receipt_id),
    items: itemRows.map((item) => ({
      id: Number(item.id),
      productId: Number(item.product_id),
      sku: String(item.sku),
      name: String(item.name),
      actualQuantity: Number(item.actual_quantity),
      expectedQuantity: item.expected_quantity === null ? null : Number(item.expected_quantity),
      purchasePriceRp: Number(item.purchase_price_rp),
    })),
    purchaseInvoice: mappedInvoices.find((inv) => inv.docType === "PURCHASE_INVOICE") ?? null,
    taxInvoice: mappedInvoices.find((inv) => inv.docType === "TAX_INVOICE") ?? null,
  };
}

function loadApprovalById(db: DatabaseSync, approvalId: number): ReceivingApprovalDto {
  const row = db
    .prepare(
      `SELECT id, draft_id, draft_version, approved_by, approved_at_ms, note, invalidated_at_ms
       FROM receiving_approvals WHERE id = ?`,
    )
    .get(approvalId) as {
    id: number;
    draft_id: number;
    draft_version: number;
    approved_by: number;
    approved_at_ms: number;
    note: string | null;
    invalidated_at_ms: number | null;
  };
  return {
    id: Number(row.id),
    draftId: Number(row.draft_id),
    draftVersion: Number(row.draft_version),
    approvedBy: Number(row.approved_by),
    approvedAtMs: Number(row.approved_at_ms),
    note: row.note === null ? null : String(row.note),
    invalidatedAtMs: row.invalidated_at_ms === null ? null : Number(row.invalidated_at_ms),
  };
}

function loadInvoicesByReceiptId(db: DatabaseSync, receiptId: number): ReceivingInvoiceDto[] {
  const rows = db
    .prepare(
      `SELECT id, receipt_id, draft_id, supplier_id, doc_type, invoice_number, invoice_date_ms,
              amount_rp, tax_amount_rp, npwp_ref
       FROM receiving_invoices WHERE receipt_id = ? ORDER BY id`,
    )
    .all(receiptId) as Array<{
    id: number;
    receipt_id: number | null;
    draft_id: number | null;
    supplier_id: number;
    doc_type: ReceivingInvoiceDocType;
    invoice_number: string;
    invoice_date_ms: number;
    amount_rp: number;
    tax_amount_rp: number | null;
    npwp_ref: string | null;
  }>;
  return rows.map(mapInvoiceRow);
}

function assertDocType(value: unknown): ReceivingInvoiceDocType {
  if (value !== "PURCHASE_INVOICE" && value !== "TAX_INVOICE") {
    throw new ValidationError("docType harus PURCHASE_INVOICE atau TAX_INVOICE.", "docType");
  }
  return value;
}

function matchesMagicBytes(mimeType: string, bytes: Buffer): boolean {
  if (mimeType === "application/pdf") {
    return bytes.length >= 5 && bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function validateAttachmentPayload(
  fileNameInput: unknown,
  mimeTypeInput: unknown,
  contentBytesInput: unknown,
  contentBase64Input: unknown,
): { safeName: string; ext: string; mimeType: string; bytes: Buffer; contentHash: string } {
  const fileName = assertCleanText(fileNameInput, "fileName", 160);
  if (fileName.includes("..") || fileName.includes("/") || fileName.includes("\\")) {
    throw new ValidationError("fileName tidak boleh memuat path traversal.", "fileName");
  }
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex <= 0 || dotIndex === fileName.length - 1) {
    throw new ValidationError("fileName wajib memiliki ekstensi yang sah.", "fileName");
  }
  const ext = fileName.slice(dotIndex + 1).toLowerCase();
  if (BLOCKED_EXTENSIONS.has(ext)) {
    throw new ValidationError(`Ekstensi file .${ext} ditolak demi keamanan.`, "fileName");
  }
  if (typeof mimeTypeInput !== "string") {
    throw new ValidationError("mimeType wajib diisi.", "mimeType");
  }
  const mimeType = mimeTypeInput.trim().toLowerCase();
  const allowedExts = Object.prototype.hasOwnProperty.call(ALLOWED_MIME_EXTENSIONS, mimeType)
    ? ALLOWED_MIME_EXTENSIONS[mimeType]
    : undefined;
  if (!allowedExts || !allowedExts.includes(ext)) {
    throw new ValidationError(
      "Hanya lampiran foto (JPG/PNG/WEBP) atau PDF yang diizinkan.",
      "mimeType",
    );
  }
  let bytes: Buffer;
  if (Buffer.isBuffer(contentBytesInput)) {
    bytes = contentBytesInput;
  } else if (typeof contentBase64Input === "string" && contentBase64Input.trim().length > 0) {
    bytes = Buffer.from(contentBase64Input.trim(), "base64");
  } else {
    throw new ValidationError("Isi file lampiran wajib disediakan.", "contentBytes");
  }
  if (bytes.length === 0 || bytes.length > MAX_ATTACHMENT_BYTES) {
    throw new ValidationError(
      `Ukuran file harus 1 byte hingga ${MAX_ATTACHMENT_BYTES} byte.`,
      "contentBytes",
    );
  }
  if (!matchesMagicBytes(mimeType, bytes)) {
    throw new ValidationError("Header biner file tidak cocok dengan mimeType.", "contentBytes");
  }
  const contentHash = createHash("sha256").update(bytes).digest("hex");
  return { safeName: fileName, ext, mimeType, bytes, contentHash };
}

function loadAttachmentById(db: DatabaseSync, attachmentId: number): ReceivingAttachmentDto {
  const row = db
    .prepare(
      `SELECT id, draft_id, receipt_id, doc_type, file_name, mime_type, size_bytes,
              content_hash, storage_path, retention_until_ms, uploaded_by, uploaded_at_ms
       FROM receiving_attachments WHERE id = ?`,
    )
    .get(attachmentId) as {
    id: number;
    draft_id: number | null;
    receipt_id: number | null;
    doc_type: ReceivingInvoiceDocType;
    file_name: string;
    mime_type: string;
    size_bytes: number;
    content_hash: string;
    storage_path: string;
    retention_until_ms: number;
    uploaded_by: number;
    uploaded_at_ms: number;
  };
  return {
    id: Number(row.id),
    draftId: row.draft_id === null ? null : Number(row.draft_id),
    receiptId: row.receipt_id === null ? null : Number(row.receipt_id),
    docType: row.doc_type,
    fileName: String(row.file_name),
    mimeType: String(row.mime_type),
    sizeBytes: Number(row.size_bytes),
    contentHash: String(row.content_hash),
    storagePath: String(row.storage_path),
    retentionUntilMs: Number(row.retention_until_ms),
    uploadedBy: Number(row.uploaded_by),
    uploadedAtMs: Number(row.uploaded_at_ms),
  };
}

export type SupplierPayableReference = {
  supplierId: number;
  receiptId: number | null;
  invoiceId: number | null;
  invoiceAmountRp: number | null;
};

/**
 * Verifikasi read-only bahwa referensi pembayaran supplier merujuk pemasok,
 * penerimaan (`goods_receipts`), dan/atau faktur pembelian (`receiving_invoices`)
 * yang sah dan konsisten (V2-WP-035 / V2-TASK-133).
 */
export function verifySupplierPayableReference(
  db: DatabaseSync,
  input: { supplierId: number; receiptId: number | null; invoiceId: number | null },
): SupplierPayableReference {
  const { supplierId, receiptId, invoiceId } = input;
  if (receiptId === null && invoiceId === null) {
    throw new ValidationError(
      "Pembayaran supplier wajib merujuk penerimaan (receiptId) atau faktur pembelian (invoiceId).",
      "receiptId",
    );
  }
  const supplier = db
    .prepare("SELECT id FROM suppliers WHERE id = ?")
    .get(supplierId) as { id: number } | undefined;
  if (!supplier) {
    throw new ValidationError("Supplier tidak ditemukan.", "supplierId");
  }
  if (receiptId !== null) {
    const receipt = db
      .prepare("SELECT id, supplier_id FROM goods_receipts WHERE id = ?")
      .get(receiptId) as { id: number; supplier_id: number } | undefined;
    if (!receipt) {
      throw new ValidationError("Referensi penerimaan (receiptId) tidak ditemukan.", "receiptId");
    }
    if (Number(receipt.supplier_id) !== supplierId) {
      throw new ValidationError(
        "Referensi penerimaan tidak cocok dengan supplier yang dipilih.",
        "receiptId",
      );
    }
  }
  let resolvedReceiptId = receiptId;
  let invoiceAmountRp: number | null = null;
  if (invoiceId !== null) {
    const hasInvoicesTable = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'receiving_invoices'",
      )
      .get() as { name: string } | undefined;
    if (!hasInvoicesTable) {
      throw new ValidationError(
        "Tabel faktur pembelian belum tersedia pada database ini.",
        "invoiceId",
      );
    }
    const invoice = db
      .prepare(
        `SELECT id, supplier_id, receipt_id, doc_type, amount_rp
         FROM receiving_invoices WHERE id = ?`,
      )
      .get(invoiceId) as
      | {
          id: number;
          supplier_id: number;
          receipt_id: number | null;
          doc_type: string;
          amount_rp: number;
        }
      | undefined;
    if (!invoice) {
      throw new ValidationError("Referensi faktur (invoiceId) tidak ditemukan.", "invoiceId");
    }
    if (String(invoice.doc_type) !== "PURCHASE_INVOICE") {
      throw new ValidationError(
        "Pembayaran supplier hanya boleh merujuk faktur pembelian (PURCHASE_INVOICE).",
        "invoiceId",
      );
    }
    if (Number(invoice.supplier_id) !== supplierId) {
      throw new ValidationError(
        "Referensi faktur tidak cocok dengan supplier yang dipilih.",
        "invoiceId",
      );
    }
    if (invoice.receipt_id === null) {
      throw new ValidationError(
        "Faktur pembelian draft belum tercommit ke penerimaan barang dan tidak boleh direferensikan untuk pembayaran.",
        "invoiceId",
      );
    }
    const invoiceReceiptId = Number(invoice.receipt_id);
    if (receiptId !== null && invoiceReceiptId !== receiptId) {
      throw new ValidationError(
        "Referensi faktur tidak terhubung dengan penerimaan yang dipilih.",
        "invoiceId",
      );
    }
    resolvedReceiptId = invoiceReceiptId;
    invoiceAmountRp = Number(invoice.amount_rp);
  }
  return { supplierId, receiptId: resolvedReceiptId, invoiceId, invoiceAmountRp };
}
