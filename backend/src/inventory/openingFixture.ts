import type { DatabaseSync } from "node:sqlite";
import { writeInventoryAudit } from "./audit.ts";
import { ConflictError, NotFoundError, ValidationError } from "./errors.ts";
import type { OpeningFixtureEntry, OpeningFixtureResult } from "./types.ts";

/**
 * Fixture saldo awal sintetis untuk pengujian/QA. Bukan penerimaan operasional
 * (TASK-025) dan bukan checkout (TASK-016).
 *
 * Pencegahan duplikasi:
 *  - partial unique index `ux_movements_opening_product` menjamin maksimal satu
 *    mutasi OPENING per produk, bahkan saat dua proses bersamaan;
 *  - fixture dengan `batchRef` sama untuk produk yang sama dilewati
 *    (idempoten), sedangkan batch berbeda ditolak 409.
 *
 * Semua mutasi + audit berada dalam satu transaksi; kegagalan di tengah
 * rollback utuh.
 */
export type ApplyOpeningFixtureInput = {
  batchRef: string;
  entries: OpeningFixtureEntry[];
  actorId: number;
  now?: () => number;
};

const MAX_BATCH_REF_LENGTH = 80;

function normalizeBatchRef(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("batchRef harus berupa teks.", "batchRef");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new ValidationError("batchRef tidak boleh kosong.", "batchRef");
  }
  if (trimmed.length > MAX_BATCH_REF_LENGTH) {
    throw new ValidationError(
      `batchRef maksimum ${MAX_BATCH_REF_LENGTH} karakter.`,
      "batchRef",
    );
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ValidationError("batchRef memuat karakter kontrol.", "batchRef");
  }
  return trimmed;
}

function normalizeEntries(value: unknown): OpeningFixtureEntry[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError("entries harus daftar tidak kosong.", "entries");
  }
  const seen = new Set<number>();
  const entries: OpeningFixtureEntry[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) {
      throw new ValidationError("entries harus objek.", "entries");
    }
    const productId = (item as { productId?: unknown }).productId;
    const quantity = (item as { quantity?: unknown }).quantity;
    if (
      typeof productId !== "number" ||
      !Number.isSafeInteger(productId) ||
      productId <= 0
    ) {
      throw new ValidationError("productId harus ID positif.", "entries");
    }
    if (
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      throw new ValidationError("quantity harus bilangan bulat positif.", "entries");
    }
    if (seen.has(productId)) {
      throw new ValidationError(`productId ganda di entries: ${productId}.`, "entries");
    }
    seen.add(productId);
    entries.push({ productId, quantity });
  }
  return entries;
}

function assertActiveActor(db: DatabaseSync, actorId: number): void {
  const row = db
    .prepare("SELECT 1 AS found FROM users WHERE id = ? AND active = 1")
    .get(actorId) as { found: number } | undefined;
  if (!row) {
    throw new ValidationError("actorId bukan pengguna aktif.", "actorId");
  }
}

