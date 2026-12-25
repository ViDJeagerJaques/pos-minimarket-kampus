// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { OpnameBatchPage } from "./OpnameBatchPage";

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
    listCatalogProducts: vi.fn().mockResolvedValue([
      {
        id: 1,
        categoryId: 1,
        categoryName: "Minuman",
        sku: "DEMO-001",
        name: "Air Mineral",
        priceRp: 3000,
        active: true,
        barcodes: [],
        supplierIds: [],
        stockOnHand: 20,
      },
    ]),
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
    listBatches: vi.fn().mockResolvedValue([
      {
        id: 10,
        batchKey: "b-1",
        productId: 1,
        hasBatch: true,
        lotCode: "LOT-A1",
        expiryDate: "2027-01-10",
        quantity: 12,
        receiptId: null,
        allocationPolicy: "UNDECIDED_PENDING_BIZ11",
        note: null,
        actorId: 1,
        createdAtMs: 1700000000000,
        duplicate: false,
      },
    ]),
    listExpiringBatches: vi.fn().mockResolvedValue([
      {
        batchId: 10,
        productId: 1,
        sku: "DEMO-001",
        name: "Air Mineral",
        hasBatch: true,
        lotCode: "LOT-A1",
        expiryDate: "2027-01-10",
        quantity: 12,
        daysUntilExpiry: 15,
        status: "EXPIRING_SOON",
        allocationPolicy: "UNDECIDED_PENDING_BIZ11",
      },
    ]),
    openOpnameSession: vi.fn().mockResolvedValue({
      id: 5,
      sessionKey: "op-5",
      sessionNo: "OPN-0005",
      status: "DRAFT",
      note: "Opname rak",
      createdBy: 1,
      createdAtMs: 1700000000000,
      submittedBy: null,
      submittedAtMs: null,
      approvedBy: null,
      approvedAtMs: null,
      appliedBy: null,
      appliedAtMs: null,
      cancelledBy: null,
      cancelledAtMs: null,
      cancelReason: null,
      items: [],
      duplicate: false,
    }),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("OpnameBatchPage", () => {
  it("menu opname-batch hanya tampil untuk ADMIN, ditolak untuk CASHIER dan STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "opname-batch")).toBe(true);
    expect(isPageAllowed("CASHIER", "opname-batch")).toBe(false);
    expect(isPageAllowed("STOCK_CREW", "opname-batch")).toBe(false);
  });

  it("menampilkan peringatan kedaluwarsa, daftar batch, dan bisa membuat sesi opname", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<OpnameBatchPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("EXPIRING_SOON")).toBeTruthy();
    expect(screen.getAllByText("LOT-A1").length).toBeGreaterThan(0);

    await user.type(screen.getByLabelText("Catatan Sesi Baru"), "Opname rak");
    await user.click(screen.getByRole("button", { name: "Buat Sesi Opname" }));

    await waitFor(() => {
      expect(ds.openOpnameSession).toHaveBeenCalled();
    });
    expect(await screen.findByText("OPN-0005")).toBeTruthy();
  });

  it("menampilkan pesan error API saat backend menolak batch/opname", async () => {
    const ds = makeDataSource({
      listBatches: vi.fn().mockRejectedValue(new ApiError(403, "FORBIDDEN", "Fitur opname/batch belum aktif.")),
    });
    render(<OpnameBatchPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Fitur opname/batch belum aktif.")).toBeTruthy();
  });
});
