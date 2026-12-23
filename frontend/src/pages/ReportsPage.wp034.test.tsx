import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockDataSource } from "../api/mockDataSource";
import type {
  MemberBillingSummaryRow,
  PaymentReport,
  PosDataSource,
  ReceivableEntryResultDto,
  SessionUser,
} from "../api/types";
import { ReportsPage } from "./ReportsPage";

const ADMIN: SessionUser = {
  userId: 1,
  username: "admin.demo",
  displayName: "Admin DEMO",
  role: "ADMIN",
};

const REPORT: PaymentReport = {
  cash: { totalRp: 0, count: 0 },
  qrisManual: { totalRp: 0, count: 0, verifiedCount: 0 },
  totalRp: 0,
  qrisSales: [],
};

function billingRow(outstandingRp: number): MemberBillingSummaryRow {
  return {
    memberId: 5,
    memberCode: "00501",
    fullName: "Dosen Kredit",
    memberGroup: "DOSEN",
    periodKey: "2026-12",
    creditTotalRp: 40_000,
    repaymentTotalRp: 40_000 - outstandingRp,
    salaryDeductionTotalRp: 0,
    cashRepaidRp: 0,
    outstandingRp,
  };
}

function baseSource(overrides: Partial<PosDataSource> = {}): PosDataSource {
  const base = createMockDataSource({ latencyMs: 0 });
  return {
    ...base,
    authMode: "LOCAL_API",
    catalogMode: "LOCAL_API",
    getPaymentReport: vi.fn(async () => REPORT),
    ...overrides,
  };
}

async function openBillingTab(
  user: ReturnType<typeof userEvent.setup>,
  source: PosDataSource,
  currentUser: SessionUser = ADMIN,
) {
  render(
    <ReportsPage
      dataSource={source}
      currentUser={currentUser}
      onSessionExpired={vi.fn()}
    />,
  );
  await user.click(screen.getByRole("tab", { name: /Tagihan Member/ }));
}

