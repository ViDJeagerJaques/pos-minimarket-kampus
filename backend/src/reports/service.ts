import type { DatabaseSync } from "node:sqlite";
import { ForbiddenError, ValidationError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { listStockMovements, reconcileAll } from "../inventory/ledger.ts";

/**
 * Laporan pembayaran TASK-037: memisahkan CASH dan QRIS_MANUAL dari data yang
 * benar-benar tersimpan (`sales` + `payments`). Upaya gagal/PREPARED tidak
 * pernah masuk laporan karena tidak ada baris sale.
 *
 * Status QRIS yang dilaporkan adalah `verified` karena commit QRIS hanya bisa
 * sukses bawa kasir mengirim merchantConfirmed=true dari sesi yang sah dan
 * backend mengisi verified_by/verified_at_ms dari sesi/jam lokal. Status
 * `pending`/`failed` ditampilkan UI, bukan agregat omzet.
 */
export type QrisSaleReport = {
  saleId: number;
  saleNo: string;
  committedAtMs: number;
  totalRp: number;
  cashierUsername: string | null;
  verifiedBy: number;
  verifiedAtMs: number;
  evidenceRef: string | null;
  status: "verified";
};

export type PaymentReport = {
  cash: { totalRp: number; count: number };
  qrisManual: { totalRp: number; count: number; verifiedCount: number };
  totalRp: number;
  qrisSales: QrisSaleReport[];
};

export type DesktopSalesHistoryFilter = DailyReportFilter & {
  limit?: unknown;
  cursorCommittedAtMs?: unknown;
  cursorSaleId?: unknown;
};

export type DesktopSalesHistoryRow = {
  saleId: number;
  saleNo: string;
  committedAtMs: number;
  shiftId: number;
  cashierUsername: string | null;
  totalRp: number;
  payments: Array<{ method: string; amountRp: number }>;
};

export type DesktopSalesHistoryDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  items: DesktopSalesHistoryRow[];
  hasMore: boolean;
  nextCursor: { committedAtMs: number; saleId: number } | null;
};

export type ProfitMarginProductRow = {
  productId: number;
  sku: string;
  name: string;
  unitsSold: number;
  revenueRp: number;
  knownCostUnits: number;
  missingCostUnits: number;
  knownCostRevenueRp: number;
  knownCostRp: number | null;
  grossProfitOnKnownCostRp: number | null;
  marginPctOnKnownCost: number | null;
};

export type ProfitMarginDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  totalRevenueRp: number;
  knownCostRevenueRp: number;
  knownCostRp: number | null;
  grossProfitOnKnownCostRp: number | null;
  marginPctOnKnownCost: number | null;
  missingCostItemCount: number;
  costCoveragePct: number | null;
  products: ProfitMarginProductRow[];
};

export type SupplierPurchaseRow = {
  supplierId: number;
  supplierName: string;
  receiptCount: number;
  totalUnits: number;
  pricedItemCount: number;
  unpricedItemCount: number;
  totalKnownPurchaseRp: number;
  coveragePct: number;
};

export type SupplierPurchasesDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  totalKnownPurchaseRp: number;
  suppliers: SupplierPurchaseRow[];
};

export type TopProductRow = {
  productId: number;
  sku: string;
  name: string;
  totalUnits: number;
  totalRevenueRp: number;
  saleCount: number;
};

export type TopProductsDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  sortBy: "UNITS" | "REVENUE";
  products: TopProductRow[];
};

export type MembershipAllocationRow = {
  memberId: number;
  memberCode: string;
  fullName: string;
  memberGroup: string;
  periodKey: string;
  topUpTotalRp: number;
  debitTotalRp: number;
  adjustmentTotalRp: number;
  balanceRp: number;
};

export type MembershipAllocationDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  periodKey: string | null;
  totalTopUpRp: number;
  totalDebitRp: number;
  totalBalanceRp: number;
  rows: MembershipAllocationRow[];
};

export type ReceivableSummaryRow = {
  memberId: number;
  memberCode: string;
  fullName: string;
  memberGroup: string;
  periodKey: string;
  creditAddedRp: number;
  cashRepaidRp: number;
  nonCashRepaidRp: number;
  outstandingRp: number;
};

export type ReceivablesDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  periodKey: string | null;
  totalCreditAddedRp: number;
  totalCashRepaidRp: number;
  totalNonCashRepaidRp: number;
  totalOutstandingRp: number;
  rows: ReceivableSummaryRow[];
};

export type OperationalFinanceDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  physicalCash: {
    cashSalesRp: number;
    cashReceivableRepaidRp: number;
    operationalCashInRp: number;
    operationalCashOutRp: number;
    supplierCashOutRp: number;
    netPhysicalCashFlowRp: number;
  };
  nonCash: {
    qrisManualRp: number;
    allocationUsedRp: number;
    creditChargedRp: number;
    bankRepaidRp: number;
    salaryDeductionRp: number;
  };
};

export type ShiftDepositRow = {
  shiftId: number;
  cashierUsername: string | null;
  openedAtMs: number;
  closedAtMs: number | null;
  openingCashRp: number;
  savedCashTotalRp: number | null;
  savedQrisTotalRp: number | null;
  declaredCashRp: number | null;
  varianceRp: number | null;
  varianceNote: string | null;
  operationalCashInRp: number;
  operationalCashOutRp: number;
  supplierCashOutRp: number;
};

export type ShiftDepositsDataset = {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  shifts: ShiftDepositRow[];
};

export type ReportService = {
  getExcelSales(actor: SessionUser): ExcelSale[];
  getPaymentReport(actor: SessionUser): PaymentReport;
  getDailyReport(actor: SessionUser, filter: DailyReportFilter): DailyReport;
  getStockReport(actor: SessionUser, filter: StockReportFilter): StockReport;
  getDesktopSalesHistory(actor: SessionUser, filter: DesktopSalesHistoryFilter): DesktopSalesHistoryDataset;
  getProfitMarginDataset(actor: SessionUser, filter: DailyReportFilter): ProfitMarginDataset;
  getSupplierPurchasesDataset(actor: SessionUser, filter: DailyReportFilter): SupplierPurchasesDataset;
  getTopProductsDataset(actor: SessionUser, filter: DailyReportFilter & { sortBy?: unknown; limit?: unknown }): TopProductsDataset;
  getMembershipAllocationDataset(actor: SessionUser, filter?: { periodKey?: unknown }): MembershipAllocationDataset;
  getReceivablesDataset(actor: SessionUser, filter?: { periodKey?: unknown; onlyOutstanding?: unknown }): ReceivablesDataset;
  getOperationalFinanceDataset(actor: SessionUser, filter: DailyReportFilter): OperationalFinanceDataset;
  getShiftDepositsDataset(actor: SessionUser, filter: DailyReportFilter): ShiftDepositsDataset;
};

export type ExcelSale = { saleNo: string; committedAtMs: number; cashier: string; totalRp: number; method: string; items: string };

export type DailyReportFilter = {
  startMs?: unknown;
  endMs?: unknown;
  shiftId?: unknown;
};

export type DailySaleItem = { sku: string; name: string; quantity: number; unitPriceRp: number; lineTotalRp: number };

export type DailySaleMethod = "CASH" | "QRIS_MANUAL" | "ALLOCATION" | "CREDIT";

export type DailySaleRow = {
  items: DailySaleItem[];
  saleId: number;
  saleNo: string;
  committedAtMs: number;
  shiftId: number;
  cashierUsername: string | null;
  method: DailySaleMethod;
  amountRp: number;
};

