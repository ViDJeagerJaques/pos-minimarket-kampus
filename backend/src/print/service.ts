import type { DatabaseSync } from "node:sqlite";
import type { CheckoutPaymentMethod } from "../../../shared/checkoutHash.ts";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { PrintError, PrintValidationError, PrinterUnavailableError, SaleNotFoundError } from "./errors.ts";
import {
  createVirtualPrinterAdapter,
  formatTestSlipText,
  validatePrinterConfigInput,
  type PrinterChannel,
  type PrinterConfig,
} from "./printer.ts";
import { formatReceiptText, validateStoreIdentity, type StoreIdentity } from "./receipt.ts";
import type { PrintPaymentMethod, PrintResult, PrinterAdapter, Receipt, ReceiptView } from "./types.ts";

export type RecentSale = { saleId: number; saleNo: string; committedAtMs: number; totalRp: number; method: PrintPaymentMethod };

export type PrintService = {
  getRecentSales(
    actor: SessionUser,
    options?: { startMs?: number; endMs?: number; limit?: number; offset?: number },
  ): RecentSale[];
  /** Membaca struk dari sale COMMITTED (ADMIN boleh membaca, tidak boleh mencetak). */
  getReceipt(actor: SessionUser, saleId: unknown): ReceiptView;
  /** Mencetak/cetak ulang. Hanya CASHIER pemilik sale. Tidak menulis DB. */
  print(actor: SessionUser, saleId: unknown, body?: unknown): PrintResult;
  /** Membaca identitas toko tervalidasi (null bila belum dikonfigurasi). */
  getStoreIdentity(actor: SessionUser): StoreIdentity | null;
  /** Menyimpan identitas toko tervalidasi (khusus ADMIN). Tidak mengubah transaksi lama. */
  setStoreIdentity(actor: SessionUser, input: unknown): StoreIdentity;
  /** Membaca konfigurasi printer lokal (tanpa mutasi DB). */
  getPrinterConfig(actor: SessionUser): PrinterConfig;
  /** Menyimpan konfigurasi printer (khusus ADMIN, fail-closed sebelum VAL-04). */
  setPrinterConfig(actor: SessionUser, input: unknown): PrinterConfig;
  /** Mencetak test slip tanpa membuat sale/transaksi. */
  printTestSlip(actor: SessionUser): {
    status: "PRINTED";
    channel: string;
    printedAtMs: number;
    text: string;
    demo: true;
  };
};

type SaleRow = {
  id: number;
  sale_no: string;
  committed_at_ms: number;
  total_rp: number;
  attempt_key: string;
  cashier_id: number;
  shift_id: number;
  cashier_username: string | null;
};

type ItemRow = {
  sku: string;
  name: string;
  quantity: number;
  unit_price_rp: number;
  line_total_rp: number;
};

type PaymentRow = {
  method_code: string;
  amount_rp: number;
  evidence_ref: string | null;
  verified_at_ms: number | null;
  cash_received_rp: number | null;
  change_rp: number | null;
};

function assertSaleId(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new PrintValidationError("ID transaksi tidak valid.");
  }
  return value;
}

function asPaymentMethod(value: string): CheckoutPaymentMethod {
  if (value !== "CASH" && value !== "QRIS_MANUAL") {
    throw new PrintError("CONFLICT", 500, "Metode pembayaran pada transaksi tersimpan tidak dikenal.");
  }
  return value;
}

/**
 * Service cetak TASK-021. Membangun struk HANYA dari baris tersimpan
 * (sales → sale_items → payments), memeriksa kepemilikan lewat
 * `sales.attempt_key → checkout_attempts.cashier_id` (AUTHORIZATION §4.3),
 * lalu menyerahkan teks ke adapter printer yang terpisah dari SQLite.
 */
