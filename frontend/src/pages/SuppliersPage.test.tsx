// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { SuppliersPage } from "./SuppliersPage";

afterEach(cleanup);

const ADMIN_USER: SessionUser = {
  userId: 1,
  username: "demo.admin",
  displayName: "Demo Admin",
  role: "ADMIN",
};

function makeDataSource(overrides: Partial<PosDataSource> = {}): PosDataSource {
  return {
    authMode: "REAL",
    login: vi.fn(),
    logout: vi.fn(),
    getCurrentUser: vi.fn(),
    listProducts: vi.fn().mockResolvedValue([]),
    listCatalogProducts: vi.fn().mockResolvedValue([]),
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
    listCategories: vi.fn().mockResolvedValue([]),
    listSuppliers: vi.fn().mockResolvedValue([{ id: 1, name: "PT Sumber Makmur" }]),
    createSupplier: vi.fn().mockResolvedValue({ id: 2, name: "CV Berkah Jaya" }),
    updateSupplier: vi.fn().mockResolvedValue({ id: 1, name: "PT Sumber Baru" }),
    getSupplierPurchasesDataset: vi.fn().mockResolvedValue({
      candidateStatus: "CANDIDATE_PENDING_BIZ",
      pendingBiz: ["BIZ-08"],
      startMs: 0,
      endMs: 1000,
      suppliers: [
        {
          supplierId: 1,
          supplierName: "PT Sumber Makmur",
          receiptCount: 2,
          totalUnits: 10,
          pricedItemCount: 8,
          unpricedItemCount: 2,
          totalKnownPurchaseRp: 50000,
          coveragePct: 80,
        },
      ],
    }),
    listSupplierQuotationHistory: vi.fn().mockResolvedValue([]),
    listPurchasePriceHistory: vi.fn().mockResolvedValue([]),
    receiveGoods: vi.fn(),
    adjustStock: vi.fn(),
    listBackups: vi.fn(),
    createBackup: vi.fn(),
    restoreTestBackup: vi.fn(),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("SuppliersPage", () => {
  it("menu suppliers hanya tampil untuk ADMIN, ditolak untuk CASHIER dan STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "suppliers")).toBe(true);
    expect(isPageAllowed("CASHIER", "suppliers")).toBe(false);
    expect(isPageAllowed("STOCK_CREW", "suppliers")).toBe(false);
  });

  it("menampilkan daftar supplier dan bisa menambah supplier baru", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<SuppliersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect((await screen.findAllByText("PT Sumber Makmur")).length).toBeGreaterThan(0);

    await user.type(screen.getByLabelText("Nama Supplier Baru"), "CV Berkah Jaya");
    await user.click(screen.getByRole("button", { name: "Tambah Supplier" }));

    await waitFor(() => {
      expect(ds.createSupplier).toHaveBeenCalledWith("CV Berkah Jaya");
    });
    expect(await screen.findByText(/berhasil ditambahkan/i)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Ubah" }));
    await user.clear(screen.getByLabelText("Ubah Supplier #1"));
    await user.type(screen.getByLabelText("Ubah Supplier #1"), "PT Sumber Baru");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => {
      expect(ds.updateSupplier).toHaveBeenCalledWith(1, "PT Sumber Baru");
    });

    await user.click(screen.getByRole("button", { name: "Muat Pembelian Supplier" }));
    expect(await screen.findByText("Total Diketahui")).toBeTruthy();
    expect(screen.getByText(/80% \(2 tanpa harga\)/)).toBeTruthy();
  });

  it("menampilkan pesan error API saat daftar supplier gagal dimuat", async () => {
    const ds = makeDataSource({
      listSuppliers: vi.fn().mockRejectedValue(new ApiError(500, "INTERNAL_ERROR", "Gagal membaca supplier.")),
    });
    render(<SuppliersPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Gagal membaca supplier.")).toBeTruthy();
  });
});
