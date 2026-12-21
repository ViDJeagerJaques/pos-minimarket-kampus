import type { ReceiveGoodsInput, ReceiptResult } from "../api/types";

/**
 * Upaya penerimaan dimiliki sesi (App), bukan halaman: berpindah halaman atau
 * unmount tidak boleh membuang receiptKey/payload saat hasil belum pasti.
 */
export type ReceiptAttemptStatus = "PENDING" | "UNKNOWN" | "COMMITTED" | "REJECTED";

export type ReceiptAttempt = {
  /** Identitas upaya yang tidak berubah sampai upaya selesai. */
  receiptKey: string;
  /** Snapshot payload yang dikirim; dipakai ulang apa adanya saat retry. */
  payload: ReceiveGoodsInput;
  status: ReceiptAttemptStatus;
  result: ReceiptResult | null;
  error: string | null;
};

export function newReceiptKey(): string {
  const random =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `rcv_${random}`;
}

/**
 * Upaya yang hasilnya belum pasti: jangan dibuang atau diganti kuncinya.
 * REJECTED sengaja tidak termasuk — tolakan terkonfirmasi (mis. DEMO_UNSUPPORTED)
 * menjamin tidak ada penerimaan yang tersimpan, sehingga draft boleh dikoreksi.
 */
export function isUnresolvedReceipt(attempt: ReceiptAttempt | null): boolean {
  return attempt !== null && (attempt.status === "PENDING" || attempt.status === "UNKNOWN");
}

/**
 * Kandidat V2-WP-024 (NEG-01 / GAP-V2-014): simpan draft penerimaan & faktur
 * secara lokal per pengguna agar tidak hilang saat reload/tutup jendela sebelum commit.
 */
export type PersistedReceivingDraftSnapshot = {
  supplierId: string;
  supplierRef: string;
  purchaseInvoiceNo: string;
  taxInvoiceNo: string;
  npwpRef: string;
  purchaseAmountRp: string;
  draftStatus: "DRAFT" | "SUBMITTED" | "APPROVED" | "COMMITTED";
  draftId: number | null;
};

const DRAFT_PREFIX = "pos.receiving.draft.";

export function saveReceivingDraftSnapshot(
  userId: number,
  snapshot: PersistedReceivingDraftSnapshot,
): void {
  try {
    globalThis.localStorage?.setItem(`${DRAFT_PREFIX}${userId}`, JSON.stringify(snapshot));
  } catch {
    // Penyimpanan lokal penuh/diblokir: jangan gagalkan alur penerimaan.
  }
}

export function loadReceivingDraftSnapshot(
  userId: number,
): PersistedReceivingDraftSnapshot | null {
  try {
    const raw = globalThis.localStorage?.getItem(`${DRAFT_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedReceivingDraftSnapshot>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      supplierId: typeof parsed.supplierId === "string" ? parsed.supplierId : "",
      supplierRef: typeof parsed.supplierRef === "string" ? parsed.supplierRef : "",
      purchaseInvoiceNo: typeof parsed.purchaseInvoiceNo === "string" ? parsed.purchaseInvoiceNo : "",
      taxInvoiceNo: typeof parsed.taxInvoiceNo === "string" ? parsed.taxInvoiceNo : "",
      npwpRef: typeof parsed.npwpRef === "string" ? parsed.npwpRef : "",
      purchaseAmountRp: typeof parsed.purchaseAmountRp === "string" ? parsed.purchaseAmountRp : "",
      draftStatus:
        parsed.draftStatus === "SUBMITTED" ||
        parsed.draftStatus === "APPROVED" ||
        parsed.draftStatus === "COMMITTED"
          ? parsed.draftStatus
          : "DRAFT",
      draftId: typeof parsed.draftId === "number" && Number.isSafeInteger(parsed.draftId) && parsed.draftId > 0 ? parsed.draftId : null,
    };
  } catch {
    return null;
  }
}

export function clearReceivingDraftSnapshot(userId: number): void {
  try {
    globalThis.localStorage?.removeItem(`${DRAFT_PREFIX}${userId}`);
  } catch {
    // Abaikan kegagalan pembersihan storage lokal.
  }
}
