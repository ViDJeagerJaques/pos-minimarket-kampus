import assert from "node:assert/strict";
import { test } from "node:test";
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { createTempDatabase, FIXED_NOW, insertBaseFixture, migrateFresh } from "../../db/test/helpers.ts";
import { loadMigrations, runMigrations } from "../../db/src/migrate.ts";
import { inspectBackup } from "../../db/src/backup.ts";
import { AuthRequiredError, ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { createAdjustmentService, createInventoryCandidateService, type AdjustStockInput } from "./adjustments.ts";
import { InventoryError } from "./errors.ts";
import { getLatestMovementId, getStockBalance, reconcileProduct } from "./ledger.ts";

const admin: SessionUser = { userId: 1, username: "admin.fixture", role: "ADMIN" };
const input = { adjustmentKey: "adj-demo-1", productId: 1, expectedOnHand: 5, targetOnHand: 3, reason: "DEMO hitung fisik" };
function setup() {
  const database = createTempDatabase("pos-adjustment-");
  migrateFresh(database);
  const db = database.open();
  insertBaseFixture(db);
  db.prepare(`INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
    VALUES (1, 'OPENING', 5, 'DEMO-ADJUSTMENT', 1, ?)`).run(FIXED_NOW);
  return { database, db, service: createAdjustmentService(db, { now: () => FIXED_NOW + 1 }) };
}

test("AC-07.03: 5 -> 3 menghasilkan delta -2, audit ADMIN, saldo view dan ledger konsisten", () => {
  const { database, db, service } = setup();
  try {
    const result = service.adjustStock(admin, input);
    assert.equal(result.delta, -2);
    assert.equal(result.previousOnHand, 5);
    assert.equal(result.onHand, 3);
    assert.equal(result.actorId, 1);
    assert.equal(result.committedAtMs, FIXED_NOW + 1);
    assert.equal(getStockBalance(db, 1)?.onHand, 3);
    const movement = db.prepare("SELECT * FROM inventory_movements WHERE id = ?").get(result.movementId)!;
    assert.equal(movement.kind, "ADJUSTMENT");
    assert.equal(movement.adjustment_reason, input.reason);
    assert.equal(movement.actor_id, 1);
    const audit = db.prepare("SELECT * FROM audit_log WHERE action = 'INVENTORY_ADJUSTED'").get()!;
    assert.equal(audit.actor_id, 1);
    assert.equal(audit.created_at_ms, result.committedAtMs);
    assert.deepEqual(JSON.parse(String(audit.details)), {
      schemaVersion: 1, movementId: result.movementId, delta: -2, reason: input.reason,
      previousOnHand: 5, onHand: 3,
    });
    assert.equal(db.prepare("SELECT on_hand FROM stock_balances WHERE product_id = 1").get()!.on_hand, 3);
    assert.equal(reconcileProduct(db, 1).matched, true);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    assert.equal(db.prepare("PRAGMA integrity_check").get()!.integrity_check, "ok");
  } finally { db.close(); database.cleanup(); }
});

test("retry setelah restart mengembalikan snapshot asli meskipun saldo kemudian berubah", () => {
  const { database, db, service } = setup();
  let reopened: ReturnType<typeof database.open> | undefined;
  try {
    const first = service.adjustStock(admin, input);
    service.adjustStock(admin, { ...input, adjustmentKey: "adj-demo-2", expectedOnHand: 3, targetOnHand: 7 });
    db.close();
    reopened = database.open();
    const retry = createAdjustmentService(reopened).adjustStock(admin, input);
    assert.deepEqual(retry, { ...first, duplicate: true });
    assert.equal(getStockBalance(reopened, 1)?.onHand, 7);
    assert.equal(reopened.prepare("SELECT count(*) AS n FROM audit_log").get()!.n, 2);
  } finally { if (db.isOpen) db.close(); reopened?.close(); database.cleanup(); }
});

test("key sama dengan target, alasan, produk, saldo awal atau actor berbeda ditolak tanpa mutasi", () => {
  const { database, db, service } = setup();
  try {
    service.adjustStock(admin, input);
    for (const patch of [{ targetOnHand: 2 }, { reason: "DEMO lain" }, { productId: 9 }, { expectedOnHand: 6 }]) {
      assert.throws(() => service.adjustStock(admin, { ...input, ...patch }),
        (e) => e instanceof InventoryError && e.code === "IDEMPOTENCY_CONFLICT");
    }
    db.prepare("UPDATE users SET role = 'ADMIN' WHERE id = 3").run();
    assert.throws(() => service.adjustStock({ ...admin, userId: 3 }, input),
      (e) => e instanceof InventoryError && e.code === "IDEMPOTENCY_CONFLICT");
    assert.equal(db.prepare("SELECT count(*) AS n FROM inventory_adjustments").get()!.n, 1);
    assert.equal(db.prepare("SELECT count(*) AS n FROM audit_log").get()!.n, 1);
    assert.equal(getStockBalance(db, 1)?.onHand, 3);
  } finally { db.close(); database.cleanup(); }
});

for (const patch of [
  { targetOnHand: -1 }, { targetOnHand: 1.5 }, { targetOnHand: "3" },
  { targetOnHand: Number.MAX_SAFE_INTEGER + 1 }, { targetOnHand: 5 },
  { expectedOnHand: -1 }, { reason: " " }, { reason: "x\ny" },
  { reason: "x".repeat(201) }, { adjustmentKey: "" }, { productId: 0 },
] satisfies AdjustStockInput[]) {
  test(`input invalid tanpa mutasi: ${JSON.stringify(patch)}`, () => {
    const { database, db, service } = setup();
    try {
      assert.throws(() => service.adjustStock(admin, { ...input, ...patch }),
        (e) => e instanceof InventoryError && e.httpStatus === 422);
      assert.equal(getStockBalance(db, 1)?.onHand, 5);
      assert.equal(db.prepare("SELECT count(*) AS n FROM audit_log").get()!.n, 0);
      assert.equal(db.prepare("SELECT count(*) AS n FROM inventory_adjustments").get()!.n, 0);
    } finally { db.close(); database.cleanup(); }
  });
}

test("CASHIER, actor demoted/nonaktif, produk hilang dan saldo stale ditolak", () => {
  const { database, db, service } = setup();
  try {
    assert.throws(() => service.adjustStock({ ...admin, userId: 2, role: "CASHIER" }, input), ForbiddenError);
    assert.throws(() => service.adjustStock({ ...admin, userId: 2 }, input), ForbiddenError);
    db.prepare("UPDATE users SET active = 0 WHERE id = 1").run();
    assert.throws(() => service.adjustStock(admin, input), AuthRequiredError);
    db.prepare("UPDATE users SET active = 1 WHERE id = 1").run();
    assert.throws(() => service.adjustStock(admin, { ...input, productId: 99 }),
      (e) => e instanceof InventoryError && e.httpStatus === 404);
    assert.throws(() => service.adjustStock(admin, { ...input, expectedOnHand: 4 }),
      (e) => e instanceof InventoryError && e.httpStatus === 409);
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(db.prepare("SELECT count(*) AS n FROM audit_log").get()!.n, 0);
  } finally { db.close(); database.cleanup(); }
});

for (const table of ["inventory_adjustments", "audit_log"]) {
  test(`kegagalan insert ${table} rollback mutasi, key, audit; key dapat dicoba ulang`, () => {
    const { database, db, service } = setup();
    try {
      db.exec(`CREATE TRIGGER fail_adjustment BEFORE INSERT ON ${table}
        BEGIN SELECT RAISE(ABORT, 'DEMO injected failure'); END;`);
      assert.throws(() => service.adjustStock(admin, input), /DEMO injected failure/);
      assert.equal(getStockBalance(db, 1)?.onHand, 5);
      assert.equal(db.prepare("SELECT count(*) AS n FROM inventory_adjustments").get()!.n, 0);
      assert.equal(db.prepare("SELECT count(*) AS n FROM audit_log").get()!.n, 0);
      db.exec("DROP TRIGGER fail_adjustment");
      assert.equal(service.adjustStock(admin, input).delta, -2);
    } finally { db.close(); database.cleanup(); }
  });
}

test("migrasi v2 berisi data -> v3 aditif, backup valid, riwayat lama utuh", () => {
  const database = createTempDatabase("pos-adjustment-upgrade-");
  try {
    const dir = path.join(database.dir, "v2");
    mkdirSync(dir);
    for (const m of loadMigrations().filter((m) => m.version <= 2)) {
      copyFileSync(m.filePath, path.join(dir, m.fileName));
    }
    runMigrations({ dbPath: database.dbPath, migrationsDir: dir, backup: "off" });
    const old = database.open();
    try {
      insertBaseFixture(old);
      old.exec(`INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
        VALUES (1, 'OPENING', 5, 'DEMO-OLD', 1, 1)`);
    } finally { old.close(); }
    const upgraded = runMigrations({ dbPath: database.dbPath });
    assert.deepEqual(upgraded.appliedVersions, [3, 4, 5, 6, 7]);
    assert.ok(upgraded.backupPath);
    assert.equal(inspectBackup(upgraded.backupPath).userVersion, 2);
    assert.equal(upgraded.integrity.foreignKeyViolations, 0);
    const db = database.open();
    try {
      assert.equal(getStockBalance(db, 1)?.onHand, 5);
      assert.equal(createAdjustmentService(db).adjustStock(admin, input).onHand, 3);
      assert.equal(db.prepare("SELECT delta FROM inventory_movements WHERE kind = 'OPENING'").get()!.delta, 5);
    } finally { db.close(); }
  } finally { database.cleanup(); }
});


test("saldo nol dan penambahan pada produk nonaktif tetap melalui ledger bertanda", () => {
  const { database, db, service } = setup();
  try {
    db.prepare("UPDATE products SET active = 0 WHERE id = 1").run();
    const zero = service.adjustStock(admin, { ...input, targetOnHand: 0 });
    assert.equal(zero.delta, -5);
    const positive = service.adjustStock(admin, {
      ...input, adjustmentKey: "adj-positive", expectedOnHand: 0, targetOnHand: 2,
    });
    assert.equal(positive.delta, 2);
    assert.equal(getStockBalance(db, 1)?.onHand, 2);
    assert.equal(reconcileProduct(db, 1).matched, true);
    assert.throws(() => service.adjustStock(admin, { ...input, adjustmentKey: "adj-stale" }),
      (e) => e instanceof InventoryError && e.httpStatus === 409);
    assert.equal(db.prepare("SELECT count(*) AS n FROM inventory_adjustments").get()!.n, 2);
  } finally { db.close(); database.cleanup(); }
});

// ============================================================================
// V2-WP-025 Kandidat Tests: Batch, Expiry, Stock Opname, NEG-01, NEG-02
// ============================================================================

const cashierUser: SessionUser = { userId: 2, username: "cashier.fixture", role: "CASHIER" };
const stockCrewUser = { userId: 4, username: "crew.fixture", role: "STOCK_CREW" } as unknown as SessionUser;

function setupCandidate() {
  const database = createTempDatabase("pos-wp025-");
  migrateFresh(database);
  const db = database.open();
  insertBaseFixture(db);
  // Tambahkan akun STOCK_CREW sintetis (id 4; didukung migrasi 0005).
  db.prepare(
    `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
     VALUES (4, 'crew.fixture', 'scrypt$demo$hash', 'STOCK_CREW', 1, ?)`,
  ).run(FIXED_NOW);
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (1, 'OPENING', 5, 'DEMO-WP025', 1, ?)`,
  ).run(FIXED_NOW);
  const service = createInventoryCandidateService(db, { now: () => FIXED_NOW + 10 });
  return { database, db, service };
}

function recordMidCountSale(db: ReturnType<ReturnType<typeof createTempDatabase>["open"]>, qty: number) {
  db.prepare(
    `INSERT OR IGNORE INTO shifts (id, cashier_id, opened_at_ms, opening_cash_rp)
     VALUES (10, 2, ?, 50000)`,
  ).run(FIXED_NOW + 1);
  db.prepare(
    `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
     VALUES ('attempt-wp025-neg01', 10, 2, zeroblob(32), ?)`,
  ).run(FIXED_NOW + 3);
  db.prepare(
    `INSERT INTO sales (id, sale_no, attempt_key, committed_at_ms, total_rp)
     VALUES (100, 'DEMO-SALE-WP025', 'attempt-wp025-neg01', ?, ?)`,
  ).run(FIXED_NOW + 3, qty * 3500);
  db.prepare(
    `INSERT INTO sale_items (id, sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
     VALUES (100, 100, 1, 'SKU-DEMO-1', 'Barang DEMO', ?, 3500, ?)`,
  ).run(qty, qty * 3500);
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
     VALUES (1, 'SALE', ?, 100, 2, ?)`,
  ).run(-qty, FIXED_NOW + 3);
}

test("V2-WP-025/TASK-062: batch & barang tanpa batch, idempotensi, role, dan tanpa ubah ledger", () => {
  const { database, db, service } = setupCandidate();
  try {
    const withBatch = service.recordBatch(admin, {
      batchKey: "batch-k-1",
      productId: 1,
      hasBatch: true,
      lotCode: "LOT-2026-A",
      expiryDate: "2026-12-30",
      quantity: 5,
      note: "Batch kandidat sintetis",
    });
    assert.equal(withBatch.duplicate, false);
    assert.equal(withBatch.hasBatch, true);
    assert.equal(withBatch.lotCode, "LOT-2026-A");
    assert.equal(withBatch.expiryDate, "2026-12-30");
    assert.equal(withBatch.allocationPolicy, "UNDECIDED_PENDING_BIZ11");

    // Replay identik tidak menggandakan baris maupun menyentuh ledger.
    const replay = service.recordBatch(admin, {
      batchKey: "batch-k-1",
      productId: 1,
      hasBatch: true,
      lotCode: "LOT-2026-A",
      expiryDate: "2026-12-30",
      quantity: 5,
      note: "Batch kandidat sintetis",
    });
    assert.equal(replay.duplicate, true);
    assert.equal(replay.id, withBatch.id);

    // Key sama dengan payload berbeda wajib ditolak 409.
    assert.throws(
      () =>
        service.recordBatch(admin, {
          batchKey: "batch-k-1",
          productId: 1,
          hasBatch: true,
          lotCode: "LOT-BEDA",
          expiryDate: "2026-12-30",
          quantity: 5,
        }),
      (e) => e instanceof InventoryError && e.code === "IDEMPOTENCY_CONFLICT" && e.httpStatus === 409,
    );

    // Barang tanpa batch ditangani dengan lotCode null.
    const noBatch = service.recordBatch(admin, {
      batchKey: "batch-k-none",
      productId: 1,
      hasBatch: false,
      expiryDate: null,
      quantity: 2,
    });
    assert.equal(noBatch.hasBatch, false);
    assert.equal(noBatch.lotCode, null);

    // Tolak lotCode pada barang tanpa batch & tanggal tidak valid.
    assert.throws(
      () => service.recordBatch(admin, { batchKey: "batch-bad-1", productId: 1, hasBatch: false, lotCode: "X", quantity: 1 }),
      (e) => e instanceof InventoryError && e.code === "VALIDATION_ERROR",
    );
    assert.throws(
      () => service.recordBatch(admin, { batchKey: "batch-bad-2", productId: 1, hasBatch: true, lotCode: "L", expiryDate: "2026-02-30", quantity: 1 }),
      (e) => e instanceof InventoryError && e.code === "VALIDATION_ERROR",
    );

    // Guard role: CASHIER ditolak tulis & baca; STOCK_CREW hanya boleh baca.
    assert.throws(
      () => service.recordBatch(cashierUser, { batchKey: "batch-c", productId: 1, hasBatch: false, quantity: 1 }),
      (e) => e instanceof ForbiddenError,
    );
    assert.throws(() => service.listBatches(cashierUser), (e) => e instanceof ForbiddenError);
    assert.throws(
      () => service.recordBatch(stockCrewUser, { batchKey: "batch-s", productId: 1, hasBatch: false, quantity: 1 }),
      (e) => e instanceof ForbiddenError,
    );
    assert.equal(service.listBatches(stockCrewUser, { productId: 1 }).length, 2);

    // Saldo ledger tetap 5 (tidak diubah pencatatan metadata batch).
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM inventory_movements").get()!.n, 1);
  } finally { db.close(); database.cleanup(); }
});

test("V2-WP-025/TASK-082: query pemantauan kedaluwarsa read-only tanpa menghapus stok", () => {
  const { database, db, service } = setupCandidate();
  try {
    service.recordBatch(admin, { batchKey: "b-exp", productId: 1, hasBatch: true, lotCode: "EXP-1", expiryDate: "2026-12-10", quantity: 2 });
    service.recordBatch(admin, { batchKey: "b-soon", productId: 1, hasBatch: true, lotCode: "SOON-1", expiryDate: "2026-12-28", quantity: 3 });
    service.recordBatch(admin, { batchKey: "b-ok", productId: 1, hasBatch: true, lotCode: "OK-1", expiryDate: "2027-06-01", quantity: 4 });
    service.recordBatch(admin, { batchKey: "b-noexp", productId: 1, hasBatch: false, expiryDate: null, quantity: 1 });

    const withExpired = service.listExpiringBatches(stockCrewUser, { asOfDate: "2026-12-21", withinDays: 14, includeExpired: true });
    assert.equal(withExpired.length, 2);
    assert.equal(withExpired[0]!.lotCode, "EXP-1");
    assert.equal(withExpired[0]!.status, "EXPIRED");
    assert.equal(withExpired[0]!.daysUntilExpiry, -11);
    assert.equal(withExpired[1]!.lotCode, "SOON-1");
    assert.equal(withExpired[1]!.status, "EXPIRING_SOON");
    assert.equal(withExpired[1]!.daysUntilExpiry, 7);

    const withoutExpired = service.listExpiringBatches(admin, { asOfDate: "2026-12-21", withinDays: 14, includeExpired: false });
    assert.equal(withoutExpired.length, 1);
    assert.equal(withoutExpired[0]!.lotCode, "SOON-1");

    assert.throws(() => service.listExpiringBatches(cashierUser, { asOfDate: "2026-12-21" }), (e) => e instanceof ForbiddenError);
    // Tidak ada mutasi/penghapusan stok otomatis.
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM product_batches").get()!.n, 4);
  } finally { db.close(); database.cleanup(); }
});

test("V2-WP-025/TASK-076: lifecycle opname, batal draft tidak ubah ledger, apply idempoten & audit lengkap (NEG-02)", () => {
  const { database, db, service } = setupCandidate();
  try {
    // 1. Sesi dibatalkan tidak mengubah ledger.
    const draftCancel = service.openOpnameSession(admin, { sessionKey: "opn-cancel-1", productIds: [1], note: "Uji batal" });
    assert.equal(draftCancel.status, "DRAFT");
    assert.equal(draftCancel.items[0]!.snapshotOnHand, 5);
    assert.equal(draftCancel.items[0]!.snapshotWatermarkId, getLatestMovementId(db, 1));
    const afterCount = service.recordOpnameCount(admin, { sessionId: draftCancel.id, productId: 1, countedOnHand: 2, reason: "Selisih sementara" });
    assert.equal(afterCount.items[0]!.varianceDelta, -3);
    assert.equal(getStockBalance(db, 1)?.onHand, 5); // scan/hitung tidak mengubah ledger
    const cancelled = service.cancelOpnameSession(admin, { sessionId: draftCancel.id, reason: "Hitung ulang dibatalkan" });
    assert.equal(cancelled.status, "CANCELLED");
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM inventory_movements").get()!.n, 1);

    // 2. Sesi penuh: open -> count (wajib alasan saat submit jika ada selisih) -> submit -> approve -> apply.
    const session = service.openOpnameSession(admin, { sessionKey: "opn-apply-1", productIds: [1], note: "Opname rak A" });
    service.recordOpnameCount(admin, { sessionId: session.id, productId: 1, countedOnHand: 3 });
    assert.throws(() => service.submitOpnameSession(admin, session.id), (e) => e instanceof InventoryError && e.code === "VALIDATION_ERROR");

    service.recordOpnameCount(admin, { sessionId: session.id, productId: 1, countedOnHand: 3, reason: "Rusak 2 pcs" });
    const submitted = service.submitOpnameSession(admin, session.id);
    assert.equal(submitted.status, "SUBMITTED");
    assert.equal(getStockBalance(db, 1)?.onHand, 5); // sebelum approval/apply saldo tidak berubah

    const approved = service.approveOpnameSession(admin, session.id);
    assert.equal(approved.status, "APPROVED");
    assert.equal(getStockBalance(db, 1)?.onHand, 5);

    const applied = service.applyOpnameSession(admin, { sessionId: session.id, applyKey: "apply-opn-1" });
    assert.equal(applied.duplicate, false);
    assert.equal(applied.session.status, "APPLIED");
    assert.equal(applied.appliedMovements.length, 1);
    assert.equal(getStockBalance(db, 1)?.onHand, 3);
    assert.equal(reconcileProduct(db, 1).matched, true);

    // NEG-02: Pastikan audit_log memuat pelaku, waktu, before/after, dan alasan.
    const auditRow = db.prepare("SELECT actor_id, created_at_ms, details FROM audit_log WHERE action = 'STOCK_OPNAME_APPLIED'").get()!;
    assert.equal(auditRow.actor_id, admin.userId);
    assert.equal(auditRow.created_at_ms, FIXED_NOW + 10);
    const details = JSON.parse(String(auditRow.details));
    assert.equal(details.previousOnHand, 5);
    assert.equal(details.onHand, 3);
    assert.equal(details.delta, -2);
    assert.equal(details.reason, "Rusak 2 pcs");
    assert.equal(details.movementId, applied.appliedMovements[0]!.movementId);

    // Replay identik mengembalikan hasil asli tanpa mutasi ganda.
    const replay = service.applyOpnameSession(admin, { sessionId: session.id, applyKey: "apply-opn-1" });
    assert.equal(replay.duplicate, true);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM inventory_movements WHERE kind = 'ADJUSTMENT'").get()!.n, 1);
    assert.equal(getStockBalance(db, 1)?.onHand, 3);
  } finally { db.close(); database.cleanup(); }
});

test("V2-WP-025/NEG-01: opname ditolak jika ada penjualan di tengah penghitungan (cek watermark)", () => {
  const { database, db, service } = setupCandidate();
  try {
    const session = service.openOpnameSession(admin, { sessionKey: "opn-neg01", productIds: [1] });
    service.recordOpnameCount(admin, { sessionId: session.id, productId: 1, countedOnHand: 4, reason: "Selisih 1 pcs" });
    service.submitOpnameSession(admin, session.id);

    // Penjualan masuk di tengah penghitungan (mengubah watermark & saldo 5 -> 3).
    recordMidCountSale(db, 2);
    assert.equal(getStockBalance(db, 1)?.onHand, 3);

    // approveOpnameSession menolak watermark stale.
    assert.throws(
      () => service.approveOpnameSession(admin, session.id),
      (e) => e instanceof InventoryError && e.code === "CONFLICT" && e.httpStatus === 409 && e.field === "snapshotWatermarkId",
    );

    // Paksa status APPROVED (simulasi sale masuk antara approve & apply) -> applyOpnameSession tetap menolak.
    db.prepare("UPDATE stock_opname_sessions SET status = 'APPROVED' WHERE id = ?").run(session.id);
    assert.throws(
      () => service.applyOpnameSession(admin, { sessionId: session.id, applyKey: "apply-neg01" }),
      (e) => e instanceof InventoryError && e.code === "CONFLICT" && e.httpStatus === 409 && e.field === "snapshotWatermarkId",
    );

    // Ledger tetap 3 (penjualan tidak tertimpa) dan tidak ada ADJUSTMENT masuk.
    assert.equal(getStockBalance(db, 1)?.onHand, 3);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM inventory_movements WHERE kind = 'ADJUSTMENT'").get()!.n, 0);
    assert.equal(service.getOpnameSession(admin, session.id).status, "APPROVED");
  } finally { db.close(); database.cleanup(); }
});

test("V2-WP-025/NEG-02: apply menolak koreksi selisih tanpa alasan di DB (tanpa mutasi ledger)", () => {
  const { database, db, service } = setupCandidate();
  try {
    const session = service.openOpnameSession(admin, { sessionKey: "opn-neg02", productIds: [1] });
    service.recordOpnameCount(admin, { sessionId: session.id, productId: 1, countedOnHand: 4, reason: "Awal" });
    service.submitOpnameSession(admin, session.id);
    service.approveOpnameSession(admin, session.id);

    // Simulasi alasan hilang sebelum apply -> wajib ditolak & rollback penuh.
    db.prepare("UPDATE stock_opname_items SET reason = '   ' WHERE session_id = ?").run(session.id);
    assert.throws(
      () => service.applyOpnameSession(admin, { sessionId: session.id, applyKey: "apply-neg02" }),
      (e) => e instanceof InventoryError && e.code === "VALIDATION_ERROR" && e.field === "reason",
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM inventory_movements WHERE kind = 'ADJUSTMENT'").get()!.n, 0);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'STOCK_OPNAME_APPLIED'").get()!.n, 0);
  } finally { db.close(); database.cleanup(); }
});

test("V2-WP-025: gate BIZ-11 fail-closed pada profil operational/production", () => {
  const { database, db, service } = setupCandidate();
  const prevProfile = process.env.POS_DB_PROFILE;
  const prevApproved = process.env.POS_BIZ_11_APPROVED;
  try {
    process.env.POS_DB_PROFILE = "operational";
    delete process.env.POS_BIZ_11_APPROVED;
    assert.throws(() => service.listBatches(admin), (e) => e instanceof ForbiddenError);
    assert.throws(() => service.listExpiringBatches(admin, { asOfDate: "2026-12-21" }), (e) => e instanceof ForbiddenError);
    assert.throws(
      () => service.openOpnameSession(admin, { sessionKey: "opn-gate", productIds: [1] }),
      (e) => e instanceof ForbiddenError,
    );
  } finally {
    if (prevProfile === undefined) delete process.env.POS_DB_PROFILE; else process.env.POS_DB_PROFILE = prevProfile;
    if (prevApproved === undefined) delete process.env.POS_BIZ_11_APPROVED; else process.env.POS_BIZ_11_APPROVED = prevApproved;
    db.close();
    database.cleanup();
  }
});
