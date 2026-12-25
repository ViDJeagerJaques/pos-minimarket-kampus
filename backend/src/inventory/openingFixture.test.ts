import assert from "node:assert/strict";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  createTempDatabase,
  FIXED_NOW,
  fixtureIds,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { writeInventoryAudit } from "./audit.ts";
import { ConflictError, NotFoundError, ValidationError } from "./errors.ts";
import { applyOpeningFixture, stageRitelteamExport } from "./openingFixture.ts";
import { getStockBalance, listStockBalances } from "./ledger.ts";

const BATCH = "OPENING-TEST-1";

function setup() {
  const database = createTempDatabase("pos-opening-test-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);
  db.prepare(
    "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (2, 1, 'FX-002', 'Produk Dua', 1500, 1)",
  ).run();
  return { database, db };
}

function counts(db: DatabaseSync) {
  const count = (table: string): number =>
    Number(
      (db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total,
    );
  return { movements: count("inventory_movements"), audit: count("audit_log") };
}

function auditRows(db: DatabaseSync) {
  return (db.prepare("SELECT * FROM audit_log ORDER BY id").all() as Array<
    Record<string, unknown>
  >).map((row) => ({ ...row }));
}

test("Fixture +10/+5 tersimpan; menjalankan dua kali batch sama tidak menggandakan stok", () => {
  const { database, db } = setup();
  try {
    const adminId = fixtureIds().adminId;
    const first = applyOpeningFixture(db, {
      batchRef: BATCH,
      entries: [
        { productId: 1, quantity: 10 },
        { productId: 2, quantity: 5 },
      ],
      actorId: adminId,
      now: () => FIXED_NOW,
    });
    assert.deepEqual(first.applied, [
      { productId: 1, sku: "FX-001", quantity: 10 },
      { productId: 2, sku: "FX-002", quantity: 5 },
    ]);
    assert.deepEqual(first.skipped, []);
    assert.equal(getStockBalance(db, 1)?.onHand, 10);
    assert.equal(getStockBalance(db, 2)?.onHand, 5);
    assert.deepEqual(counts(db), { movements: 2, audit: 2 });

    const second = applyOpeningFixture(db, {
      batchRef: BATCH,
      entries: [
        { productId: 1, quantity: 10 },
        { productId: 2, quantity: 5 },
      ],
      actorId: adminId,
      now: () => FIXED_NOW,
    });
    assert.deepEqual(second.applied, []);
    assert.equal(second.skipped.length, 2);
    assert.equal(getStockBalance(db, 1)?.onHand, 10, "stok tidak boleh ganda");
    assert.equal(getStockBalance(db, 2)?.onHand, 5, "stok tidak boleh ganda");
    assert.deepEqual(counts(db), { movements: 2, audit: 2 });

    const audit = auditRows(db);
    assert.equal(audit.length, 2);
    const details = JSON.parse(String(audit[0]?.details)) as Record<string, unknown>;
    assert.equal(details.batchRef, BATCH);
    assert.equal(details.quantity, 10);
    assert.equal(details.sku, "FX-001");
    for (const row of audit) {
      const blob = JSON.stringify(row);
      assert.equal(blob.includes("password"), false);
      assert.equal(blob.includes("token"), false);
      assert.equal(blob.includes("scrypt$"), false);
    }
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Batch berbeda ditolak 409 tanpa mengubah saldo/ledger/audit", () => {
  const { database, db } = setup();
  try {
    const adminId = fixtureIds().adminId;
    applyOpeningFixture(db, {
      batchRef: BATCH,
      entries: [{ productId: 1, quantity: 10 }],
      actorId: adminId,
      now: () => FIXED_NOW,
    });
    const before = counts(db);
    assert.throws(
      () =>
        applyOpeningFixture(db, {
          batchRef: "OPENING-TEST-2",
          entries: [{ productId: 1, quantity: 10 }],
          actorId: adminId,
          now: () => FIXED_NOW,
        }),
      (error: unknown) => error instanceof ConflictError && error.httpStatus === 409,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 10);
    assert.deepEqual(counts(db), before);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Kegagalan di tengah fixture rollback utuh (produk tidak ada)", () => {
  const { database, db } = setup();
  try {
    const adminId = fixtureIds().adminId;
    assert.throws(
      () =>
        applyOpeningFixture(db, {
          batchRef: BATCH,
          entries: [
            { productId: 1, quantity: 10 },
            { productId: 9999, quantity: 1 },
          ],
          actorId: adminId,
          now: () => FIXED_NOW,
        }),
      (error: unknown) => error instanceof NotFoundError,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 0);
    assert.deepEqual(counts(db), { movements: 0, audit: 0 });
    assert.equal(listStockBalances(db).every((row) => row.onHand === 0), true);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Input tidak valid ditolak sebelum transaksi; audit gagal membatalkan mutasi", () => {
  const { database, db } = setup();
  try {
    const adminId = fixtureIds().adminId;
    const invalid: Array<[string, unknown]> = [
      ["entries kosong", { batchRef: BATCH, entries: [], actorId: adminId }],
      ["batch kosong", { batchRef: "   ", entries: [{ productId: 1, quantity: 1 }], actorId: adminId }],
      ["qty nol", { batchRef: BATCH, entries: [{ productId: 1, quantity: 0 }], actorId: adminId }],
      ["product ganda", { batchRef: BATCH, entries: [{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }], actorId: adminId }],
      ["actor tidak aktif", { batchRef: BATCH, entries: [{ productId: 1, quantity: 1 }], actorId: 9999 }],
    ];
    for (const [label, input] of invalid) {
      assert.throws(
        () => applyOpeningFixture(db, input as never),
        (error: unknown) => error instanceof ValidationError,
        label,
      );
    }
    assert.deepEqual(counts(db), { movements: 0, audit: 0 });

    db.exec(`
      CREATE TRIGGER test_fail_audit_insert
      BEFORE INSERT ON audit_log
      BEGIN
        SELECT RAISE(ABORT, 'audit write failed');
      END;
    `);
    try {
      assert.throws(
        () =>
          applyOpeningFixture(db, {
            batchRef: BATCH,
            entries: [{ productId: 1, quantity: 10 }],
            actorId: adminId,
            now: () => FIXED_NOW,
          }),
        /audit write failed/,
      );
      assert.deepEqual(counts(db), { movements: 0, audit: 0 });
      assert.equal(getStockBalance(db, 1)?.onHand, 0);
    } finally {
      db.exec("DROP TRIGGER IF EXISTS test_fail_audit_insert;");
    }
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Whitelist audit inventaris menolak event di luar daftar", () => {
  const { database, db } = setup();
  try {
    assert.throws(
      () =>
        writeInventoryAudit(db, {
          actorId: fixtureIds().adminId,
          action: "DELETE_STOCK" as never,
          entityType: "products",
          entityId: 1,
          details: {},
          nowMs: FIXED_NOW,
        }),
      /Event audit inventaris tidak terdaftar/,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-046 (V2-TASK-190, NEG-01, NEG-02): dry-run staging RitelTeam jaga leading zero, karantina cacat/FK/duplikat, HPP null, & rekonsiliasi total", () => {
  // 1. NEG-01: barcode numerik (hilang leading zero) dikarantina, sedangkan string leading zero dipertahankan utuh
  const neg01 = stageRitelteamExport({
    batchKey: "RITEL-STAGE-1",
    knownSuppliers: ["SUP-01"],
    knownMembers: ["00123"],
    rows: [
      { sku: "RT-001", name: "Produk Nol Awal", barcode: "00899123456", priceRp: 5000, openingStock: 10, costRp: null, supplierCode: "SUP-01", memberCode: "00123", receivableRp: 2500 },
      { sku: "RT-NUM", name: "Barcode Rusak Numerik", barcode: 899123456, priceRp: 5000, openingStock: 2 },
      { sku: "RT-001", name: "Duplikat SKU", barcode: "00899123999", priceRp: 5000, openingStock: 1 },
      { sku: "RT-FK", name: "FK Supplier Hilang", barcode: "00899000001", priceRp: 5000, openingStock: 1, supplierCode: "SUP-999" },
      { sku: "RT-MB", name: "FK Member Hilang", barcode: "00899000002", priceRp: 5000, openingStock: 1, memberCode: "99999", receivableRp: 1000 },
    ],
    sourceTotals: { skuCount: 5, totalOpeningStockUnits: 15, totalReceivablesRp: 3500 },
  });

  assert.equal(neg01.dryRunOnly, true);
  assert.equal(neg01.staged.length, 1);
  assert.equal(neg01.staged[0]!.barcode, "00899123456");
  assert.equal(neg01.staged[0]!.costRp, null); // HPP tak diketahui tetap null, bukan 0
  assert.equal(neg01.unknownCostCount, 1);
  assert.equal(neg01.totals.hasUnknownCost, true);
  assert.equal(neg01.quarantined.length, 4);
  assert.deepEqual(neg01.quarantined[0]!.reasons, ["BARCODE_NUMERIC_TYPE_CORRUPTION"]);
  assert.equal(neg01.quarantined[1]!.reasons.includes("DUPLICATE_SKU"), true);
  assert.equal(neg01.quarantined[2]!.reasons.includes("MISSING_SUPPLIER_FK"), true);
  assert.equal(neg01.quarantined[3]!.reasons.includes("MISSING_MEMBER_FK"), true);
  // NEG-02: ketidakcocokan jumlah/total tertangkap dan ditandai matched=false
  assert.equal(neg01.reconciliation.matched, false);
  assert.equal(neg01.reconciliation.mismatches.some((m) => m.startsWith("SKU_COUNT_MISMATCH")), true);
  assert.equal(neg01.reconciliation.mismatches.some((m) => m.startsWith("STOCK_UNITS_MISMATCH")), true);
  assert.equal(neg01.reconciliation.mismatches.some((m) => m.startsWith("RECEIVABLES_MISMATCH")), true);

  // 2. Dry-run bersih dengan OBS-12 pembelian & ulang impor idempoten (tanpa duplikasi)
  const clean = stageRitelteamExport({
    batchKey: "RITEL-STAGE-CLEAN",
    knownSuppliers: ["SUP-01"],
    knownMembers: ["00123"],
    rows: [
      {
        sku: "RT-010",
        name: "Minyak Goreng 1L",
        barcode: "00899777001",
        priceRp: 18000,
        openingStock: 20,
        costRp: 15000,
        supplierCode: "SUP-01",
        memberCode: "00123",
        receivableRp: 10000,
        purchaseDate: "2026-12-04",
        invoiceNo: "INV-OBS12-1",
        purchaseTotalRp: 300000,
      },
    ],
    sourceTotals: { skuCount: 1, totalOpeningStockUnits: 20, totalStockValueRp: 300000, totalReceivablesRp: 10000 },
  });
  assert.equal(clean.reconciliation.matched, true);
  assert.deepEqual(clean.reconciliation.mismatches, []);
  assert.equal(clean.totals.stagedKnownStockValueRp, 300000);

  const repeat = stageRitelteamExport({
    batchKey: "RITEL-STAGE-CLEAN",
    knownSuppliers: ["SUP-01"],
    knownMembers: ["00123"],
    rows: [
      {
        sku: "RT-010",
        name: "Minyak Goreng 1L",
        barcode: "00899777001",
        priceRp: 18000,
        openingStock: 20,
        costRp: 15000,
        supplierCode: "SUP-01",
        memberCode: "00123",
        receivableRp: 10000,
      },
    ],
    previouslyStagedKeys: clean.stagedKeys,
  });
  assert.equal(repeat.staged.length, 0);
  assert.equal(repeat.duplicateSkippedCount, 1);
});