export type DailyReport = {
  startMs: number;
  endMs: number;
  shiftId: number | null;
  cash: { totalRp: number; count: number };
  qrisManual: { totalRp: number; count: number; verifiedCount: number };
  totalRp: number;
  saleCount: number;
  sales: DailySaleRow[];
  salesTruncated: boolean;
  generatedAtMs: number;
};

export type StockReportFilter = {
  lowStockThreshold?: unknown;
};

export type StockMovementEntry = {
  id: number;
  kind: "OPENING" | "SALE" | "RECEIPT" | "ADJUSTMENT";
  delta: number;
  createdAtMs: number;
  actorId: number;
  sourceType: string | null;
  sourceId: number | null;
  sourceRef: string | null;
  sourceQuantity: number | null;
  adjustmentReason: string | null;
};

export type ProductStockReport = {
  productId: number;
  sku: string;
  name: string;
  onHand: number;
  opening: number;
  receipt: number;
  sale: number;
  adjustment: number;
  matched: boolean;
  low: boolean;
  zero: boolean;
  movements: StockMovementEntry[];
  movementsTruncated: boolean;
};

export type StockReport = {
  generatedAtMs: number;
  lowStockThreshold: number;
  products: ProductStockReport[];
};

type Row = {
  sale_id: number;
  sale_no: string;
  committed_at_ms: number;
  method_code: string;
  amount_rp: number;
  verified_by: number | null;
  verified_at_ms: number | null;
  evidence_ref: string | null;
  cashier_username: string | null;
};

type DailyRow = {
  sale_id: number;
  sale_no: string;
  committed_at_ms: number;
  shift_id: number;
  cashier_username: string | null;
  method_code: string;
  amount_rp: number;
};

function assertNonNegativeInt(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new ValidationError(`${field} harus epoch ms bilangan bulat non-negatif.`, field);
  }
  return value;
}

function optionalPositiveInt(value: unknown, field: string): number | null {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
    return null;
  }
  const parsed = typeof value === "string" ? Number(value) : value;
  if (typeof parsed !== "number" || !Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new ValidationError(`${field} harus ID positif.`, field);
  }
  return parsed;
}

function parseDailyFilter(filter: DailyReportFilter): {
  startMs: number;
  endMs: number;
  shiftId: number | null;
} {
  const startMs = assertNonNegativeInt(filter?.startMs, "start");
  const endMs = assertNonNegativeInt(filter?.endMs, "end");
  if (startMs >= endMs) {
    throw new ValidationError("Rentang harus memakai start < end.", "end");
  }
  return { startMs, endMs, shiftId: optionalPositiveInt(filter?.shiftId, "shiftId") };
}

function parseStockFilter(filter: StockReportFilter): number {
  const raw = filter?.lowStockThreshold;
  if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) {
    return 0;
  }
  const parsed = typeof raw === "string" ? Number(raw) : raw;
  if (typeof parsed !== "number" || !Number.isSafeInteger(parsed) || parsed < 0) {
    throw new ValidationError("lowStockThreshold harus bilangan bulat non-negatif.", "lowStockThreshold");
  }
  return parsed;
}

