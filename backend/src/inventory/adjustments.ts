import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { writeInventoryAudit } from "./audit.ts";
import { ConflictError, InventoryError, NotFoundError, ValidationError } from "./errors.ts";
import { getLatestMovementId, getStockBalance } from "./ledger.ts";

export type AdjustStockInput = {
  adjustmentKey?: unknown;
  productId?: unknown;
  expectedOnHand?: unknown;
  targetOnHand?: unknown;
  reason?: unknown;
};
export type AdjustmentResult = {
  adjustmentKey: string;
  requestHash: string;
  movementId: number;
  productId: number;
  previousOnHand: number;
  onHand: number;
  delta: number;
  reason: string;
  actorId: number;
  committedAtMs: number;
  duplicate: boolean;
};
export type AdjustmentService = {
  adjustStock(actor: SessionUser, input: AdjustStockInput): AdjustmentResult;
};

function integer(value: unknown, field: string, min = 0): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min) {
    throw new ValidationError(`${field} harus integer aman minimal ${min}.`, field);
  }
  return value;
}
function text(value: unknown, field: string, max: number): string {
  if (typeof value !== "string" || /[\u0000-\u001f\u007f]/.test(value) ||
      value.trim().length === 0 || value.trim().length > max) {
    throw new ValidationError(`${field} wajib 1–${max} karakter tanpa karakter kontrol.`, field);
  }
  return value.trim();
}

