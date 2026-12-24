import { PrintValidationError } from "./errors.ts";
import { formatReceiptText, type StoreIdentity } from "./receipt.ts";
import type { PrinterAdapter } from "./types.ts";

export type PrinterChannel = "VIRTUAL" | "WINDOWS_SPOOLER_PENDING_VAL04";

export type PrinterConfig = {
  channel: PrinterChannel;
  deviceName: string | null;
  paperWidthMm: 58 | 80;
  val04Verified: boolean;
  updatedAtMs: number | null;
};

const UNSAFE_DEVICE_NAME_RE = /[\\/\x00-\x1f]|\.\./;

export function validatePrinterConfigInput(input: unknown): {
  channel: PrinterChannel;
  deviceName: string | null;
  paperWidthMm: 58 | 80;
} {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new PrintValidationError("Konfigurasi printer harus berupa objek.");
  }
  const record = input as Record<string, unknown>;
  const channel = record.channel;
  if (channel !== "VIRTUAL" && channel !== "WINDOWS_SPOOLER_PENDING_VAL04") {
    throw new PrintValidationError("Kanal printer tidak valid.");
  }
  let deviceName: string | null = null;
  if (record.deviceName !== undefined && record.deviceName !== null) {
    if (typeof record.deviceName !== "string") {
      throw new PrintValidationError("Nama perangkat printer harus berupa teks.");
    }
    const trimmed = record.deviceName.trim();
    if (trimmed.length === 0 || trimmed.length > 120 || UNSAFE_DEVICE_NAME_RE.test(trimmed)) {
      throw new PrintValidationError("Nama perangkat printer tidak valid atau mengandung karakter path berbahaya.");
    }
    deviceName = trimmed;
  }
  const rawWidth = record.paperWidthMm === undefined ? 58 : record.paperWidthMm;
  if (rawWidth !== 58 && rawWidth !== 80) {
    throw new PrintValidationError("Lebar kertas printer hanya mendukung 58mm atau 80mm.");
  }
  return { channel, deviceName, paperWidthMm: rawWidth };
}

export function formatTestSlipText(
  config: PrinterConfig,
  identity?: StoreIdentity,
  nowMs = Date.now(),
): string {
  const lines = [
    identity?.approved ? identity.storeName : "SAM MART POS (SANDBOX)",
    ...(identity?.approved && identity.tagline ? [identity.tagline] : []),
    "*** TEST SLIP PRINTER (BUKAN STRUK PENJUALAN) ***",
    `Kanal     : ${config.channel}`,
    `Perangkat : ${config.deviceName ?? "(Virtual / Default)"}`,
    `Kertas    : ${config.paperWidthMm}mm`,
    `Waktu     : ${new Date(nowMs).toISOString()}`,
    `VAL-04    : ${config.val04Verified ? "TERVERIFIKASI" : "BELUM DIUJI FISIK"}`,
  ];
  return lines.join("\n");
}

/**
 * Adapter VIRTUAL: tidak menyentuh perangkat keras maupun jaringan.
 * Dipakai sebagai jalur fallback/pratinjau DEMO sampai printer tujuan diuji.
 */
export function createVirtualPrinterAdapter(
  deps: { now?: () => number } = {},
): PrinterAdapter {
  const now = deps.now ?? (() => Date.now());
  return {
    channel: "VIRTUAL",
    print(receipt, identity) {
      return { ok: true, printedAtMs: now(), text: formatReceiptText(receipt, identity) };
    },
  };
}

/**
 * Adapter GAGAL (simulasi printer mati). Dipakai pada tes dan sebagai kontrak
 * kegagalan untuk adapter ESC/POS nyata: transaksi tetap COMMITTED, UI
 * menampilkan PRINTER_UNAVAILABLE, kasir mencetak ulang dari sale tersimpan.
 */
export function createFailingPrinterAdapter(
  reason = "Printer tidak dapat dihubungi.",
): PrinterAdapter {
  return {
    channel: "VIRTUAL_OFFLINE",
    print() {
      return { ok: false, reason };
    },
  };
}
