import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { inspectBackup } from "../src/backup.ts";
import { inspectDatabase, openDatabase } from "../src/db.ts";
import { loadMigrations, MigrationError, runMigrations } from "../src/migrate.ts";
import { createTempDatabase, insertBaseFixture, insertSaleFixture, migrateFresh } from "./helpers.ts";

function copyMigrations(destinationDir: string): void {
  mkdirSync(destinationDir, { recursive: true });
  for (const migration of loadMigrations()) {
    copyFileSync(migration.filePath, path.join(destinationDir, migration.fileName));
  }
}

function schemaSignature(dbPath: string): string {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  try {
    const objects = db
      .prepare("SELECT type, name, sql FROM sqlite_master ORDER BY type, name")
      .all();
    const applied = db
      .prepare("SELECT version, name, checksum FROM schema_migrations ORDER BY version")
      .all();
    return JSON.stringify({ objects, applied });
  } finally {
    db.close();
  }
}

test("migrasi dari database kosong membuat skema terbaru dan lulus integrity check", () => {
  const database = createTempDatabase();
  try {
    const result = migrateFresh(database);
    assert.equal(result.schemaVersion, 7);
    assert.deepEqual(result.appliedVersions, [1, 2, 3, 4, 5, 6, 7]);
    assert.equal(result.integrity.integrity, "ok");
    assert.equal(result.integrity.foreignKeyViolations, 0);
    assert.ok(result.tables.includes("users"));
    assert.ok(result.tables.includes("emergency_recovery_tokens"));
    assert.ok(result.tables.includes("sales"));
    assert.ok(result.tables.includes("checkout_attempt_quotes"));
    assert.ok(result.tables.includes("inventory_movements"));
    assert.ok(result.tables.includes("sale_identities"));
    assert.ok(result.tables.includes("identity_barcodes"));
    assert.ok(result.tables.includes("identity_prices"));
    assert.ok(result.tables.includes("package_components"));
    assert.ok(result.tables.includes("package_composition_approvals"));
    assert.ok(result.tables.includes("schema_migrations"));
    assert.deepEqual(result.views, ["stock_balances"]);

    const report = inspectDatabase(database.dbPath);
    assert.equal(report.userVersion, 7);
    assert.equal(report.foreignKeysOn, true);
    assert.equal(report.journalMode, "wal");
    assert.equal(report.synchronous, 2);
    assert.deepEqual(
      report.appliedMigrations.map((row) => row.version),
      [1, 2, 3, 4, 5, 6, 7],
    );
  } finally {
    database.cleanup();
  }
});

test("migrasi kedua tidak menggandakan tabel, indeks, maupun baris metadata", () => {
  const database = createTempDatabase();
  try {
    migrateFresh(database);
    const before = schemaSignature(database.dbPath);
    const second = runMigrations({ dbPath: database.dbPath, backup: "off" });
    const after = schemaSignature(database.dbPath);

    assert.deepEqual(second.appliedVersions, []);
    assert.deepEqual(second.skippedVersions, [1, 2, 3, 4, 5, 6, 7]);
    assert.equal(second.schemaVersion, 7);
    assert.equal(before, after);
    assert.equal(second.integrity.integrity, "ok");
  } finally {
    database.cleanup();
  }
});

test("migrasi yang sudah diterapkan bersifat immutable: isi berubah ditolak", () => {
  const database = createTempDatabase();
  const migrationsDir = path.join(database.dir, "migrations-copy");
  try {
    copyMigrations(migrationsDir);
    runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });

    const file = path.join(migrationsDir, "0001_core_schema.sql");
    writeFileSync(file, `${readFileSync(file, "utf8")}\n-- perubahan tanpa versi baru\n`, "utf8");

    assert.throws(
      () => runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" }),
      (error: unknown) =>
        error instanceof MigrationError && /berubah setelah diterapkan/.test(error.message),
    );
  } finally {
    database.cleanup();
  }
});

test("file migrasi yang sudah diterapkan tidak boleh hilang", () => {
  const database = createTempDatabase();
  const migrationsDir = path.join(database.dir, "migrations-copy");
  try {
    copyMigrations(migrationsDir);
    runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });
    // Direktori kosong: seolah file migrasi terhapus dari repo.
    const emptyDir = path.join(database.dir, "migrations-empty");
    mkdirSync(emptyDir, { recursive: true });

    assert.throws(
      () => runMigrations({ dbPath: database.dbPath, migrationsDir: emptyDir, backup: "off" }),
      (error: unknown) =>
        error instanceof MigrationError && /tidak ada/.test(error.message),
    );
  } finally {
    database.cleanup();
  }
});

test("database dengan skema lebih baru daripada tool ditolak", () => {
  const database = createTempDatabase();
  try {
    migrateFresh(database);
    const db = openDatabase(database.dbPath);
    db.exec("PRAGMA user_version = 99");
    db.close();

    assert.throws(
      () => runMigrations({ dbPath: database.dbPath, backup: "off" }),
      (error: unknown) =>
        error instanceof MigrationError && /lebih baru/.test(error.message),
    );
  } finally {
    database.cleanup();
  }
});

