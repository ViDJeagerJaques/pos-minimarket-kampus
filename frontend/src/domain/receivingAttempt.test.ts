import { describe, expect, it } from "vitest";
import type { ReceiveGoodsInput } from "../api/types";
import {
  clearReceivingDraftSnapshot,
  isUnresolvedReceipt,
  loadReceivingDraftSnapshot,
  saveReceivingDraftSnapshot,
  type ReceiptAttempt,
} from "./receivingAttempt";

const payload: ReceiveGoodsInput = {
  receiptKey: "rcv_x",
  supplierId: 1,
  items: [{ productId: 1, quantity: 1 }],
  supplierRef: null,
};

function attempt(status: ReceiptAttempt["status"]): ReceiptAttempt {
  return { receiptKey: payload.receiptKey, payload, status, result: null, error: null };
}

describe("TASK-027 domain receivingAttempt", () => {
  it("PENDING dan UNKNOWN dikunci; COMMITTED dan REJECTED tidak", () => {
    expect(isUnresolvedReceipt(attempt("PENDING"))).toBe(true);
    expect(isUnresolvedReceipt(attempt("UNKNOWN"))).toBe(true);
    expect(isUnresolvedReceipt(attempt("COMMITTED"))).toBe(false);
    expect(isUnresolvedReceipt(attempt("REJECTED"))).toBe(false);
    expect(isUnresolvedReceipt(null)).toBe(false);
  });

  it("V2-WP-024 NEG-01: draft penerimaan dan faktur dipersistensikan lintas reload lalu dibersihkan saat reset", () => {
    saveReceivingDraftSnapshot(42, {
      supplierId: "1",
      supplierRef: "SJ-42",
      purchaseInvoiceNo: "INV-001",
      taxInvoiceNo: "FP-001",
      npwpRef: "01.234.567.8-999.000",
      purchaseAmountRp: "250000",
      draftStatus: "SUBMITTED",
      draftId: 7,
    });
    const loaded = loadReceivingDraftSnapshot(42);
    expect(loaded?.purchaseInvoiceNo).toBe("INV-001");
    expect(loaded?.taxInvoiceNo).toBe("FP-001");
    expect(loaded?.draftStatus).toBe("SUBMITTED");
    expect(loaded?.draftId).toBe(7);

    clearReceivingDraftSnapshot(42);
    expect(loadReceivingDraftSnapshot(42)).toBeNull();
  });
});
