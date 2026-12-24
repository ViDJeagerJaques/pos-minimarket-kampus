import assert from "node:assert/strict";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  createTempDatabase,
  FIXED_NOW,
  fixtureIds,
  insertBaseFixture,
  insertSaleFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { writeAudit } from "./audit.ts";
import { ConflictError, ForbiddenError, NotFoundError, SessionInvalidError, ValidationError } from "./errors.ts";
import { createCatalogService } from "./service.ts";
import type { Actor } from "./types.ts";

/**
 * Bukti service katalog TASK-010 pada SQLite sementara (di luar source tree).
 *
 * Yang TIDAK dibuktikan di sini dan tetap bergantung pada TASK-009/TASK-011:
 * - status HTTP 403 pada endpoint POST/PATCH (belum ada server Express/sesi),
 * - alur UI kasir/admin,
 * - integrasi checkout yang memakai lookup ini.
 */
function setup(deps: { now?: () => number } = {}) {
  const database = createTempDatabase("pos-catalog-test-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);
  const service = createCatalogService(db, { now: deps.now ?? (() => FIXED_NOW) });
  const ids = fixtureIds();
  const admin: Actor = { userId: ids.adminId, role: "ADMIN" };
  const cashier: Actor = { userId: ids.cashierId, role: "CASHIER" };
  return { database, db, service, admin, cashier };
}

type Counts = {
  categories: number;
  suppliers: number;
  products: number;
  barcodes: number;
  supplierLinks: number;
  audit: number;
};

function tableCounts(db: DatabaseSync): Counts {
  const count = (table: string): number =>
    Number((db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total);
  return {
    categories: count("categories"),
    suppliers: count("suppliers"),
    products: count("products"),
    barcodes: count("product_barcodes"),
    supplierLinks: count("product_suppliers"),
    audit: count("audit_log"),
  };
}

function isCatalogError(
  error: unknown,
  ctor: new (...args: never[]) => Error,
  code?: string,
  field?: string | null,
): boolean {
  if (!(error instanceof ctor)) {
    return false;
  }
  const candidate = error as Error & { code?: string; field?: string | null; httpStatus?: number };
  if (code !== undefined && candidate.code !== code) {
    return false;
  }
  if (field !== undefined && candidate.field !== field) {
    return false;
  }
  return true;
}

function auditRows(db: DatabaseSync, action: string) {
  return (db
    .prepare("SELECT * FROM audit_log WHERE action = ? ORDER BY id")
    .all(action) as Array<Record<string, unknown>>).map((row) => ({ ...row }));
}

/** `assert.throws` di Node tidak mengembalikan error; helper ini mengambilnya. */
function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  assert.fail("Operasi seharusnya melempar error, tetapi berhasil.");
}

test("Input penggantian supplier tidak valid mempertahankan relasi dan audit", () => {
  const { database, db, service, admin } = setup();
  try {
    const category = service.createCategory(admin, { name: "Kategori Uji Supplier" });
    const supplier = service.createSupplier(admin, { name: "Supplier Uji" });
    const product = service.createProduct(admin, {
      categoryId: category.id, sku: "SUP-TEST", name: "Produk Uji", priceRp: 1000,
      supplierIds: [supplier.id],
    });
    const linksBefore = db.prepare("SELECT * FROM product_suppliers ORDER BY product_id, supplier_id").all();
    const auditBefore = db.prepare("SELECT * FROM audit_log ORDER BY id").all();
    for (const input of [undefined, null, "invalid", {}, [0], [999999]]) {
      assert.throws(
        () => service.setProductSuppliers(admin, product.id, input as number[]),
        (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "supplierIds"),
      );
      assert.deepEqual(db.prepare("SELECT * FROM product_suppliers ORDER BY product_id, supplier_id").all(), linksBefore);
      assert.deepEqual(db.prepare("SELECT * FROM audit_log ORDER BY id").all(), auditBefore);
    }
    assert.deepEqual(service.setProductSuppliers(admin, product.id, []).supplierIds, []);
    assert.deepEqual(service.setProductSuppliers(admin, product.id, [supplier.id]).supplierIds, [supplier.id]);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-02.01: ADMIN menyimpan kategori, supplier, produk, lalu CASHIER dapat mencarinya", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const category = service.createCategory(admin, { name: "  Makanan Ringan  " });
    assert.deepEqual({ ...category }, { id: 2, name: "Makanan Ringan" });

    const renamedCategory = service.renameCategory(admin, category.id, { name: "Snack" });
    assert.deepEqual({ ...renamedCategory }, { id: 2, name: "Snack" });

    const supplier = service.createSupplier(admin, { name: "PT Supplier Uji" });
    assert.deepEqual({ ...supplier }, { id: 1, name: "PT Supplier Uji" });
    const renamedSupplier = service.renameSupplier(admin, supplier.id, { name: "CV Supplier Uji" });
    assert.deepEqual({ ...renamedSupplier }, { id: 1, name: "CV Supplier Uji" });

    const product = service.createProduct(admin, {
      categoryId: category.id,
      sku: "SKU-001",
      name: "Keripik Uji",
      priceRp: 5000,
      barcodes: ["0012345678905"],
      supplierIds: [supplier.id],
    });
    assert.equal(product.id, 2);
    assert.equal(product.categoryId, 2);
    assert.equal(product.categoryName, "Snack");
    assert.equal(product.priceRp, 5000);
    assert.equal(product.active, true);
    assert.deepEqual(product.barcodes, ["0012345678905"]);
    assert.deepEqual(product.supplierIds, [1]);
    assert.equal(product.stockOnHand, 0);

    // AC-02.01: kasir dapat mencari produk yang baru dibuat admin.
    const foundByQuery = service.listProducts(cashier, { query: "keripik" });
    assert.equal(foundByQuery.length, 1);
    assert.equal(foundByQuery[0]?.sku, "SKU-001");
    assert.deepEqual(service.listCategories(cashier).map((row) => row.name).sort(), [
      "Fixture Kategori",
      "Snack",
    ]);
    assert.deepEqual(service.listSuppliers(cashier), [{ id: 1, name: "CV Supplier Uji" }]);

    const duplicateSku = catchError(() =>
      service.createProduct(admin, {
        categoryId: category.id,
        sku: "SKU-001",
        name: "Produk Duplikat",
        priceRp: 1000,
      }),
    );
    assert.equal(
      isCatalogError(duplicateSku, ConflictError, "DUPLICATE_SKU", "sku"),
      true,
      "SKU duplikat harus 409 DUPLICATE_SKU",
    );
    assert.equal((duplicateSku as ConflictError).httpStatus, 409);

    // Relasi yang tidak ada ditolak sebelum data tersimpan (AC-02.01).
    const beforeInvalid = tableCounts(db);
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: 999,
          sku: "SKU-BAD-CAT",
          name: "Kategori Hilang",
          priceRp: 1000,
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "categoryId"),
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: category.id,
          sku: "SKU-BAD-SUP",
          name: "Supplier Hilang",
          priceRp: 1000,
          supplierIds: [999],
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "supplierIds"),
    );
    assert.deepEqual(tableCounts(db), beforeInvalid);

    // Validasi input backend.
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: category.id,
          sku: "SKU-BAD-NAME",
          name: "   ",
          priceRp: 1000,
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "name"),
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: category.id,
          sku: "SKU BAD SKU",
          name: "SKU Berspasi",
          priceRp: 1000,
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "sku"),
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: category.id,
          sku: "SKU-BAD-PRICE",
          name: "Harga Pecahan",
          priceRp: 1000.5,
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "priceRp"),
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: category.id,
          sku: "SKU-NEG-PRICE",
          name: "Harga Negatif",
          priceRp: -1,
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "priceRp"),
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: category.id,
          sku: "SKU-BAD-BARCODE",
          name: "Barcode Angka",
          priceRp: 1000,
          barcodes: [12345 as unknown as string],
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "barcode"),
    );

    // Audit penting tercatat bersama perubahan master.
    assert.deepEqual(
      auditRows(db, "PRODUCT_CREATED").map((row) => row.entity_id),
      ["2"],
    );
    assert.equal(auditRows(db, "PRICE_CHANGED").length, 0);
    assert.equal(auditRows(db, "CATEGORY_RENAMED").length, 1);
    assert.equal(auditRows(db, "SUPPLIER_RENAMED").length, 1);
    assert.equal(auditRows(db, "BARCODE_CHANGED").length, 1);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-02.02: barcode duplikat ditolak oleh constraint DB dan service; nol awal dipertahankan", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const productA = service.createProduct(admin, {
      categoryId: 1,
      sku: "SKU-A",
      name: "Produk Barcode A",
      priceRp: 2500,
      barcodes: ["00123"],
    });
    const productB = service.createProduct(admin, {
      categoryId: 1,
      sku: "SKU-B",
      name: "Produk Barcode B",
      priceRp: 3000,
    });

    // Constraint DB menjadi pertahanan terakhir, bukan hanya validasi service.
    assert.throws(
      () =>
        db
          .prepare("INSERT INTO product_barcodes (barcode, product_id) VALUES (?, ?)")
          .run("00123", productB.id),
      /UNIQUE constraint failed: product_barcodes\.barcode/,
    );

    assert.throws(
      () => service.addBarcode(admin, productB.id, "00123"),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_BARCODE", "barcode"),
    );

    // Produk baru dengan barcode duplikat harus rollback utuh, bukan menyisakan produk yatim.
    const before = tableCounts(db);
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: 1,
          sku: "SKU-C",
          name: "Produk Barcode Duplikat",
          priceRp: 1000,
          barcodes: ["00123"],
        }),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_BARCODE"),
    );
    assert.deepEqual(tableCounts(db), before);

    // Duplikat di dalam satu permintaan ditolak sebelum menyentuh database.
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: 1,
          sku: "SKU-D",
          name: "Barcode Ganda Internal",
          priceRp: 1000,
          barcodes: ["00123", "00123"],
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "barcodes"),
    );

    // Nol awal tidak boleh dipotong/dinormalisasi menjadi angka.
    const scanned = service.findByBarcode(cashier, "00123");
    assert.equal(scanned?.id, productA.id);
    assert.deepEqual(scanned?.barcodes, ["00123"]);
    assert.equal(service.findByBarcode(cashier, "123"), null);

    // AC-02.02: selama X masih dipakai produk A (walau nonaktif), X tidak bisa
    // dipasang ke produk lain dan scan tetap mengarah ke produk A.
    service.updateProduct(admin, productA.id, { active: false });
    assert.throws(
      () => service.addBarcode(admin, productB.id, "00123"),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_BARCODE"),
    );
    assert.equal(service.findByBarcode(cashier, "00123"), null);

    service.updateProduct(admin, productA.id, { active: true });
    const afterReactivate = service.findByBarcode(cashier, "00123");
    assert.equal(afterReactivate?.id, productA.id);
    assert.equal(afterReactivate?.active, true);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-02.02/AC-03.01: lookup hanya produk aktif; nonaktif, kode asing, dan includeInactive CASHIER ditolak", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const inactive = service.createProduct(admin, {
      categoryId: 1,
      sku: "SKU-OFF",
      name: "Produk Nonaktif Uji",
      priceRp: 1500,
      barcodes: ["00999888"],
    });
    const active = service.createProduct(admin, {
      categoryId: 1,
      sku: "SKU-ON",
      name: "Produk Aktif Uji",
      priceRp: 2000,
      barcodes: ["00777"],
    });
    service.updateProduct(admin, inactive.id, { active: false });

    // Scan kode valid milik produk nonaktif tidak boleh menambah item.
    assert.equal(service.findByBarcode(cashier, "00999888"), null);
    // Kode tak dikenal juga null, bukan melempar error ke keranjang.
    assert.equal(service.findByBarcode(cashier, "TIDAK-ADA"), null);
    // Pencarian manual hanya menampilkan produk aktif.
    assert.deepEqual(
      service.listProducts(cashier, { query: "Uji" }).map((row) => row.sku),
      ["SKU-ON"],
    );
    assert.throws(
      () => service.getProduct(cashier, inactive.id),
      (error: unknown) => isCatalogError(error, NotFoundError, "NOT_FOUND"),
    );
    assert.throws(
      () => service.listProducts(cashier, { query: "Produk", includeInactive: true }),
      (error: unknown) => isCatalogError(error, ForbiddenError, "FORBIDDEN"),
    );

    // ADMIN tetap dapat mengelola produk nonaktif.
    const adminView = service.findByBarcode(admin, "00999888", { includeInactive: true });
    assert.equal(adminView?.id, inactive.id);
    assert.equal(adminView?.active, false);
    assert.deepEqual(
      service.listProducts(admin, { query: "Uji", includeInactive: true }).map((row) => row.sku).sort(),
      ["SKU-OFF", "SKU-ON"],
    );
    assert.equal(service.getProduct(admin, inactive.id, { includeInactive: true }).active, false);
    assert.equal(service.findByBarcode(cashier, "00777")?.id, active.id);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-02.03: perubahan harga hanya mengubah master + audit, snapshot penjualan tetap", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    insertSaleFixture(db);
    const saleBefore = {
      ...(db.prepare("SELECT * FROM sales WHERE id = 20").get() as Record<string, unknown>),
    };
    const itemBefore = {
      ...(db.prepare("SELECT * FROM sale_items WHERE sale_id = 20").get() as Record<string, unknown>),
    };
    assert.equal(itemBefore.unit_price_rp, 2500);
    assert.equal(itemBefore.line_total_rp, 5000);

    const updated = service.updateProduct(admin, 1, { priceRp: 3000 });
    assert.equal(updated.priceRp, 3000);

    // Riwayat penjualan tidak boleh ikut berubah.
    assert.deepEqual(
      { ...(db.prepare("SELECT * FROM sales WHERE id = 20").get() as Record<string, unknown>) },
      saleBefore,
    );
    assert.deepEqual(
      {
        ...(db.prepare("SELECT * FROM sale_items WHERE sale_id = 20").get() as Record<string, unknown>),
      },
      itemBefore,
    );

    // Keranjang baru memakai harga master yang baru.
    const lookup = service.listProducts(cashier, { query: "Fixture Produk" });
    assert.equal(lookup[0]?.priceRp, 3000);

    const priceAudit = auditRows(db, "PRICE_CHANGED");
    assert.equal(priceAudit.length, 1);
    assert.equal(priceAudit[0]?.actor_id, 1);
    assert.equal(priceAudit[0]?.entity_type, "products");
    assert.equal(priceAudit[0]?.entity_id, "1");
    assert.equal(priceAudit[0]?.created_at_ms, FIXED_NOW);
    const details = JSON.parse(String(priceAudit[0]?.details)) as Record<string, unknown>;
    assert.equal(details.oldPriceRp, 2500);
    assert.equal(details.newPriceRp, 3000);
    assert.equal(details.sku, "FX-001");

    // Harga tidak berubah = tidak ada audit palsu.
    service.updateProduct(admin, 1, { priceRp: 3000 });
    assert.equal(auditRows(db, "PRICE_CHANGED").length, 1);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Otorisasi: CASHIER ditolak 403 tanpa perubahan data; aktor nonaktif/basi ditolak 401", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const before = tableCounts(db);
    const writeOperations: Array<[string, () => unknown]> = [
      ["createCategory", () => service.createCategory(cashier, { name: "Kasir Tidak Boleh" })],
      ["renameCategory", () => service.renameCategory(cashier, 1, { name: "Kasir Tidak Boleh" })],
      ["createSupplier", () => service.createSupplier(cashier, { name: "Kasir Tidak Boleh" })],
      ["renameSupplier", () => service.renameSupplier(cashier, 1, { name: "Kasir Tidak Boleh" })],
      [
        "createProduct",
        () =>
          service.createProduct(cashier, {
            categoryId: 1,
            sku: "SKU-KASIR",
            name: "Dibuat Kasir",
            priceRp: 1000,
          }),
      ],
      ["updateProduct", () => service.updateProduct(cashier, 1, { priceRp: 1 })],
      ["setProductSuppliers", () => service.setProductSuppliers(cashier, 1, [])],
      ["addBarcode", () => service.addBarcode(cashier, 1, "00123")],
      ["removeBarcode", () => service.removeBarcode(cashier, 1, "00123")],
    ];

    for (const [name, operation] of writeOperations) {
      const error = catchError(operation);
      assert.equal(
        isCatalogError(error, ForbiddenError, "FORBIDDEN"),
        true,
        `${name} harus ditolak untuk CASHIER`,
      );
      assert.equal((error as ForbiddenError).httpStatus, 403, `${name} harus memetakan ke HTTP 403`);
    }
    assert.deepEqual(tableCounts(db), before, "penolakan role tidak boleh mengubah data");

    // ADMIN dapat menulis (kontrol positif agar tes tidak lulus karena semua ditolak).
    service.createCategory(admin, { name: "Kategori Kontrol" });
    const beforeSpoof = tableCounts(db);

    // Actor harus berasal dari sesi/akun yang valid, bukan body request.
    assert.throws(
      () => service.createCategory({ userId: 999, role: "ADMIN" }, { name: "Hantu" }),
      (error: unknown) => isCatalogError(error, SessionInvalidError, "SESSION_INVALID"),
    );
    assert.throws(
      () => service.createCategory({ userId: 0, role: "ADMIN" }, { name: "Nol" }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "actor.userId"),
    );
    assert.throws(
      () =>
        service.createCategory(
          { userId: 1, role: "SUPERVISOR" } as unknown as Actor,
          { name: "Role Asing" },
        ),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "actor.role"),
    );

    // Role dari objek actor tidak boleh dipercaya: harus sama dengan role tersimpan.
    const spoofedAdmin: Actor = { userId: fixtureIds().cashierId, role: "ADMIN" };
    assert.throws(
      () => service.listProducts(spoofedAdmin, { includeInactive: true }),
      (error: unknown) => isCatalogError(error, SessionInvalidError, "SESSION_INVALID"),
    );
    assert.throws(
      () => service.createCategory(spoofedAdmin, { name: "Kategori Palsu" }),
      (error: unknown) => isCatalogError(error, SessionInvalidError, "SESSION_INVALID"),
    );
    assert.deepEqual(tableCounts(db), beforeSpoof, "actor palsu tidak boleh mengubah data");

    db.prepare("UPDATE users SET active = 0 WHERE id = 1").run();
    assert.throws(
      () => service.createCategory(admin, { name: "Akun Nonaktif" }),
      (error: unknown) => isCatalogError(error, SessionInvalidError, "SESSION_INVALID"),
    );
    assert.throws(
      () => service.listProducts(admin, {}),
      (error: unknown) => isCatalogError(error, SessionInvalidError, "SESSION_INVALID"),
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Audit atomik: kegagalan audit membatalkan perubahan domain; event di luar daftar ditolak", () => {
  const { database, db, service } = setup({ now: () => -1 });
  try {
    const admin: Actor = { userId: fixtureIds().adminId, role: "ADMIN" };
    const before = tableCounts(db);

    assert.throws(
      () => service.createCategory(admin, { name: "Kategori Gagal Audit" }),
      /CHECK constraint failed|NOT NULL constraint failed/,
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: 1,
          sku: "SKU-AUDIT-FAIL",
          name: "Produk Gagal Audit",
          priceRp: 1000,
          barcodes: ["00555"],
        }),
      /CHECK constraint failed|NOT NULL constraint failed/,
    );
    assert.deepEqual(tableCounts(db), before, "tidak boleh ada mutasi tanpa audit");

    assert.throws(
      () =>
        writeAudit(db, {
          actorId: fixtureIds().adminId,
          action: "DELETE_EVERYTHING" as never,
          entityType: "products",
          entityId: 1,
          details: {},
          nowMs: FIXED_NOW,
        }),
      /Event audit tidak terdaftar/,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("Pemeliharaan barcode/supplier, pencarian manual, escape LIKE, dan limit", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const product = service.createProduct(admin, {
      categoryId: 1,
      sku: "SKU-MAINT",
      name: "Produk Pemeliharaan",
      priceRp: 4500,
      barcodes: ["0001"],
    });
    const supplier = service.createSupplier(admin, { name: "Supplier Pemeliharaan" });

    const withBarcode = service.addBarcode(admin, product.id, "0002");
    assert.deepEqual(withBarcode.barcodes, ["0001", "0002"]);
    assert.equal(auditRows(db, "BARCODE_CHANGED").filter((row) => row.entity_id === String(product.id)).length, 2);

    const removed = service.removeBarcode(admin, product.id, "0002");
    assert.deepEqual(removed.barcodes, ["0001"]);
    assert.throws(
      () => service.removeBarcode(admin, product.id, "0002"),
      (error: unknown) => isCatalogError(error, NotFoundError, "NOT_FOUND"),
    );

    const linked = service.setProductSuppliers(admin, product.id, [supplier.id]);
    assert.deepEqual(linked.supplierIds, [supplier.id]);
    assert.deepEqual(service.setProductSuppliers(admin, product.id, []).supplierIds, []);

    // Pencarian SKU case-insensitive dan aman terhadap wildcard LIKE.
    assert.equal(service.listProducts(cashier, { query: "sku-maint" }).length, 1);
    // query non-string harus 422, bukan TypeError; string kosong/spasi = tanpa filter.
    assert.throws(
      () => service.listProducts(cashier, { query: 123 as unknown as string }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "query"),
    );
    assert.equal(service.listProducts(cashier, { query: "   " }).length > 0, true);
    service.createProduct(admin, {
      categoryId: 1,
      sku: "SKU-PERSEN",
      name: "Diskon 100%",
      priceRp: 100,
    });
    assert.deepEqual(
      service.listProducts(cashier, { query: "100%" }).map((row) => row.sku),
      ["SKU-PERSEN"],
    );
    assert.deepEqual(
      service.listProducts(cashier, { query: "%" }).map((row) => row.sku),
      ["SKU-PERSEN"],
    );

    assert.throws(
      () => service.listProducts(cashier, { limit: 0 }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "limit"),
    );
    assert.throws(
      () => service.listProducts(cashier, { limit: 1.5 }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "limit"),
    );
    // limit di atas batas dipotong ke 100, bukan error.
    assert.equal(service.listProducts(cashier, { limit: 500 }).length <= 100, true);

    assert.throws(
      () => service.listProducts(cashier, { offset: -1 }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "offset"),
    );
    const page1 = service.listProducts(cashier, { limit: 2, offset: 0 });
    const page2 = service.listProducts(cashier, { limit: 2, offset: 2 });
    assert.equal(page1.length, 2);
    assert.equal(page2.length >= 1, true);
    assert.equal(
      page1.some((row) => page2.some((other) => other.id === row.id)),
      false,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("BUG-239: pencarian produk di backend juga mencocokkan nama kategori secara case-insensitive", () => {
  const { database, db, service, admin } = setup();
  try {
    const minuman = service.createCategory(admin, { name: "Minuman Dingin" });
    const makanan = service.createCategory(admin, { name: "Makanan Ringan" });
    service.createProduct(admin, {
      sku: "CAT-001",
      name: "Teh Melati",
      priceRp: 4000,
      categoryId: minuman.id,
      barcodes: [],
    });
    service.createProduct(admin, {
      sku: "CAT-002",
      name: "Keripik Kentang",
      priceRp: 6000,
      categoryId: makanan.id,
      barcodes: [],
    });

    const found = service.listProducts(admin, { query: "minuman", includeInactive: true });
    assert.deepEqual(
      found.map((item) => item.sku),
      ["CAT-001"],
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("BUG-243: pencarian query di backend juga mencocokkan sebagian barcode", () => {
  const { database, db, service, admin } = setup();
  try {
    const kategori = service.createCategory(admin, { name: "ATK" });
    service.createProduct(admin, {
      sku: "ATK-001",
      name: "Pulpen Hitam",
      priceRp: 3500,
      categoryId: kategori.id,
      barcodes: ["8991234567890"],
    });
    service.createProduct(admin, {
      sku: "ATK-002",
      name: "Pensil 2B",
      priceRp: 2500,
      categoryId: kategori.id,
      barcodes: ["8990000000001"],
    });

    const found = service.listProducts(admin, { query: "45678", includeInactive: true });
    assert.deepEqual(
      found.map((item) => item.sku),
      ["ATK-001"],
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017/035: backfill BASE nonaktif, validasi rasio/identitas, dan belum ada aktivasi implisit", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    // Produk yang dibuat sesudah migrasi tidak mendapat identitas implisit; backfill
    // produk lama dibuktikan pada tes migrasi 0006.
    assert.deepEqual(service.listSaleIdentities(admin, 1, { includeInactive: true }), []);
    assert.deepEqual(service.listSaleIdentities(cashier, 1), []);
    assert.throws(
      () => service.listSaleIdentities(cashier, 1, { includeInactive: true }),
      (error: unknown) => isCatalogError(error, ForbiddenError, "FORBIDDEN"),
    );

    const countIdentities = (): number =>
      Number(
        (db.prepare("SELECT COUNT(*) AS total FROM sale_identities").get() as { total: number })
          .total,
      );
    const before = countIdentities();

    assert.throws(
      () =>
        service.createSaleIdentity(cashier, {
          productId: 1,
          kind: "UNIT",
          code: "UJI-CASHIER",
          label: "Satuan Uji",
          baseNum: 2,
          baseDen: 1,
        }),
      (error: unknown) => isCatalogError(error, ForbiddenError, "FORBIDDEN"),
    );

    // Rasio nol/negatif/pecahan, satuan dasar non-1/1, dan kind asing ditolak.
    const invalidInputs: Array<[Record<string, unknown>, string]> = [
      [{ productId: 1, kind: "UNIT", code: "R-0", label: "Rasio Nol", baseNum: 0, baseDen: 1 }, "baseNum"],
      [{ productId: 1, kind: "UNIT", code: "R-NEG", label: "Rasio Negatif", baseNum: -1, baseDen: 1 }, "baseNum"],
      [{ productId: 1, kind: "UNIT", code: "R-DEN0", label: "Penyebut Nol", baseNum: 1, baseDen: 0 }, "baseDen"],
      [{ productId: 1, kind: "UNIT", code: "R-DENNEG", label: "Penyebut Negatif", baseNum: 1, baseDen: -2 }, "baseDen"],
      [{ productId: 1, kind: "UNIT", code: "R-FRAC", label: "Rasio Pecahan", baseNum: 1.5, baseDen: 1 }, "baseNum"],
      [{ productId: 1, kind: "UNIT", code: "R-MISS", label: "Rasio Hilang" }, "baseNum"],
      [{ productId: 1, kind: "BASE", code: "B-RATIO", label: "Base Bukan 1/1", baseNum: 2, baseDen: 1 }, "baseNum"],
      [{ productId: 1, kind: "PACKAGE", code: "P-RATIO", label: "Paket Bukan 1/1", baseNum: 1, baseDen: 2 }, "baseNum"],
      [{ productId: 1, kind: "BUNDLE", code: "K-ASING", label: "Kind Asing" }, "kind"],
    ];
    for (const [input, field] of invalidInputs) {
      assert.throws(
        () => service.createSaleIdentity(admin, input as never),
        (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", field),
        `Input ${String(input.code)} seharusnya ditolak pada ${field}`,
      );
    }
    assert.equal(countIdentities(), before);

    // Fixture sintetis 3/2 hanya menguji normalisasi rasional (gcd=1), bukan SOP toko.
    const unit = service.createSaleIdentity(admin, {
      productId: 1,
      kind: "UNIT",
      code: "UJI-UNIT",
      label: "Satuan Uji Sintetis",
      baseNum: 6,
      baseDen: 4,
    });
    assert.equal(unit.kind, "UNIT");
    assert.equal(unit.baseNum, 3);
    assert.equal(unit.baseDen, 2);
    assert.equal(unit.active, false);
    assert.equal(unit.ratioStatus, "UNVERIFIED");
    assert.equal(unit.version, 1);

    assert.throws(
      () =>
        service.createSaleIdentity(admin, {
          productId: 1,
          kind: "VARIANT",
          code: "UJI-UNIT",
          label: "Varian Kode Ganda",
          baseNum: 1,
          baseDen: 1,
        }),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_SKU", "code"),
    );

    // Rasio belum disahkan tidak boleh diaktifkan langsung di DB (CHECK constraint).
    assert.throws(
      () => db.prepare("UPDATE sale_identities SET active = 1 WHERE id = ?").run(unit.id),
      /CHECK constraint failed/,
    );
    assert.throws(
      () =>
        db.prepare(
          `INSERT INTO sale_identities (
             product_id, kind, code, label, base_num, base_den, active, ratio_status, version
           ) VALUES (1, 'UNIT', 'DB-RATIO-0', 'Rasio DB Nol', 0, 1, 0, 'UNVERIFIED', 1)`,
        ).run(),
      /CHECK constraint failed/,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017 NEG-01: barcode unik lintas satuan/varian/paket/produk lama; nol awal dipertahankan", () => {
  const { database, db, service, admin } = setup();
  try {
    const variantProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "BC-VAR-P",
      name: "Produk Varian Barcode",
      priceRp: 0,
      barcodes: [],
    });
    const packageProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "BC-PKG-P",
      name: "Produk Paket Barcode",
      priceRp: 0,
      barcodes: [],
    });
    const unit = service.createSaleIdentity(admin, {
      productId: 1,
      kind: "UNIT",
      code: "BC-U1",
      label: "Satuan Barcode",
      baseNum: 2,
      baseDen: 1,
    });
    const variant = service.createSaleIdentity(admin, {
      productId: variantProduct.id,
      kind: "VARIANT",
      code: "BC-V1",
      label: "Varian Barcode",
      baseNum: 1,
      baseDen: 1,
    });
    const pkg = service.createSaleIdentity(admin, {
      productId: packageProduct.id,
      kind: "PACKAGE",
      code: "BC-P1",
      label: "Paket Barcode",
    });

    const withBarcode = service.addIdentityBarcode(admin, unit.id, "000123456");
    assert.deepEqual(withBarcode.barcodes, ["000123456"]);
    assert.deepEqual(
      service.listIdentityBarcodes(admin, unit.id, { includeInactive: true }),
      ["000123456"],
    );
    const scanned = service.lookupSaleIdentityByBarcode(admin, "000123456", {
      includeInactive: true,
    });
    assert.equal(scanned?.id, unit.id);
    assert.equal(scanned?.productId, 1);
    assert.equal(scanned?.kind, "UNIT");
    // Tanpa nol awal bukan kecocokan fallback; identitas nonaktif tidak terbaca default.
    assert.equal(
      service.lookupSaleIdentityByBarcode(admin, "123456", { includeInactive: true }),
      null,
    );
    assert.equal(service.lookupSaleIdentityByBarcode(admin, "000123456"), null);

    // Duplikat lintas identitas (unit/varian/paket) ditolak tanpa perubahan data.
    for (const target of [variant, pkg]) {
      assert.throws(
        () => service.addIdentityBarcode(admin, target.id, "000123456"),
        (error: unknown) =>
          isCatalogError(error, ConflictError, "DUPLICATE_BARCODE", "barcode"),
      );
    }

    // Barcode legacy produk dan registry identitas saling menolak tabrakan.
    service.addBarcode(admin, 1, "000999");
    assert.throws(
      () => service.addIdentityBarcode(admin, variant.id, "000999"),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_BARCODE", "barcode"),
    );
    assert.throws(
      () => service.addBarcode(admin, 1, "000123456"),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_BARCODE", "barcode"),
    );
    assert.throws(
      () =>
        service.createProduct(admin, {
          categoryId: 1,
          sku: "BC-COLLIDE",
          name: "Produk Barcode Ganda",
          priceRp: 1000,
          barcodes: ["000123456"],
        }),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_BARCODE", "barcodes"),
    );
    assert.equal(
      db.prepare("SELECT 1 AS found FROM products WHERE sku = 'BC-COLLIDE'").get(),
      undefined,
    );
    assert.throws(
      () => service.addIdentityBarcode(admin, variant.id, 123 as unknown as string),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "barcode"),
    );

    const identityBarcodes = db
      .prepare("SELECT barcode, identity_id FROM identity_barcodes ORDER BY barcode")
      .all() as Array<{ barcode: string; identity_id: number }>;
    assert.deepEqual(
      identityBarcodes.map((row) => ({ barcode: row.barcode, identityId: row.identity_id })),
      [{ barcode: "000123456", identityId: unit.id }],
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017/037/041: harga per identitas berversi waktu, scan snapshot, dan harga produk lama tetap", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const variantProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "PRC-VAR",
      name: "Varian Harga",
      priceRp: 0,
      barcodes: [],
    });
    const unit = service.createSaleIdentity(admin, {
      productId: 1,
      kind: "UNIT",
      code: "PRC-U1",
      label: "Satuan Harga Uji",
      baseNum: 3,
      baseDen: 2,
    });
    const variant = service.createSaleIdentity(admin, {
      productId: variantProduct.id,
      kind: "VARIANT",
      code: "PRC-V1",
      label: "Varian Harga Uji",
      baseNum: 1,
      baseDen: 1,
    });
    service.addIdentityBarcode(admin, unit.id, "000777");
    service.addIdentityBarcode(admin, variant.id, "000778");

    assert.throws(
      () =>
        service.addIdentityPrice(cashier, unit.id, {
          priceRp: 4000,
          effectiveAtMs: FIXED_NOW + 100,
          reason: "uji otorisasi",
        }),
      (error: unknown) => isCatalogError(error, ForbiddenError, "FORBIDDEN"),
    );
    assert.throws(
      () =>
        service.addIdentityPrice(admin, unit.id, {
          priceRp: -1,
          effectiveAtMs: FIXED_NOW + 100,
          reason: "uji harga negatif",
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "priceRp"),
    );
    assert.throws(
      () =>
        service.addIdentityPrice(admin, unit.id, {
          priceRp: 1000.5,
          effectiveAtMs: FIXED_NOW + 100,
          reason: "uji harga pecahan",
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "priceRp"),
    );

    // Fixture harga sintetis untuk menguji versi waktu, bukan usulan harga toko.
    const first = service.addIdentityPrice(admin, unit.id, {
      priceRp: 4000,
      effectiveAtMs: FIXED_NOW + 100,
      reason: "harga uji sintetis v1",
    });
    const second = service.addIdentityPrice(admin, unit.id, {
      priceRp: 4500,
      effectiveAtMs: FIXED_NOW + 200,
      reason: "harga uji sintetis v2",
    });
    assert.equal(first.priceRp, 4000);
    assert.equal(second.priceRp, 4500);
    assert.equal(second.changedBy, 1);
    assert.throws(
      () =>
        service.addIdentityPrice(admin, unit.id, {
          priceRp: 4600,
          effectiveAtMs: FIXED_NOW + 100,
          reason: "duplikat waktu efektif",
        }),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_SKU", "effectiveAtMs"),
    );
    assert.equal(
      Number((db.prepare("SELECT COUNT(*) AS total FROM identity_prices").get() as { total: number }).total),
      2,
    );

    assert.equal(
      service.getIdentityPrice(admin, unit.id, { atMs: FIXED_NOW + 50, includeInactive: true }),
      null,
    );
    assert.equal(
      service.getIdentityPrice(admin, unit.id, { atMs: FIXED_NOW + 150, includeInactive: true })
        ?.priceRp,
      4000,
    );
    assert.equal(
      service.getIdentityPrice(admin, unit.id, { atMs: FIXED_NOW + 250, includeInactive: true })
        ?.priceRp,
      4500,
    );

    assert.equal(service.lookupSaleIdentityByBarcode(admin, "000777"), null);
    const snapshot = service.lookupSaleIdentityByBarcode(admin, "000777", {
      includeInactive: true,
      atMs: FIXED_NOW + 150,
    });
    assert.equal(snapshot?.id, unit.id);
    assert.equal(snapshot?.priceRp, 4000);
    assert.equal(snapshot?.priceEffectiveAtMs, FIXED_NOW + 100);
    assert.deepEqual(snapshot?.barcodes, ["000777"]);

    // Varian memiliki identitas dan harga sendiri, tidak menyamakan produk/unit lain.
    service.addIdentityPrice(admin, variant.id, {
      priceRp: 6100,
      effectiveAtMs: FIXED_NOW + 150,
      reason: "harga varian uji sintetis",
    });
    assert.equal(
      service.getIdentityPrice(admin, variant.id, {
        atMs: FIXED_NOW + 150,
        includeInactive: true,
      })?.priceRp,
      6100,
    );
    assert.equal(service.getProduct(admin, 1).priceRp, 2500);
    assert.equal(service.getProduct(admin, variantProduct.id).priceRp, 0);

    // Fixture uji mensimulasikan status disahkan; layanan tidak menyediakan aktivasi.
    db.prepare(
      "UPDATE sale_identities SET ratio_status = 'APPROVED', active = 1 WHERE id = ?",
    ).run(unit.id);
    const cashierSnapshot = service.lookupSaleIdentityByBarcode(cashier, "000777", {
      atMs: FIXED_NOW + 250,
    });
    assert.equal(cashierSnapshot?.id, unit.id);
    assert.equal(cashierSnapshot?.priceRp, 4500);
    assert.equal(cashierSnapshot?.priceEffectiveAtMs, FIXED_NOW + 200);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017/039/041: paket berversi, kode unik, cegah siklus, dan varian dibedakan dari unit", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const variantProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "PK-VAR-P",
      name: "Produk Varian Paket",
      priceRp: 0,
      barcodes: [],
    });
    const packageProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "PK-PKG-P",
      name: "Produk Paket Utama",
      priceRp: 0,
      barcodes: [],
    });
    const nestedProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "PK-NEST-P",
      name: "Produk Paket Lain",
      priceRp: 0,
      barcodes: [],
    });
    const variant = service.createSaleIdentity(admin, {
      productId: variantProduct.id,
      kind: "VARIANT",
      code: "PK-V1",
      label: "Varian Paket Uji",
      baseNum: 1,
      baseDen: 1,
    });
    const pkg = service.createSaleIdentity(admin, {
      productId: packageProduct.id,
      kind: "PACKAGE",
      code: "PK-P1",
      label: "Paket Uji",
    });
    const nested = service.createSaleIdentity(admin, {
      productId: nestedProduct.id,
      kind: "PACKAGE",
      code: "PK-P2",
      label: "Paket Lain Uji",
    });
    assert.equal(variant.kind, "VARIANT");
    assert.equal(pkg.kind, "PACKAGE");
    assert.equal(pkg.active, false);
    assert.equal(pkg.ratioStatus, "UNVERIFIED");

    assert.throws(
      () =>
        service.createSaleIdentity(admin, {
          productId: variantProduct.id,
          kind: "UNIT",
          code: "PK-P1",
          label: "Kode Paket Ganda",
          baseNum: 2,
          baseDen: 1,
        }),
      (error: unknown) => isCatalogError(error, ConflictError, "DUPLICATE_SKU", "code"),
    );

    service.addIdentityBarcode(admin, pkg.id, "PKG-000001");
    service.addIdentityBarcode(admin, variant.id, "VAR-000001");
    assert.equal(
      service.lookupSaleIdentityByBarcode(admin, "PKG-000001", { includeInactive: true })?.kind,
      "PACKAGE",
    );
    assert.equal(
      service.lookupSaleIdentityByBarcode(admin, "VAR-000001", { includeInactive: true })?.kind,
      "VARIANT",
    );
    // Kode paket/varian tidak tertukar dengan lookup barcode produk lama.
    assert.equal(service.findByBarcode(admin, "PKG-000001"), null);
    assert.equal(service.findByBarcode(admin, "VAR-000001"), null);

    assert.throws(
      () =>
        service.createPackageComposition(cashier, pkg.id, [
          { componentProductId: 1, qtyBase: 1 },
        ]),
      (error: unknown) => isCatalogError(error, ForbiddenError, "FORBIDDEN"),
    );
    assert.throws(
      () =>
        service.createPackageComposition(admin, variant.id, [
          { componentProductId: 1, qtyBase: 1 },
        ]),
      (error: unknown) =>
        isCatalogError(error, ValidationError, "VALIDATION_ERROR", "packageIdentityId"),
    );
    assert.throws(
      () => service.createPackageComposition(admin, pkg.id, []),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "components"),
    );
    assert.throws(
      () =>
        service.createPackageComposition(admin, pkg.id, [
          { componentProductId: 1, qtyBase: 2 },
          { componentProductId: 1, qtyBase: 3 },
        ]),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "components"),
    );
    for (const qtyBase of [0, -1, 1.5]) {
      assert.throws(
        () =>
          service.createPackageComposition(admin, pkg.id, [
            { componentProductId: 1, qtyBase },
          ]),
        (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "qtyBase"),
      );
    }
    // Siklus diri, paket bersarang, dan produk komponen hilang ditolak.
    assert.throws(
      () =>
        service.createPackageComposition(admin, pkg.id, [
          { componentProductId: packageProduct.id, qtyBase: 1 },
        ]),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "components"),
    );
    assert.throws(
      () =>
        service.createPackageComposition(admin, pkg.id, [
          { componentProductId: nestedProduct.id, qtyBase: 1 },
        ]),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "components"),
    );
    assert.throws(
      () =>
        service.createPackageComposition(admin, pkg.id, [
          { componentProductId: 9999, qtyBase: 1 },
        ]),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "components"),
    );

    // Komposisi sintetis untuk menguji versi dan urutan komponen, bukan SOP paket toko.
    const version1 = service.createPackageComposition(admin, pkg.id, [
      { componentProductId: 2, qtyBase: 3 },
      { componentProductId: 1, qtyBase: 2 },
    ]);
    assert.deepEqual(version1, {
      packageIdentityId: pkg.id,
      version: 1,
      components: [
        { componentProductId: 1, qtyBase: 2 },
        { componentProductId: 2, qtyBase: 3 },
      ],
    });
    assert.throws(
      () => service.getPackageComposition(admin, pkg.id),
      (error: unknown) => isCatalogError(error, NotFoundError, "NOT_FOUND"),
    );
    assert.deepEqual(
      service.getPackageComposition(admin, pkg.id, undefined, { includeInactive: true }),
      version1,
    );
    assert.throws(
      () => service.getPackageComposition(admin, variant.id, undefined, { includeInactive: true }),
      (error: unknown) =>
        isCatalogError(error, ValidationError, "VALIDATION_ERROR", "packageIdentityId"),
    );

    const version2 = service.createPackageComposition(admin, pkg.id, [
      { componentProductId: 1, qtyBase: 5 },
    ]);
    assert.equal(version2.version, 2);
    assert.deepEqual(
      service.getPackageComposition(admin, pkg.id, undefined, { includeInactive: true }),
      version2,
    );
    assert.deepEqual(
      service.getPackageComposition(admin, pkg.id, 1, { includeInactive: true }),
      version1,
    );

    // Varian dan unit tetap terdaftar sebagai kind berbeda pada produk masing-masing.
    assert.deepEqual(
      service
        .listSaleIdentities(admin, variantProduct.id, { includeInactive: true })
        .map((identity) => identity.kind),
      ["VARIANT"],
    );
    assert.deepEqual(
      service
        .listSaleIdentities(admin, packageProduct.id, { includeInactive: true })
        .map((identity) => identity.kind),
      ["PACKAGE"],
    );
    assert.equal(nested.kind, "PACKAGE");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017 review: produk yang sudah menjadi komponen paket ditolak dibuat PACKAGE, UNIT tetap boleh", () => {
  const { database, db, service, admin } = setup();
  try {
    const componentProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "RV-COMP-P",
      name: "Produk Komponen Review",
      priceRp: 1000,
      barcodes: [],
    });
    const packageProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "RV-PKG-P",
      name: "Produk Paket Review",
      priceRp: 0,
      barcodes: [],
    });
    const pkg = service.createSaleIdentity(admin, {
      productId: packageProduct.id,
      kind: "PACKAGE",
      code: "RV-PKG",
      label: "Paket Review",
    });
    service.createPackageComposition(admin, pkg.id, [
      { componentProductId: componentProduct.id, qtyBase: 2 },
    ]);
    const countBefore = Number(
      (db.prepare("SELECT COUNT(*) AS total FROM sale_identities").get() as { total: number })
        .total,
    );
    assert.throws(
      () =>
        service.createSaleIdentity(admin, {
          productId: componentProduct.id,
          kind: "PACKAGE",
          code: "RV-PKG-COMP",
          label: "Paket Produk Komponen",
        }),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "productId"),
    );
    assert.equal(
      Number(
        (db.prepare("SELECT COUNT(*) AS total FROM sale_identities").get() as { total: number })
          .total,
      ),
      countBefore,
    );

    const unit = service.createSaleIdentity(admin, {
      productId: componentProduct.id,
      kind: "UNIT",
      code: "RV-UNIT-COMP",
      label: "Unit Produk Komponen",
      baseNum: 2,
      baseDen: 1,
    });
    assert.equal(unit.kind, "UNIT");
    assert.equal(unit.active, false);
    assert.equal(unit.ratioStatus, "UNVERIFIED");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017 review: produk nonaktif menghentikan lookup identitas kandidat dan akses barcode/harga kasir", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const unit = service.createSaleIdentity(admin, {
      productId: 1,
      kind: "UNIT",
      code: "RV-OFF-UNIT",
      label: "Unit Nonaktif Review",
      baseNum: 2,
      baseDen: 1,
    });
    service.addIdentityBarcode(admin, unit.id, "000555");
    service.addIdentityPrice(admin, unit.id, {
      priceRp: 3000,
      effectiveAtMs: FIXED_NOW,
      reason: "harga uji produk nonaktif",
    });
    db.prepare(
      "UPDATE sale_identities SET ratio_status = 'APPROVED', active = 1 WHERE id = ?",
    ).run(unit.id);
    assert.equal(service.lookupSaleIdentityByBarcode(cashier, "000555")?.id, unit.id);
    assert.equal(
      service.getIdentityPrice(cashier, unit.id, { atMs: FIXED_NOW })?.priceRp,
      3000,
    );

    service.updateProduct(admin, 1, { active: false });
    assert.equal(service.lookupSaleIdentityByBarcode(cashier, "000555"), null);
    assert.equal(service.lookupSaleIdentityByBarcode(admin, "000555"), null);
    assert.equal(
      service.lookupSaleIdentityByBarcode(admin, "000555", { includeInactive: true })?.id,
      unit.id,
    );
    assert.deepEqual(service.listSaleIdentities(cashier, 1), []);
    assert.deepEqual(
      service
        .listSaleIdentities(admin, 1, { includeInactive: true })
        .map((identity) => identity.id),
      [unit.id],
    );
    assert.throws(
      () => service.listIdentityBarcodes(cashier, unit.id),
      (error: unknown) => isCatalogError(error, NotFoundError, "NOT_FOUND"),
    );
    assert.throws(
      () => service.getIdentityPrice(cashier, unit.id, { atMs: FIXED_NOW }),
      (error: unknown) => isCatalogError(error, NotFoundError, "NOT_FOUND"),
    );
    assert.deepEqual(service.listIdentityBarcodes(admin, unit.id, { includeInactive: true }), [
      "000555",
    ]);

    service.updateProduct(admin, 1, { active: true });
    assert.equal(service.lookupSaleIdentityByBarcode(cashier, "000555")?.id, unit.id);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-017 review: persetujuan komposisi mengikat versi dan edit mencabut persetujuan", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const packageProduct = service.createProduct(admin, {
      categoryId: 1,
      sku: "RV-APPR-P",
      name: "Produk Paket Approval",
      priceRp: 0,
      barcodes: [],
    });
    const pkg = service.createSaleIdentity(admin, {
      productId: packageProduct.id,
      kind: "PACKAGE",
      code: "RV-APPR-PKG",
      label: "Paket Approval Review",
    });
    assert.throws(
      () => service.approvePackageComposition(cashier, pkg.id, 1),
      (error: unknown) => isCatalogError(error, ForbiddenError, "FORBIDDEN"),
    );
    assert.throws(
      () => service.approvePackageComposition(admin, pkg.id, 1),
      (error: unknown) => isCatalogError(error, NotFoundError, "NOT_FOUND"),
    );

    service.createPackageComposition(admin, pkg.id, [
      { componentProductId: 1, qtyBase: 2 },
    ]);
    const unit = service.createSaleIdentity(admin, {
      productId: 1,
      kind: "UNIT",
      code: "RV-APPR-UNIT",
      label: "Unit Bukan Paket",
      baseNum: 1,
      baseDen: 1,
    });
    assert.throws(
      () => service.approvePackageComposition(admin, unit.id, 1),
      (error: unknown) =>
        isCatalogError(error, ValidationError, "VALIDATION_ERROR", "packageIdentityId"),
    );
    assert.throws(
      () => service.approvePackageComposition(admin, pkg.id, 0),
      (error: unknown) => isCatalogError(error, ValidationError, "VALIDATION_ERROR", "version"),
    );

    const approved1 = service.approvePackageComposition(admin, pkg.id, 1);
    assert.deepEqual(
      {
        packageIdentityId: approved1.packageIdentityId,
        compositionVersion: approved1.compositionVersion,
        baseNum: approved1.baseNum,
        baseDen: approved1.baseDen,
        roundingPolicy: approved1.roundingPolicy,
        approvedBy: approved1.approvedBy,
        approvedAtMs: approved1.approvedAtMs,
      },
      {
        packageIdentityId: pkg.id,
        compositionVersion: 1,
        baseNum: 1,
        baseDen: 1,
        roundingPolicy: "EXACT",
        approvedBy: 1,
        approvedAtMs: FIXED_NOW,
      },
    );
    assert.deepEqual(
      service.getPackageCompositionApproval(admin, pkg.id, { includeInactive: true }),
      approved1,
    );

    service.createPackageComposition(admin, pkg.id, [
      { componentProductId: 1, qtyBase: 5 },
    ]);
    assert.equal(
      service.getPackageCompositionApproval(admin, pkg.id, { includeInactive: true }),
      null,
    );
    const approved2 = service.approvePackageComposition(admin, pkg.id, 2);
    assert.equal(approved2.compositionVersion, 2);
    assert.deepEqual(
      service.getPackageCompositionApproval(admin, pkg.id, { includeInactive: true }),
      approved2,
    );
    const reapproved1 = service.approvePackageComposition(admin, pkg.id, 1);
    assert.equal(reapproved1.compositionVersion, 1);
    assert.equal(
      auditRows(db, "PRODUCT_UPDATED").filter((row) =>
        String(row.details).includes("PACKAGE_COMPOSITION_APPROVED"),
      ).length,
      3,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-019 (V2-TASK-043/045/047/049/051 & NEG-02): markup/margin, pajak tervalidasi, proposal/approval harga, histori tetap, dan diskon", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    // V2-TASK-043: Simulasi markup vs margin (cost 2905, sell 3500 -> markup 20.48%, margin 17%) tanpa menyimpan
    const sim = service.simulateMarkupVsMargin(admin, { costRp: 2905, sellingPriceRp: 3500 });
    assert.equal(sim.diffRp, 595);
    assert.equal(sim.markupPct, 20.48);
    assert.equal(sim.marginPct, 17);
    assert.equal(sim.persisted, false);
    assert.equal(service.getProduct(admin, 1).priceRp, 2500);
    assert.throws(
      () => service.simulateMarkupVsMargin(admin, { costRp: 0, sellingPriceRp: 3500 }),
      ValidationError,
    );

    // V2-TASK-045: Perlakuan pajak wajib parameter tervalidasi, tidak hardcode 11%
    assert.throws(
      () =>
        service.configureTaxTreatment(admin, {
          code: "TAX-BAD",
          name: "Pajak Tanpa Tarif",
          taxMode: "EXCLUDED",
          roundingPolicy: "ROUND",
          version: 1,
          effectiveAtMs: FIXED_NOW,
        }),
      ValidationError,
    );
    const taxExcluded = service.configureTaxTreatment(admin, {
      code: "TAX-TEST",
      name: "Pajak Uji Sintetis",
      taxMode: "EXCLUDED",
      rateBps: 500,
      roundingPolicy: "CEIL",
      version: 1,
      effectiveAtMs: FIXED_NOW,
      active: false,
    });
    assert.equal(taxExcluded.rateBps, 500);
    assert.equal(taxExcluded.active, false);

    // V2-TASK-047: Proposal harga tidak mengubah harga efektif sebelum disetujui; konflik harga minta refresh
    assert.throws(
      () =>
        service.createPriceProposal(admin, {
          productId: 1,
          expectedCurrentPriceRp: 9999,
          costBasisRp: 2000,
          mode: "MARKUP",
          rateBps: 2500,
          roundingPolicy: "ROUND",
          roundingStepRp: 100,
          reason: "uji konflik",
        }),
      ConflictError,
    );
    assert.throws(
      () =>
        service.createPriceProposal(admin, {
          productId: 1,
          expectedCurrentPriceRp: 2500,
          costBasisRp: 2000,
          mode: "MARGIN",
          rateBps: 10000,
          roundingPolicy: "ROUND",
          roundingStepRp: 100,
          reason: "margin 100% invalid",
        }),
      ValidationError,
    );
    const proposal = service.createPriceProposal(admin, {
      productId: 1,
      expectedCurrentPriceRp: 2500,
      costBasisRp: 2500,
      taxTreatmentId: taxExcluded.id,
      mode: "MARKUP",
      rateBps: 2000,
      roundingPolicy: "ROUND",
      roundingStepRp: 100,
      reason: "rekomendasi uji kandidat",
    });
    assert.equal(proposal.status, "PENDING");
    assert.equal(proposal.proposedPriceRp, 3200);
    assert.equal(service.getProduct(admin, 1).priceRp, 2500, "simulasi/proposal belum mengubah harga efektif");

    // Buat snapshot penjualan lama sebelum approval untuk membuktikan histori tidak berubah
    db.prepare(
      `INSERT INTO shifts (id, cashier_id, opened_at_ms, opening_cash_rp) VALUES (1, ?, ?, 0)`,
    ).run(cashier.userId, FIXED_NOW);
    db.prepare(
      `INSERT INTO checkout_attempts (attempt_key, shift_id, cashier_id, request_hash, prepared_at_ms)
       VALUES ('att-hist-1', 1, ?, zeroblob(32), ?)`,
    ).run(cashier.userId, FIXED_NOW);
    db.prepare(
      `INSERT INTO sales (id, sale_no, attempt_key, committed_at_ms, total_rp)
       VALUES (1, 'S-HIST-1', 'att-hist-1', ?, 2500)`,
    ).run(FIXED_NOW);
    db.prepare(
      `INSERT INTO sale_items (sale_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_rp, line_total_rp)
       VALUES (1, 1, 'FX-001', 'Produk Satu', 1, 2500, 2500)`,
    ).run();

    // NEG-02 & V2-TASK-049: Non-ADMIN atau tanpa reason ditolak; ADMIN approve mencatat audit & menjaga histori
    assert.throws(
      () => service.approvePriceProposal(cashier, proposal.id, { reviewReason: "coba kasir" }),
      ForbiddenError,
    );
    assert.throws(
      () => service.approvePriceProposal(admin, proposal.id, { reviewReason: "" }),
      ValidationError,
    );
    const approved = service.approvePriceProposal(admin, proposal.id, {
      reviewReason: "disetujui admin uji",
    });
    assert.equal(approved.status, "APPROVED");
    assert.equal(service.getProduct(admin, 1).priceRp, 3200);
    const oldSaleItem = db
      .prepare("SELECT unit_price_rp, line_total_rp FROM sale_items WHERE sale_id = 1")
      .get() as { unit_price_rp: number; line_total_rp: number };
    assert.equal(oldSaleItem.unit_price_rp, 2500);
    assert.equal(oldSaleItem.line_total_rp, 2500);
    const auditActions = (
      db.prepare("SELECT action FROM audit_log ORDER BY id").all() as Array<{ action: string }>
    ).map((row) => row.action);
    assert.equal(auditActions.includes("PRICE_CHANGED"), true);
    assert.equal(auditActions.includes("PRICE_PROPOSAL_APPROVED"), true);

    // V2-TASK-051: Diskon nominal & persen, batas/izin/non-stackable/negatif ditolak
    service.configureDiscountRule(admin, {
      code: "DISC-NOM",
      name: "Diskon Nominal",
      kind: "NOMINAL",
      value: 2000,
      stackable: false,
      allowedRoles: ["ADMIN"],
      active: true,
    });
    service.configureDiscountRule(admin, {
      code: "DISC-PCT",
      name: "Diskon Persen",
      kind: "PERCENT_BPS",
      value: 1000,
      maxDiscountRp: 1500,
      minSubtotalRp: 5000,
      stackable: true,
      allowedRoles: ["ADMIN", "CASHIER"],
      active: true,
    });

    assert.throws(
      () =>
        service.evaluateCheckoutDiscounts(cashier, {
          subtotalRp: 10000,
          ruleCodes: ["DISC-NOM"],
        }),
      ForbiddenError,
    );
    assert.throws(
      () =>
        service.evaluateCheckoutDiscounts(admin, {
          subtotalRp: 1000,
          ruleCodes: ["DISC-NOM"],
        }),
      ValidationError,
      "total negatif harus ditolak",
    );
    assert.throws(
      () =>
        service.evaluateCheckoutDiscounts(admin, {
          subtotalRp: 10000,
          ruleCodes: ["DISC-NOM", "DISC-PCT"],
        }),
      ValidationError,
      "non-stackable harus ditolak",
    );
    const discOk = service.evaluateCheckoutDiscounts(cashier, {
      subtotalRp: 20000,
      ruleCodes: ["DISC-PCT"],
    });
    assert.equal(discOk.totalDiscountRp, 1500);
    assert.equal(discOk.finalTotalRp, 18500);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("CodeRabbit PR #83: tolak ruleCodes diskon duplikat dan hitung rasional exact tanpa artefak float saat CEIL", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    // 1. Duplikat ruleCodes (termasuk beda huruf besar/kecil) ditolak; stacking aturan berbeda tetap boleh
    service.configureDiscountRule(admin, {
      code: "STK-A",
      name: "Stack A",
      kind: "NOMINAL",
      value: 500,
      stackable: true,
      allowedRoles: ["ADMIN", "CASHIER"],
      active: true,
    });
    service.configureDiscountRule(admin, {
      code: "STK-B",
      name: "Stack B",
      kind: "PERCENT_BPS",
      value: 1000,
      stackable: true,
      allowedRoles: ["ADMIN", "CASHIER"],
      active: true,
    });
    assert.throws(
      () =>
        service.evaluateCheckoutDiscounts(cashier, {
          subtotalRp: 10000,
          ruleCodes: ["STK-A", " STK-A "],
        }),
      ValidationError,
    );
    const stacked = service.evaluateCheckoutDiscounts(cashier, {
      subtotalRp: 10000,
      ruleCodes: ["STK-A", "STK-B"],
    });
    assert.equal(stacked.totalDiscountRp, 1500);
    assert.equal(stacked.finalTotalRp, 8500);

    // 2. Hitungan rasional exact: cost 2000, MARKUP 20% (2000 bps) -> 2400, EXCLUDED 25% (2500 bps) -> tepat 3000 (bukan 3001/3100 akibat float)
    const tax25 = service.configureTaxTreatment(admin, {
      code: "TAX-25",
      name: "Pajak Uji Exact",
      taxMode: "EXCLUDED",
      rateBps: 2500,
      roundingPolicy: "CEIL",
      version: 1,
      effectiveAtMs: FIXED_NOW,
      active: false,
    });
    const exactProposal = service.createPriceProposal(admin, {
      productId: 1,
      expectedCurrentPriceRp: 2500,
      costBasisRp: 2000,
      taxTreatmentId: tax25.id,
      mode: "MARKUP",
      rateBps: 2000,
      roundingPolicy: "CEIL",
      roundingStepRp: 100,
      reason: "uji rasional exact tanpa artefak float",
    });
    assert.equal(exactProposal.proposedPriceRp, 3000);

    // Pecahan asli (2001 * 1.2 * 1.25 = 3001.5) tetap dibulatkan ke atas -> 3100 pada CEIL step 100
    const ceilProposal = service.createPriceProposal(admin, {
      productId: 1,
      expectedCurrentPriceRp: 2500,
      costBasisRp: 2001,
      taxTreatmentId: tax25.id,
      mode: "MARKUP",
      rateBps: 2000,
      roundingPolicy: "CEIL",
      roundingStepRp: 100,
      reason: "uji pecahan asli tetap naik pada CEIL",
    });
    assert.equal(ceilProposal.proposedPriceRp, 3100);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-021 (V2-TASK-055, NEG-01, NEG-02): perbandingan penawaran supplier immutable & integritas FK", () => {
  const { database, db, service, admin, cashier } = setup();
  try {
    const supA = service.createSupplier(admin, { name: "Supplier Alpha" });
    const supB = service.createSupplier(admin, { name: "Supplier Beta" });
    const supUnused = service.createSupplier(admin, { name: "Supplier Tidak Terpakai" });
    const priceBefore = service.getProduct(admin, 1).priceRp;

    // NEG-01: pengaitan supplier yang tidak ada ditolak tanpa mengubah tautan lama
    service.setProductSuppliers(admin, 1, [supA.id]);
    assert.throws(
      () => service.setProductSuppliers(admin, 1, [supA.id, 999999]),
      ValidationError,
    );
    assert.deepEqual(service.getProduct(admin, 1).supplierIds, [supA.id]);

    // Catat penawaran lama dan baru dari supplier A (PCS) + supplier B (PCS) + supplier B (BOX)
    const q1 = service.recordSupplierQuotation(admin, {
      supplierId: supA.id,
      productId: 1,
      unitCode: "PCS",
      quotedPriceRp: 2400,
      quotedAtMs: FIXED_NOW - 86_400_000 * 5,
      validUntilMs: FIXED_NOW + 86_400_000 * 5,
      note: "Penawaran minggu lalu",
    });
    const q2 = service.recordSupplierQuotation(admin, {
      supplierId: supA.id,
      productId: 1,
      unitCode: "PCS",
      quotedPriceRp: 2200,
      quotedAtMs: FIXED_NOW - 86_400_000,
      validUntilMs: FIXED_NOW + 86_400_000 * 10,
      note: "Penawaran terbaru",
    });
    service.recordSupplierQuotation(admin, {
      supplierId: supB.id,
      productId: 1,
      unitCode: "PCS",
      quotedPriceRp: 2300,
      quotedAtMs: FIXED_NOW - 86_400_000 * 2,
      validUntilMs: FIXED_NOW + 86_400_000 * 10,
    });
    service.recordSupplierQuotation(admin, {
      supplierId: supB.id,
      productId: 1,
      unitCode: "BOX",
      quotedPriceRp: 50000,
      quotedAtMs: FIXED_NOW - 86_400_000,
      validUntilMs: FIXED_NOW + 86_400_000 * 10,
    });

    // Penawaran tidak mengubah harga jual/HPP produk
    assert.equal(q1.isActualCost, false);
    assert.equal(q1.costBasis, "QUOTATION");
    assert.equal(service.getProduct(admin, 1).priceRp, priceBefore);

    // NEG-02: histori penawaran lama tetap ada bersama penawaran baru
    const histA = service.listSupplierQuotationHistory(admin, {
      supplierId: supA.id,
      productId: 1,
      unitCode: "PCS",
    });
    assert.equal(histA.length, 2);
    assert.equal(histA[0]!.id, q2.id);
    assert.equal(histA[1]!.id, q1.id);
    assert.equal(histA[1]!.quotedPriceRp, 2400);
    assert.equal(histA[1]!.quotedAtMs, FIXED_NOW - 86_400_000 * 5);

    // NEG-02: trigger SQLite menolak UPDATE/DELETE langsung pada histori penawaran
    assert.throws(() => {
      db.prepare("UPDATE supplier_quotations SET quoted_price_rp = 1000 WHERE id = ?").run(q1.id);
    }, /immutable/i);
    assert.throws(() => {
      db.prepare("DELETE FROM supplier_quotations WHERE id = ?").run(q1.id);
    }, /immutable/i);

    // Perbandingan hanya pada basis satuan PCS & tanggal asOfMs yang setara (BOX dikecualikan)
    const cmp = service.compareSupplierQuotations(admin, {
      productId: 1,
      unitCode: "PCS",
      asOfMs: FIXED_NOW,
    });
    assert.equal(cmp.isActualCost, false);
    assert.equal(cmp.costBasis, "QUOTATION");
    assert.equal(cmp.quotes.length, 2);
    assert.equal(cmp.quotes[0]!.supplierId, supA.id);
    assert.equal(cmp.quotes[0]!.quotedPriceRp, 2200);
    assert.equal(cmp.quotes[0]!.isLowest, true);
    assert.equal(cmp.quotes[0]!.priceDiffFromLowestRp, 0);
    assert.equal(cmp.quotes[1]!.supplierId, supB.id);
    assert.equal(cmp.quotes[1]!.quotedPriceRp, 2300);
    assert.equal(cmp.quotes[1]!.isLowest, false);
    assert.equal(cmp.quotes[1]!.priceDiffFromLowestRp, 100);

    // NEG-01: supplier yang dirujuk penawaran gagal dihapus (asosiasi produk di-rollback tetap utuh)
    assert.throws(() => service.deleteSupplier(admin, supA.id), ConflictError);
    assert.deepEqual(service.getProduct(admin, 1).supplierIds, [supA.id]);
    assert.throws(() => service.deleteSupplier(admin, supB.id), ConflictError);

    // Supplier yang hanya terhubung ke product_suppliers (tanpa penawaran/penerimaan) dapat dihapus beserta asosiasinya
    service.setProductSuppliers(admin, 1, [supA.id, supUnused.id]);
    assert.deepEqual(service.deleteSupplier(admin, supUnused.id), { id: supUnused.id, deleted: true });
    assert.deepEqual(service.getProduct(admin, 1).supplierIds, [supA.id]);

    // Non-admin ditolak
    assert.throws(
      () => service.compareSupplierQuotations(cashier, { productId: 1, unitCode: "PCS" }),
      ForbiddenError,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-057 (V2-WP-057-S1): FTS5 trigram sinkron dengan update nama, barcode, dan rename kategori", () => {
  const { database, db, service, admin, cashier } = setup();

  try {
    const cat = service.createCategory(admin, { name: "Minuman Dingin" });
    const prod = service.createProduct(admin, {
      categoryId: cat.id,
      sku: "FTS-001",
      name: "Kopi Susu Arena",
      priceRp: 8000,
      barcodes: ["899777000111"],
    });

    assert.deepEqual(service.listProducts(cashier, { query: "Kopi" }).map((p) => p.sku), ["FTS-001"]);
    assert.deepEqual(service.listProducts(cashier, { query: "777000" }).map((p) => p.sku), ["FTS-001"]);
    assert.deepEqual(service.listProducts(cashier, { query: "Dingin" }).map((p) => p.sku), ["FTS-001"]);

    // Update nama produk dan barcode via service: trigger FTS5 wajib ikut terbarui
    service.updateProduct(admin, prod.id, { name: "Matcha Latte Spesial" });
    service.addBarcode(admin, prod.id, "899888999000");
    assert.equal(service.listProducts(cashier, { query: "Kopi" }).length, 0);
    assert.deepEqual(service.listProducts(cashier, { query: "Matcha" }).map((p) => p.sku), ["FTS-001"]);
    assert.deepEqual(service.listProducts(cashier, { query: "888999" }).map((p) => p.sku), ["FTS-001"]);

    // Rename kategori langsung di DB: trigger kategori wajib memperbarui FTS5
    db.prepare("UPDATE categories SET name = ? WHERE id = ?").run("Minuman Hangat", cat.id);
    assert.equal(service.listProducts(cashier, { query: "Dingin" }).length, 0);
    assert.deepEqual(service.listProducts(cashier, { query: "Hangat" }).map((p) => p.sku), ["FTS-001"]);

    // CodeRabbit: token 2 titik kode Unicode (surrogate pair + 1 char) tidak memakai trigram FTS dan tetap cocok via LIKE
    service.createProduct(admin, {
      categoryId: cat.id,
      sku: "FTS-EMOJI",
      name: "Minuman 😀a Segar",
      priceRp: 5000,
    });
    assert.deepEqual(service.listProducts(cashier, { query: "😀a" }).map((p) => p.sku), ["FTS-EMOJI"]);

    // CodeRabbit: kandidat FTS yang gagal cocok substring query penuh LIKE dikeluarkan sebelum LIMIT/OFFSET
    service.createProduct(admin, { categoryId: cat.id, sku: "FTS-ORD-1", name: "Teh Botol", priceRp: 4000 });
    service.createProduct(admin, { categoryId: cat.id, sku: "FTS-ORD-2", name: "Botol Teh", priceRp: 4000 });
    assert.deepEqual(service.listProducts(cashier, { query: "Teh Botol" }).map((p) => p.sku), ["FTS-ORD-1"]);
  } finally {
    db.close();
    database.cleanup();
  }
});
