import assert from "node:assert/strict";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  createTempDatabase,
  FIXED_NOW,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { ForbiddenError, ValidationError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { ValidationError as ReceivingValidationError } from "../receiving/errors.ts";
import { writeShiftAudit } from "./audit.ts";
import { ShiftAlreadyOpenError, ShiftClosedError } from "./errors.ts";
import { createShiftService } from "./service.ts";

function setup() {
  const database = createTempDatabase("pos-shift-test-");
  const db = database.open();
  migrateFresh(database);
  const insert = db.prepare(
    `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
     VALUES (?, ?, 'scrypt$fixture-not-a-real-hash', ?, 1, ?)`,
  );
  insert.run(1, "admin.shift", "ADMIN", FIXED_NOW);
  insert.run(2, "kasir.shift", "CASHIER", FIXED_NOW);
  insert.run(3, "kasir.lain", "CASHIER", FIXED_NOW);
  const admin: SessionUser = { userId: 1, username: "admin.shift", role: "ADMIN" };
  const cashier: SessionUser = { userId: 2, username: "kasir.shift", role: "CASHIER" };
  const other: SessionUser = { userId: 3, username: "kasir.lain", role: "CASHIER" };
  return { database, db, admin, cashier, other };
}

function activeShifts(db: DatabaseSync): Array<Record<string, unknown>> {
  return (db.prepare("SELECT * FROM shifts WHERE closed_at_ms IS NULL").all() as Array<
    Record<string, unknown>
  >).map((row) => ({ ...row }));
}

function auditRows(db: DatabaseSync) {
  return (db.prepare("SELECT * FROM audit_log ORDER BY id").all() as Array<
    Record<string, unknown>
  >).map((row) => ({ ...row }));
}

test("AC-05.01: CASHIER membuka shift; pemilik dari sesi; satu shift aktif", () => {
  const { database, db, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const shift = service.openShift(cashier, { openingCashRp: 50000 });
    assert.equal(shift.cashierId, 2);
    assert.equal(shift.openedAtMs, FIXED_NOW);
    assert.equal(shift.openingCashRp, 50000);
    assert.equal(activeShifts(db).length, 1);

    assert.throws(
      () => service.openShift(cashier, {}),
      (error: unknown) => error instanceof ShiftAlreadyOpenError && error.httpStatus === 409,
    );
    assert.equal(activeShifts(db).length, 1);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-05.01 baseline konservatif: ADMIN ditolak membuka shift tanpa mengubah DB", () => {
  const { database, db, admin } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    assert.throws(
      () => service.openShift(admin, { openingCashRp: 0 }),
      (error: unknown) => error instanceof ForbiddenError && error.httpStatus === 403,
    );
    assert.equal(activeShifts(db).length, 0);
    assert.equal(auditRows(db).length, 0);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Nominal awal invalid ditolak; nol/null dan nilai bulat diterima", () => {
  const { database, db, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    for (const openingCashRp of [-1, 1.5, "100", Number.NaN, 1_000_000_001]) {
      assert.throws(
        () => service.openShift(cashier, { openingCashRp }),
        (error: unknown) => error instanceof ValidationError && error.field === "openingCashRp",
        `nominal ${String(openingCashRp)} harus ditolak`,
      );
    }
    assert.equal(activeShifts(db).length, 0);

    const zero = service.openShift(cashier, { openingCashRp: 0 });
    assert.equal(zero.openingCashRp, 0);
    assert.throws(
      () => service.openShift(cashier, {}),
      (error: unknown) => error instanceof ShiftAlreadyOpenError,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-05.02: shift tetap tersimpan; kasir lain tidak mengambil alih", () => {
  const { database, db, cashier, other, admin } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const shift = service.openShift(cashier, { openingCashRp: 25000 });

    // Simulasi logout/restart: service baru pada DB yang sama.
    const restarted = createShiftService(db, { now: () => FIXED_NOW + 1000 });
    assert.deepEqual(restarted.getCurrentShift(cashier), shift);
    assert.equal(restarted.getCurrentShift(other), null);
    assert.deepEqual(restarted.getCurrentShift(admin), shift);

    assert.throws(
      () => restarted.openShift(other, {}),
      (error: unknown) => error instanceof ShiftAlreadyOpenError,
    );
    assert.equal(activeShifts(db).length, 1);
    assert.equal(restarted.getCurrentShift(cashier)?.id, shift.id);
    assert.equal(restarted.getCurrentShift(cashier)?.openedAtMs, FIXED_NOW);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Dua request buka bersamaan: tepat satu shift aktif", async () => {
  const { database, db, cashier, other } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const results = await Promise.allSettled([
      Promise.resolve().then(() => service.openShift(cashier, { openingCashRp: 1000 })),
      Promise.resolve().then(() => service.openShift(other, { openingCashRp: 2000 })),
    ]);
    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result) => result.status === "rejected");
    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 1);
    assert.equal(activeShifts(db).length, 1);
    const shift = activeShifts(db)[0]!;
    assert.equal(shift.cashier_id, 2);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Audit SHIFT_OPENED tercatat; kegagalan audit membatalkan pembukaan", () => {
  const { database, db, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    service.openShift(cashier, { openingCashRp: 5000 });
    const audit = auditRows(db);
    assert.equal(audit.length, 1);
    assert.equal(audit[0]?.action, "SHIFT_OPENED");
    assert.equal(audit[0]?.entity_type, "shifts");
    assert.equal(audit[0]?.actor_id, 2);

    // Kosongkan shift agar kegagalan audit diuji pada pembukaan baru.
    db.prepare("DELETE FROM shifts").run();
    db.exec(`
      CREATE TRIGGER test_fail_audit_insert
      BEFORE INSERT ON audit_log
      BEGIN
        SELECT RAISE(ABORT, 'audit write failed');
      END;
    `);
    try {
      assert.throws(
        () => service.openShift(cashier, {}),
        /audit write failed/,
      );
      assert.equal(activeShifts(db).length, 0, "pembukaan gagal tidak menambah shift");
      assert.equal(auditRows(db).length, 1);
    } finally {
      db.exec("DROP TRIGGER IF EXISTS test_fail_audit_insert;");
    }
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Constraint DB menolak shift aktif kedua dan whitelist audit menolak event asing", () => {
  const { database, db, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    service.openShift(cashier, {});
    assert.throws(
      () =>
        db.prepare(
          `INSERT INTO shifts (cashier_id, opened_at_ms, opening_cash_rp, closed_at_ms)
           VALUES (3, ?, 0, NULL)`,
        ).run(FIXED_NOW),
      /UNIQUE constraint failed/,
    );
    assert.throws(
      () =>
        writeShiftAudit(db, {
          actorId: 1,
          action: "SHIFT_DELETED" as never,
          entityType: "shifts",
          entityId: 1,
          details: {},
          nowMs: FIXED_NOW,
        }),
      /Event audit shift tidak terdaftar/,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-035 (V2-TASK-127/129/131/133): kas masuk/keluar, pemisahan nonkas, approval tidak mencatat uang, pembayaran supplier idempoten & bukan penjualan negatif", () => {
  const { database, db, admin, cashier, other } = setup();
  try {
    db.prepare(
      `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
       VALUES (4, 'kru.stok', 'scrypt$fixture-not-a-real-hash', 'STOCK_CREW', 1, ?)`,
    ).run(FIXED_NOW);
    const stockCrew = { userId: 4, username: "kru.stok", role: "STOCK_CREW" } as unknown as SessionUser;
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const shift = service.openShift(cashier, { openingCashRp: 100000 });

    // Seed supplier + penerimaan sah + penjualan CASH & QRIS_MANUAL
    db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Alpha')").run();
    db.prepare(
      `INSERT INTO goods_receipts (id, receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
       VALUES (10, 'rcpt-alpha-1', zeroblob(32), 1, 1, ?, 'SJ-001')`,
    ).run(FIXED_NOW);
    db.prepare(
      `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
       VALUES ('att-cash', ?, 2, zeroblob(32), ?), ('att-qris', ?, 2, zeroblob(32), ?)`,
    ).run(shift.id, FIXED_NOW, shift.id, FIXED_NOW);
    db.prepare(
      `INSERT INTO sales (id, sale_no, attempt_key, committed_at_ms, total_rp)
       VALUES (1, 'SALE-1', 'att-cash', ?, 50000), (2, 'SALE-2', 'att-qris', ?, 30000)`,
    ).run(FIXED_NOW, FIXED_NOW);
    db.prepare(
      `INSERT INTO payments (sale_id, method_code, amount_rp, verified_by, verified_at_ms)
       VALUES (1, 'CASH', 50000, NULL, NULL), (2, 'QRIS_MANUAL', 30000, 2, ?)`,
    ).run(FIXED_NOW);

    // V2-TASK-127: kas masuk & kas keluar operasional
    const cashIn = service.recordCashMovement(cashier, {
      attemptKey: "cm-in-1",
      shiftId: shift.id,
      direction: "CASH_IN",
      category: "OPERATIONAL",
      amountRp: 20000,
      reason: "Tambahan uang kembalian",
      referenceCode: "REF-IN-01",
    });
    assert.equal(cashIn.duplicate, false);
    const cashOut = service.recordCashMovement(cashier, {
      attemptKey: "cm-out-1",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "OPERATIONAL",
      amountRp: 10000,
      reason: "Pembelian plastik kresek",
      referenceCode: "REF-OUT-01",
    });
    assert.equal(cashOut.duplicate, false);

    // Role tanpa izin ditolak tanpa mutasi
    assert.throws(
      () =>
        service.recordCashMovement(admin, {
          attemptKey: "cm-admin-denied",
          shiftId: shift.id,
          direction: "CASH_IN",
          category: "OPERATIONAL",
          amountRp: 5000,
          reason: "Admin tidak boleh mutasi laci",
          referenceCode: "REF-DENY",
        }),
      ForbiddenError,
    );
    assert.throws(
      () =>
        service.recordCashMovement(stockCrew, {
          attemptKey: "cm-crew-denied",
          shiftId: shift.id,
          direction: "CASH_IN",
          category: "OPERATIONAL",
          amountRp: 5000,
          reason: "Kru stok tidak boleh mutasi laci",
          referenceCode: "REF-DENY-2",
        }),
      ForbiddenError,
    );
    assert.throws(
      () =>
        service.recordCashMovement(other, {
          attemptKey: "cm-other-denied",
          shiftId: shift.id,
          direction: "CASH_IN",
          category: "OPERATIONAL",
          amountRp: 5000,
          reason: "Kasir lain tidak boleh mutasi laci",
          referenceCode: "REF-DENY-3",
        }),
      ForbiddenError,
    );

    // V2-TASK-131: approval diajukan oleh kasir, disetujui oleh ADMIN berbeda; approval tidak mencatat uang
    const req = service.requestCashExpenseApproval(cashier, {
      requestKey: "apr-sup-1",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 40000,
      reason: "Bayar kiriman SJ-001",
      referenceCode: "SJ-001",
      supplierId: 1,
      receiptId: 10,
    });
    assert.equal(req.status, "PENDING");
    // Kasir tidak boleh menyetujui sendiri
    assert.throws(
      () => service.approveCashExpense(cashier, req.id, { decision: "APPROVED" }),
      ForbiddenError,
    );
    const approved = service.approveCashExpense(admin, req.id, {
      decision: "APPROVED",
      note: "Disetujui sesuai SJ-001",
    });
    assert.equal(approved.status, "APPROVED");
    assert.equal(approved.decidedBy, admin.userId);
    // Approval belum mencatat mutasi uang apa pun
    assert.equal(service.getCashLedgerSummary(cashier, shift.id).supplierPaymentOutRp, 0);

    // V2-TASK-129 & V2-TASK-133: eksekusi pembayaran supplier tercatat tepat sekali & bukan penjualan negatif
    const salesCountBefore = Number(
      (db.prepare("SELECT COUNT(*) AS n FROM sales").get() as { n: number }).n,
    );
    const pay1 = service.recordCashMovement(cashier, {
      attemptKey: "cm-sup-1",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 40000,
      reason: "Bayar kiriman SJ-001",
      referenceCode: "SJ-001",
      approvalId: approved.id,
      supplierId: 1,
      receiptId: 10,
    });
    const payRetry = service.recordCashMovement(cashier, {
      attemptKey: "cm-sup-1",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 40000,
      reason: "Bayar kiriman SJ-001",
      referenceCode: "SJ-001",
      approvalId: approved.id,
      supplierId: 1,
      receiptId: 10,
    });
    assert.equal(pay1.duplicate, false);
    assert.equal(payRetry.duplicate, true);
    assert.equal(payRetry.id, pay1.id);
    assert.equal(pay1.approvedBy, admin.userId);

    // Tidak tampil sebagai penjualan negatif
    const salesCountAfter = Number(
      (db.prepare("SELECT COUNT(*) AS n FROM sales").get() as { n: number }).n,
    );
    assert.equal(salesCountAfter, salesCountBefore);

    // Pemisahan kas fisik vs QRIS_MANUAL vs pengeluaran berreferensi
    const summary = service.getCashLedgerSummary(cashier, shift.id);
    assert.equal(summary.openingCashRp, 100000);
    assert.equal(summary.cashSalesRp, 50000);
    assert.equal(summary.qrisManualRp, 30000);
    assert.equal(summary.cashInRp, 20000);
    assert.equal(summary.cashOutOperationalRp, 10000);
    assert.equal(summary.supplierPaymentOutRp, 40000);
    // 100000 + 50000 + 20000 - 10000 - 40000 = 120000 (QRIS 30000 tidak masuk kas fisik)
    assert.equal(summary.netExpectedCashRp, 120000);
    assert.equal(summary.movements.length, 3);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-035 NEG-01: kas keluar supplier tanpa referensi, tanpa approval, atau melebihi otorisasi ditolak tanpa mutasi", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const shift = service.openShift(cashier, { openingCashRp: 50000 });
    db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Beta'), (2, 'Supplier Lain')").run();
    db.prepare(
      `INSERT INTO goods_receipts (id, receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
       VALUES (20, 'rcpt-beta-1', zeroblob(32), 1, 1, ?, 'SJ-020')`,
    ).run(FIXED_NOW);

    // Tanpa referensi penerimaan/faktur ditolak
    assert.throws(
      () =>
        service.requestCashExpenseApproval(cashier, {
          requestKey: "neg1-noref",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "SUPPLIER_PAYMENT",
          amountRp: 15000,
          reason: "Tanpa referensi",
          referenceCode: "REF-X",
          supplierId: 1,
        }),
      ReceivingValidationError,
    );

    // Supplier tidak cocok dengan penerimaan ditolak
    assert.throws(
      () =>
        service.requestCashExpenseApproval(cashier, {
          requestKey: "neg1-mismatch",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "SUPPLIER_PAYMENT",
          amountRp: 15000,
          reason: "Supplier salah",
          referenceCode: "REF-Y",
          supplierId: 2,
          receiptId: 20,
        }),
      ReceivingValidationError,
    );

    // Tanpa approvalId ditolak
    assert.throws(
      () =>
        service.recordCashMovement(cashier, {
          attemptKey: "neg1-noapr",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "SUPPLIER_PAYMENT",
          amountRp: 15000,
          reason: "Tanpa approval",
          referenceCode: "SJ-020",
          supplierId: 1,
          receiptId: 20,
        }),
      ForbiddenError,
    );

    // Pengajuan disetujui Rp15.000, tetapi dicoba dicairkan Rp20.000 -> ditolak
    const req = service.requestCashExpenseApproval(cashier, {
      requestKey: "neg1-ok-req",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 15000,
      reason: "Bayar SJ-020",
      referenceCode: "SJ-020",
      supplierId: 1,
      receiptId: 20,
    });
    const approved = service.approveCashExpense(admin, req.id, { decision: "APPROVED" });
    assert.throws(
      () =>
        service.recordCashMovement(cashier, {
          attemptKey: "neg1-over-auth",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "SUPPLIER_PAYMENT",
          amountRp: 20000,
          reason: "Melebihi otorisasi",
          referenceCode: "SJ-020",
          approvalId: approved.id,
          supplierId: 1,
          receiptId: 20,
        }),
      ForbiddenError,
    );
    assert.equal(service.getCashLedgerSummary(cashier, shift.id).movements.length, 0);

    // Gate operasional BIZ-09 fail-closed
    const prevProfile = process.env.POS_DB_PROFILE;
    const prevApproved = process.env.POS_BIZ_09_APPROVED;
    try {
      process.env.POS_DB_PROFILE = "operational";
      delete process.env.POS_BIZ_09_APPROVED;
      assert.throws(
        () =>
          service.recordCashMovement(cashier, {
            attemptKey: "neg1-gate-blocked",
            shiftId: shift.id,
            direction: "CASH_OUT",
            category: "SUPPLIER_PAYMENT",
            amountRp: 15000,
            reason: "Blocked di operasional",
            referenceCode: "SJ-020",
            approvalId: approved.id,
            supplierId: 1,
            receiptId: 20,
          }),
        ForbiddenError,
      );
    } finally {
      if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
      else process.env.POS_DB_PROFILE = prevProfile;
      if (prevApproved === undefined) delete process.env.POS_BIZ_09_APPROVED;
      else process.env.POS_BIZ_09_APPROVED = prevApproved;
    }

    assert.equal(service.getCashLedgerSummary(cashier, shift.id).movements.length, 0);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-035 NEG-02: mutasi kas di luar shift aktif ditolak, histori kas & alokasi immutable", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const shift = service.openShift(cashier, { openingCashRp: 50000 });
    db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Gamma')").run();
    db.prepare(
      `INSERT INTO goods_receipts (id, receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
       VALUES (30, 'rcpt-gamma-1', zeroblob(32), 1, 1, ?, 'SJ-030')`,
    ).run(FIXED_NOW);

    const req = service.requestCashExpenseApproval(cashier, {
      requestKey: "neg2-apr-1",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 10000,
      reason: "Bayar SJ-030",
      referenceCode: "SJ-030",
      supplierId: 1,
      receiptId: 30,
    });
    const approved = service.approveCashExpense(admin, req.id, { decision: "APPROVED" });
    const mv = service.recordCashMovement(cashier, {
      attemptKey: "neg2-mv-1",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 10000,
      reason: "Bayar SJ-030",
      referenceCode: "SJ-030",
      approvalId: approved.id,
      supplierId: 1,
      receiptId: 30,
    });

    // Trigger immutability menolak UPDATE/DELETE langsung
    assert.throws(
      () => db.prepare("UPDATE cash_movements SET amount_rp = 1 WHERE id = ?").run(mv.id),
      /immutable/,
    );
    assert.throws(
      () => db.prepare("DELETE FROM cash_movements WHERE id = ?").run(mv.id),
      /immutable/,
    );
    assert.throws(
      () =>
        db
          .prepare("UPDATE supplier_payment_allocations SET amount_rp = 1 WHERE cash_movement_id = ?")
          .run(mv.id),
      /immutable/,
    );
    assert.throws(
      () =>
        db
          .prepare("DELETE FROM supplier_payment_allocations WHERE cash_movement_id = ?")
          .run(mv.id),
      /immutable/,
    );

    // Tutup shift -> deklarasikan sisa Rp40.000 (modal Rp50.000 - pembayaran supplier Rp10.000)
    const ledgerBeforeClose = service.getCashLedgerSummary(cashier, shift.id);
    assert.equal(ledgerBeforeClose.netExpectedCashRp, 40000);
    const closing = service.closeShift(cashier, shift.id, {
      closeKey: "close-neg2",
      declaredCashRp: 40000,
    });
    assert.equal(closing.expectedCashRp, ledgerBeforeClose.netExpectedCashRp);
    assert.equal(closing.expectedCashRp, 40000);
    assert.equal(closing.varianceRp, 0);
    assert.throws(
      () =>
        service.recordCashMovement(cashier, {
          attemptKey: "neg2-after-close",
          shiftId: shift.id,
          direction: "CASH_IN",
          category: "OPERATIONAL",
          amountRp: 5000,
          reason: "Di luar shift aktif",
          referenceCode: "REF-CLOSED",
        }),
      ShiftClosedError,
    );
    assert.throws(
      () =>
        service.requestCashExpenseApproval(cashier, {
          requestKey: "neg2-apr-after-close",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "OPERATIONAL",
          amountRp: 5000,
          reason: "Di luar shift aktif",
          referenceCode: "REF-CLOSED",
        }),
      ShiftClosedError,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-035 CodeRabbit: faktur draft tanpa receipt_id ditolak dan pembayaran receipt-only dihitung ke saldo faktur", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const service = createShiftService(db, { now: () => FIXED_NOW });
    const shift = service.openShift(cashier, { openingCashRp: 100000 });
    db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Delta')").run();
    db.prepare(
      `INSERT INTO goods_receipts (id, receipt_key, request_hash, supplier_id, received_by, committed_at_ms, supplier_ref)
       VALUES (40, 'rcpt-delta-1', zeroblob(32), 1, 1, ?, 'SJ-040')`,
    ).run(FIXED_NOW);
    db.exec(`
      CREATE TABLE IF NOT EXISTS receiving_invoices (
        id INTEGER PRIMARY KEY,
        receipt_id INTEGER REFERENCES goods_receipts(id),
        draft_id INTEGER,
        supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
        doc_type TEXT NOT NULL CHECK (doc_type IN ('PURCHASE_INVOICE', 'TAX_INVOICE')),
        invoice_number TEXT NOT NULL,
        invoice_date_ms INTEGER NOT NULL,
        amount_rp INTEGER NOT NULL,
        tax_amount_rp INTEGER,
        npwp_ref TEXT
      ) STRICT;
    `);
    db.prepare(
      `INSERT INTO receiving_invoices (id, receipt_id, draft_id, supplier_id, doc_type, invoice_number, invoice_date_ms, amount_rp)
       VALUES
         (101, NULL, 999, 1, 'PURCHASE_INVOICE', 'INV-DRAFT', ?, 50000),
         (102, 40, NULL, 1, 'PURCHASE_INVOICE', 'INV-COMMITTED', ?, 50000)`,
    ).run(FIXED_NOW, FIXED_NOW);

    // Faktur draft (receipt_id NULL) wajib ditolak
    assert.throws(
      () =>
        service.requestCashExpenseApproval(cashier, {
          requestKey: "cr-draft-inv",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "SUPPLIER_PAYMENT",
          amountRp: 20000,
          reason: "Bayar faktur draft",
          referenceCode: "INV-DRAFT",
          supplierId: 1,
          invoiceId: 101,
        }),
      ReceivingValidationError,
    );

    // Pembayaran receipt-only pertama sebesar Rp30.000 pada receiptId 40
    const r1Req = service.requestCashExpenseApproval(cashier, {
      requestKey: "cr-rcpt-only",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 30000,
      reason: "DP via receipt",
      referenceCode: "SJ-040",
      supplierId: 1,
      receiptId: 40,
    });
    const r1Apr = service.approveCashExpense(admin, r1Req.id, { decision: "APPROVED" });
    service.recordCashMovement(cashier, {
      attemptKey: "cr-mv-rcpt",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 30000,
      reason: "DP via receipt",
      referenceCode: "SJ-040",
      approvalId: r1Apr.id,
      supplierId: 1,
      receiptId: 40,
    });

    // Coba bayar faktur INV-COMMITTED (nilai Rp50.000, receiptId 40) sebesar Rp25.000 -> total Rp55.000 > Rp50.000 ditolak
    const r2Req = service.requestCashExpenseApproval(cashier, {
      requestKey: "cr-inv-over",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 25000,
      reason: "Bayar faktur berlebih",
      referenceCode: "INV-COMMITTED",
      supplierId: 1,
      invoiceId: 102,
    });
    const r2Apr = service.approveCashExpense(admin, r2Req.id, { decision: "APPROVED" });
    assert.throws(
      () =>
        service.recordCashMovement(cashier, {
          attemptKey: "cr-mv-inv-over",
          shiftId: shift.id,
          direction: "CASH_OUT",
          category: "SUPPLIER_PAYMENT",
          amountRp: 25000,
          reason: "Bayar faktur berlebih",
          referenceCode: "INV-COMMITTED",
          approvalId: r2Apr.id,
          supplierId: 1,
          invoiceId: 102,
        }),
      ValidationError,
    );

    // Pembayaran parsial sah Rp20.000 (total Rp30.000 + Rp20.000 = Rp50.000) berhasil & retry idempoten
    const r3Req = service.requestCashExpenseApproval(cashier, {
      requestKey: "cr-inv-ok",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 20000,
      reason: "Pelunasan sisa faktur",
      referenceCode: "INV-COMMITTED",
      supplierId: 1,
      invoiceId: 102,
    });
    const r3Apr = service.approveCashExpense(admin, r3Req.id, { decision: "APPROVED" });
    const mvOk = service.recordCashMovement(cashier, {
      attemptKey: "cr-mv-inv-ok",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 20000,
      reason: "Pelunasan sisa faktur",
      referenceCode: "INV-COMMITTED",
      approvalId: r3Apr.id,
      supplierId: 1,
      invoiceId: 102,
    });
    const mvRetry = service.recordCashMovement(cashier, {
      attemptKey: "cr-mv-inv-ok",
      shiftId: shift.id,
      direction: "CASH_OUT",
      category: "SUPPLIER_PAYMENT",
      amountRp: 20000,
      reason: "Pelunasan sisa faktur",
      referenceCode: "INV-COMMITTED",
      approvalId: r3Apr.id,
      supplierId: 1,
      invoiceId: 102,
    });
    assert.equal(mvOk.duplicate, false);
    assert.equal(mvRetry.duplicate, true);
    assert.equal(mvRetry.id, mvOk.id);
    assert.equal(service.getCashLedgerSummary(cashier, shift.id).supplierPaymentOutRp, 50000);
  } finally {
    db.close();
    database.cleanup();
  }
});
