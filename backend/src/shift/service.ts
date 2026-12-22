import type { DatabaseSync } from "node:sqlite";
import { AuthRequiredError, ForbiddenError, ValidationError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { verifySupplierPayableReference } from "../receiving/service.ts";
import { writeShiftAudit } from "./audit.ts";
import { computeShiftCloseHash } from "./closeHash.ts";
import {
  CloseIdempotencyConflictError,
  ShiftAlreadyOpenError,
  ShiftClosedError,
  ShiftNotFoundError,
} from "./errors.ts";

/**
 * Pembukaan shift eksplisit (TASK-014).
 *
 * Baseline konservatif sebelum keputusan DEC-019: hanya CASHIER yang membuka
 * shift, pemilik diambil dari sesi, dan satu shift aktif per PC. ADMIN ditolak
 * 403 (AUTHORIZATION.md §3 dan SECURITY.md §4: ADMIN bukan otomatis kasir).
 * API_CONTRACT.md §3 sudah diselaraskan: ADMIN belum diizinkan selama
 * DEC-019 masih PENDING.
 */
export type ShiftDto = {
  id: number;
  cashierId: number;
  openedAtMs: number;
  openingCashRp: number | null;
};

export type ShiftClosingTotals = {
  cashRp: number;
  qrisManualRp: number;
  totalSalesRp: number;
  saleCount: number;
};

export type ShiftClosingDto = {
  shiftId: number;
  closeKey: string;
  requestHash: string;
  closedAtMs: number;
  closedBy: number;
  openingCashRp: number | null;
  /** DEMO: modal (atau 0 bila tidak tercatat) + total CASH. QRIS tidak masuk laci. */
  expectedCashRp: number;
  declaredCashRp: number | null;
  varianceRp: number | null;
  varianceNote: string | null;
  totals: ShiftClosingTotals;
};

export type ShiftClosePreviewDto = {
  shiftId: number;
  openingCashRp: number | null;
  cashTotalRp: number;
  qrisTotalRp: number;
  expectedCashRp: number;
  saleCount: number;
};

export type CloseShiftInput = {
  closeKey?: unknown;
  declaredCashRp?: unknown;
  varianceNote?: unknown;
};

/** Kandidat V2-WP-037 (V2-TASK-143): struk tutup shift virtual dari snapshot closing tersimpan. */
export type ShiftClosingReceiptDto = {
  shiftId: number;
  closeKey: string;
  closedBy: number;
  closedAtMs: number;
  openingCashRp: number | null;
  cashSalesRp: number;
  qrisManualRp: number;
  cashInRp: number;
  cashOutOperationalRp: number;
  supplierPaymentOutRp: number;
  totalSalesRp: number;
  saleCount: number;
  expectedCashRp: number;
  declaredCashRp: number | null;
  varianceRp: number | null;
  varianceNote: string | null;
  formulaStatus: "CANDIDATE_PENDING_BIZ17_VAL05";
  demo: true;
  text: string;
};

export function formatClosingReceiptText(
  snapshot: Omit<ShiftClosingReceiptDto, "text" | "demo">,
): string {
  const rp = (value: number | null) => (value === null ? "tidak dicatat" : `Rp${value}`);
  const rule = "----------------------------------------";
  const lines = [
    "=== STRUK TUTUP SHIFT (KANDIDAT) ===",
    "RUMUS KANDIDAT — BIZ-17/VAL-05 PENDING",
    `Shift         : #${snapshot.shiftId}`,
    `Kunci Tutup   : ${snapshot.closeKey}`,
    `Kasir Tutup   : #${snapshot.closedBy}`,
    `Waktu Tutup   : ${new Date(snapshot.closedAtMs).toISOString()}`,
    rule,
    `Modal Awal    : ${rp(snapshot.openingCashRp)}`,
    `Penj. CASH    : ${rp(snapshot.cashSalesRp)}`,
    `Penj. QRIS    : ${rp(snapshot.qrisManualRp)} (nonkas)`,
    `Total Penj.   : ${rp(snapshot.totalSalesRp)} (${snapshot.saleCount} transaksi)`,
    rule,
    `Kas Masuk Ops : ${rp(snapshot.cashInRp)}`,
    `Kas Keluar Ops: ${rp(snapshot.cashOutOperationalRp)}`,
    `Bayar Supplier: ${rp(snapshot.supplierPaymentOutRp)} (bukan penj. negatif)`,
    rule,
    `Kas Harapan   : ${rp(snapshot.expectedCashRp)}`,
    `Kas Dihitung  : ${rp(snapshot.declaredCashRp)}`,
    `Selisih       : ${rp(snapshot.varianceRp)}`,
    ...(snapshot.varianceNote ? [`Catatan       : ${snapshot.varianceNote}`] : []),
    rule,
    "* Pratinjau virtual kandidat, bukan SOP final.",
  ];
  return `${lines.join("\n")}\n`;
}

export type CashDirection = "CASH_IN" | "CASH_OUT";
export type CashCategory = "OPERATIONAL" | "SUPPLIER_PAYMENT";
export type CashApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "EXECUTED";

export type CashExpenseApprovalDto = {
  id: number;
  requestKey: string;
  shiftId: number;
  direction: CashDirection;
  category: CashCategory;
  amountRp: number;
  reason: string;
  referenceCode: string;
  supplierId: number | null;
  receiptId: number | null;
  invoiceId: number | null;
  status: CashApprovalStatus;
  requestedBy: number;
  requestedAtMs: number;
  decidedBy: number | null;
  decidedAtMs: number | null;
  decisionNote: string | null;
  duplicate: boolean;
};

export type CashMovementDto = {
  id: number;
  attemptKey: string;
  shiftId: number;
  direction: CashDirection;
  category: CashCategory;
  amountRp: number;
  reason: string;
  referenceCode: string;
  approvalId: number | null;
  supplierId: number | null;
  receiptId: number | null;
  invoiceId: number | null;
  recordedBy: number;
  approvedBy: number | null;
  recordedAtMs: number;
  duplicate: boolean;
};

export type CashLedgerSummaryDto = {
  shiftId: number;
  openingCashRp: number | null;
  /** Penjualan tunai (CASH) saja; terpisah dari QRIS_MANUAL. */
  cashSalesRp: number;
  /** Penjualan nonkas (QRIS_MANUAL); tidak masuk laci kas fisik. */
  qrisManualRp: number;
  cashInRp: number;
  cashOutOperationalRp: number;
  supplierPaymentOutRp: number;
  /** modal + cashSales + cashIn - cashOutOperational - supplierPaymentOut */
  netExpectedCashRp: number;
  movements: Omit<CashMovementDto, "duplicate">[];
};

export type RequestCashApprovalInput = {
  requestKey?: unknown;
  shiftId?: unknown;
  direction?: unknown;
  category?: unknown;
  amountRp?: unknown;
  reason?: unknown;
  referenceCode?: unknown;
  supplierId?: unknown;
  receiptId?: unknown;
  invoiceId?: unknown;
};

export type ApproveCashExpenseInput = {
  decision?: unknown;
  note?: unknown;
};

export type RecordCashMovementInput = {
  attemptKey?: unknown;
  shiftId?: unknown;
  direction?: unknown;
  category?: unknown;
  amountRp?: unknown;
  reason?: unknown;
  referenceCode?: unknown;
  approvalId?: unknown;
  supplierId?: unknown;
  receiptId?: unknown;
  invoiceId?: unknown;
};

export type ShiftService = {
  openShift(actor: SessionUser, input: { openingCashRp?: unknown }): ShiftDto;
  getCurrentShift(actor: SessionUser): ShiftDto | null;
  closeShift(actor: SessionUser, shiftId: unknown, input: CloseShiftInput): ShiftClosingDto;
  getClosePreview(actor: SessionUser, shiftId: unknown): ShiftClosePreviewDto;
  getClosing(actor: SessionUser, shiftId: unknown): ShiftClosingDto;
  /** Kandidat V2-WP-037 (V2-TASK-143): struk tutup shift read-only dari snapshot closing tersimpan. */
  getClosingReceipt(actor: SessionUser, shiftId: unknown): ShiftClosingReceiptDto;
  /** Kandidat V2-WP-035 (V2-TASK-131): ajukan persetujuan kas masuk/keluar; tidak mencatat uang. */
  requestCashExpenseApproval(actor: SessionUser, input: RequestCashApprovalInput): CashExpenseApprovalDto;
  /** Kandidat V2-WP-035 (V2-TASK-131): setujui/tolak pengajuan (ADMIN != pemohon); tidak mencatat uang. */
  approveCashExpense(actor: SessionUser, approvalId: unknown, input: ApproveCashExpenseInput): CashExpenseApprovalDto;
  /** Kandidat V2-WP-035 (V2-TASK-127/129/133): catat mutasi kas & alokasi faktur secara atomik dan immutable. */
  recordCashMovement(actor: SessionUser, input: RecordCashMovementInput): CashMovementDto;
  /** Kandidat V2-WP-035 (V2-TASK-127/133): ringkasan read-only kas fisik terpisah dari nonkas & pengeluaran. */
  getCashLedgerSummary(actor: SessionUser, shiftId: unknown): CashLedgerSummaryDto;
};

const MAX_OPENING_CASH_RP = 1_000_000_000;
const MAX_CLOSE_KEY_LENGTH = 80;
const MAX_DECLARED_CASH_RP = 1_000_000_000;
const MAX_VARIANCE_NOTE_LENGTH = 500;
const MAX_CASH_MOVEMENT_RP = 1_000_000_000;
const MAX_CASH_KEY_LENGTH = 80;
const MAX_CASH_TEXT_LENGTH = 240;

function assertSupplierPayoutOperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_09_APPROVED !== "1") {
    throw new ForbiddenError(
      "Pembayaran supplier dari laci kasir dinonaktifkan pada profil operasional sampai BIZ-09 disahkan tertulis.",
    );
  }
}

