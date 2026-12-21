import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import {
  canonicalCheckoutPayload,
  CHECKOUT_HASH_VERSION,
  type CheckoutPaymentMethod,
} from "../../../shared/checkoutHash.ts";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { getStockBalance, resolveIdentityStockImpact } from "../inventory/ledger.ts";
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
    if (paymentRows.length === 0) {
      throw new CheckoutError("CONFLICT", 500, "Data pembayaran untuk penjualan tersimpan tidak lengkap.");
    }
    // NEG-01 & NEG-02: baca seluruh baris pembayaran (tanpa LIMIT 1) dan pastikan SUM(amount_rp) === sales.total_rp.
    const totalPaidRp = paymentRows.reduce((acc, row) => acc + Number(row.amount_rp), 0);
    if (totalPaidRp !== Number(sale.total_rp)) {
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
    const payment = payments[0]!;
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

