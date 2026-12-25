// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { PricingPage } from "./PricingPage";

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
    listSuppliers: vi.fn().mockResolvedValue([]),
    receiveGoods: vi.fn(),
    adjustStock: vi.fn(),
    listBackups: vi.fn(),
    createBackup: vi.fn(),
    restoreTestBackup: vi.fn(),
    listTaxTreatments: vi.fn().mockResolvedValue([]),
    listPriceProposals: vi.fn().mockResolvedValue([]),
    listDiscountRules: vi.fn().mockResolvedValue([]),
    listPurchasePriceHistory: vi.fn().mockResolvedValue([
      {
        receiptItemId: 1,
        receiptId: 10,
        receiptKey: "RCV-10",
        committedAtMs: 1700000000000,
        supplierId: 1,
        supplierName: "PT Sumber Makmur",
        productId: 1,
        sku: "SKU-1",
        productName: "Air Mineral 600 ml",
        unitCode: "PCS",
        qty: 10,
        purchasePriceRp: 2200,
        costRecorded: true,
      },
    ]),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("PricingPage", () => {
  it("menu pricing hanya tampil untuk ADMIN, ditolak untuk CASHIER dan STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "pricing")).toBe(true);
    expect(isPageAllowed("CASHIER", "pricing")).toBe(false);
    expect(isPageAllowed("STOCK_CREW", "pricing")).toBe(false);
  });

  it("menampilkan riwayat harga beli dari backend", async () => {
    const ds = makeDataSource();
    render(<PricingPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Air Mineral 600 ml")).toBeTruthy();
    expect(screen.getByText("PT Sumber Makmur")).toBeTruthy();
    expect(screen.getByText(/Rp\s?2\.200/)).toBeTruthy();
  });

  it("menampilkan error API bila riwayat harga beli ditolak backend", async () => {
    const ds = makeDataSource({
      listPurchasePriceHistory: vi
        .fn()
        .mockRejectedValue(new ApiError(403, "FORBIDDEN", "Akses riwayat harga ditolak.")),
    });
    render(<PricingPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Akses riwayat harga ditolak.")).toBeTruthy();
  });
});
