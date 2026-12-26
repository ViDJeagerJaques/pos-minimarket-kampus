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
      items: [
        {
          productId: 99,
          sku: "OLD-99",
          name: "Produk Nonaktif Sesi",
          snapshotOnHand: 5,
          snapshotWatermarkId: 1,
          countedOnHand: null,
          varianceDelta: null,
          reason: null,
          countedBy: null,
          countedAtMs: null,
          movementId: null,
        },
      ],
      duplicate: false,
    }),
    recordOpnameCount: vi.fn().mockResolvedValue({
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
      items: [
        {
          productId: 99,
          sku: "OLD-99",
          name: "Produk Nonaktif Sesi",
          snapshotOnHand: 5,
          snapshotWatermarkId: 1,
          countedOnHand: 0,
          varianceDelta: -5,
          reason: null,
          countedBy: 1,
          countedAtMs: 1700000001000,
          movementId: null,
        },
      ],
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

  it("memuat semua halaman katalog (>100), memakai item sesi (termasuk nonaktif), menolak hitungan kosong tapi terima 0, dan reuse kunci saat retry", async () => {
    const user = userEvent.setup();
    const page1 = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      categoryId: 1,
      categoryName: "Minuman",
      sku: `SKU-${i + 1}`,
      name: `Barang ${i + 1}`,
      priceRp: 1000,
      active: true,
      barcodes: [],
      supplierIds: [],
      stockOnHand: 10,
    }));
    const page2 = [
      {
        id: 101,
        categoryId: 1,
        categoryName: "Minuman",
        sku: "SKU-101",
        name: "Barang 101",
        priceRp: 1000,
        active: true,
        barcodes: [],
        supplierIds: [],
        stockOnHand: 10,
      },
    ];
    const listCatalogProducts = vi
      .fn()
      .mockResolvedValueOnce(page1)
      .mockResolvedValueOnce(page2);
    const openOpnameSession = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(503, "INTERNAL_ERROR", "Timeout sementara."))
      .mockResolvedValueOnce({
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
        items: [
          {
            productId: 99,
            sku: "OLD-99",
            name: "Produk Nonaktif Sesi",
            snapshotOnHand: 5,
            snapshotWatermarkId: 1,
            countedOnHand: null,
            varianceDelta: null,
            reason: null,
            countedBy: null,
            countedAtMs: null,
            movementId: null,
          },
        ],
        duplicate: false,
      });

    const ds = makeDataSource({ listCatalogProducts, openOpnameSession });
    render(<OpnameBatchPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("EXPIRING_SOON")).toBeTruthy();
    expect(listCatalogProducts).toHaveBeenCalledTimes(2);

    await user.type(screen.getByLabelText("Catatan Sesi Baru"), "Opname rak");
    await user.click(screen.getByRole("button", { name: "Buat Sesi Opname" }));
    expect(await screen.findByText(/Pilih minimal 1 barang/i)).toBeTruthy();
    expect(openOpnameSession).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Cari Barang Opname"), "SKU-101");
    await user.click(screen.getByRole("button", { name: /Pilih Terlihat/i }));
    expect(screen.getByText(/Dipilih untuk opname:/i).textContent).toContain("1");
    expect((screen.getByLabelText("SKU-101 — Barang 101") as HTMLInputElement).checked).toBe(true);
    await user.click(screen.getByRole("button", { name: "Kosongkan Pilihan" }));
    await user.clear(screen.getByLabelText("Cari Barang Opname"));

    await user.click(screen.getByLabelText("SKU-1 — Barang 1"));
    await user.click(screen.getByRole("button", { name: "Buat Sesi Opname" }));
    expect(await screen.findByText("Timeout sementara.")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Buat Sesi Opname" }));
    expect(await screen.findByText("OPN-0005")).toBeTruthy();
    expect(openOpnameSession.mock.calls[0]![0]).toEqual(
      expect.objectContaining({
        productIds: [1],
      }),
    );
    expect(openOpnameSession.mock.calls[0]![0].sessionKey).toBe(
      openOpnameSession.mock.calls[1]![0].sessionKey,
    );

    expect(screen.getAllByText(/Produk Nonaktif Sesi/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "Simpan Hitungan" }));
    expect(ds.recordOpnameCount).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Hitungan Fisik"), "0");
    await user.click(screen.getByRole("button", { name: "Simpan Hitungan" }));
    await waitFor(() => {
      expect(ds.recordOpnameCount).toHaveBeenCalledWith(
        expect.objectContaining({ productId: 99, countedOnHand: 0 }),
      );
    });
  });

  it("menampilkan pesan error API saat backend menolak batch/opname tanpa menampilkan pesan kosong palsu", async () => {
    const ds = makeDataSource({
      listBatches: vi.fn().mockRejectedValue(new ApiError(403, "FORBIDDEN", "Fitur opname/batch belum aktif.")),
    });
    render(<OpnameBatchPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Fitur opname/batch belum aktif.")).toBeTruthy();
    expect(screen.queryByText(/Belum ada batch yang dicatat/i)).toBeNull();
  });
});
