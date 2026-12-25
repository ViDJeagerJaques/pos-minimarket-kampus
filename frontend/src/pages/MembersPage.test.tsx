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
      totalCreditAddedRp: 25000,
      totalCashRepaidRp: 0,
      totalNonCashRepaidRp: 0,
      totalOutstandingRp: 25000,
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

  it("menampilkan daftar member dan sisa tagihan untuk ADMIN, serta bisa menambah member", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<MembersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Budi Santoso")).toBeTruthy();
    expect(screen.getByText(/Rp\s?25\.000/)).toBeTruthy();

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

  it("menyembunyikan form tambah dan tombol nonaktifkan untuk CASHIER", async () => {
    const ds = makeDataSource();
    render(<MembersPage dataSource={ds} currentUser={CASHIER_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Budi Santoso")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Simpan Member" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Nonaktifkan" })).toBeNull();
  });

  it("menampilkan pesan error API saat backend menolak akses", async () => {
    const ds = makeDataSource({
      lookupMembers: vi.fn().mockRejectedValue(new ApiError(403, "FORBIDDEN", "Fitur member belum diaktifkan.")),
    });
    render(<MembersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Fitur member belum diaktifkan.")).toBeTruthy();
  });
});
