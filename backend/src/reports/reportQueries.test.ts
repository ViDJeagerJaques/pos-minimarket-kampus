import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createTempDatabase,
  fixtureIds,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { ForbiddenError, ValidationError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { createReportService } from "./service.ts";

// Zona operasional belum disahkan; fixture memakai epoch ms UTC dan batas
// setengah terbuka [start, end) sesuai DATABASE.md §2.
const MIDNIGHT = Date.UTC(2026, 10, 15);
const HOUR = 3_600_000;

function setup() {
  const database = createTempDatabase("pos-report-test-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);
  const ids = fixtureIds();
  db.prepare(
    "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (2, 1, 'FX-002', 'Produk Dua', 1000, 1)",
  ).run();
  db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Uji')").run();

  // Dua shift melintasi tengah malam: shift 10 sudah ditutup, shift 11 aktif.
  db.prepare(
    `INSERT INTO shifts (id, cashier_id, opened_at_ms, closed_at_ms, opening_cash_rp)
     VALUES (10, ?, ?, ?, 50000)`,
  ).run(ids.cashierId, MIDNIGHT - 2 * HOUR, MIDNIGHT + HOUR);
  db.prepare(
    `INSERT INTO shifts (id, cashier_id, opened_at_ms, opening_cash_rp)
     VALUES (11, ?, ?, 50000)`,
  ).run(ids.otherCashierId, MIDNIGHT + 2 * HOUR);

  const attempt = db.prepare(
    `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms, abandoned_at_ms)
     VALUES (?, ?, ?, zeroblob(32), ?, ?)`,
  );
  attempt.run("co-before", 10, ids.cashierId, MIDNIGHT - HOUR, null);
  attempt.run("co-midnight", 10, ids.cashierId, MIDNIGHT, null);
  attempt.run("co-after", 10, ids.cashierId, MIDNIGHT + 30 * 60_000, null);
  attempt.run("co-next", 11, ids.otherCashierId, MIDNIGHT + 3 * HOUR, null);
  attempt.run("co-draft", 10, ids.cashierId, MIDNIGHT, null);
  attempt.run("co-abandoned", 10, ids.cashierId, MIDNIGHT, MIDNIGHT + 10 * 60_000);

  const sale = db.prepare(
    `INSERT INTO sales (id, sale_no, attempt_key, committed_at_ms, total_rp)
     VALUES (?, ?, ?, ?, ?)`,
  );
  sale.run(1, "S-000001", "co-before", MIDNIGHT - HOUR, 5000);
  sale.run(2, "S-000002", "co-midnight", MIDNIGHT, 2500);
  sale.run(3, "S-000003", "co-after", MIDNIGHT + 30 * 60_000, 2500);
  sale.run(4, "S-000004", "co-next", MIDNIGHT + 3 * HOUR, 2500);

  const item = db.prepare(
    `INSERT INTO sale_items (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
     VALUES (?, 1, 'FX-001', 'Fixture Produk', ?, 2500, ?)`,
  );
  item.run(1, 2, 5000);
  item.run(2, 1, 2500);
  item.run(3, 1, 2500);
  item.run(4, 1, 2500);

  const pay = db.prepare(
    `INSERT INTO payments (sale_id, method_code, amount_rp, verified_by, verified_at_ms)
     VALUES (?, ?, ?, ?, ?)`,
  );
  pay.run(1, "CASH", 5000, null, null);
  pay.run(2, "QRIS_MANUAL", 2500, ids.cashierId, MIDNIGHT);
  pay.run(3, "CASH", 2500, null, null);
  pay.run(4, "CASH", 2500, null, null);

  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (1, 'OPENING', 10, 'REPORT-OPEN-1', ?, ?)`,
  ).run(ids.adminId, MIDNIGHT - 3 * HOUR);
  db.prepare(
    `INSERT INTO goods_receipts (id, receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
     VALUES (1, 'rcv-report-1', zeroblob(32), 1, ?, ?, 'SJ-1')`,
  ).run(ids.adminId, MIDNIGHT - 2 * HOUR);
  db.prepare(
    "INSERT INTO receipt_items (id, receipt_id, product_id, quantity) VALUES (1, 1, 1, 5)",
  ).run();
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, receipt_item_id, actor_id, created_at_ms)
     VALUES (1, 'RECEIPT', 5, 1, ?, ?)`,
  ).run(ids.adminId, MIDNIGHT - 2 * HOUR);
  const saleMovement = db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
     VALUES (1, 'SALE', ?, ?, ?, ?)`,
  );
  for (const [itemId, qty, time] of [
    [1, -2, MIDNIGHT - HOUR],
    [2, -1, MIDNIGHT],
    [3, -1, MIDNIGHT + 30 * 60_000],
    [4, -1, MIDNIGHT + 3 * HOUR],
  ] as Array<[number, number, number]>) {
    saleMovement.run(qty, itemId, ids.cashierId, time);
  }

  const admin: SessionUser = { userId: ids.adminId, username: "admin.fixture", role: "ADMIN" };
  const cashier: SessionUser = { userId: ids.cashierId, username: "kasir.fixture", role: "CASHIER" };
  return { database, db, admin, cashier };
}

test("AC-08.01: filter [start,end) memilih penjualan COMMITTED tepat satu kali", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReportService(db);
    const report = service.getDailyReport(admin, {
      startMs: MIDNIGHT - 2 * HOUR,
      endMs: MIDNIGHT + 2 * HOUR,
    });
    assert.equal(report.startMs, MIDNIGHT - 2 * HOUR);
    assert.equal(report.endMs, MIDNIGHT + 2 * HOUR);
    assert.equal(report.cash.totalRp, 7500);
    assert.equal(report.cash.count, 2);
    assert.equal(report.qrisManual.totalRp, 2500);
    assert.equal(report.qrisManual.count, 1);
    assert.equal(report.qrisManual.verifiedCount, 1);
    assert.equal(report.totalRp, 10_000);
    assert.equal(report.saleCount, 3);
    assert.deepEqual(
      report.sales.map((row) => row.saleNo).sort(),
      ["S-000001", "S-000002", "S-000003"],
    );
    assert.equal(report.sales.some((row) => row.saleNo === "S-000004"), false);
    assert.equal(report.salesTruncated, false);
    // QRIS tidak masuk kas laci.
    assert.equal(report.cash.totalRp + report.qrisManual.totalRp, report.totalRp);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-08.01: sale tepat di start masuk, di end tidak masuk; filter shift memisahkan dua shift", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReportService(db);
    const boundary = service.getDailyReport(admin, {
      startMs: MIDNIGHT,
      endMs: MIDNIGHT + HOUR,
    });
    assert.deepEqual(
      boundary.sales.map((row) => row.saleNo).sort(),
      ["S-000002", "S-000003"],
    );
    assert.equal(boundary.saleCount, 2);

    const nextShift = service.getDailyReport(admin, {
      startMs: MIDNIGHT - 3 * HOUR,
      endMs: MIDNIGHT + 5 * HOUR,
      shiftId: 11,
    });
    assert.equal(nextShift.shiftId, 11);
    assert.deepEqual(
      nextShift.sales.map((row) => row.saleNo),
      ["S-000004"],
    );
    assert.equal(nextShift.totalRp, 2500);

    const oldShift = service.getDailyReport(admin, {
      startMs: MIDNIGHT - 3 * HOUR,
      endMs: MIDNIGHT + 5 * HOUR,
      shiftId: 10,
    });
    assert.equal(oldShift.saleCount, 3, "shift yang ditutup tetap masuk rekap");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-08.02: laporan stok dari ledger dengan saldo, komponen, dan sumber mutasi", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReportService(db);
    const report = service.getStockReport(admin, { lowStockThreshold: 2 });
    const product1 = report.products.find((row) => row.productId === 1);
    assert.ok(product1);
    assert.equal(product1.onHand, 10);
    assert.equal(product1.opening, 10);
    assert.equal(product1.receipt, 5);
    assert.equal(product1.sale, 5);
    assert.equal(product1.adjustment, 0);
    assert.equal(product1.matched, true);
    assert.equal(product1.low, false);
    assert.equal(product1.zero, false);
    assert.equal(product1.movements.length, 6);
    assert.ok(product1.movements.some((movement) => movement.sourceRef === "rcv-report-1"));
    assert.ok(product1.movements.some((movement) => movement.sourceRef === "S-000002"));
    assert.equal(product1.movementsTruncated, false);

    const product2 = report.products.find((row) => row.productId === 2);
    assert.ok(product2);
    assert.equal(product2.onHand, 0);
    assert.equal(product2.zero, true);
    assert.equal(product2.low, false);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Laporan stok membatasi rincian ke 20 entri terbaru tanpa mengubah rekonsiliasi", () => {
  const { database, db, admin } = setup();
  try {
    for (let i = 0; i < 25; i += 1) {
      db.prepare(
        `INSERT INTO inventory_movements (product_id, kind, delta, adjustment_reason, actor_id, created_at_ms)
         VALUES (2, 'ADJUSTMENT', 1, 'uji batas rincian', ?, ?)`,
      ).run(admin.userId, MIDNIGHT + i * 1000);
    }
    const oldest = (
      db
        .prepare("SELECT MIN(id) AS id FROM inventory_movements WHERE product_id = 2")
        .get() as { id: number }
    ).id;
    const newest = (
      db
        .prepare("SELECT MAX(id) AS id FROM inventory_movements WHERE product_id = 2")
        .get() as { id: number }
    ).id;
    const expectedIds = (
      db
        .prepare(
          "SELECT id FROM inventory_movements WHERE product_id = 2 ORDER BY id DESC LIMIT 20",
        )
        .all() as Array<{ id: number }>
    )
      .map((row) => row.id)
      .sort((a, b) => a - b);
    const service = createReportService(db);
    const report = service.getStockReport(admin, {});
    const product2 = report.products.find((row) => row.productId === 2);
    assert.ok(product2);
    assert.equal(product2.onHand, 25, "agregat memakai seluruh mutasi");
    assert.equal(product2.movements.length, 20);
    assert.equal(product2.movementsTruncated, true);
    assert.equal(
      product2.movements.some((movement) => movement.id === oldest),
      false,
      "entri terlama dibuang dari rincian",
    );
    assert.equal(
      product2.movements.some((movement) => movement.id === newest),
      true,
      "mutasi terbaru tetap muncul",
    );
    const ids = product2.movements.map((movement) => movement.id);
    assert.deepEqual(ids, [...ids].sort((a, b) => a - b), "urutan lama→baru dipertahankan");
    assert.deepEqual(ids, expectedIds, "tepat 20 ID mutasi terbaru");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-01.03/AC-08.01: CASHIER ditolak; filter invalid tidak mengubah data", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const service = createReportService(db);
    const before = (db.prepare("SELECT COUNT(*) AS total FROM sales").get() as { total: number }).total;
    assert.throws(
      () => service.getDailyReport(cashier, { startMs: 0, endMs: MIDNIGHT }),
      (error: unknown) => error instanceof ForbiddenError && error.httpStatus === 403,
    );
    assert.throws(
      () => service.getStockReport(cashier, {}),
      (error: unknown) => error instanceof ForbiddenError && error.httpStatus === 403,
    );

    for (const filter of [
      { startMs: -1, endMs: MIDNIGHT },
      { startMs: MIDNIGHT, endMs: MIDNIGHT },
      { startMs: MIDNIGHT, endMs: MIDNIGHT - 1 },
      { startMs: 0, endMs: MIDNIGHT, shiftId: -1 },
    ]) {
      assert.throws(
        () => service.getDailyReport(admin, filter),
        (error: unknown) => error instanceof ValidationError && error.httpStatus === 422,
      );
    }
    assert.throws(
      () => service.getStockReport(admin, { lowStockThreshold: -1 }),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.equal((db.prepare("SELECT COUNT(*) AS total FROM sales").get() as { total: number }).total, before);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("BUG-209: laporan menyertakan snapshot barang historis tanpa mengubah total", () => {
  const { database, db, admin, cashier } = setup();
  try {
    db.prepare("UPDATE products SET name = 'Nama berubah', price_rp = 9999 WHERE id = 1").run();
    const service = createReportService(db);
    const filter = { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR };
    assert.throws(() => service.getDailyReport(cashier, filter), ForbiddenError);
    const report = service.getDailyReport(admin, filter);
    assert.equal(report.totalRp, 7500);
    assert.equal(report.sales.length, 3);
    for (const sale of report.sales) assert.deepEqual(sale.items.map(item => ({ ...item })), [{ sku: "FX-001", name: "Fixture Produk", quantity: 1, unitPriceRp: 2500, lineTotalRp: 2500 }]);
  } finally { db.close(); database.cleanup(); }
});

test("AUDIT-01: laporan pembayaran kasir mencakup dua shift pada hari yang sama", () => {
  const { database, db, cashier } = setup();
  try {
    db.exec("BEGIN; PRAGMA defer_foreign_keys = ON");
    db.prepare("UPDATE shifts SET cashier_id = ? WHERE id = 11").run(cashier.userId);
    db.prepare("UPDATE checkout_attempts SET cashier_id = ? WHERE attempt_key = 'co-next'").run(cashier.userId);
    db.exec("COMMIT");
    db.prepare("UPDATE payments SET method_code = 'QRIS_MANUAL', verified_by = ?, verified_at_ms = ? WHERE sale_id = 4").run(cashier.userId, MIDNIGHT + 3 * HOUR);
    const report = createReportService(db).getPaymentReport(cashier);
    assert.deepEqual(report.qrisSales.map(row => row.saleNo).sort(), ["S-000002", "S-000004"]);
    assert.equal(report.qrisManual.totalRp, 5000);
  } finally { db.close(); database.cleanup(); }
});

test("V2-WP-040 NEG-01 & NEG-02: keyset pagination >100 baris dan agregasi payments 1:N split tender", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const insAttempt = db.prepare(
      `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
       VALUES (?, 10, ?, zeroblob(32), ?)`,
    );
    const insSale = db.prepare(
      `INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp)
       VALUES (?, ?, ?, ?)`,
    );
    const insPay = db.prepare(
      `INSERT INTO payments (sale_id, method_code, amount_rp, verified_by, verified_at_ms)
       VALUES (?, ?, ?, ?, ?)`,
    );
    for (let i = 1; i <= 105; i++) {
      const ts = MIDNIGHT + i * 1000;
      const key = `wp40-neg-${i}`;
      insAttempt.run(key, cashier.userId, ts);
      const saleId = Number(insSale.run(`S-WP40-${i}`, key, ts, 2500).lastInsertRowid);
      if (i === 1) {
        // NEG-02: satu sale dengan 2 baris payments (split CASH + QRIS_MANUAL)
        insPay.run(saleId, "CASH", 1500, null, null);
        insPay.run(saleId, "QRIS_MANUAL", 1000, cashier.userId, ts);
      } else {
        insPay.run(saleId, "CASH", 2500, null, null);
      }
    }

    const service = createReportService(db);
    const filter = { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR };

    // NEG-02: getDailyReport menghitung kedua tender 1:N tanpa menggandakan totalRp
    const daily = service.getDailyReport(admin, filter);
    assert.equal(daily.saleCount, 108); // 3 dari setup + 105 baru
    assert.equal(daily.totalRp, 108 * 2500);
    // Setup punya 2 CASH (5000) + 1 QRIS (2500); 104 CASH penuh (260000) + 1 split CASH (1500) + 1 split QRIS (1000)
    assert.equal(daily.cash.totalRp, 5000 + 104 * 2500 + 1500);
    assert.equal(daily.qrisManual.totalRp, 2500 + 1000);

    // NEG-01: keyset pagination melewati batas 100 baris
    const page1 = service.getDesktopSalesHistory(admin, { ...filter, limit: 100 });
    assert.equal(page1.items.length, 100);
    assert.equal(page1.hasMore, true);
    assert.ok(page1.nextCursor !== null);

    const page2 = service.getDesktopSalesHistory(admin, {
      ...filter,
      limit: 100,
      cursorCommittedAtMs: page1.nextCursor!.committedAtMs,
      cursorSaleId: page1.nextCursor!.saleId,
    });
    assert.equal(page2.items.length, 8);
    assert.equal(page2.hasMore, false);
    assert.equal(page2.nextCursor, null);
    const splitRow = page2.items.find((r) => r.saleNo === "S-WP40-1");
    assert.ok(splitRow);
    assert.deepEqual(splitRow!.payments, [
      { method: "CASH", amountRp: 1500 },
      { method: "QRIS_MANUAL", amountRp: 1000 },
    ]);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-040: 7 dataset domain kandidat (HPP null saat kosong, supplier, top produk, member, piutang, kas, setoran) & gate fail-closed", () => {
  const { database, db, admin, cashier } = setup();
  const prevProfile = process.env.POS_DB_PROFILE;
  const prevBiz04 = process.env.POS_BIZ_04_APPROVED;
  try {
    // Tambah tabel kandidat untuk diuji lintas domain
    db.exec(`
      CREATE TABLE IF NOT EXISTS receipt_item_costs (
        receipt_item_id INTEGER PRIMARY KEY REFERENCES receipt_items(id),
        purchase_price_rp INTEGER NOT NULL CHECK (purchase_price_rp >= 0)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY,
        member_code TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        member_group TEXT NOT NULL,
        active INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS member_allocation_entries (
        id INTEGER PRIMARY KEY,
        entry_key TEXT NOT NULL UNIQUE,
        request_hash BLOB NOT NULL,
        member_id INTEGER NOT NULL REFERENCES members(id),
        period_key TEXT NOT NULL,
        kind TEXT NOT NULL,
        delta_rp INTEGER NOT NULL,
        funding_source TEXT,
        approval_ref TEXT,
        sale_id INTEGER,
        attempt_key TEXT,
        actor_id INTEGER NOT NULL,
        created_at_ms INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS member_receivable_entries (
        id INTEGER PRIMARY KEY,
        entry_key TEXT NOT NULL UNIQUE,
        request_hash BLOB NOT NULL,
        member_id INTEGER NOT NULL REFERENCES members(id),
        period_key TEXT NOT NULL,
        kind TEXT NOT NULL,
        delta_rp INTEGER NOT NULL,
        payment_channel TEXT,
        evidence_ref TEXT,
        cash_movement_id INTEGER,
        sale_id INTEGER,
        attempt_key TEXT,
        actor_id INTEGER NOT NULL,
        created_at_ms INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS cash_movements (
        id INTEGER PRIMARY KEY,
        attempt_key TEXT NOT NULL UNIQUE,
        shift_id INTEGER NOT NULL REFERENCES shifts(id),
        direction TEXT NOT NULL,
        category TEXT NOT NULL,
        amount_rp INTEGER NOT NULL,
        reason TEXT NOT NULL,
        reference_code TEXT NOT NULL,
        approval_id INTEGER,
        supplier_id INTEGER,
        receipt_id INTEGER,
        invoice_id INTEGER,
        recorded_by INTEGER NOT NULL,
        approved_by INTEGER,
        recorded_at_ms INTEGER NOT NULL
      ) STRICT;
    `);

    // 1. Produk 1 punya HPP 1800, Produk 2 tidak punya HPP (missing cost -> null, bukan 0)
    db.prepare("INSERT INTO receipt_item_costs (receipt_item_id, purchase_price_rp) VALUES (1, 1800)").run();
    db.prepare(
      "INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms) VALUES ('co-p2', 10, ?, zeroblob(32), ?)",
    ).run(cashier.userId, MIDNIGHT + 10_000);
    const p2SaleId = Number(
      db.prepare("INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp) VALUES ('S-P2', 'co-p2', ?, 2000)").run(MIDNIGHT + 10_000).lastInsertRowid,
    );
    db.prepare(
      "INSERT INTO sale_items (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp) VALUES (?, 2, 'FX-002', 'Produk Dua', 2, 1000, 2000)",
    ).run(p2SaleId);
    db.prepare("INSERT INTO payments (sale_id, method_code, amount_rp) VALUES (?, 'CASH', 2000)").run(p2SaleId);

    // 2. Member alokasi & piutang
    db.prepare("INSERT INTO members (id, member_code, full_name, member_group, active) VALUES (1, '00123', 'Budi', 'DOSEN', 1)").run();
    db.prepare(
      "INSERT INTO member_allocation_entries (entry_key, request_hash, member_id, period_key, kind, delta_rp, actor_id, created_at_ms) VALUES ('top1', zeroblob(32), 1, '2026-11', 'TOP_UP', 10000, ?, ?)",
    ).run(admin.userId, MIDNIGHT + 1000);
    db.prepare(
      "INSERT INTO member_allocation_entries (entry_key, request_hash, member_id, period_key, kind, delta_rp, actor_id, created_at_ms) VALUES ('deb1', zeroblob(32), 1, '2026-11', 'CHECKOUT_DEBIT', -3000, ?, ?)",
    ).run(cashier.userId, MIDNIGHT + 2000);
    db.prepare(
      "INSERT INTO member_receivable_entries (entry_key, request_hash, member_id, period_key, kind, delta_rp, payment_channel, actor_id, created_at_ms) VALUES ('crd1', zeroblob(32), 1, '2026-11', 'CREDIT_SALE', 6000, NULL, ?, ?)",
    ).run(cashier.userId, MIDNIGHT + 3000);
    db.prepare(
      "INSERT INTO member_receivable_entries (entry_key, request_hash, member_id, period_key, kind, delta_rp, payment_channel, actor_id, created_at_ms) VALUES ('rep1', zeroblob(32), 1, '2026-11', 'REPAYMENT', -2000, 'CASH', ?, ?)",
    ).run(cashier.userId, MIDNIGHT + 4000);

    // 3. Kas operasional & shift closing
    db.prepare(
      "INSERT INTO cash_movements (attempt_key, shift_id, direction, category, amount_rp, reason, reference_code, recorded_by, recorded_at_ms) VALUES ('cm1', 10, 'CASH_OUT', 'OPERATIONAL', 1500, 'Plastik', 'REF-1', ?, ?)",
    ).run(cashier.userId, MIDNIGHT + 5000);
    db.prepare(
      "INSERT INTO shift_closings (shift_id, close_key, request_hash, closed_by, declared_cash_rp, variance_rp) VALUES (10, 'close-10', zeroblob(32), ?, 55000, 0)",
    ).run(cashier.userId);
    db.prepare(
      "INSERT INTO shift_closing_totals (shift_id, method_code, amount_rp) VALUES (10, 'CASH', 5000), (10, 'QRIS_MANUAL', 2500)",
    ).run();

    const service = createReportService(db);
    const range = { startMs: MIDNIGHT - 3 * HOUR, endMs: MIDNIGHT + 24 * HOUR };

    // V2-TASK-153: Profit & margin (produk 2 missing cost -> null, tidak dianggap 0)
    const profit = service.getProfitMarginDataset(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR });
    assert.equal(profit.candidateStatus, "CANDIDATE_PENDING_BIZ");
    assert.equal(profit.missingCostItemCount, 1);
    assert.equal(profit.knownCostRevenueRp, 7500);
    assert.equal(profit.knownCostRp, 3 * 1800);
    assert.equal(profit.grossProfitOnKnownCostRp, 7500 - 5400);
    assert.equal(profit.products.find((p) => p.productId === 2)?.knownCostRp, null);

    // V2-TASK-155: Supplier purchases
    const sup = service.getSupplierPurchasesDataset(admin, range);
    assert.equal(sup.suppliers.length, 1);
    assert.equal(sup.totalKnownPurchaseRp, 5 * 1800);
    assert.equal(sup.suppliers[0]!.coveragePct, 100);

    // V2-TASK-158: Top products
    const top = service.getTopProductsDataset(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR, sortBy: "UNITS" });
    assert.equal(top.products[0]!.productId, 1);
    assert.equal(top.products[0]!.totalUnits, 3);

    // V2-TASK-160: Membership allocation
    const mem = service.getMembershipAllocationDataset(admin, { periodKey: "2026-11" });
    assert.equal(mem.totalTopUpRp, 10000);
    assert.equal(mem.totalDebitRp, 3000);
    assert.equal(mem.totalBalanceRp, 7000);

    // V2-TASK-162: Receivables
    const recv = service.getReceivablesDataset(admin, { periodKey: "2026-11", onlyOutstanding: true });
    assert.equal(recv.totalCreditAddedRp, 6000);
    assert.equal(recv.totalCashRepaidRp, 2000);
    assert.equal(recv.totalOutstandingRp, 4000);

    // V2-TASK-164: Operational finance (fisik vs nonkas)
    const fin = service.getOperationalFinanceDataset(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR });
    assert.equal(fin.physicalCash.cashSalesRp, 7000); // 2500 + 2500 + 2000
    assert.equal(fin.physicalCash.cashReceivableRepaidRp, 2000);
    assert.equal(fin.physicalCash.operationalCashOutRp, 1500);
    assert.equal(fin.physicalCash.netPhysicalCashFlowRp, 7000 + 2000 - 1500);
    assert.equal(fin.nonCash.qrisManualRp, 2500);
    assert.equal(fin.nonCash.allocationUsedRp, 3000);
    assert.equal(fin.nonCash.creditChargedRp, 6000);

    // V2-TASK-166: Shift deposits
    const deposits = service.getShiftDepositsDataset(admin, range);
    const s10 = deposits.shifts.find((s) => s.shiftId === 10);
    assert.ok(s10);
    assert.equal(s10!.savedCashTotalRp, 5000);
    assert.equal(s10!.savedQrisTotalRp, 2500);
    assert.equal(s10!.declaredCashRp, 55000);
    assert.equal(s10!.operationalCashOutRp, 1500);

    // RBAC & gate fail-closed
    assert.throws(() => service.getProfitMarginDataset(cashier, range), ForbiddenError);
    process.env.POS_DB_PROFILE = "operational";
    delete process.env.POS_BIZ_04_APPROVED;
    assert.throws(() => service.getProfitMarginDataset(admin, range), ForbiddenError);
    assert.throws(() => service.getShiftDepositsDataset(admin, range), ForbiddenError);
  } finally {
    if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
    else process.env.POS_DB_PROFILE = prevProfile;
    if (prevBiz04 === undefined) delete process.env.POS_BIZ_04_APPROVED;
    else process.env.POS_BIZ_04_APPROVED = prevBiz04;
    db.close();
    database.cleanup();
  }
});

test("V2-WP-040 CodeRabbit: fallback alokasi sebagian, dedup cash_movement_id, filter shift alokasi/piutang, grouping product_id, sortBy REVENUE & non-tunai", () => {
  const { database, db, admin, cashier } = setup();
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS receipt_item_costs (
        receipt_item_id INTEGER PRIMARY KEY REFERENCES receipt_items(id),
        purchase_price_rp INTEGER NOT NULL CHECK (purchase_price_rp >= 0)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY,
        member_code TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        member_group TEXT NOT NULL,
        active INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS member_allocation_entries (
        id INTEGER PRIMARY KEY,
        entry_key TEXT NOT NULL UNIQUE,
        request_hash BLOB NOT NULL,
        member_id INTEGER NOT NULL REFERENCES members(id),
        period_key TEXT NOT NULL,
        kind TEXT NOT NULL,
        delta_rp INTEGER NOT NULL,
        funding_source TEXT,
        approval_ref TEXT,
        sale_id INTEGER,
        attempt_key TEXT,
        actor_id INTEGER NOT NULL,
        created_at_ms INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS member_receivable_entries (
        id INTEGER PRIMARY KEY,
        entry_key TEXT NOT NULL UNIQUE,
        request_hash BLOB NOT NULL,
        member_id INTEGER NOT NULL REFERENCES members(id),
        period_key TEXT NOT NULL,
        kind TEXT NOT NULL,
        delta_rp INTEGER NOT NULL,
        payment_channel TEXT,
        evidence_ref TEXT,
        cash_movement_id INTEGER,
        sale_id INTEGER,
        attempt_key TEXT,
        actor_id INTEGER NOT NULL,
        created_at_ms INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS cash_movements (
        id INTEGER PRIMARY KEY,
        attempt_key TEXT NOT NULL UNIQUE,
        shift_id INTEGER NOT NULL REFERENCES shifts(id),
        direction TEXT NOT NULL,
        category TEXT NOT NULL,
        amount_rp INTEGER NOT NULL,
        reason TEXT NOT NULL,
        reference_code TEXT NOT NULL,
        approval_id INTEGER,
        supplier_id INTEGER,
        receipt_id INTEGER,
        invoice_id INTEGER,
        recorded_by INTEGER NOT NULL,
        approved_by INTEGER,
        recorded_at_ms INTEGER NOT NULL
      ) STRICT;
    `);

    const service = createReportService(db);

    // Temuan #5: cursorCommittedAtMs string kosong ditolak ValidationError
    assert.throws(
      () =>
        service.getDesktopSalesHistory(admin, {
          startMs: MIDNIGHT,
          endMs: MIDNIGHT + 24 * HOUR,
          cursorCommittedAtMs: "   ",
          cursorSaleId: 1,
        }),
      ValidationError,
    );

    // Temuan #3: penjualan alokasi sebagian (total 5000, CASH 2000 -> fallback ALLOCATION 3000)
    db.prepare(
      "INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms) VALUES ('co-alc-part', 10, ?, zeroblob(32), ?)",
    ).run(cashier.userId, MIDNIGHT + 1000);
    const alcPartId = Number(
      db.prepare("INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp) VALUES ('ALC-PART-1', 'co-alc-part', ?, 5000)").run(MIDNIGHT + 1000).lastInsertRowid,
    );
    db.prepare("INSERT INTO payments (sale_id, method_code, amount_rp) VALUES (?, 'CASH', 2000)").run(alcPartId);
    const hist = service.getDesktopSalesHistory(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR });
    const partRow = hist.items.find((i) => i.saleNo === "ALC-PART-1");
    assert.ok(partRow);
    assert.deepEqual(partRow!.payments, [
      { method: "CASH", amountRp: 2000 },
      { method: "ALLOCATION", amountRp: 3000 },
    ]);

    // Temuan #6 & #8: grouping product_id saja saat snapshot nama berbeda + sortBy REVENUE & tie-break
    db.prepare(
      "INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms) VALUES ('co-ren-1', 10, ?, zeroblob(32), ?), ('co-ren-2', 10, ?, zeroblob(32), ?)",
    ).run(cashier.userId, MIDNIGHT + 2000, cashier.userId, MIDNIGHT + 3000);
    const sRen1 = Number(db.prepare("INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp) VALUES ('S-REN-1', 'co-ren-1', ?, 1000)").run(MIDNIGHT + 2000).lastInsertRowid);
    const sRen2 = Number(db.prepare("INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp) VALUES ('S-REN-2', 'co-ren-2', ?, 2000)").run(MIDNIGHT + 3000).lastInsertRowid);
    db.prepare("INSERT INTO sale_items (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp) VALUES (?, 2, 'FX-002-OLD', 'Produk Dua Lama', 1, 1000, 1000)").run(sRen1);
    db.prepare("INSERT INTO sale_items (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp) VALUES (?, 2, 'FX-002', 'Produk Dua', 2, 1000, 2000)").run(sRen2);
    // Sekarang product 1 punya totalUnits=3 (rev 7500), product 2 punya totalUnits=3 (rev 3000) -> tie-break UNITS memihak product 1
    const topUnits = service.getTopProductsDataset(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR, sortBy: "UNITS" });
    assert.equal(topUnits.products.filter((p) => p.productId === 2).length, 1);
    assert.equal(topUnits.products.find((p) => p.productId === 2)?.totalUnits, 3);
    assert.deepEqual(topUnits.products.map((p) => p.productId), [1, 2]);
    const topRev = service.getTopProductsDataset(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR, sortBy: "REVENUE" });
    assert.equal(topRev.sortBy, "REVENUE");
    assert.equal(topRev.products[0]!.productId, 1);
    const profitGrouped = service.getProfitMarginDataset(admin, { startMs: MIDNIGHT, endMs: MIDNIGHT + 24 * HOUR });
    assert.equal(profitGrouped.products.filter((p) => p.productId === 2).length, 1);
    assert.equal(profitGrouped.products.find((p) => p.productId === 2)?.unitsSold, 3);

    // Temuan #4, #7, #8: dedup cash_movement_id, filter shiftId lintas 2 shift, & totalNonCashRepaidRp
    db.prepare("INSERT INTO members (id, member_code, full_name, member_group, active) VALUES (1, '00123', 'Budi', 'DOSEN', 1)").run();
    // Shift 10: debit alokasi 3000, kredit 6000, cash repayment 2000 (cash_movement_id=101), op_in murni 500 (id=102)
    // Shift 11: debit alokasi 4000, kredit 5000, cash repayment 1000 (cash_movement_id=103)
    // Non-shift: bank repayment 1500 & salary deduction 500
    const shift11CashierId = (
      db.prepare("SELECT cashier_id FROM shifts WHERE id = 11").get() as { cashier_id: number }
    ).cashier_id;
    db.prepare(
      "INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms) VALUES ('co-s10-m', 10, ?, zeroblob(32), ?), ('co-s11-m', 11, ?, zeroblob(32), ?)",
    ).run(cashier.userId, MIDNIGHT + 4000, shift11CashierId, MIDNIGHT + 5000);
    db.prepare(
      "INSERT INTO member_allocation_entries (entry_key, request_hash, member_id, period_key, kind, delta_rp, attempt_key, actor_id, created_at_ms) VALUES ('a10', zeroblob(32), 1, '2026-11', 'CHECKOUT_DEBIT', -3000, 'co-s10-m', ?, ?), ('a11', zeroblob(32), 1, '2026-11', 'CHECKOUT_DEBIT', -4000, 'co-s11-m', ?, ?)",
    ).run(cashier.userId, MIDNIGHT + 4000, cashier.userId, MIDNIGHT + 5000);
    db.prepare(
      "INSERT INTO cash_movements (id, attempt_key, shift_id, direction, category, amount_rp, reason, reference_code, recorded_by, recorded_at_ms) VALUES (101, 'cm-rep-10', 10, 'CASH_IN', 'OPERATIONAL', 2000, 'Pelunasan piutang', 'REP-10', ?, ?), (102, 'cm-op-10', 10, 'CASH_IN', 'OPERATIONAL', 500, 'Modal tambahan', 'OP-10', ?, ?), (103, 'cm-rep-11', 11, 'CASH_IN', 'OPERATIONAL', 1000, 'Pelunasan piutang', 'REP-11', ?, ?)",
    ).run(cashier.userId, MIDNIGHT + 4100, cashier.userId, MIDNIGHT + 4200, cashier.userId, MIDNIGHT + 5100);
    db.prepare(
      `INSERT INTO member_receivable_entries (entry_key, request_hash, member_id, period_key, kind, delta_rp, payment_channel, attempt_key, cash_movement_id, actor_id, created_at_ms)
       VALUES
         ('c10', zeroblob(32), 1, '2026-11', 'CREDIT_SALE', 6000, NULL, 'co-s10-m', NULL, ?, ?),
         ('c11', zeroblob(32), 1, '2026-11', 'CREDIT_SALE', 5000, NULL, 'co-s11-m', NULL, ?, ?),
         ('r10', zeroblob(32), 1, '2026-11', 'REPAYMENT', -2000, 'CASH', NULL, 101, ?, ?),
         ('r11', zeroblob(32), 1, '2026-11', 'REPAYMENT', -1000, 'CASH', NULL, 103, ?, ?),
         ('rbank', zeroblob(32), 1, '2026-11', 'REPAYMENT', -1500, 'BANK_PROOF_MANUAL', NULL, NULL, ?, ?),
         ('rsal', zeroblob(32), 1, '2026-11', 'SALARY_DEDUCTION_SETTLEMENT', -500, 'SALARY_DEDUCTION', NULL, NULL, ?, ?)`,
    ).run(
      cashier.userId, MIDNIGHT + 4000,
      cashier.userId, MIDNIGHT + 5000,
      cashier.userId, MIDNIGHT + 4100,
      cashier.userId, MIDNIGHT + 5100,
      admin.userId, MIDNIGHT + 6000,
      admin.userId, MIDNIGHT + 6100,
    );

    const recvAll = service.getReceivablesDataset(admin, { periodKey: "2026-11" });
    assert.equal(recvAll.totalCreditAddedRp, 11000);
    assert.equal(recvAll.totalCashRepaidRp, 3000);
    assert.equal(recvAll.totalNonCashRepaidRp, 2000);
    assert.equal(recvAll.totalOutstandingRp, 6000);

    // Filter shift 10: kecualikan shift 11 serta bank/salary tanpa tautan shift, dan tidak hitung ganda cash_movement_id=101
    const finShift10 = service.getOperationalFinanceDataset(admin, {
      startMs: MIDNIGHT,
      endMs: MIDNIGHT + 24 * HOUR,
      shiftId: 10,
    });
    assert.equal(finShift10.physicalCash.operationalCashInRp, 500);
    assert.equal(finShift10.physicalCash.cashReceivableRepaidRp, 2000);
    assert.equal(finShift10.nonCash.allocationUsedRp, 3000);
    assert.equal(finShift10.nonCash.creditChargedRp, 6000);
    assert.equal(finShift10.nonCash.bankRepaidRp, 0);
    assert.equal(finShift10.nonCash.salaryDeductionRp, 0);
    assert.equal(finShift10.physicalCash.cashSalesRp, 4500); // S-000003 (2500) + ALC-PART-1 (2000)
    assert.equal(finShift10.physicalCash.netPhysicalCashFlowRp, 4500 + 2000 + 500);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-057 NEG-02: paginasi keyset tidak melewati atau menduplikasi transaksi saat ada transaksi baru masuk", () => {
  const { database, db, admin, cashier } = setup();
  const previousGate = process.env.POS_BIZ_04_APPROVED;
  process.env.POS_BIZ_04_APPROVED = "1";

  try {
    const insAttempt = db.prepare(
      `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
       VALUES (?, 10, ?, zeroblob(32), ?)`,
    );
    const insSale = db.prepare(
      `INSERT INTO sales (sale_no, attempt_key, committed_at_ms, total_rp)
       VALUES (?, ?, ?, ?)`,
    );
    const insPay = db.prepare(
      `INSERT INTO payments (sale_id, method_code, amount_rp, verified_by, verified_at_ms)
       VALUES (?, 'CASH', 2000, NULL, NULL)`,
    );
    const reports = createReportService(db);
    // Gunakan rentang hari terisolasi agar tidak tercampur fixture shift 10/11
    const baseMs = MIDNIGHT + 48 * HOUR;

    for (let i = 1; i <= 5; i += 1) {
      const ts = baseMs + i * 1000;
      insAttempt.run(`ks-att-${i}`, cashier.userId, ts);
      const saleId = Number(insSale.run(`KS-${i}`, `ks-att-${i}`, ts, 2000).lastInsertRowid);
      insPay.run(saleId);
    }

    const page1 = reports.getDesktopSalesHistory(admin, {
      startMs: baseMs,
      endMs: baseMs + 24 * HOUR,
      limit: 3,
    });
    assert.deepEqual(
      page1.items.map((x) => x.saleNo),
      ["KS-5", "KS-4", "KS-3"],
    );
    assert.equal(page1.hasMore, true);

    // Transaksi baru masuk sesudah halaman 1 diambil
    const newTs = baseMs + 6000;
    insAttempt.run("ks-att-6", cashier.userId, newTs);
    const newSaleId = Number(insSale.run("KS-6-NEW", "ks-att-6", newTs, 2000).lastInsertRowid);
    insPay.run(newSaleId);

    const page2 = reports.getDesktopSalesHistory(admin, {
      startMs: baseMs,
      endMs: baseMs + 24 * HOUR,
      limit: 3,
      cursorCommittedAtMs: page1.nextCursor!.committedAtMs,
      cursorSaleId: page1.nextCursor!.saleId,
    });
    assert.deepEqual(
      page2.items.map((x) => x.saleNo),
      ["KS-2", "KS-1"],
    );
    assert.equal(page2.hasMore, false);
  } finally {
    if (previousGate === undefined) {
      delete process.env.POS_BIZ_04_APPROVED;
    } else {
      process.env.POS_BIZ_04_APPROVED = previousGate;
    }
    db.close();
    database.cleanup();
  }
});