export function applyOpeningFixture(
  db: DatabaseSync,
  input: ApplyOpeningFixtureInput,
): OpeningFixtureResult {
  const batchRef = normalizeBatchRef(input?.batchRef);
  const entries = normalizeEntries(input?.entries);
  const actorId = input?.actorId;
  if (typeof actorId !== "number" || !Number.isSafeInteger(actorId) || actorId <= 0) {
    throw new ValidationError("actorId harus ID positif.", "actorId");
  }
  const now = input.now ?? (() => Date.now());

  const applied: OpeningFixtureResult["applied"] = [];
  const skipped: OpeningFixtureResult["skipped"] = [];

  db.exec("BEGIN IMMEDIATE");
  try {
    assertActiveActor(db, actorId);
    const productStmt = db.prepare("SELECT id, sku FROM products WHERE id = ?");
    const openingStmt = db.prepare(
      "SELECT opening_batch_ref FROM inventory_movements WHERE product_id = ? AND kind = 'OPENING'",
    );
    const insertMovement = db.prepare(
      `INSERT INTO inventory_movements (
         product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms
       ) VALUES (?, 'OPENING', ?, ?, ?, ?)`,
    );

    for (const entry of entries) {
      const product = productStmt.get(entry.productId) as { id: number; sku: string } | undefined;
      if (!product) {
        throw new NotFoundError(`Produk ${entry.productId} tidak ditemukan.`);
      }
      const existing = openingStmt.get(entry.productId) as
        | { opening_batch_ref: string }
        | undefined;
      if (existing) {
        if (String(existing.opening_batch_ref) === batchRef) {
          skipped.push({
            productId: entry.productId,
            sku: String(product.sku),
            batchRef,
          });
          continue;
        }
        throw new ConflictError(
          `Produk ${entry.productId} sudah punya saldo awal batch ${String(
            existing.opening_batch_ref,
          )}.`,
          "batchRef",
        );
      }
      try {
        insertMovement.run(entry.productId, entry.quantity, batchRef, actorId, now());
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes("UNIQUE constraint failed")) {
          throw new ConflictError(
            `Produk ${entry.productId} sudah punya saldo awal lain.`,
            "batchRef",
          );
        }
        throw error;
      }
      writeInventoryAudit(db, {
        actorId,
        action: "STOCK_OPENING_IMPORTED",
        entityType: "products",
        entityId: entry.productId,
        details: { sku: String(product.sku), batchRef, quantity: entry.quantity },
        nowMs: now(),
      });
      applied.push({
        productId: entry.productId,
        sku: String(product.sku),
        quantity: entry.quantity,
      });
    }
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Error asli tetap dilempar.
    }
    throw error;
  }

  return { batchRef, applied, skipped };
}

export type RitelteamStagingRowStatus = "STAGED" | "QUARANTINED" | "DUPLICATE_SKIPPED";

export type RitelteamStagedRow = {
  rowIndex: number;
  status: "STAGED";
  sku: string;
  name: string;
  barcode: string | null;
  priceRp: number;
  openingStock: number;
  costRp: number | null;
  supplierCode: string | null;
  memberCode: string | null;
  receivableRp: number;
  purchaseDate: string | null;
  invoiceNo: string | null;
  purchaseTotalRp: number | null;
};

export type RitelteamQuarantinedRow = {
  rowIndex: number;
  status: "QUARANTINED";
  reasons: string[];
  rawSku: string | null;
  rawBarcodeType: string;
};

export type RitelteamSourceTotals = {
  skuCount?: number;
  totalOpeningStockUnits?: number;
  totalStockValueRp?: number | null;
  totalReceivablesRp?: number;
};

export type StageRitelteamExportInput = {
  batchKey: string;
  rows: Array<Record<string, unknown>>;
  knownSuppliers?: string[];
  knownMembers?: string[];
  sourceTotals?: RitelteamSourceTotals;
  previouslyStagedKeys?: ReadonlySet<string>;
};

export type RitelteamStagingReport = {
  batchKey: string;
  dryRunOnly: true;
  staged: RitelteamStagedRow[];
  quarantined: RitelteamQuarantinedRow[];
  duplicateSkippedCount: number;
  unknownCostCount: number;
  totals: {
    stagedSkuCount: number;
    stagedOpeningStockUnits: number;
    stagedKnownStockValueRp: number;
    hasUnknownCost: boolean;
    stagedReceivablesRp: number;
  };
  reconciliation: {
    matched: boolean;
    mismatches: string[];
  };
  stagedKeys: Set<string>;
};

/**
 * Dry-run staging, mapping, dan rekonsiliasi ekspor RitelTeam (V2-WP-046).
 * Tidak menyentuh database operasional dan tidak memakai nilai default diam-diam.
 */
