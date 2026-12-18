import assert from "node:assert/strict";
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { loadMigrations, runMigrations } from "../../db/src/migrate.ts";
import {
  createTempDatabase,
  FIXED_NOW,
  fixtureIds,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import type { SessionUser } from "../auth/session.ts";
import { createCatalogService } from "../catalog/service.ts";
import { createCheckoutService } from "../checkout/service.ts";
import { createShiftService } from "../shift/service.ts";
import {
  InsufficientStockError,
  NotFoundError,
  ValidationError,
} from "./errors.ts";
import {
  assertSufficientIdentityStock,
  assertSufficientStock,
  computeExactBaseQuantity,
  getStockBalance,
  listStockBalances,
  listStockMovements,
  reconcileAll,
  reconcileProduct,
  resolveIdentityStockImpact,
} from "./ledger.ts";

function setup() {
  const database = createTempDatabase("pos-inventory-test-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);
  db.prepare(
    "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (2, 1, 'FX-002', 'Produk Tanpa Mutasi', 1000, 1)",
  ).run();
  db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Uji')").run();
  return { database, db };
}

function insertOpening(db: DatabaseSync, productId: number, delta: number, batchRef: string): void {
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (?, 'OPENING', ?, ?, 1, ?)`,
  ).run(productId, delta, batchRef, FIXED_NOW);
}

function insertSaleFixture(db: DatabaseSync, productId: number, quantity: number): number {
  const ids = fixtureIds();
  db.prepare(
    `INSERT INTO shifts (id, cashier_id, opened_at_ms, opening_cash_rp)
     VALUES (10, ?, ?, 50000)`,
  ).run(ids.cashierId, FIXED_NOW);
  db.prepare(
    `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
     VALUES ('attempt-inv-1', 10, ?, zeroblob(32), ?)`,
  ).run(ids.cashierId, FIXED_NOW);
  db.prepare(
    `INSERT INTO sales (id, sale_no, attempt_key, committed_at_ms, total_rp)
     VALUES (20, 'SALE-INV-0001', 'attempt-inv-1', ?, ?)`,
  ).run(FIXED_NOW, quantity * 1000);
  const item = db
    .prepare(
      `INSERT INTO sale_items (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
       VALUES (20, ?, 'FX-001', 'Fixture Produk', ?, 1000, ?)`,
    )
    .run(productId, quantity, quantity * 1000);
  return Number(item.lastInsertRowid);
}

test("AC-08.02/AC-03.06: produk tanpa mutasi bersaldo 0; ledger adalah sumber saldo", () => {
  const { database, db } = setup();
  try {
    const empty = getStockBalance(db, 2);
    assert.ok(empty);
    assert.equal(empty.onHand, 0);
    assert.equal(empty.hasMovements, false);
    assert.equal(listStockBalances(db).length, 2);

    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    const product1 = getStockBalance(db, 1);
    assert.ok(product1);
    assert.equal(product1.onHand, 10);
    assert.equal(product1.hasMovements, true);
    assert.equal(getStockBalance(db, 9999), null);
    assert.throws(
      () => getStockBalance(db, 0),
      (error: unknown) => error instanceof ValidationError && error.field === "productId",
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-08.02: fixture +10 opening dan -3 sale menghasilkan 7 dengan riwayat sumber", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    const saleItemId = insertSaleFixture(db, 1, 3);
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
       VALUES (1, 'SALE', -3, ?, 2, ?)`,
    ).run(saleItemId, FIXED_NOW + 1);

    const balance = getStockBalance(db, 1);
    assert.equal(balance?.onHand, 7);

    const history = listStockMovements(db, 1);
    assert.equal(history.length, 2);
    const opening = history.find((row) => row.kind === "OPENING");
    const sale = history.find((row) => row.kind === "SALE");
    assert.equal(opening?.sourceType, "OPENING");
    assert.equal(opening?.sourceRef, "LEDGER-OPEN-1");
    assert.equal(opening?.delta, 10);
    assert.equal(sale?.sourceType, "SALE_ITEM");
    assert.equal(sale?.sourceRef, "SALE-INV-0001");
    assert.equal(sale?.sourceQuantity, 3);
    assert.equal(sale?.delta, -3);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-08.02: rekonsiliasi per SKU menjumlahkan opening + penerimaan - penjualan + penyesuaian", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    const saleItemId = insertSaleFixture(db, 1, 3);
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
       VALUES (1, 'SALE', -3, ?, 2, ?)`,
    ).run(saleItemId, FIXED_NOW + 1);
    db.prepare(
      `INSERT INTO goods_receipts (id, receipt_key, request_hash, supplier_id, received_by, committed_at_ms)
       VALUES (1, 'RCV-INV-1', zeroblob(32), 1, 1, ?)`,
    ).run(FIXED_NOW + 2);
    const receiptItem = db
      .prepare(
        `INSERT INTO receipt_items (receipt_id, product_id, quantity) VALUES (1, 1, 4)`,
      )
      .run();
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, receipt_item_id, actor_id, created_at_ms)
       VALUES (1, 'RECEIPT', 4, ?, 1, ?)`,
    ).run(Number(receiptItem.lastInsertRowid), FIXED_NOW + 3);
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, adjustment_reason, actor_id, created_at_ms)
       VALUES (1, 'ADJUSTMENT', -1, 'susut uji', 1, ?)`,
    ).run(FIXED_NOW + 4);

    const report = reconcileProduct(db, 1);
    assert.equal(report.opening, 10);
    assert.equal(report.receipt, 4);
    assert.equal(report.sale, 3);
    assert.equal(report.adjustment, -1);
    assert.equal(report.computedOnHand, 10);
    assert.equal(report.ledgerOnHand, 10);
    assert.equal(report.matched, true);
    assert.deepEqual(report.issues, []);
    assert.equal(reconcileAll(db).length, 2);
    assert.equal(reconcileProduct(db, 2).sale, 0);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-03.06: penjaga stok menolak saldo negatif/kurang tanpa mengubah ledger atau audit", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 1, "LEDGER-OPEN-1");
    const before = getStockBalance(db, 1)?.onHand;
    const movementsBefore = listStockMovements(db, 1).length;
    assert.throws(
      () => assertSufficientStock(db, 1, 2),
      (error: unknown) => error instanceof InsufficientStockError && error.httpStatus === 409,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, before);
    assert.equal(listStockMovements(db, 1).length, movementsBefore);
    assertSufficientStock(db, 1, 1);
    assert.throws(
      () => assertSufficientStock(db, 9999, 1),
      (error: unknown) => error instanceof NotFoundError,
    );
    assert.throws(
      () => assertSufficientStock(db, 1, 0),
      (error: unknown) => error instanceof ValidationError,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Sinkron katalog: stockOnHand catalog sama dengan ledger", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    const service = createCatalogService(db, { now: () => FIXED_NOW });
    const actor = { userId: fixtureIds().adminId, role: "ADMIN" as const };
    const products = service.listProducts(actor, { query: "Fixture Produk" });
    assert.equal(products[0]?.stockOnHand, getStockBalance(db, 1)?.onHand);
    assert.equal(products[0]?.stockOnHand, 10);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Constraint DB menolak mutasi ilegal dan OPENING ganda", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    assert.throws(
      () => insertOpening(db, 1, 5, "LEDGER-OPEN-2"),
      /UNIQUE constraint failed/,
    );
    assert.throws(
      () =>
        db.prepare(
          `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
           VALUES (2, 'OPENING', -5, 'BAD', 1, ?)`,
        ).run(FIXED_NOW),
      /CHECK constraint failed/,
    );
    assert.throws(
      () =>
        db.prepare(
          `INSERT INTO inventory_movements (product_id, kind, delta, actor_id, created_at_ms)
           VALUES (2, 'SALE', -1, 1, ?)`,
        ).run(FIXED_NOW),
      /CHECK constraint failed/,
    );
    assert.throws(
      () =>
        db.prepare(
          `INSERT INTO inventory_movements (product_id, kind, delta, actor_id, created_at_ms)
           VALUES (2, 'ADJUSTMENT', -1, 1, ?)`,
        ).run(FIXED_NOW),
      /CHECK constraint failed/,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("BUG-009: reconcileProduct menandai matched=false dan melaporkan issue jika delta SALE berbeda dari -quantity sale_items", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    const saleItemId = insertSaleFixture(db, 1, 4);
    // Delta SALE seharusnya -4 (sesuai sale_items.quantity = 4), tetapi dicatat -2.
    const movement = db
      .prepare(
        `INSERT INTO inventory_movements (product_id, kind, delta, sale_item_id, actor_id, created_at_ms)
         VALUES (1, 'SALE', -2, ?, 2, ?)`,
      )
      .run(saleItemId, FIXED_NOW + 1);
    const movementId = Number(movement.lastInsertRowid);

    const report = reconcileProduct(db, 1);
    assert.equal(report.opening, 10);
    assert.equal(report.sale, 2);
    assert.equal(report.computedOnHand, 8);
    assert.equal(report.ledgerOnHand, 8);
    assert.equal(report.matched, false);
    assert.equal(report.issues.length, 1);
    assert.match(report.issues[0]!, /SALE/);
    assert.match(report.issues[0]!, new RegExp(`#${movementId}`));
    assert.match(report.issues[0]!, /delta -2/);
    assert.match(report.issues[0]!, /-4/);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017/035: produk dan barcode lama di-seed di versi 5, dimigrasi ke 6/7, tetap dapat dijual dan histori tidak berubah", () => {
  const database = createTempDatabase("pos-inventory-legacy-test-");
  const migrationsDir = path.join(database.dir, "migrations-0005");
  try {
    mkdirSync(migrationsDir, { recursive: true });
    for (const migration of loadMigrations()) {
      if (migration.version <= 5) {
        copyFileSync(migration.filePath, path.join(migrationsDir, migration.fileName));
      }
    }
    const v5 = runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });
    assert.equal(v5.schemaVersion, 5);
    const seed = database.open();
    try {
      insertBaseFixture(seed);
      insertOpening(seed, 1, 5, "LEDGER-OPEN-1");
      seed
        .prepare("INSERT INTO product_barcodes (barcode, product_id) VALUES ('000-LAMA', 1)")
        .run();
    } finally {
      seed.close();
    }
    const migrated = runMigrations({ dbPath: database.dbPath, backup: "off" });
    assert.deepEqual(migrated.appliedVersions, [6, 7]);
    assert.equal(migrated.schemaVersion, 7);

    const db = database.open();
    try {
      // Backfill 0006: produk lama punya identitas BASE 1/1 nonaktif/UNVERIFIED.
      const backfilled = db
        .prepare(
          `SELECT product_id, kind, code, label, base_num, base_den, active, ratio_status
           FROM sale_identities ORDER BY id`,
        )
        .all() as Array<Record<string, unknown>>;
      assert.deepEqual(
        backfilled.map((row) => ({ ...row })),
        [
          {
            product_id: 1,
            kind: "BASE",
            code: "BASE-P-1",
            label: "Fixture Produk",
            base_num: 1,
            base_den: 1,
            active: 0,
            ratio_status: "UNVERIFIED",
          },
        ],
      );

      const ids = fixtureIds();
      const cashier: SessionUser = {
        userId: ids.cashierId,
        username: "kasir.fixture",
        role: "CASHIER",
      };
      const catalogActor = { userId: ids.cashierId, role: "CASHIER" as const };
      const adminActor = { userId: ids.adminId, role: "ADMIN" as const };
      const catalog = createCatalogService(db, { now: () => FIXED_NOW });

      // Jalur lama: lookup barcode produk dan saldo ledger tetap seperti semula.
      assert.equal(catalog.findByBarcode(catalogActor, "000-LAMA")?.id, 1);
      assert.equal(catalog.findByBarcode(catalogActor, "000-LAMA")?.priceRp, 2500);
      assert.equal(catalog.lookupSaleIdentityByBarcode(catalogActor, "000-LAMA"), null);
      const shift = createShiftService(db, { now: () => FIXED_NOW }).openShift(cashier, {
        openingCashRp: 50000,
      });
      const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });
      const prepared = checkout.prepare(cashier, {
        attemptKey: "legacy-sale-wp017",
        shiftId: shift.id,
        items: [{ productId: 1, quantity: 2 }],
        payment: { method: "CASH" },
      });
      const committed = checkout.commit(cashier, {
        attemptKey: prepared.attemptKey,
        requestHash: prepared.requestHash,
        paymentConfirmation: { method: "CASH", cashReceivedRp: 5000 },
      });
      assert.equal(committed.status, "COMMITTED");
      assert.equal(getStockBalance(db, 1)?.onHand, 3);

      const productsBefore = db.prepare("SELECT * FROM products ORDER BY id").all();
      const salesBefore = db.prepare("SELECT * FROM sales ORDER BY id").all();
      const saleItemsBefore = db.prepare("SELECT * FROM sale_items ORDER BY id").all();
      const saleBefore = db.prepare("SELECT * FROM sales WHERE id = 1").get() as Record<string, unknown>;
      assert.equal(saleBefore.total_rp, 5000);
      const itemBefore = db.prepare("SELECT * FROM sale_items WHERE sale_id = 1").get() as Record<string, unknown>;
      assert.equal(itemBefore.sku_snapshot, "FX-001");
      assert.equal(itemBefore.name_snapshot, "Fixture Produk");
      assert.equal(itemBefore.quantity, 2);
      assert.equal(itemBefore.unit_price_rp, 2500);
      assert.equal(itemBefore.line_total_rp, 5000);

      // Menambah domain kandidat tidak mengubah produk lama maupun snapshot penjualan.
      const unit = catalog.createSaleIdentity(adminActor, {
        productId: 1,
        kind: "UNIT",
        code: "LEGACY-UNIT",
        label: "Satuan Kandidat Uji",
        baseNum: 2,
        baseDen: 1,
      });
      catalog.addIdentityBarcode(adminActor, unit.id, "000-UJI");
      catalog.addIdentityPrice(adminActor, unit.id, {
        priceRp: 9999,
        effectiveAtMs: FIXED_NOW + 20,
        reason: "harga kandidat uji sintetis",
      });
      assert.equal(unit.active, false);
      assert.equal(unit.ratioStatus, "UNVERIFIED");
      assert.deepEqual(db.prepare("SELECT * FROM products ORDER BY id").all(), productsBefore);
      assert.deepEqual(db.prepare("SELECT * FROM sales ORDER BY id").all(), salesBefore);
      assert.deepEqual(db.prepare("SELECT * FROM sale_items ORDER BY id").all(), saleItemsBefore);
      assert.equal(
        Number(
          (db.prepare("SELECT COUNT(*) AS total FROM sale_identities WHERE active = 1").get() as {
            total: number;
          }).total,
        ),
        0,
      );
      assert.equal(getStockBalance(db, 1)?.onHand, 3);
      assert.equal(listStockMovements(db, 1).length, 2);
    } finally {
      db.close();
    }
  } finally {
    database.cleanup();
  }
});

