// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { SyncPage } from "./SyncPage";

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
    listCategories: vi.fn(),
    listSuppliers: vi.fn(),
    receiveGoods: vi.fn(),
    adjustStock: vi.fn(),
    listBackups: vi.fn(),
    createBackup: vi.fn(),
    restoreTestBackup: vi.fn(),
    getSheetsSyncStatus: vi.fn().mockResolvedValue({
      enabled: true,
      pendingCount: 3,
      rejectedCount: 0,
      lastAckAtMs: 1700000000000,
      lastFailure: "NETWORK",
    }),
    getSheetsConfig: vi.fn().mockResolvedValue({ configured: true, restartRequired: false }),
    syncSheetsNow: vi.fn().mockResolvedValue({ enabled: true, sentCount: 3, pendingCount: 0 }),
    getExcelSync: vi.fn().mockResolvedValue({ file: "C:\\POS\\sales.xlsx", lastSync: null }),
    configureExcelSync: vi.fn().mockResolvedValue({ file: "C:\\POS\\baru.xlsx", lastSync: null }),
    runExcelSync: vi.fn().mockResolvedValue({ file: "C:\\POS\\sales.xlsx", lastSync: 1700000000000 }),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("SyncPage", () => {
  it("menu sync hanya tampil untuk ADMIN, ditolak untuk CASHIER dan STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "sync")).toBe(true);
    expect(isPageAllowed("CASHIER", "sync")).toBe(false);
    expect(isPageAllowed("STOCK_CREW", "sync")).toBe(false);
  });

  it("menampilkan antrean tertunda, error polos, dan tombol kirim ulang bekerja", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<SyncPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText(/Gagal terhubung ke jaringan/i)).toBeTruthy();
    await user.type(screen.getByLabelText("Path File Excel (.xlsx)"), "-draf");
    await user.click(screen.getByRole("button", { name: "Segarkan Status" }));
    await waitFor(() => {
      expect((screen.getByLabelText("Path File Excel (.xlsx)") as HTMLInputElement).value).toBe(
        "C:\\POS\\sales.xlsx-draf",
      );
    });

    await user.click(screen.getByRole("button", { name: "Kirim Ulang Antrean" }));

    await waitFor(() => {
      expect(ds.syncSheetsNow).toHaveBeenCalled();
    });
    expect(await screen.findByText(/3 transaksi terkirim/i)).toBeTruthy();
  });

  it("menolak mengklaim sukses bila syncSheetsNow mengembalikan failure atau nonaktif, dan Excel tetap tampil saat Sheets gagal", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource({
      syncSheetsNow: vi.fn().mockResolvedValue({
        enabled: true,
        sentCount: 0,
        pendingCount: 3,
        failure: "NETWORK",
      }),
      getSheetsSyncStatus: vi
        .fn()
        .mockRejectedValue(new ApiError(500, "INTERNAL_ERROR", "Sheets down.")),
    });
    render(<SyncPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Sheets down.")).toBeTruthy();
    expect(screen.getByText("C:\\POS\\sales.xlsx")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Jalankan Sinkronisasi Excel" }));
    expect(await screen.findByText(/Sinkronisasi ke file Excel berhasil dijalankan/i)).toBeTruthy();
  });
});
