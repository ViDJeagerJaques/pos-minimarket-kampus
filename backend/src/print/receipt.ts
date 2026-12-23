import { PrintValidationError } from "./errors.ts";
import type { Receipt } from "./types.ts";

export type StoreIdentity = {
  storeName: string;
  tagline: string | null;
  address: string | null;
  phone: string | null;
  logoPath: string | null;
  approved: true;
};

const PLACEHOLDER_PATTERNS: readonly RegExp[] = [
  /data\s+sintetis/i,
  /belum\s+dikonfigurasi/i,
  /struk\s+demo/i,
  /placeholder/i,
  /lorem\s+ipsum/i,
  /\btodo\b/i,
  /\[.*\]/,
  /<.*>/,
];

const SAFE_LOGO_PATH = /^[A-Za-z0-9][A-Za-z0-9/_-]{0,120}\.(png|jpe?g|webp)$/i;

function assertNoPlaceholder(value: string, field: string): void {
  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (pattern.test(value)) {
      throw new PrintValidationError(
        `${field} tidak boleh memuat teks placeholder atau identitas DEMO yang belum disetujui.`,
      );
    }
  }
}

export function validateStoreIdentity(input: unknown): StoreIdentity {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new PrintValidationError("Identitas toko wajib berupa objek.");
  }
  const raw = input as Record<string, unknown>;
  if (raw.approved !== true) {
    throw new PrintValidationError(
      "Identitas toko wajib berstatus disetujui (approved: true) sebelum dipakai pada header struk.",
    );
  }
  if (typeof raw.storeName !== "string" || raw.storeName.trim().length === 0) {
    throw new PrintValidationError("Nama toko wajib diisi.");
  }
  const storeName = raw.storeName.trim();
  if (storeName.length > 80) {
    throw new PrintValidationError("Nama toko maksimal 80 karakter.");
  }
  assertNoPlaceholder(storeName, "Nama toko");

  const optionalText = (value: unknown, label: string, maxLen: number): string | null => {
    if (value === undefined || value === null) return null;
    if (typeof value !== "string") {
      throw new PrintValidationError(`${label} wajib berupa teks.`);
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    if (trimmed.length > maxLen) {
      throw new PrintValidationError(`${label} maksimal ${maxLen} karakter.`);
    }
    assertNoPlaceholder(trimmed, label);
    return trimmed;
  };

  const tagline = optionalText(raw.tagline, "Tagline", 120);
  const address = optionalText(raw.address, "Alamat", 160);
  const phone = optionalText(raw.phone, "Telepon", 40);

  let logoPath: string | null = null;
  if (raw.logoPath !== undefined && raw.logoPath !== null) {
    if (typeof raw.logoPath !== "string") {
      throw new PrintValidationError("Path logo wajib berupa teks.");
    }
    const trimmedLogo = raw.logoPath.trim();
    if (trimmedLogo.length > 0) {
      if (
        trimmedLogo.includes("..") ||
        trimmedLogo.includes("\\") ||
        trimmedLogo.includes("\0") ||
        /^[a-zA-Z]:/.test(trimmedLogo) ||
        /^(\/|https?:|file:|data:)/i.test(trimmedLogo) ||
        !SAFE_LOGO_PATH.test(trimmedLogo)
      ) {
        throw new PrintValidationError(
          "Path logo tidak aman. Gunakan aset lokal relatif berformat .png/.jpg/.jpeg/.webp tanpa '..' atau URL.",
        );
      }
      logoPath = trimmedLogo;
    }
  }

  return {
    storeName,
    tagline,
    address,
    phone,
    logoPath,
    approved: true,
  };
}

/** Format rupiah deterministik (tanpa locale) agar teks struk identik saat reprint. */
function rupiah(value: number | null): string {
  return value === null ? "—" : `Rp${value}`;
}

function transactionTime(committedAtMs: number): string {
  const date = new Date(committedAtMs);
  return Number.isNaN(date.getTime()) ? "waktu tidak diketahui" : date.toISOString();
}

