// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);
import { ApiError } from "../api/errors";
import type { MemberPublicSummary, PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { MembersPage } from "./MembersPage";

const ADMIN_USER: SessionUser = {
  userId: 1,
  username: "demo.admin",
  displayName: "Demo Admin",
  role: "ADMIN",
};

const CASHIER_USER: SessionUser = {
  userId: 2,
  username: "demo.kasir.pagi",
  displayName: "Demo Kasir Pagi",
  role: "CASHIER",
};

const SAMPLE_MEMBER: MemberPublicSummary = {
  id: 10,
  memberCode: "M-001",
  fullName: "Budi Santoso",
  memberGroup: "KARYAWAN",
  active: true,
  creditEligible: false,
  createdAtMs: 1700000000000,
  updatedAtMs: 1700000000000,
};

function makeDataSource(overrides: Partial<PosDataSource> = {}): PosDataSource {
  return {
    authMode: "REAL",
    login: vi.fn(),
    logout: vi.fn(),
    getCurrentUser: vi.fn(),
    listProducts: vi.fn().mockResolvedValue([]),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
    openShift: vi.fn(),
    getCurrentShift: vi.fn(),
    closeShift: vi.fn(),
    getClosePreview: vi.fn(),
    prepareCheckout: vi.fn(),
    commitCheckout: vi.fn(),
    getCheckoutStatus: vi.fn(),
    getReceipt: vi.fn(),
    listRecentSales: vi.fn(),
    printReceipt: vi.fn(),
    getDailyReport: vi.fn(),
    getPaymentReport: vi.fn(),
    getStockReport: vi.fn(),
    listAccounts: vi.fn(),
    createAccount: vi.fn(),
    updateAccount: vi.fn(),
    resetAccountPassword: vi.fn(),
    changePassword: vi.fn(),
    listCategories: vi.fn(),
    listSuppliers: vi.fn(),
    receiveGoods: vi.fn(),
    adjustStock: vi.fn(),
    listBackups: vi.fn(),
    createBackup: vi.fn(),
    restoreTestBackup: vi.fn(),
    lookupMembers: vi.fn().mockResolvedValue([SAMPLE_MEMBER]),
    createMember: vi.fn().mockResolvedValue({
      ...SAMPLE_MEMBER,
      id: 11,
      memberCode: "M-002",
      fullName: "Siti Aminah",
    }),
    setMemberStatus: vi.fn().mockResolvedValue({ ...SAMPLE_MEMBER, active: false }),
    getMemberBillingSummary: vi.fn().mockResolvedValue([
      {
        memberId: 10,
        memberCode: "M-001",
        fullName: "Budi Santoso",
        memberGroup: "KARYAWAN",
        periodKey: "2026-12",
        creditTotalRp: 25000,
        repaymentTotalRp: 0,
        salaryDeductionTotalRp: 0,
        cashRepaidRp: 0,
        outstandingRp: 25000,
      },
    ]),
    getReceivablesDataset: vi.fn().mockResolvedValue({
      candidateStatus: "CANDIDATE_PENDING_BIZ",
      pendingBiz: ["BIZ-12", "BIZ-15"],
      periodKey: null,
      totalCreditAddedRp: 40000,
      totalCashRepaidRp: 0,
      totalNonCashRepaidRp: 0,
      totalOutstandingRp: 40000,
      rows: [
        {
          memberId: 10,
          memberCode: "M-001",
          fullName: "Budi Santoso",
          memberGroup: "KARYAWAN",
          creditEligible: false,
          creditLimitRp: null,
          creditAddedRp: 25000,
          cashRepaidRp: 0,
          nonCashRepaidRp: 0,
          outstandingRp: 25000,
        },
        {
          memberId: 10,
          memberCode: "M-001",
          fullName: "Budi Santoso",
          memberGroup: "KARYAWAN",
          creditEligible: false,
          creditLimitRp: null,
          creditAddedRp: 15000,
          cashRepaidRp: 0,
          nonCashRepaidRp: 0,
          outstandingRp: 15000,
        },
      ],
    }),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("MembersPage", () => {
  it("menu tampil untuk ADMIN dan CASHIER, serta ditolak untuk STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "members")).toBe(true);
    expect(isPageAllowed("CASHIER", "members")).toBe(true);
    expect(isPageAllowed("STOCK_CREW", "members")).toBe(false);
  });

  it("pencarian kosong tidak memanggil lookupMembers dan meminta isi pencarian", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<MembersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(ds.lookupMembers).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Cari Member" }));
    expect(await screen.findByText(/Masukkan nama atau kode member untuk mencari/i)).toBeTruthy();
    expect(ds.lookupMembers).not.toHaveBeenCalled();
  });

  it("tambah member tanpa pencarian aktif tidak memicu error pencarian kosong, dan gagal tagihan membersihkan saldo lama", async () => {
    const user = userEvent.setup();
    const getReceivablesDataset = vi
      .fn()
      .mockResolvedValueOnce({
        candidateStatus: "CANDIDATE_PENDING_BIZ",
        pendingBiz: ["BIZ-12"],
        periodKey: null,
        totalCreditAddedRp: 40000,
        totalCashRepaidRp: 0,
        totalNonCashRepaidRp: 0,
        totalOutstandingRp: 40000,
        rows: [
          {
            memberId: 10,
            memberCode: "M-001",
            fullName: "Budi Santoso",
            memberGroup: "KARYAWAN",
            creditEligible: false,
            creditLimitRp: null,
            creditAddedRp: 40000,
            cashRepaidRp: 0,
            nonCashRepaidRp: 0,
            outstandingRp: 40000,
          },
        ],
      })
      .mockRejectedValueOnce(new ApiError(500, "INTERNAL_ERROR", "Tagihan tidak tersedia."));
    const ds = makeDataSource({ getReceivablesDataset });
    render(<MembersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    await user.type(screen.getByLabelText("Kode Member"), "M-002");
    await user.type(screen.getByLabelText("Nama Lengkap"), "Siti Aminah");
    await user.click(screen.getByRole("button", { name: "Simpan Member" }));
    expect(await screen.findByText(/berhasil ditambahkan/i)).toBeTruthy();
    expect(screen.queryByText(/Masukkan nama atau kode member untuk mencari/i)).toBeNull();
    expect(ds.lookupMembers).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Cari nama atau kode"), "Budi");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));
    expect(await screen.findByText(/Rp\s?40\.000/)).toBeTruthy();

    await user.type(screen.getByLabelText("Cari nama atau kode"), " lagi");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));
    expect(await screen.findByText(/Tagihan tidak tersedia/i)).toBeTruthy();
    expect(screen.queryByText(/Rp\s?40\.000/)).toBeNull();
  });

  it("menjumlahkan sisa tagihan lintas periode dan bisa menambah member", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<MembersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    await user.type(screen.getByLabelText("Cari nama atau kode"), "Budi");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));

    expect(await screen.findByText("Budi Santoso")).toBeTruthy();
    expect(screen.getByText(/Rp\s?40\.000/)).toBeTruthy();

    await user.type(screen.getByLabelText("Kode Member"), "M-002");
    await user.type(screen.getByLabelText("Nama Lengkap"), "Siti Aminah");
    await user.click(screen.getByRole("button", { name: "Simpan Member" }));

    await waitFor(() => {
      expect(ds.createMember).toHaveBeenCalledWith(
        expect.objectContaining({ memberCode: "M-002", fullName: "Siti Aminah" }),
      );
    });
    expect(await screen.findByText(/berhasil ditambahkan/i)).toBeTruthy();
  });

  it("mengabaikan respons pencarian dan tagihan yang basi (out-of-order)", async () => {
    const user = userEvent.setup();
    let resolveFirstLookup!: (rows: MemberPublicSummary[]) => void;
    let resolveSecondLookup!: (rows: MemberPublicSummary[]) => void;
    const lookupMembers = vi
      .fn()
      .mockImplementationOnce(() => new Promise<MemberPublicSummary[]>((r) => { resolveFirstLookup = r; }))
      .mockImplementationOnce(() => new Promise<MemberPublicSummary[]>((r) => { resolveSecondLookup = r; }));

    let resolveFirstBilling!: (rows: unknown[]) => void;
    let resolveSecondBilling!: (rows: unknown[]) => void;
    const getMemberBillingSummary = vi
      .fn()
      .mockImplementationOnce(() => new Promise((r) => { resolveFirstBilling = r; }))
      .mockImplementationOnce(() => new Promise((r) => { resolveSecondBilling = r; }));

    const memberA = { ...SAMPLE_MEMBER, id: 10, memberCode: "M-A", fullName: "Member Pertama" };
    const memberB = { ...SAMPLE_MEMBER, id: 20, memberCode: "M-B", fullName: "Member Kedua" };
    const ds = makeDataSource({ lookupMembers, getMemberBillingSummary });
    render(<MembersPage dataSource={ds} currentUser={CASHIER_USER} onSessionExpired={vi.fn()} />);

    await user.type(screen.getByLabelText("Cari nama atau kode"), "Pertama");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));
    await user.clear(screen.getByLabelText("Cari nama atau kode"));
    await user.type(screen.getByLabelText("Cari nama atau kode"), "Kedua");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));

    resolveSecondLookup([memberA, memberB]);
    expect(await screen.findByText("Member Kedua")).toBeTruthy();
    resolveFirstLookup([{ ...SAMPLE_MEMBER, id: 99, fullName: "Member Basi" }]);
    await waitFor(() => {
      expect(screen.queryByText("Member Basi")).toBeNull();
    });

    const billingBtns = screen.getAllByRole("button", { name: "Lihat Tagihan" });
    await user.click(billingBtns[0]!);
    await user.click(billingBtns[1]!);

    resolveSecondBilling([
      {
        memberId: 20,
        memberCode: "M-B",
        fullName: "Member Kedua",
        memberGroup: "KARYAWAN",
        periodKey: "2026-12",
        creditTotalRp: 12000,
        repaymentTotalRp: 0,
        salaryDeductionTotalRp: 0,
        cashRepaidRp: 0,
        outstandingRp: 12000,
      },
    ]);
    expect((await screen.findAllByText(/Rp\s?12\.000/)).length).toBeGreaterThan(0);
    resolveFirstBilling([
      {
        memberId: 10,
        memberCode: "M-A",
        fullName: "Member Pertama",
        memberGroup: "KARYAWAN",
        periodKey: "2026-11",
        creditTotalRp: 99000,
        repaymentTotalRp: 0,
        salaryDeductionTotalRp: 0,
        cashRepaidRp: 0,
        outstandingRp: 99000,
      },
    ]);
    await waitFor(() => {
      expect(screen.queryByText(/Rp\s?99\.000/)).toBeNull();
    });
  });

  it("menyembunyikan form tambah dan tombol nonaktifkan untuk CASHIER", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<MembersPage dataSource={ds} currentUser={CASHIER_USER} onSessionExpired={vi.fn()} />);

    await user.type(screen.getByLabelText("Cari nama atau kode"), "Budi");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));

    expect(await screen.findByText("Budi Santoso")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Simpan Member" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Nonaktifkan" })).toBeNull();
  });

  it("menampilkan pesan error API saat backend menolak akses", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource({
      lookupMembers: vi.fn().mockRejectedValue(new ApiError(403, "FORBIDDEN", "Fitur member belum diaktifkan.")),
    });
    render(<MembersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    await user.type(screen.getByLabelText("Cari nama atau kode"), "Budi");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));
    expect(await screen.findByText("Fitur member belum diaktifkan.")).toBeTruthy();
  });
});
