import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { createExcelSync } from "./excelSync.ts";
import type { ReportService } from "./service.ts";
import type { SessionUser } from "../auth/session.ts";

test("Excel sinkronisasi membuat file POS, restart, retry, dan menolak workbook asing", () => {
  const root = mkdtempSync(path.join(tmpdir(), "pos-excel-test-")); const file = path.join(root, "report.xlsx"); const config = path.join(root, "config", "excel.json");
  const actor = { role: "ADMIN", userId: 1 } as SessionUser;
  const reports = { getExcelSales: () => [
    { saleNo: "S-1", committedAtMs: 1, cashier: "=kasir", totalRp: 5000, method: "CASH", items: "+produk x 1" },
    { saleNo: "S-2", committedAtMs: 2, cashier: "kasir", totalRp: 10000, method: "QRIS_MANUAL", items: "produk x 2" },
  ] } satisfies Pick<ReportService, "getExcelSales">;
  const service = createExcelSync(reports, config);
  service.configure({ file }); assert.equal(service.status().lastSync, null);
  service.sync(actor); const first = readFileSync(file); assert.ok(first.includes(Buffer.from('t="inlineStr"'))); assert.ok(!first.includes(Buffer.from("<f>")));
  const xml = first.toString("utf8");
  assert.match(xml, /FF267349/); assert.match(xml, /FFFFFFFF/); assert.match(xml, /dd\/mm\/yyyy hh:mm:ss/);
  assert.match(xml, /<c r="A3" s="4" t="n"><v>/); assert.match(xml, /<c r="D3" s="6" t="n"><v>5000<\/v>/);
  assert.match(xml, /wrapText="1"/); assert.match(xml, /<pane ySplit="2"/); assert.match(xml, /<autoFilter/);
  assert.match(xml, /FFF1F8F3/); assert.match(xml, /width="\d+" customWidth="1"/);
  const restarted = createExcelSync(reports, config); assert.equal(restarted.status().file, file);
  restarted.sync(actor);
  const nextFile = restarted.status().file; assert.ok(nextFile); assert.notEqual(nextFile, file);
  const second = readFileSync(nextFile); assert.equal(second.equals(first), true);
  assert.equal(readFileSync(file).equals(first), true);
  const failed = createExcelSync(reports, config, () => { throw new Error("file terkunci"); });
  assert.throws(() => failed.sync(actor)); assert.equal(readFileSync(nextFile).equals(second), true);
  const foreign = path.join(root, "foreign.xlsx"); writeFileSync(foreign, "user data");
  assert.throws(() => restarted.configure({ file: foreign })); assert.equal(readFileSync(foreign, "utf8"), "user data");
  writeFileSync(nextFile, "replaced externally"); assert.throws(() => restarted.sync(actor)); assert.equal(readFileSync(nextFile, "utf8"), "replaced externally");
  mkdirSync(path.join(root, "directory.xlsx")); assert.throws(() => restarted.configure({ file: path.join(root, "directory.xlsx") }));
});

test("NEG-01: penulis asing mengganti target setelah identity check tidak tertimpa (GAP-083)", () => {
  const root = mkdtempSync(path.join(tmpdir(), "pos-excel-race-")); const file = path.join(root, "report.xlsx"); const config = path.join(root, "config", "excel.json");
  const actor = { role: "ADMIN", userId: 1 } as SessionUser;
  const reports = { getExcelSales: () => [
    { saleNo: "S-1", committedAtMs: 1, cashier: "kasir", totalRp: 5000, method: "CASH", items: "produk x 1" },
  ] } satisfies Pick<ReportService, "getExcelSales">;
  const service = createExcelSync(reports, config);
  service.configure({ file }); service.sync(actor);
  const foreign = Buffer.from("FOREIGN-WORKBOOK-DO-NOT-OVERWRITE");
  let swapped = false;
  const racer = createExcelSync(reports, config, undefined, undefined, () => {
    if (!swapped) { writeFileSync(file, foreign); swapped = true; }
  });
  const status = racer.sync(actor);
  assert.equal(swapped, true);
  assert.equal(readFileSync(file).equals(foreign), true);
  assert.ok(status.file); assert.notEqual(status.file, file);
  const published = readFileSync(status.file);
  assert.ok(published.includes(Buffer.from('t="inlineStr"')));
  assert.match(published.toString("utf8"), /Laporan Penjualan POS/);
});

