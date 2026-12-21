import type { CheckoutPaymentMethod } from "../../../shared/checkoutHash.ts";

export type CheckoutStatus = "PREPARED" | "COMMITTED" | "ABANDONED";

export type CheckoutQuoteItem = {
  productId: number;
  sku: string;
  name: string;
  quantity: number;
  unitPriceRp: number;
  lineTotalRp: number;
};

export type CheckoutQuote = {
  shiftId: number;
  cashierId: number;
  items: CheckoutQuoteItem[];
  totalRp: number;
  payment: {
    method: CheckoutPaymentMethod;
  };
};

export type PrepareCheckoutInput = {
  attemptKey?: unknown;
  shiftId?: unknown;
  items?: unknown;
  payment?: unknown;
};

export type PrepareCheckoutResult = {
  attemptKey: string;
  requestHash: string;
  status: "PREPARED";
  quote: CheckoutQuote;
};

export type CommitCheckoutInput = {
  attemptKey?: unknown;
  requestHash?: unknown;
  paymentConfirmation?: unknown;
};

export type QrisVerification =
  | { status: "pending" }
  | { status: "verified"; verifiedBy: number; verifiedAtMs: number };

export type CommittedPaymentSummary = {
  method: CheckoutPaymentMethod;
  amountRp: number;
  cashReceivedRp: number | null;
  changeRp: number | null;
  verifiedBy: number | null;
  verifiedAtMs: number | null;
  /** Referensi bukti opsional dari kasir; bukan data rekening/kredensial bank. */
  evidenceRef: string | null;
};

export type CommitCheckoutResult = {
  saleId: number;
  saleNo: string;
  attemptKey: string;
  requestHash: string;
  status: "COMMITTED";
  totalRp: number;
  committedAtMs: number;
  payment: CommittedPaymentSummary;
  /** Seluruh baris pembayaran (termasuk split CASH + QRIS_MANUAL; tanpa LIMIT 1 / NEG-01). */
  payments?: CommittedPaymentSummary[];
  /** Hanya diisi untuk QRIS_MANUAL: status verifikasi dari sesi/jam backend. */
  qrisVerification?: QrisVerification;
};

// ============================================================================
// V2-WP-027 (Kandidat Sandbox): Multi-satuan, Diskon Item, EDC Manual, Split
// Status: SEBAGIAN — BIZ-01..07, 12..16, 25 masih PENDING.
// ============================================================================

export type ExternalPaymentStatus = "SUCCEEDED" | "FAILED" | "UNKNOWN";

export type EdcManualPaymentInput = {
  amountRp: unknown;
  referenceCode: unknown;
  externalStatus: unknown;
  [extra: string]: unknown;
};

export type ValidatedEdcManualPayment = {
  method: "EDC_MANUAL";
  amountRp: number;
  referenceCode: string;
  externalStatus: "SUCCEEDED";
  /** Tidak ada integrasi bank otomatis; PAN/PIN/CVV dilarang disimpan. */
  isExternalManual: true;
};

export type LineDiscountInput = {
  kind: "NOMINAL" | "PERCENT";
  value: unknown;
};

export type ValidatedLineDiscount = {
  grossLineTotalRp: number;
  discountRp: number;
  netLineTotalRp: number;
};

export type SplitPaymentInput = {
  attemptKey?: unknown;
  shiftId?: unknown;
  items?: unknown;
  cashAmountRp?: unknown;
  cashReceivedRp?: unknown;
  qrisAmountRp?: unknown;
  qrisExternalStatus?: unknown;
  qrisEvidenceRef?: unknown;
};

export type SplitPaymentResult = CommitCheckoutResult & {
  payments: CommittedPaymentSummary[];
  cashReceivedRp: number;
  changeRp: number;
};

export type CheckoutStatusResult =
  | {
      attemptKey: string;
      requestHash: string;
      status: "PREPARED";
      quote: CheckoutQuote | null;
      qrisVerification?: QrisVerification;
    }
  | {
      attemptKey: string;
      requestHash: string;
      status: "ABANDONED";
      abandonedAtMs: number;
    }
  | CommitCheckoutResult;

