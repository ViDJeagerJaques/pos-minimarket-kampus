import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpDataSource } from "./httpDataSource";

type Call = { url: string; init: RequestInit | undefined };

function fakeResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? "" : JSON.stringify(body)),
  } as Response;
}

function stubFetch(responses: Array<{ status: number; body: unknown }>) {
  const calls: Call[] = [];
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    const next = responses.shift();
    if (!next) throw new Error("fetch stub kehabisan respons");
    return fakeResponse(next.status, next.body);
  });
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls };
}

const ADMIN_USER = { id: 1, username: "admin.lokal", role: "ADMIN", active: true };

function loginEnvelope() {
  return { status: 200, body: { data: { token: "token-1", user: ADMIN_USER }, requestId: "r-login" } };
}

function meEnvelope() {
  return { status: 200, body: { data: ADMIN_USER, requestId: "r-me" } };
}

const BALANCE = {
  memberId: 1,
  periodKey: "2026-12",
  topUpTotalRp: 50_000,
  debitTotalRp: 5_000,
  adjustmentTotalRp: 0,
  balanceRp: 45_000,
  receivableCreated: false,
};

const REPAYMENT = {
  id: 9,
  entryKey: "rep-1",
  memberId: 1,
  periodKey: "2026-12",
  kind: "REPAYMENT",
  deltaRp: -20_000,
  paymentChannel: "CASH",
  evidenceRef: null,
  cashMovementId: 5,
  receivableBalanceAfterRp: 20_000,
  actorId: 2,
  createdAtMs: 1_700_000_000_000,
  duplicate: false,
};

const BILLING_ROW = {
  memberId: 1,
  memberCode: "00123",
  fullName: "Budi Santoso",
  memberGroup: "DOSEN",
  periodKey: "2026-12",
  creditTotalRp: 40_000,
  repaymentTotalRp: 20_000,
  salaryDeductionTotalRp: 0,
  cashRepaidRp: 20_000,
  outstandingRp: 20_000,
};

