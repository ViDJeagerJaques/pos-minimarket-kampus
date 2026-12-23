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
});