test("migrasi baru pada database berisi data membuat cadangan pramigrasi yang valid", () => {
  const database = createTempDatabase();
  const migrationsDir = path.join(database.dir, "migrations-copy");
  try {
    copyMigrations(migrationsDir);
    runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });
    const db = openDatabase(database.dbPath);
    db.prepare(
      `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
       VALUES (1, 'cadangan.uji', 'fixture$hash', 'ADMIN', 1, 1)`,
    ).run();
    db.close();

    writeFileSync(
      path.join(migrationsDir, "0008_tabel_uji.sql"),
      "CREATE TABLE tabel_uji_cadangan (id INTEGER PRIMARY KEY) STRICT;\n",
      "utf8",
    );
    const result = runMigrations({
      dbPath: database.dbPath,
      migrationsDir,
      backup: "auto",
      now: () => 1_762_992_000_000,
    });

    assert.deepEqual(result.appliedVersions, [8]);
    assert.ok(result.backupPath);
    assert.equal(result.schemaVersion, 8);
    assert.ok(existsSync(result.backupPath));
    const backup = inspectBackup(result.backupPath);
    assert.equal(backup.integrity, "ok");
    assert.equal(backup.foreignKeyViolations, 0);
    assert.equal(backup.userVersion, 7);
  } finally {
    database.cleanup();
  }
});

test("MIG-05-01 migrasi 0005: rebuild tabel users mempertahankan data lama dan foreign key aktif", () => {
  const database = createTempDatabase();
  const migrationsDir = path.join(database.dir, "migrations-0004");
  try {
    copyMigrations(migrationsDir);
    // Hapus 0005, 0006, dan 0007 sementara untuk mensimulasikan database existing pada versi 4.
    const allFiles = readdirSync(migrationsDir);
    for (const f of allFiles) {
      if (f.startsWith("0005_") || f.startsWith("0006_") || f.startsWith("0007_")) {
        rmSync(path.join(migrationsDir, f));
      }
    }
    runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });
    const db = openDatabase(database.dbPath);
    db.prepare(
      `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
       VALUES (1, 'admin.lama', 'fixture$hash', 'ADMIN', 1, 100)`,
    ).run();
    db.prepare(
      `INSERT INTO sessions (token_digest, user_id, expires_at_ms)
       VALUES (zeroblob(32), 1, 9999999999)`,
    ).run();
    db.prepare(
      `INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at_ms)
       VALUES (1, 'ACCOUNT_CREATED', 'users', '1', '{}', 100)`,
    ).run();
    db.close();

    // Terapkan migrasi 0005, 0006, dan 0007 dari repository.
    const result = runMigrations({ dbPath: database.dbPath, backup: "auto" });
    assert.deepEqual(result.appliedVersions, [5, 6, 7]);
    assert.equal(result.integrity.integrity, "ok");
    assert.equal(result.integrity.foreignKeyViolations, 0);

    const checkDb = openDatabase(database.dbPath);
    try {
      const user = checkDb.prepare("SELECT username, role FROM users WHERE id = 1").get() as {
        username: string;
        role: string;
      };
      assert.deepEqual({ ...user }, { username: "admin.lama", role: "ADMIN" });
      const sess = checkDb.prepare("SELECT COUNT(*) AS total FROM sessions WHERE user_id = 1").get() as {
        total: number;
      };
      assert.equal(sess.total, 1);
      const aud = checkDb.prepare("SELECT COUNT(*) AS total FROM audit_log WHERE actor_id = 1").get() as {
        total: number;
      };
      assert.equal(aud.total, 1);
      // Verifikasi role baru kini diterima oleh skema 0005.
      checkDb
        .prepare(
          `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
           VALUES (2, 'sys.baru', 'fixture$hash', 'SYSTEM_ADMIN', 1, 200)`,
        )
        .run();
      checkDb
        .prepare(
          `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
           VALUES (3, 'kru.baru', 'fixture$hash', 'STOCK_CREW', 1, 200)`,
        )
        .run();
    } finally {
      checkDb.close();
    }
  } finally {
    database.cleanup();
  }
});

