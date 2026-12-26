// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { PrinterPage } from "./PrinterPage";

afterEach(cleanup);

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
    getPrinterConfig: vi.fn().mockResolvedValue({
      channel: "VIRTUAL",
      deviceName: "Virtual Demo",
      paperWidthMm: 58,
    }),
    setPrinterConfig: vi.fn().mockResolvedValue({
      channel: "VIRTUAL",
      deviceName: "EPSON TM-T82",
      paperWidthMm: 80,
    }),
    printTestSlip: vi.fn().mockResolvedValue({
      status: "PRINTED",
      channel: "VIRTUAL",
      printedAtMs: 1700000000000,
      text: "=== TEST SLIP VIRTUAL ===",
      demo: true,
    }),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("PrinterPage", () => {
  it("menu printer tampil untuk ADMIN dan CASHIER, ditolak untuk STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "printer")).toBe(true);
    expect(isPageAllowed("CASHIER", "printer")).toBe(true);
    expect(isPageAllowed("STOCK_CREW", "printer")).toBe(false);
  });

  it("ADMIN dapat menyimpan konfigurasi printer dan menjalankan cetak uji virtual", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<PrinterPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByDisplayValue("Virtual Demo")).toBeTruthy();
    expect(screen.queryByText(/USB \/ ESC-POS/i)).toBeNull();
    const pendingOption = screen.getByRole("option", {
      name: /Windows Spooler \(Menunggu Validasi VAL-04 — Nonaktif\)/i,
    }) as HTMLOptionElement;
    expect(pendingOption.disabled).toBe(true);

    await user.clear(screen.getByLabelText("Nama Perangkat"));
    await user.click(screen.getByRole("button", { name: "Simpan Pengaturan Printer" }));
    await waitFor(() => {
      expect(ds.setPrinterConfig).toHaveBeenCalledWith(
        expect.objectContaining({ deviceName: null }),
      );
    });

    await user.type(screen.getByLabelText("Nama Perangkat"), "EPSON TM-T82");
    await user.click(screen.getByRole("button", { name: "Simpan Pengaturan Printer" }));

    await waitFor(() => {
      expect(ds.setPrinterConfig).toHaveBeenCalledWith(
        expect.objectContaining({ deviceName: "EPSON TM-T82" }),
      );
    });

    await user.click(screen.getByRole("button", { name: "Cetak Uji (Test Slip)" }));
    expect(await screen.findByText("=== TEST SLIP VIRTUAL ===")).toBeTruthy();
  });

  it("CASHIER hanya melihat tombol cetak uji tanpa tombol simpan konfigurasi", async () => {
    const ds = makeDataSource();
    render(<PrinterPage dataSource={ds} currentUser={CASHIER_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByRole("button", { name: "Cetak Uji (Test Slip)" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Simpan Pengaturan Printer" })).toBeNull();
  });

  it("menampilkan pesan error backend bila cetak uji gagal", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource({
      printTestSlip: vi
        .fn()
        .mockRejectedValue(new ApiError(403, "FORBIDDEN", "Saluran printer fisik belum divalidasi.")),
    });
    render(<PrinterPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    await user.click(await screen.findByRole("button", { name: "Cetak Uji (Test Slip)" }));
    expect(await screen.findByText("Saluran printer fisik belum divalidasi.")).toBeTruthy();
  });

  it("menampilkan tombol Coba Lagi dan menyembunyikan form ubah saat muat konfigurasi printer gagal", async () => {
    const user = userEvent.setup();
    const getPrinterConfig = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(500, "INTERNAL_ERROR", "Gagal muat printer."))
      .mockResolvedValueOnce({
        channel: "VIRTUAL",
        deviceName: "Virtual Pulih",
        paperWidthMm: 58,
      });
    const ds = makeDataSource({ getPrinterConfig });
    render(<PrinterPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Gagal muat printer.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Simpan Pengaturan Printer" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(await screen.findByDisplayValue("Virtual Pulih")).toBeTruthy();
  });
});