describe("V2-WP-034 klien HTTP kandidat member: wiring & fail-closed", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fail-closed: semua operasi kandidat ditolak 403 sebelum fetch bila candidateMemberEnabled bukan true", async () => {
    vi.stubEnv("VITE_CANDIDATE_MEMBER_ENABLED", "");
    const fetchImpl = vi.fn();
    const dataSource = createHttpDataSource({ baseUrl: "/api/v1", fetchImpl: fetchImpl as unknown as typeof fetch });

    await expect(dataSource.getAllocationBalance!(1, "2026-12")).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    });
    await expect(dataSource.getMemberBillingSummary!()).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    });
    await expect(
      dataSource.repayReceivable!({
        repaymentKey: "rep-1",
        memberId: 1,
        periodKey: "2026-12",
        amountRp: 20_000,
        paymentChannel: "CASH",
        shiftId: 7,
      }),
    ).rejects.toMatchObject({ status: 403, code: "FORBIDDEN" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("mengirim path/payload kandidat yang benar dan menolak respons tidak valid", async () => {
    const { fetchImpl, calls } = stubFetch([
      loginEnvelope(),
      meEnvelope(),
      { status: 200, body: { data: BALANCE } },
      { status: 201, body: { data: REPAYMENT } },
      { status: 200, body: { data: [BILLING_ROW] } },
      // receivableCreated true melanggar kontrak alokasi -> INVALID_RESPONSE
      { status: 200, body: { data: { ...BALANCE, receivableCreated: true } } },
    ]);
    const dataSource = createHttpDataSource({
      baseUrl: "/api/v1",
      fetchImpl,
      candidateMemberEnabled: true,
    });

    const login = await dataSource.login("admin.lokal", "pw-test-123456");
    expect(login.ok).toBe(true);

    const balance = await dataSource.getAllocationBalance!(1, "2026-12");
    expect(balance.balanceRp).toBe(45_000);
    expect(balance.receivableCreated).toBe(false);
    expect(calls[2]?.url).toBe("/api/v1/members/1/allocation-balance?periodKey=2026-12");

    const repay = await dataSource.repayReceivable!({
      repaymentKey: "rep-1",
      memberId: 1,
      periodKey: "2026-12",
      amountRp: 20_000,
      paymentChannel: "CASH",
      shiftId: 7,
    });
    expect(repay.receivableBalanceAfterRp).toBe(20_000);
    expect(calls[3]?.url).toBe("/api/v1/members/1/receivable-repayments");
    expect(JSON.parse(String(calls[3]?.init?.body))).toEqual({
      repaymentKey: "rep-1",
      periodKey: "2026-12",
      amountRp: 20_000,
      paymentChannel: "CASH",
      shiftId: 7,
    });

    const rows = await dataSource.getMemberBillingSummary!({
      memberId: 1,
      periodKey: "2026-12",
      onlyOutstanding: true,
    });
    expect(rows).toHaveLength(1);
    expect(calls[4]?.url).toBe(
      "/api/v1/reports/member-billing?memberId=1&periodKey=2026-12&onlyOutstanding=true",
    );

    await expect(dataSource.getAllocationBalance!(1, "2026-12")).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("mem-parse struk, recent-sales, dan laporan harian metode ALLOCATION/CREDIT tanpa melabeli CASH", async () => {
    const { fetchImpl } = stubFetch([
      loginEnvelope(),
      meEnvelope(),
      {
        status: 200,
        body: {
          data: {
            receipt: {
              saleId: 101,
              saleNo: "ALC-202612-001",
              committedAtMs: 1_766_400_000_000,
              totalRp: 2_500,
              items: [{ sku: "SKU-1", name: "Barang 1", quantity: 1, unitPriceRp: 2_500, lineTotalRp: 2_500 }],
              payment: {
                method: "ALLOCATION",
                amountRp: 2_500,
                cashReceivedRp: null,
                changeRp: null,
                evidenceRef: "ALOKASI:2026-12:Rp2500",
                verifiedAtMs: null,
              },
            },
            text: "METODE: ALOKASI MEMBER (bukan tunai)",
            demo: true,
          },
        },
      },
      {
        status: 200,
        body: {
          data: [
            { saleId: 101, saleNo: "ALC-202612-001", committedAtMs: 1_766_400_000_000, totalRp: 2_500, method: "ALLOCATION" },
            { saleId: 102, saleNo: "CRD-202612-001", committedAtMs: 1_766_400_001_000, totalRp: 5_000, method: "CREDIT" },
          ],
        },
      },
      {
        status: 200,
        body: {
          data: {
            startMs: 0,
            endMs: 1_766_400_010_000,
            shiftId: null,
            cash: { totalRp: 0, count: 0 },
            qrisManual: { totalRp: 0, count: 0, verifiedCount: 0 },
            totalRp: 7_500,
            saleCount: 2,
            sales: [
              {
                saleId: 101,
                saleNo: "ALC-202612-001",
                committedAtMs: 1_766_400_000_000,
                shiftId: 1,
                cashierUsername: "kasir.lokal",
                method: "ALLOCATION",
                amountRp: 2_500,
              },
              {
                saleId: 102,
                saleNo: "CRD-202612-001",
                committedAtMs: 1_766_400_001_000,
                shiftId: 1,
                cashierUsername: "kasir.lokal",
                method: "CREDIT",
                amountRp: 5_000,
              },
            ],
            salesTruncated: false,
            generatedAtMs: 1_766_400_005_000,
          },
        },
      },
    ]);
    const dataSource = createHttpDataSource({
      baseUrl: "/api/v1",
      fetchImpl,
      candidateMemberEnabled: true,
    });
    await dataSource.login("admin.lokal", "pw-test-123456");

    const receiptView = await dataSource.getSaleReceipt(101);
    expect(receiptView.receipt.payment.method).toBe("ALLOCATION");

    const recent = await dataSource.getRecentSales({ limit: 10 });
    expect(recent.map((r) => r.method)).toEqual(["ALLOCATION", "CREDIT"]);

    const daily = await dataSource.getDailyReport({ startMs: 0, endMs: 1_766_400_010_000 });
    expect(daily.cash.totalRp).toBe(0);
    expect(daily.totalRp).toBe(7_500);
    expect(daily.sales.map((s) => s.method)).toEqual(["ALLOCATION", "CREDIT"]);
  });
});