function normalizeRequiredText(value: unknown, field: string, maxLen: number): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${field} wajib berupa teks.`, field);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) {
    throw new ValidationError(`${field} wajib 1-${maxLen} karakter.`, field);
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError(`${field} memuat karakter kontrol.`, field);
  }
  return trimmed;
}

function normalizePositiveInt(value: unknown, field: string, max = MAX_CASH_MOVEMENT_RP): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0 || value > max) {
    throw new ValidationError(`${field} harus bilangan bulat positif 1-${max}.`, field);
  }
  return value;
}

function normalizeOptionalPositiveId(value: unknown, field: string): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new ValidationError(`${field} harus ID positif.`, field);
  }
  return value;
}

function normalizeDirection(value: unknown): CashDirection {
  if (value !== "CASH_IN" && value !== "CASH_OUT") {
    throw new ValidationError("direction harus CASH_IN atau CASH_OUT.", "direction");
  }
  return value;
}

function normalizeCategory(value: unknown): CashCategory {
  if (value !== "OPERATIONAL" && value !== "SUPPLIER_PAYMENT") {
    throw new ValidationError("category harus OPERATIONAL atau SUPPLIER_PAYMENT.", "category");
  }
  return value;
}

function normalizeVarianceNote(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new ValidationError("Catatan selisih harus berupa teks.", "varianceNote");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.length > MAX_VARIANCE_NOTE_LENGTH) {
    throw new ValidationError(
      `Catatan selisih maksimal ${MAX_VARIANCE_NOTE_LENGTH} karakter.`,
      "varianceNote",
    );
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError("Catatan selisih memuat karakter kontrol.", "varianceNote");
  }
  return trimmed;
}

function normalizeOpeningCash(value: unknown): number | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_OPENING_CASH_RP
  ) {
    throw new ValidationError(
      `openingCashRp harus bilangan bulat 0-${MAX_OPENING_CASH_RP}.`,
      "openingCashRp",
    );
  }
  return value;
}

function normalizeCloseKey(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("closeKey harus berupa teks.", "closeKey");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_CLOSE_KEY_LENGTH) {
    throw new ValidationError(
      `closeKey harus 1-${MAX_CLOSE_KEY_LENGTH} karakter.`,
      "closeKey",
    );
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError("closeKey memuat karakter kontrol.", "closeKey");
  }
  return trimmed;
}

function normalizeDeclaredCash(value: unknown): number | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_DECLARED_CASH_RP
  ) {
    throw new ValidationError(
      `declaredCashRp harus bilangan bulat 0-${MAX_DECLARED_CASH_RP} atau null.`,
      "declaredCashRp",
    );
  }
  return value;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function toDto(row: {
  id: number;
  cashier_id: number;
  opened_at_ms: number;
  opening_cash_rp: number | null;
}): ShiftDto {
  return {
    id: Number(row.id),
    cashierId: Number(row.cashier_id),
    openedAtMs: Number(row.opened_at_ms),
    openingCashRp:
      row.opening_cash_rp === null ? null : Number(row.opening_cash_rp),
  };
}

export function ensureShiftCashTables(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cash_expense_approvals (
      id INTEGER PRIMARY KEY,
      request_key TEXT NOT NULL UNIQUE CHECK (length(trim(request_key)) > 0),
      shift_id INTEGER NOT NULL REFERENCES shifts(id),
      direction TEXT NOT NULL CHECK (direction IN ('CASH_IN', 'CASH_OUT')),
      category TEXT NOT NULL CHECK (category IN ('OPERATIONAL', 'SUPPLIER_PAYMENT')),
      amount_rp INTEGER NOT NULL CHECK (amount_rp > 0),
      reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
      reference_code TEXT NOT NULL CHECK (length(trim(reference_code)) > 0),
      supplier_id INTEGER REFERENCES suppliers(id),
      receipt_id INTEGER REFERENCES goods_receipts(id),
      invoice_id INTEGER,
      status TEXT NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXECUTED')),
      requested_by INTEGER NOT NULL REFERENCES users(id),
      requested_at_ms INTEGER NOT NULL CHECK (requested_at_ms >= 0),
      decided_by INTEGER REFERENCES users(id),
      decided_at_ms INTEGER CHECK (decided_at_ms IS NULL OR decided_at_ms >= 0),
      decision_note TEXT,
      CHECK (decided_by IS NULL OR decided_by != requested_by)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS cash_movements (
      id INTEGER PRIMARY KEY,
      attempt_key TEXT NOT NULL UNIQUE CHECK (length(trim(attempt_key)) > 0),
      shift_id INTEGER NOT NULL REFERENCES shifts(id),
      direction TEXT NOT NULL CHECK (direction IN ('CASH_IN', 'CASH_OUT')),
      category TEXT NOT NULL CHECK (category IN ('OPERATIONAL', 'SUPPLIER_PAYMENT')),
      amount_rp INTEGER NOT NULL CHECK (amount_rp > 0),
      reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
      reference_code TEXT NOT NULL CHECK (length(trim(reference_code)) > 0),
      approval_id INTEGER UNIQUE REFERENCES cash_expense_approvals(id),
      supplier_id INTEGER REFERENCES suppliers(id),
      receipt_id INTEGER REFERENCES goods_receipts(id),
      invoice_id INTEGER,
      recorded_by INTEGER NOT NULL REFERENCES users(id),
      approved_by INTEGER REFERENCES users(id),
      recorded_at_ms INTEGER NOT NULL CHECK (recorded_at_ms >= 0),
      CHECK (
        category != 'SUPPLIER_PAYMENT' OR (
          direction = 'CASH_OUT'
          AND supplier_id IS NOT NULL
          AND (receipt_id IS NOT NULL OR invoice_id IS NOT NULL)
          AND approval_id IS NOT NULL
          AND approved_by IS NOT NULL
        )
      )
    ) STRICT;

    CREATE TRIGGER IF NOT EXISTS trg_cash_movements_no_update
    BEFORE UPDATE ON cash_movements
    BEGIN
      SELECT RAISE(ABORT, 'Histori kas bersifat immutable dan tidak boleh diubah.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_cash_movements_no_delete
    BEFORE DELETE ON cash_movements
    BEGIN
      SELECT RAISE(ABORT, 'Histori kas bersifat immutable dan tidak boleh dihapus.');
    END;

    CREATE TABLE IF NOT EXISTS supplier_payment_allocations (
      id INTEGER PRIMARY KEY,
      cash_movement_id INTEGER NOT NULL UNIQUE REFERENCES cash_movements(id),
      supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
      receipt_id INTEGER REFERENCES goods_receipts(id),
      invoice_id INTEGER,
      amount_rp INTEGER NOT NULL CHECK (amount_rp > 0),
      allocated_at_ms INTEGER NOT NULL CHECK (allocated_at_ms >= 0)
    ) STRICT;

    CREATE TRIGGER IF NOT EXISTS trg_supplier_payment_allocations_no_update
    BEFORE UPDATE ON supplier_payment_allocations
    BEGIN
      SELECT RAISE(ABORT, 'Alokasi pembayaran supplier bersifat immutable dan tidak boleh diubah.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_supplier_payment_allocations_no_delete
    BEFORE DELETE ON supplier_payment_allocations
    BEGIN
      SELECT RAISE(ABORT, 'Alokasi pembayaran supplier bersifat immutable dan tidak boleh dihapus.');
    END;
  `);
}