test("MIG-06-01 migrasi 0006 & 0007 aditif: backfill BASE nonaktif tanpa mengubah produk, barcode, atau histori penjualan", () => {
  const database = createTempDatabase();
  const migrationsDir = path.join(database.dir, "migrations-0005");
  try {
    mkdirSync(migrationsDir, { recursive: true });
    const allMigrations = loadMigrations();
    for (const migration of allMigrations) {
      if (migration.version <= 5) {
        copyFileSync(migration.filePath, path.join(migrationsDir, migration.fileName));
      }
    }
    const before = runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });
    assert.equal(before.schemaVersion, 5);

    const seedDb = openDatabase(database.dbPath);
    let productsBefore: unknown;
    let barcodesBefore: unknown;
    let salesBefore: unknown;
    let itemsBefore: unknown;
    try {
      insertBaseFixture(seedDb);
      insertSaleFixture(seedDb);
      seedDb
        .prepare("INSERT INTO product_barcodes (barcode, product_id) VALUES ('00012345', 1)")
        .run();
      // Namespace nama produk hanya spasi sudah ditolak CHECK produk sejak 0001.
      assert.throws(
        () =>
          seedDb
            .prepare(
              `INSERT INTO products (id, category_id, sku, name, price_rp, active)
               VALUES (99, 1, 'FX-BLANK', '   ', 1000, 1)`,
            )
            .run(),
        /CHECK constraint failed/,
      );
      productsBefore = seedDb.prepare("SELECT * FROM products ORDER BY id").all();
      barcodesBefore = seedDb
        .prepare("SELECT * FROM product_barcodes ORDER BY barcode")
        .all();
      salesBefore = seedDb.prepare("SELECT * FROM sales ORDER BY id").all();
      itemsBefore = seedDb.prepare("SELECT * FROM sale_items ORDER BY id").all();
    } finally {
      seedDb.close();
    }

    const migration0006 = allMigrations.find((migration) =>
      migration.fileName.startsWith("0006_"),
    );
    assert.ok(migration0006, "Migrasi 0006 kandidat harus tersedia");
    copyFileSync(migration0006.filePath, path.join(migrationsDir, migration0006.fileName));
    const applied = runMigrations({ dbPath: database.dbPath, migrationsDir, backup: "off" });
    assert.deepEqual(applied.appliedVersions, [6]);
    assert.equal(applied.schemaVersion, 6);

    const checkDb = openDatabase(database.dbPath);
    try {
      assert.deepEqual(checkDb.prepare("SELECT * FROM products ORDER BY id").all(), productsBefore);
      assert.deepEqual(
        checkDb.prepare("SELECT * FROM product_barcodes ORDER BY barcode").all(),
        barcodesBefore,
      );
      assert.deepEqual(checkDb.prepare("SELECT * FROM sales ORDER BY id").all(), salesBefore);
      assert.deepEqual(
        checkDb.prepare("SELECT * FROM sale_items ORDER BY id").all(),
        itemsBefore,
      );
      const identities = (
        checkDb
          .prepare(
            `SELECT product_id, kind, code, label, base_num, base_den, active, ratio_status, version
             FROM sale_identities ORDER BY id`,
          )
          .all() as Array<Record<string, unknown>>
      ).map((row) => ({ ...row }));
      assert.deepEqual(identities, [
        {
          product_id: 1,
          kind: "BASE",
          code: "BASE-P-1",
          label: "Fixture Produk",
          base_num: 1,
          base_den: 1,
          active: 0,
          ratio_status: "UNVERIFIED",
          version: 1,
        },
      ]);
      assert.equal(
        Number(
          (checkDb.prepare("SELECT COUNT(*) AS total FROM identity_barcodes").get() as {
            total: number;
          }).total,
        ),
        0,
      );
      assert.equal(
        Number(
          (checkDb.prepare("SELECT COUNT(*) AS total FROM identity_prices").get() as {
            total: number;
          }).total,
        ),
        0,
      );
      assert.equal(
        Number(
          (checkDb.prepare("SELECT COUNT(*) AS total FROM package_components").get() as {
            total: number;
          }).total,
        ),
        0,
      );
    } finally {
      checkDb.close();
    }

    // Migrasi 0007 hanya menambah tabel persetujuan; data dan identitas tetap.
    const migration0007 = allMigrations.find((migration) =>
      migration.fileName.startsWith("0007_"),
    );
    assert.ok(migration0007, "Migrasi 0007 persetujuan komposisi harus tersedia");
    copyFileSync(migration0007.filePath, path.join(migrationsDir, migration0007.fileName));
    const applied0007 = runMigrations({
      dbPath: database.dbPath,
      migrationsDir,
      backup: "off",
    });
    assert.deepEqual(applied0007.appliedVersions, [7]);
    assert.equal(applied0007.schemaVersion, 7);
    const checkDb2 = openDatabase(database.dbPath);
    try {
      assert.deepEqual(
        checkDb2.prepare("SELECT * FROM products ORDER BY id").all(),
        productsBefore,
      );
      assert.deepEqual(
        checkDb2.prepare("SELECT * FROM sale_items ORDER BY id").all(),
        itemsBefore,
      );
      assert.equal(
        Number(
          (
            checkDb2
              .prepare("SELECT COUNT(*) AS total FROM package_composition_approvals")
              .get() as { total: number }
          ).total,
        ),
        0,
      );
    } finally {
      checkDb2.close();
    }
  } finally {
    database.cleanup();
  }
});