/** DEMO konservatif: koreksi absolut dengan cek saldo awal, ledger tetap sumber tunggal. */
export function createAdjustmentService(
  db: DatabaseSync, options: { now?: () => number } = {},
): AdjustmentService {
  const now = options.now ?? Date.now;
  return {
    adjustStock(actor, input) {
      if (actor.role !== "ADMIN") throw new ForbiddenError("Koreksi stok hanya untuk ADMIN.");
      const adjustmentKey = text(input?.adjustmentKey, "adjustmentKey", 128);
      const productId = integer(input?.productId, "productId", 1);
      const expectedOnHand = integer(input?.expectedOnHand, "expectedOnHand");
      const targetOnHand = integer(input?.targetOnHand, "targetOnHand");
      const reason = text(input?.reason, "reason", 200);
      if (targetOnHand === expectedOnHand) throw new ValidationError("Koreksi harus mengubah saldo.", "targetOnHand");
      const hash = createHash("sha256").update(JSON.stringify([
        "inventory-adjustment-v1", actor.userId, productId, expectedOnHand, targetOnHand, reason,
      ])).digest();
      db.exec("BEGIN IMMEDIATE");
      try {
        const account = db.prepare("SELECT role, active FROM users WHERE id = ?").get(actor.userId) as
          { role: string; active: number } | undefined;
        if (!account || account.active !== 1) throw new AuthRequiredError("Sesi ADMIN tidak lagi valid.");
        if (account.role !== "ADMIN") throw new ForbiddenError("Koreksi stok hanya untuk ADMIN.");
        const stored = db.prepare(`
          SELECT a.request_hash, a.previous_on_hand, a.on_hand, m.id, m.product_id,
                 m.delta, m.adjustment_reason, m.actor_id, m.created_at_ms
          FROM inventory_adjustments a JOIN inventory_movements m ON m.id = a.movement_id
          WHERE a.adjustment_key = ?
        `).get(adjustmentKey) as {
          request_hash: Uint8Array; previous_on_hand: number; on_hand: number;
          id: number; product_id: number; delta: number; adjustment_reason: string;
          actor_id: number; created_at_ms: number;
        } | undefined;
        if (stored) {
          if (!hash.equals(stored.request_hash)) {
            throw new InventoryError("IDEMPOTENCY_CONFLICT", 409, "adjustmentKey sudah dipakai untuk niat berbeda.");
          }
          const result: AdjustmentResult = {
            adjustmentKey, requestHash: hash.toString("hex"), movementId: stored.id,
            productId: stored.product_id, previousOnHand: stored.previous_on_hand,
            onHand: stored.on_hand, delta: stored.delta, reason: stored.adjustment_reason,
            actorId: stored.actor_id, committedAtMs: stored.created_at_ms, duplicate: true,
          };
          db.exec("COMMIT");
          return result;
        }
        const balance = getStockBalance(db, productId);
        if (!balance) throw new NotFoundError();
        if (!Number.isSafeInteger(balance.onHand) || balance.onHand !== expectedOnHand) {
          throw new ConflictError("Saldo berubah. Periksa saldo dan hitung ulang sebelum koreksi baru.", "expectedOnHand");
        }
        const delta = targetOnHand - balance.onHand;
        const committedAtMs = integer(now(), "committedAtMs");
        const movement = db.prepare(`
          INSERT INTO inventory_movements (product_id, kind, delta, adjustment_reason, actor_id, created_at_ms)
          VALUES (?, 'ADJUSTMENT', ?, ?, ?, ?)
        `).run(productId, delta, reason, actor.userId, committedAtMs);
        const movementId = Number(movement.lastInsertRowid);
        db.prepare(`INSERT INTO inventory_adjustments
          (adjustment_key, request_hash, movement_id, previous_on_hand, on_hand) VALUES (?, ?, ?, ?, ?)`)
          .run(adjustmentKey, hash, movementId, balance.onHand, targetOnHand);
        writeInventoryAudit(db, {
          actorId: actor.userId, action: "INVENTORY_ADJUSTED", entityType: "products", entityId: productId,
          details: { movementId, delta, reason, previousOnHand: balance.onHand, onHand: targetOnHand },
          nowMs: committedAtMs,
        });
        db.exec("COMMIT");
        return {
          adjustmentKey, requestHash: hash.toString("hex"), movementId, productId,
          previousOnHand: balance.onHand, onHand: targetOnHand, delta, reason,
          actorId: actor.userId, committedAtMs, duplicate: false,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch { /* Pertahankan error asli. */ }
        throw error;
      }
    },
  };
}

// ============================================================================
// V2-WP-025 (Kandidat Sandbox): Batch, Expiry, & Stock Opname
// Status: SEBAGIAN - BIZ-01/04/08/10/11/21 masih PENDING.
// Dilarang mengaktifkan aturan opname/FEFO final di operasional toko sebelum
// BIZ-11 disahkan tertulis oleh pengelola.
// ============================================================================

export type BatchAllocationPolicy = "UNDECIDED_PENDING_BIZ11";
export type OpnameSessionStatus = "DRAFT" | "SUBMITTED" | "APPROVED" | "APPLIED" | "CANCELLED";
export type ExpiryStatus = "EXPIRED" | "EXPIRING_SOON" | "OK" | "NO_EXPIRY";

export type RecordBatchInput = {
  batchKey?: unknown;
  productId?: unknown;
  hasBatch?: unknown;
  lotCode?: unknown;
  expiryDate?: unknown;
  quantity?: unknown;
  receiptId?: unknown;
  note?: unknown;
};

export type BatchRecordDto = {
  id: number;
  batchKey: string;
  productId: number;
  hasBatch: boolean;
  lotCode: string | null;
  expiryDate: string | null;
  quantity: number;
  receiptId: number | null;
  allocationPolicy: BatchAllocationPolicy;
  note: string | null;
  actorId: number;
  createdAtMs: number;
  duplicate: boolean;
};

export type ExpiringBatchQuery = {
  asOfDate?: unknown;
  withinDays?: unknown;
  productId?: unknown;
  includeExpired?: unknown;
};

export type ExpiringBatchDto = {
  batchId: number;
  productId: number;
  sku: string;
  name: string;
  hasBatch: boolean;
  lotCode: string | null;
  expiryDate: string | null;
  quantity: number;
  daysUntilExpiry: number | null;
  status: ExpiryStatus;
  allocationPolicy: BatchAllocationPolicy;
};

export type OpenOpnameSessionInput = {
  sessionKey?: unknown;
  sessionNo?: unknown;
  productIds?: unknown;
  note?: unknown;
};

export type RecordOpnameCountInput = {
  sessionId?: unknown;
  productId?: unknown;
  countedOnHand?: unknown;
  reason?: unknown;
};

export type ApplyOpnameSessionInput = {
  sessionId?: unknown;
  applyKey?: unknown;
};

export type CancelOpnameSessionInput = {
  sessionId?: unknown;
  reason?: unknown;
};

export type OpnameSessionItemDto = {
  productId: number;
  sku: string;
  name: string;
  snapshotOnHand: number;
  snapshotWatermarkId: number;
  countedOnHand: number | null;
  varianceDelta: number | null;
  reason: string | null;
  countedBy: number | null;
  countedAtMs: number | null;
  movementId: number | null;
};

export type OpnameSessionDto = {
  id: number;
  sessionKey: string;
  sessionNo: string;
  status: OpnameSessionStatus;
  note: string | null;
  createdBy: number;
  createdAtMs: number;
  submittedBy: number | null;
  submittedAtMs: number | null;
  approvedBy: number | null;
  approvedAtMs: number | null;
  appliedBy: number | null;
  appliedAtMs: number | null;
  cancelledBy: number | null;
  cancelledAtMs: number | null;
  cancelReason: string | null;
  items: OpnameSessionItemDto[];
  duplicate: boolean;
};

export type ApplyOpnameResultDto = {
  session: OpnameSessionDto;
  applyKey: string;
  appliedMovements: Array<{
    productId: number;
    movementId: number;
    previousOnHand: number;
    onHand: number;
    delta: number;
    reason: string;
    snapshotWatermarkId: number;
  }>;
  duplicate: boolean;
};

export type InventoryCandidateService = {
  recordBatch(actor: SessionUser, input: RecordBatchInput): BatchRecordDto;
  listBatches(actor: SessionUser, options?: { productId?: unknown }): BatchRecordDto[];
  listExpiringBatches(actor: SessionUser, query: ExpiringBatchQuery): ExpiringBatchDto[];
  openOpnameSession(actor: SessionUser, input: OpenOpnameSessionInput): OpnameSessionDto;
  recordOpnameCount(actor: SessionUser, input: RecordOpnameCountInput): OpnameSessionDto;
  submitOpnameSession(actor: SessionUser, sessionId: unknown): OpnameSessionDto;
  approveOpnameSession(actor: SessionUser, sessionId: unknown): OpnameSessionDto;
  applyOpnameSession(actor: SessionUser, input: ApplyOpnameSessionInput): ApplyOpnameResultDto;
  cancelOpnameSession(actor: SessionUser, input: CancelOpnameSessionInput): OpnameSessionDto;
  getOpnameSession(actor: SessionUser, sessionId: unknown): OpnameSessionDto;
};

function assertBiz11OperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_11_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur batch/expiry/opname masih kandidat sandbox (BIZ-11 belum disahkan tertulis).",
    );
  }
}

function optionalText(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === "") return null;
  return text(value, field, max);
}

function optionalIsoDate(value: unknown, field: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  return isoDate(value, field);
}

function isoDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError(`${field} harus berformat YYYY-MM-DD.`, field);
  }
  const [yStr, mStr, dStr] = value.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new ValidationError(`${field} bukan tanggal kalender valid.`, field);
  }
  return value;
}

function diffDaysUtc(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = toIso.split("-").map(Number);
  const fromMs = Date.UTC(fy!, fm! - 1, fd!);
  const toMs = Date.UTC(ty!, tm! - 1, td!);
  return Math.round((toMs - fromMs) / 86_400_000);
}

function assertActiveRole(
  db: DatabaseSync,
  actor: SessionUser,
  allowedRoles: readonly string[],
  errorMessage: string,
): void {
  if (!allowedRoles.includes(actor.role)) {
    throw new ForbiddenError(errorMessage);
  }
  const account = db
    .prepare("SELECT role, active FROM users WHERE id = ?")
    .get(actor.userId) as { role: string; active: number } | undefined;
  if (!account || account.active !== 1) {
    throw new AuthRequiredError("Sesi pengguna tidak lagi valid.");
  }
  if (!allowedRoles.includes(account.role) || account.role !== actor.role) {
    throw new ForbiddenError(errorMessage);
  }
}