describe("V2-WP-034 laporan: rekap tagihan & operasi piutang member (kandidat)", () => {
  afterEach(() => {
    cleanup();
  });

  it("fail-closed: tab tagihan member tidak tampil bila candidateMemberEnabled bukan true", async () => {
    const source = baseSource({
      getMemberBillingSummary: vi.fn(async () => [billingRow(40_000)]),
    });
    render(
      <ReportsPage dataSource={source} currentUser={ADMIN} onSessionExpired={vi.fn()} />,
    );
    await screen.findByRole("tab", { name: /Pembayaran/ });
    expect(screen.queryByRole("tab", { name: /Tagihan Member/ })).toBeNull();
  });

  it("NEG-01 & NEG-02: overpay transfer/potongan gaji ditolak, saldo disegarkan, dan bukti dibedakan dari alokasi", async () => {
    let billingCall = 0;
    const getMemberBillingSummary = vi.fn(async () => {
      billingCall += 1;
      if (billingCall === 1) return [billingRow(40_000)];
      if (billingCall === 2) return [billingRow(25_000)];
      return [billingRow(15_000)];
    });
    const repayReceivable = vi.fn(async (): Promise<ReceivableEntryResultDto> => ({
      id: 11,
      entryKey: "rep-bank-1",
      memberId: 5,
      periodKey: "2026-12",
      kind: "REPAYMENT",
      deltaRp: -15_000,
      paymentChannel: "BANK_PROOF_MANUAL",
      evidenceRef: "TRF-001",
      cashMovementId: null,
      receivableBalanceAfterRp: 25_000,
      actorId: 1,
      createdAtMs: 1_700_000_002_000,
      duplicate: false,
    }));
    const settleSalaryDeduction = vi.fn(async (): Promise<ReceivableEntryResultDto> => ({
      id: 12,
      entryKey: "sal-1",
      memberId: 5,
      periodKey: "2026-12",
      kind: "SALARY_DEDUCTION_SETTLEMENT",
      deltaRp: -10_000,
      paymentChannel: "SALARY_DEDUCTION",
      evidenceRef: "SK-POTONG-001",
      cashMovementId: null,
      receivableBalanceAfterRp: 15_000,
      actorId: 1,
      createdAtMs: 1_700_000_003_000,
      duplicate: false,
    }));
    const source = baseSource({
      candidateMemberEnabled: true,
      getMemberBillingSummary,
      repayReceivable,
      settleSalaryDeduction,
    });
    const user = userEvent.setup();
    await openBillingTab(user, source);

    await user.click(screen.getByRole("button", { name: "Muat Rekap Tagihan" }));
    expect(await screen.findByTestId("member-billing-row-5-2026-12")).toBeTruthy();
    expect(getMemberBillingSummary).toHaveBeenCalledWith({
      memberId: undefined,
      periodKey: undefined,
      onlyOutstanding: false,
    });

    await user.click(screen.getByRole("button", { name: "Pilih Member untuk Operasi" }));
    expect(screen.getByTestId("operating-outstanding").textContent).toContain("Rp40.000");

    // NEG-01 transfer: nominal melebihi sisa piutang ditolak sebelum backend
    await user.type(screen.getByLabelText("Nominal pelunasan transfer (Rp)"), "50000");
    await user.type(screen.getByLabelText("Referensi bukti transfer"), "TRF-OVER");
    const bankButton = screen.getByRole("button", { name: "Catat Pelunasan Transfer" }) as HTMLButtonElement;
    expect(bankButton.disabled).toBe(true);
    expect(
      screen.getByText(
        "Nominal pelunasan melebihi sisa piutang periode target. Periksa kembali nominal.",
      ),
    ).toBeTruthy();
    expect(repayReceivable).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Nominal pelunasan transfer (Rp)"));
    await user.type(screen.getByLabelText("Nominal pelunasan transfer (Rp)"), "15000");
    await user.clear(screen.getByLabelText("Referensi bukti transfer"));
    await user.type(screen.getByLabelText("Referensi bukti transfer"), "TRF-001");
    await waitFor(() => expect(bankButton.disabled).toBe(false));
    await user.click(bankButton);

    await waitFor(() => expect(repayReceivable).toHaveBeenCalledTimes(1));
    expect(repayReceivable).toHaveBeenCalledWith(
      expect.objectContaining({
        memberId: 5,
        periodKey: "2026-12",
        amountRp: 15_000,
        paymentChannel: "BANK_PROOF_MANUAL",
        evidenceRef: "TRF-001",
      }),
    );
    await waitFor(() => expect(getMemberBillingSummary).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.getByTestId("operating-outstanding").textContent).toContain("Rp25.000"),
    );

    await waitFor(() => {
      const bankProof = screen.getByRole("region", { name: "Bukti pendanaan member" });
      expect(bankProof.textContent).toContain("PELUNASAN PIUTANG TRANSFER");
      expect(bankProof.textContent).toContain("REPAYMENT_BANK");
      expect(bankProof.textContent).not.toContain("ALOKASI BULANAN");
      expect(bankProof.textContent).not.toContain("PIUTANG KREDIT");
    });

    // NEG-01 potongan gaji: overpay ditolak dan bukti wajib dikonfirmasi
    await user.type(screen.getByLabelText("Nominal potongan gaji (Rp)"), "30000");
    await user.type(screen.getByLabelText("Dokumen potongan gaji"), "SK-POTONG-001");
    await user.click(screen.getByRole("checkbox", { name: /Saya mengonfirmasi bukti potongan gaji diterima/ }));
    const salaryButton = screen.getByRole("button", { name: "Catat Pelunasan Potongan Gaji" }) as HTMLButtonElement;
    expect(salaryButton.disabled).toBe(true);
    expect(
      screen.getByText(
        "Nominal potongan gaji melebihi sisa piutang periode target. Periksa kembali nominal.",
      ),
    ).toBeTruthy();
    expect(settleSalaryDeduction).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Nominal potongan gaji (Rp)"));
    await user.type(screen.getByLabelText("Nominal potongan gaji (Rp)"), "10000");
    await waitFor(() => expect(salaryButton.disabled).toBe(false));
    await user.click(salaryButton);

    await waitFor(() => expect(settleSalaryDeduction).toHaveBeenCalledTimes(1));
    expect(settleSalaryDeduction).toHaveBeenCalledWith(
      expect.objectContaining({
        memberId: 5,
        periodKey: "2026-12",
        amountRp: 10_000,
        documentRef: "SK-POTONG-001",
        settlementProofConfirmed: true,
      }),
    );
    await waitFor(() => expect(getMemberBillingSummary).toHaveBeenCalledTimes(3));
    await waitFor(() =>
      expect(screen.getByTestId("operating-outstanding").textContent).toContain("Rp15.000"),
    );

    await waitFor(() => {
      const salaryProof = screen.getByRole("region", { name: "Bukti pendanaan member" });
      expect(salaryProof.textContent).toContain("PELUNASAN POTONGAN GAJI");
      expect(salaryProof.textContent).toContain("SALARY_DEDUCTION");
      expect(salaryProof.textContent).not.toContain("ALOKASI BULANAN");
    });
  });

  it("CASHIER hanya membaca rekap; operasi admin tidak ditampilkan di UI (otorisasi tetap di backend)", async () => {
    const source = baseSource({
      candidateMemberEnabled: true,
      getMemberBillingSummary: vi.fn(async () => [billingRow(40_000)]),
    });
    const user = userEvent.setup();
    await openBillingTab(user, source, { ...ADMIN, userId: 2, role: "CASHIER" });

    await user.click(screen.getByRole("button", { name: "Muat Rekap Tagihan" }));
    expect(await screen.findByTestId("member-billing-row-5-2026-12")).toBeTruthy();
    expect(screen.getByText(/hanya untuk ADMIN/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Catat Pelunasan Transfer" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Catat Pelunasan Potongan Gaji" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Catat Top-Up Alokasi" })).toBeNull();
  });
});