test("V2-WP-017 NEG-02/074: konversi rasio exact menolak pecahan dan identitas belum disahkan tanpa mengubah ledger", () => {
  const { database, db } = setup();
  try {
    insertOpening(db, 1, 5, "LEDGER-OPEN-1");
    const catalog = createCatalogService(db, { now: () => FIXED_NOW });
    const admin = { userId: fixtureIds().adminId, role: "ADMIN" as const };

    // Fixture rasio sintetis 3/2; bukan konversi yang disahkan untuk toko.
    const unit = catalog.createSaleIdentity(admin, {
      productId: 1,
      kind: "UNIT",
      code: "U-EXACT",
      label: "Satuan Uji Exact",
      baseNum: 3,
      baseDen: 2,
    });
    const movementsBefore = listStockMovements(db, 1).length;

    // Default kandidat belum aktif/APPROVED => ditolak read-only.
    assert.throws(
      () => resolveIdentityStockImpact(db, unit.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    assert.throws(
      () => assertSufficientIdentityStock(db, unit.id, 2),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(listStockMovements(db, 1).length, movementsBefore);

    // Aritmetika exact dan penolakan rasio/kuantitas invalid/pecahan.
    assert.equal(computeExactBaseQuantity(2, { baseNum: 3, baseDen: 2 }), 3);
    assert.equal(computeExactBaseQuantity(4, { baseNum: 3, baseDen: 2 }), 6);
    assert.throws(
      () => computeExactBaseQuantity(1, { baseNum: 3, baseDen: 2 }),
      (error: unknown) => error instanceof ValidationError && error.field === "quantity",
    );
    const invalidComputations: Array<[unknown, { baseNum: unknown; baseDen: unknown }]> = [
      [0, { baseNum: 3, baseDen: 2 }],
      [-1, { baseNum: 3, baseDen: 2 }],
      [1.5, { baseNum: 3, baseDen: 2 }],
      [1, { baseNum: 0, baseDen: 1 }],
      [1, { baseNum: 1, baseDen: 0 }],
      [1, { baseNum: -1, baseDen: 2 }],
    ];
    for (const [quantity, ratio] of invalidComputations) {
      assert.throws(
        () => computeExactBaseQuantity(quantity, ratio as never),
        (error: unknown) => error instanceof ValidationError,
      );
    }

    // Fixture uji mensimulasikan persetujuan/aktivasi; layanan tidak mengekspos aktivasi.
    db.prepare(
      "UPDATE sale_identities SET ratio_status = 'APPROVED', active = 1 WHERE id = ?",
    ).run(unit.id);
    assert.throws(
      () => resolveIdentityStockImpact(db, unit.id, 1),
      (error: unknown) => error instanceof ValidationError && error.field === "quantity",
    );
    assert.throws(
      () => assertSufficientIdentityStock(db, unit.id, 1),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(listStockMovements(db, 1).length, movementsBefore);

    const impacts = assertSufficientIdentityStock(db, unit.id, 2);
    assert.deepEqual(impacts, [{ productId: 1, quantityBase: 3 }]);
    assert.equal(getStockBalance(db, 1)?.onHand, 5);

    // Produk nonaktif menghentikan pemakaian identitas kandidat pada resolver stok.
    db.prepare("UPDATE products SET active = 0 WHERE id = 1").run();
    assert.throws(
      () => resolveIdentityStockImpact(db, unit.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    assert.throws(
      () => assertSufficientIdentityStock(db, unit.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(listStockMovements(db, 1).length, movementsBefore);
    db.prepare("UPDATE products SET active = 1 WHERE id = 1").run();

    // 4 * 3 / 2 = 6 > saldo 5 => gagal cek stok tetap read-only.
    assert.throws(
      () => assertSufficientIdentityStock(db, unit.id, 4),
      (error: unknown) => error instanceof InsufficientStockError,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 5);
    assert.equal(listStockMovements(db, 1).length, movementsBefore);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017/039/074: dampak stok paket per versi dan varian terpisah bersifat read-only", () => {
  const { database, db } = setup();
  try {
    db.prepare(
      `INSERT INTO products (id, category_id, sku, name, price_rp, active)
       VALUES (3, 1, 'FX-VAR', 'Varian Uji', 0, 1)`,
    ).run();
    db.prepare(
      `INSERT INTO products (id, category_id, sku, name, price_rp, active)
       VALUES (4, 1, 'FX-PKG', 'Paket Uji', 0, 1)`,
    ).run();
    insertOpening(db, 1, 10, "LEDGER-OPEN-1");
    insertOpening(db, 3, 5, "LEDGER-OPEN-2");
    const catalog = createCatalogService(db, { now: () => FIXED_NOW });
    const admin = { userId: fixtureIds().adminId, role: "ADMIN" as const };

    const pkg = catalog.createSaleIdentity(admin, {
      productId: 4,
      kind: "PACKAGE",
      code: "PKG-EXACT",
      label: "Paket Uji Exact",
    });
    const variant = catalog.createSaleIdentity(admin, {
      productId: 3,
      kind: "VARIANT",
      code: "VAR-EXACT",
      label: "Varian Uji Exact",
      baseNum: 1,
      baseDen: 1,
    });
    // Komposisi sintetis untuk menguji versi/dampak stok, bukan SOP paket toko.
    catalog.createPackageComposition(admin, pkg.id, [
      { componentProductId: 1, qtyBase: 2 },
      { componentProductId: 3, qtyBase: 1 },
    ]);
    const movementsP1 = listStockMovements(db, 1).length;
    const movementsP2 = listStockMovements(db, 3).length;

    assert.throws(
      () => resolveIdentityStockImpact(db, pkg.id, 2),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.throws(
      () => resolveIdentityStockImpact(db, variant.id, 2),
      (error: unknown) => error instanceof ValidationError,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 10);
    assert.equal(getStockBalance(db, 3)?.onHand, 5);

    db.prepare(
      "UPDATE sale_identities SET ratio_status = 'APPROVED', active = 1 WHERE id IN (?, ?)",
    ).run(pkg.id, variant.id);

    // Versi komposisi disetujui yang dipakai, bukan versi terbaru implisit.
    assert.throws(
      () => resolveIdentityStockImpact(db, pkg.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    const approvedV1 = catalog.approvePackageComposition(admin, pkg.id, 1);
    assert.deepEqual(
      {
        compositionVersion: approvedV1.compositionVersion,
        baseNum: approvedV1.baseNum,
        baseDen: approvedV1.baseDen,
        roundingPolicy: approvedV1.roundingPolicy,
        approvedBy: approvedV1.approvedBy,
      },
      {
        compositionVersion: 1,
        baseNum: 1,
        baseDen: 1,
        roundingPolicy: "EXACT",
        approvedBy: 1,
      },
    );
    const pkgImpacts = assertSufficientIdentityStock(db, pkg.id, 2);
    assert.deepEqual(pkgImpacts, [
      { productId: 1, quantityBase: 4 },
      { productId: 3, quantityBase: 2 },
    ]);
    // Varian memakai produk dan stoknya sendiri, bukan stok produk lain.
    assert.deepEqual(assertSufficientIdentityStock(db, variant.id, 2), [
      { productId: 3, quantityBase: 2 },
    ]);
    assert.equal(getStockBalance(db, 1)?.onHand, 10);
    assert.equal(getStockBalance(db, 3)?.onHand, 5);
    assert.equal(listStockMovements(db, 1).length, movementsP1);
    assert.equal(listStockMovements(db, 3).length, movementsP2);
    assert.deepEqual(resolveIdentityStockImpact(db, pkg.id, 2), [
      { productId: 1, quantityBase: 4 },
      { productId: 3, quantityBase: 2 },
    ]);

    catalog.createPackageComposition(admin, pkg.id, [
      { componentProductId: 1, qtyBase: 7 },
    ]);
    // Edit versi mencabut persetujuan; versi baru tidak otomatis disetujui.
    assert.equal(
      catalog.getPackageCompositionApproval(admin, pkg.id, { includeInactive: true }),
      null,
    );
    assert.throws(
      () => resolveIdentityStockImpact(db, pkg.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    // Persetujuan tetap terikat ke versi persis yang dipilih.
    catalog.approvePackageComposition(admin, pkg.id, 1);
    assert.deepEqual(resolveIdentityStockImpact(db, pkg.id, 2), [
      { productId: 1, quantityBase: 4 },
      { productId: 3, quantityBase: 2 },
    ]);
    catalog.approvePackageComposition(admin, pkg.id, 2);
    assert.deepEqual(resolveIdentityStockImpact(db, pkg.id, 2), [
      { productId: 1, quantityBase: 14 },
    ]);
    assert.throws(
      () => assertSufficientIdentityStock(db, pkg.id, 2),
      (error: unknown) => error instanceof InsufficientStockError,
    );

    // Komponen paket atau produk varian nonaktif menghentikan dampak stok.
    catalog.approvePackageComposition(admin, pkg.id, 1);
    db.prepare("UPDATE products SET active = 0 WHERE id = 3").run();
    assert.throws(
      () => resolveIdentityStockImpact(db, pkg.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    assert.throws(
      () => resolveIdentityStockImpact(db, variant.id, 2),
      (error: unknown) => error instanceof ValidationError && error.field === "identityId",
    );
    db.prepare("UPDATE products SET active = 1 WHERE id = 3").run();
    assert.equal(getStockBalance(db, 1)?.onHand, 10);
    assert.equal(getStockBalance(db, 3)?.onHand, 5);
    assert.equal(listStockMovements(db, 1).length, movementsP1);
    assert.equal(listStockMovements(db, 3).length, movementsP2);
  } finally {
    db.close();
    database.cleanup();
  }
});