/**
 * Struk virtual (TEKS) untuk DEMO atau dengan identitas toko tervalidasi.
 * Nomor penjualan, item, dan harga berasal dari snapshot penjualan tersimpan,
 * sehingga reprint dari saleId lama mempertahankan nomor penjualan, item, dan
 * harga walaupun harga katalog berubah. Header struk memakai identitas toko
 * yang disetujui saat ini (atau fallback DEMO bila belum dikonfigurasi).
 */
export function formatReceiptText(receipt: Receipt, identity?: StoreIdentity): string {
  const rule = "----------------------------------------";
  let headerLines: string[];
  if (identity !== undefined) {
    const valid = validateStoreIdentity(identity);
    headerLines = [
      valid.storeName,
      ...(valid.tagline ? [valid.tagline] : []),
      ...(valid.address ? [valid.address] : []),
      ...(valid.phone ? [`Telp: ${valid.phone}`] : []),
      ...(valid.logoPath ? [`[Logo lokal: ${valid.logoPath}]`] : []),
      "ASLI — PRATINJAU VIRTUAL",
    ];
  } else {
    headerLines = [
      "=== STRUK DEMO ===",
      "Minimarket Kampus (DATA SINTETIS)",
      "Belanja praktis untuk kebutuhan kampus",
      "Alamat dan telepon: belum dikonfigurasi (DEMO)",
      "ASLI — PRATINJAU VIRTUAL",
    ];
  }
  const lines: string[] = [
    ...headerLines,
    `No. Penjualan : ${receipt.saleNo}`,
    `Waktu         : ${transactionTime(receipt.committedAtMs)}`,
    ...(receipt.shiftId !== undefined ? [`Shift         : #${receipt.shiftId}`] : []),
    ...(receipt.cashierUsername ? [`Kasir         : ${receipt.cashierUsername}`] : []),
    rule,
  ];

  for (const item of receipt.items) {
    lines.push(`${item.name} (${item.sku})`);
    lines.push(
      `  ${item.quantity} x ${rupiah(item.unitPriceRp)} = ${rupiah(item.lineTotalRp)}`,
    );
    if (item.discountRp && item.discountRp > 0) {
      lines.push(`  Pot (${item.discountPct ?? 0}%): -${rupiah(item.discountRp)}`);
    }
  }

  lines.push(rule);
  lines.push(`BARIS: ${receipt.items.length} · QTY: ${receipt.items.reduce((sum, item) => sum + item.quantity, 0)}`);
  lines.push(`TOTAL : ${rupiah(receipt.totalRp)}`);
  if (receipt.payment.method === "CASH") {
    lines.push(`METODE: TUNAI`);
    lines.push(`Uang diterima: ${rupiah(receipt.payment.cashReceivedRp)}`);
    lines.push(`Kembalian    : ${rupiah(receipt.payment.changeRp)}`);
  } else if (receipt.payment.method === "ALLOCATION") {
    lines.push(`METODE: ALOKASI MEMBER (bukan tunai)`);
    if (receipt.payment.evidenceRef !== null) {
      lines.push(`Referensi    : ${receipt.payment.evidenceRef}`);
    }
    lines.push(`Alokasi member tidak masuk kas fisik.`);
  } else if (receipt.payment.method === "CREDIT") {
    lines.push(`METODE: KREDIT MEMBER / PIUTANG (bukan tunai)`);
    if (receipt.payment.evidenceRef !== null) {
      lines.push(`Referensi    : ${receipt.payment.evidenceRef}`);
    }
    lines.push(`Kredit menjadi piutang; tidak masuk kas fisik.`);
  } else {
    lines.push(`METODE: QRIS MANUAL (terverifikasi kasir)`);
    if (receipt.payment.evidenceRef !== null) {
      lines.push(`Referensi    : ${receipt.payment.evidenceRef}`);
    }
    lines.push(`QRIS tidak masuk kas fisik.`);
  }
  lines.push(rule);
  lines.push("* Pratinjau virtual DEMO, bukan bukti pembayaran.");
  lines.push("Terima kasih — Belanja praktis untuk kebutuhan kampus");
  lines.push("Kebijakan retur: belum ditetapkan pengelola.");
  return `${lines.join("\n")}\n`;
}