export function stageRitelteamExport(input: StageRitelteamExportInput): RitelteamStagingReport {
  const batchKey = normalizeBatchRef(input?.batchKey);
  if (!Array.isArray(input?.rows)) {
    throw new ValidationError("rows harus berupa array.", "rows");
  }
  const knownSuppliers = input.knownSuppliers ? new Set(input.knownSuppliers) : null;
  const knownMembers = input.knownMembers ? new Set(input.knownMembers) : null;
  const seenSku = new Set<string>();
  const seenBarcode = new Set<string>();
  const stagedKeys = new Set<string>(input.previouslyStagedKeys ?? []);

  const staged: RitelteamStagedRow[] = [];
  const quarantined: RitelteamQuarantinedRow[] = [];
  let duplicateSkippedCount = 0;
  let unknownCostCount = 0;
  let stagedOpeningStockUnits = 0;
  let stagedKnownStockValueRp = 0;
  let hasUnknownCost = false;
  let stagedReceivablesRp = 0;

  for (let i = 0; i < input.rows.length; i += 1) {
    const raw = input.rows[i];
    const reasons: string[] = [];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      quarantined.push({ rowIndex: i, status: "QUARANTINED", reasons: ["INVALID_ROW_OBJECT"], rawSku: null, rawBarcodeType: typeof raw });
      continue;
    }

    const rawSku = typeof raw.sku === "string" ? raw.sku.trim() : "";
    if (!rawSku) reasons.push("INVALID_SKU");

    const rawName = typeof raw.name === "string" ? raw.name.trim() : "";
    if (!rawName) reasons.push("INVALID_NAME");

    // NEG-01: barcode bertipe numerik ditolak karena leading zero hilang saat konversi angka.
    let barcode: string | null = null;
    if (raw.barcode !== undefined && raw.barcode !== null && raw.barcode !== "") {
      if (typeof raw.barcode !== "string") {
        reasons.push("BARCODE_NUMERIC_TYPE_CORRUPTION");
      } else {
        const trimmedBc = raw.barcode.trim();
        if (!trimmedBc) reasons.push("INVALID_BARCODE");
        else barcode = trimmedBc;
      }
    }

    const priceRp = raw.priceRp;
    if (typeof priceRp !== "number" || !Number.isSafeInteger(priceRp) || priceRp < 0) {
      reasons.push("INVALID_PRICE");
    }

    const openingStock = raw.openingStock ?? 0;
    if (typeof openingStock !== "number" || !Number.isSafeInteger(openingStock) || openingStock < 0) {
      reasons.push("INVALID_STOCK");
    }

    // HPP tak diketahui disimpan sebagai null (bukan 0 diam-diam).
    let costRp: number | null = null;
    if (raw.costRp !== undefined && raw.costRp !== null && raw.costRp !== "") {
      if (typeof raw.costRp !== "number" || !Number.isSafeInteger(raw.costRp) || raw.costRp < 0) {
        reasons.push("INVALID_COST");
      } else {
        costRp = raw.costRp;
      }
    }

    const supplierCode =
      typeof raw.supplierCode === "string" && raw.supplierCode.trim() !== "" ? raw.supplierCode.trim() : null;
    if (supplierCode && knownSuppliers && !knownSuppliers.has(supplierCode)) {
      reasons.push("MISSING_SUPPLIER_FK");
    }

    const memberCode =
      typeof raw.memberCode === "string" && raw.memberCode.trim() !== "" ? raw.memberCode.trim() : null;
    const receivableRp = raw.receivableRp ?? 0;
    if (typeof receivableRp !== "number" || !Number.isSafeInteger(receivableRp) || receivableRp < 0) {
      reasons.push("INVALID_RECEIVABLE");
    }
    if ((memberCode || Number(receivableRp) > 0) && knownMembers && (!memberCode || !knownMembers.has(memberCode))) {
      reasons.push("MISSING_MEMBER_FK");
    }

    // OBS-12: kolom ekspor pembelian opsional (divalidasi tipe bila ada)
    let purchaseDate: string | null = null;
    if (raw.purchaseDate !== undefined && raw.purchaseDate !== null && raw.purchaseDate !== "") {
      if (typeof raw.purchaseDate !== "string" || !raw.purchaseDate.trim()) reasons.push("INVALID_PURCHASE_DATE");
      else purchaseDate = raw.purchaseDate.trim();
    }
    const invoiceNo = typeof raw.invoiceNo === "string" && raw.invoiceNo.trim() !== "" ? raw.invoiceNo.trim() : null;
    let purchaseTotalRp: number | null = null;
    if (raw.purchaseTotalRp !== undefined && raw.purchaseTotalRp !== null && raw.purchaseTotalRp !== "") {
      if (typeof raw.purchaseTotalRp !== "number" || !Number.isSafeInteger(raw.purchaseTotalRp) || raw.purchaseTotalRp < 0) {
        reasons.push("INVALID_PURCHASE_TOTAL");
      } else {
        purchaseTotalRp = raw.purchaseTotalRp;
      }
    }

    if (rawSku && seenSku.has(rawSku)) reasons.push("DUPLICATE_SKU");
    if (barcode && seenBarcode.has(barcode)) reasons.push("DUPLICATE_BARCODE");

    if (reasons.length > 0) {
      quarantined.push({
        rowIndex: i,
        status: "QUARANTINED",
        reasons,
        rawSku: rawSku || null,
        rawBarcodeType: typeof raw.barcode,
      });
      continue;
    }

    seenSku.add(rawSku);
    if (barcode) seenBarcode.add(barcode);

    const rowKey = `${rawSku}|${barcode ?? ""}`;
    if (stagedKeys.has(rowKey)) {
      duplicateSkippedCount += 1;
      continue;
    }
    stagedKeys.add(rowKey);

    const validStock = openingStock as number;
    const validRecv = receivableRp as number;
    if (costRp === null && validStock > 0) {
      unknownCostCount += 1;
      hasUnknownCost = true;
    } else if (costRp !== null) {
      stagedKnownStockValueRp += costRp * validStock;
    }
    stagedOpeningStockUnits += validStock;
    stagedReceivablesRp += validRecv;

    staged.push({
      rowIndex: i,
      status: "STAGED",
      sku: rawSku,
      name: rawName,
      barcode,
      priceRp: priceRp as number,
      openingStock: validStock,
      costRp,
      supplierCode,
      memberCode,
      receivableRp: validRecv,
      purchaseDate,
      invoiceNo,
      purchaseTotalRp,
    });
  }

  const mismatches: string[] = [];
  if (quarantined.length > 0) {
    mismatches.push(`QUARANTINED_ROWS:${quarantined.length}`);
  }
  const src = input.sourceTotals;
  if (src) {
    if (src.skuCount !== undefined && src.skuCount !== staged.length) {
      mismatches.push(`SKU_COUNT_MISMATCH:${staged.length}!=${src.skuCount}`);
    }
    if (src.totalOpeningStockUnits !== undefined && src.totalOpeningStockUnits !== stagedOpeningStockUnits) {
      mismatches.push(`STOCK_UNITS_MISMATCH:${stagedOpeningStockUnits}!=${src.totalOpeningStockUnits}`);
    }
    if (src.totalStockValueRp !== undefined && src.totalStockValueRp !== null && src.totalStockValueRp !== stagedKnownStockValueRp) {
      mismatches.push(`STOCK_VALUE_MISMATCH:${stagedKnownStockValueRp}!=${src.totalStockValueRp}`);
    }
    if (src.totalReceivablesRp !== undefined && src.totalReceivablesRp !== stagedReceivablesRp) {
      mismatches.push(`RECEIVABLES_MISMATCH:${stagedReceivablesRp}!=${src.totalReceivablesRp}`);
    }
  }

  return {
    batchKey,
    dryRunOnly: true,
    staged,
    quarantined,
    duplicateSkippedCount,
    unknownCostCount,
    totals: {
      stagedSkuCount: staged.length,
      stagedOpeningStockUnits,
      stagedKnownStockValueRp,
      hasUnknownCost,
      stagedReceivablesRp,
    },
    reconciliation: {
      matched: mismatches.length === 0,
      mismatches,
    },
    stagedKeys,
  };
}
