import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createMockDataSource } from "../api/mockDataSource";
import type { MemberFundingProofDto } from "../api/types";
import { MemberFundingProofNotice, ReceiptPanel } from "./ReceiptPanel";

const BASE = {
  memberId: 1,
  memberCode: "00123",
  memberFullName: "Budi Santoso",
  periodKey: "2026-12",
  referenceKey: "ref-wp034-1",
};

describe("V2-WP-034 NEG-02: bukti pendanaan member membedakan alokasi, piutang, dan pelunasan", () => {
  afterEach(() => {
    cleanup();
  });

  it("struk menampilkan bukti alokasi bulanan sebagai bukan piutang", () => {
    const proof: MemberFundingProofDto = {
      ...BASE,
      kind: "ALLOCATION",
      saleId: 21,
      allocationDebitedRp: 3_000,
      allocationBalanceAfterRp: 42_000,
      cashRemainderRp: 2_000,
      cashReceivedRp: 2_000,
      changeRp: 0,
    };
    render(<ReceiptPanel dataSource={createMockDataSource({ latencyMs: 0 })} saleId={21} memberFundingProof={proof} />);

    const proofRegion = screen.getByRole("region", { name: "Bukti pendanaan member" });
    expect(proofRegion.textContent).toContain("ALOKASI BULANAN");
    expect(proofRegion.textContent).toContain("bukan piutang");
    expect(proofRegion.textContent).toContain("Jenis bukti: ALLOCATION");
    expect(proofRegion.textContent).not.toContain("PIUTANG KREDIT");
    // Struk tidak boleh mengklaim alokasi sebagai bukti pembayaran piutang.
    expect(screen.getByText(/alokasi bulanan dan piutang member dibuktikan terpisah/)).toBeTruthy();
  });

  it("struk menampilkan porsi kredit sebagai piutang bukan kas masuk, terpisah dari alokasi", () => {
    const proof: MemberFundingProofDto = {
      ...BASE,
      kind: "CREDIT",
      saleId: 22,
      creditChargedRp: 5_000,
      receivableBalanceAfterRp: 5_000,
      cashRemainderRp: 0,
      cashReceivedRp: 0,
      changeRp: 0,
    };
    render(<ReceiptPanel dataSource={createMockDataSource({ latencyMs: 0 })} saleId={22} memberFundingProof={proof} />);

    const proofRegion = screen.getByRole("region", { name: "Bukti pendanaan member" });
    expect(proofRegion.textContent).toContain("PIUTANG KREDIT");
    expect(proofRegion.textContent).toContain("bukan kas masuk");
    expect(proofRegion.textContent).toContain("Jenis bukti: CREDIT");
    expect(proofRegion.textContent).not.toContain("ALOKASI BULANAN");
  });

  it("pelunasan tunai, transfer, dan potongan gaji memiliki label bukti yang berbeda", () => {
    const cases: Array<{
      proof: MemberFundingProofDto;
      expectedTitle: string;
      expectedKind: string;
      expectedNote: string;
    }> = [
      {
        proof: { ...BASE, kind: "REPAYMENT_CASH", amountRp: 15_000, receivableBalanceAfterRp: 25_000 },
        expectedTitle: "PELUNASAN PIUTANG TUNAI",
        expectedKind: "REPAYMENT_CASH",
        expectedNote: "kas masuk laci shift",
      },
      {
        proof: {
          ...BASE,
          kind: "REPAYMENT_BANK",
          amountRp: 10_000,
          evidenceRef: "TRF-001",
          receivableBalanceAfterRp: 15_000,
        },
        expectedTitle: "PELUNASAN PIUTANG TRANSFER",
        expectedKind: "REPAYMENT_BANK",
        expectedNote: "bukan kas fisik laci",
      },
      {
        proof: {
          ...BASE,
          kind: "SALARY_DEDUCTION",
          amountRp: 10_000,
          evidenceRef: "SK-POTONG-001",
          receivableBalanceAfterRp: 5_000,
        },
        expectedTitle: "PELUNASAN POTONGAN GAJI",
        expectedKind: "SALARY_DEDUCTION",
        expectedNote: "bukan kas masuk laci",
      },
    ];

    for (const item of cases) {
      render(<MemberFundingProofNotice proof={item.proof} />);
      const region = screen.getByRole("region", { name: "Bukti pendanaan member" });
      expect(region.textContent).toContain(item.expectedTitle);
      expect(region.textContent).toContain(item.expectedKind);
      expect(region.textContent).toContain(item.expectedNote);
      cleanup();
    }
  });
});
