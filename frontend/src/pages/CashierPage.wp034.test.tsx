import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMockDataSource } from "../api/mockDataSource";
import type {
  AllocationBalanceDto,
  BillingStatementDto,
  CommitAllocationCheckoutResultDto,
  MemberPublicSummary,
  MemberTransactionHistoryDto,
  PosDataSource,
  ReceivableEntryResultDto,
  ShiftSummary,
} from "../api/types";
import type { CartLine } from "../domain/cart";
import { CashierPage } from "./CashierPage";

const SHIFT: ShiftSummary = {
  id: 7,
  cashierId: 2,
  openedAtMs: 1_700_000_000_000,
  openingCashRp: 50_000,
};

const LINE: CartLine = {
  productId: 1,
  sku: "FX-001",
  name: "Fixture Produk",
  unitPriceRp: 5000,
  quantity: 1,
  stockHint: 5,
};

const MEMBER_A: MemberPublicSummary = {
  id: 1,
  memberCode: "00123",
  fullName: "Budi Santoso",
  memberGroup: "DOSEN",
  active: true,
  creditEligible: true,
  createdAtMs: 1_700_000_000_000,
  updatedAtMs: 1_700_000_000_000,
};

const MEMBER_B: MemberPublicSummary = {
  id: 2,
  memberCode: "00456",
  fullName: "Budi Santoso",
  memberGroup: "KARYAWAN",
  active: true,
  creditEligible: true,
  createdAtMs: 1_700_000_000_000,
  updatedAtMs: 1_700_000_000_000,
};

function balanceFor(memberId: number, balanceRp: number): AllocationBalanceDto {
  return {
    memberId,
    periodKey: "2026-12",
    topUpTotalRp: balanceRp + 5_000,
    debitTotalRp: 5_000,
    adjustmentTotalRp: 0,
    balanceRp,
    receivableCreated: false,
  };
}

function statementFor(memberId: number, outstandingRp: number): BillingStatementDto {
  return {
    memberId,
    periodKey: "2026-12",
    creditTotalRp: 40_000,
    repaymentTotalRp: 40_000 - outstandingRp,
    salaryDeductionTotalRp: 0,
    cashRepaidRp: 40_000 - outstandingRp,
    outstandingRp,
  };
}

function historyFor(memberId: number): MemberTransactionHistoryDto {
  return {
    memberId,
    sales: [],
    allocations: [],
    receivables: [],
  };
}

const REPAYMENT_RESULT: ReceivableEntryResultDto = {
  id: 9,
  entryKey: "rep-wp034-1",
  memberId: 1,
  periodKey: "2026-12",
  kind: "REPAYMENT",
  deltaRp: -40_000,
  paymentChannel: "CASH",
  evidenceRef: null,
  cashMovementId: 5,
  receivableBalanceAfterRp: 0,
  actorId: 2,
  createdAtMs: 1_700_000_002_000,
  duplicate: false,
};

const ALLOCATION_RESULT: CommitAllocationCheckoutResultDto = {
  saleId: 21,
  saleNo: "ALC-000021",
  attemptKey: "alc-co-wp034",
  requestHash: "b".repeat(64),
  status: "COMMITTED",
  totalRp: 5_000,
  committedAtMs: 1_700_000_003_000,
  memberId: 1,
  periodKey: "2026-12",
  allocationDebitedRp: 3_000,
  allocationBalanceAfterRp: 42_000,
  cashRemainderRp: 2_000,
  cashReceivedRp: 2_000,
  changeRp: 0,
  receivableCreated: false,
  duplicate: false,
};

function Harness({ source }: { source: PosDataSource }) {
  const [lines, setLines] = useState<CartLine[]>([LINE]);
  return (
    <CashierPage
      dataSource={source}
      lines={lines}
      draftId="draft-wp034"
      onDraftConsumed={vi.fn()}
      onDraftRestore={vi.fn()}
      onLinesChange={setLines}
      sessionEpoch={1}
      cashierId={2}
      onSessionExpired={vi.fn()}
    />
  );
}

function baseSource(overrides: Partial<PosDataSource> = {}): PosDataSource {
  const base = createMockDataSource({ latencyMs: 0 });
  return {
    ...base,
    authMode: "LOCAL_API",
    catalogMode: "LOCAL_API",
    getCurrentShift: vi.fn(async () => SHIFT),
    openShift: vi.fn(async () => SHIFT),
    candidateMemberEnabled: true,
    lookupMembers: vi.fn(async () => [MEMBER_A, MEMBER_B]),
    checkMemberCreditEligibility: vi.fn(async (memberId: number) =>
      memberId === MEMBER_B.id ? MEMBER_B : MEMBER_A,
    ),
    ...overrides,
  };
}

