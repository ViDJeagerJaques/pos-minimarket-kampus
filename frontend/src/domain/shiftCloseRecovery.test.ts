import { beforeEach, describe, expect, it } from "vitest";
import { clearReceivingRecovery, hasCheckoutRecovery, loadReceivingRecovery, saveReceivingRecovery } from "./shiftCloseRecovery";

describe("shiftCloseRecovery", () => {
  beforeEach(() => localStorage.clear());

  it("membedakan ID kasir dengan awalan angka yang sama", () => {
    localStorage.setItem("pos.checkout.recovery.1.co_1", "{}");
    expect(hasCheckoutRecovery(1)).toBe(true);
    expect(hasCheckoutRecovery(10)).toBe(false);
  });

  it("menerima kunci legacy tanpa titik", () => {
    localStorage.setItem("pos.checkout.recovery.2", "{}");
    expect(hasCheckoutRecovery(2)).toBe(true);
  });

  it("menyimpan dan memulihkan recovery penerimaan untuk pemiliknya", () => {
    saveReceivingRecovery(7, "rcv_same", { receiptKey: "rcv_same" });
    expect(loadReceivingRecovery(7)).toEqual({ receiptKey: "rcv_same", payload: { receiptKey: "rcv_same" } });
    expect(loadReceivingRecovery(70)).toBeNull();
    clearReceivingRecovery(7);
    expect(loadReceivingRecovery(7)).toBeNull();
  });
});
