import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { canonicalCheckoutPayload, CHECKOUT_HASH_VERSION } from "../../../shared/checkoutHash.ts";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import {
  createTempDatabase,
  FIXED_NOW,
  fixtureIds,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { getStockBalance } from "../inventory/ledger.ts";
import { queryMemberBillingSummary } from "../reports/service.ts";
import { createShiftService } from "../shift/service.ts";
import {
  AttemptAbandonedError,
  CheckoutError,
  IdempotencyConflictError,
  InsufficientStockError,
  PriceChangedError,
  ShiftNotActiveError,
  ValidationError,
} from "./errors.ts";
import {
  computeCheckoutHash,
  createAllocationCandidateService,
  createCheckoutCandidateService,
  createCheckoutService,
  createCreditCandidateService,
  createMemberCandidateService,
  validateEdcManualPayment,
  validateLineDiscount,
} from "./service.ts";

function setup() {
  const database = createTempDatabase("pos-checkout-test-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);
  const ids = fixtureIds();
  db.prepare(
    `INSERT INTO products (id, category_id, sku, name, price_rp, active)
     VALUES (2, 1, 'FX-002', 'Produk Kedua', 2500, 1)`,
  ).run();
  db.prepare(
    `INSERT INTO products (id, category_id, sku, name, price_rp, active)
     VALUES (3, 1, 'FX-OFF', 'Produk Nonaktif', 1500, 0)`,
  ).run();
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (1, 'OPENING', 5, 'OPEN-CO-1', ?, ?)`,
  ).run(ids.adminId, FIXED_NOW);
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (2, 'OPENING', 1, 'OPEN-CO-2', ?, ?)`,
  ).run(ids.adminId, FIXED_NOW);

  const shiftService = createShiftService(db, { now: () => FIXED_NOW });
  const cashier: SessionUser = {
    userId: ids.cashierId,
    username: "kasir.fixture",
    role: "CASHIER",
  };
  const admin: SessionUser = {
    userId: ids.adminId,
    username: "admin.fixture",
    role: "ADMIN",
  };
  const shift = shiftService.openShift(cashier, { openingCashRp: 50000 });
  return { database, db, cashier, admin, shift };
}

function counts(db: DatabaseSync) {
  const count = (table: string) =>
    Number((db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total);
  return {
    attempts: count("checkout_attempts"),
    sales: count("sales"),
    saleItems: count("sale_items"),
    payments: count("payments"),
    movements: count("inventory_movements"),
    audits: count("audit_log"),
  };
}

test("Golden vector requestHash kanonis deterministik terlepas dari urutan item", () => {
  const canonicalA = canonicalCheckoutPayload({
    version: CHECKOUT_HASH_VERSION,
    cashierId: 2,
    shiftId: 10,
    items: [
      { productId: 2, quantity: 1, unitPriceRp: 2500, lineTotalRp: 2500 },
      { productId: 1, quantity: 3, unitPriceRp: 1000, lineTotalRp: 3000 },
    ],
    totalRp: 5500,
    paymentMethod: "CASH",
  });
  const canonicalB = canonicalCheckoutPayload({
    version: CHECKOUT_HASH_VERSION,
    cashierId: 2,
    shiftId: 10,
    items: [
      { productId: 1, quantity: 3, unitPriceRp: 1000, lineTotalRp: 3000 },
      { productId: 2, quantity: 1, unitPriceRp: 2500, lineTotalRp: 2500 },
    ],
    totalRp: 5500,
    paymentMethod: "CASH",
  });

  const expectedCanonical =
    '{"version":"checkout-v1","cashierId":2,"shiftId":10,"items":[{"productId":1,"quantity":3,"unitPriceRp":1000,"lineTotalRp":3000},{"productId":2,"quantity":1,"unitPriceRp":2500,"lineTotalRp":2500}],"totalRp":5500,"paymentMethod":"CASH"}';
  assert.equal(canonicalA, expectedCanonical);
  assert.equal(canonicalB, expectedCanonical);

  const expectedHash = createHash("sha256").update(expectedCanonical, "utf8").digest("hex");
  const { hex } = computeCheckoutHash({
    cashierId: 2,
    shiftId: 10,
    items: [
      { productId: 1, sku: "A", name: "A", quantity: 3, unitPriceRp: 1000, lineTotalRp: 3000 },
      { productId: 2, sku: "B", name: "B", quantity: 1, unitPriceRp: 2500, lineTotalRp: 2500 },
    ],
    totalRp: 5500,
    payment: { method: "CASH" },
  });
  assert.equal(hex, expectedHash);
  assert.equal(
    expectedHash,
    "ded188d099c1cb1c7d89896945589d92790fb9dca854593aaa76ec2c9e0335ad",
  );
});

test("AC-03.02 & AC-03.06: menolak keranjang kosong, qty invalid, produk nonaktif, shift tidak aktif, dan stok kurang tanpa mutasi", () => {
  const { database, db, cashier, admin, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });
    const before = counts(db);

    assert.throws(
      () =>
        checkout.prepare(admin, {
          attemptKey: "co-admin",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 1 }],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof ForbiddenError,
    );
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-empty",
          shiftId: shift.id,
          items: [],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-neg",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 0 }],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-inactive",
          shiftId: shift.id,
          items: [{ productId: 3, quantity: 1 }],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-noshift",
          shiftId: 9999,
          items: [{ productId: 1, quantity: 1 }],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof ShiftNotActiveError,
    );
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-stock",
          shiftId: shift.id,
          items: [{ productId: 2, quantity: 2 }],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof InsufficientStockError && error.httpStatus === 409,
    );

    assert.deepEqual(counts(db), before);
    assert.equal(getStockBalance(db, 2)?.onHand, 1);

    // Koreksi ke qty 1 berhasil dan stok menjadi 0
    const prepared = checkout.prepare(cashier, {
      attemptKey: "co-stock-ok",
      shiftId: shift.id,
      items: [{ productId: 2, quantity: 1 }],
      payment: { method: "CASH" },
    });
    const committed = checkout.commit(cashier, {
      attemptKey: prepared.attemptKey,
      requestHash: prepared.requestHash,
      paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
    });
    assert.equal(committed.status, "COMMITTED");
    assert.equal(committed.payment.changeRp, 2500);
    assert.equal(getStockBalance(db, 2)?.onHand, 0);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-03.03 & AC-03.06 saat commit: harga berubah -> 409 PRICE_CHANGED; stok turun setelah prepare -> 409 INSUFFICIENT_STOCK", () => {
  const { database, db, cashier, admin, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });

    const preparedPrice = checkout.prepare(cashier, {
      attemptKey: "co-price-change",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 2 }],
      payment: { method: "CASH" },
    });
    // Harga produk 1 berubah setelah prepare
    db.prepare("UPDATE products SET price_rp = 1500 WHERE id = 1").run();

    assert.throws(
      () =>
        checkout.commit(cashier, {
          attemptKey: preparedPrice.attemptKey,
          requestHash: preparedPrice.requestHash,
          paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
        }),
      (error: unknown) => error instanceof PriceChangedError && error.httpStatus === 409,
    );
    assert.equal(counts(db).sales, 0);
    assert.equal(getStockBalance(db, 1)?.onHand, 5);

    // Buat quote baru dengan attemptKey baru setelah harga berubah -> berhasil
    const rePrepared = checkout.prepare(cashier, {
      attemptKey: "co-price-change-v2",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 2 }],
      payment: { method: "CASH" },
    });
    assert.equal(rePrepared.quote.totalRp, 3000);

    // Stok produk 2 turun setelah prepare -> commit ditolak 409 tanpa mutasi
    const preparedStock = checkout.prepare(cashier, {
      attemptKey: "co-stock-race",
      shiftId: shift.id,
      items: [{ productId: 2, quantity: 1 }],
      payment: { method: "CASH" },
    });
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, adjustment_reason, actor_id, created_at_ms)
       VALUES (2, 'ADJUSTMENT', -1, 'rusak uji', ?, ?)`,
    ).run(admin.userId, FIXED_NOW + 15);

    assert.throws(
      () =>
        checkout.commit(cashier, {
          attemptKey: preparedStock.attemptKey,
          requestHash: preparedStock.requestHash,
          paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
        }),
      (error: unknown) => error instanceof InsufficientStockError && error.httpStatus === 409,
    );
    assert.equal(counts(db).sales, 0);
    assert.equal(getStockBalance(db, 2)?.onHand, 0);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-03.05: error sebelum COMMIT melakukan rollback penuh tanpa sale/payment/movement parsial", () => {
  const { database, db, cashier, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });
    const prepared = checkout.prepare(cashier, {
      attemptKey: "co-rollback",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 2 }],
      payment: { method: "CASH" },
    });
    const before = counts(db);

    db.exec(`
      CREATE TRIGGER test_fail_checkout_audit
      BEFORE INSERT ON audit_log
      BEGIN
        SELECT RAISE(ABORT, 'audit checkout failed');
      END;
    `);
    try {
      assert.throws(
        () =>
          checkout.commit(cashier, {
            attemptKey: prepared.attemptKey,
            requestHash: prepared.requestHash,
            paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
          }),
        /audit checkout failed/,
      );
      assert.deepEqual(counts(db), before);
      assert.equal(getStockBalance(db, 1)?.onHand, 5);
    } finally {
      db.exec("DROP TRIGGER IF EXISTS test_fail_checkout_audit;");
    }
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-04.01 & AC-03.04: dua commit paralel identik -> satu sale/payment/mutasi; key sama niat beda -> 409; retry sesudah shift tutup & status lookup", async () => {
  const { database, db, cashier, admin, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });
    const prepared = checkout.prepare(cashier, {
      attemptKey: "co-parallel-1",
      shiftId: shift.id,
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
      payment: { method: "QRIS_MANUAL" },
    });

    // Tanpa merchantConfirmed -> ditolak 422
    assert.throws(
      () =>
        checkout.commit(cashier, {
          attemptKey: prepared.attemptKey,
          requestHash: prepared.requestHash,
          paymentConfirmation: {
            method: "QRIS_MANUAL",
            merchantConfirmed: false,
            confirmedAmountRp: prepared.quote.totalRp,
          },
        }),
      (error: unknown) => error instanceof ValidationError && error.httpStatus === 422,
    );

    // Dua commit paralel identik
    const [r1, r2] = await Promise.all([
      Promise.resolve().then(() =>
        checkout.commit(cashier, {
          attemptKey: prepared.attemptKey,
          requestHash: prepared.requestHash,
          paymentConfirmation: {
            method: "QRIS_MANUAL",
            merchantConfirmed: true,
            confirmedAmountRp: prepared.quote.totalRp,
          },
        }),
      ),
      Promise.resolve().then(() =>
        checkout.commit(cashier, {
          attemptKey: prepared.attemptKey,
          requestHash: prepared.requestHash,
          paymentConfirmation: {
            method: "QRIS_MANUAL",
            merchantConfirmed: true,
            confirmedAmountRp: prepared.quote.totalRp,
          },
        }),
      ),
    ]);

    assert.equal(r1.saleId, r2.saleId);
    assert.equal(r1.saleNo, r2.saleNo);
    assert.equal(r1.payment.verifiedBy, cashier.userId);
    assert.equal(counts(db).sales, 1);
    assert.equal(counts(db).payments, 1);
    assert.equal(counts(db).saleItems, 2);
    assert.equal(getStockBalance(db, 1)?.onHand, 3);
    assert.equal(getStockBalance(db, 2)?.onHand, 0);

    // Kunci sama + requestHash berbeda -> 409 IDEMPOTENCY_CONFLICT
    assert.throws(
      () =>
        checkout.commit(cashier, {
          attemptKey: prepared.attemptKey,
          requestHash: "0".repeat(64),
          paymentConfirmation: {
            method: "QRIS_MANUAL",
            merchantConfirmed: true,
            confirmedAmountRp: prepared.quote.totalRp,
          },
        }),
      (error: unknown) => error instanceof IdempotencyConflictError && error.httpStatus === 409,
    );

    // Kunci sama + metode bayar berbeda -> 409 IDEMPOTENCY_CONFLICT
    assert.throws(
      () =>
        checkout.commit(cashier, {
          attemptKey: prepared.attemptKey,
          requestHash: prepared.requestHash,
          paymentConfirmation: { method: "CASH", cashReceivedRp: 10000 },
        }),
      (error: unknown) => error instanceof IdempotencyConflictError && error.httpStatus === 409,
    );

    // Tutup shift, lalu retry commit identik & status lookup (simulasi response hilang)
    db.prepare("UPDATE shifts SET closed_at_ms = ? WHERE id = ?").run(FIXED_NOW + 50, shift.id);
    const retryAfterClose = checkout.commit(cashier, {
      attemptKey: prepared.attemptKey,
      requestHash: prepared.requestHash,
      paymentConfirmation: {
        method: "QRIS_MANUAL",
        merchantConfirmed: true,
        confirmedAmountRp: prepared.quote.totalRp,
      },
    });
    assert.equal(retryAfterClose.saleId, r1.saleId);
    assert.equal(counts(db).sales, 1);

    const statusByOwner = checkout.getStatus(cashier, prepared.attemptKey);
    assert.equal(statusByOwner.status, "COMMITTED");
    if (statusByOwner.status === "COMMITTED") {
      assert.equal(statusByOwner.saleId, r1.saleId);
      assert.equal(statusByOwner.saleNo, r1.saleNo);
    }
    const statusByAdmin = checkout.getStatus(admin, prepared.attemptKey);
    assert.equal(statusByAdmin.status, "COMMITTED");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-04.01: attempt ABANDONED tidak dapat di-commit", () => {
  const { database, db, cashier, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });
    const prepared = checkout.prepare(cashier, {
      attemptKey: "co-abandoned-1",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 1 }],
      payment: { method: "CASH" },
    });
    db.prepare("UPDATE checkout_attempts SET abandoned_at_ms = ? WHERE attempt_key = ?").run(
      FIXED_NOW + 20,
      prepared.attemptKey,
    );

    assert.throws(
      () =>
        checkout.commit(cashier, {
          attemptKey: prepared.attemptKey,
          requestHash: prepared.requestHash,
          paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
        }),
      (error: unknown) => error instanceof AttemptAbandonedError && error.httpStatus === 409,
    );
    const status = checkout.getStatus(cashier, prepared.attemptKey);
    assert.equal(status.status, "ABANDONED");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("BUG-014: retry commit dan status lookup mempertahankan cashReceivedRp/changeRp untuk CASH serta changeRp=0 untuk QRIS_MANUAL", () => {
  const { database, db, cashier, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });

    const cashPrep = checkout.prepare(cashier, {
      attemptKey: "co-bug014-cash",
      shiftId: shift.id,
      items: [{ productId: 2, quantity: 1 }],
      payment: { method: "CASH" },
    });
    const cashFirst = checkout.commit(cashier, {
      attemptKey: cashPrep.attemptKey,
      requestHash: cashPrep.requestHash,
      paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
    });
    assert.equal(cashFirst.payment.cashReceivedRp, 5000);
    assert.equal(cashFirst.payment.changeRp, 2500);

    const cashRetry = checkout.commit(cashier, {
      attemptKey: cashPrep.attemptKey,
      requestHash: cashPrep.requestHash,
      paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
    });
    assert.deepEqual(cashRetry, cashFirst);

    const cashStatus = checkout.getStatus(cashier, cashPrep.attemptKey);
    assert.deepEqual(cashStatus, cashFirst);

    const qrisPrep = checkout.prepare(cashier, {
      attemptKey: "co-bug014-qris",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 1 }],
      payment: { method: "QRIS_MANUAL" },
    });
    const qrisFirst = checkout.commit(cashier, {
      attemptKey: qrisPrep.attemptKey,
      requestHash: qrisPrep.requestHash,
      paymentConfirmation: {
        method: "QRIS_MANUAL",
        merchantConfirmed: true,
        confirmedAmountRp: qrisPrep.quote.totalRp,
      },
    });
    assert.equal(qrisFirst.payment.cashReceivedRp, null);
    assert.equal(qrisFirst.payment.changeRp, 0);

    const qrisRetry = checkout.commit(cashier, {
      attemptKey: qrisPrep.attemptKey,
      requestHash: qrisPrep.requestHash,
      paymentConfirmation: {
        method: "QRIS_MANUAL",
        merchantConfirmed: true,
        confirmedAmountRp: qrisPrep.quote.totalRp,
      },
    });
    assert.deepEqual(qrisRetry, qrisFirst);

    const qrisStatus = checkout.getStatus(cashier, qrisPrep.attemptKey);
    assert.deepEqual(qrisStatus, qrisFirst);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("BUG-015: prepare identik mengembalikan quote tersimpan meskipun harga produk berubah setelah prepare awal", () => {
  const { database, db, cashier, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });

    const first = checkout.prepare(cashier, {
      attemptKey: "co-bug015-replay",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 2 }],
      payment: { method: "CASH" },
    });

    // Harga berubah setelah prepare pertama
    db.prepare("UPDATE products SET price_rp = 9999 WHERE id = 1").run();

    // Retry prepare identik harus mengembalikan quote lama, bukan IDEMPOTENCY_CONFLICT
    const replay = checkout.prepare(cashier, {
      attemptKey: "co-bug015-replay",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 2 }],
      payment: { method: "CASH" },
    });
    assert.deepEqual(replay, first);

    // Prepare dengan key sama tetapi isi berbeda tetap ditolak 409 IDEMPOTENCY_CONFLICT
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-bug015-replay",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 3 }],
          payment: { method: "CASH" },
        }),
      (error: unknown) => error instanceof IdempotencyConflictError && error.httpStatus === 409,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-019 NEG-01 (GAP-V2-001): checkout menolak harga atau diskon klien tanpa otorisasi server", () => {
  const { database, db, cashier, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 20 });
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-neg01-total",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 2 }],
          payment: { method: "CASH" },
          totalRp: 100,
        } as unknown as Parameters<typeof checkout.prepare>[1]),
      (error: unknown) => error instanceof ValidationError && error.httpStatus === 422,
    );
    assert.throws(
      () =>
        checkout.prepare(cashier, {
          attemptKey: "co-neg01-item-price",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 2, unitPriceRp: 1, discountRp: 500 }],
          payment: { method: "CASH" },
        } as unknown as Parameters<typeof checkout.prepare>[1]),
      (error: unknown) => error instanceof ValidationError && error.httpStatus === 422,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

// ============================================================================
// V2-WP-027 Kandidat Tests: Split CASH+QRIS, EDC Manual, Diskon, NEG-01/02/03
// ============================================================================

test("V2-WP-027/TASK-093 & NEG-01: split CASH+QRIS Rp25.000 (10.000+15.000) terbaca utuh tanpa LIMIT 1", () => {
  const { database, db, cashier, shift } = setup();
  try {
    const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 50 });
    // Atur harga produk 1 = Rp25.000 agar tepat 1 unit = Rp25.000.
    db.prepare("UPDATE products SET price_rp = 25000 WHERE id = 1").run();
    const candidate = createCheckoutCandidateService(db, { now: () => FIXED_NOW + 50 });

    const result = candidate.commitSplitCheckout(cashier, {
      attemptKey: "split-wp027-1",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 1 }],
      cashAmountRp: 10000,
      cashReceivedRp: 20000,
      qrisAmountRp: 15000,
      qrisExternalStatus: "SUCCEEDED",
      qrisEvidenceRef: "QRIS-REF-001",
    });
    assert.equal(result.totalRp, 25000);
    assert.equal(result.cashReceivedRp, 20000);
    assert.equal(result.changeRp, 10000); // kembalian HANYA dari porsi tunai
    assert.equal(result.payments.length, 2);
    assert.equal(result.payments[0]!.method, "CASH");
    assert.equal(result.payments[0]!.amountRp, 10000);
    assert.equal(result.payments[0]!.changeRp, 10000);
    assert.equal(result.payments[1]!.method, "QRIS_MANUAL");
    assert.equal(result.payments[1]!.amountRp, 15000);
    assert.equal(result.payments[1]!.changeRp, 0);

    // NEG-01: loadCommittedResult pada checkout.getStatus wajib mengembalikan KEDUA baris pembayaran (tanpa LIMIT 1).
    const lookup = checkout.getStatus(cashier, "split-wp027-1");
    assert.equal(lookup.status, "COMMITTED");
    if (lookup.status === "COMMITTED") {
      assert.equal(lookup.payments?.length, 2);
      const sum = (lookup.payments ?? []).reduce((acc, p) => acc + p.amountRp, 0);
      assert.equal(sum, 25000);
    }

    // NEG-03: retry identik mengembalikan sale sama tanpa duplikasi; payload beda ditolak 409.
    const replay = candidate.commitSplitCheckout(cashier, {
      attemptKey: "split-wp027-1",
      shiftId: shift.id,
      items: [{ productId: 1, quantity: 1 }],
      cashAmountRp: 10000,
      cashReceivedRp: 20000,
      qrisAmountRp: 15000,
      qrisExternalStatus: "SUCCEEDED",
      qrisEvidenceRef: "QRIS-REF-001",
    });
    assert.equal(replay.saleId, result.saleId);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sales").get()!.n, 1);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM payments").get()!.n, 2);

    assert.throws(
      () =>
        candidate.commitSplitCheckout(cashier, {
          attemptKey: "split-wp027-1",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 1 }],
          cashAmountRp: 15000,
          cashReceivedRp: 20000,
          qrisAmountRp: 10000,
          qrisExternalStatus: "SUCCEEDED",
        }),
      (err: unknown) => err instanceof IdempotencyConflictError && err.httpStatus === 409,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-027/NEG-02: menolak SUM(payments) != totalRp dan status eksternal UNKNOWN/FAILED", () => {
  const { database, db, cashier, shift } = setup();
  try {
    db.prepare("UPDATE products SET price_rp = 25000 WHERE id = 1").run();
    const candidate = createCheckoutCandidateService(db, { now: () => FIXED_NOW + 60 });

    // SUM(payments) != sales.total_rp
    assert.throws(
      () =>
        candidate.commitSplitCheckout(cashier, {
          attemptKey: "split-bad-sum",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 1 }],
          cashAmountRp: 10000,
          cashReceivedRp: 10000,
          qrisAmountRp: 10000, // kurang Rp5.000
          qrisExternalStatus: "SUCCEEDED",
        }),
      (err: unknown) => err instanceof ValidationError && err.httpStatus === 422,
    );

    // Status eksternal UNKNOWN / FAILED tidak boleh commit
    for (const status of ["UNKNOWN", "FAILED"] as const) {
      assert.throws(
        () =>
          candidate.commitSplitCheckout(cashier, {
            attemptKey: `split-ext-${status}`,
            shiftId: shift.id,
            items: [{ productId: 1, quantity: 1 }],
            cashAmountRp: 10000,
            cashReceivedRp: 10000,
            qrisAmountRp: 15000,
            qrisExternalStatus: status,
          }),
        (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
      );
    }

    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sales").get()!.n, 0);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM payments").get()!.n, 0);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM inventory_movements WHERE kind = 'SALE'").get()!.n, 0);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-027/TASK-091 & TASK-087: EDC manual tolak PAN/PIN/UNKNOWN & diskon validasi server-side", () => {
  // EDC manual sukses
  const okEdc = validateEdcManualPayment({
    amountRp: 25000,
    referenceCode: "EDC-2026-0001",
    externalStatus: "SUCCEEDED",
  });
  assert.equal(okEdc.method, "EDC_MANUAL");
  assert.equal(okEdc.isExternalManual, true);

  // EDC tolak kolom sensitif PAN/PIN/CVV
  for (const field of ["pan", "pin", "cvv", "cardNumber"]) {
    assert.throws(
      () =>
        validateEdcManualPayment({
          amountRp: 25000,
          referenceCode: "EDC-2026-0001",
          externalStatus: "SUCCEEDED",
          [field]: "1234",
        }),
      (err: unknown) => err instanceof ValidationError && err.field === field,
    );
  }
  // EDC tolak UNKNOWN/FAILED
  assert.throws(
    () =>
      validateEdcManualPayment({
        amountRp: 25000,
        referenceCode: "EDC-2026-0001",
        externalStatus: "UNKNOWN",
      }),
    (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
  );

  // Diskon item
  assert.deepEqual(validateLineDiscount(25000, { kind: "NOMINAL", value: 5000 }), {
    grossLineTotalRp: 25000,
    discountRp: 5000,
    netLineTotalRp: 20000,
  });
  assert.deepEqual(validateLineDiscount(25000, { kind: "PERCENT", value: 10 }), {
    grossLineTotalRp: 25000,
    discountRp: 2500,
    netLineTotalRp: 22500,
  });
  assert.throws(
    () => validateLineDiscount(25000, { kind: "PERCENT", value: 101 }),
    (err: unknown) => err instanceof ValidationError,
  );
  assert.throws(
    () => validateLineDiscount(25000, { kind: "NOMINAL", value: 30000 }),
    (err: unknown) => err instanceof ValidationError,
  );
});

test("V2-WP-027: gate BIZ-25 fail-closed pada profil operational/production", () => {
  const { database, db, cashier, shift } = setup();
  const prevProfile = process.env.POS_DB_PROFILE;
  const prevApproved = process.env.POS_BIZ_25_APPROVED;
  try {
    process.env.POS_DB_PROFILE = "operational";
    delete process.env.POS_BIZ_25_APPROVED;
    const candidate = createCheckoutCandidateService(db, { now: () => FIXED_NOW });
    assert.throws(
      () =>
        candidate.commitSplitCheckout(cashier, {
          attemptKey: "split-gate",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 1 }],
          cashAmountRp: 1000,
          cashReceivedRp: 1000,
          qrisAmountRp: 1000,
          qrisExternalStatus: "SUCCEEDED",
        }),
      (err: unknown) => err instanceof ForbiddenError,
    );
  } finally {
    if (prevProfile === undefined) delete process.env.POS_DB_PROFILE; else process.env.POS_DB_PROFILE = prevProfile;
    if (prevApproved === undefined) delete process.env.POS_BIZ_25_APPROVED; else process.env.POS_BIZ_25_APPROVED = prevApproved;
    db.close();
    database.cleanup();
  }
});

test("V2-WP-027 CodeRabbit: agregasi duplikat productId, cek user aktif/role DB, dan diskon BigInt persis", () => {
  const { database, db, cashier, shift } = setup();
  try {
    // Stok produk 1 pada setup() adalah 10; dua baris qty 6 + qty 6 = 12 wajib ditolak.
    db.prepare("UPDATE products SET price_rp = 1000 WHERE id = 1").run();
    const candidate = createCheckoutCandidateService(db, { now: () => FIXED_NOW + 90 });

    assert.throws(
      () =>
        candidate.commitSplitCheckout(cashier, {
          attemptKey: "split-dup-oversell",
          shiftId: shift.id,
          items: [
            { productId: 1, quantity: 6 },
            { productId: 1, quantity: 6 },
          ],
          cashAmountRp: 6000,
          cashReceivedRp: 6000,
          qrisAmountRp: 6000,
          qrisExternalStatus: "SUCCEEDED",
        }),
      (err: unknown) => err instanceof InsufficientStockError && err.httpStatus === 409,
    );
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sales").get()!.n, 0);

    // Kasir dinonaktifkan -> wajib ditolak AuthRequiredError walaupun objek sesi masih role CASHIER.
    db.prepare("UPDATE users SET active = 0 WHERE id = ?").run(cashier.userId);
    assert.throws(
      () =>
        candidate.commitSplitCheckout(cashier, {
          attemptKey: "split-inactive-user",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 1 }],
          cashAmountRp: 500,
          cashReceivedRp: 500,
          qrisAmountRp: 500,
          qrisExternalStatus: "SUCCEEDED",
        }),
      (err: unknown) => err instanceof AuthRequiredError,
    );

    // Kasir aktif tetapi role diubah ke ADMIN di DB -> wajib ditolak ForbiddenError.
    db.prepare("UPDATE users SET active = 1, role = 'ADMIN' WHERE id = ?").run(cashier.userId);
    assert.throws(
      () =>
        candidate.commitSplitCheckout(cashier, {
          attemptKey: "split-demoted-user",
          shiftId: shift.id,
          items: [{ productId: 1, quantity: 1 }],
          cashAmountRp: 500,
          cashReceivedRp: 500,
          qrisAmountRp: 500,
          qrisExternalStatus: "SUCCEEDED",
        }),
      (err: unknown) => err instanceof ForbiddenError,
    );

    // Diskon persen BigInt presisi pada nilai besar dekat Number.MAX_SAFE_INTEGER.
    const bigGross = 9_007_199_254_740_991; // Number.MAX_SAFE_INTEGER
    const expected = Number((BigInt(bigGross) * 33n) / 100n);
    assert.equal(validateLineDiscount(bigGross, { kind: "PERCENT", value: 33 }).discountRp, expected);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-030 kandidat member: idempoten, OBS-15 leading zero & disambiguasi nama, NEG-01 & NEG-02 tanpa PII di audit", () => {
  const database = createTempDatabase();
  const db = database.open();
  migrateFresh(database);
  try {
    insertBaseFixture(db);
    const ids = fixtureIds();
    const admin: SessionUser = { userId: ids.adminId, username: "admin.fixture", role: "ADMIN" };
    const cashier: SessionUser = { userId: ids.cashierId, username: "cashier.fixture", role: "CASHIER" };
    const svc = createMemberCandidateService(db, { now: () => FIXED_NOW });

    // V2-TASK-103 + V2-TASK-107: create idempotent & group DOSEN/KARYAWAN/UMUM_PENDING_BIZ12
    const m1 = svc.createMember(admin, {
      memberKey: "mem-key-1",
      memberCode: "00123",
      identityNo: "0001999001",
      fullName: "Budi Santoso",
      memberGroup: "DOSEN",
      phone: "081234567890",
      note: "Dosen Tetap PII rahasia",
    });
    assert.equal(m1.memberCode, "00123");
    assert.equal(m1.memberGroup, "DOSEN");
    assert.equal(m1.active, true);
    assert.equal(m1.creditEligible, true);
    // NEG-02: PII tidak pernah masuk ke summary DTO
    assert.equal("phone" in m1, false);
    assert.equal("identityNo" in m1, false);
    assert.equal("note" in m1, false);

    // Retry identik -> mengembalikan member yang sama
    const m1Retry = svc.createMember(admin, {
      memberKey: "mem-key-1",
      memberCode: "00123",
      identityNo: "0001999001",
      fullName: "Budi Santoso",
      memberGroup: "DOSEN",
      phone: "081234567890",
      note: "Dosen Tetap PII rahasia",
    });
    assert.equal(m1Retry.id, m1.id);

    // Retry memberKey sama dengan isi berbeda -> 409 IdempotencyConflictError
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-1",
          memberCode: "00124",
          fullName: "Budi Lain",
          memberGroup: "DOSEN",
        }),
      (err: unknown) => err instanceof IdempotencyConflictError,
    );

    // Retry memberKey sama dengan phone atau note berbeda -> 409 IdempotencyConflictError
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-1",
          memberCode: "00123",
          identityNo: "0001999001",
          fullName: "Budi Santoso",
          memberGroup: "DOSEN",
          phone: "081111111111",
          note: "Dosen Tetap PII rahasia",
        }),
      (err: unknown) => err instanceof IdempotencyConflictError,
    );
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-1",
          memberCode: "00123",
          identityNo: "0001999001",
          fullName: "Budi Santoso",
          memberGroup: "DOSEN",
          phone: "081234567890",
          note: "Catatan diubah",
        }),
      (err: unknown) => err instanceof IdempotencyConflictError,
    );

    // Kompatibilitas fingerprint format lama (tanpa phone & note di hash):
    // retry identik tetap sukses, perubahan phone/note tetap konflik 409.
    const legacyHash = createHash("sha256")
      .update(
        JSON.stringify({
          memberCode: "00125",
          identityNo: null,
          fullName: "Legacy Member",
          memberGroup: "KARYAWAN",
          active: true,
          creditEligible: true,
        }),
      )
      .digest();
    db.prepare(
      `INSERT INTO members (
         member_key, request_hash, member_code, identity_no, full_name,
         member_group, active, credit_eligible, phone, note,
         created_by, created_at_ms, updated_at_ms
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      "mem-key-legacy",
      legacyHash,
      "00125",
      null,
      "Legacy Member",
      "KARYAWAN",
      1,
      1,
      "0812000000",
      "Catatan lama",
      admin.userId,
      FIXED_NOW,
      FIXED_NOW,
    );
    const legacyRetry = svc.createMember(admin, {
      memberKey: "mem-key-legacy",
      memberCode: "00125",
      fullName: "Legacy Member",
      memberGroup: "KARYAWAN",
      phone: " 0812000000 ",
      note: " Catatan lama ",
    });
    assert.equal(legacyRetry.memberCode, "00125");
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-legacy",
          memberCode: "00125",
          fullName: "Legacy Member",
          memberGroup: "KARYAWAN",
          phone: "0812999999",
          note: "Catatan lama",
        }),
      (err: unknown) => err instanceof IdempotencyConflictError,
    );

    // Non-boolean active / creditEligible ditolak ValidationError
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-bad-bool",
          memberCode: "00888",
          fullName: "Bad Bool",
          memberGroup: "DOSEN",
          active: "false" as unknown as boolean,
        }),
      (err: unknown) => err instanceof ValidationError,
    );
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-bad-bool-2",
          memberCode: "00889",
          fullName: "Bad Bool 2",
          memberGroup: "DOSEN",
          creditEligible: "true" as unknown as boolean,
        }),
      (err: unknown) => err instanceof ValidationError,
    );

    // NEG-01: identitas / memberCode duplikat ditolak 409
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-dup-code",
          memberCode: "00123",
          fullName: "Budi Duplikat",
          memberGroup: "KARYAWAN",
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-dup-id",
          memberCode: "00999",
          identityNo: "0001999001",
          fullName: "Budi Duplikat NIK",
          memberGroup: "KARYAWAN",
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );

    // Buat member kedua dengan nama sama ("Budi Santoso") & kode "123" (tanpa leading zero)
    const m2 = svc.createMember(admin, {
      memberKey: "mem-key-2",
      memberCode: "123",
      identityNo: "0001999002",
      fullName: "Budi Santoso",
      memberGroup: "UMUM_PENDING_BIZ12",
    });
    assert.equal(m2.creditEligible, false);

    // OBS-15: lookup kode "00123" hanya cocok tepat dengan "00123", tidak tertukar dengan "123"
    const exactLeadingZero = svc.lookupMembers(cashier, { code: "00123" });
    assert.equal(exactLeadingZero.length, 1);
    assert.equal(exactLeadingZero[0]!.id, m1.id);
    assert.equal(exactLeadingZero[0]!.memberCode, "00123");

    // OBS-15: nama mirip/sama mengembalikan semua kandidat terbedakan oleh id & memberCode
    const byName = svc.lookupMembers(cashier, { q: "Budi Santoso" });
    assert.equal(byName.length, 2);
    assert.deepEqual(
      byName.map((x) => x.memberCode),
      ["00123", "123"],
    );

    // Non-boolean creditEligible atau reasonCode bebas ditolak ValidationError
    assert.throws(
      () =>
        svc.setMemberStatus(admin, m1.id, {
          active: false,
          creditEligible: "false" as unknown as boolean,
        }),
      (err: unknown) => err instanceof ValidationError,
    );
    assert.throws(
      () =>
        svc.setMemberStatus(admin, m1.id, {
          active: false,
          reasonCode: "PII bebas 081234" as unknown as "RESIGNED",
        }),
      (err: unknown) => err instanceof ValidationError,
    );

    // NEG-01: nonaktifkan m1 -> tidak boleh dipakai untuk transaksi kredit/member
    const deactivated = svc.setMemberStatus(admin, m1.id, {
      active: false,
      reasonCode: "RESIGNED",
    });
    assert.equal(deactivated.active, false);
    assert.throws(
      () => svc.assertMemberEligibleForCredit(cashier, m1.id),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );
    // m2 (UMUM_PENDING_BIZ12, creditEligible=false) juga ditolak kredit
    assert.throws(
      () => svc.assertMemberEligibleForCredit(cashier, m2.id),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );

    // NEG-02: pastikan tidak ada PII (nomor HP, identityNo, note) masuk ke audit_log
    const auditRows = db
      .prepare(`SELECT action, details FROM audit_log WHERE entity_type = 'members' ORDER BY id ASC`)
      .all() as Array<{ action: string; details: string }>;
    assert.ok(auditRows.length >= 3);
    for (const row of auditRows) {
      assert.equal(row.details.includes("081234567890"), false);
      assert.equal(row.details.includes("0001999001"), false);
      assert.equal(row.details.includes("Dosen Tetap PII rahasia"), false);
    }

    // Gate BIZ-12 fail-closed pada profil operasional tanpa POS_BIZ_12_APPROVED=1
    const prevProfile = process.env.POS_DB_PROFILE;
    const prevBiz12 = process.env.POS_BIZ_12_APPROVED;
    try {
      process.env.POS_DB_PROFILE = "operational";
      delete process.env.POS_BIZ_12_APPROVED;
      assert.throws(
        () => svc.lookupMembers(cashier, { code: "123" }),
        (err: unknown) => err instanceof ForbiddenError,
      );
    } finally {
      if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
      else process.env.POS_DB_PROFILE = prevProfile;
      if (prevBiz12 === undefined) delete process.env.POS_BIZ_12_APPROVED;
      else process.env.POS_BIZ_12_APPROVED = prevBiz12;
    }

    // Token/SessionUser basi: ADMIN diturunkan ke CASHIER atau dinonaktifkan di DB ditolak
    db.prepare("UPDATE users SET role = 'CASHIER' WHERE id = ?").run(admin.userId);
    assert.throws(
      () =>
        svc.createMember(admin, {
          memberKey: "mem-key-demoted",
          memberCode: "00777",
          fullName: "Demoted Admin",
          memberGroup: "KARYAWAN",
        }),
      (err: unknown) => err instanceof ForbiddenError,
    );
    db.prepare("UPDATE users SET active = 0 WHERE id = ?").run(admin.userId);
    assert.throws(
      () => svc.lookupMembers(admin, { code: "123" }),
      (err: unknown) => err instanceof AuthRequiredError,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-032 kandidat alokasi bulanan: top-up idempoten, saldo terpisah dari piutang, NEG-01 (rollback/tanpa minus) & NEG-02 (retry tanpa debit ganda)", () => {
  const { database, db, admin, cashier, shift } = setup();
  try {
    const memberSvc = createMemberCandidateService(db, { now: () => FIXED_NOW });
    const allocSvc = createAllocationCandidateService(db, { now: () => FIXED_NOW });

    const member = memberSvc.createMember(admin, {
      memberKey: "alloc-mem-1",
      memberCode: "00501",
      fullName: "Dosen Alokasi",
      memberGroup: "DOSEN",
    });

    // V2-TASK-113: CASHIER dilarang top-up alokasi -> ForbiddenError
    assert.throws(
      () =>
        allocSvc.topUpAllocation(cashier, {
          topUpKey: "topup-forbid",
          memberId: member.id,
          periodKey: "2026-12",
          amountRp: 50_000,
          fundingSource: "SUBSIDI_KAMPUS",
          approvalRef: "APP-01",
        }),
      (err: unknown) => err instanceof ForbiddenError,
    );

    const p1Price = (db.prepare("SELECT price_rp FROM products WHERE id = 1").get() as { price_rp: number }).price_rp;
    const initialTopUp = p1Price * 2 + 500;
    const expectedRemaining = initialTopUp - p1Price;

    // Top-up sah + replay idempoten tidak menggandakan saldo
    const topup1 = allocSvc.topUpAllocation(admin, {
      topUpKey: "topup-2026-12-1",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: initialTopUp,
      fundingSource: "SUBSIDI_KAMPUS",
      approvalRef: "APP-2026-12-01",
    });
    assert.equal(topup1.duplicate, false);
    assert.equal(topup1.balanceAfterRp, initialTopUp);

    const topup1Replay = allocSvc.topUpAllocation(admin, {
      topUpKey: "topup-2026-12-1",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: initialTopUp,
      fundingSource: "SUBSIDI_KAMPUS",
      approvalRef: "APP-2026-12-01",
    });
    assert.equal(topup1Replay.duplicate, true);
    assert.equal(topup1Replay.balanceAfterRp, initialTopUp);

    // Top-up key sama dengan nominal berbeda -> IdempotencyConflictError
    assert.throws(
      () =>
        allocSvc.topUpAllocation(admin, {
          topUpKey: "topup-2026-12-1",
          memberId: member.id,
          periodKey: "2026-12",
          amountRp: initialTopUp + 1_000,
          fundingSource: "SUBSIDI_KAMPUS",
          approvalRef: "APP-2026-12-01",
        }),
      (err: unknown) => err instanceof IdempotencyConflictError,
    );

    // V2-TASK-101: checkout produk 1 (qty 1) dibayar penuh alokasi + approvedTotalRp cocok
    const co1 = allocSvc.commitAllocationCheckout(cashier, {
      attemptKey: "alc-co-1",
      shiftId: shift.id,
      memberId: member.id,
      periodKey: "2026-12",
      items: [{ productId: 1, quantity: 1 }],
      allocationAmountRp: p1Price,
      approvedTotalRp: p1Price,
    });
    assert.equal(co1.duplicate, false);
    assert.equal(co1.receivableCreated, false);
    assert.equal(co1.allocationDebitedRp, p1Price);
    assert.equal(co1.allocationBalanceAfterRp, expectedRemaining);

    // Temuan #1: audit top-up memakai action ALLOCATION_TOP_UP & entity_type member_allocation_entries
    const topupAudit = db
      .prepare(
        `SELECT action, entity_type, entity_id FROM audit_log
         WHERE entity_type = 'member_allocation_entries' AND CAST(entity_id AS INTEGER) = ?`,
      )
      .get(topup1.id) as { action: string; entity_type: string; entity_id: string | number } | undefined;
    assert.equal(topupAudit?.action, "ALLOCATION_TOP_UP");
    assert.equal(topupAudit?.entity_type, "member_allocation_entries");
    assert.equal(Number(topupAudit?.entity_id), topup1.id);

    // Temuan #2: approvedTotalRp mismatch ditolak PriceChangedError
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "alc-co-price-mismatch",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 1 }],
          allocationAmountRp: p1Price,
          approvedTotalRp: p1Price + 500,
        }),
      (err: unknown) => err instanceof PriceChangedError,
    );

    // Temuan #3: cashReceivedRp undefined vs 0 setara saat tanpa sisa tunai; nilai berbeda konflik
    const co1ZeroExplicit = allocSvc.commitAllocationCheckout(cashier, {
      attemptKey: "alc-co-1",
      shiftId: shift.id,
      memberId: member.id,
      periodKey: "2026-12",
      items: [{ productId: 1, quantity: 1 }],
      allocationAmountRp: p1Price,
      cashReceivedRp: 0,
      approvedTotalRp: p1Price,
    });
    assert.equal(co1ZeroExplicit.duplicate, true);
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "alc-co-1",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 1 }],
          allocationAmountRp: p1Price,
          cashReceivedRp: 1000,
          approvedTotalRp: p1Price,
        }),
      (err: unknown) => err instanceof IdempotencyConflictError,
    );

    // NEG-02: retry identik TIDAK memotong saldo alokasi dua kali
    const co1Retry = allocSvc.commitAllocationCheckout(cashier, {
      attemptKey: "alc-co-1",
      shiftId: shift.id,
      memberId: member.id,
      periodKey: "2026-12",
      items: [{ productId: 1, quantity: 1 }],
      allocationAmountRp: p1Price,
      approvedTotalRp: p1Price,
    });
    assert.equal(co1Retry.duplicate, true);
    assert.equal(co1Retry.saleId, co1.saleId);
    assert.equal(co1Retry.allocationBalanceAfterRp, expectedRemaining);

    // Temuan #5: getStatus dari CheckoutService mendukung sale 100% alokasi maupun campuran alokasi+tunai
    const checkoutSvc = createCheckoutService(db, { now: () => FIXED_NOW });
    const statusFullAlloc = checkoutSvc.getStatus(cashier, "alc-co-1");
    assert.equal(statusFullAlloc.status, "COMMITTED");
    if (statusFullAlloc.status === "COMMITTED") {
      assert.equal(statusFullAlloc.totalRp, p1Price);
    }

    // Transaksi campuran alokasi (500) + tunai (p1Price - 500)
    const coMixed = allocSvc.commitAllocationCheckout(cashier, {
      attemptKey: "alc-co-mixed",
      shiftId: shift.id,
      memberId: member.id,
      periodKey: "2026-12",
      items: [{ productId: 1, quantity: 1 }],
      allocationAmountRp: 500,
      cashReceivedRp: p1Price - 500,
      approvedTotalRp: p1Price,
    });
    assert.equal(coMixed.cashRemainderRp, p1Price - 500);
    const statusMixed = checkoutSvc.getStatus(cashier, "alc-co-mixed");
    assert.equal(statusMixed.status, "COMMITTED");
    if (statusMixed.status === "COMMITTED") {
      assert.equal(statusMixed.totalRp, p1Price);
      assert.equal(statusMixed.payment.amountRp, p1Price - 500);
    }

    // Temuan #4: replay topUp1 setelah ada debit tetap mengembalikan saldo historis saat topUp1 (initialTopUp)
    const topup1AfterDebit = allocSvc.topUpAllocation(admin, {
      topUpKey: "topup-2026-12-1",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: initialTopUp,
      fundingSource: "SUBSIDI_KAMPUS",
      approvalRef: "APP-2026-12-01",
    });
    assert.equal(topup1AfterDebit.duplicate, true);
    assert.equal(topup1AfterDebit.balanceAfterRp, initialTopUp);
    // Replay co1 setelah coMixed tetap mengembalikan saldo historis co1 (expectedRemaining)
    const co1AfterMixed = allocSvc.commitAllocationCheckout(cashier, {
      attemptKey: "alc-co-1",
      shiftId: shift.id,
      memberId: member.id,
      periodKey: "2026-12",
      items: [{ productId: 1, quantity: 1 }],
      allocationAmountRp: p1Price,
      approvedTotalRp: p1Price,
    });
    assert.equal(co1AfterMixed.allocationBalanceAfterRp, expectedRemaining);

    const remainingAfterMixed = expectedRemaining - 500;

    // Ronde 2 #1: attemptKey > 128 karakter ditolak ValidationError (assertAttemptKey)
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "a".repeat(129),
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 1 }],
          allocationAmountRp: p1Price,
          approvedTotalRp: p1Price,
        }),
      (err: unknown) => err instanceof ValidationError,
    );

    // Ronde 2 #3: menghilangkan kedua field persetujuan (approvedTotalRp & approvedUnitPrices) ditolak
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "alc-co-no-approval",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 1 }],
          allocationAmountRp: p1Price,
        }),
      (err: unknown) => err instanceof ValidationError,
    );

    // Ronde 2 #2: alokasi penuh + cashReceivedRp > 0 ditolak ValidationError (tidak diabaikan diam-diam)
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "alc-co-over-cash",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 1 }],
          allocationAmountRp: p1Price,
          cashReceivedRp: 500,
          approvedTotalRp: p1Price,
        }),
      (err: unknown) => err instanceof ValidationError,
    );

    // NEG-01: gagal stok di tengah transaksi rollback utuh; saldo alokasi tetap remainingAfterMixed
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "alc-co-rollback-stock",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 2, quantity: 99 }],
          allocationAmountRp: remainingAfterMixed,
          cashReceivedRp: 999_999,
          approvedTotalRp: 999_999,
        }),
      (err: unknown) => err instanceof InsufficientStockError,
    );
    assert.equal(
      allocSvc.getAllocationBalance(cashier, { memberId: member.id, periodKey: "2026-12" }).balanceRp,
      remainingAfterMixed,
    );

    // NEG-01: saldo alokasi kurang (remainingAfterMixed < p1Price * 2) ditolak 409; saldo tidak negatif
    assert.throws(
      () =>
        allocSvc.commitAllocationCheckout(cashier, {
          attemptKey: "alc-co-insufficient-alloc",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 2 }],
          allocationAmountRp: p1Price * 2,
          approvedTotalRp: p1Price * 2,
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );
    assert.equal(
      allocSvc.getAllocationBalance(cashier, { memberId: member.id, periodKey: "2026-12" }).balanceRp,
      remainingAfterMixed,
    );

    // Gate BIZ-13 fail-closed pada profil operasional
    const prevProfile = process.env.POS_DB_PROFILE;
    const prevBiz13 = process.env.POS_BIZ_13_APPROVED;
    try {
      process.env.POS_DB_PROFILE = "operational";
      delete process.env.POS_BIZ_13_APPROVED;
      assert.throws(
        () => allocSvc.getAllocationBalance(cashier, { memberId: member.id, periodKey: "2026-12" }),
        (err: unknown) => err instanceof ForbiddenError,
      );
    } finally {
      if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
      else process.env.POS_DB_PROFILE = prevProfile;
      if (prevBiz13 === undefined) delete process.env.POS_BIZ_13_APPROVED;
      else process.env.POS_BIZ_13_APPROVED = prevBiz13;
    }
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-033 kredit, piutang, pelunasan tunai ke kas shift, potongan gaji berbukti, NEG-01 (limit) & NEG-02 (kas/overpay)", () => {
  const { database, db, admin, cashier, shift } = setup();
  try {
    const memberSvc = createMemberCandidateService(db, { now: () => FIXED_NOW });
    const allocSvc = createAllocationCandidateService(db, { now: () => FIXED_NOW });
    const creditSvc = createCreditCandidateService(db, { now: () => FIXED_NOW });
    const checkoutSvc = createCheckoutService(db, { now: () => FIXED_NOW });

    const p1Price = (db.prepare("SELECT price_rp FROM products WHERE id = 1").get() as { price_rp: number }).price_rp;
    const member = memberSvc.createMember(admin, {
      memberKey: "crd-mem-1",
      memberCode: "00601",
      fullName: "Karyawan Kredit",
      memberGroup: "KARYAWAN",
      creditEligible: true,
    });

    // V2-TASK-121: limit kredit eksplisit (p1Price * 2)
    const policy = creditSvc.configureCreditPolicy(admin, {
      memberId: member.id,
      creditLimitRp: p1Price * 2,
      dueDays: 30,
    });
    assert.equal(policy.creditLimitRp, p1Price * 2);

    // V2-TASK-099 + V2-TASK-115: transaksi kredit menghasilkan piutang, BUKAN kas masuk
    const crd1 = creditSvc.commitCreditCheckout(cashier, {
      attemptKey: "crd-co-1",
      shiftId: shift.id,
      memberId: member.id,
      periodKey: "2026-12",
      items: [{ productId: 1, quantity: 2 }],
      creditAmountRp: p1Price * 2,
      approvedTotalRp: p1Price * 2,
    });
    assert.equal(crd1.cashInflowFromCreditRp, 0);
    assert.equal(crd1.receivableBalanceAfterRp, p1Price * 2);
    assert.equal(
      db.prepare("SELECT COUNT(*) AS n FROM payments WHERE sale_id = ?").get(crd1.saleId)!.n,
      0,
    );
    // getStatus checkoutSvc merekonsiliasi penjualan kredit
    const crdStatus = checkoutSvc.getStatus(cashier, "crd-co-1");
    assert.equal(crdStatus.status, "COMMITTED");

    // NEG-01: transaksi kredit melebihi limit ditolak 409 tanpa mutasi
    assert.throws(
      () =>
        creditSvc.commitCreditCheckout(cashier, {
          attemptKey: "crd-co-over-limit",
          shiftId: shift.id,
          memberId: member.id,
          periodKey: "2026-12",
          items: [{ productId: 1, quantity: 1 }],
          creditAmountRp: p1Price,
          approvedTotalRp: p1Price,
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );

    // NEG-02: pelunasan tunai pada shift tidak aktif ditolak dan piutang tetap utuh
    assert.throws(
      () =>
        creditSvc.repayReceivable(cashier, {
          repaymentKey: "repay-bad-shift",
          memberId: member.id,
          periodKey: "2026-12",
          amountRp: p1Price,
          paymentChannel: "CASH",
          shiftId: 99999,
        }),
    );
    assert.equal(
      creditSvc.getBillingStatement(cashier, { memberId: member.id, periodKey: "2026-12" }).outstandingRp,
      p1Price * 2,
    );

    // CodeRabbit #1: pelunasan / potongan gaji lintas periode (2026-11 saldo 0) ditolak 409
    assert.throws(
      () =>
        creditSvc.repayReceivable(cashier, {
          repaymentKey: "repay-wrong-period",
          memberId: member.id,
          periodKey: "2026-11",
          amountRp: p1Price,
          paymentChannel: "CASH",
          shiftId: shift.id,
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );
    assert.throws(
      () =>
        creditSvc.settleSalaryDeduction(admin, {
          settlementKey: "sal-wrong-period",
          memberId: member.id,
          periodKey: "2026-11",
          amountRp: p1Price,
          documentRef: "DOC-GAJI-11",
          settlementProofConfirmed: true,
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );

    // V2-TASK-117 & NEG-02: pelunasan cicilan tunai sah -> kurangi piutang + catat CASH_IN di cash_movements
    const repay1 = creditSvc.repayReceivable(cashier, {
      repaymentKey: "repay-cash-1",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: p1Price,
      paymentChannel: "CASH",
      shiftId: shift.id,
    });
    assert.equal(repay1.receivableBalanceAfterRp, p1Price);
    assert.ok(repay1.cashMovementId !== null);
    const cashMove = db
      .prepare("SELECT direction, amount_rp, shift_id FROM cash_movements WHERE id = ?")
      .get(repay1.cashMovementId!) as { direction: string; amount_rp: number; shift_id: number };
    assert.equal(cashMove.direction, "CASH_IN");
    assert.equal(cashMove.amount_rp, p1Price);
    assert.equal(cashMove.shift_id, shift.id);

    // Replay pelunasan tidak menggandakan pengurangan piutang
    const repay1Replay = creditSvc.repayReceivable(cashier, {
      repaymentKey: "repay-cash-1",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: p1Price,
      paymentChannel: "CASH",
      shiftId: shift.id,
    });
    assert.equal(repay1Replay.duplicate, true);
    assert.equal(repay1Replay.receivableBalanceAfterRp, p1Price);

    // NEG-02: overpay ditolak 409 agar saldo piutang tidak negatif
    assert.throws(
      () =>
        creditSvc.repayReceivable(cashier, {
          repaymentKey: "repay-overpay",
          memberId: member.id,
          periodKey: "2026-12",
          amountRp: p1Price + 100,
          paymentChannel: "CASH",
          shiftId: shift.id,
        }),
      (err: unknown) => err instanceof CheckoutError && err.httpStatus === 409,
    );

    // V2-TASK-125: potongan gaji tanpa konfirmasi bukti ditolak 422; dengan bukti mengurangi piutang
    assert.throws(
      () =>
        creditSvc.settleSalaryDeduction(admin, {
          settlementKey: "sal-unconfirmed",
          memberId: member.id,
          periodKey: "2026-12",
          amountRp: p1Price,
          documentRef: "DOC-GAJI-12",
          settlementProofConfirmed: false,
        }),
      (err: unknown) => err instanceof ValidationError,
    );
    const sal1 = creditSvc.settleSalaryDeduction(admin, {
      settlementKey: "sal-confirmed-1",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: p1Price,
      documentRef: "DOC-GAJI-12",
      settlementProofConfirmed: true,
    });
    assert.equal(sal1.receivableBalanceAfterRp, 0);

    // V2-TASK-123 & V2-TASK-119: rekap tagihan & riwayat lintas ledger terpisah
    const billingRows = queryMemberBillingSummary(db, admin, { memberId: member.id, periodKey: "2026-12" });
    assert.equal(billingRows.length, 1);
    assert.equal(billingRows[0]!.outstandingRp, 0);
    assert.equal(billingRows[0]!.cashRepaidRp, p1Price);
    assert.equal(billingRows[0]!.salaryDeductionTotalRp, p1Price);

    allocSvc.topUpAllocation(admin, {
      topUpKey: "crd-alloc-topup",
      memberId: member.id,
      periodKey: "2026-12",
      amountRp: 10_000,
      fundingSource: "SUBSIDI",
      approvalRef: "APP-01",
    });
    const history = creditSvc.getMemberTransactionHistory(cashier, { memberId: member.id });
    assert.equal(history.sales.length, 1);
    assert.equal(history.allocations.length, 1);
    assert.equal(history.receivables.length, 3);

    // Gate BIZ-15 fail-closed pada profil operasional (baik getBillingStatement maupun queryMemberBillingSummary)
    const prevProfile = process.env.POS_DB_PROFILE;
    const prevBiz15 = process.env.POS_BIZ_15_APPROVED;
    try {
      process.env.POS_DB_PROFILE = "operational";
      delete process.env.POS_BIZ_15_APPROVED;
      assert.throws(
        () => creditSvc.getBillingStatement(cashier, { memberId: member.id, periodKey: "2026-12" }),
        (err: unknown) => err instanceof ForbiddenError,
      );
      assert.throws(
        () => queryMemberBillingSummary(db, admin, { memberId: member.id, periodKey: "2026-12" }),
        (err: unknown) => err instanceof ForbiddenError,
      );
      process.env.POS_BIZ_15_APPROVED = "1";
      assert.equal(
        queryMemberBillingSummary(db, admin, { memberId: member.id, periodKey: "2026-12" }).length,
        1,
      );
    } finally {
      if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
      else process.env.POS_DB_PROFILE = prevProfile;
      if (prevBiz15 === undefined) delete process.env.POS_BIZ_15_APPROVED;
      else process.env.POS_BIZ_15_APPROVED = prevBiz15;
    }
  } finally {
    db.close();
    database.cleanup();
  }
});