async function lookupAndSelect(
  user: ReturnType<typeof userEvent.setup>,
  index = 0,
) {
  await user.type(screen.getByLabelText("Cari Member"), "Budi");
  await user.click(screen.getByRole("button", { name: "Cari Member" }));
  const buttons = await screen.findAllByRole("button", { name: "Pilih Member" });
  await user.click(buttons[index]!);
  await waitFor(() => expect(screen.getByText(/Dipilih: #/)).toBeTruthy());
}

async function loadFinance(
  user: ReturnType<typeof userEvent.setup>,
  expectedBalanceText: string,
) {
  await user.type(screen.getByLabelText("Periode (YYYY-MM)"), "2026-12");
  await user.click(screen.getByRole("button", { name: "Muat Saldo & Tagihan" }));
  expect(await screen.findByText(expectedBalanceText)).toBeTruthy();
}

describe("V2-WP-034 kasir: alokasi, piutang, pelunasan member (kandidat)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("fail-closed: panel kandidat tidak tampil bila candidateMemberEnabled bukan true", async () => {
    const source = baseSource({
      candidateMemberEnabled: undefined,
      getAllocationBalance: vi.fn(async () => balanceFor(1, 45_000)),
    });
    render(<Harness source={source} />);
    await screen.findByPlaceholderText(/Arahkan scanner/);
    expect(screen.queryByLabelText("Lookup member kandidat V2-WP-031")).toBeNull();
    expect(screen.queryByLabelText("Operasional member kandidat V2-WP-034")).toBeNull();
  });

  it("NEG-01: menolak pelunasan melebihi sisa piutang dan menyegarkan saldo setelah commit", async () => {
    let statementCall = 0;
    const getBillingStatement = vi.fn(async (memberId: number) => {
      statementCall += 1;
      return statementFor(memberId, statementCall === 1 ? 40_000 : 0);
    });
    const repayReceivable = vi.fn(async () => REPAYMENT_RESULT);
    const source = baseSource({
      getAllocationBalance: vi.fn(async (memberId: number) => balanceFor(memberId, 45_000)),
      getBillingStatement,
      getMemberTransactionHistory: vi.fn(async (memberId: number) => historyFor(memberId)),
      repayReceivable,
    });
    const user = userEvent.setup();
    render(<Harness source={source} />);

    await lookupAndSelect(user);
    await loadFinance(user, "Rp45.000");

    const outstanding = await screen.findByTestId("cashier-outstanding");
    expect(outstanding.textContent).toContain("Rp40.000");

    // NEG-01: nominal melebihi sisa piutang ditolak di UI sebelum memanggil backend
    await user.type(screen.getByLabelText("Nominal pelunasan tunai (Rp)"), "50000");
    const repayButton = screen.getByRole("button", { name: "Catat Pelunasan Tunai" }) as HTMLButtonElement;
    expect(repayButton.disabled).toBe(true);
    expect(
      screen.getByText(
        "Nominal pelunasan melebihi sisa piutang periode target. Periksa kembali nominal.",
      ),
    ).toBeTruthy();
    expect(repayReceivable).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Nominal pelunasan tunai (Rp)"));
    await user.type(screen.getByLabelText("Nominal pelunasan tunai (Rp)"), "40000");
    await waitFor(() => expect(repayButton.disabled).toBe(false));
    await user.click(repayButton);

    await waitFor(() => expect(repayReceivable).toHaveBeenCalledTimes(1));
    expect(repayReceivable).toHaveBeenCalledWith(
      expect.objectContaining({
        memberId: 1,
        periodKey: "2026-12",
        amountRp: 40_000,
        paymentChannel: "CASH",
        shiftId: 7,
      }),
    );

    // Saldo/tagihan dimuat ulang dari backend setelah commit; sisa piutang menjadi Rp0
    await waitFor(() => expect(getBillingStatement).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByTestId("cashier-outstanding").textContent).toContain("Rp0"));
    expect((screen.getByRole("button", { name: "Catat Pelunasan Tunai" }) as HTMLButtonElement).disabled).toBe(true);

    // NEG-02: bukti pelunasan tunai dibedakan dari alokasi & piutang kredit
    const proof = screen.getByRole("region", { name: "Bukti pendanaan member" });
    expect(proof.textContent).toContain("PELUNASAN PIUTANG TUNAI");
    expect(proof.textContent).toContain("REPAYMENT_CASH");
    expect(proof.textContent).not.toContain("ALOKASI BULANAN");
  });

  it("NEG-02: checkout alokasi menampilkan bukti alokasi (bukan piutang) dan menyegarkan saldo", async () => {
    let balanceCall = 0;
    const getAllocationBalance = vi.fn(async (memberId: number) => {
      balanceCall += 1;
      return balanceFor(memberId, balanceCall === 1 ? 45_000 : 42_000);
    });
    const commitAllocationCheckout = vi.fn(async () => ALLOCATION_RESULT);
    const source = baseSource({
      getAllocationBalance,
      getBillingStatement: vi.fn(async (memberId: number) => statementFor(memberId, 0)),
      getMemberTransactionHistory: vi.fn(async (memberId: number) => historyFor(memberId)),
      commitAllocationCheckout,
    });
    const user = userEvent.setup();
    render(<Harness source={source} />);

    await lookupAndSelect(user);
    await loadFinance(user, "Rp45.000");

    await user.type(screen.getByLabelText("Nominal alokasi (Rp)"), "3000");
    await user.type(screen.getByLabelText("Uang tunai diterima (Rp)"), "2000");
    await user.click(screen.getByRole("button", { name: "Commit Checkout Alokasi" }));

    await waitFor(() => expect(commitAllocationCheckout).toHaveBeenCalledTimes(1));
    expect(commitAllocationCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        shiftId: 7,
        memberId: 1,
        periodKey: "2026-12",
        items: [{ productId: 1, quantity: 1 }],
        allocationAmountRp: 3_000,
        cashReceivedRp: 2_000,
        approvedTotalRp: 5_000,
      }),
    );

    const proof = await screen.findByRole("region", { name: "Bukti pendanaan member" });
    expect(proof.textContent).toContain("ALOKASI BULANAN");
    expect(proof.textContent).toContain("bukan piutang");
    expect(proof.textContent).toContain("ALLOCATION");
    expect(proof.textContent).not.toContain("PIUTANG KREDIT");

    await waitFor(() => expect(getAllocationBalance).toHaveBeenCalledTimes(2));
    const balanceRegion = screen.getByLabelText("Saldo alokasi bulanan member");
    await waitFor(() => expect(balanceRegion.textContent).toContain("Rp42.000"));
  });

  it("OBS-15: nama kembar dipilih eksplisit dan saldo member sebelumnya dibersihkan saat ganti member", async () => {
    const getAllocationBalance = vi.fn(async (memberId: number) =>
      balanceFor(memberId, memberId === 1 ? 45_000 : 12_000),
    );
    const source = baseSource({
      getAllocationBalance,
      getBillingStatement: vi.fn(async (memberId: number) => statementFor(memberId, 0)),
      getMemberTransactionHistory: vi.fn(async (memberId: number) => historyFor(memberId)),
    });
    const user = userEvent.setup();
    render(<Harness source={source} />);

    await user.type(screen.getByLabelText("Cari Member"), "Budi");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));
    expect(await screen.findAllByRole("button", { name: "Pilih Member" })).toHaveLength(2);
    // Nama kembar tidak dipilih otomatis
    expect(screen.queryByText(/Dipilih:/)).toBeNull();

    await user.click(screen.getAllByRole("button", { name: "Pilih Member" })[0]!);
    expect(await screen.findByText(/Dipilih: #1/)).toBeTruthy();
    await loadFinance(user, "Rp45.000");
    expect(getAllocationBalance).toHaveBeenCalledWith(1, "2026-12");

    // Ganti ke member #2: saldo/tagihan member #1 tidak boleh tersisa
    await user.click(screen.getAllByRole("button", { name: "Pilih Member" })[1]!);
    expect(await screen.findByText(/Dipilih: #2/)).toBeTruthy();
    expect(screen.queryByText("Rp45.000")).toBeNull();
    expect(screen.queryByText(/Alokasi Bulanan/)).toBeNull();
    expect(getAllocationBalance).toHaveBeenCalledTimes(1);

    // Muat eksplisit untuk member #2
    await user.click(screen.getByRole("button", { name: "Muat Saldo & Tagihan" }));
    expect(await screen.findByText("Rp12.000")).toBeTruthy();
    expect(getAllocationBalance).toHaveBeenCalledWith(2, "2026-12");
  });
});
