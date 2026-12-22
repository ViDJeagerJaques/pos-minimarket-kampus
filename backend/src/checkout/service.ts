import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import {
  canonicalCheckoutPayload,
  CHECKOUT_HASH_VERSION,
  type CheckoutPaymentMethod,
} from "../../../shared/checkoutHash.ts";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import { writeAuthAudit } from "../auth/audit.ts";
import type { SessionUser } from "../auth/session.ts";
import { getStockBalance, resolveIdentityStockImpact } from "../inventory/ledger.ts";
import { ensureShiftCashTables, recordShiftReceivableCashIn } from "../shift/service.ts";
import { writeCheckoutAudit } from "./audit.ts";
import {
  AttemptAbandonedError,
  CheckoutError,
  IdempotencyConflictError,
  InsufficientStockError,
  NotFoundError,
  PriceChangedError,
  ShiftNotActiveError,
  ValidationError,
} from "./errors.ts";
import type {
  CheckoutQuote,
  CheckoutQuoteItem,
  CheckoutStatusResult,
  CommitCheckoutInput,
  CommitCheckoutResult,
  CommittedPaymentSummary,
  EdcManualPaymentInput,
  LineDiscountInput,
  PrepareCheckoutInput,
  PrepareCheckoutResult,
  SplitPaymentInput,
  SplitPaymentResult,
  ValidatedEdcManualPayment,
  ValidatedLineDiscount,
} from "./types.ts";

export type CheckoutService = {
  prepare(actor: SessionUser, input: PrepareCheckoutInput): PrepareCheckoutResult;
  commit(actor: SessionUser, input: CommitCheckoutInput): CommitCheckoutResult;
  getStatus(actor: SessionUser, attemptKey: unknown): CheckoutStatusResult;
};

type AttemptRow = {
  attempt_key: string;
  shift_id: number;
  cashier_id: number;
  request_hash: Uint8Array;
  prepared_at_ms: number;
  abandoned_at_ms: number | null;
};

type SaleRow = {
  id: number;
  sale_no: string;
  attempt_key: string;
  committed_at_ms: number;
  total_rp: number;
};

type PaymentRow = {
  method_code: string;
  amount_rp: number;
  evidence_ref: string | null;
  verified_by: number | null;
  verified_at_ms: number | null;
};

const HEX_SHA256_PATTERN = /^[0-9a-f]{64}$/;
const MAX_ATTEMPT_KEY_LENGTH = 128;

function assertAttemptKey(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("attemptKey wajib berupa teks.", "attemptKey");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_ATTEMPT_KEY_LENGTH) {
    throw new ValidationError(
      `attemptKey harus 1-${MAX_ATTEMPT_KEY_LENGTH} karakter.`,
      "attemptKey",
    );
  }
  return trimmed;
}

function assertPositiveInt(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new ValidationError(`${field} harus bilangan bulat positif.`, field);
  }
  return value;
}

function assertNonNegativeInt(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new ValidationError(`${field} harus bilangan bulat non-negatif.`, field);
  }
  return value;
}

function assertRequestHash(value: unknown): string {
  if (typeof value !== "string" || !HEX_SHA256_PATTERN.test(value)) {
    throw new ValidationError("requestHash harus hex SHA-256 64 karakter huruf kecil.", "requestHash");
  }
  return value;
}

function assertPaymentMethod(value: unknown, field = "payment.method"): CheckoutPaymentMethod {
  if (value !== "CASH" && value !== "QRIS_MANUAL") {
    throw new ValidationError("Metode pembayaran hanya mendukung CASH atau QRIS_MANUAL.", field);
  }
  return value;
}

function parsePrepareItems(raw: unknown): Array<{ productId: number; quantity: number }> {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ValidationError("items wajib berisi minimal satu item.", "items");
  }
  const seen = new Set<number>();
  const parsed: Array<{ productId: number; quantity: number }> = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      throw new ValidationError("Setiap item harus objek { productId, quantity }.", "items");
    }
    const obj = entry as Record<string, unknown>;
    if (
      obj.unitPriceRp !== undefined ||
      obj.priceRp !== undefined ||
      obj.lineTotalRp !== undefined ||
      obj.discountRp !== undefined ||
      obj.discountPercent !== undefined
    ) {
      throw new ValidationError(
        "Harga dan diskon item checkout hanya dihitung server; override klien ditolak (GAP-V2-001).",
        "items",
      );
    }
    const productId = assertPositiveInt(obj.productId, "items.productId");
    if (seen.has(productId)) {
      throw new ValidationError(`productId ganda di dalam keranjang: ${productId}.`, "items");
    }
    seen.add(productId);
    const quantity = assertPositiveInt(obj.quantity, "items.quantity");
    parsed.push({ productId, quantity });
  }
  parsed.sort((a, b) => a.productId - b.productId);
  return parsed;
}

type ParsedPaymentConfirmation =
  | { method: "CASH"; cashReceivedRp: number }
  | { method: "QRIS_MANUAL"; merchantConfirmed: true; confirmedAmountRp: number; evidenceRef: string | null };

function parsePaymentConfirmation(raw: unknown): ParsedPaymentConfirmation {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new ValidationError("paymentConfirmation wajib berupa objek.", "paymentConfirmation");
  }
  const obj = raw as Record<string, unknown>;
  const method = assertPaymentMethod(obj.method, "paymentConfirmation.method");
  if (method === "CASH") {
    const cashReceivedRp = assertNonNegativeInt(
      obj.cashReceivedRp,
      "paymentConfirmation.cashReceivedRp",
    );
    return { method: "CASH", cashReceivedRp };
  }
  if (obj.merchantConfirmed !== true) {
    throw new ValidationError(
      "QRIS manual memerlukan merchantConfirmed=true setelah kasir memeriksa aplikasi merchant.",
      "paymentConfirmation.merchantConfirmed",
    );
  }
  const confirmedAmountRp = assertNonNegativeInt(
    obj.confirmedAmountRp,
    "paymentConfirmation.confirmedAmountRp",
  );
  const evidenceRef =
    typeof obj.evidenceRef === "string" && obj.evidenceRef.trim().length > 0
      ? obj.evidenceRef.trim().slice(0, 120)
      : null;
  return {
    method: "QRIS_MANUAL",
    merchantConfirmed: true,
    confirmedAmountRp,
    evidenceRef,
  };
}

export function computeCheckoutHash(quote: CheckoutQuote): { hex: string; bytes: Buffer } {
  const canonical = canonicalCheckoutPayload({
    version: CHECKOUT_HASH_VERSION,
    cashierId: quote.cashierId,
    shiftId: quote.shiftId,
    items: quote.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPriceRp: item.unitPriceRp,
      lineTotalRp: item.lineTotalRp,
    })),
    totalRp: quote.totalRp,
    paymentMethod: quote.payment.method,
  });
  const bytes = createHash("sha256").update(canonical, "utf8").digest();
  return { hex: bytes.toString("hex"), bytes };
}