export function createPrintService(
  db: DatabaseSync,
  deps: { printer?: PrinterAdapter; now?: () => number } = {},
): PrintService {
  const printer = deps.printer ?? createVirtualPrinterAdapter({ now: deps.now });

  // Pastikan tabel konfigurasi identitas tersedia saat inisialisasi service,
  // sehingga jalur baca (readStoredIdentity/getReceipt/print) tetap murni read-only.
  db.exec(`
    CREATE TABLE IF NOT EXISTS store_identity_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      store_name TEXT NOT NULL CHECK (length(trim(store_name)) > 0),
      tagline TEXT,
      address TEXT,
      phone TEXT,
      logo_path TEXT,
      approved INTEGER NOT NULL CHECK (approved IN (0, 1)),
      updated_by INTEGER NOT NULL REFERENCES users(id),
      updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS printer_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      channel TEXT NOT NULL CHECK (channel IN ('VIRTUAL', 'WINDOWS_SPOOLER_PENDING_VAL04')),
      device_name TEXT,
      paper_width_mm INTEGER NOT NULL CHECK (paper_width_mm IN (58, 80)),
      updated_by INTEGER NOT NULL REFERENCES users(id),
      updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0)
    ) STRICT;
  `);

  function readPrinterConfig(): PrinterConfig {
    const val04Verified = process.env.POS_VAL_04_APPROVED === "1";
    const row = db
      .prepare("SELECT channel, device_name, paper_width_mm, updated_at_ms FROM printer_config WHERE id = 1")
      .get() as
      | { channel: string; device_name: string | null; paper_width_mm: number; updated_at_ms: number }
      | undefined;
    if (!row) {
      return {
        channel: "VIRTUAL",
        deviceName: null,
        paperWidthMm: 58,
        val04Verified,
        updatedAtMs: null,
      };
    }
    return {
      channel: row.channel as PrinterChannel,
      deviceName: row.device_name === null ? null : String(row.device_name),
      paperWidthMm: Number(row.paper_width_mm) === 80 ? 80 : 58,
      val04Verified,
      updatedAtMs: Number(row.updated_at_ms),
    };
  }

  function assertPrinterChannelReady(config: PrinterConfig): void {
    if (config.channel === "WINDOWS_SPOOLER_PENDING_VAL04" && !config.val04Verified) {
      throw new PrinterUnavailableError(
        "Printer fisik model toko (VAL-04) belum diverifikasi; gunakan kanal VIRTUAL di sandbox.",
      );
    }
  }

  function readStoredIdentity(): StoreIdentity | null {
    const row = db
      .prepare(
        `SELECT store_name, tagline, address, phone, logo_path, approved
         FROM store_identity_config WHERE id = 1`,
      )
      .get() as
      | {
          store_name: string;
          tagline: string | null;
          address: string | null;
          phone: string | null;
          logo_path: string | null;
          approved: number;
        }
      | undefined;
    if (!row || Number(row.approved) !== 1) return null;
    return validateStoreIdentity({
      storeName: String(row.store_name),
      tagline: row.tagline === null ? null : String(row.tagline),
      address: row.address === null ? null : String(row.address),
      phone: row.phone === null ? null : String(row.phone),
      logoPath: row.logo_path === null ? null : String(row.logo_path),
      approved: true,
    });
  }

  function assertActiveActor(actor: SessionUser): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1 || String(row.role) !== actor.role) {
      throw new AuthRequiredError("Sesi pengguna tidak lagi valid.");
    }
  }

  function loadCommittedReceipt(actor: SessionUser, saleIdInput: unknown): Receipt {
    const saleId = assertSaleId(saleIdInput);
    assertActiveActor(actor);

    const sale = db
      .prepare(
        `SELECT s.id, s.sale_no, s.committed_at_ms, s.total_rp, s.attempt_key,
                a.cashier_id, a.shift_id, u.username AS cashier_username
         FROM sales s
         JOIN checkout_attempts a ON a.attempt_key = s.attempt_key
         LEFT JOIN users u ON u.id = a.cashier_id
         WHERE s.id = ?`,
      )
      .get(saleId) as SaleRow | undefined;
    if (!sale) {
      throw new SaleNotFoundError();
    }
    // Akses kasir terhadap sale ditentukan oleh pemilik attempt, bukan saleId
    // yang dapat ditebak. ADMIN hanya membaca (K-03/AUTH-07: belum ada izin cetak).
    if (actor.role === "CASHIER" && Number(sale.cashier_id) !== actor.userId) {
      throw new ForbiddenError("Akses transaksi ditolak.");
    }
    if (actor.role !== "CASHIER" && actor.role !== "ADMIN") {
      throw new ForbiddenError("Akses transaksi ditolak.");
    }

    const items = db
      .prepare(
        `SELECT sku_snapshot AS sku, name_snapshot AS name, quantity,
                unit_price_rp, line_total_rp
         FROM sale_items WHERE sale_id = ? ORDER BY id`,
      )
      .all(saleId) as ItemRow[];
    if (items.length === 0) {
      throw new PrintError("CONFLICT", 500, "Item transaksi tersimpan tidak lengkap.");
    }

    const payment = db
      .prepare(
        `SELECT p.method_code, p.amount_rp, p.evidence_ref, p.verified_at_ms,
                q.cash_received_rp, q.change_rp
         FROM payments p
         LEFT JOIN checkout_attempt_quotes q ON q.attempt_key = ?
         WHERE p.sale_id = ?
         ORDER BY p.id
         LIMIT 1`,
      )
      .get(sale.attempt_key, saleId) as PaymentRow | undefined;

    let resolvedPayment: {
      method: PrintPaymentMethod;
      amountRp: number;
      cashReceivedRp: number | null;
      changeRp: number | null;
      evidenceRef: string | null;
      verifiedAtMs: number | null;
    };
    if (payment) {
      resolvedPayment = {
        method: asPaymentMethod(String(payment.method_code)),
        amountRp: Number(payment.amount_rp),
        cashReceivedRp:
          payment.cash_received_rp === null ? null : Number(payment.cash_received_rp),
        changeRp: payment.change_rp === null ? null : Number(payment.change_rp),
        evidenceRef: payment.evidence_ref,
        verifiedAtMs:
          payment.verified_at_ms === null ? null : Number(payment.verified_at_ms),
      };
    } else {
      const hasAlloc = db
        .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'member_allocation_entries'")
        .get();
      const allocRow = hasAlloc
        ? (db
            .prepare(
              `SELECT period_key, delta_rp FROM member_allocation_entries
               WHERE attempt_key = ? AND kind = 'CHECKOUT_DEBIT'`,
            )
            .get(sale.attempt_key) as { period_key: string; delta_rp: number } | undefined)
        : undefined;
      const hasRecv = db
        .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'member_receivable_entries'")
        .get();
      const recvRow = hasRecv
        ? (db
            .prepare(
              `SELECT period_key, delta_rp FROM member_receivable_entries
               WHERE attempt_key = ? AND kind = 'CREDIT_SALE'`,
            )
            .get(sale.attempt_key) as { period_key: string; delta_rp: number } | undefined)
        : undefined;
      if (!allocRow && !recvRow) {
        throw new PrintError("CONFLICT", 500, "Data pembayaran transaksi tersimpan tidak lengkap.");
      }
      resolvedPayment = {
        method: allocRow ? "ALLOCATION" : "CREDIT",
        amountRp: allocRow ? -Number(allocRow.delta_rp) : Number(recvRow!.delta_rp),
        cashReceivedRp: null,
        changeRp: null,
        evidenceRef: allocRow
          ? `ALOKASI:${allocRow.period_key}:Rp${-Number(allocRow.delta_rp)}`
          : `KREDIT:${recvRow!.period_key}:Rp${Number(recvRow!.delta_rp)}`,
        verifiedAtMs: null,
      };
    }

    return {
      saleId: Number(sale.id),
      saleNo: String(sale.sale_no),
      committedAtMs: Number(sale.committed_at_ms),
      totalRp: Number(sale.total_rp),
      shiftId: Number(sale.shift_id),
      cashierUsername: sale.cashier_username ?? undefined,
      items: items.map((item) => ({
        sku: String(item.sku),
        name: String(item.name),
        quantity: Number(item.quantity),
        unitPriceRp: Number(item.unit_price_rp),
        lineTotalRp: Number(item.line_total_rp),
      })),
      payment: resolvedPayment,
    };
  }

  return {
    getRecentSales(actor, options = {}) {
      assertActiveActor(actor);
      if (actor.role !== "ADMIN" && actor.role !== "CASHIER") throw new ForbiddenError("Akses transaksi ditolak.");
      const rawLimit = options.limit;
      const limit = rawLimit === undefined ? 20 : rawLimit;
      if (!Number.isSafeInteger(limit) || limit <= 0 || limit > 100) {
        throw new PrintValidationError("limit tidak valid.");
      }
      const rawOffset = options.offset;
      const offset = rawOffset === undefined ? 0 : rawOffset;
      if (!Number.isSafeInteger(offset) || offset < 0) {
        throw new PrintValidationError("offset tidak valid.");
      }
      const startMs = options.startMs === undefined ? null : options.startMs;
      const endMs = options.endMs === undefined ? null : options.endMs;
      if (startMs !== null && (!Number.isSafeInteger(startMs) || startMs < 0)) {
        throw new PrintValidationError("startMs tidak valid.");
      }
      if (endMs !== null && (!Number.isSafeInteger(endMs) || endMs < 0)) {
        throw new PrintValidationError("endMs tidak valid.");
      }
      if (startMs !== null && endMs !== null && endMs <= startMs) {
        throw new PrintValidationError("Rentang tanggal tidak valid.");
      }
      const rows = db.prepare(`SELECT s.id, s.sale_no, s.committed_at_ms, s.total_rp, p.method_code
        FROM sales s JOIN checkout_attempts a ON a.attempt_key = s.attempt_key
        LEFT JOIN payments p ON p.id = (
          SELECT first_payment.id FROM payments first_payment
          WHERE first_payment.sale_id = s.id ORDER BY first_payment.id ASC LIMIT 1
        )
        WHERE (? = 'ADMIN' OR a.cashier_id = ?)
          AND (? IS NULL OR s.committed_at_ms >= ?)
          AND (? IS NULL OR s.committed_at_ms < ?)
          AND (p.id IS NOT NULL OR s.sale_no LIKE 'ALC-%' OR s.sale_no LIKE 'CRD-%')
        ORDER BY s.committed_at_ms DESC, s.id DESC LIMIT ? OFFSET ?`).all(
          actor.role,
          actor.userId,
          startMs,
          startMs,
          endMs,
          endMs,
          limit,
          offset,
        );
      return rows.map((row) => {
        const saleNo = String(row.sale_no);
        const method: PrintPaymentMethod = row.method_code
          ? asPaymentMethod(String(row.method_code))
          : saleNo.startsWith("ALC-")
            ? "ALLOCATION"
            : saleNo.startsWith("CRD-")
              ? "CREDIT"
              : asPaymentMethod("UNKNOWN");
        return {
          saleId: Number(row.id),
          saleNo,
          committedAtMs: Number(row.committed_at_ms),
          totalRp: Number(row.total_rp),
          method,
        };
      });
    },
    getReceipt(actor, saleIdInput) {
      const receipt = loadCommittedReceipt(actor, saleIdInput);
      const identity = readStoredIdentity();
      return {
        receipt,
        text: formatReceiptText(receipt, identity ?? undefined),
        demo: true,
      };
    },

    getStoreIdentity(actor) {
      assertActiveActor(actor);
      if (actor.role !== "ADMIN" && actor.role !== "CASHIER") {
        throw new ForbiddenError("Akses identitas toko ditolak.");
      }
      return readStoredIdentity();
    },

    setStoreIdentity(actor, input) {
      assertActiveActor(actor);
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Hanya ADMIN yang boleh mengubah identitas toko.");
      }
      const valid = validateStoreIdentity(input);
      const updatedAtMs = (deps.now ?? (() => Date.now()))();
      db.prepare(
        `INSERT INTO store_identity_config
           (id, store_name, tagline, address, phone, logo_path, approved, updated_by, updated_at_ms)
         VALUES (1, ?, ?, ?, ?, ?, 1, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           store_name = excluded.store_name,
           tagline = excluded.tagline,
           address = excluded.address,
           phone = excluded.phone,
           logo_path = excluded.logo_path,
           approved = 1,
           updated_by = excluded.updated_by,
           updated_at_ms = excluded.updated_at_ms`,
      ).run(
        valid.storeName,
        valid.tagline,
        valid.address,
        valid.phone,
        valid.logoPath,
        actor.userId,
        updatedAtMs,
      );
      return valid;
    },

    getPrinterConfig(actor) {
      assertActiveActor(actor);
      if (actor.role !== "ADMIN" && actor.role !== "CASHIER") {
        throw new ForbiddenError("Akses konfigurasi printer ditolak.");
      }
      return readPrinterConfig();
    },

    setPrinterConfig(actor, input) {
      assertActiveActor(actor);
      if (actor.role !== "ADMIN") {
        throw new ForbiddenError("Hanya ADMIN yang boleh mengubah konfigurasi printer.");
      }
      const valid = validatePrinterConfigInput(input);
      const updatedAtMs = (deps.now ?? (() => Date.now()))();
      db.prepare(
        `INSERT INTO printer_config (id, channel, device_name, paper_width_mm, updated_by, updated_at_ms)
         VALUES (1, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           channel = excluded.channel,
           device_name = excluded.device_name,
           paper_width_mm = excluded.paper_width_mm,
           updated_by = excluded.updated_by,
           updated_at_ms = excluded.updated_at_ms`,
      ).run(valid.channel, valid.deviceName, valid.paperWidthMm, actor.userId, updatedAtMs);
      return readPrinterConfig();
    },

    printTestSlip(actor) {
      assertActiveActor(actor);
      if (actor.role !== "ADMIN" && actor.role !== "CASHIER") {
        throw new ForbiddenError("Akses cetak test slip ditolak.");
      }
      const config = readPrinterConfig();
      assertPrinterChannelReady(config);
      const identity = readStoredIdentity();
      const nowMs = (deps.now ?? (() => Date.now()))();
      const text = formatTestSlipText(config, identity ?? undefined, nowMs);
      const attempt = printer.print(
        {
          saleId: 0,
          saleNo: "TEST-SLIP",
          committedAtMs: nowMs,
          totalRp: 0,
          cashierUsername: actor.username,
          items: [{ sku: "TEST-SLIP", name: "Test Slip Printer", quantity: 1, unitPriceRp: 0, lineTotalRp: 0 }],
          payment: { method: "CASH", amountRp: 0, cashReceivedRp: 0, changeRp: 0, evidenceRef: null, verifiedAtMs: null },
        },
        identity ?? undefined,
      );
      if (!attempt.ok) {
        throw new PrinterUnavailableError(attempt.reason);
      }
      return {
        status: "PRINTED",
        channel: printer.channel,
        printedAtMs: attempt.printedAtMs,
        text,
        demo: true,
      };
    },

    print(actor, saleIdInput, body) {
      // Lapisan pertahanan kedua: route sudah membatasi POST ke CASHIER.
      if (actor.role !== "CASHIER") {
        throw new ForbiddenError("Hanya CASHIER pemilik transaksi yang boleh mencetak struk.");
      }
      if (body !== undefined && (typeof body !== "object" || body === null || Array.isArray(body))) {
        throw new PrintValidationError("Body cetak belum sesuai.");
      }
      const receipt = loadCommittedReceipt(actor, saleIdInput);
      assertPrinterChannelReady(readPrinterConfig());
      const identity = readStoredIdentity();
      const attempt = printer.print(receipt, identity ?? undefined);
      if (!attempt.ok) {
        // Tidak ada write sama sekali: sale/payment/stok mengikuti commit awal.
        throw new PrinterUnavailableError(attempt.reason);
      }
      return {
        saleId: receipt.saleId,
        saleNo: receipt.saleNo,
        status: "PRINTED",
        channel: printer.channel,
        printedAtMs: attempt.printedAtMs,
        text: attempt.text,
        demo: true,
      };
    },
  };
}
