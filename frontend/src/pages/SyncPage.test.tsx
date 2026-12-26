// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { SyncPage } from "./SyncPage";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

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
    saveSheetsConfig: vi.fn().mockResolvedValue({ configured: true, restartRequired: true }),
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
    const chooseExcelFile = vi.fn().mockResolvedValue("C:\\POS\\terpilih.xlsx");
    vi.stubGlobal("POS_SPIKE", { chooseExcelFile });
    const ds = makeDataSource();
    render(<SyncPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText(/Gagal terhubung ke jaringan/i)).toBeTruthy();
    expect(screen.queryByLabelText("Path File Excel (.xlsx)")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Pilih File Excel (.xlsx)" }));
    await waitFor(() => {
      expect(chooseExcelFile).toHaveBeenCalled();
      expect(ds.configureExcelSync).toHaveBeenCalledWith("C:\\POS\\terpilih.xlsx");
    });

    await user.click(screen.getByRole("button", { name: "Kirim Ulang Antrean" }));

    await waitFor(() => {
      expect(ds.syncSheetsNow).toHaveBeenCalled();
    });
    expect(await screen.findByText(/3 transaksi terkirim/i)).toBeTruthy();

    await user.type(screen.getByLabelText("URL Apps Script (HTTPS)"), "https://script.google.com/macros/s/abc/exec");
    await user.type(screen.getByLabelText("Kunci Rahasia"), "rahasia-123");
    await user.click(screen.getByRole("button", { name: "Simpan Pengaturan Sheets" }));
    expect(await screen.findByText(/Pilih persetujuan cakupan data Google Sheets/i)).toBeTruthy();
    expect(ds.saveSheetsConfig).not.toHaveBeenCalled();

    await user.click(screen.getByLabelText("Hanya kirim transaksi baru setelah pengaturan disimpan"));
    await user.click(screen.getByRole("button", { name: "Simpan Pengaturan Sheets" }));
    await waitFor(() => {
      expect(ds.saveSheetsConfig).toHaveBeenCalledWith({
        webhookUrl: "https://script.google.com/macros/s/abc/exec",
        secret: "rahasia-123",
        futureSalesOnly: true,
      });
    });
  });

  it("menolak mengklaim sukses bila syncSheetsNow mengembalikan failure, mempertahankan error setelah refresh, dan menonaktifkan picker bila di luar Electron", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource({
      syncSheetsNow: vi.fn().mockResolvedValue({
        enabled: true,
        sentCount: 0,
        pendingCount: 3,
        failure: "NETWORK",
      }),
    });
    render(<SyncPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText(/Antrean tertunda/i)).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "Pilih File Excel (.xlsx)" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(screen.getByText(/dialog desktop Electron/i)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Kirim Ulang Antrean" }));
    expect(await screen.findByText(/Pengiriman Sheets gagal:.*3 tertunda/i)).toBeTruthy();
    expect(screen.queryByText(/transaksi terkirim/i)).toBeNull();

    await user.click(screen.getByRole("button", { name: "Jalankan Sinkronisasi Excel" }));
    expect(await screen.findByText(/Sinkronisasi ke file Excel berhasil dijalankan/i)).toBeTruthy();
  });

  it("mengabaikan respons getExcelSync yang basi ketika pemilihan Excel lebih baru sudah selesai", async () => {
    const user = userEvent.setup();
    let resolveStaleExcel!: (val: { file: string | null; lastSync: number | null }) => void;
    const getExcelSync = vi
      .fn()
      .mockReturnValueOnce(new Promise((resolve) => { resolveStaleExcel = resolve; }));
    const chooseExcelFile = vi.fn().mockResolvedValue("C:\\POS\\baru.xlsx");
    vi.stubGlobal("POS_SPIKE", { chooseExcelFile });
    const ds = makeDataSource({
      getExcelSync,
      configureExcelSync: vi.fn().mockResolvedValue({ file: "C:\\POS\\baru.xlsx", lastSync: null }),
    });
    render(<SyncPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Pilih File Excel (.xlsx)" }));
    expect(await screen.findByText("C:\\POS\\baru.xlsx")).toBeTruthy();

    resolveStaleExcel({ file: "C:\\POS\\lama-basi.xlsx", lastSync: null });
    await waitFor(() => {
      expect(screen.queryByText("C:\\POS\\lama-basi.xlsx")).toBeNull();
    });
    expect(screen.getByText("C:\\POS\\baru.xlsx")).toBeTruthy();
  });
});