export function createCheckoutService(
  db: DatabaseSync,
  deps: { now?: () => number } = {},
): CheckoutService {
  const now = deps.now ?? (() => Date.now());

  function withImmediateTransaction<T>(fn: () => T): T {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch {
        // abaikan error rollback sekunder
      }
      throw error;
    }
  }

  function assertActiveUser(actor: SessionUser): { id: number; role: string } {
    const row = db
      .prepare("SELECT id, role, active FROM users WHERE id = ?")
      .get(actor.userId) as { id: number; role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1) {
      throw new AuthRequiredError("Sesi pengguna tidak lagi valid.");
    }
    return { id: Number(row.id), role: String(row.role) };
  }

  function assertActiveCashier(actor: SessionUser): void {
    const row = assertActiveUser(actor);
    if (row.role !== "CASHIER") {
      throw new ForbiddenError("Hanya CASHIER yang boleh memproses checkout.");
    }
  }

  function loadCommittedResult(attempt: AttemptRow): CommitCheckoutResult | null {
    const sale = db
      .prepare(
        "SELECT id, sale_no, attempt_key, committed_at_ms, total_rp FROM sales WHERE attempt_key = ?",
      )
      .get(attempt.attempt_key) as SaleRow | undefined;
    if (!sale) {
      return null;
    }
    const paymentRows = db
      .prepare(
        "SELECT method_code, amount_rp, evidence_ref, verified_by, verified_at_ms FROM payments WHERE sale_id = ? ORDER BY id",
      )
      .all(sale.id) as PaymentRow[];
    // V2-WP-032 & V2-WP-033: cek debit alokasi & piutang kredit terpisah (jika ada) untuk rekonsiliasi.
    const hasAllocTable = db
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'member_allocation_entries'",
      )
      .get();
    const allocDebitRow = hasAllocTable
      ? (db
          .prepare(
            "SELECT delta_rp FROM member_allocation_entries WHERE attempt_key = ? AND kind = 'CHECKOUT_DEBIT'",
          )
          .get(attempt.attempt_key) as { delta_rp: number } | undefined)
      : undefined;
    const allocationDebitedRp = allocDebitRow ? -Number(allocDebitRow.delta_rp) : 0;
    const hasRecvTable = db
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'member_receivable_entries'",
      )
      .get();
    const recvChargeRow = hasRecvTable
      ? (db
          .prepare(
            "SELECT delta_rp FROM member_receivable_entries WHERE attempt_key = ? AND kind = 'CREDIT_SALE'",
          )
          .get(attempt.attempt_key) as { delta_rp: number } | undefined)
      : undefined;
    const creditChargedRp = recvChargeRow ? Number(recvChargeRow.delta_rp) : 0;
    if (paymentRows.length === 0 && allocationDebitedRp === 0 && creditChargedRp === 0) {
      throw new CheckoutError("CONFLICT", 500, "Data pembayaran untuk penjualan tersimpan tidak lengkap.");
    }
    // NEG-01 & NEG-02: baca seluruh baris pembayaran (tanpa LIMIT 1) dan pastikan SUM(amount_rp) + alokasi + kredit === sales.total_rp.
    const totalPaidRp = paymentRows.reduce((acc, row) => acc + Number(row.amount_rp), 0);
    if (totalPaidRp + allocationDebitedRp + creditChargedRp !== Number(sale.total_rp)) {
      throw new CheckoutError(
        "CONFLICT",
        500,
        "Total pembayaran tersimpan tidak sama dengan total penjualan.",
      );
    }
    const quoteSummaryRow = db
      .prepare(
        "SELECT cash_received_rp, change_rp FROM checkout_attempt_quotes WHERE attempt_key = ?",
      )
      .get(attempt.attempt_key) as
      | { cash_received_rp: number | null; change_rp: number | null }
      | undefined;
    const cashReceivedRp =
      quoteSummaryRow?.cash_received_rp === null || quoteSummaryRow?.cash_received_rp === undefined
        ? null
        : Number(quoteSummaryRow.cash_received_rp);
    const payments: CommittedPaymentSummary[] = paymentRows.map((row) => {
      const rowMethod = row.method_code as CheckoutPaymentMethod;
      const rowChange =
        rowMethod === "CASH"
          ? quoteSummaryRow?.change_rp === null || quoteSummaryRow?.change_rp === undefined
            ? null
            : Number(quoteSummaryRow.change_rp)
          : 0;
      return {
        method: rowMethod,
        amountRp: Number(row.amount_rp),
        cashReceivedRp: rowMethod === "CASH" ? cashReceivedRp : null,
        changeRp: rowChange,
        verifiedBy: row.verified_by === null ? null : Number(row.verified_by),
        verifiedAtMs: row.verified_at_ms === null ? null : Number(row.verified_at_ms),
        evidenceRef: row.evidence_ref,
      };
    });
    const payment: CommittedPaymentSummary =
      payments[0] ?? {
        method: "CASH",
        amountRp: 0,
        cashReceivedRp: 0,
        changeRp: 0,
        verifiedBy: null,
        verifiedAtMs: null,
        evidenceRef: null,
      };
    const qrisRow = payments.find(
      (p) => p.method === "QRIS_MANUAL" && p.verifiedBy !== null && p.verifiedAtMs !== null,
    );
    return {
      saleId: Number(sale.id),
      saleNo: String(sale.sale_no),
      attemptKey: String(sale.attempt_key),
      requestHash: Buffer.from(attempt.request_hash).toString("hex"),
      status: "COMMITTED",
      totalRp: Number(sale.total_rp),
      committedAtMs: Number(sale.committed_at_ms),
      payment,
      ...(payments.length > 1 ? { payments } : {}),
      ...(qrisRow
        ? {
            qrisVerification: {
              status: "verified" as const,
              verifiedBy: qrisRow.verifiedBy!,
              verifiedAtMs: qrisRow.verifiedAtMs!,
            },
          }
        : {}),
    };
  }

  function loadStoredQuote(attemptKey: string): CheckoutQuote | null {
    const row = db
      .prepare("SELECT quote_json FROM checkout_attempt_quotes WHERE attempt_key = ?")
      .get(attemptKey) as { quote_json: string } | undefined;
    if (!row) {
      return null;
    }
    return JSON.parse(row.quote_json) as CheckoutQuote;
  }

  return {
    prepare(actor, input) {
      if (actor.role !== "CASHIER") {
        throw new ForbiddenError("Hanya CASHIER yang boleh menyiapkan checkout.");
      }
      const rawInput = input as Record<string, unknown> | undefined;
      if (
        rawInput &&
        (rawInput.totalRp !== undefined ||
          rawInput.clientTotalRp !== undefined ||
          rawInput.discountRp !== undefined ||
          rawInput.promoCode !== undefined)
      ) {
        throw new ValidationError(
          "Total dan diskon checkout hanya dihitung server; otorisasi server wajib (GAP-V2-001).",
          "totalRp",
        );
      }
      const attemptKey = assertAttemptKey(input?.attemptKey);
      const shiftId = assertPositiveInt(input?.shiftId, "shiftId");
      const requestedItems = parsePrepareItems(input?.items);
      const paymentObj =
        typeof input?.payment === "object" && input.payment !== null && !Array.isArray(input.payment)
          ? (input.payment as Record<string, unknown>)
          : null;
      if (!paymentObj) {
        throw new ValidationError("payment wajib berupa objek { method }.", "payment");
      }
      const paymentMethod = assertPaymentMethod(paymentObj.method, "payment.method");

      return withImmediateTransaction(() => {
        assertActiveCashier(actor);

        const existingAttempt = db
          .prepare(
            `SELECT attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms, abandoned_at_ms
             FROM checkout_attempts WHERE attempt_key = ?`,
          )
          .get(attemptKey) as AttemptRow | undefined;

        if (existingAttempt) {
          if (Number(existingAttempt.cashier_id) !== actor.userId) {
            throw new ForbiddenError("Akses attemptKey ditolak.");
          }
          if (existingAttempt.abandoned_at_ms !== null) {
            throw new AttemptAbandonedError();
          }
          const committed = loadCommittedResult(existingAttempt);
          if (committed) {
            throw new IdempotencyConflictError(
              "attemptKey sudah di-commit. Gunakan GET /checkouts/:attemptKey untuk memeriksa hasil.",
            );
          }
          const storedQuote = loadStoredQuote(attemptKey);
          const intentMatches =
            storedQuote !== null &&
            storedQuote.shiftId === shiftId &&
            storedQuote.payment.method === paymentMethod &&
            storedQuote.items.length === requestedItems.length &&
            storedQuote.items.every(
              (item, index) =>
                item.productId === requestedItems[index]!.productId &&
                item.quantity === requestedItems[index]!.quantity,
            );
          if (!intentMatches || storedQuote === null) {
            throw new IdempotencyConflictError();
          }
          return {
            attemptKey,
            requestHash: Buffer.from(existingAttempt.request_hash).toString("hex"),
            status: "PREPARED",
            quote: storedQuote,
          };
        }

        const shift = db
          .prepare("SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?")
          .get(shiftId) as { id: number; cashier_id: number; closed_at_ms: number | null } | undefined;
        if (!shift || Number(shift.cashier_id) !== actor.userId || shift.closed_at_ms !== null) {
          throw new ShiftNotActiveError();
        }

        const quoteItems: CheckoutQuoteItem[] = [];
        let totalRp = 0;

        for (const item of requestedItems) {
          const product = db
            .prepare("SELECT id, sku, name, price_rp, active FROM products WHERE id = ?")
            .get(item.productId) as
            | { id: number; sku: string; name: string; price_rp: number; active: number }
            | undefined;
          if (!product) {
            throw new NotFoundError(`Produk ${item.productId} tidak ditemukan.`);
          }
          if (Number(product.active) !== 1) {
            throw new ValidationError(`Produk "${product.sku}" tidak aktif.`, "items");
          }
          const balance = getStockBalance(db, item.productId);
          const onHand = balance?.onHand ?? 0;
          if (onHand < item.quantity) {
            throw new InsufficientStockError(
              `Stok "${product.sku}" tidak cukup: saldo ${onHand}, diminta ${item.quantity}.`,
            );
          }
          const unitPriceRp = Number(product.price_rp);
          const lineTotalRp = item.quantity * unitPriceRp;
          if (!Number.isSafeInteger(lineTotalRp)) {
            throw new ValidationError("Subtotal melebihi batas integer aman.", "items");
          }
          totalRp += lineTotalRp;
          if (!Number.isSafeInteger(totalRp)) {
            throw new ValidationError("Total belanja melebihi batas integer aman.", "items");
          }
          quoteItems.push({
            productId: Number(product.id),
            sku: String(product.sku),
            name: String(product.name),
            quantity: item.quantity,
            unitPriceRp,
            lineTotalRp,
          });
        }

        const quote: CheckoutQuote = {
          shiftId,
          cashierId: actor.userId,
          items: quoteItems,
          totalRp,
          payment: { method: paymentMethod },
        };
        const { hex: requestHash, bytes: hashBytes } = computeCheckoutHash(quote);

        const preparedAtMs = now();
        db.prepare(
          `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
           VALUES (?, ?, ?, ?, ?)`,
        ).run(attemptKey, shiftId, actor.userId, hashBytes, preparedAtMs);

        db.prepare(
          `INSERT INTO checkout_attempt_quotes (attempt_key, quote_json)
           VALUES (?, ?)`,
        ).run(attemptKey, JSON.stringify(quote));

        return {
          attemptKey,
          requestHash,
          status: "PREPARED",
          quote,
        };
      });
    },

    commit(actor, input) {
      if (actor.role !== "CASHIER") {
        throw new ForbiddenError("Hanya CASHIER yang boleh mengonfirmasi checkout.");
      }
      const attemptKey = assertAttemptKey(input?.attemptKey);
      const requestHash = assertRequestHash(input?.requestHash);
      const paymentConf = parsePaymentConfirmation(input?.paymentConfirmation);
      const requestHashBytes = Buffer.from(requestHash, "hex");

      return withImmediateTransaction(() => {
        assertActiveCashier(actor);

        const attempt = db
          .prepare(
            `SELECT attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms, abandoned_at_ms
             FROM checkout_attempts WHERE attempt_key = ?`,
          )
          .get(attemptKey) as AttemptRow | undefined;
        if (!attempt) {
          throw new NotFoundError("attemptKey checkout tidak ditemukan.");
        }
        if (Number(attempt.cashier_id) !== actor.userId) {
          throw new ForbiddenError("Akses attemptKey ditolak.");
        }
        if (Buffer.compare(Buffer.from(attempt.request_hash), requestHashBytes) !== 0) {
          throw new IdempotencyConflictError();
        }

        // Idempotency retry: jika sudah COMMITTED, kembalikan hasil asli
        // meskipun shift sudah ditutup (POS-04.01 / AGENTS.md §7).
        const committed = loadCommittedResult(attempt);
        if (committed) {
          if (committed.payment.method !== paymentConf.method) {
            throw new IdempotencyConflictError(
              "Metode pembayaran berbeda dengan transaksi yang sudah tersimpan.",
            );
          }
          return committed;
        }

        if (attempt.abandoned_at_ms !== null) {
          throw new AttemptAbandonedError();
        }

        const shift = db
          .prepare("SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?")
          .get(attempt.shift_id) as
          | { id: number; cashier_id: number; closed_at_ms: number | null }
          | undefined;
        if (
          !shift ||
          Number(shift.cashier_id) !== actor.userId ||
          shift.closed_at_ms !== null
        ) {
          throw new ShiftNotActiveError();
        }

        const quote = loadStoredQuote(attemptKey);
        if (!quote) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Snapshot quote checkout tidak ditemukan; lakukan prepare ulang.",
          );
        }
        if (quote.payment.method !== paymentConf.method) {
          throw new IdempotencyConflictError(
            "Metode pembayaran tidak sesuai dengan quote yang disiapkan.",
          );
        }
        const recomputed = computeCheckoutHash(quote);
        if (Buffer.compare(recomputed.bytes, Buffer.from(attempt.request_hash)) !== 0) {
          throw new IdempotencyConflictError();
        }

        // Validasi ulang setiap item: aktif, harga belum berubah, stok cukup.
        for (const item of quote.items) {
          const product = db
            .prepare("SELECT id, sku, name, price_rp, active FROM products WHERE id = ?")
            .get(item.productId) as
            | { id: number; sku: string; name: string; price_rp: number; active: number }
            | undefined;
          if (!product) {
            throw new NotFoundError(`Produk ${item.productId} tidak ditemukan.`);
          }
          if (Number(product.active) !== 1) {
            throw new CheckoutError("CONFLICT", 409, `Produk "${product.sku}" sudah dinonaktifkan.`);
          }
          if (Number(product.price_rp) !== item.unitPriceRp) {
            throw new PriceChangedError(
              `Harga "${product.sku}" berubah dari Rp${item.unitPriceRp} menjadi Rp${Number(product.price_rp)}. Buat quote baru.`,
            );
          }
          const balance = getStockBalance(db, item.productId);
          const onHand = balance?.onHand ?? 0;
          if (onHand < item.quantity) {
            throw new InsufficientStockError(
              `Stok "${product.sku}" tidak cukup: saldo ${onHand}, diminta ${item.quantity}.`,
            );
          }
        }

        // Validasi nominal pembayaran.
        let cashReceivedRp: number | null = null;
        let changeRp: number | null = null;
        let verifiedBy: number | null = null;
        let verifiedAtMs: number | null = null;
        const committedAtMs = now();

        if (paymentConf.method === "CASH") {
          if (paymentConf.cashReceivedRp < quote.totalRp) {
            throw new ValidationError(
              `Nominal tunai (${paymentConf.cashReceivedRp}) kurang dari total belanja (${quote.totalRp}).`,
              "paymentConfirmation.cashReceivedRp",
            );
          }
          cashReceivedRp = paymentConf.cashReceivedRp;
          changeRp = paymentConf.cashReceivedRp - quote.totalRp;
        } else {
          if (paymentConf.confirmedAmountRp !== quote.totalRp) {
            throw new ValidationError(
              `Nominal konfirmasi QRIS (${paymentConf.confirmedAmountRp}) tidak sama dengan total belanja (${quote.totalRp}).`,
              "paymentConfirmation.confirmedAmountRp",
            );
          }
          changeRp = 0;
          verifiedBy = actor.userId;
          verifiedAtMs = committedAtMs;
        }

        const nextSeqRow = db
          .prepare("SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM sales")
          .get() as { next_id: number };
        const saleNo = `S-${String(Number(nextSeqRow.next_id)).padStart(6, "0")}`;

        const saleInsert = db
          .prepare(
            `INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp)
             VALUES (?, ?, ?, ?)`,
          )
          .run(saleNo, attemptKey, committedAtMs, quote.totalRp);
        const saleId = Number(saleInsert.lastInsertRowid);

        const insertItem = db.prepare(
          `INSERT INTO sale_items
             (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        );
        const insertMovement = db.prepare(
          `INSERT INTO inventory_movements
             (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
           VALUES (?, 'SALE', ?, ?, ?, ?)`,
        );

        for (const item of quote.items) {
          const itemInsert = insertItem.run(
            saleId,
            item.productId,
            item.sku,
            item.name,
            item.quantity,
            item.unitPriceRp,
            item.lineTotalRp,
          );
          const saleItemId = Number(itemInsert.lastInsertRowid);
          insertMovement.run(
            item.productId,
            -item.quantity,
            saleItemId,
            actor.userId,
            committedAtMs,
          );
        }

        db.prepare(
          `INSERT INTO payments
             (sale_id, method_code, amount_rp, evidence_ref, verified_by, verified_at_ms)
           VALUES (?, ?, ?, ?, ?, ?)`,
        ).run(
          saleId,
          paymentConf.method,
          quote.totalRp,
          paymentConf.method === "QRIS_MANUAL" ? paymentConf.evidenceRef : null,
          verifiedBy,
          verifiedAtMs,
        );

        db.prepare(
          `UPDATE checkout_attempt_quotes
           SET cash_received_rp = ?, change_rp = ?
           WHERE attempt_key = ?`,
        ).run(cashReceivedRp, changeRp, attemptKey);

        writeCheckoutAudit(db, {
          actorId: actor.userId,
          action: "CHECKOUT_COMMITTED",
          entityType: "sales",
          entityId: saleId,
          details: {
            saleNo,
            attemptKey,
            shiftId: quote.shiftId,
            totalRp: quote.totalRp,
            paymentMethod: paymentConf.method,
            itemCount: quote.items.length,
          },
          nowMs: committedAtMs,
        });
        if (paymentConf.method === "QRIS_MANUAL" && verifiedBy !== null && verifiedAtMs !== null) {
          // AUD-08: identitas dan waktu dari sesi/jam backend, bukan body UI.
          // Ditulis dalam transaksi yang sama dengan sale/payment/mutasi.
          writeCheckoutAudit(db, {
            actorId: actor.userId,
            action: "QRIS_MANUAL_CONFIRMED",
            entityType: "sales",
            entityId: saleId,
            details: {
              saleNo,
              attemptKey,
              shiftId: quote.shiftId,
              status: "verified",
              amountRp: quote.totalRp,
              verifiedBy,
              verifiedAtMs,
            },
            nowMs: verifiedAtMs,
          });
        }

        return {
          saleId,
          saleNo,
          attemptKey,
          requestHash,
          status: "COMMITTED",
          totalRp: quote.totalRp,
          committedAtMs,
          payment: {
            method: paymentConf.method,
            amountRp: quote.totalRp,
            cashReceivedRp,
            changeRp,
            verifiedBy,
            verifiedAtMs,
            evidenceRef: paymentConf.method === "QRIS_MANUAL" ? paymentConf.evidenceRef : null,
          },
          ...(paymentConf.method === "QRIS_MANUAL" && verifiedBy !== null && verifiedAtMs !== null
            ? {
                qrisVerification: {
                  status: "verified" as const,
                  verifiedBy,
                  verifiedAtMs,
                },
              }
            : {}),
        };
      });
    },

    getStatus(actor, attemptKeyInput) {
      assertActiveUser(actor);
      const attemptKey = assertAttemptKey(attemptKeyInput);
      const attempt = db
        .prepare(
          `SELECT attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms, abandoned_at_ms
           FROM checkout_attempts WHERE attempt_key = ?`,
        )
        .get(attemptKey) as AttemptRow | undefined;
      if (!attempt) {
        throw new NotFoundError("attemptKey checkout tidak ditemukan.");
      }
      if (actor.role === "CASHIER" && Number(attempt.cashier_id) !== actor.userId) {
        throw new ForbiddenError("Akses attemptKey ditolak.");
      }

      const committed = loadCommittedResult(attempt);
      if (committed) {
        return committed;
      }
      if (attempt.abandoned_at_ms !== null) {
        return {
          attemptKey: String(attempt.attempt_key),
          requestHash: Buffer.from(attempt.request_hash).toString("hex"),
          status: "ABANDONED",
          abandonedAtMs: Number(attempt.abandoned_at_ms),
        };
      }
      const quote = loadStoredQuote(attemptKey);
      return {
        attemptKey: String(attempt.attempt_key),
        requestHash: Buffer.from(attempt.request_hash).toString("hex"),
        status: "PREPARED",
        quote,
        ...(quote?.payment.method === "QRIS_MANUAL"
          ? { qrisVerification: { status: "pending" as const } }
          : {}),
      };
    },
  };
}

// ============================================================================
// V2-WP-027 (Kandidat Sandbox): Satuan/Varian, Diskon Item, EDC Manual, Split
// Status: SEBAGIAN — BIZ-01..07, 12..16, 25 masih PENDING.
// Dilarang mengaktifkan ke toko atau membuka split bill terpisah (1 nota ke
// banyak pelanggan) sebelum pengesahan tertulis.
// ============================================================================

const FORBIDDEN_CARD_FIELDS = [
  "pan",
  "cardNumber",
  "card_number",
  "pin",
  "cvv",
  "cvc",
  "trackData",
  "track_data",
  "track1",
  "track2",
] as const;

function assertBiz25OperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_25_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur kandidat checkout multi-satuan/diskon/EDC/split (V2-WP-027) ditahan pada profil operasional sebelum pengesahan tertulis BIZ-01/BIZ-25.",
    );
  }
}

/** V2-TASK-087: validasi diskon per barang server-side tanpa total negatif. */
export function validateLineDiscount(
  grossLineTotalRp: number,
  discount: LineDiscountInput,
): ValidatedLineDiscount {
  if (!Number.isSafeInteger(grossLineTotalRp) || grossLineTotalRp < 0) {
    throw new ValidationError("grossLineTotalRp harus integer non-negatif.", "grossLineTotalRp");
  }
  if (!discount || (discount.kind !== "NOMINAL" && discount.kind !== "PERCENT")) {
    throw new ValidationError("Jenis diskon wajib NOMINAL atau PERCENT.", "discount.kind");
  }
  if (typeof discount.value !== "number" || !Number.isSafeInteger(discount.value) || discount.value < 0) {
    throw new ValidationError("Nilai diskon harus integer aman non-negatif.", "discount.value");
  }
  let discountRp: number;
  if (discount.kind === "NOMINAL") {
    discountRp = discount.value;
  } else {
    if (discount.value > 100) {
      throw new ValidationError("Diskon persen tidak boleh melebihi 100%.", "discount.value");
    }
    discountRp = Number((BigInt(grossLineTotalRp) * BigInt(discount.value)) / 100n);
  }
  if (discountRp > grossLineTotalRp) {
    throw new ValidationError("Diskon tidak boleh melebihi subtotal barang.", "discount.value");
  }
  return {
    grossLineTotalRp,
    discountRp,
    netLineTotalRp: grossLineTotalRp - discountRp,
  };
}

/** V2-TASK-091: validasi pencatatan EDC manual tanpa API bank dan tanpa PAN/PIN/CVV. */
export function validateEdcManualPayment(input: EdcManualPaymentInput): ValidatedEdcManualPayment {
  if (!input || typeof input !== "object") {
    throw new ValidationError("Data pembayaran EDC wajib berupa objek.", "edc");
  }
  for (const field of FORBIDDEN_CARD_FIELDS) {
    if (field in input && input[field] !== undefined && input[field] !== null) {
      throw new ValidationError(
        `Kolom sensitif kartu (${field}) dilarang disimpan pada sistem kasir.`,
        field,
      );
    }
  }
  if (typeof input.amountRp !== "number" || !Number.isSafeInteger(input.amountRp) || input.amountRp <= 0) {
    throw new ValidationError("Nominal EDC harus integer positif.", "amountRp");
  }
  if (
    typeof input.referenceCode !== "string" ||
    !/^[A-Za-z0-9_-]{4,64}$/.test(input.referenceCode.trim())
  ) {
    throw new ValidationError(
      "Referensi EDC wajib 4-64 karakter alfanumerik, strip, atau garis bawah.",
      "referenceCode",
    );
  }
  if (input.externalStatus === "UNKNOWN" || input.externalStatus === "FAILED") {
    throw new CheckoutError(
      "CONFLICT",
      409,
      `Pembayaran EDC berstatus ${input.externalStatus}; transaksi tidak boleh di-commit sebelum hasil eksternal dipastikan.`,
      "externalStatus",
    );
  }
  if (input.externalStatus !== "SUCCEEDED") {
    throw new ValidationError("Status eksternal EDC tidak valid.", "externalStatus");
  }
  return {
    method: "EDC_MANUAL",
    amountRp: input.amountRp,
    referenceCode: input.referenceCode.trim(),
    externalStatus: "SUCCEEDED",
    isExternalManual: true,
  };
}

/** V2-TASK-085: resolusi dampak stok untuk identitas satuan/varian/paket memakai domain V2-WP-017. */
export function quoteIdentityCheckoutLine(
  db: DatabaseSync,
  identityId: unknown,
  quantity: unknown,
): {
  identityId: number;
  quantity: number;
  stockImpacts: Array<{ productId: number; quantityBase: number }>;
} {
  assertBiz25OperationalGate();
  if (typeof identityId !== "number" || !Number.isSafeInteger(identityId) || identityId <= 0) {
    throw new ValidationError("identityId harus integer positif.", "identityId");
  }
  if (typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new ValidationError("quantity harus integer positif.", "quantity");
  }
  const stockImpacts = resolveIdentityStockImpact(db, identityId, quantity);
  return { identityId, quantity, stockImpacts };
}

/**
 * V2-TASK-093 (kandidat sandbox): split payment CASH + QRIS_MANUAL dalam SATU
 * nota & SATU transaksi SQLite atomik (tanpa split bill terpisah ke banyak pelanggan).
 * - NEG-01: membaca seluruh baris `payments` via ORDER BY id (tanpa LIMIT 1).
 * - NEG-02: menolak SUM(payments) != totalRp atau status QRIS eksternal UNKNOWN/FAILED.
 * - NEG-03: idempotensi ketat pada attemptKey + SHA-256 requestHash.
 */
export function createCheckoutCandidateService(
  db: DatabaseSync,
  options: { now?: () => number } = {},
) {
  const now = options.now ?? Date.now;

  function loadSplitResult(
    attemptKey: string,
    requestHashHex: string,
  ): SplitPaymentResult | null {
    const sale = db
      .prepare("SELECT id, sale_no, attempt_key, committed_at_ms, total_rp FROM sales WHERE attempt_key = ?")
      .get(attemptKey) as SaleRow | undefined;
    if (!sale) return null;
    const paymentRows = db
      .prepare(
        "SELECT method_code, amount_rp, evidence_ref, verified_by, verified_at_ms FROM payments WHERE sale_id = ? ORDER BY id",
      )
      .all(sale.id) as PaymentRow[];
    const totalPaid = paymentRows.reduce((acc, row) => acc + Number(row.amount_rp), 0);
    if (paymentRows.length === 0 || totalPaid !== Number(sale.total_rp)) {
      throw new CheckoutError("CONFLICT", 500, "Total pembayaran split tidak cocok dengan total penjualan.");
    }
    const quoteRow = db
      .prepare("SELECT cash_received_rp, change_rp FROM checkout_attempt_quotes WHERE attempt_key = ?")
      .get(attemptKey) as { cash_received_rp: number | null; change_rp: number | null } | undefined;
    const cashReceivedRp = Number(quoteRow?.cash_received_rp ?? 0);
    const changeRp = Number(quoteRow?.change_rp ?? 0);
    const payments: CommittedPaymentSummary[] = paymentRows.map((row) => {
      const m = row.method_code as CheckoutPaymentMethod;
      return {
        method: m,
        amountRp: Number(row.amount_rp),
        cashReceivedRp: m === "CASH" ? cashReceivedRp : null,
        changeRp: m === "CASH" ? changeRp : 0,
        verifiedBy: row.verified_by === null ? null : Number(row.verified_by),
        verifiedAtMs: row.verified_at_ms === null ? null : Number(row.verified_at_ms),
        evidenceRef: row.evidence_ref,
      };
    });
    const qrisRow = payments.find((p) => p.method === "QRIS_MANUAL");
    return {
      saleId: Number(sale.id),
      saleNo: String(sale.sale_no),
      attemptKey: String(sale.attempt_key),
      requestHash: requestHashHex,
      status: "COMMITTED",
      totalRp: Number(sale.total_rp),
      committedAtMs: Number(sale.committed_at_ms),
      payment: payments[0]!,
      payments,
      cashReceivedRp,
      changeRp,
      ...(qrisRow && qrisRow.verifiedBy !== null && qrisRow.verifiedAtMs !== null
        ? {
            qrisVerification: {
              status: "verified" as const,
              verifiedBy: qrisRow.verifiedBy,
              verifiedAtMs: qrisRow.verifiedAtMs,
            },
          }
        : {}),
    };
  }

  return {
    validateLineDiscount,
    validateEdcManualPayment,
    quoteIdentityCheckoutLine: (identityId: unknown, quantity: unknown) =>
      quoteIdentityCheckoutLine(db, identityId, quantity),

    commitSplitCheckout(actor: SessionUser, input: SplitPaymentInput): SplitPaymentResult {
      assertBiz25OperationalGate();
      if (actor.role !== "CASHIER") {
        throw new ForbiddenError("Hanya CASHIER yang boleh memproses checkout split.");
      }
      if (typeof input?.attemptKey !== "string" || input.attemptKey.trim().length === 0) {
        throw new ValidationError("attemptKey wajib diisi.", "attemptKey");
      }
      const attemptKey = input.attemptKey.trim();
      if (typeof input.shiftId !== "number" || !Number.isSafeInteger(input.shiftId) || input.shiftId <= 0) {
        throw new ValidationError("shiftId harus integer positif.", "shiftId");
      }
      if (!Array.isArray(input.items) || input.items.length === 0) {
        throw new ValidationError("Keranjang split tidak boleh kosong.", "items");
      }
      const cashAmountRp = input.cashAmountRp;
      const cashReceivedRp = input.cashReceivedRp;
      const qrisAmountRp = input.qrisAmountRp;
      if (typeof cashAmountRp !== "number" || !Number.isSafeInteger(cashAmountRp) || cashAmountRp <= 0) {
        throw new ValidationError("Porsi tunai (cashAmountRp) harus integer positif.", "cashAmountRp");
      }
      if (typeof qrisAmountRp !== "number" || !Number.isSafeInteger(qrisAmountRp) || qrisAmountRp <= 0) {
        throw new ValidationError("Porsi QRIS (qrisAmountRp) harus integer positif.", "qrisAmountRp");
      }
      if (typeof cashReceivedRp !== "number" || !Number.isSafeInteger(cashReceivedRp) || cashReceivedRp < cashAmountRp) {
        throw new ValidationError(
          "Uang tunai diterima harus >= porsi tunai split.",
          "cashReceivedRp",
        );
      }
      // NEG-02: pembayaran eksternal UNKNOWN / FAILED wajib ditolak sebelum commit.
      if (input.qrisExternalStatus !== "SUCCEEDED") {
        throw new CheckoutError(
          "CONFLICT",
          409,
          `Porsi QRIS berstatus ${String(input.qrisExternalStatus)}; transaksi split tidak boleh di-commit.`,
          "qrisExternalStatus",
        );
      }
      const qrisEvidenceRef =
        typeof input.qrisEvidenceRef === "string" && input.qrisEvidenceRef.trim().length > 0
          ? input.qrisEvidenceRef.trim().slice(0, 128)
          : null;

      const rawNormalizedItems: Array<{ productId: number; quantity: number }> = [];
      const quantityByProduct = new Map<number, number>();
      for (const raw of input.items) {
        if (!raw || typeof raw !== "object") {
          throw new ValidationError("Item keranjang tidak valid.", "items");
        }
        const item = raw as { productId?: unknown; quantity?: unknown };
        if (
          typeof item.productId !== "number" ||
          !Number.isSafeInteger(item.productId) ||
          item.productId <= 0 ||
          typeof item.quantity !== "number" ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          throw new ValidationError("productId dan quantity wajib integer positif.", "items");
        }
        rawNormalizedItems.push({ productId: item.productId, quantity: item.quantity });
        const prev = quantityByProduct.get(item.productId) ?? 0;
        const nextQty = prev + item.quantity;
        if (!Number.isSafeInteger(nextQty)) {
          throw new ValidationError("Kuantitas gabungan melebihi batas integer aman.", "items");
        }
        quantityByProduct.set(item.productId, nextQty);
      }
      rawNormalizedItems.sort((a, b) => a.productId - b.productId || a.quantity - b.quantity);
      const normalizedItems: Array<{ productId: number; quantity: number }> = Array.from(
        quantityByProduct.entries(),
      )
        .map(([productId, quantity]) => ({ productId, quantity }))
        .sort((a, b) => a.productId - b.productId || a.quantity - b.quantity);
      const hasDuplicateProduct = rawNormalizedItems.length !== normalizedItems.length;

      const buildSplitHash = (itemsForHash: Array<{ productId: number; quantity: number }>) =>
        createHash("sha256")
          .update(
            JSON.stringify([
              "split-checkout-v1",
              actor.userId,
              input.shiftId,
              itemsForHash,
              cashAmountRp,
              cashReceivedRp,
              qrisAmountRp,
              qrisEvidenceRef,
            ]),
          )
          .digest();
      const hashBuf = buildSplitHash(normalizedItems);
      const legacyHashBuf = hasDuplicateProduct ? buildSplitHash(rawNormalizedItems) : hashBuf;
      const hashHex = hashBuf.toString("hex");

      db.exec("BEGIN IMMEDIATE");
      try {
        // Validasi status aktif & role aktual pengguna di DB (cegah sesi stale/nonaktif/dipindah).
        const account = db
          .prepare("SELECT id, role, active FROM users WHERE id = ?")
          .get(actor.userId) as { id: number; role: string; active: number } | undefined;
        if (!account || Number(account.active) !== 1) {
          throw new AuthRequiredError("Sesi pengguna tidak lagi valid.");
        }
        if (String(account.role) !== "CASHIER") {
          throw new ForbiddenError("Hanya CASHIER yang boleh memproses checkout split.");
        }

        // Cek idempotensi terlebih dahulu (NEG-03).
        // Untuk replay attempt lama yang menyimpan hash sebelum agregasi duplikat,
        // cocokkan juga legacyHashBuf tanpa mengubah request_hash tersimpan.
        const existingAttempt = db
          .prepare("SELECT attempt_key, cashier_id, request_hash FROM checkout_attempts WHERE attempt_key = ?")
          .get(attemptKey) as { attempt_key: string; cashier_id: number; request_hash: Uint8Array } | undefined;
        if (existingAttempt) {
          if (Number(existingAttempt.cashier_id) !== actor.userId) {
            throw new ForbiddenError("attemptKey milik kasir lain.");
          }
          const storedHash = Buffer.from(existingAttempt.request_hash);
          const matchesAggregated = hashBuf.equals(storedHash);
          const matchesLegacy = hasDuplicateProduct && legacyHashBuf.equals(storedHash);
          if (!matchesAggregated && !matchesLegacy) {
            throw new IdempotencyConflictError();
          }
          const replay = loadSplitResult(attemptKey, storedHash.toString("hex"));
          if (replay) {
            db.exec("COMMIT");
            return replay;
          }
        }

        const shift = db
          .prepare("SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?")
          .get(input.shiftId) as { id: number; cashier_id: number; closed_at_ms: number | null } | undefined;
        if (!shift || Number(shift.cashier_id) !== actor.userId || shift.closed_at_ms !== null) {
          throw new ShiftNotActiveError();
        }

        // Hitung total langsung dari harga DB dan cek stok (server authoritative).
        let totalRp = 0;
        const resolvedLines: Array<{
          productId: number;
          sku: string;
          name: string;
          quantity: number;
          unitPriceRp: number;
          lineTotalRp: number;
        }> = [];
        for (const item of normalizedItems) {
          const prod = db
            .prepare("SELECT id, sku, name, price_rp, active FROM products WHERE id = ?")
            .get(item.productId) as
            | { id: number; sku: string; name: string; price_rp: number; active: number }
            | undefined;
          if (!prod || Number(prod.active) !== 1) {
            throw new NotFoundError(`Produk ${item.productId} tidak ditemukan atau nonaktif.`);
          }
          const balance = getStockBalance(db, item.productId);
          if (!balance || balance.onHand < item.quantity) {
            throw new InsufficientStockError(`Stok produk ${prod.sku} tidak cukup.`);
          }
          const lineTotalRp = Number(prod.price_rp) * item.quantity;
          totalRp += lineTotalRp;
          resolvedLines.push({
            productId: Number(prod.id),
            sku: String(prod.sku),
            name: String(prod.name),
            quantity: item.quantity,
            unitPriceRp: Number(prod.price_rp),
            lineTotalRp,
          });
        }

        // NEG-02: invariant SUM(payments) === sales.total_rp.
        if (cashAmountRp + qrisAmountRp !== totalRp) {
          throw new ValidationError(
            `Total pembayaran split (${cashAmountRp + qrisAmountRp}) harus sama dengan total belanja (${totalRp}).`,
            "payments",
          );
        }

        const nowMs = now();
        const changeRp = cashReceivedRp - cashAmountRp; // kembalian HANYA dari porsi tunai
        if (!existingAttempt) {
          db.prepare(
            `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
             VALUES (?, ?, ?, ?, ?)`,
          ).run(attemptKey, input.shiftId, actor.userId, hashBuf, nowMs);
          db.prepare(
            `INSERT INTO checkout_attempt_quotes (attempt_key, quote_json, cash_received_rp, change_rp)
             VALUES (?, ?, ?, ?)`,
          ).run(
            attemptKey,
            JSON.stringify({ shiftId: input.shiftId, cashierId: actor.userId, items: resolvedLines, totalRp, payment: { method: "CASH" } }),
            cashReceivedRp,
            changeRp,
          );
        }

        const saleNo = `SPL-${nowMs}-${hashHex.slice(0, 8).toUpperCase()}`;
        const saleInsert = db
          .prepare(
            `INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp)
             VALUES (?, ?, ?, ?)`,
          )
          .run(saleNo, attemptKey, nowMs, totalRp);
        const saleId = Number(saleInsert.lastInsertRowid);

        for (const line of resolvedLines) {
          const siInsert = db
            .prepare(
              `INSERT INTO sale_items
               (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
            )
            .run(saleId, line.productId, line.sku, line.name, line.quantity, line.unitPriceRp, line.lineTotalRp);
          db.prepare(
            `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
             VALUES (?, 'SALE', ?, ?, ?, ?)`,
          ).run(line.productId, -line.quantity, Number(siInsert.lastInsertRowid), actor.userId, nowMs);
        }

        // 2 baris pembayaran atomik: CASH + QRIS_MANUAL
        db.prepare(
          `INSERT INTO payments (sale_id, method_code, amount_rp, evidence_ref, verified_by, verified_at_ms)
           VALUES (?, 'CASH', ?, NULL, NULL, NULL)`,
        ).run(saleId, cashAmountRp);
        db.prepare(
          `INSERT INTO payments (sale_id, method_code, amount_rp, evidence_ref, verified_by, verified_at_ms)
           VALUES (?, 'QRIS_MANUAL', ?, ?, ?, ?)`,
        ).run(saleId, qrisAmountRp, qrisEvidenceRef, actor.userId, nowMs);

        writeCheckoutAudit(db, {
          actorId: actor.userId,
          action: "CHECKOUT_COMMITTED",
          entityType: "sales",
          entityId: saleId,
          details: { saleNo, totalRp, split: true, cashAmountRp, qrisAmountRp, changeRp },
          nowMs,
        });

        const result = loadSplitResult(attemptKey, hashHex)!;
        db.exec("COMMIT");
        return result;
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },
  };
}


