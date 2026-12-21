import { multiplyRp } from "./money";

/**
 * Keranjang DRAFT di sisi UI. Ini BUKAN penjualan: tidak ada sale, pembayaran,
 * atau mutasi stok yang dibuat dari sini (POS-03.07). Harga dan stok final tetap
 * divalidasi backend saat checkout (POS-03.03, POS-03.06; TASK-016 belum ada).
 */
export interface CartProduct {
  id: number;
  sku: string;
  name: string;
  priceRp: number;
  stock: number;
}

export interface CartLine {
  productId: number;
  sku: string;
  name: string;
  unitPriceRp: number;
  quantity: number;
  /** Diskon persentase per baris (0..100, default 0). */
  discountPct?: number;
  /** Stok dari katalog saat barang dimuat; hanya petunjuk UI, bukan sumber kebenaran. */
  stockHint: number;
}

export type AddResult =
  | { ok: true; lines: CartLine[] }
  | { ok: false; reason: "INSUFFICIENT_STOCK" | "INVALID_QUANTITY"; lines: CartLine[] };

export function addProduct(lines: CartLine[], product: CartProduct, quantity = 1): AddResult {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    return { ok: false, reason: "INVALID_QUANTITY", lines };
  }
  const existing = lines.find((line) => line.productId === product.id);
  const nextQuantity = (existing?.quantity ?? 0) + quantity;
  if (nextQuantity > product.stock) {
    return { ok: false, reason: "INSUFFICIENT_STOCK", lines };
  }
  if (existing) {
    return {
      ok: true,
      lines: lines.map((line) =>
        line.productId === product.id ? { ...line, quantity: nextQuantity, stockHint: product.stock } : line,
      ),
    };
  }
  return {
    ok: true,
    lines: [
      ...lines,
      {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unitPriceRp: product.priceRp,
        quantity,
        stockHint: product.stock,
      },
    ],
  };
}

export function setQuantity(lines: CartLine[], productId: number, quantity: number): AddResult {
  const line = lines.find((item) => item.productId === productId);
  if (!line || !Number.isSafeInteger(quantity) || quantity <= 0) {
    return { ok: false, reason: "INVALID_QUANTITY", lines };
  }
  if (quantity > line.quantity && quantity > line.stockHint) {
    return { ok: false, reason: "INSUFFICIENT_STOCK", lines };
  }
  return {
    ok: true,
    lines: lines.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
  };
}

export function removeLine(lines: CartLine[], productId: number): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

export function setDiscountPct(lines: CartLine[], productId: number, discountPct: number): CartLine[] {
  const clamped = Number.isFinite(discountPct) ? Math.max(0, Math.min(100, Math.round(discountPct))) : 0;
  return lines.map((line) => (line.productId === productId ? { ...line, discountPct: clamped } : line));
}

export function lineDiscountRp(line: CartLine): number {
  const gross = multiplyRp(line.unitPriceRp, line.quantity);
  if (gross === null) {
    return 0;
  }
  const pct = line.discountPct ?? 0;
  if (pct <= 0) {
    return 0;
  }
  return Math.round((gross * Math.min(100, Math.max(0, pct))) / 100);
}

export function lineTotalRp(line: CartLine): number | null {
  const gross = multiplyRp(line.unitPriceRp, line.quantity);
  if (gross === null) {
    return null;
  }
  return gross - lineDiscountRp(line);
}

/** Total draft; null jika ada baris yang tidak bisa dihitung dengan aman. */
export function cartTotalRp(lines: CartLine[]): number | null {
  let total = 0;
  for (const line of lines) {
    const subtotal = lineTotalRp(line);
    if (subtotal === null) {
      return null;
    }
    total += subtotal;
    if (!Number.isSafeInteger(total)) {
      return null;
    }
  }
  return total;
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((count, line) => count + line.quantity, 0);
}

/**
 * V2-WP-028 (NEG-01): Sinkronkan harga keranjang draft dengan quote terbaru dari backend.
 * Tidak pernah mengunci total final di client; backend tetap sumber kebenaran.
 */
export function syncCartPricesFromQuote(
  lines: CartLine[],
  quoteItems: Array<{ productId: number; unitPriceRp: number }>,
): { lines: CartLine[]; changed: boolean } {
  const quotePriceByProduct = new Map<number, number>();
  for (const item of quoteItems) {
    if (Number.isSafeInteger(item.productId) && Number.isSafeInteger(item.unitPriceRp) && item.unitPriceRp >= 0) {
      quotePriceByProduct.set(item.productId, item.unitPriceRp);
    }
  }
  let changed = false;
  const nextLines = lines.map((line) => {
    const serverPrice = quotePriceByProduct.get(line.productId);
    if (serverPrice !== undefined && serverPrice !== line.unitPriceRp) {
      changed = true;
      return { ...line, unitPriceRp: serverPrice };
    }
    return line;
  });
  return { lines: changed ? nextLines : lines, changed };
}

/** V2-WP-028 (NEG-01): Serialisasi draft keranjang untuk bertahan lintas reload/restart. */
export function serializeCartDraft(lines: CartLine[]): string {
  return JSON.stringify({ version: 1, lines });
}

/** V2-WP-028 (NEG-01): Parse draft keranjang tersimpan secara aman (return [] jika korup). */
export function parseCartDraft(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { version?: unknown }).version !== 1 ||
      !Array.isArray((parsed as { lines?: unknown }).lines)
    ) {
      return [];
    }
    const items = (parsed as { lines: unknown[] }).lines;
    const valid: CartLine[] = [];
    for (const item of items) {
      if (typeof item !== "object" || item === null) return [];
      const row = item as Partial<CartLine>;
      if (
        !Number.isSafeInteger(row.productId) ||
        typeof row.sku !== "string" ||
        typeof row.name !== "string" ||
        !Number.isSafeInteger(row.unitPriceRp) ||
        (row.unitPriceRp ?? -1) < 0 ||
        !Number.isSafeInteger(row.quantity) ||
        (row.quantity ?? 0) <= 0 ||
        !Number.isSafeInteger(row.stockHint)
      ) {
        return [];
      }
      if (
        row.discountPct !== undefined &&
        (typeof row.discountPct !== "number" ||
          !Number.isFinite(row.discountPct) ||
          row.discountPct < 0 ||
          row.discountPct > 100)
      ) {
        return [];
      }
      valid.push({
        productId: row.productId!,
        sku: row.sku,
        name: row.name,
        unitPriceRp: row.unitPriceRp!,
        quantity: row.quantity!,
        stockHint: row.stockHint!,
        ...(typeof row.discountPct === "number" ? { discountPct: row.discountPct } : {}),
      });
    }
    return valid;
  } catch {
    return [];
  }
}