/**
 * Mencatat kas masuk shift saat pelunasan tunai piutang member (V2-WP-033).
 * Dipanggil di dalam transaksi write yang sama agar tidak pernah terjadi pelunasan
 * tunai tanpa mutasi cash_movements shift aktif (NEG-02).
 */
export function recordShiftReceivableCashIn(
  db: DatabaseSync,
  params: {
    attemptKey: string;
    shiftId: number;
    cashierId: number;
    amountRp: number;
    referenceCode: string;
    nowMs: number;
  },
): number {
  ensureShiftCashTables(db);
  const shift = db
    .prepare("SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?")
    .get(params.shiftId) as { id: number; cashier_id: number; closed_at_ms: number | null } | undefined;
  if (!shift || shift.closed_at_ms !== null || Number(shift.cashier_id) !== params.cashierId) {
    throw new ShiftClosedError("Shift tidak aktif atau bukan milik kasir yang bertugas.");
  }
  const res = db
    .prepare(
      `INSERT INTO cash_movements (
         attempt_key, shift_id, direction, category, amount_rp,
         reason, reference_code, approval_id, supplier_id, receipt_id, invoice_id,
         recorded_by, approved_by, recorded_at_ms
       ) VALUES (?, ?, 'CASH_IN', 'OPERATIONAL', ?, 'PELUNASAN_PIUTANG_MEMBER', ?, NULL, NULL, NULL, NULL, ?, NULL, ?)`,
    )
    .run(
      params.attemptKey,
      params.shiftId,
      params.amountRp,
      params.referenceCode,
      params.cashierId,
      params.nowMs,
    );
  return Number(res.lastInsertRowid);
}