export const MEMBER_GROUP_CODES = ["DOSEN", "KARYAWAN", "UMUM_PENDING_BIZ12"] as const;
export type MemberGroupCode = (typeof MEMBER_GROUP_CODES)[number];

export type MemberPublicSummary = {
  id: number;
  memberCode: string;
  fullName: string;
  memberGroup: MemberGroupCode;
  active: boolean;
  creditEligible: boolean;
  createdAtMs: number;
  updatedAtMs: number;
};

export type CreateMemberCandidateInput = {
  memberKey: string;
  memberCode: string;
  identityNo?: string | null;
  fullName: string;
  memberGroup: MemberGroupCode;
  active?: boolean;
  creditEligible?: boolean;
  phone?: string | null;
  note?: string | null;
};

export const MEMBER_STATUS_REASON_CODES = [
  "ADMIN_ACTIVATED",
  "ADMIN_DEACTIVATED",
  "RESIGNED",
  "GRADUATED",
  "POLICY_REVIEW",
  "DATA_CORRECTION",
  "OTHER",
] as const;
export type MemberStatusReasonCode = (typeof MEMBER_STATUS_REASON_CODES)[number];

export type SetMemberStatusInput = {
  active: boolean;
  creditEligible?: boolean;
  reasonCode?: MemberStatusReasonCode;
};

export type LookupMembersQuery = {
  code?: string;
  q?: string;
  includeInactive?: boolean;
  limit?: number;
};

