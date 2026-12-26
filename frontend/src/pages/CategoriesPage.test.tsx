// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { CategoriesPage } from "./CategoriesPage";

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
    listCategories: vi.fn().mockResolvedValue([{ id: 1, name: "Minuman" }]),
    createCategory: vi.fn().mockResolvedValue({ id: 2, name: "Sembako" }),
    listSuppliers: vi.fn(),
    receiveGoods: vi.fn(),
    adjustStock: vi.fn(),
    listBackups: vi.fn(),
    createBackup: vi.fn(),
    restoreTestBackup: vi.fn(),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("CategoriesPage", () => {
  it("menu categories hanya tampil untuk ADMIN, ditolak untuk CASHIER dan STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "categories")).toBe(true);
    expect(isPageAllowed("CASHIER", "categories")).toBe(false);
    expect(isPageAllowed("STOCK_CREW", "categories")).toBe(false);
  });

  it("menampilkan daftar kategori dan bisa menambah kategori baru", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(
      <CategoriesPage
        dataSource={ds}
        currentUser={ADMIN_USER}
        onSessionExpired={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(await screen.findByText("Minuman")).toBeTruthy();

    await user.type(screen.getByLabelText("Nama Kategori Baru"), "Sembako");
    await user.click(screen.getByRole("button", { name: "Tambah Kategori" }));

    await waitFor(() => {
      expect(ds.createCategory).toHaveBeenCalledWith("Sembako");
    });
    expect(await screen.findByText(/berhasil ditambahkan/i)).toBeTruthy();
  });

  it("menjaga draf baru saat simpan async berjalan dan mengabaikan respons muat kategori yang basi", async () => {
    const user = userEvent.setup();
    let resolveFirstLoad!: (rows: Array<{ id: number; name: string }>) => void;
    let resolveCreate!: (row: { id: number; name: string }) => void;
    const listCategories = vi
      .fn()
      .mockReturnValueOnce(new Promise((r) => { resolveFirstLoad = r; }))
      .mockResolvedValue([{ id: 1, name: "Terbaru" }]);
    const createCategory = vi
      .fn()
      .mockReturnValueOnce(new Promise((r) => { resolveCreate = r; }));
    const ds = makeDataSource({ listCategories, createCategory });
    render(
      <CategoriesPage
        dataSource={ds}
        currentUser={ADMIN_USER}
        onSessionExpired={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText("Nama Kategori Baru"), "Kategori A");
    await user.click(screen.getByRole("button", { name: "Tambah Kategori" }));
    await user.clear(screen.getByLabelText("Nama Kategori Baru"));
    await user.type(screen.getByLabelText("Nama Kategori Baru"), "Draf B");

    resolveCreate({ id: 2, name: "Kategori A" });
    expect(await screen.findByText(/berhasil ditambahkan/i)).toBeTruthy();
    expect((screen.getByLabelText("Nama Kategori Baru") as HTMLInputElement).value).toBe("Draf B");
    expect(await screen.findByText("Terbaru")).toBeTruthy();

    resolveFirstLoad([{ id: 99, name: "Basi" }]);
    await waitFor(() => {
      expect(screen.queryByText("Basi")).toBeNull();
    });
  });

  it("menampilkan error API saat gagal memuat kategori", async () => {
    const ds = makeDataSource({
      listCategories: vi.fn().mockRejectedValue(new ApiError(500, "INTERNAL_ERROR", "Kategori gagal dibaca.")),
    });
    render(<CategoriesPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Kategori gagal dibaca.")).toBeTruthy();
  });
});