export function createShiftService(db: DatabaseSync, deps: { now?: () => number } = {}): ShiftService {
  const now = deps.now ?? (() => Date.now());
  ensureShiftCashTables(db);

  function assertActiveRole(actor: SessionUser, allowedRoles: readonly string[], forbiddenMsg: string): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1 || String(row.role) !== actor.role) {
      throw new AuthRequiredError("Sesi pengguna tidak lagi valid.");
    }
    if (!allowedRoles.includes(String(row.role))) {
      throw new ForbiddenError(forbiddenMsg);
    }
  }

  function mapApprovalRow(
    row: {
      id: number;
      request_key: string;
      shift_id: number;
      direction: string;
      category: string;
      amount_rp: number;
      reason: string;
      reference_code: string;
      supplier_id: number | null;
      receipt_id: number | null;
      invoice_id: number | null;
      status: string;
      requested_by: number;
      requested_at_ms: number;
      decided_by: number | null;
      decided_at_ms: number | null;
      decision_note: string | null;
    },
    duplicate: boolean,
  ): CashExpenseApprovalDto {
    return {
      id: Number(row.id),
      requestKey: String(row.request_key),
      shiftId: Number(row.shift_id),
      direction: row.direction as CashDirection,
      category: row.category as CashCategory,
      amountRp: Number(row.amount_rp),
      reason: String(row.reason),
      referenceCode: String(row.reference_code),
      supplierId: row.supplier_id === null ? null : Number(row.supplier_id),
      receiptId: row.receipt_id === null ? null : Number(row.receipt_id),
      invoiceId: row.invoice_id === null ? null : Number(row.invoice_id),
      status: row.status as CashApprovalStatus,
      requestedBy: Number(row.requested_by),
      requestedAtMs: Number(row.requested_at_ms),
      decidedBy: row.decided_by === null ? null : Number(row.decided_by),
      decidedAtMs: row.decided_at_ms === null ? null : Number(row.decided_at_ms),
      decisionNote: row.decision_note === null ? null : String(row.decision_note),
      duplicate,
    };
  }

  function mapMovementRow(
    row: {
      id: number;
      attempt_key: string;
      shift_id: number;
      direction: string;
      category: string;
      amount_rp: number;
      reason: string;
      reference_code: string;
      approval_id: number | null;
      supplier_id: number | null;
      receipt_id: number | null;
      invoice_id: number | null;
      recorded_by: number;
      approved_by: number | null;
      recorded_at_ms: number;
    },
    duplicate: boolean,
  ): CashMovementDto {
    return {
      id: Number(row.id),
      attemptKey: String(row.attempt_key),
      shiftId: Number(row.shift_id),
      direction: row.direction as CashDirection,
      category: row.category as CashCategory,
      amountRp: Number(row.amount_rp),
      reason: String(row.reason),
      referenceCode: String(row.reference_code),
      approvalId: row.approval_id === null ? null : Number(row.approval_id),
      supplierId: row.supplier_id === null ? null : Number(row.supplier_id),
      receiptId: row.receipt_id === null ? null : Number(row.receipt_id),
      invoiceId: row.invoice_id === null ? null : Number(row.invoice_id),
      recordedBy: Number(row.recorded_by),
      approvedBy: row.approved_by === null ? null : Number(row.approved_by),
      recordedAtMs: Number(row.recorded_at_ms),
      duplicate,
    };
  }

  function assertActiveCashier(actor: SessionUser): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1) {
      throw new AuthRequiredError("Sesi CASHIER tidak lagi valid.");
    }
    if (String(row.role) !== "CASHIER") {
      throw new ForbiddenError("Hanya CASHIER yang boleh membuka shift.");
    }
  }

  function assertOwnedShift(actor: SessionUser, shiftIdInput: unknown) {
    if (actor.role !== "CASHIER") throw new ForbiddenError("Hanya CASHIER pemilik shift yang diizinkan.");
    if (typeof shiftIdInput !== "number" || !Number.isSafeInteger(shiftIdInput) || shiftIdInput <= 0) {
      throw new ValidationError("shiftId harus ID positif.", "shiftId");
    }
    assertActiveCashier(actor);
    const shift = db.prepare("SELECT id, cashier_id, opening_cash_rp, closed_at_ms FROM shifts WHERE id = ?")
      .get(shiftIdInput) as { id: number; cashier_id: number; opening_cash_rp: number | null; closed_at_ms: number | null } | undefined;
    if (!shift) throw new ShiftNotFoundError();
    if (Number(shift.cashier_id) !== actor.userId) throw new ForbiddenError("Akses ditolak: shift bukan milik kasir ini.");
    return shift;
  }

  // Digunakan baik oleh preview maupun close di dalam transaksi masing-masing.
  function calculateTotals(shiftId: number): ShiftClosingTotals {
    const paymentRows = db.prepare(
      `SELECT p.method_code AS method_code, COALESCE(SUM(p.amount_rp), 0) AS total_rp
       FROM payments p JOIN sales s ON s.id = p.sale_id
       JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
       WHERE ca.shift_id = ? GROUP BY p.method_code`,
    ).all(shiftId) as Array<{ method_code: string; total_rp: number }>;
    let cashRp = 0;
    let qrisManualRp = 0;
    for (const row of paymentRows) {
      if (row.method_code === "CASH") cashRp = Number(row.total_rp);
      else if (row.method_code === "QRIS_MANUAL") qrisManualRp = Number(row.total_rp);
    }
    const saleCount = Number((db.prepare(
      `SELECT COUNT(*) AS total FROM sales s
       JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key WHERE ca.shift_id = ?`,
    ).get(shiftId) as { total: number }).total);
    return { cashRp, qrisManualRp, totalSalesRp: cashRp + qrisManualRp, saleCount };
  }

  function calculateCashLedgerDelta(shiftId: number): number {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(CASE WHEN direction = 'CASH_IN' THEN amount_rp ELSE -amount_rp END), 0) AS delta
         FROM cash_movements WHERE shift_id = ?`,
      )
      .get(shiftId) as { delta: number };
    return Number(row.delta);
  }

  function readSnapshot<T>(read: () => T): T {
    db.exec("BEGIN");
    try {
      const result = read();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  function loadClosing(shiftId: number, closeKey: string, requestHash: string): ShiftClosingDto {
    const closing = db
      .prepare(
        `SELECT shift_id, close_key, closed_by, declared_cash_rp, variance_rp, variance_note
         FROM shift_closings WHERE close_key = ?`,
      )
      .get(closeKey) as
      | {
          shift_id: number;
          close_key: string;
          closed_by: number;
          declared_cash_rp: number | null;
          variance_rp: number | null;
          variance_note: string | null;
        }
      | undefined;
    if (!closing || Number(closing.shift_id) !== shiftId) {
      throw new CloseIdempotencyConflictError();
    }
    const shift = db
      .prepare("SELECT closed_at_ms, opening_cash_rp FROM shifts WHERE id = ?")
      .get(shiftId) as { closed_at_ms: number; opening_cash_rp: number | null } | undefined;
    if (!shift) {
      throw new ShiftNotFoundError();
    }
    const totalRows = db
      .prepare("SELECT method_code, amount_rp FROM shift_closing_totals WHERE shift_id = ?")
      .all(shiftId) as Array<{ method_code: string; amount_rp: number }>;
    let cashRp = 0;
    let qrisManualRp = 0;
    for (const row of totalRows) {
      if (row.method_code === "CASH") {
        cashRp = Number(row.amount_rp);
      } else if (row.method_code === "QRIS_MANUAL") {
        qrisManualRp = Number(row.amount_rp);
      }
    }
    const saleCount = Number(
      (
        db
          .prepare(
            `SELECT COUNT(*) AS total FROM sales s
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             WHERE ca.shift_id = ?`,
          )
          .get(shiftId) as { total: number }
      ).total,
    );
    const openingCashRp =
      shift.opening_cash_rp === null ? null : Number(shift.opening_cash_rp);
    const declaredCashRp =
      closing.declared_cash_rp === null ? null : Number(closing.declared_cash_rp);
    const varianceRp = closing.variance_rp === null ? null : Number(closing.variance_rp);
    // Jaga konsistensi expectedCashRp dengan varianceRp tersimpan untuk closing lama
    // (sebelum calculateCashLedgerDelta) maupun closing baru.
    const expectedCashRp =
      declaredCashRp !== null && varianceRp !== null
        ? declaredCashRp - varianceRp
        : (openingCashRp ?? 0) + cashRp + calculateCashLedgerDelta(shiftId);
    return {
      shiftId,
      closeKey,
      requestHash,
      closedAtMs: Number(shift.closed_at_ms),
      closedBy: Number(closing.closed_by),
      openingCashRp,
      expectedCashRp,
      declaredCashRp,
      varianceRp,
      varianceNote: closing.variance_note === null ? null : String(closing.variance_note),
      totals: {
        cashRp,
        qrisManualRp,
        totalSalesRp: cashRp + qrisManualRp,
        saleCount,
      },
    };
  }

  return {
    openShift(actor, input) {
      if (actor.role !== "CASHIER") {
        throw new ForbiddenError("Hanya CASHIER yang boleh membuka shift.");
      }
      const openingCashRp = normalizeOpeningCash(input?.openingCashRp);
      const openedAtMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        // Pemeriksaan ulang di transaksi penulis (AUTHORIZATION.md §5).
        assertActiveCashier(actor);
        const active = db
          .prepare("SELECT id FROM shifts WHERE closed_at_ms IS NULL LIMIT 1")
          .get() as { id: number } | undefined;
        if (active) {
          throw new ShiftAlreadyOpenError();
        }
        let shiftId: number;
        try {
          const result = db
            .prepare(
              `INSERT INTO shifts (cashier_id, opened_at_ms, opening_cash_rp, closed_at_ms)
               VALUES (?, ?, ?, NULL)`,
            )
            .run(actor.userId, openedAtMs, openingCashRp);
          shiftId = Number(result.lastInsertRowid);
        } catch (error) {
          // Constraint `ux_shifts_single_open` menjaga dua request bersamaan.
          if (errorMessage(error).includes("UNIQUE constraint failed")) {
            throw new ShiftAlreadyOpenError();
          }
          throw error;
        }
        writeShiftAudit(db, {
          actorId: actor.userId,
          action: "SHIFT_OPENED",
          entityType: "shifts",
          entityId: shiftId,
          details: {},
          nowMs: now(),
        });
        db.exec("COMMIT");
        return {
          id: shiftId,
          cashierId: actor.userId,
          openedAtMs,
          openingCashRp,
        };
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    closeShift(actor, shiftIdInput, input) {
      if (actor.role !== "CASHIER") {
        throw new ForbiddenError("Hanya CASHIER pemilik shift yang boleh menutup shift.");
      }
      if (
        typeof shiftIdInput !== "number" ||
        !Number.isSafeInteger(shiftIdInput) ||
        shiftIdInput <= 0
      ) {
        throw new ValidationError("shiftId harus ID positif.", "shiftId");
      }
      const shiftId = shiftIdInput;
      const closeKey = normalizeCloseKey(input?.closeKey);
      const declaredCashRp = normalizeDeclaredCash(input?.declaredCashRp);
      const varianceNote = normalizeVarianceNote(input?.varianceNote);
      const hash = computeShiftCloseHash({
        shiftId,
        cashierId: actor.userId,
        closeKey,
        declaredCashRp,
        varianceNote,
      });

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveCashier(actor);
        const existing = db
          .prepare("SELECT shift_id, request_hash FROM shift_closings WHERE close_key = ?")
          .get(closeKey) as { shift_id: number; request_hash: Uint8Array } | undefined;
        if (existing) {
          if (
            Number(existing.shift_id) !== shiftId ||
            Buffer.compare(Buffer.from(existing.request_hash), hash.bytes) !== 0
          ) {
            throw new CloseIdempotencyConflictError();
          }
          const result = loadClosing(shiftId, closeKey, hash.hex);
          db.exec("COMMIT");
          return result;
        }

        const shift = db
          .prepare(
            "SELECT id, cashier_id, opening_cash_rp, closed_at_ms FROM shifts WHERE id = ?",
          )
          .get(shiftId) as
          | {
              id: number;
              cashier_id: number;
              opening_cash_rp: number | null;
              closed_at_ms: number | null;
            }
          | undefined;
        if (!shift) {
          throw new ShiftNotFoundError();
        }
        if (Number(shift.cashier_id) !== actor.userId) {
          throw new ForbiddenError("Akses ditolak: shift bukan milik kasir ini.");
        }
        if (shift.closed_at_ms !== null) {
          throw new ShiftClosedError();
        }

        // Rekap hanya dari sale yang sudah COMMITTED (tabel sales). QRIS
        // tidak masuk laci kas (DEC-016, rumus usulan/DEMO).
        const { cashRp, qrisManualRp, saleCount } = calculateTotals(shiftId);
        const openingCashRp =
          shift.opening_cash_rp === null ? null : Number(shift.opening_cash_rp);
        const expectedCashRp = (openingCashRp ?? 0) + cashRp + calculateCashLedgerDelta(shiftId);
        const varianceRp = declaredCashRp === null ? null : declaredCashRp - expectedCashRp;
        if (varianceRp !== null && varianceRp !== 0 && varianceNote === null) {
          throw new ValidationError(
            "Catatan selisih wajib diisi jika terdapat selisih kas.",
            "varianceNote",
          );
        }
        const closedAtMs = now();

        try {
          db.prepare(
            `INSERT INTO shift_closings
               (shift_id, close_key, request_hash, closed_by, declared_cash_rp, variance_rp, variance_note)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
          ).run(shiftId, closeKey, hash.bytes, actor.userId, declaredCashRp, varianceRp, varianceNote);
        } catch (error) {
          if (errorMessage(error).includes("UNIQUE constraint failed")) {
            throw new CloseIdempotencyConflictError();
          }
          throw error;
        }
        const insertTotal = db.prepare(
          "INSERT INTO shift_closing_totals (shift_id, method_code, amount_rp) VALUES (?, ?, ?)",
        );
        insertTotal.run(shiftId, "CASH", cashRp);
        insertTotal.run(shiftId, "QRIS_MANUAL", qrisManualRp);
        db.prepare("UPDATE shifts SET closed_at_ms = ? WHERE id = ?").run(closedAtMs, shiftId);
        writeShiftAudit(db, {
          actorId: actor.userId,
          action: "SHIFT_CLOSED",
          entityType: "shifts",
          entityId: shiftId,
          details: { closeKey, saleCount },
          nowMs: closedAtMs,
        });
        db.exec("COMMIT");
        return {
          shiftId,
          closeKey,
          requestHash: hash.hex,
          closedAtMs,
          closedBy: actor.userId,
          openingCashRp,
          expectedCashRp,
          declaredCashRp,
          varianceRp,
          varianceNote,
          totals: {
            cashRp,
            qrisManualRp,
            totalSalesRp: cashRp + qrisManualRp,
            saleCount,
          },
        };
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    getClosePreview(actor, shiftIdInput) {
      return readSnapshot(() => {
        const shift = assertOwnedShift(actor, shiftIdInput);
        if (shift.closed_at_ms !== null) throw new ShiftClosedError("Shift sudah ditutup; pratinjau tidak tersedia.");
        const totals = calculateTotals(Number(shift.id));
        const openingCashRp = shift.opening_cash_rp === null ? null : Number(shift.opening_cash_rp);
        return {
          shiftId: Number(shift.id), openingCashRp,
          cashTotalRp: totals.cashRp, qrisTotalRp: totals.qrisManualRp,
          expectedCashRp: (openingCashRp ?? 0) + totals.cashRp + calculateCashLedgerDelta(Number(shift.id)),
          saleCount: totals.saleCount,
        };
      });
    },

    getClosing(actor, shiftIdInput) {
      return readSnapshot(() => {
        const shift = assertOwnedShift(actor, shiftIdInput);
        const closing = db.prepare("SELECT close_key, request_hash FROM shift_closings WHERE shift_id = ?")
          .get(shift.id) as { close_key: string; request_hash: Uint8Array } | undefined;
        if (!closing || shift.closed_at_ms === null) throw new ShiftNotFoundError("Hasil penutupan shift tidak ditemukan.");
        return loadClosing(Number(shift.id), closing.close_key, Buffer.from(closing.request_hash).toString("hex"));
      });
    },

    getClosingReceipt(actor, shiftIdInput) {
      return readSnapshot(() => {
        const shift = assertOwnedShift(actor, shiftIdInput);
        const closingRow = db
          .prepare("SELECT close_key, request_hash FROM shift_closings WHERE shift_id = ?")
          .get(shift.id) as { close_key: string; request_hash: Uint8Array } | undefined;
        if (!closingRow || shift.closed_at_ms === null) {
          throw new ShiftNotFoundError("Hasil penutupan shift tidak ditemukan.");
        }
        const closing = loadClosing(
          Number(shift.id),
          closingRow.close_key,
          Buffer.from(closingRow.request_hash).toString("hex"),
        );
        const mvRows = db
          .prepare("SELECT direction, category, amount_rp FROM cash_movements WHERE shift_id = ?")
          .all(shift.id) as Array<{ direction: string; category: string; amount_rp: number }>;
        let cashInRp = 0;
        let cashOutOperationalRp = 0;
        let supplierPaymentOutRp = 0;
        for (const row of mvRows) {
          const amount = Number(row.amount_rp);
          if (row.direction === "CASH_IN") cashInRp += amount;
          else if (row.category === "OPERATIONAL") cashOutOperationalRp += amount;
          else supplierPaymentOutRp += amount;
        }
        const base = {
          shiftId: closing.shiftId,
          closeKey: closing.closeKey,
          closedBy: closing.closedBy,
          closedAtMs: closing.closedAtMs,
          openingCashRp: closing.openingCashRp,
          cashSalesRp: closing.totals.cashRp,
          qrisManualRp: closing.totals.qrisManualRp,
          cashInRp,
          cashOutOperationalRp,
          supplierPaymentOutRp,
          totalSalesRp: closing.totals.totalSalesRp,
          saleCount: closing.totals.saleCount,
          expectedCashRp: closing.expectedCashRp,
          declaredCashRp: closing.declaredCashRp,
          varianceRp: closing.varianceRp,
          varianceNote: closing.varianceNote,
          formulaStatus: "CANDIDATE_PENDING_BIZ17_VAL05" as const,
        };
        return {
          ...base,
          demo: true,
          text: formatClosingReceiptText(base),
        };
      });
    },

    getCurrentShift(actor) {
      const row = db
        .prepare(
          `SELECT id, cashier_id, opened_at_ms, opening_cash_rp
           FROM shifts WHERE closed_at_ms IS NULL
           ORDER BY id LIMIT 1`,
        )
        .get() as
        | {
            id: number;
            cashier_id: number;
            opened_at_ms: number;
            opening_cash_rp: number | null;
          }
        | undefined;
      if (!row) {
        return null;
      }
      // CASHIER hanya melihat shift miliknya; kasir lain tidak mengambil alih.
      if (actor.role === "CASHIER" && Number(row.cashier_id) !== actor.userId) {
        return null;
      }
      return toDto(row);
    },

    requestCashExpenseApproval(actor, input) {
      const requestKey = normalizeRequiredText(input?.requestKey, "requestKey", MAX_CASH_KEY_LENGTH);
      const shiftId = normalizePositiveInt(input?.shiftId, "shiftId", Number.MAX_SAFE_INTEGER);
      const direction = normalizeDirection(input?.direction);
      const category = normalizeCategory(input?.category);
      const amountRp = normalizePositiveInt(input?.amountRp, "amountRp");
      const reason = normalizeRequiredText(input?.reason, "reason", MAX_CASH_TEXT_LENGTH);
      const referenceCode = normalizeRequiredText(input?.referenceCode, "referenceCode", MAX_CASH_KEY_LENGTH);
      const supplierId = normalizeOptionalPositiveId(input?.supplierId, "supplierId");
      const receiptId = normalizeOptionalPositiveId(input?.receiptId, "receiptId");
      const invoiceId = normalizeOptionalPositiveId(input?.invoiceId, "invoiceId");

      if (category === "SUPPLIER_PAYMENT") {
        assertSupplierPayoutOperationalGate();
        if (direction !== "CASH_OUT") {
          throw new ValidationError("Pembayaran supplier harus berarah CASH_OUT.", "direction");
        }
        if (supplierId === null) {
          throw new ValidationError("Pembayaran supplier wajib menyertakan supplierId.", "supplierId");
        }
      }

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(
          actor,
          ["CASHIER", "ADMIN"],
          "Hanya CASHIER pemilik shift atau ADMIN yang boleh mengajukan mutasi kas.",
        );
        const existing = db
          .prepare("SELECT * FROM cash_expense_approvals WHERE request_key = ?")
          .get(requestKey) as Record<string, unknown> | undefined;
        if (existing) {
          const samePayload =
            Number(existing.shift_id) === shiftId &&
            String(existing.direction) === direction &&
            String(existing.category) === category &&
            Number(existing.amount_rp) === amountRp &&
            String(existing.reason) === reason &&
            String(existing.reference_code) === referenceCode &&
            (existing.supplier_id === null ? null : Number(existing.supplier_id)) === supplierId &&
            (existing.receipt_id === null ? null : Number(existing.receipt_id)) === receiptId &&
            (existing.invoice_id === null ? null : Number(existing.invoice_id)) === invoiceId &&
            Number(existing.requested_by) === actor.userId;
          if (!samePayload) {
            throw new ValidationError(
              "requestKey sudah dipakai untuk pengajuan kas yang berbeda.",
              "requestKey",
            );
          }
          const dto = mapApprovalRow(existing as never, true);
          db.exec("COMMIT");
          return dto;
        }

        const shift = db
          .prepare("SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?")
          .get(shiftId) as { id: number; cashier_id: number; closed_at_ms: number | null } | undefined;
        if (!shift) {
          throw new ShiftNotFoundError();
        }
        if (shift.closed_at_ms !== null) {
          throw new ShiftClosedError("Mutasi kas hanya dapat diajukan pada shift aktif.");
        }
        if (actor.role === "CASHIER" && Number(shift.cashier_id) !== actor.userId) {
          throw new ForbiddenError("Akses ditolak: shift bukan milik kasir ini.");
        }

        if (category === "SUPPLIER_PAYMENT") {
          verifySupplierPayableReference(db, {
            supplierId: supplierId as number,
            receiptId,
            invoiceId,
          });
        }

        const requestedAtMs = now();
        const result = db
          .prepare(
            `INSERT INTO cash_expense_approvals (
               request_key, shift_id, direction, category, amount_rp, reason, reference_code,
               supplier_id, receipt_id, invoice_id, status, requested_by, requested_at_ms
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)`,
          )
          .run(
            requestKey,
            shiftId,
            direction,
            category,
            amountRp,
            reason,
            referenceCode,
            supplierId,
            receiptId,
            invoiceId,
            actor.userId,
            requestedAtMs,
          );
        const created = db
          .prepare("SELECT * FROM cash_expense_approvals WHERE id = ?")
          .get(Number(result.lastInsertRowid)) as Record<string, unknown>;
        db.exec("COMMIT");
        return mapApprovalRow(created as never, false);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    approveCashExpense(actor, approvalIdInput, input) {
      const approvalId = normalizePositiveInt(approvalIdInput, "approvalId", Number.MAX_SAFE_INTEGER);
      const decision = input?.decision;
      if (decision !== "APPROVED" && decision !== "REJECTED") {
        throw new ValidationError("decision harus APPROVED atau REJECTED.", "decision");
      }
      const note =
        input?.note === undefined || input?.note === null
          ? null
          : normalizeRequiredText(input.note, "note", MAX_VARIANCE_NOTE_LENGTH);

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(
          actor,
          ["ADMIN"],
          "Hanya ADMIN yang boleh menyetujui atau menolak pengeluaran kas.",
        );
        const row = db
          .prepare("SELECT * FROM cash_expense_approvals WHERE id = ?")
          .get(approvalId) as Record<string, unknown> | undefined;
        if (!row) {
          throw new ValidationError("Pengajuan persetujuan kas tidak ditemukan.", "approvalId");
        }
        if (String(row.category) === "SUPPLIER_PAYMENT") {
          assertSupplierPayoutOperationalGate();
        }
        if (Number(row.requested_by) === actor.userId) {
          throw new ForbiddenError(
            "Pemisahan tugas: pemohon tidak boleh menyetujui pengajuannya sendiri.",
          );
        }
        if (String(row.status) !== "PENDING") {
          throw new ValidationError("Pengajuan sudah diputuskan sebelumnya.", "approvalId");
        }
        const decidedAtMs = now();
        db.prepare(
          `UPDATE cash_expense_approvals
           SET status = ?, decided_by = ?, decided_at_ms = ?, decision_note = ?
           WHERE id = ?`,
        ).run(decision, actor.userId, decidedAtMs, note, approvalId);
        const updated = db
          .prepare("SELECT * FROM cash_expense_approvals WHERE id = ?")
          .get(approvalId) as Record<string, unknown>;
        db.exec("COMMIT");
        return mapApprovalRow(updated as never, false);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    recordCashMovement(actor, input) {
      const attemptKey = normalizeRequiredText(input?.attemptKey, "attemptKey", MAX_CASH_KEY_LENGTH);
      const shiftId = normalizePositiveInt(input?.shiftId, "shiftId", Number.MAX_SAFE_INTEGER);
      const direction = normalizeDirection(input?.direction);
      const category = normalizeCategory(input?.category);
      const amountRp = normalizePositiveInt(input?.amountRp, "amountRp");
      const reason = normalizeRequiredText(input?.reason, "reason", MAX_CASH_TEXT_LENGTH);
      const referenceCode = normalizeRequiredText(input?.referenceCode, "referenceCode", MAX_CASH_KEY_LENGTH);
      const approvalId = normalizeOptionalPositiveId(input?.approvalId, "approvalId");
      const supplierId = normalizeOptionalPositiveId(input?.supplierId, "supplierId");
      const receiptId = normalizeOptionalPositiveId(input?.receiptId, "receiptId");
      const invoiceId = normalizeOptionalPositiveId(input?.invoiceId, "invoiceId");

      if (category === "SUPPLIER_PAYMENT") {
        assertSupplierPayoutOperationalGate();
        if (direction !== "CASH_OUT") {
          throw new ValidationError("Pembayaran supplier harus berarah CASH_OUT.", "direction");
        }
        if (supplierId === null) {
          throw new ValidationError("Pembayaran supplier wajib menyertakan supplierId.", "supplierId");
        }
        if (approvalId === null) {
          throw new ForbiddenError(
            "Pembayaran supplier dari laci wajib memiliki persetujuan (approvalId).",
          );
        }
      }

      db.exec("BEGIN IMMEDIATE");
      try {
        assertActiveRole(
          actor,
          ["CASHIER"],
          "Hanya CASHIER pemilik shift aktif yang boleh mencatat mutasi laci kas.",
        );
        const existing = db
          .prepare("SELECT * FROM cash_movements WHERE attempt_key = ?")
          .get(attemptKey) as Record<string, unknown> | undefined;
        if (existing) {
          const samePayload =
            Number(existing.shift_id) === shiftId &&
            String(existing.direction) === direction &&
            String(existing.category) === category &&
            Number(existing.amount_rp) === amountRp &&
            String(existing.reason) === reason &&
            String(existing.reference_code) === referenceCode &&
            (existing.approval_id === null ? null : Number(existing.approval_id)) === approvalId &&
            (existing.supplier_id === null ? null : Number(existing.supplier_id)) === supplierId &&
            (existing.receipt_id === null ? null : Number(existing.receipt_id)) === receiptId &&
            (existing.invoice_id === null ? null : Number(existing.invoice_id)) === invoiceId &&
            Number(existing.recorded_by) === actor.userId;
          if (!samePayload) {
            throw new ValidationError(
              "attemptKey sudah dipakai untuk mutasi kas yang berbeda.",
              "attemptKey",
            );
          }
          const dto = mapMovementRow(existing as never, true);
          db.exec("COMMIT");
          return dto;
        }

        const shift = db
          .prepare("SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?")
          .get(shiftId) as { id: number; cashier_id: number; closed_at_ms: number | null } | undefined;
        if (!shift) {
          throw new ShiftNotFoundError();
        }
        if (Number(shift.cashier_id) !== actor.userId) {
          throw new ForbiddenError("Akses ditolak: shift bukan milik kasir ini.");
        }
        if (shift.closed_at_ms !== null) {
          throw new ShiftClosedError("Mutasi kas ditolak: shift sudah ditutup (NEG-02).");
        }

        let approvedBy: number | null = null;
        if (approvalId !== null) {
          const approval = db
            .prepare("SELECT * FROM cash_expense_approvals WHERE id = ?")
            .get(approvalId) as Record<string, unknown> | undefined;
          if (!approval) {
            throw new ForbiddenError("Persetujuan kas tidak ditemukan.");
          }
          if (String(approval.status) !== "APPROVED") {
            throw new ForbiddenError("Persetujuan kas belum berstatus APPROVED atau sudah dipakai.");
          }
          const matchesApproval =
            Number(approval.shift_id) === shiftId &&
            String(approval.direction) === direction &&
            String(approval.category) === category &&
            Number(approval.amount_rp) === amountRp &&
            (approval.supplier_id === null ? null : Number(approval.supplier_id)) === supplierId &&
            (approval.receipt_id === null ? null : Number(approval.receipt_id)) === receiptId &&
            (approval.invoice_id === null ? null : Number(approval.invoice_id)) === invoiceId;
          if (!matchesApproval) {
            throw new ForbiddenError(
              "Mutasi kas melebihi atau tidak cocok dengan persetujuan yang disahkan (NEG-01).",
            );
          }
          approvedBy = Number(approval.decided_by);
        }

        let invoiceAmountRp: number | null = null;
        let resolvedAllocationReceiptId: number | null = receiptId;
        if (category === "SUPPLIER_PAYMENT") {
          const ref = verifySupplierPayableReference(db, {
            supplierId: supplierId as number,
            receiptId,
            invoiceId,
          });
          invoiceAmountRp = ref.invoiceAmountRp;
          resolvedAllocationReceiptId = ref.receiptId;

          // Pencegahan pembayaran ganda pada identitas payable yang sama (receipt/invoice)
          if (invoiceId !== null) {
            const paidRow = db
              .prepare(
                `SELECT COALESCE(SUM(amount_rp), 0) AS total
                 FROM supplier_payment_allocations
                 WHERE invoice_id = ? OR (? IS NOT NULL AND receipt_id = ?)`,
              )
              .get(invoiceId, resolvedAllocationReceiptId, resolvedAllocationReceiptId) as {
              total: number;
            };
            if (invoiceAmountRp !== null && Number(paidRow.total) + amountRp > invoiceAmountRp) {
              throw new ValidationError(
                "Total pembayaran supplier melebihi nilai faktur pembelian.",
                "amountRp",
              );
            }
          } else if (resolvedAllocationReceiptId !== null) {
            const existingAlloc = db
              .prepare(
                "SELECT id FROM supplier_payment_allocations WHERE receipt_id = ? LIMIT 1",
              )
              .get(resolvedAllocationReceiptId) as { id: number } | undefined;
            if (existingAlloc) {
              throw new ValidationError(
                "Penerimaan ini sudah memiliki pembayaran supplier yang tercatat.",
                "receiptId",
              );
            }
          }
        }

        const recordedAtMs = now();
        const result = db
          .prepare(
            `INSERT INTO cash_movements (
               attempt_key, shift_id, direction, category, amount_rp, reason, reference_code,
               approval_id, supplier_id, receipt_id, invoice_id, recorded_by, approved_by, recorded_at_ms
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            attemptKey,
            shiftId,
            direction,
            category,
            amountRp,
            reason,
            referenceCode,
            approvalId,
            supplierId,
            receiptId,
            invoiceId,
            actor.userId,
            approvedBy,
            recordedAtMs,
          );
        const movementId = Number(result.lastInsertRowid);

        if (category === "SUPPLIER_PAYMENT") {
          db.prepare(
            `INSERT INTO supplier_payment_allocations (
               cash_movement_id, supplier_id, receipt_id, invoice_id, amount_rp, allocated_at_ms
             ) VALUES (?, ?, ?, ?, ?, ?)`,
          ).run(movementId, supplierId, resolvedAllocationReceiptId, invoiceId, amountRp, recordedAtMs);
        }

        if (approvalId !== null) {
          db.prepare(
            "UPDATE cash_expense_approvals SET status = 'EXECUTED' WHERE id = ?",
          ).run(approvalId);
        }

        const created = db
          .prepare("SELECT * FROM cash_movements WHERE id = ?")
          .get(movementId) as Record<string, unknown>;
        db.exec("COMMIT");
        return mapMovementRow(created as never, false);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    getCashLedgerSummary(actor, shiftIdInput) {
      const shiftId = normalizePositiveInt(shiftIdInput, "shiftId", Number.MAX_SAFE_INTEGER);
      return readSnapshot(() => {
        assertActiveRole(
          actor,
          ["ADMIN", "CASHIER"],
          "Hanya ADMIN atau CASHIER pemilik shift yang boleh membaca buku kas.",
        );
        const shift = db
          .prepare("SELECT id, cashier_id, opening_cash_rp FROM shifts WHERE id = ?")
          .get(shiftId) as { id: number; cashier_id: number; opening_cash_rp: number | null } | undefined;
        if (!shift) {
          throw new ShiftNotFoundError();
        }
        if (actor.role === "CASHIER" && Number(shift.cashier_id) !== actor.userId) {
          throw new ForbiddenError("Akses ditolak: shift bukan milik kasir ini.");
        }
        const totals = calculateTotals(shiftId);
        const movementRows = db
          .prepare("SELECT * FROM cash_movements WHERE shift_id = ? ORDER BY id ASC")
          .all(shiftId) as Record<string, unknown>[];

        let cashInRp = 0;
        let cashOutOperationalRp = 0;
        let supplierPaymentOutRp = 0;
        const movements = movementRows.map((row) => {
          const dto = mapMovementRow(row as never, false);
          if (dto.direction === "CASH_IN") cashInRp += dto.amountRp;
          else if (dto.category === "OPERATIONAL") cashOutOperationalRp += dto.amountRp;
          else supplierPaymentOutRp += dto.amountRp;
          const { duplicate: _dup, ...rest } = dto;
          return rest;
        });

        const openingCashRp =
          shift.opening_cash_rp === null ? null : Number(shift.opening_cash_rp);
        return {
          shiftId,
          openingCashRp,
          cashSalesRp: totals.cashRp,
          qrisManualRp: totals.qrisManualRp,
          cashInRp,
          cashOutOperationalRp,
          supplierPaymentOutRp,
          netExpectedCashRp:
            (openingCashRp ?? 0) + totals.cashRp + cashInRp - cashOutOperationalRp - supplierPaymentOutRp,
          movements,
        };
      });
    },
  };
}