test("NEG-02: target terkunci menghasilkan error aman tanpa mengubah workbook", () => {
  const root = mkdtempSync(path.join(tmpdir(), "pos-excel-lock-")); const file = path.join(root, "report.xlsx"); const config = path.join(root, "config", "excel.json");
  const actor = { role: "ADMIN", userId: 1 } as SessionUser;
  const reports = { getExcelSales: () => [
    { saleNo: "S-1", committedAtMs: 1, cashier: "kasir", totalRp: 5000, method: "CASH", items: "produk x 1" },
  ] } satisfies Pick<ReportService, "getExcelSales">;
  const service = createExcelSync(reports, config);
  service.configure({ file }); service.sync(actor);
  const snapshot = readFileSync(file);
  const locked = createExcelSync(reports, config, () => { throw new Error("EBUSY"); });
  assert.throws(() => locked.sync(actor));
  assert.equal(readFileSync(file).equals(snapshot), true);
  assert.deepEqual(readdirSync(root).filter((x) => x.endsWith(".xlsx")), ["report.xlsx"]);
});

test("REGRESI: lebih dari sepuluh sinkronisasi menjaga panjang nama file tetap terbatas", () => {
  const root = mkdtempSync(path.join(tmpdir(), "pos-excel-names-")); const file = path.join(root, "report.xlsx"); const config = path.join(root, "config", "excel.json");
  const actor = { role: "ADMIN", userId: 1 } as SessionUser;
  const reports = { getExcelSales: () => [
    { saleNo: "S-1", committedAtMs: 1, cashier: "kasir", totalRp: 5000, method: "CASH", items: "produk x 1" },
  ] } satisfies Pick<ReportService, "getExcelSales">;
  const service = createExcelSync(reports, config);
  service.configure({ file }); service.sync(actor);
  const names: string[] = [];
  for (let i = 0; i < 12; i++) {
    service.sync(actor);
    const current = service.status().file; assert.ok(current);
    names.push(path.basename(current));
  }
  assert.equal(names.length, 12);
  assert.equal(new Set(names).size, 12);
  assert.equal(new Set(names.map((n) => n.length)).size, 1);
  assert.ok(names[0].length < 80);
  for (const name of names) assert.ok(readFileSync(path.join(root, name)).includes(Buffer.from('t="inlineStr"')));
  assert.equal(readdirSync(root).filter((x) => x.endsWith(".tmp")).length, 0);
});

test("BUG-289: konfigurasi Excel terikat ke dbBinding dan menolak database lain", () => {
  const root = mkdtempSync(path.join(tmpdir(), "pos-excel-bind-"));
  const file = path.join(root, "report.xlsx");
  const config = path.join(root, "config", "excel.json");
  const actor = { role: "ADMIN", userId: 1 } as SessionUser;
  const reports = { getExcelSales: () => [
    { saleNo: "S-1", committedAtMs: 1, cashier: "kasir", totalRp: 5000, method: "CASH", items: "produk x 1" },
  ] } satisfies Pick<ReportService, "getExcelSales">;
  const dbA = createExcelSync(reports, config, undefined, "a".repeat(64));
  dbA.configure({ file });
  dbA.sync(actor);
  const snapshot = readFileSync(file);
  const dbB = createExcelSync(reports, config, undefined, "b".repeat(64));
  assert.equal(dbB.status().file, null);
  assert.throws(() => dbB.sync(actor));
  assert.throws(() => dbB.configure({ file }));
  assert.equal(readFileSync(file).equals(snapshot), true);
});