type MemberRow = {
  id: number;
  member_key: string;
  request_hash: Uint8Array;
  member_code: string;
  identity_no: string | null;
  full_name: string;
  member_group: MemberGroupCode;
  active: number;
  credit_eligible: number;
  phone: string | null;
  note: string | null;
  created_at_ms: number;
  updated_at_ms: number;
};

function assertBiz12OperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_12_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur member kandidat (V2-WP-030) dinonaktifkan pada profil operasional sampai BIZ-12..16 & VAL-02 disahkan tertulis.",
    );
  }
}

function toMemberPublicSummary(row: MemberRow): MemberPublicSummary {
  return {
    id: row.id,
    memberCode: row.member_code,
    fullName: row.full_name,
    memberGroup: row.member_group,
    active: row.active === 1,
    creditEligible: row.credit_eligible === 1,
    createdAtMs: row.created_at_ms,
    updatedAtMs: row.updated_at_ms,
  };
}

/**
 * DDL idempoten kandidat V2-WP-030 (master member & identifikasi).
 * Tidak menyentuh migrasi 0001..0007. PII (identity_no, phone, note) hanya disimpan lokal
 * dan dilarang masuk ke audit_log atau ringkasan lookup publik (NEG-02).
 */
export function ensureMemberCandidateTables(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_key TEXT NOT NULL UNIQUE,
      request_hash BLOB NOT NULL,
      member_code TEXT NOT NULL UNIQUE COLLATE NOCASE,
      identity_no TEXT UNIQUE COLLATE NOCASE,
      full_name TEXT NOT NULL,
      member_group TEXT NOT NULL CHECK (member_group IN ('DOSEN', 'KARYAWAN', 'UMUM_PENDING_BIZ12')),
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
      credit_eligible INTEGER NOT NULL DEFAULT 0 CHECK (credit_eligible IN (0, 1)),
      phone TEXT,
      note TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id),
      created_at_ms INTEGER NOT NULL,
      updated_at_ms INTEGER NOT NULL
    ) STRICT;

    CREATE INDEX IF NOT EXISTS idx_members_full_name ON members(full_name);
    CREATE INDEX IF NOT EXISTS idx_members_group_active ON members(member_group, active);
  `);
}

export function createMemberCandidateService(
  db: DatabaseSync,
  options: { now?: () => number } = {},
) {
  ensureMemberCandidateTables(db);
  const now = options.now ?? (() => Date.now());

  const getMemberRowById = (memberId: number): MemberRow | undefined =>
    db
      .prepare(
        `SELECT id, member_key, request_hash, member_code, identity_no, full_name,
                member_group, active, credit_eligible, phone, note, created_at_ms, updated_at_ms
         FROM members WHERE id = ?`,
      )
      .get(memberId) as MemberRow | undefined;

  const assertDbMemberActor = (
    actor: SessionUser,
    allowedRoles: readonly ("ADMIN" | "CASHIER")[],
    forbiddenMessage: string,
  ): void => {
    if (!actor || !Number.isInteger(actor.userId) || actor.userId <= 0) {
      throw new AuthRequiredError();
    }
    const row = db
      .prepare("SELECT id, role, active FROM users WHERE id = ?")
      .get(actor.userId) as { id: number; role: string; active: number } | undefined;
    if (!row || row.active !== 1) {
      throw new AuthRequiredError();
    }
    if (!allowedRoles.includes(row.role as "ADMIN" | "CASHIER")) {
      throw new ForbiddenError(forbiddenMessage);
    }
  };

  return {
    createMember(actor: SessionUser, input: CreateMemberCandidateInput): MemberPublicSummary {
      assertDbMemberActor(actor, ["ADMIN"], "Hanya ADMIN yang boleh membuat master member kandidat.");
      assertBiz12OperationalGate();

      const memberKey = typeof input.memberKey === "string" ? input.memberKey.trim() : "";
      // Preserve leading zeros on memberCode & identityNo (OBS-15)
      const memberCode = typeof input.memberCode === "string" ? input.memberCode.trim() : "";
      const identityNo =
        typeof input.identityNo === "string" && input.identityNo.trim().length > 0
          ? input.identityNo.trim()
          : null;
      const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
      const memberGroup = input.memberGroup;
      if (input.active !== undefined && typeof input.active !== "boolean") {
        throw new ValidationError("active wajib boolean.");
      }
      if (input.creditEligible !== undefined && typeof input.creditEligible !== "boolean") {
        throw new ValidationError("creditEligible wajib boolean.");
      }
      const active = input.active !== undefined ? input.active : true;
      const creditEligible =
        input.creditEligible !== undefined
          ? input.creditEligible
          : memberGroup !== "UMUM_PENDING_BIZ12";
      const phone =
        typeof input.phone === "string" && input.phone.trim().length > 0
          ? input.phone.trim()
          : null;
      const note =
        typeof input.note === "string" && input.note.trim().length > 0
          ? input.note.trim()
          : null;

      if (!memberKey) throw new ValidationError("memberKey wajib diisi.");
      if (!memberCode) throw new ValidationError("memberCode wajib diisi.");
      if (!fullName) throw new ValidationError("fullName wajib diisi.");
      if (!MEMBER_GROUP_CODES.includes(memberGroup)) {
        throw new ValidationError("memberGroup tidak valid.");
      }

      const canonical = JSON.stringify({
        memberCode,
        identityNo,
        fullName,
        memberGroup,
        active,
        creditEligible,
        phone,
        note,
      });
      const requestHash = createHash("sha256").update(canonical).digest();
      const legacyCanonical = JSON.stringify({
        memberCode,
        identityNo,
        fullName,
        memberGroup,
        active,
        creditEligible,
      });
      const legacyRequestHash = createHash("sha256").update(legacyCanonical).digest();

      const existingByKey = db
        .prepare(
          `SELECT id, member_key, request_hash, member_code, identity_no, full_name,
                  member_group, active, credit_eligible, phone, note, created_at_ms, updated_at_ms
           FROM members WHERE member_key = ?`,
        )
        .get(memberKey) as MemberRow | undefined;

      if (existingByKey) {
        const storedHash = Buffer.from(existingByKey.request_hash);
        const matchesCurrent = storedHash.equals(requestHash);
        const matchesLegacy =
          storedHash.equals(legacyRequestHash) &&
          (existingByKey.phone ?? null) === phone &&
          (existingByKey.note ?? null) === note;
        if (!matchesCurrent && !matchesLegacy) {
          throw new IdempotencyConflictError("memberKey sudah dipakai dengan data member berbeda.");
        }
        return toMemberPublicSummary(existingByKey);
      }

      const dupCode = db
        .prepare(`SELECT id FROM members WHERE member_code = ?`)
        .get(memberCode) as { id: number } | undefined;
      if (dupCode) {
        throw new CheckoutError("CONFLICT", 409, "memberCode sudah terdaftar.");
      }

      if (identityNo !== null) {
        const dupIdentity = db
          .prepare(`SELECT id FROM members WHERE identity_no = ?`)
          .get(identityNo) as { id: number } | undefined;
        if (dupIdentity) {
          throw new CheckoutError("CONFLICT", 409, "identityNo sudah terdaftar.");
        }
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        const insertRes = db
          .prepare(
            `INSERT INTO members (
               member_key, request_hash, member_code, identity_no, full_name,
               member_group, active, credit_eligible, phone, note,
               created_by, created_at_ms, updated_at_ms
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            memberKey,
            requestHash,
            memberCode,
            identityNo,
            fullName,
            memberGroup,
            active ? 1 : 0,
            creditEligible ? 1 : 0,
            phone,
            note,
            actor.userId,
            nowMs,
            nowMs,
          );
        const memberId = Number(insertRes.lastInsertRowid);

        // NEG-02: audit_log hanya mencatat metadata non-PII (tanpa identityNo, phone, note).
        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "MEMBER_CREATED",
          entityType: "members",
          entityId: memberId,
          details: {
            memberCode,
            memberGroup,
            active,
            creditEligible,
            hasIdentityNo: identityNo !== null,
            hasContactOnFile: phone !== null,
          },
          nowMs,
        });

        const created = getMemberRowById(memberId)!;
        db.exec("COMMIT");
        return toMemberPublicSummary(created);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    setMemberStatus(
      actor: SessionUser,
      memberId: number,
      input: SetMemberStatusInput,
    ): MemberPublicSummary {
      assertDbMemberActor(actor, ["ADMIN"], "Hanya ADMIN yang boleh mengubah status member.");
      assertBiz12OperationalGate();
      if (!Number.isInteger(memberId) || memberId <= 0) {
        throw new ValidationError("memberId tidak valid.");
      }
      if (typeof input.active !== "boolean") {
        throw new ValidationError("active wajib boolean.");
      }
      if (input.creditEligible !== undefined && typeof input.creditEligible !== "boolean") {
        throw new ValidationError("creditEligible wajib boolean.");
      }
      if (
        input.reasonCode !== undefined &&
        !MEMBER_STATUS_REASON_CODES.includes(input.reasonCode)
      ) {
        throw new ValidationError("reasonCode status member tidak valid.");
      }

      const existing = getMemberRowById(memberId);
      if (!existing) {
        throw new NotFoundError("Member tidak ditemukan.");
      }

      const nextActive = input.active ? 1 : 0;
      const nextCreditEligible =
        input.creditEligible !== undefined
          ? input.creditEligible
            ? 1
            : 0
          : existing.credit_eligible;
      const reasonCode = input.reasonCode ?? null;
      const nowMs = now();

      db.exec("BEGIN IMMEDIATE");
      try {
        db.prepare(
          `UPDATE members
           SET active = ?, credit_eligible = ?, updated_at_ms = ?
           WHERE id = ?`,
        ).run(nextActive, nextCreditEligible, nowMs, memberId);

        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "MEMBER_STATUS_CHANGED",
          entityType: "members",
          entityId: memberId,
          details: {
            memberCode: existing.member_code,
            active: nextActive === 1,
            creditEligible: nextCreditEligible === 1,
            reasonCode,
          },
          nowMs,
        });

        const updated = getMemberRowById(memberId)!;
        db.exec("COMMIT");
        return toMemberPublicSummary(updated);
      } catch (error) {
        try {
          db.exec("ROLLBACK");
        } catch {
          /* Pertahankan error asli. */
        }
        throw error;
      }
    },

    lookupMembers(actor: SessionUser, query: LookupMembersQuery): MemberPublicSummary[] {
      assertDbMemberActor(
        actor,
        ["ADMIN", "CASHIER"],
        "Hanya ADMIN atau CASHIER yang boleh mencari member.",
      );
      assertBiz12OperationalGate();

      const code = typeof query.code === "string" ? query.code.trim() : "";
      const q = typeof query.q === "string" ? query.q.trim() : "";
      const includeInactive = query.includeInactive === true;
      const limit =
        typeof query.limit === "number" && Number.isInteger(query.limit) && query.limit > 0
          ? Math.min(query.limit, 50)
          : 20;

      if (!code && !q) {
        throw new ValidationError("Parameter pencarian code atau q wajib diisi.");
      }

      if (code) {
        // OBS-15: pencocokan persis mempertahankan leading zero ("00123" != "123").
        const rows = db
          .prepare(
            `SELECT id, member_key, request_hash, member_code, identity_no, full_name,
                    member_group, active, credit_eligible, created_at_ms, updated_at_ms
             FROM members
             WHERE member_code = ? AND (? = 1 OR active = 1)
             ORDER BY id ASC
             LIMIT ?`,
          )
          .all(code, includeInactive ? 1 : 0, limit) as MemberRow[];
        return rows.map(toMemberPublicSummary);
      }

      const likePattern = `%${q.toLowerCase()}%`;
      const rows = db
        .prepare(
          `SELECT id, member_key, request_hash, member_code, identity_no, full_name,
                  member_group, active, credit_eligible, created_at_ms, updated_at_ms
           FROM members
           WHERE (LOWER(full_name) LIKE ? OR member_code = ?)
             AND (? = 1 OR active = 1)
           ORDER BY full_name ASC, member_code ASC, id ASC
           LIMIT ?`,
        )
        .all(likePattern, q, includeInactive ? 1 : 0, limit) as MemberRow[];
      return rows.map(toMemberPublicSummary);
    },

    assertMemberEligibleForCredit(actor: SessionUser, memberId: number): MemberPublicSummary {
      assertDbMemberActor(
        actor,
        ["ADMIN", "CASHIER"],
        "Peran tidak diizinkan memeriksa kelayakan member.",
      );
      assertBiz12OperationalGate();
      if (!Number.isInteger(memberId) || memberId <= 0) {
        throw new ValidationError("memberId tidak valid.");
      }

      const row = getMemberRowById(memberId);
      if (!row) {
        throw new NotFoundError("Member tidak ditemukan.");
      }

      if (row.active !== 1 || row.credit_eligible !== 1) {
        const reason = row.active !== 1 ? "MEMBER_INACTIVE" : "MEMBER_CREDIT_NOT_ELIGIBLE";
        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "MEMBER_LOOKUP_REJECTED",
          entityType: "members",
          entityId: row.id,
          details: {
            memberCode: row.member_code,
            memberGroup: row.member_group,
            active: row.active === 1,
            creditEligible: row.credit_eligible === 1,
            reason,
          },
          nowMs: now(),
        });
        throw new CheckoutError(
          "CONFLICT",
          409,
          row.active !== 1
            ? "Member nonaktif tidak boleh dipakai untuk transaksi kredit/member."
            : "Member belum memenuhi syarat kredit/member (menunggu BIZ-12..16).",
        );
      }

      return toMemberPublicSummary(row);
    },
  };
}

// ============================================================================
// Kandidat V2-WP-032: Ledger alokasi bulanan member & debit checkout
// Status: SEBAGIAN — BIZ-01, BIZ-12, BIZ-13, BIZ-14, BIZ-16 masih PENDING.
// Tidak meng-hardcode plafon atau periode reset/rollover sebelum BIZ tertulis.
// ============================================================================

export type AllocationEntryKind = "TOP_UP" | "CHECKOUT_DEBIT" | "ADJUSTMENT";

export type TopUpAllocationInput = {
  topUpKey: string;
  memberId: number;
  periodKey: string;
  amountRp: number;
  fundingSource: string;
  approvalRef: string;
};

export type AllocationEntryResult = {
  id: number;
  entryKey: string;
  memberId: number;
  periodKey: string;
  kind: AllocationEntryKind;
  deltaRp: number;
  fundingSource: string | null;
  approvalRef: string | null;
  saleId: number | null;
  attemptKey: string | null;
  actorId: number;
  createdAtMs: number;
  balanceAfterRp: number;
  duplicate: boolean;
};

export type AllocationBalanceResult = {
  memberId: number;
  periodKey: string;
  topUpTotalRp: number;
  debitTotalRp: number;
  adjustmentTotalRp: number;
  balanceRp: number;
  receivableCreated: false;
};

export type CommitAllocationCheckoutInput = {
  attemptKey: string;
  shiftId: number;
  memberId: number;
  periodKey: string;
  items: Array<{ productId: number; quantity: number }>;
  allocationAmountRp: number;
  cashReceivedRp?: number;
  approvedTotalRp?: number;
  approvedUnitPrices?: Array<{ productId: number; unitPriceRp: number }>;
};

export type CommitAllocationCheckoutResult = {
  saleId: number;
  saleNo: string;
  attemptKey: string;
  requestHash: string;
  status: "COMMITTED";
  totalRp: number;
  committedAtMs: number;
  memberId: number;
  periodKey: string;
  allocationDebitedRp: number;
  allocationBalanceAfterRp: number;
  cashRemainderRp: number;
  cashReceivedRp: number;
  changeRp: number;
  receivableCreated: false;
  duplicate: boolean;
};

const PERIOD_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function assertBiz13OperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_13_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur alokasi bulanan kandidat (V2-WP-032) dinonaktifkan pada profil operasional sampai BIZ-12..16 disahkan tertulis.",
    );
  }
}

function validatePeriodKey(periodKey: unknown): string {
  const trimmed = typeof periodKey === "string" ? periodKey.trim() : "";
  if (!PERIOD_KEY_PATTERN.test(trimmed)) {
    throw new ValidationError("periodKey wajib eksplisit berformat YYYY-MM.", "periodKey");
  }
  return trimmed;
}

/**
 * DDL idempoten kandidat V2-WP-032 (ledger alokasi bulanan member).
 * Terpisah dari piutang/penjualan & kas; tidak menyentuh migrasi 0001..0007.
 */
