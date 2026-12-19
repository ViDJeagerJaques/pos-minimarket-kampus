import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  createTempDatabase,
  FIXED_NOW,
  fixtureIds,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { ForbiddenError } from "../auth/errors.ts";
import type { SessionUser } from "../auth/session.ts";
import { getStockBalance } from "../inventory/ledger.ts";
import { writeReceivingAudit } from "./audit.ts";
import {
  IdempotencyConflictError,
  NotFoundError,
  ReceiptConflictError,
  ValidationError,
} from "./errors.ts";
import { createReceivingService, type ReceiveGoodsInput } from "./service.ts";

function setup() {
  const database = createTempDatabase("pos-receiving-test-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);
  const ids = fixtureIds();
  db.prepare("INSERT INTO suppliers (id, name) VALUES (1, 'Supplier Uji')").run();
  db.prepare(
    "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (2, 1, 'FX-002', 'Produk Dua', 1000, 1)",
  ).run();
  db.prepare(
    "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (3, 1, 'FX-OFF', 'Produk Nonaktif', 1500, 0)",
  ).run();
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (1, 'OPENING', 2, 'RECEIVE-OPEN-1', ?, ?)`,
  ).run(ids.adminId, FIXED_NOW);
  const admin: SessionUser = { userId: ids.adminId, username: "admin.fixture", role: "ADMIN" };
  const cashier: SessionUser = { userId: ids.cashierId, username: "kasir.fixture", role: "CASHIER" };
  return { database, db, admin, cashier };
}

const BASE_INPUT: ReceiveGoodsInput = {
  receiptKey: "rcv-1",
  supplierId: 1,
  items: [{ productId: 1, quantity: 5 }],
  supplierRef: "SJ-001",
};

function countRows(db: DatabaseSync, table: string): number {
  return Number(
    (db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total,
  );
}

function snapshot(db: DatabaseSync) {
  return {
    receipts: countRows(db, "goods_receipts"),
    items: countRows(db, "receipt_items"),
    movements: countRows(db, "inventory_movements"),
    audit: countRows(db, "audit_log"),
  };
}

test("AC-07.01: ADMIN menerima +5 -> satu dokumen, satu mutasi RECEIPT, saldo naik", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const before = getStockBalance(db, 1)?.onHand;
    assert.equal(before, 2);

    const result = service.receiveGoods(admin, BASE_INPUT);
    assert.equal(result.duplicate, false);
    assert.equal(result.receiptKey, "rcv-1");
    assert.equal(result.supplierRef, "SJ-001");
    assert.equal(result.totalQuantity, 5);
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0]?.quantity, 5);
    assert.equal(result.items[0]?.movementId > 0, true);
    assert.equal(getStockBalance(db, 1)?.onHand, 7);

    assert.deepEqual(snapshot(db), { receipts: 1, items: 1, movements: 2, audit: 1 });
    const receipt = db
      .prepare("SELECT received_by, supplier_id, committed_at_ms FROM goods_receipts")
      .get() as { received_by: number; supplier_id: number; committed_at_ms: number };
    assert.equal(receipt.received_by, admin.userId, "actor berasal dari sesi, bukan body");
    assert.equal(receipt.committed_at_ms, FIXED_NOW);

    const movement = db
      .prepare("SELECT kind, delta, receipt_item_id, actor_id FROM inventory_movements WHERE kind = 'RECEIPT'")
      .get() as { kind: string; delta: number; receipt_item_id: number; actor_id: number };
    assert.equal(movement.delta, 5);
    assert.equal(movement.receipt_item_id, result.items[0]?.receiptItemId);
    assert.equal(movement.actor_id, admin.userId);

    const audit = db.prepare("SELECT * FROM audit_log").get() as {
      action: string;
      entity_type: string;
      entity_id: string;
      details: string;
    };
    assert.equal(audit.action, "GOODS_RECEIPT_COMMITTED");
    assert.equal(audit.entity_type, "goods_receipts");
    assert.equal(audit.entity_id, String(result.receiptId));
    const details = JSON.parse(audit.details) as Record<string, unknown>;
    assert.equal(details.receiptKey, "rcv-1");
    assert.equal(details.totalQuantity, 5);
    assert.equal(JSON.stringify(details).includes("SJ-001"), false, "referensi mentah tidak diduplikasi");
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-01.03: CASHIER ditolak 403 tanpa perubahan DB", () => {
  const { database, db, cashier } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const before = snapshot(db);
    assert.throws(
      () => service.receiveGoods(cashier, BASE_INPUT),
      (error: unknown) => error instanceof ForbiddenError && error.httpStatus === 403,
    );
    assert.deepEqual(snapshot(db), before);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-07.02: receiptKey sama dua kali -> satu penerimaan; isi beda -> 409", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const first = service.receiveGoods(admin, BASE_INPUT);
    const afterFirst = snapshot(db);

    const retry = service.receiveGoods(admin, { ...BASE_INPUT });
    assert.equal(retry.duplicate, true);
    assert.deepEqual(retry, { ...first, duplicate: true });
    assert.deepEqual(snapshot(db), afterFirst);
    assert.equal(getStockBalance(db, 1)?.onHand, 7);

    assert.throws(
      () =>
        service.receiveGoods(admin, {
          ...BASE_INPUT,
          items: [{ productId: 1, quantity: 6 }],
        }),
      (error: unknown) =>
        error instanceof IdempotencyConflictError && error.httpStatus === 409,
    );
    assert.throws(
      () => service.receiveGoods(admin, { ...BASE_INPUT, supplierRef: "SJ-002" }),
      (error: unknown) => error instanceof IdempotencyConflictError,
    );
    assert.deepEqual(snapshot(db), afterFirst);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-07.01/07.02: input invalid dan draft yang dibatalkan tidak mengubah stok", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const before = snapshot(db);
    const invalid: ReceiveGoodsInput[] = [
      { ...BASE_INPUT, receiptKey: "" },
      { ...BASE_INPUT, supplierId: 999 },
      { ...BASE_INPUT, items: [] },
      { ...BASE_INPUT, items: [{ productId: 1, quantity: 0 }] },
      { ...BASE_INPUT, items: [{ productId: 1, quantity: 1.5 }] },
      { ...BASE_INPUT, items: [{ productId: 999, quantity: 1 }] },
      { ...BASE_INPUT, items: [{ productId: 3, quantity: 1 }] },
      {
        ...BASE_INPUT,
        items: [
          { productId: 1, quantity: 1 },
          { productId: 1, quantity: 2 },
        ],
      },
    ];
    for (const input of invalid) {
      assert.throws(
        () => service.receiveGoods(admin, input),
        (error: unknown) =>
          error instanceof ValidationError || error instanceof NotFoundError,
      );
    }
    // Draft dibatalkan = klien membuang niat; tidak ada pemanggilan commit.
    assert.deepEqual(snapshot(db), before);
    assert.equal(getStockBalance(db, 1)?.onHand, 2);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("AC-07.02: gagal di tengah commit melakukan rollback utuh", () => {
  const { database, db, admin } = setup();
  try {
    db.exec(
      `CREATE TRIGGER test_fail_second_receipt AFTER INSERT ON inventory_movements
       WHEN NEW.product_id = 2 BEGIN SELECT RAISE(ABORT, 'gagal uji'); END`,
    );
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const before = snapshot(db);
    assert.throws(
      () =>
        service.receiveGoods(admin, {
          ...BASE_INPUT,
          receiptKey: "rcv-fail-1",
          items: [
            { productId: 1, quantity: 5 },
            { productId: 2, quantity: 3 },
          ],
        }),
      /gagal uji/,
    );
    assert.deepEqual(snapshot(db), before);
    assert.equal(getStockBalance(db, 1)?.onHand, 2);
    assert.equal(getStockBalance(db, 2)?.onHand, 0);
  } finally {
    db.exec("DROP TRIGGER IF EXISTS test_fail_second_receipt");
    db.close();
    database.cleanup();
  }
});

test("Beberapa item: total saldo cocok dengan ledger dan audit ringkas", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const result = service.receiveGoods(admin, {
      ...BASE_INPUT,
      items: [
        { productId: 1, quantity: 5 },
        { productId: 2, quantity: 3 },
      ],
    });
    assert.equal(result.totalQuantity, 8);
    assert.equal(result.items.length, 2);
    assert.equal(getStockBalance(db, 1)?.onHand, 7);
    assert.equal(getStockBalance(db, 2)?.onHand, 3);
    assert.equal(countRows(db, "receipt_items"), 2);
    assert.equal(countRows(db, "inventory_movements"), 3);
    assert.throws(
      () =>
        writeReceivingAudit(db, {
          actorId: admin.userId,
          action: "DELETE_STOCK" as never,
          entityType: "goods_receipts",
          entityId: 1,
          details: {},
          nowMs: FIXED_NOW,
        }),
      /Event audit penerimaan tidak terdaftar/,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-TASK-059/060/064/066/070/071: barcode draft tanpa commit, harga beli terpisah, approval -> commit atomik, faktur terpisah, dan riwayat", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const ids = fixtureIds();
    db.prepare(
      "INSERT INTO product_barcodes (product_id, barcode) VALUES (1, '000123456')",
    ).run();
    const service = createReceivingService(db, { now: () => FIXED_NOW });

    // V2-TASK-059: scan barcode menemukan produk tanpa mutasi stok sebelum commit
    const scanned = service.lookupProductByBarcode(admin, "000123456");
    assert.equal(scanned.productId, 1);
    assert.equal(scanned.barcode, "000123456");
    assert.equal(getStockBalance(db, 1)?.onHand, 2);

    // CASHIER ditolak akses penerimaan
    assert.throws(() => service.lookupProductByBarcode(cashier, "000123456"), ForbiddenError);

    // Buat draft (V2-TASK-060: harga beli terpisah dari harga jual, V2-TASK-064/066: faktur terpisah)
    const draft = service.createReceivingDraft(admin, {
      supplierId: 1,
      supplierRef: "DO-001",
      items: [{ productId: 1, actualQuantity: 4, expectedQuantity: 4, purchasePriceRp: 2900 }],
      purchaseInvoice: {
        invoiceNumber: "INV-2026-001",
        invoiceDateMs: FIXED_NOW,
        declaredTotalRp: 11600,
      },
      taxInvoice: {
        taxInvoiceNumber: "010.000-26.00000001",
        invoiceDateMs: FIXED_NOW,
        taxAmountRp: 1276,
        npwpRef: "01.234.567.8-901.000",
      },
    });
    assert.equal(draft.status, "DRAFT");
    assert.equal(getStockBalance(db, 1)?.onHand, 2, "draft belum mengubah stok");

    // Tidak boleh commit sebelum APPROVED (V2-TASK-071)
    assert.throws(
      () => service.commitReceivingDraft(admin, draft.id, { receiptKey: "rcv-wp023-1" }),
      ReceiptConflictError,
    );

    // Submit -> Approve -> Edit membatalkan approval lama
    const submitted = service.submitReceivingDraft(admin, draft.id);
    assert.equal(submitted.status, "SUBMITTED");
    const approved = service.approveReceivingDraft(admin, draft.id, { note: "Sesuai fisik" });
    assert.equal(approved.draft.status, "APPROVED");
    assert.equal(approved.approval.invalidatedAtMs, null);

    // Ubah draft via scan barcode membatalkan approval lama & kembali DRAFT
    const edited = service.addDraftItemByBarcode(admin, draft.id, {
      barcode: "000123456",
      actualQuantity: 2,
      expectedQuantity: 6,
      purchasePriceRp: 2900,
    });
    assert.equal(edited.status, "DRAFT");
    assert.equal(edited.items[0]?.actualQuantity, 6);
    assert.throws(
      () => service.commitReceivingDraft(admin, draft.id, { receiptKey: "rcv-wp023-1" }),
      ReceiptConflictError,
    );

    // Perbarui invoice agar sesuai total baru (6 * 2900 = 17400), lalu submit + approve + commit
    service.updateReceivingDraft(admin, draft.id, {
      purchaseInvoice: {
        invoiceNumber: "INV-2026-001",
        invoiceDateMs: FIXED_NOW,
        declaredTotalRp: 17400,
      },
    });
    service.submitReceivingDraft(admin, draft.id);
    service.approveReceivingDraft(admin, draft.id, { note: "Disetujui ulang" });

    // Non-ADMIN tidak boleh approve/commit
    assert.throws(
      () => service.commitReceivingDraft(cashier, draft.id, { receiptKey: "rcv-wp023-1" }),
      ForbiddenError,
    );

    const committed = service.commitReceivingDraft(admin, draft.id, {
      receiptKey: "rcv-wp023-1",
    });
    assert.equal(committed.duplicate, false);
    assert.equal(committed.totalQuantity, 6);
    assert.equal(getStockBalance(db, 1)?.onHand, 8);

    // NEG-01: Retry dengan attemptKey/receiptKey sama tidak menggandakan mutasi stok
    const retry = service.commitReceivingDraft(admin, draft.id, {
      receiptKey: "rcv-wp023-1",
    });
    assert.equal(retry.duplicate, true);
    assert.equal(retry.receiptId, committed.receiptId);
    assert.equal(getStockBalance(db, 1)?.onHand, 8);
    assert.equal(countRows(db, "inventory_movements"), 2);

    // V2-TASK-064 & V2-TASK-066: faktur pembelian dan faktur pajak terpisah & terbatas izin
    const invoices = service.getReceivingInvoices(admin, committed.receiptId);
    assert.equal(invoices.length, 2);
    assert.equal(invoices[0]?.docType, "PURCHASE_INVOICE");
    assert.equal(invoices[1]?.docType, "TAX_INVOICE");
    const taxInv = service.getTaxInvoice(admin, committed.receiptId);
    assert.equal(taxInv?.invoiceNumber, "010.000-26.00000001");
    assert.throws(() => service.getTaxInvoice(cashier, committed.receiptId), ForbiddenError);

    // V2-TASK-070: Riwayat mereferensikan penerimaan, pelaku, dan harga beli
    const history = service.listReceivingHistory(admin);
    assert.equal(history.length, 1);
    assert.equal(history[0]?.receivedBy, ids.adminId);
    assert.equal(history[0]?.receivedByUsername, "admin.fixture");
    assert.equal(history[0]?.items[0]?.purchasePriceRp, 2900);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("NEG-02 & selisih/tempo: gagal simpan faktur rollback utuh, selisih tahan draft, dan tempo/konsinyasi ditolak", () => {
  const { database, db, admin } = setup();
  try {
    // Tolak tempo/konsinyasi (BIZ-10 / U-09)
    const service = createReceivingService(db, {
      now: () => FIXED_NOW,
      beforeInvoiceCommit: () => {
        throw new Error("Simulasi gagal simpan faktur");
      },
    });
    assert.throws(
      () =>
        service.createReceivingDraft(admin, {
          supplierId: 1,
          items: [{ productId: 1, actualQuantity: 3, purchasePriceRp: 2500 }],
          paymentTerm: "TEMPO_30",
        }),
      ValidationError,
    );

    // Selisih kuantitas menahan draft saat submit
    const mismatchDraft = service.createReceivingDraft(admin, {
      supplierId: 1,
      items: [{ productId: 1, actualQuantity: 3, expectedQuantity: 5, purchasePriceRp: 2500 }],
    });
    assert.throws(() => service.submitReceivingDraft(admin, mismatchDraft.id), ReceiptConflictError);

    // NEG-02: gagal simpan faktur setelah insert item/mutasi -> rollback utuh
    const validDraft = service.createReceivingDraft(admin, {
      supplierId: 1,
      items: [{ productId: 1, actualQuantity: 3, expectedQuantity: 3, purchasePriceRp: 2500 }],
      purchaseInvoice: {
        invoiceNumber: "INV-ROLLBACK-1",
        invoiceDateMs: FIXED_NOW,
        declaredTotalRp: 7500,
      },
    });
    service.submitReceivingDraft(admin, validDraft.id);
    service.approveReceivingDraft(admin, validDraft.id);
    assert.throws(
      () => service.commitReceivingDraft(admin, validDraft.id, { receiptKey: "rcv-rollback-1" }),
      /Simulasi gagal simpan faktur/,
    );
    assert.equal(getStockBalance(db, 1)?.onHand, 2, "stok tidak berubah setelah rollback");
    assert.equal(countRows(db, "goods_receipts"), 0);
    assert.equal(countRows(db, "receipt_items"), 0);
    assert.equal(countRows(db, "inventory_movements"), 1);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-TASK-068: lampiran PDF/PNG valid diterima, file eksekusi/path traversal ditolak, dan akses dibatasi", () => {
  const { database, db, admin, cashier } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const draft = service.createReceivingDraft(admin, {
      supplierId: 1,
      items: [{ productId: 1, actualQuantity: 2, purchasePriceRp: 2000 }],
    });

    // Tolak .exe & path traversal & magic bytes palsu
    assert.throws(
      () =>
        service.attachInvoiceFile(admin, {
          draftId: draft.id,
          docType: "PURCHASE_INVOICE",
          fileName: "malware.exe",
          mimeType: "application/x-msdownload",
          contentBytes: Buffer.from("MZtest"),
        }),
      ValidationError,
    );
    assert.throws(
      () =>
        service.attachInvoiceFile(admin, {
          draftId: draft.id,
          docType: "PURCHASE_INVOICE",
          fileName: "../evil.pdf",
          mimeType: "application/pdf",
          contentBytes: Buffer.from("%PDF-1.4\ntest"),
        }),
      ValidationError,
    );
    assert.throws(
      () =>
        service.attachInvoiceFile(admin, {
          draftId: draft.id,
          docType: "PURCHASE_INVOICE",
          fileName: "palsu.pdf",
          mimeType: "application/pdf",
          contentBytes: Buffer.from("NOTAPDF"),
        }),
      ValidationError,
    );

    // Terima PDF valid
    const attachment = service.attachInvoiceFile(admin, {
      draftId: draft.id,
      docType: "PURCHASE_INVOICE",
      fileName: "faktur-001.pdf",
      mimeType: "application/pdf",
      contentBytes: Buffer.from("%PDF-1.4\n%valid-pdf"),
    });
    assert.equal(attachment.mimeType, "application/pdf");
    assert.equal(attachment.storagePath.startsWith("receiving-attachments/"), true);

    const opened = service.openInvoiceAttachment(admin, attachment.id);
    assert.equal(opened.contentBytes.toString("utf8"), "%PDF-1.4\n%valid-pdf");
    assert.throws(() => service.openInvoiceAttachment(cashier, attachment.id), ForbiddenError);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("CodeRabbit PR #82: batas kumulatif scan, preserve expectedQuantity, PNG 8-byte, prototype MIME, legacy key conflict, overflow total, attachment linkage, approval version, dan history cursor", () => {
  const { database, db, admin } = setup();
  try {
    db.prepare(
      "INSERT INTO product_barcodes (product_id, barcode) VALUES (1, '000999001'), (2, '000999002')",
    ).run();
    const service = createReceivingService(db, { now: () => FIXED_NOW });

    // 1 & 9: Scan kumulatif <= 1_000_000 boleh, > 1_000_000 ditolak; omit expectedQuantity mempertahankan ekspektasi lama
    const d1 = service.createReceivingDraft(admin, {
      supplierId: 1,
      items: [{ productId: 1, actualQuantity: 999_995, expectedQuantity: 1_000_000, purchasePriceRp: 100 }],
    });
    const d1Updated = service.addDraftItemByBarcode(admin, d1.id, {
      barcode: "000999001",
      actualQuantity: 5,
      purchasePriceRp: 100,
    });
    assert.equal(d1Updated.items[0]?.actualQuantity, 1_000_000);
    assert.equal(d1Updated.items[0]?.expectedQuantity, 1_000_000);
    assert.throws(
      () =>
        service.addDraftItemByBarcode(admin, d1.id, {
          barcode: "000999001",
          actualQuantity: 1,
          purchasePriceRp: 100,
        }),
      ValidationError,
    );

    // 2 & 3: Prototype MIME key ("constructor") & 4-byte PNG palsu ditolak ValidationError
    assert.throws(
      () =>
        service.attachInvoiceFile(admin, {
          draftId: d1.id,
          docType: "PURCHASE_INVOICE",
          fileName: "test.png",
          mimeType: "constructor",
          contentBytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        }),
      ValidationError,
    );
    assert.throws(
      () =>
        service.attachInvoiceFile(admin, {
          draftId: d1.id,
          docType: "PURCHASE_INVOICE",
          fileName: "bad8.png",
          mimeType: "image/png",
          contentBytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x00, 0x00, 0x00]),
        }),
      ValidationError,
    );
    const okPng = service.attachInvoiceFile(admin, {
      draftId: d1.id,
      docType: "PURCHASE_INVOICE",
      fileName: "ok.png",
      mimeType: "image/png",
      contentBytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01]),
    });
    assert.equal(okPng.mimeType, "image/png");

    // 5: Overflow total > MAX_SAFE_INTEGER ditolak ValidationError
    assert.throws(
      () =>
        service.createReceivingDraft(admin, {
          supplierId: 1,
          items: [
            {
              productId: 1,
              actualQuantity: 1_000_000,
              purchasePriceRp: Number.MAX_SAFE_INTEGER,
            },
          ],
          purchaseInvoice: { invoiceNumber: "INV-BIG", invoiceDateMs: FIXED_NOW },
        }),
      ValidationError,
    );

    // 6: Pending draft tidak boleh ditautkan ke receiptId
    const legacy = service.receiveGoods(admin, {
      receiptKey: "rcv-legacy-1",
      supplierId: 1,
      items: [{ productId: 2, quantity: 1 }],
    });
    assert.throws(
      () =>
        service.attachInvoiceFile(admin, {
          draftId: d1.id,
          receiptId: legacy.receiptId,
          docType: "PURCHASE_INVOICE",
          fileName: "link.pdf",
          mimeType: "application/pdf",
          contentBytes: Buffer.from("%PDF-1.4\nok"),
        }),
      ReceiptConflictError,
    );

    // 7: expectedVersion mismatch saat approve ditolak
    service.submitReceivingDraft(admin, d1.id);
    assert.throws(
      () => service.approveReceivingDraft(admin, d1.id, { expectedVersion: d1Updated.version + 99 }),
      ReceiptConflictError,
    );
    service.approveReceivingDraft(admin, d1.id, { expectedVersion: d1Updated.version });

    // 4: commitReceivingDraft menolak receiptKey milik legacy receipt, dan retry valid tetap jalan walau produk dinonaktifkan
    assert.throws(
      () => service.commitReceivingDraft(admin, d1.id, { receiptKey: "rcv-legacy-1" }),
      IdempotencyConflictError,
    );
    const committed = service.commitReceivingDraft(admin, d1.id, { receiptKey: "rcv-d1-commit" });
    db.prepare("UPDATE products SET active = 0 WHERE id = 1").run();
    const retryAfterDeactivate = service.commitReceivingDraft(admin, d1.id, {
      receiptKey: "rcv-d1-commit",
    });
    assert.equal(retryAfterDeactivate.duplicate, true);
    assert.equal(retryAfterDeactivate.receiptId, committed.receiptId);

    // 8: listReceivingHistory filter productId + cursor stabil
    const filteredProd1 = service.listReceivingHistory(admin, { productId: 1 });
    assert.equal(filteredProd1.length, 1);
    assert.equal(filteredProd1[0]?.receiptId, committed.receiptId);

    const page1 = service.listReceivingHistory(admin, { limit: 1 });
    assert.equal(page1.length, 1);
    const page2 = service.listReceivingHistory(admin, {
      limit: 1,
      cursor: { committedAtMs: page1[0]!.committedAtMs, receiptId: page1[0]!.receiptId },
    });
    assert.equal(page2.length, 1);
    assert.notEqual(page2[0]?.receiptId, page1[0]?.receiptId);
  } finally {
    db.close();
    database.cleanup();
  }
});

test("CodeRabbit PR #82 ronde 2: retry draft yang sudah committed dengan hash v1 lama tetap berhasil, key milik draft lain/legacy tetap ditolak", () => {
  const { database, db, admin } = setup();
  try {
    const service = createReceivingService(db, { now: () => FIXED_NOW });
    const draft = service.createReceivingDraft(admin, {
      supplierId: 1,
      supplierRef: "SJ-OLD-HASH",
      items: [{ productId: 1, actualQuantity: 2, expectedQuantity: 2, purchasePriceRp: 1500 }],
    });
    service.submitReceivingDraft(admin, draft.id);
    service.approveReceivingDraft(admin, draft.id);
    const committed = service.commitReceivingDraft(admin, draft.id, {
      receiptKey: "rcv-old-hash-1",
    });

    // Simulasikan database lokal lama yang menyimpan request_hash format goods-receipt-v1
    const v1Canonical = JSON.stringify({
      version: "goods-receipt-v1",
      receiptKey: "rcv-old-hash-1",
      supplierId: 1,
      receivedBy: admin.userId,
      supplierRef: "SJ-OLD-HASH",
      items: [{ productId: 1, quantity: 2 }],
    });
    const v1Hash = createHash("sha256").update(v1Canonical, "utf8").digest();
    db.prepare("UPDATE goods_receipts SET request_hash = ? WHERE id = ?").run(
      v1Hash,
      committed.receiptId,
    );

    const retry = service.commitReceivingDraft(admin, draft.id, {
      receiptKey: "rcv-old-hash-1",
    });
    assert.equal(retry.duplicate, true);
    assert.equal(retry.receiptId, committed.receiptId);

    // Draft lain dengan receiptKey yang sama tetap ditolak
    const otherDraft = service.createReceivingDraft(admin, {
      supplierId: 1,
      supplierRef: "SJ-OLD-HASH",
      items: [{ productId: 1, actualQuantity: 2, expectedQuantity: 2, purchasePriceRp: 1500 }],
    });
    service.submitReceivingDraft(admin, otherDraft.id);
    service.approveReceivingDraft(admin, otherDraft.id);
    assert.throws(
      () => service.commitReceivingDraft(admin, otherDraft.id, { receiptKey: "rcv-old-hash-1" }),
      IdempotencyConflictError,
    );
  } finally {
    db.close();
    database.cleanup();
  }
});

test("V2-WP-021 (V2-TASK-057): riwayat harga beli per receipt item, legacy tanpa tebak biaya, filter, & retry idempoten", () => {
  const { database, db, admin, cashier } = setup();
  const service = createReceivingService(db, { now: () => FIXED_NOW });
  try {
    // Seed supplier kedua (produk 2 'FX-002' sudah dibuat oleh setup)
    db.prepare("INSERT INTO suppliers (id, name) VALUES (2, 'Supplier Beta')").run();

    // 1. Penerimaan legacy tanpa receipt_item_costs -> costRecorded: false, purchasePriceRp: null
    const legacy = service.receiveGoods(admin, {
      receiptKey: "rcv-wp021-legacy",
      supplierId: 1,
      supplierRef: "SJ-LEGACY",
      items: [{ productId: 1, quantity: 3 }],
    });
    assert.equal(legacy.duplicate, false);

    // 2. Penerimaan kandidat via draft (supplier 1, product 1, cost 2100)
    const d1 = service.createReceivingDraft(admin, {
      supplierId: 1,
      supplierRef: "SJ-WP021-1",
      items: [{ productId: 1, actualQuantity: 5, expectedQuantity: 5, purchasePriceRp: 2100 }],
    });
    service.submitReceivingDraft(admin, d1.id);
    service.approveReceivingDraft(admin, d1.id);
    const c1 = service.commitReceivingDraft(admin, d1.id, { receiptKey: "rcv-wp021-d1" });
    assert.equal(c1.duplicate, false);

    // Retry identik tidak menggandakan stok maupun histori harga beli
    const retry = service.commitReceivingDraft(admin, d1.id, { receiptKey: "rcv-wp021-d1" });
    assert.equal(retry.duplicate, true);
    assert.equal(retry.receiptId, c1.receiptId);

    // 3. Penerimaan kandidat supplier 2, product 2, cost 4200
    const d2 = service.createReceivingDraft(admin, {
      supplierId: 2,
      supplierRef: "SJ-WP021-2",
      items: [{ productId: 2, actualQuantity: 4, expectedQuantity: 4, purchasePriceRp: 4200 }],
    });
    service.submitReceivingDraft(admin, d2.id);
    service.approveReceivingDraft(admin, d2.id);
    service.commitReceivingDraft(admin, d2.id, { receiptKey: "rcv-wp021-d2" });

    // Semua histori untuk product 1 hanya 2 baris (legacy + d1, retry tidak menggandakan)
    const prod1History = service.listPurchasePriceHistory(admin, { productId: 1 });
    assert.equal(prod1History.length, 2);
    const legacyEntry = prod1History.find((row) => row.receiptKey === "rcv-wp021-legacy");
    const d1Entry = prod1History.find((row) => row.receiptKey === "rcv-wp021-d1");
    assert.ok(legacyEntry);
    assert.equal(legacyEntry.costRecorded, false);
    assert.equal(legacyEntry.purchasePriceRp, null);
    assert.ok(d1Entry);
    assert.equal(d1Entry.costRecorded, true);
    assert.equal(d1Entry.purchasePriceRp, 2100);
    assert.equal(d1Entry.supplierId, 1);
    assert.equal(d1Entry.costBasis, "ACTUAL_RECEIPT");
    assert.equal(d1Entry.unitCode, "BASE");

    // Filter supplierId=2 hanya mengembalikan d2
    const sup2History = service.listPurchasePriceHistory(admin, { supplierId: 2 });
    assert.equal(sup2History.length, 1);
    assert.equal(sup2History[0]!.purchasePriceRp, 4200);
    assert.equal(sup2History[0]!.productId, 2);

    // Filter unitCode selain BASE tidak mencampur satuan -> []
    assert.deepEqual(service.listPurchasePriceHistory(admin, { unitCode: "BOX" }), []);

    // Filter waktu mengecualikan baris di luar rentang
    assert.equal(
      service.listPurchasePriceHistory(admin, { fromMs: FIXED_NOW + 1_000_000 }).length,
      0,
    );

    // NEG-01: penghapusan supplier yang dirujuk goods_receipts gagal FK
    assert.throws(() => {
      db.prepare("DELETE FROM suppliers WHERE id = 1").run();
    }, /FOREIGN KEY constraint failed/);

    // Non-admin ditolak
    assert.throws(() => service.listPurchasePriceHistory(cashier, {}), /ADMIN/i);
  } finally {
    db.close();
    database.cleanup();
  }
});