export function createReportService(db: DatabaseSync): ReportService {
  return {
    getExcelSales(actor) {
      if (actor.role !== "ADMIN") throw new ForbiddenError("Laporan penjualan hanya untuk ADMIN.");
      db.exec("BEGIN");
      try {
      const sales = db.prepare(`SELECT s.id, s.sale_no, s.committed_at_ms, s.total_rp, u.username,
        COALESCE(p.method_code, CASE WHEN s.sale_no LIKE 'ALC-%' THEN 'ALLOCATION' WHEN s.sale_no LIKE 'CRD-%' THEN 'CREDIT' ELSE 'CASH' END) AS method_code
        FROM sales s JOIN checkout_attempts a ON a.attempt_key = s.attempt_key
        JOIN users u ON u.id = a.cashier_id
        LEFT JOIN payments p ON p.id = (SELECT MIN(id) FROM payments WHERE sale_id = s.id)
        ORDER BY s.committed_at_ms, s.id`).all() as Array<{ id: number; sale_no: string; committed_at_ms: number; total_rp: number; username: string; method_code: string }>;
      const items = db.prepare("SELECT name_snapshot, quantity FROM sale_items WHERE sale_id = ? ORDER BY id");
      const result = sales.map(s => ({ saleNo: s.sale_no, committedAtMs: s.committed_at_ms, cashier: s.username, totalRp: s.total_rp, method: s.method_code,
        items: (items.all(s.id) as Array<{ name_snapshot: string; quantity: number }>).map(i => `${i.name_snapshot} x ${i.quantity}`).join(", ") }));
      db.exec("COMMIT"); return result;
      } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
    },
    getPaymentReport(actor) {
      if (actor.role !== "ADMIN" && actor.role !== "CASHIER") {
        throw new ForbiddenError("Akses laporan pembayaran ditolak.");
      }
      // Agregat dihitung SQL; rincian QRIS diambil terpisah dengan batas.
      // Keduanya dibaca dalam satu snapshot SQLite yang sama.
      db.exec("BEGIN");
      try {
        const summary = db
          .prepare(
            `SELECT
               COALESCE(SUM(CASE WHEN p.method_code = 'CASH' THEN p.amount_rp ELSE 0 END), 0) AS cash_total,
               SUM(CASE WHEN p.method_code = 'CASH' THEN 1 ELSE 0 END) AS cash_count,
               COALESCE(SUM(CASE WHEN p.method_code = 'QRIS_MANUAL' THEN p.amount_rp ELSE 0 END), 0) AS qris_total,
               SUM(CASE WHEN p.method_code = 'QRIS_MANUAL' THEN 1 ELSE 0 END) AS qris_count,
               SUM(CASE WHEN p.method_code = 'QRIS_MANUAL'
                             AND p.verified_by IS NOT NULL AND p.verified_at_ms IS NOT NULL
                        THEN 1 ELSE 0 END) AS verified_count,
               COALESCE(SUM(p.amount_rp), 0) AS total
             FROM sales s JOIN payments p ON p.sale_id = s.id
             JOIN checkout_attempts a ON a.attempt_key = s.attempt_key
             WHERE (? = 'ADMIN' OR a.cashier_id = ?)`,
          )
          .get(actor.role, actor.userId) as {
          cash_total: number;
          cash_count: number;
          qris_total: number;
          qris_count: number;
          verified_count: number;
          total: number;
        };
        const rows = db
          .prepare(
            `SELECT s.id AS sale_id, s.sale_no AS sale_no, s.committed_at_ms AS committed_at_ms,
                    p.amount_rp AS amount_rp, p.verified_by AS verified_by,
                    p.verified_at_ms AS verified_at_ms, p.evidence_ref AS evidence_ref,
                    u.username AS cashier_username
             FROM sales s
             JOIN payments p ON p.sale_id = s.id
             JOIN checkout_attempts a ON a.attempt_key = s.attempt_key
             LEFT JOIN users u ON u.id = p.verified_by
             WHERE (? = 'ADMIN' OR a.cashier_id = ?) AND p.method_code = 'QRIS_MANUAL'
               AND p.verified_by IS NOT NULL AND p.verified_at_ms IS NOT NULL
             ORDER BY s.committed_at_ms DESC, s.id DESC
             LIMIT 100`,
          )
          .all(actor.role, actor.userId) as Row[];

        const report: PaymentReport = {
          cash: {
            totalRp: Number(summary.cash_total),
            count: Number(summary.cash_count),
          },
          qrisManual: {
            totalRp: Number(summary.qris_total),
            count: Number(summary.qris_count),
            verifiedCount: Number(summary.verified_count),
          },
          totalRp: Number(summary.total),
          qrisSales: rows.map((row) => ({
            saleId: Number(row.sale_id),
            saleNo: String(row.sale_no),
            committedAtMs: Number(row.committed_at_ms),
            totalRp: Number(row.amount_rp),
            cashierUsername: row.cashier_username,
            verifiedBy: Number(row.verified_by),
            verifiedAtMs: Number(row.verified_at_ms),
            evidenceRef: row.evidence_ref,
            status: "verified",
          })),
        };
        db.exec("COMMIT");
        return report;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    getDailyReport(actor, filter) {
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Laporan harian hanya untuk ADMIN.");
      }
      const { startMs, endMs, shiftId } = parseDailyFilter(filter);
      const conditions = ["s.committed_at_ms >= ?", "s.committed_at_ms < ?"];
      const params: number[] = [startMs, endMs];
      if (shiftId !== null) {
        conditions.push("ca.shift_id = ?");
        params.push(shiftId);
      }
      // Ringkasan penjualan 1:1 per sale dan agregat pembayaran 1:N per tender (NEG-02).
      const saleConditions = ["s.committed_at_ms >= ?", "s.committed_at_ms < ?"];
      const saleParams: number[] = [startMs, endMs];
      if (shiftId !== null) {
        saleConditions.push("ca.shift_id = ?");
        saleParams.push(shiftId);
      }
      const from = `FROM sales s
        JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
        LEFT JOIN (SELECT sale_id, MIN(id) AS payment_id FROM payments GROUP BY sale_id) pp
          ON pp.sale_id = s.id
        LEFT JOIN payments p ON p.id = pp.payment_id
        LEFT JOIN users u ON u.id = ca.cashier_id
        WHERE ${conditions.join(" AND ")}`;

      db.exec("BEGIN");
      try {
        const saleTotals = db
          .prepare(
            `SELECT COALESCE(SUM(s.total_rp), 0) AS total, COUNT(*) AS sale_count
             FROM sales s
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             WHERE ${saleConditions.join(" AND ")}`,
          )
          .get(...saleParams) as { total: number; sale_count: number };
        const paymentTotals = db
          .prepare(
            `SELECT
               COALESCE(SUM(CASE WHEN p.method_code = 'CASH' THEN p.amount_rp ELSE 0 END), 0) AS cash_total,
               SUM(CASE WHEN p.method_code = 'CASH' THEN 1 ELSE 0 END) AS cash_count,
               COALESCE(SUM(CASE WHEN p.method_code = 'QRIS_MANUAL' THEN p.amount_rp ELSE 0 END), 0) AS qris_total,
               SUM(CASE WHEN p.method_code = 'QRIS_MANUAL' THEN 1 ELSE 0 END) AS qris_count,
               SUM(CASE WHEN p.method_code = 'QRIS_MANUAL' AND p.verified_by IS NOT NULL
                        AND p.verified_at_ms IS NOT NULL THEN 1 ELSE 0 END) AS verified_count
             FROM sales s
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             JOIN payments p ON p.sale_id = s.id
             WHERE ${saleConditions.join(" AND ")}`,
          )
          .get(...saleParams) as {
          cash_total: number;
          cash_count: number;
          qris_total: number;
          qris_count: number;
          verified_count: number;
        };
        const summary = {
          cash_total: Number(paymentTotals.cash_total),
          cash_count: Number(paymentTotals.cash_count),
          qris_total: Number(paymentTotals.qris_total),
          qris_count: Number(paymentTotals.qris_count),
          verified_count: Number(paymentTotals.verified_count),
          total: Number(saleTotals.total),
          sale_count: Number(saleTotals.sale_count),
        };
        const detailRows = db
          .prepare(
            `SELECT s.id AS sale_id, s.sale_no AS sale_no, s.committed_at_ms AS committed_at_ms,
                    ca.shift_id AS shift_id, u.username AS cashier_username,
                    COALESCE(
                      p.method_code,
                      CASE
                        WHEN s.sale_no LIKE 'ALC-%' THEN 'ALLOCATION'
                        WHEN s.sale_no LIKE 'CRD-%' THEN 'CREDIT'
                        ELSE NULL
                      END
                    ) AS method_code,
                    s.total_rp AS amount_rp
             ${from}
             ORDER BY s.committed_at_ms DESC, s.id DESC
             LIMIT 101`,
          )
          .all(...params) as DailyRow[];
        const salesTruncated = detailRows.length > 100;
        const report: DailyReport = {
          startMs,
          endMs,
          shiftId,
          cash: {
            totalRp: Number(summary.cash_total),
            count: Number(summary.cash_count),
          },
          qrisManual: {
            totalRp: Number(summary.qris_total),
            count: Number(summary.qris_count),
            verifiedCount: Number(summary.verified_count),
          },
          totalRp: Number(summary.total),
          saleCount: Number(summary.sale_count),
          sales: detailRows.slice(0, 100).map((row) => {
            const rawMethod = row.method_code;
            if (
              rawMethod !== "CASH" &&
              rawMethod !== "QRIS_MANUAL" &&
              rawMethod !== "ALLOCATION" &&
              rawMethod !== "CREDIT"
            ) {
              throw new Error(`Metode pembayaran laporan tidak valid untuk ${String(row.sale_no)}`);
            }
            return {
              saleId: Number(row.sale_id),
              saleNo: String(row.sale_no),
              committedAtMs: Number(row.committed_at_ms),
              shiftId: Number(row.shift_id),
              cashierUsername: row.cashier_username,
              method: rawMethod,
              amountRp: Number(row.amount_rp),
              items: db.prepare("SELECT sku_snapshot AS sku, name_snapshot AS name, quantity, unit_price_rp AS unitPriceRp, line_total_rp AS lineTotalRp FROM sale_items WHERE sale_id = ? ORDER BY id").all(row.sale_id) as DailySaleItem[],
            };
          }),
          salesTruncated,
          generatedAtMs: Date.now(),
        };
        db.exec("COMMIT");
        return report;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    getStockReport(actor, filter) {
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Laporan stok hanya untuk ADMIN.");
      }
      const lowStockThreshold = parseStockFilter(filter);
      db.exec("BEGIN");
      try {
        const nameStmt = db.prepare("SELECT name FROM products WHERE id = ?");
        const products: ProductStockReport[] = reconcileAll(db).map((reconciled) => {
          const nameRow = nameStmt.get(reconciled.productId) as { name: string } | undefined;
          // Ambil 21 entri terbaru; entri ke-21 hanya penanda pemotongan.
          const movements = listStockMovements(db, reconciled.productId, { limit: 21 });
          return {
            productId: reconciled.productId,
            sku: reconciled.sku,
            name: nameRow === undefined ? reconciled.sku : String(nameRow.name),
            onHand: reconciled.ledgerOnHand,
            opening: reconciled.opening,
            receipt: reconciled.receipt,
            sale: reconciled.sale,
            adjustment: reconciled.adjustment,
            matched: reconciled.matched,
            low:
              lowStockThreshold > 0 &&
              reconciled.ledgerOnHand > 0 &&
              reconciled.ledgerOnHand <= lowStockThreshold,
            zero: reconciled.ledgerOnHand === 0,
            movements: movements.slice(-20).map((movement) => ({
              id: movement.id,
              kind: movement.kind,
              delta: movement.delta,
              createdAtMs: movement.createdAtMs,
              actorId: movement.actorId,
              sourceType: movement.sourceType,
              sourceId: movement.sourceId,
              sourceRef: movement.sourceRef,
              sourceQuantity: movement.sourceQuantity,
              adjustmentReason: movement.adjustmentReason,
            })),
            movementsTruncated: movements.length > 20,
          };
        });
        const report: StockReport = {
          generatedAtMs: Date.now(),
          lowStockThreshold,
          products,
        };
        db.exec("COMMIT");
        return report;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Error asli tetap dilempar.
        }
        throw error;
      }
    },

    getDesktopSalesHistory(actor, filter) {
      assertDesktopReportAccess(actor);
      const { startMs, endMs, shiftId } = parseDailyFilter(filter);
      const rawLimit = filter.limit === undefined ? 50 : Number(filter.limit);
      if (!Number.isSafeInteger(rawLimit) || rawLimit <= 0 || rawLimit > 200) {
        throw new ValidationError("limit harus bilangan bulat antara 1 dan 200.", "limit");
      }
      let cursorTime: number | null = null;
      if (filter.cursorCommittedAtMs !== undefined && filter.cursorCommittedAtMs !== null) {
        if (typeof filter.cursorCommittedAtMs === "string" && filter.cursorCommittedAtMs.trim() === "") {
          throw new ValidationError("cursorCommittedAtMs tidak boleh kosong.", "cursorCommittedAtMs");
        }
        const rawCursorTime =
          typeof filter.cursorCommittedAtMs === "number"
            ? filter.cursorCommittedAtMs
            : Number(filter.cursorCommittedAtMs);
        cursorTime = assertNonNegativeInt(rawCursorTime, "cursorCommittedAtMs");
      }
      const cursorSaleId =
        filter.cursorSaleId === undefined || filter.cursorSaleId === null
          ? null
          : optionalPositiveInt(filter.cursorSaleId, "cursorSaleId");
      if ((cursorTime === null) !== (cursorSaleId === null)) {
        throw new ValidationError("cursorCommittedAtMs dan cursorSaleId harus diisi bersamaan.", "cursorSaleId");
      }

      const conditions = ["s.committed_at_ms >= ?", "s.committed_at_ms < ?"];
      const params: number[] = [startMs, endMs];
      if (shiftId !== null) {
        conditions.push("ca.shift_id = ?");
        params.push(shiftId);
      }
      if (cursorTime !== null && cursorSaleId !== null) {
        conditions.push("(s.committed_at_ms < ? OR (s.committed_at_ms = ? AND s.id < ?))");
        params.push(cursorTime, cursorTime, cursorSaleId);
      }
      params.push(rawLimit + 1);

      db.exec("BEGIN");
      try {
        const rows = db
          .prepare(
            `SELECT s.id AS sale_id, s.sale_no AS sale_no, s.committed_at_ms AS committed_at_ms,
                    ca.shift_id AS shift_id, u.username AS cashier_username, s.total_rp AS total_rp
             FROM sales s
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             LEFT JOIN users u ON u.id = ca.cashier_id
             WHERE ${conditions.join(" AND ")}
             ORDER BY s.committed_at_ms DESC, s.id DESC
             LIMIT ?`,
          )
          .all(...params) as Array<{
          sale_id: number;
          sale_no: string;
          committed_at_ms: number;
          shift_id: number;
          cashier_username: string | null;
          total_rp: number;
        }>;
        const hasMore = rows.length > rawLimit;
        const sliced = rows.slice(0, rawLimit);
        const payStmt = db.prepare(
          `SELECT method_code, amount_rp FROM payments WHERE sale_id = ? ORDER BY id ASC`,
        );
        const items: DesktopSalesHistoryRow[] = sliced.map((r) => {
          const payRows = payStmt.all(r.sale_id) as Array<{ method_code: string; amount_rp: number }>;
          const payments = payRows.map((p) => ({
            method: String(p.method_code),
            amountRp: Number(p.amount_rp),
          }));
          const paidTotal = payments.reduce((sum, p) => sum + p.amountRp, 0);
          const remainder = Number(r.total_rp) - paidTotal;
          if (remainder > 0) {
            if (String(r.sale_no).startsWith("ALC-")) {
              payments.push({ method: "ALLOCATION", amountRp: remainder });
            } else if (String(r.sale_no).startsWith("CRD-")) {
              payments.push({ method: "CREDIT", amountRp: remainder });
            }
          }
          return {
            saleId: Number(r.sale_id),
            saleNo: String(r.sale_no),
            committedAtMs: Number(r.committed_at_ms),
            shiftId: Number(r.shift_id),
            cashierUsername: r.cashier_username,
            totalRp: Number(r.total_rp),
            payments,
          };
        });
        const last = items.length > 0 ? items[items.length - 1]! : null;
        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04"],
          items,
          hasMore,
          nextCursor: hasMore && last ? { committedAtMs: last.committedAtMs, saleId: last.saleId } : null,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getProfitMarginDataset(actor, filter) {
      assertDesktopReportAccess(actor);
      const { startMs, endMs, shiftId } = parseDailyFilter(filter);
      const hasCostTable = tableExists(db, "receipt_item_costs");
      const conditions = ["s.committed_at_ms >= ?", "s.committed_at_ms < ?"];
      const params: number[] = [startMs, endMs];
      if (shiftId !== null) {
        conditions.push("ca.shift_id = ?");
        params.push(shiftId);
      }

      db.exec("BEGIN");
      try {
        const latestCostStmt = hasCostTable
          ? db.prepare(
              `SELECT ric.purchase_price_rp AS cost_rp
               FROM receipt_items ri
               JOIN goods_receipts gr ON gr.id = ri.receipt_id
               JOIN receipt_item_costs ric ON ric.receipt_item_id = ri.id
               WHERE ri.product_id = ? AND gr.committed_at_ms <= ?
               ORDER BY gr.committed_at_ms DESC, ri.id DESC
               LIMIT 1`,
            )
          : null;
        const rows = db
          .prepare(
            `SELECT si.product_id AS product_id,
                    COALESCE(p.sku, MAX(si.sku_snapshot)) AS sku,
                    COALESCE(p.name, MAX(si.name_snapshot)) AS name,
                    SUM(si.quantity) AS units_sold, SUM(si.line_total_rp) AS revenue_rp
             FROM sale_items si
             JOIN sales s ON s.id = si.sale_id
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             LEFT JOIN products p ON p.id = si.product_id
             WHERE ${conditions.join(" AND ")}
             GROUP BY si.product_id
             ORDER BY revenue_rp DESC, si.product_id ASC`,
          )
          .all(...params) as Array<{
          product_id: number;
          sku: string;
          name: string;
          units_sold: number;
          revenue_rp: number;
        }>;

        let totalRevenueRp = 0;
        let knownCostRevenueRp = 0;
        let knownCostTotalRp = 0;
        let hasAnyKnownCost = false;
        let missingCostItemCount = 0;
        let totalUnitsAll = 0;
        let knownUnitsAll = 0;

        const products: ProfitMarginProductRow[] = rows.map((r) => {
          const units = Number(r.units_sold);
          const revenue = Number(r.revenue_rp);
          totalRevenueRp += revenue;
          totalUnitsAll += units;
          const costRow = latestCostStmt
            ? (latestCostStmt.get(r.product_id, endMs) as { cost_rp: number } | undefined)
            : undefined;
          if (!costRow) {
            missingCostItemCount += 1;
            return {
              productId: Number(r.product_id),
              sku: String(r.sku),
              name: String(r.name),
              unitsSold: units,
              revenueRp: revenue,
              knownCostUnits: 0,
              missingCostUnits: units,
              knownCostRevenueRp: 0,
              knownCostRp: null,
              grossProfitOnKnownCostRp: null,
              marginPctOnKnownCost: null,
            };
          }
          const unitCost = Number(costRow.cost_rp);
          const costRp = unitCost * units;
          const profitRp = revenue - costRp;
          hasAnyKnownCost = true;
          knownCostRevenueRp += revenue;
          knownCostTotalRp += costRp;
          knownUnitsAll += units;
          return {
            productId: Number(r.product_id),
            sku: String(r.sku),
            name: String(r.name),
            unitsSold: units,
            revenueRp: revenue,
            knownCostUnits: units,
            missingCostUnits: 0,
            knownCostRevenueRp: revenue,
            knownCostRp: costRp,
            grossProfitOnKnownCostRp: profitRp,
            marginPctOnKnownCost: revenue > 0 ? Number(((profitRp * 100) / revenue).toFixed(2)) : null,
          };
        });

        const grossProfitOnKnownCostRp = hasAnyKnownCost ? knownCostRevenueRp - knownCostTotalRp : null;
        const marginPctOnKnownCost =
          hasAnyKnownCost && knownCostRevenueRp > 0
            ? Number((((knownCostRevenueRp - knownCostTotalRp) * 100) / knownCostRevenueRp).toFixed(2))
            : null;
        const costCoveragePct =
          totalUnitsAll > 0 ? Number(((knownUnitsAll * 100) / totalUnitsAll).toFixed(2)) : null;

        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-05", "BIZ-06"],
          startMs,
          endMs,
          totalRevenueRp,
          knownCostRevenueRp,
          knownCostRp: hasAnyKnownCost ? knownCostTotalRp : null,
          grossProfitOnKnownCostRp,
          marginPctOnKnownCost,
          missingCostItemCount,
          costCoveragePct,
          products,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getSupplierPurchasesDataset(actor, filter) {
      assertDesktopReportAccess(actor);
      const { startMs, endMs } = parseDailyFilter(filter);
      const hasCostTable = tableExists(db, "receipt_item_costs");

      db.exec("BEGIN");
      try {
        const rows = db
          .prepare(
            `SELECT sup.id AS supplier_id, sup.name AS supplier_name,
                    COUNT(DISTINCT gr.id) AS receipt_count,
                    COALESCE(SUM(ri.quantity), 0) AS total_units,
                    ${hasCostTable ? "SUM(CASE WHEN ric.purchase_price_rp IS NOT NULL THEN 1 ELSE 0 END)" : "0"} AS priced_item_count,
                    ${hasCostTable ? "SUM(CASE WHEN ric.purchase_price_rp IS NULL THEN 1 ELSE 0 END)" : "COUNT(ri.id)"} AS unpriced_item_count,
                    ${hasCostTable ? "COALESCE(SUM(CASE WHEN ric.purchase_price_rp IS NOT NULL THEN ri.quantity * ric.purchase_price_rp ELSE 0 END), 0)" : "0"} AS total_known_purchase_rp
             FROM goods_receipts gr
             JOIN suppliers sup ON sup.id = gr.supplier_id
             JOIN receipt_items ri ON ri.receipt_id = gr.id
             ${hasCostTable ? "LEFT JOIN receipt_item_costs ric ON ric.receipt_item_id = ri.id" : ""}
             WHERE gr.committed_at_ms >= ? AND gr.committed_at_ms < ?
             GROUP BY sup.id, sup.name
             ORDER BY total_known_purchase_rp DESC, sup.id ASC`,
          )
          .all(startMs, endMs) as Array<{
          supplier_id: number;
          supplier_name: string;
          receipt_count: number;
          total_units: number;
          priced_item_count: number;
          unpriced_item_count: number;
          total_known_purchase_rp: number;
        }>;
        let totalKnownPurchaseRp = 0;
        const suppliers: SupplierPurchaseRow[] = rows.map((r) => {
          const priced = Number(r.priced_item_count);
          const unpriced = Number(r.unpriced_item_count);
          const totalItems = priced + unpriced;
          const knownRp = Number(r.total_known_purchase_rp);
          totalKnownPurchaseRp += knownRp;
          return {
            supplierId: Number(r.supplier_id),
            supplierName: String(r.supplier_name),
            receiptCount: Number(r.receipt_count),
            totalUnits: Number(r.total_units),
            pricedItemCount: priced,
            unpricedItemCount: unpriced,
            totalKnownPurchaseRp: knownRp,
            coveragePct: totalItems > 0 ? Number(((priced * 100) / totalItems).toFixed(2)) : 0,
          };
        });
        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-08"],
          startMs,
          endMs,
          totalKnownPurchaseRp,
          suppliers,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getTopProductsDataset(actor, filter) {
      assertDesktopReportAccess(actor);
      const { startMs, endMs, shiftId } = parseDailyFilter(filter);
      const sortBy = filter.sortBy === "REVENUE" ? "REVENUE" : "UNITS";
      const rawLimit = filter.limit === undefined ? 20 : Number(filter.limit);
      if (!Number.isSafeInteger(rawLimit) || rawLimit <= 0 || rawLimit > 100) {
        throw new ValidationError("limit harus bilangan bulat antara 1 dan 100.", "limit");
      }
      const conditions = ["s.committed_at_ms >= ?", "s.committed_at_ms < ?"];
      const params: number[] = [startMs, endMs];
      if (shiftId !== null) {
        conditions.push("ca.shift_id = ?");
        params.push(shiftId);
      }
      params.push(rawLimit);
      const orderBy =
        sortBy === "REVENUE"
          ? "total_revenue_rp DESC, total_units DESC, si.product_id ASC"
          : "total_units DESC, total_revenue_rp DESC, si.product_id ASC";

      db.exec("BEGIN");
      try {
        const rows = db
          .prepare(
            `SELECT si.product_id AS product_id,
                    COALESCE(p.sku, MAX(si.sku_snapshot)) AS sku,
                    COALESCE(p.name, MAX(si.name_snapshot)) AS name,
                    SUM(si.quantity) AS total_units, SUM(si.line_total_rp) AS total_revenue_rp,
                    COUNT(DISTINCT s.id) AS sale_count
             FROM sale_items si
             JOIN sales s ON s.id = si.sale_id
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             LEFT JOIN products p ON p.id = si.product_id
             WHERE ${conditions.join(" AND ")}
             GROUP BY si.product_id
             ORDER BY ${orderBy}
             LIMIT ?`,
          )
          .all(...params) as Array<{
          product_id: number;
          sku: string;
          name: string;
          total_units: number;
          total_revenue_rp: number;
          sale_count: number;
        }>;
        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04"],
          startMs,
          endMs,
          sortBy,
          products: rows.map((r) => ({
            productId: Number(r.product_id),
            sku: String(r.sku),
            name: String(r.name),
            totalUnits: Number(r.total_units),
            totalRevenueRp: Number(r.total_revenue_rp),
            saleCount: Number(r.sale_count),
          })),
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getMembershipAllocationDataset(actor, filter = {}) {
      assertDesktopReportAccess(actor);
      const periodKey =
        typeof filter.periodKey === "string" && filter.periodKey.trim().length > 0
          ? filter.periodKey.trim()
          : null;
      if (!tableExists(db, "members") || !tableExists(db, "member_allocation_entries")) {
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-12", "BIZ-13", "BIZ-14", "BIZ-16"],
          periodKey,
          totalTopUpRp: 0,
          totalDebitRp: 0,
          totalBalanceRp: 0,
          rows: [],
        };
      }
      const where = periodKey ? "WHERE e.period_key = ?" : "";
      const params = periodKey ? [periodKey] : [];
      db.exec("BEGIN");
      try {
        const rows = db
          .prepare(
            `SELECT e.member_id, m.member_code, m.full_name, m.member_group, e.period_key,
                    COALESCE(SUM(CASE WHEN e.kind = 'TOP_UP' THEN e.delta_rp ELSE 0 END), 0) AS top_up_total_rp,
                    COALESCE(SUM(CASE WHEN e.kind = 'CHECKOUT_DEBIT' THEN -e.delta_rp ELSE 0 END), 0) AS debit_total_rp,
                    COALESCE(SUM(CASE WHEN e.kind = 'ADJUSTMENT' THEN e.delta_rp ELSE 0 END), 0) AS adjustment_total_rp,
                    COALESCE(SUM(e.delta_rp), 0) AS balance_rp
             FROM member_allocation_entries e
             JOIN members m ON m.id = e.member_id
             ${where}
             GROUP BY e.member_id, e.period_key
             ORDER BY e.period_key DESC, m.member_code ASC`,
          )
          .all(...params) as Array<{
          member_id: number;
          member_code: string;
          full_name: string;
          member_group: string;
          period_key: string;
          top_up_total_rp: number;
          debit_total_rp: number;
          adjustment_total_rp: number;
          balance_rp: number;
        }>;
        let totalTopUpRp = 0;
        let totalDebitRp = 0;
        let totalBalanceRp = 0;
        const mapped = rows.map((r) => {
          const topUp = Number(r.top_up_total_rp);
          const debit = Number(r.debit_total_rp);
          const bal = Number(r.balance_rp);
          totalTopUpRp += topUp;
          totalDebitRp += debit;
          totalBalanceRp += bal;
          return {
            memberId: Number(r.member_id),
            memberCode: String(r.member_code),
            fullName: String(r.full_name),
            memberGroup: String(r.member_group),
            periodKey: String(r.period_key),
            topUpTotalRp: topUp,
            debitTotalRp: debit,
            adjustmentTotalRp: Number(r.adjustment_total_rp),
            balanceRp: bal,
          };
        });
        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-12", "BIZ-13", "BIZ-14", "BIZ-16"],
          periodKey,
          totalTopUpRp,
          totalDebitRp,
          totalBalanceRp,
          rows: mapped,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getReceivablesDataset(actor, filter = {}) {
      assertDesktopReportAccess(actor);
      const periodKey =
        typeof filter.periodKey === "string" && filter.periodKey.trim().length > 0
          ? filter.periodKey.trim()
          : null;
      if (!tableExists(db, "members") || !tableExists(db, "member_receivable_entries")) {
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-12", "BIZ-15", "BIZ-16"],
          periodKey,
          totalCreditAddedRp: 0,
          totalCashRepaidRp: 0,
          totalNonCashRepaidRp: 0,
          totalOutstandingRp: 0,
          rows: [],
        };
      }
      const where = periodKey ? "WHERE e.period_key = ?" : "";
      const having = filter.onlyOutstanding === true ? "HAVING SUM(e.delta_rp) > 0" : "";
      const params = periodKey ? [periodKey] : [];
      db.exec("BEGIN");
      try {
        const rows = db
          .prepare(
            `SELECT e.member_id, m.member_code, m.full_name, m.member_group, e.period_key,
                    COALESCE(SUM(CASE WHEN e.kind = 'CREDIT_SALE' THEN e.delta_rp ELSE 0 END), 0) AS credit_added_rp,
                    COALESCE(SUM(CASE WHEN e.kind = 'REPAYMENT' AND e.payment_channel = 'CASH' THEN -e.delta_rp ELSE 0 END), 0) AS cash_repaid_rp,
                    COALESCE(SUM(CASE WHEN (e.kind = 'REPAYMENT' AND e.payment_channel != 'CASH') OR e.kind = 'SALARY_DEDUCTION_SETTLEMENT' THEN -e.delta_rp ELSE 0 END), 0) AS non_cash_repaid_rp,
                    COALESCE(SUM(e.delta_rp), 0) AS outstanding_rp
             FROM member_receivable_entries e
             JOIN members m ON m.id = e.member_id
             ${where}
             GROUP BY e.member_id, e.period_key
             ${having}
             ORDER BY e.period_key DESC, m.member_code ASC`,
          )
          .all(...params) as Array<{
          member_id: number;
          member_code: string;
          full_name: string;
          member_group: string;
          period_key: string;
          credit_added_rp: number;
          cash_repaid_rp: number;
          non_cash_repaid_rp: number;
          outstanding_rp: number;
        }>;
        let totalCreditAddedRp = 0;
        let totalCashRepaidRp = 0;
        let totalNonCashRepaidRp = 0;
        let totalOutstandingRp = 0;
        const mapped = rows.map((r) => {
          const credit = Number(r.credit_added_rp);
          const cashRepaid = Number(r.cash_repaid_rp);
          const nonCashRepaid = Number(r.non_cash_repaid_rp);
          const outstanding = Number(r.outstanding_rp);
          totalCreditAddedRp += credit;
          totalCashRepaidRp += cashRepaid;
          totalNonCashRepaidRp += nonCashRepaid;
          totalOutstandingRp += outstanding;
          return {
            memberId: Number(r.member_id),
            memberCode: String(r.member_code),
            fullName: String(r.full_name),
            memberGroup: String(r.member_group),
            periodKey: String(r.period_key),
            creditAddedRp: credit,
            cashRepaidRp: cashRepaid,
            nonCashRepaidRp: nonCashRepaid,
            outstandingRp: outstanding,
          };
        });
        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-12", "BIZ-15", "BIZ-16"],
          periodKey,
          totalCreditAddedRp,
          totalCashRepaidRp,
          totalNonCashRepaidRp,
          totalOutstandingRp,
          rows: mapped,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getOperationalFinanceDataset(actor, filter) {
      assertDesktopReportAccess(actor);
      const { startMs, endMs, shiftId } = parseDailyFilter(filter);
      const saleConditions = ["s.committed_at_ms >= ?", "s.committed_at_ms < ?"];
      const saleParams: number[] = [startMs, endMs];
      if (shiftId !== null) {
        saleConditions.push("ca.shift_id = ?");
        saleParams.push(shiftId);
      }

      db.exec("BEGIN");
      try {
        const payAgg = db
          .prepare(
            `SELECT
               COALESCE(SUM(CASE WHEN p.method_code = 'CASH' THEN p.amount_rp ELSE 0 END), 0) AS cash_sales_rp,
               COALESCE(SUM(CASE WHEN p.method_code = 'QRIS_MANUAL' THEN p.amount_rp ELSE 0 END), 0) AS qris_manual_rp
             FROM sales s
             JOIN checkout_attempts ca ON ca.attempt_key = s.attempt_key
             JOIN payments p ON p.sale_id = s.id
             WHERE ${saleConditions.join(" AND ")}`,
          )
          .get(...saleParams) as { cash_sales_rp: number; qris_manual_rp: number };

        const hasCashMovements = tableExists(db, "cash_movements");
        const hasAllocEntries = tableExists(db, "member_allocation_entries");
        const hasRecvEntries = tableExists(db, "member_receivable_entries");

        let operationalCashInRp = 0;
        let operationalCashOutRp = 0;
        let supplierCashOutRp = 0;
        if (hasCashMovements) {
          const cmCond = ["cm.recorded_at_ms >= ?", "cm.recorded_at_ms < ?"];
          const cmParams: number[] = [startMs, endMs];
          if (shiftId !== null) {
            cmCond.push("cm.shift_id = ?");
            cmParams.push(shiftId);
          }
          // Pelunasan piutang tunai dicatat di cash_movements (OPERATIONAL CASH_IN) dan dirujuk oleh
          // member_receivable_entries.cash_movement_id; kecualikan dari op_in agar tidak dihitung ganda.
          const opInCondition = hasRecvEntries
            ? `cm.direction = 'CASH_IN' AND cm.category = 'OPERATIONAL' AND NOT EXISTS (SELECT 1 FROM member_receivable_entries mre WHERE mre.cash_movement_id = cm.id)`
            : `cm.direction = 'CASH_IN' AND cm.category = 'OPERATIONAL'`;
          const cmAgg = db
            .prepare(
              `SELECT
                 COALESCE(SUM(CASE WHEN ${opInCondition} THEN cm.amount_rp ELSE 0 END), 0) AS op_in,
                 COALESCE(SUM(CASE WHEN cm.direction = 'CASH_OUT' AND cm.category = 'OPERATIONAL' THEN cm.amount_rp ELSE 0 END), 0) AS op_out,
                 COALESCE(SUM(CASE WHEN cm.direction = 'CASH_OUT' AND cm.category = 'SUPPLIER_PAYMENT' THEN cm.amount_rp ELSE 0 END), 0) AS sup_out
               FROM cash_movements cm WHERE ${cmCond.join(" AND ")}`,
            )
            .get(...cmParams) as { op_in: number; op_out: number; sup_out: number };
          operationalCashInRp = Number(cmAgg.op_in);
          operationalCashOutRp = Number(cmAgg.op_out);
          supplierCashOutRp = Number(cmAgg.sup_out);
        }

        let allocationUsedRp = 0;
        if (hasAllocEntries) {
          const allocSql =
            shiftId === null
              ? `SELECT COALESCE(SUM(CASE WHEN e.kind = 'CHECKOUT_DEBIT' THEN -e.delta_rp ELSE 0 END), 0) AS alloc_used
                 FROM member_allocation_entries e
                 WHERE e.created_at_ms >= ? AND e.created_at_ms < ?`
              : `SELECT COALESCE(SUM(CASE WHEN e.kind = 'CHECKOUT_DEBIT' THEN -e.delta_rp ELSE 0 END), 0) AS alloc_used
                 FROM member_allocation_entries e
                 JOIN checkout_attempts ca ON ca.attempt_key = e.attempt_key
                 WHERE e.created_at_ms >= ? AND e.created_at_ms < ? AND ca.shift_id = ?`;
          const allocParams = shiftId === null ? [startMs, endMs] : [startMs, endMs, shiftId];
          const allocAgg = db.prepare(allocSql).get(...allocParams) as { alloc_used: number };
          allocationUsedRp = Number(allocAgg.alloc_used);
        }

        let creditChargedRp = 0;
        let cashReceivableRepaidRp = 0;
        let bankRepaidRp = 0;
        let salaryDeductionRp = 0;
        if (hasRecvEntries) {
          const recvParams: number[] = [startMs, endMs];
          let recvJoin = "LEFT JOIN checkout_attempts ca ON ca.attempt_key = e.attempt_key";
          let shiftClause = "";
          if (shiftId !== null) {
            if (hasCashMovements) {
              recvJoin += " LEFT JOIN cash_movements cm ON cm.id = e.cash_movement_id";
              shiftClause = " AND (ca.shift_id = ? OR cm.shift_id = ?)";
              recvParams.push(shiftId, shiftId);
            } else {
              shiftClause = " AND ca.shift_id = ?";
              recvParams.push(shiftId);
            }
          }
          const recvAgg = db
            .prepare(
              `SELECT
                 COALESCE(SUM(CASE WHEN e.kind = 'CREDIT_SALE' THEN e.delta_rp ELSE 0 END), 0) AS credit_charged,
                 COALESCE(SUM(CASE WHEN e.kind = 'REPAYMENT' AND e.payment_channel = 'CASH' THEN -e.delta_rp ELSE 0 END), 0) AS cash_repaid,
                 COALESCE(SUM(CASE WHEN e.kind = 'REPAYMENT' AND e.payment_channel = 'BANK_PROOF_MANUAL' THEN -e.delta_rp ELSE 0 END), 0) AS bank_repaid,
                 COALESCE(SUM(CASE WHEN e.kind = 'SALARY_DEDUCTION_SETTLEMENT' THEN -e.delta_rp ELSE 0 END), 0) AS salary_repaid
               FROM member_receivable_entries e
               ${recvJoin}
               WHERE e.created_at_ms >= ? AND e.created_at_ms < ?${shiftClause}`,
            )
            .get(...recvParams) as {
            credit_charged: number;
            cash_repaid: number;
            bank_repaid: number;
            salary_repaid: number;
          };
          creditChargedRp = Number(recvAgg.credit_charged);
          cashReceivableRepaidRp = Number(recvAgg.cash_repaid);
          bankRepaidRp = Number(recvAgg.bank_repaid);
          salaryDeductionRp = Number(recvAgg.salary_repaid);
        }

        const cashSalesRp = Number(payAgg.cash_sales_rp);
        const netPhysicalCashFlowRp =
          cashSalesRp +
          cashReceivableRepaidRp +
          operationalCashInRp -
          operationalCashOutRp -
          supplierCashOutRp;

        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-09", "BIZ-17"],
          startMs,
          endMs,
          physicalCash: {
            cashSalesRp,
            cashReceivableRepaidRp,
            operationalCashInRp,
            operationalCashOutRp,
            supplierCashOutRp,
            netPhysicalCashFlowRp,
          },
          nonCash: {
            qrisManualRp: Number(payAgg.qris_manual_rp),
            allocationUsedRp,
            creditChargedRp,
            bankRepaidRp,
            salaryDeductionRp,
          },
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },

    getShiftDepositsDataset(actor, filter) {
      assertDesktopReportAccess(actor);
      const { startMs, endMs, shiftId } = parseDailyFilter(filter);
      const hasCashMovements = tableExists(db, "cash_movements");
      const conditions = ["sh.opened_at_ms >= ?", "sh.opened_at_ms < ?"];
      const params: number[] = [startMs, endMs];
      if (shiftId !== null) {
        conditions.push("sh.id = ?");
        params.push(shiftId);
      }

      db.exec("BEGIN");
      try {
        const rows = db
          .prepare(
            `SELECT sh.id AS shift_id, u.username AS cashier_username, sh.opened_at_ms, sh.closed_at_ms,
                    sh.opening_cash_rp, sc.declared_cash_rp, sc.variance_rp, sc.variance_note,
                    (SELECT amount_rp FROM shift_closing_totals WHERE shift_id = sh.id AND method_code = 'CASH') AS saved_cash_total_rp,
                    (SELECT amount_rp FROM shift_closing_totals WHERE shift_id = sh.id AND method_code = 'QRIS_MANUAL') AS saved_qris_total_rp
             FROM shifts sh
             LEFT JOIN users u ON u.id = sh.cashier_id
             LEFT JOIN shift_closings sc ON sc.shift_id = sh.id
             WHERE ${conditions.join(" AND ")}
             ORDER BY sh.opened_at_ms DESC, sh.id DESC`,
          )
          .all(...params) as Array<{
          shift_id: number;
          cashier_username: string | null;
          opened_at_ms: number;
          closed_at_ms: number | null;
          opening_cash_rp: number;
          declared_cash_rp: number | null;
          variance_rp: number | null;
          variance_note: string | null;
          saved_cash_total_rp: number | null;
          saved_qris_total_rp: number | null;
        }>;
        const cmStmt = hasCashMovements
          ? db.prepare(
              `SELECT
                 COALESCE(SUM(CASE WHEN direction = 'CASH_IN' AND category = 'OPERATIONAL' THEN amount_rp ELSE 0 END), 0) AS op_in,
                 COALESCE(SUM(CASE WHEN direction = 'CASH_OUT' AND category = 'OPERATIONAL' THEN amount_rp ELSE 0 END), 0) AS op_out,
                 COALESCE(SUM(CASE WHEN direction = 'CASH_OUT' AND category = 'SUPPLIER_PAYMENT' THEN amount_rp ELSE 0 END), 0) AS sup_out
               FROM cash_movements WHERE shift_id = ?`,
            )
          : null;
        const shifts: ShiftDepositRow[] = rows.map((r) => {
          const cm = cmStmt
            ? (cmStmt.get(r.shift_id) as { op_in: number; op_out: number; sup_out: number })
            : { op_in: 0, op_out: 0, sup_out: 0 };
          return {
            shiftId: Number(r.shift_id),
            cashierUsername: r.cashier_username,
            openedAtMs: Number(r.opened_at_ms),
            closedAtMs: r.closed_at_ms === null ? null : Number(r.closed_at_ms),
            openingCashRp: Number(r.opening_cash_rp),
            savedCashTotalRp: r.saved_cash_total_rp === null ? null : Number(r.saved_cash_total_rp),
            savedQrisTotalRp: r.saved_qris_total_rp === null ? null : Number(r.saved_qris_total_rp),
            declaredCashRp: r.declared_cash_rp === null ? null : Number(r.declared_cash_rp),
            varianceRp: r.variance_rp === null ? null : Number(r.variance_rp),
            varianceNote: r.variance_note,
            operationalCashInRp: Number(cm.op_in),
            operationalCashOutRp: Number(cm.op_out),
            supplierCashOutRp: Number(cm.sup_out),
          };
        });
        db.exec("COMMIT");
        return {
          candidateStatus: "CANDIDATE_PENDING_BIZ",
          pendingBiz: ["BIZ-04", "BIZ-17"],
          startMs,
          endMs,
          shifts,
        };
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    },
  };
}

function tableExists(db: DatabaseSync, name: string): boolean {
  const row = db
    .prepare("SELECT 1 AS found FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(name) as { found?: number } | undefined;
  return Boolean(row?.found);
}

function assertDesktopReportAccess(actor: SessionUser): void {
  if (actor.role !== "ADMIN") {
    throw new ForbiddenError("Dataset laporan desktop hanya untuk ADMIN.");
  }
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_04_APPROVED !== "1") {
    throw new ForbiddenError(
      "Dataset laporan desktop kandidat (V2-WP-040) dinonaktifkan pada profil operasional sampai BIZ-04..17 disahkan tertulis.",
    );
  }
}

export type MemberBillingSummaryRow = {
  memberId: number;
  memberCode: string;
  fullName: string;
  memberGroup: string;
  periodKey: string;
  creditTotalRp: number;
  repaymentTotalRp: number;
  salaryDeductionTotalRp: number;
  cashRepaidRp: number;
  outstandingRp: number;
};

/**
 * Rekap tagihan piutang kandidat per member & periode (V2-WP-033, V2-TASK-123).
 * Memisahkan tagihan piutang dari penerimaan kas dan tidak memuat PII sensitif.
 */
export function queryMemberBillingSummary(
  db: DatabaseSync,
  actor: SessionUser,
  filter: { memberId?: number; periodKey?: string; onlyOutstanding?: boolean } = {},
): MemberBillingSummaryRow[] {
  if (actor.role !== "ADMIN" && actor.role !== "CASHIER") {
    throw new ForbiddenError("Hanya ADMIN atau CASHIER yang boleh melihat rekap tagihan member.");
  }
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_15_APPROVED !== "1") {
    throw new ForbiddenError(
      "Rekap tagihan member kandidat (V2-WP-033) dinonaktifkan pada profil operasional sampai BIZ-12..16 disahkan tertulis.",
    );
  }
  const hasTables = db
    .prepare(
      `SELECT COUNT(*) AS n FROM sqlite_master
       WHERE type = 'table' AND name IN ('members', 'member_receivable_entries')`,
    )
    .get() as { n: number };
  if (Number(hasTables.n) < 2) {
    return [];
  }

  const conditions: string[] = [];
  const params: Array<string | number> = [];
  if (filter.memberId !== undefined) {
    if (!Number.isInteger(filter.memberId) || filter.memberId <= 0) {
      throw new ValidationError("memberId tidak valid.");
    }
    conditions.push("e.member_id = ?");
    params.push(filter.memberId);
  }
  if (filter.periodKey !== undefined && filter.periodKey.trim().length > 0) {
    conditions.push("e.period_key = ?");
    params.push(filter.periodKey.trim());
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const havingClause = filter.onlyOutstanding === true ? "HAVING SUM(e.delta_rp) > 0" : "";

  const rows = db
    .prepare(
      `SELECT
         e.member_id,
         m.member_code,
         m.full_name,
         m.member_group,
         e.period_key,
         COALESCE(SUM(CASE WHEN e.kind = 'CREDIT_SALE' THEN e.delta_rp ELSE 0 END), 0) AS credit_total_rp,
         COALESCE(SUM(CASE WHEN e.kind = 'REPAYMENT' THEN -e.delta_rp ELSE 0 END), 0) AS repayment_total_rp,
         COALESCE(SUM(CASE WHEN e.kind = 'SALARY_DEDUCTION_SETTLEMENT' THEN -e.delta_rp ELSE 0 END), 0) AS salary_deduction_total_rp,
         COALESCE(SUM(CASE WHEN e.kind = 'REPAYMENT' AND e.payment_channel = 'CASH' THEN -e.delta_rp ELSE 0 END), 0) AS cash_repaid_rp,
         COALESCE(SUM(e.delta_rp), 0) AS outstanding_rp
       FROM member_receivable_entries e
       JOIN members m ON m.id = e.member_id
       ${whereClause}
       GROUP BY e.member_id, e.period_key
       ${havingClause}
       ORDER BY e.period_key DESC, m.member_code ASC`,
    )
    .all(...params) as Array<{
    member_id: number;
    member_code: string;
    full_name: string;
    member_group: string;
    period_key: string;
    credit_total_rp: number;
    repayment_total_rp: number;
    salary_deduction_total_rp: number;
    cash_repaid_rp: number;
    outstanding_rp: number;
  }>;

  return rows.map((row) => ({
    memberId: Number(row.member_id),
    memberCode: String(row.member_code),
    fullName: String(row.full_name),
    memberGroup: String(row.member_group),
    periodKey: String(row.period_key),
    creditTotalRp: Number(row.credit_total_rp),
    repaymentTotalRp: Number(row.repayment_total_rp),
    salaryDeductionTotalRp: Number(row.salary_deduction_total_rp),
    cashRepaidRp: Number(row.cash_repaid_rp),
    outstandingRp: Number(row.outstanding_rp),
  }));
}