export function ensureInventoryCandidateTables(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_batches (
      id INTEGER PRIMARY KEY,
      batch_key TEXT NOT NULL UNIQUE,
      request_hash BLOB NOT NULL,
      product_id INTEGER NOT NULL REFERENCES products(id),
      has_batch INTEGER NOT NULL CHECK (has_batch IN (0, 1)),
      lot_code TEXT,
      expiry_date TEXT,
      quantity INTEGER NOT NULL CHECK (quantity >= 0),
      receipt_id INTEGER REFERENCES goods_receipts(id),
      allocation_policy TEXT NOT NULL DEFAULT 'UNDECIDED_PENDING_BIZ11'
        CHECK (allocation_policy IN ('UNDECIDED_PENDING_BIZ11')),
      note TEXT,
      actor_id INTEGER NOT NULL REFERENCES users(id),
      created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
      CHECK (
        (has_batch = 1 AND lot_code IS NOT NULL AND length(trim(lot_code)) > 0)
        OR (has_batch = 0 AND lot_code IS NULL)
      )
    ) STRICT;

    CREATE INDEX IF NOT EXISTS ix_product_batches_product ON product_batches (product_id, id);
    CREATE INDEX IF NOT EXISTS ix_product_batches_expiry ON product_batches (expiry_date, product_id);

    CREATE TABLE IF NOT EXISTS stock_opname_sessions (
      id INTEGER PRIMARY KEY,
      session_key TEXT NOT NULL UNIQUE,
      request_hash BLOB NOT NULL,
      session_no TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL CHECK (status IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'APPLIED', 'CANCELLED')),
      note TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id),
      created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
      submitted_by INTEGER REFERENCES users(id),
      submitted_at_ms INTEGER,
      approved_by INTEGER REFERENCES users(id),
      approved_at_ms INTEGER,
      apply_key TEXT UNIQUE,
      apply_request_hash BLOB,
      applied_by INTEGER REFERENCES users(id),
      applied_at_ms INTEGER,
      cancelled_by INTEGER REFERENCES users(id),
      cancelled_at_ms INTEGER,
      cancel_reason TEXT
    ) STRICT;

    CREATE TABLE IF NOT EXISTS stock_opname_items (
      id INTEGER PRIMARY KEY,
      session_id INTEGER NOT NULL REFERENCES stock_opname_sessions(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      snapshot_on_hand INTEGER NOT NULL CHECK (snapshot_on_hand >= 0),
      snapshot_watermark_id INTEGER NOT NULL CHECK (snapshot_watermark_id >= 0),
      counted_on_hand INTEGER CHECK (counted_on_hand IS NULL OR counted_on_hand >= 0),
      variance_delta INTEGER,
      reason TEXT,
      counted_by INTEGER REFERENCES users(id),
      counted_at_ms INTEGER,
      movement_id INTEGER UNIQUE REFERENCES inventory_movements(id),
      UNIQUE (session_id, product_id)
    ) STRICT;

    CREATE INDEX IF NOT EXISTS ix_stock_opname_items_session ON stock_opname_items (session_id, product_id);
  `);
}

function loadOpnameSession(
  db: DatabaseSync,
  sessionId: number,
  duplicate = false,
): OpnameSessionDto {
  const row = db
    .prepare(
      `SELECT id, session_key, session_no, status, note, created_by, created_at_ms,
              submitted_by, submitted_at_ms, approved_by, approved_at_ms,
              applied_by, applied_at_ms, cancelled_by, cancelled_at_ms, cancel_reason
       FROM stock_opname_sessions
       WHERE id = ?`,
    )
    .get(sessionId) as
    | {
        id: number;
        session_key: string;
        session_no: string;
        status: OpnameSessionStatus;
        note: string | null;
        created_by: number;
        created_at_ms: number;
        submitted_by: number | null;
        submitted_at_ms: number | null;
        approved_by: number | null;
        approved_at_ms: number | null;
        applied_by: number | null;
        applied_at_ms: number | null;
        cancelled_by: number | null;
        cancelled_at_ms: number | null;
        cancel_reason: string | null;
      }
    | undefined;
  if (!row) {
    throw new NotFoundError("Sesi stock opname tidak ditemukan.");
  }
  const items = db
    .prepare(
      `SELECT i.product_id, p.sku, p.name, i.snapshot_on_hand, i.snapshot_watermark_id,
              i.counted_on_hand, i.variance_delta, i.reason, i.counted_by,
              i.counted_at_ms, i.movement_id
       FROM stock_opname_items i
       JOIN products p ON p.id = i.product_id
       WHERE i.session_id = ?
       ORDER BY p.sku COLLATE NOCASE, i.product_id`,
    )
    .all(sessionId) as Array<{
    product_id: number;
    sku: string;
    name: string;
    snapshot_on_hand: number;
    snapshot_watermark_id: number;
    counted_on_hand: number | null;
    variance_delta: number | null;
    reason: string | null;
    counted_by: number | null;
    counted_at_ms: number | null;
    movement_id: number | null;
  }>;
  return {
    id: Number(row.id),
    sessionKey: String(row.session_key),
    sessionNo: String(row.session_no),
    status: row.status,
    note: row.note === null ? null : String(row.note),
    createdBy: Number(row.created_by),
    createdAtMs: Number(row.created_at_ms),
    submittedBy: row.submitted_by === null ? null : Number(row.submitted_by),
    submittedAtMs: row.submitted_at_ms === null ? null : Number(row.submitted_at_ms),
    approvedBy: row.approved_by === null ? null : Number(row.approved_by),
    approvedAtMs: row.approved_at_ms === null ? null : Number(row.approved_at_ms),
    appliedBy: row.applied_by === null ? null : Number(row.applied_by),
    appliedAtMs: row.applied_at_ms === null ? null : Number(row.applied_at_ms),
    cancelledBy: row.cancelled_by === null ? null : Number(row.cancelled_by),
    cancelledAtMs: row.cancelled_at_ms === null ? null : Number(row.cancelled_at_ms),
    cancelReason: row.cancel_reason === null ? null : String(row.cancel_reason),
    items: items.map((item) => ({
      productId: Number(item.product_id),
      sku: String(item.sku),
      name: String(item.name),
      snapshotOnHand: Number(item.snapshot_on_hand),
      snapshotWatermarkId: Number(item.snapshot_watermark_id),
      countedOnHand: item.counted_on_hand === null ? null : Number(item.counted_on_hand),
      varianceDelta: item.variance_delta === null ? null : Number(item.variance_delta),
      reason: item.reason === null ? null : String(item.reason),
      countedBy: item.counted_by === null ? null : Number(item.counted_by),
      countedAtMs: item.counted_at_ms === null ? null : Number(item.counted_at_ms),
      movementId: item.movement_id === null ? null : Number(item.movement_id),
    })),
    duplicate,
  };
}

/**
 * Service kandidat domain V2-WP-025: batch/lot/expiry, pemantauan kedaluwarsa,
 * dan sesi stock opname dengan cek watermark (NEG-01) serta audit lengkap (NEG-02).
 */
export function createInventoryCandidateService(
  db: DatabaseSync,
  options: { now?: () => number } = {},
): InventoryCandidateService {
  const now = options.now ?? Date.now;
  ensureInventoryCandidateTables(db);

  return {
    recordBatch(actor, input) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Pencatatan batch/kedaluwarsa hanya untuk ADMIN.");
      const batchKey = text(input?.batchKey, "batchKey", 128);
      const productId = integer(input?.productId, "productId", 1);
      if (typeof input?.hasBatch !== "boolean") {
        throw new ValidationError("hasBatch wajib boolean.", "hasBatch");
      }
      const hasBatch = input.hasBatch;
      const lotCode = hasBatch ? text(input?.lotCode, "lotCode", 64) : null;
      if (!hasBatch && input?.lotCode !== undefined && input?.lotCode !== null && input?.lotCode !== "") {
        throw new ValidationError("Barang tanpa batch tidak boleh mengisi lotCode.", "lotCode");
      }
      const expiryDate = optionalIsoDate(input?.expiryDate, "expiryDate");
      const quantity = integer(input?.quantity, "quantity", 0);
      const receiptId =
        input?.receiptId === undefined || input?.receiptId === null
          ? null
          : integer(input.receiptId, "receiptId", 1);
      const note = optionalText(input?.note, "note", 200);
      const hash = createHash("sha256")
        .update(
          JSON.stringify([
            "inventory-batch-v1",
            actor.userId,
            productId,
            hasBatch,
            lotCode,
            expiryDate,
            quantity,
            receiptId,
            note,
          ]),
        )
        .digest();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Pencatatan batch/kedaluwarsa hanya untuk ADMIN.");
        const stored = db
          .prepare(
            `SELECT id, request_hash, product_id, has_batch, lot_code, expiry_date,
                    quantity, receipt_id, allocation_policy, note, actor_id, created_at_ms
             FROM product_batches
             WHERE batch_key = ?`,
          )
          .get(batchKey) as
          | {
              id: number;
              request_hash: Uint8Array;
              product_id: number;
              has_batch: number;
              lot_code: string | null;
              expiry_date: string | null;
              quantity: number;
              receipt_id: number | null;
              allocation_policy: BatchAllocationPolicy;
              note: string | null;
              actor_id: number;
              created_at_ms: number;
            }
          | undefined;
        if (stored) {
          if (!hash.equals(stored.request_hash)) {
            throw new InventoryError(
              "IDEMPOTENCY_CONFLICT",
              409,
              "batchKey sudah dipakai untuk data batch berbeda.",
            );
          }
          db.exec("COMMIT");
          return {
            id: Number(stored.id),
            batchKey,
            productId: Number(stored.product_id),
            hasBatch: Number(stored.has_batch) === 1,
            lotCode: stored.lot_code === null ? null : String(stored.lot_code),
            expiryDate: stored.expiry_date === null ? null : String(stored.expiry_date),
            quantity: Number(stored.quantity),
            receiptId: stored.receipt_id === null ? null : Number(stored.receipt_id),
            allocationPolicy: stored.allocation_policy,
            note: stored.note === null ? null : String(stored.note),
            actorId: Number(stored.actor_id),
            createdAtMs: Number(stored.created_at_ms),
            duplicate: true,
          };
        }

        const product = db.prepare("SELECT id FROM products WHERE id = ?").get(productId);
        if (!product) throw new NotFoundError("Produk tidak ditemukan.");
        if (receiptId !== null) {
          const receipt = db.prepare("SELECT id FROM goods_receipts WHERE id = ?").get(receiptId);
          if (!receipt) throw new NotFoundError("Penerimaan tidak ditemukan.");
        }

        const createdAtMs = integer(now(), "createdAtMs");
        const inserted = db
          .prepare(
            `INSERT INTO product_batches
             (batch_key, request_hash, product_id, has_batch, lot_code, expiry_date,
              quantity, receipt_id, allocation_policy, note, actor_id, created_at_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNDECIDED_PENDING_BIZ11', ?, ?, ?)`,
          )
          .run(
            batchKey,
            hash,
            productId,
            hasBatch ? 1 : 0,
            lotCode,
            expiryDate,
            quantity,
            receiptId,
            note,
            actor.userId,
            createdAtMs,
          );
        const batchId = Number(inserted.lastInsertRowid);
        writeInventoryAudit(db, {
          actorId: actor.userId,
          action: "STOCK_BATCH_RECORDED",
          entityType: "product_batches",
          entityId: batchId,
          details: {
            productId,
            hasBatch,
            lotCode,
            expiryDate,
            quantity,
            receiptId,
            allocationPolicy: "UNDECIDED_PENDING_BIZ11",
          },
          nowMs: createdAtMs,
        });
        db.exec("COMMIT");
        return {
          id: batchId,
          batchKey,
          productId,
          hasBatch,
          lotCode,
          expiryDate,
          quantity,
          receiptId,
          allocationPolicy: "UNDECIDED_PENDING_BIZ11",
          note,
          actorId: actor.userId,
          createdAtMs,
          duplicate: false,
        };
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    listBatches(actor, options = {}) {
      assertBiz11OperationalGate();
      assertActiveRole(
        db,
        actor,
        ["ADMIN", "STOCK_CREW"],
        "Daftar batch hanya untuk ADMIN atau STOCK_CREW.",
      );
      const productId =
        options.productId === undefined || options.productId === null
          ? null
          : integer(options.productId, "productId", 1);
      const rows = (
        productId === null
          ? db
              .prepare(
                `SELECT id, batch_key, product_id, has_batch, lot_code, expiry_date,
                        quantity, receipt_id, allocation_policy, note, actor_id, created_at_ms
                 FROM product_batches
                 ORDER BY product_id, COALESCE(expiry_date, '9999-12-31'), id`,
              )
              .all()
          : db
              .prepare(
                `SELECT id, batch_key, product_id, has_batch, lot_code, expiry_date,
                        quantity, receipt_id, allocation_policy, note, actor_id, created_at_ms
                 FROM product_batches
                 WHERE product_id = ?
                 ORDER BY COALESCE(expiry_date, '9999-12-31'), id`,
              )
              .all(productId)
      ) as Array<{
        id: number;
        batch_key: string;
        product_id: number;
        has_batch: number;
        lot_code: string | null;
        expiry_date: string | null;
        quantity: number;
        receipt_id: number | null;
        allocation_policy: BatchAllocationPolicy;
        note: string | null;
        actor_id: number;
        created_at_ms: number;
      }>;
      return rows.map((row) => ({
        id: Number(row.id),
        batchKey: String(row.batch_key),
        productId: Number(row.product_id),
        hasBatch: Number(row.has_batch) === 1,
        lotCode: row.lot_code === null ? null : String(row.lot_code),
        expiryDate: row.expiry_date === null ? null : String(row.expiry_date),
        quantity: Number(row.quantity),
        receiptId: row.receipt_id === null ? null : Number(row.receipt_id),
        allocationPolicy: row.allocation_policy,
        note: row.note === null ? null : String(row.note),
        actorId: Number(row.actor_id),
        createdAtMs: Number(row.created_at_ms),
        duplicate: false,
      }));
    },

    listExpiringBatches(actor, query) {
      assertBiz11OperationalGate();
      assertActiveRole(
        db,
        actor,
        ["ADMIN", "STOCK_CREW"],
        "Pemantauan kedaluwarsa hanya untuk ADMIN atau STOCK_CREW.",
      );
      const asOfDate = isoDate(query?.asOfDate, "asOfDate");
      const withinDays =
        query?.withinDays === undefined || query?.withinDays === null
          ? 30
          : integer(query.withinDays, "withinDays", 0);
      const productId =
        query?.productId === undefined || query?.productId === null
          ? null
          : integer(query.productId, "productId", 1);
      const includeExpired =
        query?.includeExpired === undefined ? true : Boolean(query.includeExpired);

      const rows = (
        productId === null
          ? db
              .prepare(
                `SELECT b.id, b.product_id, p.sku, p.name, b.has_batch, b.lot_code,
                        b.expiry_date, b.quantity, b.allocation_policy
                 FROM product_batches b
                 JOIN products p ON p.id = b.product_id
                 WHERE b.expiry_date IS NOT NULL
                 ORDER BY b.expiry_date, p.sku COLLATE NOCASE, b.id`,
              )
              .all()
          : db
              .prepare(
                `SELECT b.id, b.product_id, p.sku, p.name, b.has_batch, b.lot_code,
                        b.expiry_date, b.quantity, b.allocation_policy
                 FROM product_batches b
                 JOIN products p ON p.id = b.product_id
                 WHERE b.expiry_date IS NOT NULL AND b.product_id = ?
                 ORDER BY b.expiry_date, b.id`,
              )
              .all(productId)
      ) as Array<{
        id: number;
        product_id: number;
        sku: string;
        name: string;
        has_batch: number;
        lot_code: string | null;
        expiry_date: string | null;
        quantity: number;
        allocation_policy: BatchAllocationPolicy;
      }>;

      const results: ExpiringBatchDto[] = [];
      for (const row of rows) {
        if (row.expiry_date === null) continue;
        const daysUntilExpiry = diffDaysUtc(asOfDate, row.expiry_date);
        let status: ExpiryStatus;
        if (daysUntilExpiry < 0) {
          if (!includeExpired) continue;
          status = "EXPIRED";
        } else if (daysUntilExpiry <= withinDays) {
          status = "EXPIRING_SOON";
        } else {
          continue;
        }
        results.push({
          batchId: Number(row.id),
          productId: Number(row.product_id),
          sku: String(row.sku),
          name: String(row.name),
          hasBatch: Number(row.has_batch) === 1,
          lotCode: row.lot_code === null ? null : String(row.lot_code),
          expiryDate: row.expiry_date,
          quantity: Number(row.quantity),
          daysUntilExpiry,
          status,
          allocationPolicy: row.allocation_policy,
        });
      }
      return results;
    },

    openOpnameSession(actor, input) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Pembukaan sesi stock opname hanya untuk ADMIN.");
      const sessionKey = text(input?.sessionKey, "sessionKey", 128);
      if (!Array.isArray(input?.productIds) || input.productIds.length === 0) {
        throw new ValidationError("productIds wajib array minimal 1 produk.", "productIds");
      }
      const uniqueIds: number[] = [];
      for (const rawId of input.productIds) {
        const id = integer(rawId, "productIds", 1);
        if (!uniqueIds.includes(id)) uniqueIds.push(id);
      }
      uniqueIds.sort((a, b) => a - b);
      const note = optionalText(input?.note, "note", 200);
      const explicitSessionNo = optionalText(input?.sessionNo, "sessionNo", 64);
      const hash = createHash("sha256")
        .update(JSON.stringify(["opname-open-v1", actor.userId, uniqueIds, note, explicitSessionNo]))
        .digest();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Pembukaan sesi stock opname hanya untuk ADMIN.");
        const stored = db
          .prepare("SELECT id, request_hash FROM stock_opname_sessions WHERE session_key = ?")
          .get(sessionKey) as { id: number; request_hash: Uint8Array } | undefined;
        if (stored) {
          if (!hash.equals(stored.request_hash)) {
            throw new InventoryError(
              "IDEMPOTENCY_CONFLICT",
              409,
              "sessionKey sudah dipakai untuk sesi opname berbeda.",
            );
          }
          const dto = loadOpnameSession(db, Number(stored.id), true);
          db.exec("COMMIT");
          return dto;
        }

        const createdAtMs = integer(now(), "createdAtMs");
        const sessionNo =
          explicitSessionNo ??
          `OPN-${createdAtMs}-${createHash("sha256").update(sessionKey).digest("hex").slice(0, 6).toUpperCase()}`;
        const inserted = db
          .prepare(
            `INSERT INTO stock_opname_sessions
             (session_key, request_hash, session_no, status, note, created_by, created_at_ms)
             VALUES (?, ?, ?, 'DRAFT', ?, ?, ?)`,
          )
          .run(sessionKey, hash, sessionNo, note, actor.userId, createdAtMs);
        const sessionId = Number(inserted.lastInsertRowid);

        const snapshots: Array<{ productId: number; snapshotOnHand: number; watermarkId: number }> = [];
        const insertItem = db.prepare(
          `INSERT INTO stock_opname_items
           (session_id, product_id, snapshot_on_hand, snapshot_watermark_id)
           VALUES (?, ?, ?, ?)`,
        );
        for (const productId of uniqueIds) {
          const balance = getStockBalance(db, productId);
          if (!balance) throw new NotFoundError(`Produk ${productId} tidak ditemukan.`);
          if (!Number.isSafeInteger(balance.onHand) || balance.onHand < 0) {
            throw new ConflictError(`Saldo produk ${productId} tidak valid untuk opname.`);
          }
          const watermarkId = getLatestMovementId(db, productId);
          insertItem.run(sessionId, productId, balance.onHand, watermarkId);
          snapshots.push({ productId, snapshotOnHand: balance.onHand, watermarkId });
        }

        writeInventoryAudit(db, {
          actorId: actor.userId,
          action: "STOCK_OPNAME_SESSION_OPENED",
          entityType: "stock_opname_sessions",
          entityId: sessionId,
          details: {
            sessionNo,
            itemCount: snapshots.length,
            productIds: uniqueIds,
            note,
          },
          nowMs: createdAtMs,
        });
        const dto = loadOpnameSession(db, sessionId, false);
        db.exec("COMMIT");
        return dto;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    recordOpnameCount(actor, input) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Input hitung stock opname hanya untuk ADMIN.");
      const sessionId = integer(input?.sessionId, "sessionId", 1);
      const productId = integer(input?.productId, "productId", 1);
      const countedOnHand = integer(input?.countedOnHand, "countedOnHand", 0);
      const reason = optionalText(input?.reason, "reason", 200);

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Input hitung stock opname hanya untuk ADMIN.");
        const session = db
          .prepare("SELECT status FROM stock_opname_sessions WHERE id = ?")
          .get(sessionId) as { status: OpnameSessionStatus } | undefined;
        if (!session) throw new NotFoundError("Sesi stock opname tidak ditemukan.");
        if (session.status !== "DRAFT") {
          throw new ConflictError("Hitung fisik hanya boleh diubah pada sesi berstatus DRAFT.");
        }
        const item = db
          .prepare(
            "SELECT snapshot_on_hand FROM stock_opname_items WHERE session_id = ? AND product_id = ?",
          )
          .get(sessionId, productId) as { snapshot_on_hand: number } | undefined;
        if (!item) {
          throw new NotFoundError("Produk tidak terdaftar pada sesi stock opname ini.");
        }
        const varianceDelta = countedOnHand - Number(item.snapshot_on_hand);
        const nowMs = integer(now(), "countedAtMs");
        db.prepare(
          `UPDATE stock_opname_items
           SET counted_on_hand = ?, variance_delta = ?, reason = ?, counted_by = ?, counted_at_ms = ?
           WHERE session_id = ? AND product_id = ?`,
        ).run(countedOnHand, varianceDelta, reason, actor.userId, nowMs, sessionId, productId);
        writeInventoryAudit(db, {
          actorId: actor.userId,
          action: "STOCK_OPNAME_COUNT_RECORDED",
          entityType: "stock_opname_sessions",
          entityId: sessionId,
          details: {
            productId,
            snapshotOnHand: Number(item.snapshot_on_hand),
            countedOnHand,
            varianceDelta,
            reason,
          },
          nowMs,
        });
        const dto = loadOpnameSession(db, sessionId, false);
        db.exec("COMMIT");
        return dto;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    submitOpnameSession(actor, rawSessionId) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Submit sesi stock opname hanya untuk ADMIN.");
      const sessionId = integer(rawSessionId, "sessionId", 1);

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Submit sesi stock opname hanya untuk ADMIN.");
        const session = db
          .prepare("SELECT status FROM stock_opname_sessions WHERE id = ?")
          .get(sessionId) as { status: OpnameSessionStatus } | undefined;
        if (!session) throw new NotFoundError("Sesi stock opname tidak ditemukan.");
        if (session.status !== "DRAFT") {
          throw new ConflictError("Hanya sesi DRAFT yang dapat disubmit.");
        }
        const items = db
          .prepare(
            "SELECT product_id, counted_on_hand, variance_delta, reason FROM stock_opname_items WHERE session_id = ?",
          )
          .all(sessionId) as Array<{
          product_id: number;
          counted_on_hand: number | null;
          variance_delta: number | null;
          reason: string | null;
        }>;
        for (const item of items) {
          if (item.counted_on_hand === null) {
            throw new ValidationError(
              `Produk ${item.product_id} belum dihitung fisiknya.`,
              "countedOnHand",
            );
          }
          if (
            Number(item.variance_delta ?? 0) !== 0 &&
            (item.reason === null || item.reason.trim().length === 0)
          ) {
            throw new ValidationError(
              `Alasan wajib diisi untuk produk ${item.product_id} yang memiliki selisih.`,
              "reason",
            );
          }
        }
        const nowMs = integer(now(), "submittedAtMs");
        db.prepare(
          "UPDATE stock_opname_sessions SET status = 'SUBMITTED', submitted_by = ?, submitted_at_ms = ? WHERE id = ?",
        ).run(actor.userId, nowMs, sessionId);
        writeInventoryAudit(db, {
          actorId: actor.userId,
          action: "STOCK_OPNAME_SUBMITTED",
          entityType: "stock_opname_sessions",
          entityId: sessionId,
          details: { itemCount: items.length },
          nowMs,
        });
        const dto = loadOpnameSession(db, sessionId, false);
        db.exec("COMMIT");
        return dto;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    approveOpnameSession(actor, rawSessionId) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Persetujuan sesi stock opname hanya untuk ADMIN.");
      const sessionId = integer(rawSessionId, "sessionId", 1);

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Persetujuan sesi stock opname hanya untuk ADMIN.");
        const session = db
          .prepare("SELECT status FROM stock_opname_sessions WHERE id = ?")
          .get(sessionId) as { status: OpnameSessionStatus } | undefined;
        if (!session) throw new NotFoundError("Sesi stock opname tidak ditemukan.");
        if (session.status !== "SUBMITTED") {
          throw new ConflictError("Hanya sesi SUBMITTED yang dapat disetujui.");
        }
        const items = db
          .prepare(
            "SELECT product_id, snapshot_on_hand, snapshot_watermark_id FROM stock_opname_items WHERE session_id = ?",
          )
          .all(sessionId) as Array<{
          product_id: number;
          snapshot_on_hand: number;
          snapshot_watermark_id: number;
        }>;
        for (const item of items) {
          const latestId = getLatestMovementId(db, item.product_id);
          const balance = getStockBalance(db, item.product_id);
          if (
            latestId !== Number(item.snapshot_watermark_id) ||
            !balance ||
            balance.onHand !== Number(item.snapshot_on_hand)
          ) {
            throw new ConflictError(
              `Watermark ledger produk ${item.product_id} berubah selama penghitungan; opname ditolak untuk review ulang.`,
              "snapshotWatermarkId",
            );
          }
        }
        const nowMs = integer(now(), "approvedAtMs");
        db.prepare(
          "UPDATE stock_opname_sessions SET status = 'APPROVED', approved_by = ?, approved_at_ms = ? WHERE id = ?",
        ).run(actor.userId, nowMs, sessionId);
        writeInventoryAudit(db, {
          actorId: actor.userId,
          action: "STOCK_OPNAME_APPROVED",
          entityType: "stock_opname_sessions",
          entityId: sessionId,
          details: { itemCount: items.length },
          nowMs,
        });
        const dto = loadOpnameSession(db, sessionId, false);
        db.exec("COMMIT");
        return dto;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    applyOpnameSession(actor, input) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Penerapan koreksi stock opname hanya untuk ADMIN.");
      const sessionId = integer(input?.sessionId, "sessionId", 1);
      const applyKey = text(input?.applyKey, "applyKey", 128);
      const applyHash = createHash("sha256")
        .update(JSON.stringify(["opname-apply-v1", actor.userId, sessionId]))
        .digest();

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Penerapan koreksi stock opname hanya untuk ADMIN.");
        const session = db
          .prepare(
            "SELECT session_no, status, apply_key, apply_request_hash FROM stock_opname_sessions WHERE id = ?",
          )
          .get(sessionId) as
          | {
              session_no: string;
              status: OpnameSessionStatus;
              apply_key: string | null;
              apply_request_hash: Uint8Array | null;
            }
          | undefined;
        if (!session) throw new NotFoundError("Sesi stock opname tidak ditemukan.");

        if (session.status === "APPLIED") {
          if (
            session.apply_key === applyKey &&
            session.apply_request_hash &&
            applyHash.equals(session.apply_request_hash)
          ) {
            const dto = loadOpnameSession(db, sessionId, true);
            db.exec("COMMIT");
            return {
              session: dto,
              applyKey,
              appliedMovements: dto.items
                .filter((i) => i.movementId !== null)
                .map((i) => ({
                  productId: i.productId,
                  movementId: i.movementId!,
                  previousOnHand: i.snapshotOnHand,
                  onHand: i.countedOnHand!,
                  delta: i.varianceDelta!,
                  reason: i.reason!,
                  snapshotWatermarkId: i.snapshotWatermarkId,
                })),
              duplicate: true,
            };
          }
          throw new InventoryError(
            "IDEMPOTENCY_CONFLICT",
            409,
            "Sesi stock opname sudah diterapkan dengan kunci berbeda.",
          );
        }

        const existingKeySession = db
          .prepare("SELECT id FROM stock_opname_sessions WHERE apply_key = ?")
          .get(applyKey) as { id: number } | undefined;
        if (existingKeySession && Number(existingKeySession.id) !== sessionId) {
          throw new InventoryError(
            "IDEMPOTENCY_CONFLICT",
            409,
            "applyKey sudah dipakai untuk sesi stock opname lain.",
          );
        }

        if (session.status !== "APPROVED") {
          throw new ConflictError("Hanya sesi APPROVED yang dapat diterapkan ke ledger.");
        }

        const items = db
          .prepare(
            `SELECT id, product_id, snapshot_on_hand, snapshot_watermark_id,
                    counted_on_hand, variance_delta, reason
             FROM stock_opname_items
             WHERE session_id = ?
             ORDER BY product_id`,
          )
          .all(sessionId) as Array<{
          id: number;
          product_id: number;
          snapshot_on_hand: number;
          snapshot_watermark_id: number;
          counted_on_hand: number | null;
          variance_delta: number | null;
          reason: string | null;
        }>;

        // NEG-01: Validasi watermark ledger & saldo untuk SELURUH item sebelum mutasi apa pun.
        for (const item of items) {
          const latestId = getLatestMovementId(db, item.product_id);
          const balance = getStockBalance(db, item.product_id);
          if (
            latestId !== Number(item.snapshot_watermark_id) ||
            !balance ||
            balance.onHand !== Number(item.snapshot_on_hand)
          ) {
            throw new ConflictError(
              `Watermark ledger produk ${item.product_id} berubah selama penghitungan; opname tidak boleh menimpa mutasi berjalan.`,
              "snapshotWatermarkId",
            );
          }
          const delta = Number(item.variance_delta ?? 0);
          if (delta !== 0) {
            if (item.counted_on_hand === null) {
              throw new ValidationError(
                `Produk ${item.product_id} belum dihitung fisiknya.`,
                "countedOnHand",
              );
            }
            if (item.reason === null || item.reason.trim().length === 0) {
              throw new ValidationError(
                `Alasan koreksi wajib diisi untuk produk ${item.product_id}.`,
                "reason",
              );
            }
          }
        }

        const nowMs = integer(now(), "appliedAtMs");
        const appliedMovements: ApplyOpnameResultDto["appliedMovements"] = [];

        for (const item of items) {
          const delta = Number(item.variance_delta ?? 0);
          if (delta === 0) continue;
          const previousOnHand = Number(item.snapshot_on_hand);
          const targetOnHand = Number(item.counted_on_hand);
          const reason = item.reason!.trim();
          const adjKey = `opname:${sessionId}:${item.product_id}`;
          const adjHash = createHash("sha256")
            .update(
              JSON.stringify([
                "inventory-opname-adjustment-v1",
                actor.userId,
                sessionId,
                item.product_id,
                previousOnHand,
                targetOnHand,
                reason,
              ]),
            )
            .digest();

          const movement = db
            .prepare(
              `INSERT INTO inventory_movements
               (product_id, kind, delta, adjustment_reason, actor_id, created_at_ms)
               VALUES (?, 'ADJUSTMENT', ?, ?, ?, ?)`,
            )
            .run(item.product_id, delta, reason, actor.userId, nowMs);
          const movementId = Number(movement.lastInsertRowid);

          db.prepare(
            `INSERT INTO inventory_adjustments
             (adjustment_key, request_hash, movement_id, previous_on_hand, on_hand)
             VALUES (?, ?, ?, ?, ?)`,
          ).run(adjKey, adjHash, movementId, previousOnHand, targetOnHand);

          db.prepare("UPDATE stock_opname_items SET movement_id = ? WHERE id = ?").run(
            movementId,
            item.id,
          );

          // NEG-02: Catat pelaku, waktu, before/after, dan alasan pada audit_log.
          writeInventoryAudit(db, {
            actorId: actor.userId,
            action: "STOCK_OPNAME_APPLIED",
            entityType: "stock_opname_sessions",
            entityId: sessionId,
            details: {
              sessionNo: session.session_no,
              applyKey,
              movementId,
              productId: Number(item.product_id),
              previousOnHand,
              onHand: targetOnHand,
              delta,
              reason,
              snapshotWatermarkId: Number(item.snapshot_watermark_id),
            },
            nowMs,
          });

          appliedMovements.push({
            productId: Number(item.product_id),
            movementId,
            previousOnHand,
            onHand: targetOnHand,
            delta,
            reason,
            snapshotWatermarkId: Number(item.snapshot_watermark_id),
          });
        }

        db.prepare(
          `UPDATE stock_opname_sessions
           SET status = 'APPLIED', apply_key = ?, apply_request_hash = ?,
               applied_by = ?, applied_at_ms = ?
           WHERE id = ?`,
        ).run(applyKey, applyHash, actor.userId, nowMs, sessionId);

        const dto = loadOpnameSession(db, sessionId, false);
        db.exec("COMMIT");
        return { session: dto, applyKey, appliedMovements, duplicate: false };
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    cancelOpnameSession(actor, input) {
      assertBiz11OperationalGate();
      assertActiveRole(db, actor, ["ADMIN"], "Pembatalan sesi stock opname hanya untuk ADMIN.");
      const sessionId = integer(input?.sessionId, "sessionId", 1);
      const reason = text(input?.reason, "reason", 200);

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(db, actor, ["ADMIN"], "Pembatalan sesi stock opname hanya untuk ADMIN.");
        const session = db
          .prepare("SELECT status FROM stock_opname_sessions WHERE id = ?")
          .get(sessionId) as { status: OpnameSessionStatus } | undefined;
        if (!session) throw new NotFoundError("Sesi stock opname tidak ditemukan.");
        if (session.status === "APPLIED" || session.status === "CANCELLED") {
          throw new ConflictError("Sesi yang sudah APPLIED atau CANCELLED tidak dapat dibatalkan.");
        }
        const nowMs = integer(now(), "cancelledAtMs");
        db.prepare(
          `UPDATE stock_opname_sessions
           SET status = 'CANCELLED', cancelled_by = ?, cancelled_at_ms = ?, cancel_reason = ?
           WHERE id = ?`,
        ).run(actor.userId, nowMs, reason, sessionId);
        writeInventoryAudit(db, {
          actorId: actor.userId,
          action: "STOCK_OPNAME_CANCELLED",
          entityType: "stock_opname_sessions",
          entityId: sessionId,
          details: { reason, previousStatus: session.status },
          nowMs,
        });
        const dto = loadOpnameSession(db, sessionId, false);
        db.exec("COMMIT");
        return dto;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    getOpnameSession(actor, rawSessionId) {
      assertBiz11OperationalGate();
      assertActiveRole(
        db,
        actor,
        ["ADMIN", "STOCK_CREW"],
        "Lihat sesi stock opname hanya untuk ADMIN atau STOCK_CREW.",
      );
      const sessionId = integer(rawSessionId, "sessionId", 1);
      return loadOpnameSession(db, sessionId, false);
    },
  };
}