export function ensureAllocationCandidateTables(db: DatabaseSync): void {
  ensureMemberCandidateTables(db);
  db.exec(`
    CREATE TABLE IF NOT EXISTS member_allocation_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_key TEXT NOT NULL UNIQUE,
      request_hash BLOB NOT NULL,
      member_id INTEGER NOT NULL REFERENCES members(id),
      period_key TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('TOP_UP', 'CHECKOUT_DEBIT', 'ADJUSTMENT')),
      delta_rp INTEGER NOT NULL CHECK (delta_rp != 0),
      funding_source TEXT,
      approval_ref TEXT,
      sale_id INTEGER REFERENCES sales(id),
      attempt_key TEXT,
      actor_id INTEGER NOT NULL REFERENCES users(id),
      created_at_ms INTEGER NOT NULL
    ) STRICT;

    CREATE INDEX IF NOT EXISTS idx_member_alloc_member_period
      ON member_allocation_entries(member_id, period_key, id);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_member_alloc_checkout_attempt
      ON member_allocation_entries(attempt_key)
      WHERE kind = 'CHECKOUT_DEBIT' AND attempt_key IS NOT NULL;
  `);
}

export function createAllocationCandidateService(
  db: DatabaseSync,
  options: { now?: () => number } = {},
) {
  ensureAllocationCandidateTables(db);
  const now = options.now ?? (() => Date.now());

  const assertDbActor = (
    actor: SessionUser,
    allowedRoles: readonly ("ADMIN" | "CASHIER")[],
    forbiddenMessage: string,
  ): void => {
    if (!actor || !Number.isInteger(actor.userId) || actor.userId <= 0) {
      throw new AuthRequiredError();
    }
    const row = db
      .prepare("SELECT id, role, active FROM users WHERE id = ?")
      .get(actor.userId) as { id: number; role: string; active: number } | undefined;
    if (!row || row.active !== 1) {
      throw new AuthRequiredError();
    }
    if (!allowedRoles.includes(row.role as "ADMIN" | "CASHIER")) {
      throw new ForbiddenError(forbiddenMessage);
    }
  };

  const readBalanceUpToEntry = (memberId: number, periodKey: string, entryId: number): number => {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(delta_rp), 0) AS balance_rp
         FROM member_allocation_entries
         WHERE member_id = ? AND period_key = ? AND id <= ?`,
      )
      .get(memberId, periodKey, entryId) as { balance_rp: number };
    return Number(row.balance_rp);
  };

  const readPeriodBalance = (memberId: number, periodKey: string): AllocationBalanceResult => {
    const row = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN kind = 'TOP_UP' THEN delta_rp ELSE 0 END), 0) AS top_up_total_rp,
           COALESCE(SUM(CASE WHEN kind = 'CHECKOUT_DEBIT' THEN -delta_rp ELSE 0 END), 0) AS debit_total_rp,
           COALESCE(SUM(CASE WHEN kind = 'ADJUSTMENT' THEN delta_rp ELSE 0 END), 0) AS adjustment_total_rp,
           COALESCE(SUM(delta_rp), 0) AS balance_rp
         FROM member_allocation_entries
         WHERE member_id = ? AND period_key = ?`,
      )
      .get(memberId, periodKey) as {
      top_up_total_rp: number;
      debit_total_rp: number;
      adjustment_total_rp: number;
      balance_rp: number;
    };
    return {
      memberId,
      periodKey,
      topUpTotalRp: Number(row.top_up_total_rp),
      debitTotalRp: Number(row.debit_total_rp),
      adjustmentTotalRp: Number(row.adjustment_total_rp),
      balanceRp: Number(row.balance_rp),
      receivableCreated: false,
    };
  };

  return {
    getAllocationBalance(
      actor: SessionUser,
      query: { memberId: number; periodKey: string },
    ): AllocationBalanceResult {
      assertDbActor(
        actor,
        ["ADMIN", "CASHIER"],
        "Hanya ADMIN atau CASHIER yang boleh melihat saldo alokasi member.",
      );
      assertBiz13OperationalGate();
      if (!Number.isInteger(query.memberId) || query.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const periodKey = validatePeriodKey(query.periodKey);
      const member = db
        .prepare("SELECT id FROM members WHERE id = ?")
        .get(query.memberId) as { id: number } | undefined;
      if (!member) {
        throw new NotFoundError("Member tidak ditemukan.");
      }
      return readPeriodBalance(query.memberId, periodKey);
    },

    topUpAllocation(actor: SessionUser, input: TopUpAllocationInput): AllocationEntryResult {
      assertDbActor(actor, ["ADMIN"], "Hanya ADMIN yang boleh menambah alokasi member.");
      assertBiz13OperationalGate();

      const topUpKey = typeof input.topUpKey === "string" ? input.topUpKey.trim() : "";
      const periodKey = validatePeriodKey(input.periodKey);
      const fundingSource =
        typeof input.fundingSource === "string" ? input.fundingSource.trim() : "";
      const approvalRef = typeof input.approvalRef === "string" ? input.approvalRef.trim() : "";

      if (!topUpKey) throw new ValidationError("topUpKey wajib diisi.", "topUpKey");
      if (!Number.isInteger(input.memberId) || input.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      if (!Number.isSafeInteger(input.amountRp) || input.amountRp <= 0) {
        throw new ValidationError("amountRp harus bilangan bulat positif.", "amountRp");
      }
      if (!fundingSource) {
        throw new ValidationError("fundingSource wajib diisi.", "fundingSource");
      }
      if (!approvalRef) {
        throw new ValidationError("approvalRef wajib diisi.", "approvalRef");
      }

      const canonical = JSON.stringify({
        memberId: input.memberId,
        periodKey,
        amountRp: input.amountRp,
        fundingSource,
        approvalRef,
      });
      const requestHash = createHash("sha256").update(canonical).digest();

      const existing = db
        .prepare(
          `SELECT id, entry_key, request_hash, member_id, period_key, kind, delta_rp,
                  funding_source, approval_ref, sale_id, attempt_key, actor_id, created_at_ms
           FROM member_allocation_entries WHERE entry_key = ?`,
        )
        .get(topUpKey) as
        | {
            id: number;
            entry_key: string;
            request_hash: Uint8Array;
            member_id: number;
            period_key: string;
            kind: AllocationEntryKind;
            delta_rp: number;
            funding_source: string | null;
            approval_ref: string | null;
            sale_id: number | null;
            attempt_key: string | null;
            actor_id: number;
            created_at_ms: number;
          }
        | undefined;

      if (existing) {
        if (!Buffer.from(existing.request_hash).equals(requestHash)) {
          throw new IdempotencyConflictError("topUpKey sudah dipakai dengan payload berbeda.");
        }
        return {
          id: existing.id,
          entryKey: existing.entry_key,
          memberId: existing.member_id,
          periodKey: existing.period_key,
          kind: existing.kind,
          deltaRp: existing.delta_rp,
          fundingSource: existing.funding_source,
          approvalRef: existing.approval_ref,
          saleId: existing.sale_id,
          attemptKey: existing.attempt_key,
          actorId: existing.actor_id,
          createdAtMs: existing.created_at_ms,
          balanceAfterRp: readBalanceUpToEntry(existing.member_id, existing.period_key, existing.id),
          duplicate: true,
        };
      }

      const member = db
        .prepare("SELECT id, active FROM members WHERE id = ?")
        .get(input.memberId) as { id: number; active: number } | undefined;
      if (!member) {
        throw new NotFoundError("Member tidak ditemukan.");
      }
      if (member.active !== 1) {
        throw new CheckoutError(
          "CONFLICT",
          409,
          "Member nonaktif tidak boleh menerima penambahan alokasi.",
        );
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        const insertRes = db
          .prepare(
            `INSERT INTO member_allocation_entries (
               entry_key, request_hash, member_id, period_key, kind, delta_rp,
               funding_source, approval_ref, sale_id, attempt_key, actor_id, created_at_ms
             ) VALUES (?, ?, ?, ?, 'TOP_UP', ?, ?, ?, NULL, NULL, ?, ?)`,
          )
          .run(
            topUpKey,
            requestHash,
            input.memberId,
            periodKey,
            input.amountRp,
            fundingSource,
            approvalRef,
            actor.userId,
            nowMs,
          );
        const entryId = Number(insertRes.lastInsertRowid);

        writeCheckoutAudit(db, {
          actorId: actor.userId,
          action: "ALLOCATION_TOP_UP",
          entityType: "member_allocation_entries",
          entityId: entryId,
          details: {
            memberId: input.memberId,
            periodKey,
            amountRp: input.amountRp,
            fundingSource,
            approvalRef,
          },
          nowMs,
        });

        const balanceAfterRp = readPeriodBalance(input.memberId, periodKey).balanceRp;
        db.exec("COMMIT");
        return {
          id: entryId,
          entryKey: topUpKey,
          memberId: input.memberId,
          periodKey,
          kind: "TOP_UP",
          deltaRp: input.amountRp,
          fundingSource,
          approvalRef,
          saleId: null,
          attemptKey: null,
          actorId: actor.userId,
          createdAtMs: nowMs,
          balanceAfterRp,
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

    commitAllocationCheckout(
      actor: SessionUser,
      input: CommitAllocationCheckoutInput,
    ): CommitAllocationCheckoutResult {
      assertDbActor(
        actor,
        ["CASHIER"],
        "Hanya CASHIER yang boleh melakukan checkout alokasi member.",
      );
      assertBiz13OperationalGate();

      const attemptKey = assertAttemptKey(input.attemptKey);
      if (!Number.isInteger(input.shiftId) || input.shiftId <= 0) {
        throw new ValidationError("shiftId tidak valid.", "shiftId");
      }
      if (!Number.isInteger(input.memberId) || input.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const periodKey = validatePeriodKey(input.periodKey);
      if (!Array.isArray(input.items) || input.items.length === 0) {
        throw new ValidationError("items wajib diisi.", "items");
      }
      if (!Number.isSafeInteger(input.allocationAmountRp) || input.allocationAmountRp <= 0) {
        throw new ValidationError(
          "allocationAmountRp harus bilangan bulat positif.",
          "allocationAmountRp",
        );
      }
      const normalizedCashReceivedRp =
        input.cashReceivedRp === undefined ? 0 : input.cashReceivedRp;
      if (!Number.isSafeInteger(normalizedCashReceivedRp) || normalizedCashReceivedRp < 0) {
        throw new ValidationError(
          "cashReceivedRp harus bilangan bulat non-negatif.",
          "cashReceivedRp",
        );
      }
      if (
        input.approvedTotalRp !== undefined &&
        (!Number.isSafeInteger(input.approvedTotalRp) || input.approvedTotalRp < 0)
      ) {
        throw new ValidationError("approvedTotalRp tidak valid.", "approvedTotalRp");
      }
      if (
        input.approvedTotalRp === undefined &&
        (!Array.isArray(input.approvedUnitPrices) || input.approvedUnitPrices.length === 0)
      ) {
        throw new ValidationError(
          "approvedTotalRp atau approvedUnitPrices lengkap wajib diisi.",
          "approvedTotalRp",
        );
      }

      const rawItems = input.items.map((item) => {
        if (
          !item ||
          !Number.isInteger(item.productId) ||
          item.productId <= 0 ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          throw new ValidationError("Item keranjang tidak valid.", "items");
        }
        return { productId: item.productId, quantity: item.quantity };
      });
      const aggregated = new Map<number, number>();
      for (const item of rawItems) {
        const nextQty = (aggregated.get(item.productId) ?? 0) + item.quantity;
        if (!Number.isSafeInteger(nextQty)) {
          throw new ValidationError("Kuantitas item melebihi batas aman.", "items");
        }
        aggregated.set(item.productId, nextQty);
      }
      const normalizedItems = Array.from(aggregated.entries())
        .sort(([a], [b]) => a - b)
        .map(([productId, quantity]) => ({ productId, quantity }));

      const canonical = JSON.stringify({
        shiftId: input.shiftId,
        cashierId: actor.userId,
        memberId: input.memberId,
        periodKey,
        items: normalizedItems,
        allocationAmountRp: input.allocationAmountRp,
        cashReceivedRp: normalizedCashReceivedRp,
        approvedTotalRp: input.approvedTotalRp ?? null,
        approvedUnitPrices: input.approvedUnitPrices
          ? [...input.approvedUnitPrices].sort((a, b) => a.productId - b.productId)
          : null,
      });
      const requestHash = createHash("sha256").update(canonical).digest();
      const hashHex = requestHash.toString("hex");

      const loadCommittedResult = (): CommitAllocationCheckoutResult | null => {
        const sale = db
          .prepare(
            `SELECT id, sale_no, attempt_key, committed_at_ms, total_rp
             FROM sales WHERE attempt_key = ?`,
          )
          .get(attemptKey) as SaleRow | undefined;
        if (!sale) return null;
        const allocEntry = db
          .prepare(
            `SELECT id, member_id, period_key, delta_rp
             FROM member_allocation_entries
             WHERE attempt_key = ? AND kind = 'CHECKOUT_DEBIT'`,
          )
          .get(attemptKey) as
          | { id: number; member_id: number; period_key: string; delta_rp: number }
          | undefined;
        if (!allocEntry) return null;
        const cashPayment = db
          .prepare(
            `SELECT amount_rp FROM payments WHERE sale_id = ? AND method_code = 'CASH'`,
          )
          .get(sale.id) as { amount_rp: number } | undefined;
        const attemptRow = db
          .prepare(`SELECT cash_received_rp, change_rp FROM checkout_attempt_quotes WHERE attempt_key = ?`)
          .get(attemptKey) as { cash_received_rp: number | null; change_rp: number | null } | undefined;
        const cashRemainderRp = cashPayment ? Number(cashPayment.amount_rp) : 0;
        return {
          saleId: sale.id,
          saleNo: sale.sale_no,
          attemptKey: sale.attempt_key,
          requestHash: hashHex,
          status: "COMMITTED",
          totalRp: Number(sale.total_rp),
          committedAtMs: Number(sale.committed_at_ms),
          memberId: allocEntry.member_id,
          periodKey: allocEntry.period_key,
          allocationDebitedRp: -Number(allocEntry.delta_rp),
          allocationBalanceAfterRp: readBalanceUpToEntry(
            allocEntry.member_id,
            allocEntry.period_key,
            allocEntry.id,
          ),
          cashRemainderRp,
          cashReceivedRp: Number(attemptRow?.cash_received_rp ?? 0),
          changeRp: Number(attemptRow?.change_rp ?? 0),
          receivableCreated: false,
          duplicate: true,
        };
      };

      const existingAttempt = db
        .prepare(
          `SELECT attempt_key, request_hash, abandoned_at_ms
           FROM checkout_attempts WHERE attempt_key = ?`,
        )
        .get(attemptKey) as
        | { attempt_key: string; request_hash: Uint8Array; abandoned_at_ms: number | null }
        | undefined;
      if (existingAttempt) {
        if (!Buffer.from(existingAttempt.request_hash).equals(requestHash)) {
          throw new IdempotencyConflictError();
        }
        if (existingAttempt.abandoned_at_ms !== null) {
          throw new AttemptAbandonedError();
        }
        const committed = loadCommittedResult();
        if (committed) {
          return committed;
        }
        throw new IdempotencyConflictError("attemptKey sedang/belum selesai diproses.");
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        const shift = db
          .prepare(`SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?`)
          .get(input.shiftId) as { id: number; cashier_id: number; closed_at_ms: number | null } | undefined;
        if (!shift || shift.closed_at_ms !== null || shift.cashier_id !== actor.userId) {
          throw new ShiftNotActiveError();
        }

        const member = db
          .prepare(`SELECT id, active FROM members WHERE id = ?`)
          .get(input.memberId) as { id: number; active: number } | undefined;
        if (!member) {
          throw new NotFoundError("Member tidak ditemukan.");
        }
        if (member.active !== 1) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Member nonaktif tidak boleh memakai saldo alokasi.",
          );
        }

        let totalRp = 0;
        const resolvedLines: Array<{
          productId: number;
          sku: string;
          name: string;
          quantity: number;
          unitPriceRp: number;
          lineTotalRp: number;
        }> = [];
        for (const item of normalizedItems) {
          const product = db
            .prepare(`SELECT id, sku, name, price_rp, active FROM products WHERE id = ?`)
            .get(item.productId) as
            | { id: number; sku: string; name: string; price_rp: number; active: number }
            | undefined;
          if (!product || product.active !== 1) {
            throw new ValidationError("Produk tidak ditemukan atau nonaktif.", "items");
          }
          const stock = getStockBalance(db, product.id);
          const available = stock ? stock.onHand : 0;
          if (available < item.quantity) {
            throw new InsufficientStockError(`Stok ${product.name} tidak mencukupi.`);
          }
          const lineTotalRp = product.price_rp * item.quantity;
          if (!Number.isSafeInteger(lineTotalRp)) {
            throw new ValidationError("Total baris belanja melebihi batas aman.", "items");
          }
          const nextTotalRp = totalRp + lineTotalRp;
          if (!Number.isSafeInteger(nextTotalRp)) {
            throw new ValidationError("Total belanja melebihi batas aman.", "items");
          }
          totalRp = nextTotalRp;
          resolvedLines.push({
            productId: product.id,
            sku: product.sku,
            name: product.name,
            quantity: item.quantity,
            unitPriceRp: product.price_rp,
            lineTotalRp,
          });
        }

        if (input.approvedUnitPrices !== undefined) {
          const approvedMap = new Map(
            input.approvedUnitPrices.map((p) => [p.productId, p.unitPriceRp]),
          );
          for (const line of resolvedLines) {
            const approvedUnit = approvedMap.get(line.productId);
            if (approvedUnit === undefined) {
              throw new ValidationError(
                `Snapshot harga disetujui untuk ${line.name} wajib disertakan.`,
                "approvedUnitPrices",
              );
            }
            if (approvedUnit !== line.unitPriceRp) {
              throw new PriceChangedError(
                `Harga ${line.name} berubah dari nilai yang disetujui.`,
              );
            }
          }
        }
        if (input.approvedTotalRp !== undefined && input.approvedTotalRp !== totalRp) {
          throw new PriceChangedError(
            "Total belanja berubah dari nilai yang disetujui. Silakan periksa harga terbaru.",
          );
        }

        if (input.allocationAmountRp > totalRp) {
          throw new ValidationError(
            "allocationAmountRp tidak boleh melebihi total belanja.",
            "allocationAmountRp",
          );
        }
        const cashRemainderRp = totalRp - input.allocationAmountRp;
        const cashReceivedRp = normalizedCashReceivedRp;
        if (cashRemainderRp === 0 && cashReceivedRp > 0) {
          throw new ValidationError(
            "Pembayaran tunai positif tidak diperbolehkan saat total sudah tertutup alokasi penuh.",
            "cashReceivedRp",
          );
        }
        if (cashRemainderRp > 0 && cashReceivedRp < cashRemainderRp) {
          throw new ValidationError(
            "cashReceivedRp wajib mencukupi sisa pembayaran tunai.",
            "cashReceivedRp",
          );
        }
        const changeRp = cashRemainderRp === 0 ? 0 : cashReceivedRp - cashRemainderRp;

        // NEG-01: saldo alokasi periode harus cukup; tidak boleh minus.
        const currentBalance = readPeriodBalance(input.memberId, periodKey).balanceRp;
        if (currentBalance < input.allocationAmountRp) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Saldo alokasi bulanan tidak cukup untuk transaksi ini.",
          );
        }

        db.prepare(
          `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
           VALUES (?, ?, ?, ?, ?)`,
        ).run(attemptKey, input.shiftId, actor.userId, requestHash, nowMs);
        db.prepare(
          `INSERT INTO checkout_attempt_quotes (attempt_key, quote_json, cash_received_rp, change_rp)
           VALUES (?, ?, ?, ?)`,
        ).run(
          attemptKey,
          JSON.stringify({
            shiftId: input.shiftId,
            cashierId: actor.userId,
            memberId: input.memberId,
            periodKey,
            items: resolvedLines,
            totalRp,
            allocationAmountRp: input.allocationAmountRp,
            cashRemainderRp,
          }),
          cashReceivedRp,
          changeRp,
        );

        const saleNo = `ALC-${nowMs}-${hashHex.slice(0, 8).toUpperCase()}`;
        const saleInsert = db
          .prepare(
            `INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp)
             VALUES (?, ?, ?, ?)`,
          )
          .run(saleNo, attemptKey, nowMs, totalRp);
        const saleId = Number(saleInsert.lastInsertRowid);

        for (const line of resolvedLines) {
          const siInsert = db
            .prepare(
              `INSERT INTO sale_items
               (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
            )
            .run(
              saleId,
              line.productId,
              line.sku,
              line.name,
              line.quantity,
              line.unitPriceRp,
              line.lineTotalRp,
            );
          db.prepare(
            `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
             VALUES (?, 'SALE', ?, ?, ?, ?)`,
          ).run(line.productId, -line.quantity, Number(siInsert.lastInsertRowid), actor.userId, nowMs);
        }

        if (cashRemainderRp > 0) {
          db.prepare(
            `INSERT INTO payments (sale_id, method_code, amount_rp, evidence_ref, verified_by, verified_at_ms)
             VALUES (?, 'CASH', ?, NULL, NULL, NULL)`,
          ).run(saleId, cashRemainderRp);
        }

        // Debit alokasi tercatat terpisah di member_allocation_entries (bukan piutang).
        db.prepare(
          `INSERT INTO member_allocation_entries (
             entry_key, request_hash, member_id, period_key, kind, delta_rp,
             funding_source, approval_ref, sale_id, attempt_key, actor_id, created_at_ms
           ) VALUES (?, ?, ?, ?, 'CHECKOUT_DEBIT', ?, NULL, NULL, ?, ?, ?, ?)`,
        ).run(
          `debit:${attemptKey}`,
          requestHash,
          input.memberId,
          periodKey,
          -input.allocationAmountRp,
          saleId,
          attemptKey,
          actor.userId,
          nowMs,
        );

        writeCheckoutAudit(db, {
          actorId: actor.userId,
          action: "CHECKOUT_COMMITTED",
          entityType: "sales",
          entityId: saleId,
          details: {
            saleNo,
            totalRp,
            memberId: input.memberId,
            periodKey,
            allocationDebitedRp: input.allocationAmountRp,
            cashRemainderRp,
            receivableCreated: false,
          },
          nowMs,
        });

        const balanceAfterRp = readPeriodBalance(input.memberId, periodKey).balanceRp;
        db.exec("COMMIT");
        return {
          saleId,
          saleNo,
          attemptKey,
          requestHash: hashHex,
          status: "COMMITTED",
          totalRp,
          committedAtMs: nowMs,
          memberId: input.memberId,
          periodKey,
          allocationDebitedRp: input.allocationAmountRp,
          allocationBalanceAfterRp: balanceAfterRp,
          cashRemainderRp,
          cashReceivedRp,
          changeRp,
          receivableCreated: false,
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
  };
}

// ============================================================================
// Kandidat V2-WP-033: Kredit member, piutang, pelunasan, potongan gaji & tagihan
// Status: SEBAGIAN — BIZ-01, BIZ-12, BIZ-13, BIZ-15, BIZ-16 masih PENDING.
// Potongan gaji hanya berdasarkan dokumen & bukti konfirmasi (bukan trigger tanggal).
// ============================================================================

export type ReceivableEntryKind =
  | "CREDIT_SALE"
  | "REPAYMENT"
  | "SALARY_DEDUCTION_SETTLEMENT";

export type ReceivablePaymentChannel = "CASH" | "SALARY_DEDUCTION" | "BANK_PROOF_MANUAL";

export type ConfigureCreditPolicyInput = {
  memberId: number;
  creditLimitRp: number;
  dueDays?: number | null;
  active?: boolean;
};

export type CreditPolicyDto = {
  memberId: number;
  creditLimitRp: number;
  dueDays: number | null;
  active: boolean;
  updatedBy: number;
  updatedAtMs: number;
};

export type CommitCreditCheckoutInput = {
  attemptKey: string;
  shiftId: number;
  memberId: number;
  periodKey: string;
  items: Array<{ productId: number; quantity: number }>;
  creditAmountRp: number;
  cashReceivedRp?: number;
  approvedTotalRp?: number;
  approvedUnitPrices?: Array<{ productId: number; unitPriceRp: number }>;
};

export type CommitCreditCheckoutResult = {
  saleId: number;
  saleNo: string;
  attemptKey: string;
  requestHash: string;
  status: "COMMITTED";
  totalRp: number;
  committedAtMs: number;
  memberId: number;
  periodKey: string;
  creditChargedRp: number;
  receivableBalanceAfterRp: number;
  dueAtMs: number | null;
  cashRemainderRp: number;
  cashReceivedRp: number;
  changeRp: number;
  cashInflowFromCreditRp: 0;
  duplicate: boolean;
};

export type RepayReceivableInput = {
  repaymentKey: string;
  memberId: number;
  periodKey: string;
  amountRp: number;
  paymentChannel: "CASH" | "BANK_PROOF_MANUAL";
  shiftId?: number;
  evidenceRef?: string;
};

export type SettleSalaryDeductionInput = {
  settlementKey: string;
  memberId: number;
  periodKey: string;
  amountRp: number;
  documentRef: string;
  settlementProofConfirmed: boolean;
};

export type ReceivableEntryResult = {
  id: number;
  entryKey: string;
  memberId: number;
  periodKey: string;
  kind: ReceivableEntryKind;
  deltaRp: number;
  paymentChannel: ReceivablePaymentChannel | null;
  evidenceRef: string | null;
  cashMovementId: number | null;
  receivableBalanceAfterRp: number;
  actorId: number;
  createdAtMs: number;
  duplicate: boolean;
};

export type BillingStatementDto = {
  memberId: number;
  periodKey: string;
  creditTotalRp: number;
  repaymentTotalRp: number;
  salaryDeductionTotalRp: number;
  cashRepaidRp: number;
  outstandingRp: number;
};

export type MemberTransactionHistoryDto = {
  memberId: number;
  sales: Array<{
    saleId: number;
    saleNo: string;
    attemptKey: string;
    totalRp: number;
    committedAtMs: number;
    fundingType: "ALLOCATION" | "CREDIT";
  }>;
  allocations: Array<{
    id: number;
    periodKey: string;
    kind: AllocationEntryKind;
    deltaRp: number;
    createdAtMs: number;
  }>;
  receivables: Array<{
    id: number;
    periodKey: string;
    kind: ReceivableEntryKind;
    deltaRp: number;
    paymentChannel: ReceivablePaymentChannel | null;
    cashMovementId: number | null;
    createdAtMs: number;
  }>;
};

function assertBiz15OperationalGate(): void {
  const isOperational =
    process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
  if (isOperational && process.env.POS_BIZ_15_APPROVED !== "1") {
    throw new ForbiddenError(
      "Fitur kredit & piutang kandidat (V2-WP-033) dinonaktifkan pada profil operasional sampai BIZ-12..16 disahkan tertulis.",
    );
  }
}

/**
 * DDL idempoten kandidat V2-WP-033 (kebijakan limit kredit & ledger piutang member).
 * Terpisah dari ledger alokasi bulanan dan kas; tidak menyentuh migrasi 0001..0007.
 */
export function ensureCreditCandidateTables(db: DatabaseSync): void {
  ensureAllocationCandidateTables(db);
  ensureShiftCashTables(db);
  db.exec(`
    CREATE TABLE IF NOT EXISTS member_credit_policies (
      member_id INTEGER PRIMARY KEY REFERENCES members(id),
      credit_limit_rp INTEGER NOT NULL CHECK (credit_limit_rp >= 0),
      due_days INTEGER CHECK (due_days IS NULL OR due_days > 0),
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
      updated_by INTEGER NOT NULL REFERENCES users(id),
      updated_at_ms INTEGER NOT NULL
    ) STRICT;

    CREATE TABLE IF NOT EXISTS member_receivable_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_key TEXT NOT NULL UNIQUE,
      request_hash BLOB NOT NULL,
      member_id INTEGER NOT NULL REFERENCES members(id),
      period_key TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('CREDIT_SALE', 'REPAYMENT', 'SALARY_DEDUCTION_SETTLEMENT')),
      delta_rp INTEGER NOT NULL CHECK (delta_rp != 0),
      sale_id INTEGER REFERENCES sales(id),
      attempt_key TEXT,
      payment_channel TEXT CHECK (payment_channel IN ('CASH', 'SALARY_DEDUCTION', 'BANK_PROOF_MANUAL')),
      evidence_ref TEXT,
      confirmed_by INTEGER REFERENCES users(id),
      confirmed_at_ms INTEGER,
      due_at_ms INTEGER,
      cash_movement_id INTEGER REFERENCES cash_movements(id),
      actor_id INTEGER NOT NULL REFERENCES users(id),
      created_at_ms INTEGER NOT NULL
    ) STRICT;

    CREATE INDEX IF NOT EXISTS idx_member_recv_member_period
      ON member_receivable_entries(member_id, period_key, id);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_member_recv_credit_attempt
      ON member_receivable_entries(attempt_key)
      WHERE kind = 'CREDIT_SALE' AND attempt_key IS NOT NULL;
  `);
}

export function createCreditCandidateService(
  db: DatabaseSync,
  options: { now?: () => number } = {},
) {
  ensureCreditCandidateTables(db);
  const now = options.now ?? (() => Date.now());

  const assertDbActor = (
    actor: SessionUser,
    allowedRoles: readonly ("ADMIN" | "CASHIER")[],
    forbiddenMessage: string,
  ): void => {
    if (!actor || !Number.isInteger(actor.userId) || actor.userId <= 0) {
      throw new AuthRequiredError();
    }
    const row = db
      .prepare("SELECT id, role, active FROM users WHERE id = ?")
      .get(actor.userId) as { id: number; role: string; active: number } | undefined;
    if (!row || row.active !== 1) {
      throw new AuthRequiredError();
    }
    if (!allowedRoles.includes(row.role as "ADMIN" | "CASHIER")) {
      throw new ForbiddenError(forbiddenMessage);
    }
  };

  const readTotalReceivable = (memberId: number): number => {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(delta_rp), 0) AS outstanding_rp
         FROM member_receivable_entries WHERE member_id = ?`,
      )
      .get(memberId) as { outstanding_rp: number };
    return Number(row.outstanding_rp);
  };

  const readPeriodReceivable = (memberId: number, periodKey: string): number => {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(delta_rp), 0) AS outstanding_rp
         FROM member_receivable_entries WHERE member_id = ? AND period_key = ?`,
      )
      .get(memberId, periodKey) as { outstanding_rp: number };
    return Number(row.outstanding_rp);
  };

  const readReceivableUpToEntry = (memberId: number, entryId: number): number => {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(delta_rp), 0) AS outstanding_rp
         FROM member_receivable_entries WHERE member_id = ? AND id <= ?`,
      )
      .get(memberId, entryId) as { outstanding_rp: number };
    return Number(row.outstanding_rp);
  };

  return {
    configureCreditPolicy(actor: SessionUser, input: ConfigureCreditPolicyInput): CreditPolicyDto {
      assertDbActor(actor, ["ADMIN"], "Hanya ADMIN yang boleh mengatur batas kredit member.");
      assertBiz15OperationalGate();
      if (!Number.isInteger(input.memberId) || input.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      if (!Number.isSafeInteger(input.creditLimitRp) || input.creditLimitRp < 0) {
        throw new ValidationError("creditLimitRp harus bilangan bulat non-negatif.", "creditLimitRp");
      }
      const dueDays = input.dueDays === undefined ? null : input.dueDays;
      if (dueDays !== null && (!Number.isSafeInteger(dueDays) || dueDays <= 0)) {
        throw new ValidationError("dueDays harus bilangan bulat positif atau null.", "dueDays");
      }
      if (input.active !== undefined && typeof input.active !== "boolean") {
        throw new ValidationError("active wajib boolean.", "active");
      }
      const active = input.active !== undefined ? input.active : true;

      const member = db
        .prepare("SELECT id, active, credit_eligible FROM members WHERE id = ?")
        .get(input.memberId) as { id: number; active: number; credit_eligible: number } | undefined;
      if (!member) {
        throw new NotFoundError("Member tidak ditemukan.");
      }
      if (member.active !== 1 || member.credit_eligible !== 1) {
        throw new CheckoutError(
          "CONFLICT",
          409,
          "Member nonaktif atau belum layak kredit tidak dapat diberi kebijakan limit.",
        );
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        db.prepare(
          `INSERT INTO member_credit_policies (member_id, credit_limit_rp, due_days, active, updated_by, updated_at_ms)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(member_id) DO UPDATE SET
             credit_limit_rp = excluded.credit_limit_rp,
             due_days = excluded.due_days,
             active = excluded.active,
             updated_by = excluded.updated_by,
             updated_at_ms = excluded.updated_at_ms`,
        ).run(input.memberId, input.creditLimitRp, dueDays, active ? 1 : 0, actor.userId, nowMs);

        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "MEMBER_UPDATED",
          entityType: "members",
          entityId: input.memberId,
          details: {
            kind: "CREDIT_POLICY_CONFIGURED",
            creditLimitRp: input.creditLimitRp,
            dueDays,
            active,
          },
          nowMs,
        });
        db.exec("COMMIT");
        return {
          memberId: input.memberId,
          creditLimitRp: input.creditLimitRp,
          dueDays,
          active,
          updatedBy: actor.userId,
          updatedAtMs: nowMs,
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

    commitCreditCheckout(
      actor: SessionUser,
      input: CommitCreditCheckoutInput,
    ): CommitCreditCheckoutResult {
      assertDbActor(
        actor,
        ["CASHIER"],
        "Hanya CASHIER yang boleh melakukan checkout kredit member.",
      );
      assertBiz15OperationalGate();

      const attemptKey = assertAttemptKey(input.attemptKey);
      if (!Number.isInteger(input.shiftId) || input.shiftId <= 0) {
        throw new ValidationError("shiftId tidak valid.", "shiftId");
      }
      if (!Number.isInteger(input.memberId) || input.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const periodKey = validatePeriodKey(input.periodKey);
      if (!Array.isArray(input.items) || input.items.length === 0) {
        throw new ValidationError("items wajib diisi.", "items");
      }
      if (!Number.isSafeInteger(input.creditAmountRp) || input.creditAmountRp <= 0) {
        throw new ValidationError("creditAmountRp harus bilangan bulat positif.", "creditAmountRp");
      }
      const normalizedCashReceivedRp =
        input.cashReceivedRp === undefined ? 0 : input.cashReceivedRp;
      if (!Number.isSafeInteger(normalizedCashReceivedRp) || normalizedCashReceivedRp < 0) {
        throw new ValidationError(
          "cashReceivedRp harus bilangan bulat non-negatif.",
          "cashReceivedRp",
        );
      }
      if (
        input.approvedTotalRp !== undefined &&
        (!Number.isSafeInteger(input.approvedTotalRp) || input.approvedTotalRp < 0)
      ) {
        throw new ValidationError("approvedTotalRp tidak valid.", "approvedTotalRp");
      }
      if (
        input.approvedTotalRp === undefined &&
        (!Array.isArray(input.approvedUnitPrices) || input.approvedUnitPrices.length === 0)
      ) {
        throw new ValidationError(
          "approvedTotalRp atau approvedUnitPrices lengkap wajib diisi.",
          "approvedTotalRp",
        );
      }

      const rawItems = input.items.map((item) => {
        if (
          !item ||
          !Number.isInteger(item.productId) ||
          item.productId <= 0 ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          throw new ValidationError("Item keranjang tidak valid.", "items");
        }
        return { productId: item.productId, quantity: item.quantity };
      });
      const aggregated = new Map<number, number>();
      for (const item of rawItems) {
        const nextQty = (aggregated.get(item.productId) ?? 0) + item.quantity;
        if (!Number.isSafeInteger(nextQty)) {
          throw new ValidationError("Kuantitas item melebihi batas aman.", "items");
        }
        aggregated.set(item.productId, nextQty);
      }
      const normalizedItems = Array.from(aggregated.entries())
        .sort(([a], [b]) => a - b)
        .map(([productId, quantity]) => ({ productId, quantity }));

      const canonical = JSON.stringify({
        shiftId: input.shiftId,
        cashierId: actor.userId,
        memberId: input.memberId,
        periodKey,
        items: normalizedItems,
        creditAmountRp: input.creditAmountRp,
        cashReceivedRp: normalizedCashReceivedRp,
        approvedTotalRp: input.approvedTotalRp ?? null,
        approvedUnitPrices: input.approvedUnitPrices
          ? [...input.approvedUnitPrices].sort((a, b) => a.productId - b.productId)
          : null,
      });
      const requestHash = createHash("sha256").update(canonical).digest();
      const hashHex = requestHash.toString("hex");

      const loadCommittedCredit = (): CommitCreditCheckoutResult | null => {
        const sale = db
          .prepare(
            `SELECT id, sale_no, attempt_key, committed_at_ms, total_rp
             FROM sales WHERE attempt_key = ?`,
          )
          .get(attemptKey) as SaleRow | undefined;
        if (!sale) return null;
        const recvEntry = db
          .prepare(
            `SELECT id, member_id, period_key, delta_rp, due_at_ms
             FROM member_receivable_entries
             WHERE attempt_key = ? AND kind = 'CREDIT_SALE'`,
          )
          .get(attemptKey) as
          | {
              id: number;
              member_id: number;
              period_key: string;
              delta_rp: number;
              due_at_ms: number | null;
            }
          | undefined;
        if (!recvEntry) return null;
        const cashPayment = db
          .prepare(`SELECT amount_rp FROM payments WHERE sale_id = ? AND method_code = 'CASH'`)
          .get(sale.id) as { amount_rp: number } | undefined;
        const quoteRow = db
          .prepare(`SELECT cash_received_rp, change_rp FROM checkout_attempt_quotes WHERE attempt_key = ?`)
          .get(attemptKey) as { cash_received_rp: number | null; change_rp: number | null } | undefined;
        return {
          saleId: sale.id,
          saleNo: sale.sale_no,
          attemptKey: sale.attempt_key,
          requestHash: hashHex,
          status: "COMMITTED",
          totalRp: Number(sale.total_rp),
          committedAtMs: Number(sale.committed_at_ms),
          memberId: recvEntry.member_id,
          periodKey: recvEntry.period_key,
          creditChargedRp: Number(recvEntry.delta_rp),
          receivableBalanceAfterRp: readReceivableUpToEntry(recvEntry.member_id, recvEntry.id),
          dueAtMs: recvEntry.due_at_ms === null ? null : Number(recvEntry.due_at_ms),
          cashRemainderRp: cashPayment ? Number(cashPayment.amount_rp) : 0,
          cashReceivedRp: Number(quoteRow?.cash_received_rp ?? 0),
          changeRp: Number(quoteRow?.change_rp ?? 0),
          cashInflowFromCreditRp: 0,
          duplicate: true,
        };
      };

      const existingAttempt = db
        .prepare(
          `SELECT attempt_key, request_hash, abandoned_at_ms
           FROM checkout_attempts WHERE attempt_key = ?`,
        )
        .get(attemptKey) as
        | { attempt_key: string; request_hash: Uint8Array; abandoned_at_ms: number | null }
        | undefined;
      if (existingAttempt) {
        if (!Buffer.from(existingAttempt.request_hash).equals(requestHash)) {
          throw new IdempotencyConflictError();
        }
        if (existingAttempt.abandoned_at_ms !== null) {
          throw new AttemptAbandonedError();
        }
        const committed = loadCommittedCredit();
        if (committed) {
          return committed;
        }
        throw new IdempotencyConflictError("attemptKey sedang/belum selesai diproses.");
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        const shift = db
          .prepare(`SELECT id, cashier_id, closed_at_ms FROM shifts WHERE id = ?`)
          .get(input.shiftId) as
          | { id: number; cashier_id: number; closed_at_ms: number | null }
          | undefined;
        if (!shift || shift.closed_at_ms !== null || shift.cashier_id !== actor.userId) {
          throw new ShiftNotActiveError();
        }

        const member = db
          .prepare(`SELECT id, active, credit_eligible FROM members WHERE id = ?`)
          .get(input.memberId) as
          | { id: number; active: number; credit_eligible: number }
          | undefined;
        if (!member) {
          throw new NotFoundError("Member tidak ditemukan.");
        }
        if (member.active !== 1 || member.credit_eligible !== 1) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Member nonaktif atau belum layak kredit tidak boleh melakukan transaksi kredit.",
          );
        }

        const policy = db
          .prepare(
            `SELECT credit_limit_rp, due_days, active FROM member_credit_policies WHERE member_id = ?`,
          )
          .get(input.memberId) as
          | { credit_limit_rp: number; due_days: number | null; active: number }
          | undefined;
        if (!policy || policy.active !== 1) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Kebijakan batas kredit member belum tersedia atau nonaktif.",
          );
        }

        // NEG-01: cek batas kredit di dalam write transaction (tolak bila melampaui limit).
        const currentOutstanding = readTotalReceivable(input.memberId);
        if (currentOutstanding + input.creditAmountRp > Number(policy.credit_limit_rp)) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Transaksi kredit melebihi batas kredit member.",
          );
        }

        let totalRp = 0;
        const resolvedLines: Array<{
          productId: number;
          sku: string;
          name: string;
          quantity: number;
          unitPriceRp: number;
          lineTotalRp: number;
        }> = [];
        for (const item of normalizedItems) {
          const product = db
            .prepare(`SELECT id, sku, name, price_rp, active FROM products WHERE id = ?`)
            .get(item.productId) as
            | { id: number; sku: string; name: string; price_rp: number; active: number }
            | undefined;
          if (!product || product.active !== 1) {
            throw new ValidationError("Produk tidak ditemukan atau nonaktif.", "items");
          }
          const stock = getStockBalance(db, product.id);
          const available = stock ? stock.onHand : 0;
          if (available < item.quantity) {
            throw new InsufficientStockError(`Stok ${product.name} tidak mencukupi.`);
          }
          const lineTotalRp = product.price_rp * item.quantity;
          if (!Number.isSafeInteger(lineTotalRp)) {
            throw new ValidationError("Total baris belanja melebihi batas aman.", "items");
          }
          const nextTotalRp = totalRp + lineTotalRp;
          if (!Number.isSafeInteger(nextTotalRp)) {
            throw new ValidationError("Total belanja melebihi batas aman.", "items");
          }
          totalRp = nextTotalRp;
          resolvedLines.push({
            productId: product.id,
            sku: product.sku,
            name: product.name,
            quantity: item.quantity,
            unitPriceRp: product.price_rp,
            lineTotalRp,
          });
        }

        if (input.approvedUnitPrices !== undefined) {
          const approvedMap = new Map(
            input.approvedUnitPrices.map((p) => [p.productId, p.unitPriceRp]),
          );
          for (const line of resolvedLines) {
            const approvedUnit = approvedMap.get(line.productId);
            if (approvedUnit === undefined) {
              throw new ValidationError(
                `Snapshot harga disetujui untuk ${line.name} wajib disertakan.`,
                "approvedUnitPrices",
              );
            }
            if (approvedUnit !== line.unitPriceRp) {
              throw new PriceChangedError(
                `Harga ${line.name} berubah dari nilai yang disetujui.`,
              );
            }
          }
        }
        if (input.approvedTotalRp !== undefined && input.approvedTotalRp !== totalRp) {
          throw new PriceChangedError(
            "Total belanja berubah dari nilai yang disetujui. Silakan periksa harga terbaru.",
          );
        }

        if (input.creditAmountRp > totalRp) {
          throw new ValidationError(
            "creditAmountRp tidak boleh melebihi total belanja.",
            "creditAmountRp",
          );
        }
        const cashRemainderRp = totalRp - input.creditAmountRp;
        const cashReceivedRp = normalizedCashReceivedRp;
        if (cashRemainderRp === 0 && cashReceivedRp > 0) {
          throw new ValidationError(
            "Pembayaran tunai positif tidak diperbolehkan saat total sudah tertutup kredit penuh.",
            "cashReceivedRp",
          );
        }
        if (cashRemainderRp > 0 && cashReceivedRp < cashRemainderRp) {
          throw new ValidationError(
            "cashReceivedRp wajib mencukupi sisa pembayaran tunai.",
            "cashReceivedRp",
          );
        }
        const changeRp = cashRemainderRp === 0 ? 0 : cashReceivedRp - cashRemainderRp;
        const dueAtMs =
          policy.due_days !== null ? nowMs + Number(policy.due_days) * 86_400_000 : null;

        db.prepare(
          `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
           VALUES (?, ?, ?, ?, ?)`,
        ).run(attemptKey, input.shiftId, actor.userId, requestHash, nowMs);
        db.prepare(
          `INSERT INTO checkout_attempt_quotes (attempt_key, quote_json, cash_received_rp, change_rp)
           VALUES (?, ?, ?, ?)`,
        ).run(
          attemptKey,
          JSON.stringify({
            shiftId: input.shiftId,
            cashierId: actor.userId,
            memberId: input.memberId,
            periodKey,
            items: resolvedLines,
            totalRp,
            creditAmountRp: input.creditAmountRp,
            cashRemainderRp,
          }),
          cashReceivedRp,
          changeRp,
        );

        const saleNo = `CRD-${nowMs}-${hashHex.slice(0, 8).toUpperCase()}`;
        const saleInsert = db
          .prepare(
            `INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp)
             VALUES (?, ?, ?, ?)`,
          )
          .run(saleNo, attemptKey, nowMs, totalRp);
        const saleId = Number(saleInsert.lastInsertRowid);

        for (const line of resolvedLines) {
          const siInsert = db
            .prepare(
              `INSERT INTO sale_items
               (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
            )
            .run(
              saleId,
              line.productId,
              line.sku,
              line.name,
              line.quantity,
              line.unitPriceRp,
              line.lineTotalRp,
            );
          db.prepare(
            `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
             VALUES (?, 'SALE', ?, ?, ?, ?)`,
          ).run(line.productId, -line.quantity, Number(siInsert.lastInsertRowid), actor.userId, nowMs);
        }

        if (cashRemainderRp > 0) {
          db.prepare(
            `INSERT INTO payments (sale_id, method_code, amount_rp, evidence_ref, verified_by, verified_at_ms)
             VALUES (?, 'CASH', ?, NULL, NULL, NULL)`,
          ).run(saleId, cashRemainderRp);
        }

        // V2-TASK-099/115: porsi kredit tercatat di member_receivable_entries (BUKAN kas masuk).
        const recvInsert = db
          .prepare(
            `INSERT INTO member_receivable_entries (
               entry_key, request_hash, member_id, period_key, kind, delta_rp,
               sale_id, attempt_key, payment_channel, evidence_ref, confirmed_by,
               confirmed_at_ms, due_at_ms, cash_movement_id, actor_id, created_at_ms
             ) VALUES (?, ?, ?, ?, 'CREDIT_SALE', ?, ?, ?, NULL, NULL, NULL, NULL, ?, NULL, ?, ?)`,
          )
          .run(
            `credit:${attemptKey}`,
            requestHash,
            input.memberId,
            periodKey,
            input.creditAmountRp,
            saleId,
            attemptKey,
            dueAtMs,
            actor.userId,
            nowMs,
          );
        const recvEntryId = Number(recvInsert.lastInsertRowid);

        writeCheckoutAudit(db, {
          actorId: actor.userId,
          action: "CHECKOUT_COMMITTED",
          entityType: "sales",
          entityId: saleId,
          details: {
            saleNo,
            totalRp,
            memberId: input.memberId,
            periodKey,
            creditChargedRp: input.creditAmountRp,
            cashRemainderRp,
            cashInflowFromCreditRp: 0,
          },
          nowMs,
        });

        const balanceAfterRp = readReceivableUpToEntry(input.memberId, recvEntryId);
        db.exec("COMMIT");
        return {
          saleId,
          saleNo,
          attemptKey,
          requestHash: hashHex,
          status: "COMMITTED",
          totalRp,
          committedAtMs: nowMs,
          memberId: input.memberId,
          periodKey,
          creditChargedRp: input.creditAmountRp,
          receivableBalanceAfterRp: balanceAfterRp,
          dueAtMs,
          cashRemainderRp,
          cashReceivedRp,
          changeRp,
          cashInflowFromCreditRp: 0,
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

    repayReceivable(actor: SessionUser, input: RepayReceivableInput): ReceivableEntryResult {
      const allowedRoles: readonly ("ADMIN" | "CASHIER")[] =
        input.paymentChannel === "CASH" ? ["CASHIER"] : ["ADMIN"];
      assertDbActor(
        actor,
        allowedRoles,
        input.paymentChannel === "CASH"
          ? "Pelunasan tunai ke laci shift hanya untuk CASHIER."
          : "Pelunasan bukti transfer non-tunai hanya untuk ADMIN.",
      );
      assertBiz15OperationalGate();

      const repaymentKey = assertAttemptKey(input.repaymentKey);
      if (!Number.isInteger(input.memberId) || input.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const periodKey = validatePeriodKey(input.periodKey);
      if (!Number.isSafeInteger(input.amountRp) || input.amountRp <= 0) {
        throw new ValidationError("amountRp harus bilangan bulat positif.", "amountRp");
      }
      if (input.paymentChannel !== "CASH" && input.paymentChannel !== "BANK_PROOF_MANUAL") {
        throw new ValidationError("paymentChannel tidak valid.", "paymentChannel");
      }
      const evidenceRef =
        typeof input.evidenceRef === "string" && input.evidenceRef.trim().length > 0
          ? input.evidenceRef.trim()
          : null;
      if (input.paymentChannel === "CASH" && (!Number.isInteger(input.shiftId) || input.shiftId! <= 0)) {
        throw new ValidationError("shiftId aktif wajib diisi untuk pelunasan tunai.", "shiftId");
      }
      if (input.paymentChannel === "BANK_PROOF_MANUAL" && !evidenceRef) {
        throw new ValidationError("evidenceRef wajib diisi untuk bukti transfer.", "evidenceRef");
      }

      const canonical = JSON.stringify({
        memberId: input.memberId,
        periodKey,
        amountRp: input.amountRp,
        paymentChannel: input.paymentChannel,
        shiftId: input.shiftId ?? null,
        evidenceRef,
      });
      const requestHash = createHash("sha256").update(canonical).digest();

      const existing = db
        .prepare(
          `SELECT id, entry_key, request_hash, member_id, period_key, kind, delta_rp,
                  payment_channel, evidence_ref, cash_movement_id, actor_id, created_at_ms
           FROM member_receivable_entries WHERE entry_key = ?`,
        )
        .get(repaymentKey) as
        | {
            id: number;
            entry_key: string;
            request_hash: Uint8Array;
            member_id: number;
            period_key: string;
            kind: ReceivableEntryKind;
            delta_rp: number;
            payment_channel: ReceivablePaymentChannel | null;
            evidence_ref: string | null;
            cash_movement_id: number | null;
            actor_id: number;
            created_at_ms: number;
          }
        | undefined;
      if (existing) {
        if (!Buffer.from(existing.request_hash).equals(requestHash)) {
          throw new IdempotencyConflictError("repaymentKey sudah dipakai dengan payload berbeda.");
        }
        return {
          id: existing.id,
          entryKey: existing.entry_key,
          memberId: existing.member_id,
          periodKey: existing.period_key,
          kind: existing.kind,
          deltaRp: Number(existing.delta_rp),
          paymentChannel: existing.payment_channel,
          evidenceRef: existing.evidence_ref,
          cashMovementId: existing.cash_movement_id,
          receivableBalanceAfterRp: readReceivableUpToEntry(existing.member_id, existing.id),
          actorId: existing.actor_id,
          createdAtMs: existing.created_at_ms,
          duplicate: true,
        };
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        const member = db
          .prepare("SELECT id FROM members WHERE id = ?")
          .get(input.memberId) as { id: number } | undefined;
        if (!member) {
          throw new NotFoundError("Member tidak ditemukan.");
        }

        // NEG-02: tolak overpay pada periode target agar saldo piutang periode tidak pernah negatif.
        const periodOutstanding = readPeriodReceivable(input.memberId, periodKey);
        if (input.amountRp > periodOutstanding) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Nominal pelunasan melebihi saldo piutang member pada periode target.",
          );
        }

        // NEG-02: pelunasan tunai wajib mencatat kas masuk (CASH_IN) di shift aktif secara atomik.
        let cashMovementId: number | null = null;
        if (input.paymentChannel === "CASH") {
          cashMovementId = recordShiftReceivableCashIn(db, {
            attemptKey: `recv-repay:${repaymentKey}`,
            shiftId: input.shiftId!,
            cashierId: actor.userId,
            amountRp: input.amountRp,
            referenceCode: repaymentKey,
            nowMs,
          });
        }

        const insertRes = db
          .prepare(
            `INSERT INTO member_receivable_entries (
               entry_key, request_hash, member_id, period_key, kind, delta_rp,
               sale_id, attempt_key, payment_channel, evidence_ref, confirmed_by,
               confirmed_at_ms, due_at_ms, cash_movement_id, actor_id, created_at_ms
             ) VALUES (?, ?, ?, ?, 'REPAYMENT', ?, NULL, NULL, ?, ?, ?, ?, NULL, ?, ?, ?)`,
          )
          .run(
            repaymentKey,
            requestHash,
            input.memberId,
            periodKey,
            -input.amountRp,
            input.paymentChannel,
            evidenceRef,
            actor.userId,
            nowMs,
            cashMovementId,
            actor.userId,
            nowMs,
          );
        const entryId = Number(insertRes.lastInsertRowid);

        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "MEMBER_UPDATED",
          entityType: "members",
          entityId: input.memberId,
          details: {
            kind: "RECEIVABLE_REPAYMENT",
            repaymentKey,
            periodKey,
            amountRp: input.amountRp,
            paymentChannel: input.paymentChannel,
            cashMovementId,
          },
          nowMs,
        });

        const balanceAfter = readReceivableUpToEntry(input.memberId, entryId);
        db.exec("COMMIT");
        return {
          id: entryId,
          entryKey: repaymentKey,
          memberId: input.memberId,
          periodKey,
          kind: "REPAYMENT",
          deltaRp: -input.amountRp,
          paymentChannel: input.paymentChannel,
          evidenceRef,
          cashMovementId,
          receivableBalanceAfterRp: balanceAfter,
          actorId: actor.userId,
          createdAtMs: nowMs,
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

    settleSalaryDeduction(
      actor: SessionUser,
      input: SettleSalaryDeductionInput,
    ): ReceivableEntryResult {
      assertDbActor(
        actor,
        ["ADMIN"],
        "Hanya ADMIN yang boleh mengonfirmasi pelunasan potongan gaji.",
      );
      assertBiz15OperationalGate();

      const settlementKey = assertAttemptKey(input.settlementKey);
      if (!Number.isInteger(input.memberId) || input.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const periodKey = validatePeriodKey(input.periodKey);
      if (!Number.isSafeInteger(input.amountRp) || input.amountRp <= 0) {
        throw new ValidationError("amountRp harus bilangan bulat positif.", "amountRp");
      }
      const documentRef = typeof input.documentRef === "string" ? input.documentRef.trim() : "";
      if (!documentRef) {
        throw new ValidationError("documentRef bukti potongan gaji wajib diisi.", "documentRef");
      }
      // V2-TASK-125: bukti belum terkonfirmasi tidak boleh melunasi piutang.
      if (input.settlementProofConfirmed !== true) {
        throw new ValidationError(
          "Pelunasan potongan gaji memerlukan konfirmasi bukti penerimaan (settlementProofConfirmed=true).",
          "settlementProofConfirmed",
        );
      }

      const canonical = JSON.stringify({
        memberId: input.memberId,
        periodKey,
        amountRp: input.amountRp,
        documentRef,
        settlementProofConfirmed: true,
      });
      const requestHash = createHash("sha256").update(canonical).digest();

      const existing = db
        .prepare(
          `SELECT id, entry_key, request_hash, member_id, period_key, kind, delta_rp,
                  payment_channel, evidence_ref, cash_movement_id, actor_id, created_at_ms
           FROM member_receivable_entries WHERE entry_key = ?`,
        )
        .get(settlementKey) as
        | {
            id: number;
            entry_key: string;
            request_hash: Uint8Array;
            member_id: number;
            period_key: string;
            kind: ReceivableEntryKind;
            delta_rp: number;
            payment_channel: ReceivablePaymentChannel | null;
            evidence_ref: string | null;
            cash_movement_id: number | null;
            actor_id: number;
            created_at_ms: number;
          }
        | undefined;
      if (existing) {
        if (!Buffer.from(existing.request_hash).equals(requestHash)) {
          throw new IdempotencyConflictError("settlementKey sudah dipakai dengan payload berbeda.");
        }
        return {
          id: existing.id,
          entryKey: existing.entry_key,
          memberId: existing.member_id,
          periodKey: existing.period_key,
          kind: existing.kind,
          deltaRp: Number(existing.delta_rp),
          paymentChannel: existing.payment_channel,
          evidenceRef: existing.evidence_ref,
          cashMovementId: existing.cash_movement_id,
          receivableBalanceAfterRp: readReceivableUpToEntry(existing.member_id, existing.id),
          actorId: existing.actor_id,
          createdAtMs: existing.created_at_ms,
          duplicate: true,
        };
      }

      const nowMs = now();
      db.exec("BEGIN IMMEDIATE");
      try {
        const member = db
          .prepare("SELECT id FROM members WHERE id = ?")
          .get(input.memberId) as { id: number } | undefined;
        if (!member) {
          throw new NotFoundError("Member tidak ditemukan.");
        }
        const periodOutstanding = readPeriodReceivable(input.memberId, periodKey);
        if (input.amountRp > periodOutstanding) {
          throw new CheckoutError(
            "CONFLICT",
            409,
            "Nominal potongan gaji melebihi saldo piutang member pada periode target.",
          );
        }

        const insertRes = db
          .prepare(
            `INSERT INTO member_receivable_entries (
               entry_key, request_hash, member_id, period_key, kind, delta_rp,
               sale_id, attempt_key, payment_channel, evidence_ref, confirmed_by,
               confirmed_at_ms, due_at_ms, cash_movement_id, actor_id, created_at_ms
             ) VALUES (?, ?, ?, ?, 'SALARY_DEDUCTION_SETTLEMENT', ?, NULL, NULL, 'SALARY_DEDUCTION', ?, ?, ?, NULL, NULL, ?, ?)`,
          )
          .run(
            settlementKey,
            requestHash,
            input.memberId,
            periodKey,
            -input.amountRp,
            documentRef,
            actor.userId,
            nowMs,
            actor.userId,
            nowMs,
          );
        const entryId = Number(insertRes.lastInsertRowid);

        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "MEMBER_UPDATED",
          entityType: "members",
          entityId: input.memberId,
          details: {
            kind: "SALARY_DEDUCTION_SETTLEMENT",
            settlementKey,
            periodKey,
            amountRp: input.amountRp,
            documentRef,
          },
          nowMs,
        });

        const balanceAfter = readReceivableUpToEntry(input.memberId, entryId);
        db.exec("COMMIT");
        return {
          id: entryId,
          entryKey: settlementKey,
          memberId: input.memberId,
          periodKey,
          kind: "SALARY_DEDUCTION_SETTLEMENT",
          deltaRp: -input.amountRp,
          paymentChannel: "SALARY_DEDUCTION",
          evidenceRef: documentRef,
          cashMovementId: null,
          receivableBalanceAfterRp: balanceAfter,
          actorId: actor.userId,
          createdAtMs: nowMs,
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

    getBillingStatement(
      actor: SessionUser,
      query: { memberId: number; periodKey: string },
    ): BillingStatementDto {
      assertDbActor(
        actor,
        ["ADMIN", "CASHIER"],
        "Hanya ADMIN atau CASHIER yang boleh membaca rekap tagihan member.",
      );
      assertBiz15OperationalGate();
      if (!Number.isInteger(query.memberId) || query.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const periodKey = validatePeriodKey(query.periodKey);
      const row = db
        .prepare(
          `SELECT
             COALESCE(SUM(CASE WHEN kind = 'CREDIT_SALE' THEN delta_rp ELSE 0 END), 0) AS credit_total_rp,
             COALESCE(SUM(CASE WHEN kind = 'REPAYMENT' THEN -delta_rp ELSE 0 END), 0) AS repayment_total_rp,
             COALESCE(SUM(CASE WHEN kind = 'SALARY_DEDUCTION_SETTLEMENT' THEN -delta_rp ELSE 0 END), 0) AS salary_deduction_total_rp,
             COALESCE(SUM(CASE WHEN kind = 'REPAYMENT' AND payment_channel = 'CASH' THEN -delta_rp ELSE 0 END), 0) AS cash_repaid_rp,
             COALESCE(SUM(delta_rp), 0) AS outstanding_rp
           FROM member_receivable_entries
           WHERE member_id = ? AND period_key = ?`,
        )
        .get(query.memberId, periodKey) as {
        credit_total_rp: number;
        repayment_total_rp: number;
        salary_deduction_total_rp: number;
        cash_repaid_rp: number;
        outstanding_rp: number;
      };
      return {
        memberId: query.memberId,
        periodKey,
        creditTotalRp: Number(row.credit_total_rp),
        repaymentTotalRp: Number(row.repayment_total_rp),
        salaryDeductionTotalRp: Number(row.salary_deduction_total_rp),
        cashRepaidRp: Number(row.cash_repaid_rp),
        outstandingRp: Number(row.outstanding_rp),
      };
    },

    getMemberTransactionHistory(
      actor: SessionUser,
      query: { memberId: number },
    ): MemberTransactionHistoryDto {
      assertDbActor(
        actor,
        ["ADMIN", "CASHIER"],
        "Hanya ADMIN atau CASHIER yang boleh membaca riwayat transaksi member.",
      );
      assertBiz15OperationalGate();
      if (!Number.isInteger(query.memberId) || query.memberId <= 0) {
        throw new ValidationError("memberId tidak valid.", "memberId");
      }
      const member = db
        .prepare("SELECT id FROM members WHERE id = ?")
        .get(query.memberId) as { id: number } | undefined;
      if (!member) {
        throw new NotFoundError("Member tidak ditemukan.");
      }

      const allocations = db
        .prepare(
          `SELECT id, period_key, kind, delta_rp, sale_id, attempt_key, created_at_ms
           FROM member_allocation_entries WHERE member_id = ? ORDER BY id ASC`,
        )
        .all(query.memberId) as Array<{
        id: number;
        period_key: string;
        kind: AllocationEntryKind;
        delta_rp: number;
        sale_id: number | null;
        attempt_key: string | null;
        created_at_ms: number;
      }>;

      const receivables = db
        .prepare(
          `SELECT id, period_key, kind, delta_rp, sale_id, attempt_key, payment_channel, cash_movement_id, created_at_ms
           FROM member_receivable_entries WHERE member_id = ? ORDER BY id ASC`,
        )
        .all(query.memberId) as Array<{
        id: number;
        period_key: string;
        kind: ReceivableEntryKind;
        delta_rp: number;
        sale_id: number | null;
        attempt_key: string | null;
        payment_channel: ReceivablePaymentChannel | null;
        cash_movement_id: number | null;
        created_at_ms: number;
      }>;

      const sales = db
        .prepare(
          `SELECT s.id AS sale_id, s.sale_no, s.attempt_key, s.total_rp, s.committed_at_ms,
                  CASE
                    WHEN EXISTS (
                      SELECT 1 FROM member_receivable_entries r
                      WHERE r.sale_id = s.id AND r.member_id = ?
                    ) THEN 'CREDIT'
                    ELSE 'ALLOCATION'
                  END AS funding_type
           FROM sales s
           WHERE s.id IN (
             SELECT sale_id FROM member_allocation_entries WHERE member_id = ? AND sale_id IS NOT NULL
             UNION
             SELECT sale_id FROM member_receivable_entries WHERE member_id = ? AND sale_id IS NOT NULL
           )
           ORDER BY s.id ASC`,
        )
        .all(query.memberId, query.memberId, query.memberId) as Array<{
        sale_id: number;
        sale_no: string;
        attempt_key: string;
        total_rp: number;
        committed_at_ms: number;
        funding_type: "ALLOCATION" | "CREDIT";
      }>;

      return {
        memberId: query.memberId,
        sales: sales.map((s) => ({
          saleId: Number(s.sale_id),
          saleNo: String(s.sale_no),
          attemptKey: String(s.attempt_key),
          totalRp: Number(s.total_rp),
          committedAtMs: Number(s.committed_at_ms),
          fundingType: s.funding_type,
        })),
        allocations: allocations.map((a) => ({
          id: Number(a.id),
          periodKey: String(a.period_key),
          kind: a.kind,
          deltaRp: Number(a.delta_rp),
          createdAtMs: Number(a.created_at_ms),
        })),
        receivables: receivables.map((r) => ({
          id: Number(r.id),
          periodKey: String(r.period_key),
          kind: r.kind,
          deltaRp: Number(r.delta_rp),
          paymentChannel: r.payment_channel,
          cashMovementId: r.cash_movement_id === null ? null : Number(r.cash_movement_id),
          createdAtMs: Number(r.created_at_ms),
        })),
      };
    },
  };
}

