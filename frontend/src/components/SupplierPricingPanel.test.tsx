import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockDataSource } from "../api/mockDataSource";
import type {
  CatalogProduct,
  PurchasePriceHistoryEntryDto,
  SupplierQuotationComparisonResult,
  SupplierSummary,
} from "../api/types";
import { buildPurchasePriceChangeAlerts, SupplierPricingPanel } from "./SupplierPricingPanel";

const SUPPLIERS: SupplierSummary[] = [
  { id: 1, name: "Supplier Alpha" },
  { id: 2, name: "Supplier Beta" },
];

const PRODUCTS: CatalogProduct[] = [
  {
    id: 1,
    categoryId: 1,
    categoryName: "Minuman",
    sku: "BRG-001",
    name: "Air Mineral 600ml",
    priceRp: 3500,
    stockOnHand: 10,
    active: true,
    barcodes: ["8991001000011"],
    supplierIds: [1],
  },
  {
    id: 2,
    categoryId: 1,
    categoryName: "Makanan",
    sku: "BRG-002",
    name: "Roti Tawar",
    priceRp: 12000,
    stockOnHand: 5,
    active: true,
    barcodes: ["8991001000022"],
    supplierIds: [2],
  },
];

const BASE_MS = Date.UTC(2026, 11, 10);

function makeHistoryRow(
  overrides: Partial<PurchasePriceHistoryEntryDto>,
): PurchasePriceHistoryEntryDto {
  return {
    receiptItemId: 1,
    receiptId: 1,
    receiptKey: "rcv-1",
    supplierId: 1,
    supplierName: "Supplier Alpha",
    productId: 1,
    sku: "BRG-001",
    productName: "Air Mineral 600ml",
    unitCode: "BASE",
    quantity: 5,
    purchasePriceRp: 2000,
    costRecorded: true,
    costBasis: "ACTUAL_RECEIPT",
    receivedBy: 1,
    receivedByUsername: "admin",
    committedAtMs: BASE_MS,
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
});

describe("SupplierPricingPanel (V2-WP-022)", () => {
  it("V2-TASK-056: menampilkan perbandingan penawaran sebagai bukan HPP aktual beserta tanggal penawaran", async () => {
    const compareResult: SupplierQuotationComparisonResult = {
      productId: 1,
      productSku: "BRG-001",
      productName: "Air Mineral 600ml",
      unitCode: "PCS",
      asOfMs: BASE_MS,
      fromMs: null,
      isActualCost: false,
      costBasis: "QUOTATION",
      quotes: [
        {
          quotationId: 11,
          supplierId: 1,
          supplierName: "Supplier Alpha",
          unitCode: "PCS",
          quotedPriceRp: 2200,
          quotedAtMs: BASE_MS - 86_400_000,
          validUntilMs: null,
          priceDiffFromLowestRp: 0,
          isLowest: true,
        },
        {
          quotationId: 12,
          supplierId: 2,
          supplierName: "Supplier Beta",
          unitCode: "PCS",
          quotedPriceRp: 2350,
          quotedAtMs: BASE_MS - 2 * 86_400_000,
          validUntilMs: null,
          priceDiffFromLowestRp: 150,
          isLowest: false,
        },
      ],
    };

    const ds = {
      ...createMockDataSource(),
      compareSupplierQuotations: vi.fn().mockResolvedValue(compareResult),
      listSupplierQuotationHistory: vi.fn().mockResolvedValue([]),
      listPurchasePriceHistory: vi.fn().mockResolvedValue([]),
    };

    render(
      <SupplierPricingPanel
        dataSource={ds}
        suppliers={SUPPLIERS}
        products={PRODUCTS}
        currentRole="ADMIN"
        onSessionExpired={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Bandingkan Penawaran" }));

    const result = await screen.findByTestId("quotation-comparison-result");
    expect(result.textContent).toContain("Penawaran (bukan HPP aktual)");
    expect(result.textContent).toContain("Supplier Alpha");
    expect(result.textContent).toContain("2026-12-09");
    expect(result.textContent).toContain("Terendah");
  });

  it("V2-TASK-058 & V2-TASK-148: biaya legacy tampil N/A dan notifikasi perubahan harga di-dedupe per supplier/produk/satuan", async () => {
    const history: PurchasePriceHistoryEntryDto[] = [
      makeHistoryRow({ receiptItemId: 1, receiptKey: "rcv-legacy", purchasePriceRp: null, costRecorded: false, committedAtMs: BASE_MS - 10_000 }),
      makeHistoryRow({ receiptItemId: 2, receiptKey: "rcv-old", purchasePriceRp: 2000, costRecorded: true, committedAtMs: BASE_MS }),
      makeHistoryRow({ receiptItemId: 3, receiptKey: "rcv-mid", purchasePriceRp: 2200, costRecorded: true, committedAtMs: BASE_MS + 10_000 }),
      makeHistoryRow({ receiptItemId: 4, receiptKey: "rcv-new", purchasePriceRp: 2500, costRecorded: true, committedAtMs: BASE_MS + 20_000 }),
    ];

    const alerts = buildPurchasePriceChangeAlerts(history);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]!.previousPriceRp).toBe(2200);
    expect(alerts[0]!.newPriceRp).toBe(2500);
    expect(alerts[0]!.deltaRp).toBe(300);

    const ds = {
      ...createMockDataSource(),
      listPurchasePriceHistory: vi.fn().mockResolvedValue(history),
      listSupplierQuotationHistory: vi.fn().mockResolvedValue([]),
    };

    render(
      <SupplierPricingPanel
        dataSource={ds}
        suppliers={SUPPLIERS}
        products={PRODUCTS}
        currentRole="ADMIN"
        onSessionExpired={() => {}}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText("rcv-legacy")).toBeTruthy();
      expect(screen.getByText("N/A")).toBeTruthy();
      expect(screen.getByTestId("price-change-alerts")).toBeTruthy();
    });
    expect(screen.getByTestId("price-change-alerts").querySelectorAll("tbody tr")).toHaveLength(1);
  });

  it("NEG-01: hasil histori lama dari produk/satuan sebelumnya tidak menimpa hasil pilihan baru", async () => {
    let resolveFirst!: (rows: PurchasePriceHistoryEntryDto[]) => void;
    let resolveSecond!: (rows: PurchasePriceHistoryEntryDto[]) => void;
    const firstPromise = new Promise<PurchasePriceHistoryEntryDto[]>((r) => {
      resolveFirst = r;
    });
    const secondPromise = new Promise<PurchasePriceHistoryEntryDto[]>((r) => {
      resolveSecond = r;
    });

    const listHistorySpy = vi
      .fn()
      .mockReturnValueOnce(firstPromise)
      .mockReturnValueOnce(secondPromise);

    const ds = {
      ...createMockDataSource(),
      listPurchasePriceHistory: listHistorySpy,
      listSupplierQuotationHistory: vi.fn().mockResolvedValue([]),
    };

    render(
      <SupplierPricingPanel
        dataSource={ds}
        suppliers={SUPPLIERS}
        products={PRODUCTS}
        currentRole="ADMIN"
        onSessionExpired={() => {}}
      />,
    );

    // Ganti filter produk ke produk #2 sebelum request pertama selesai
    fireEvent.change(screen.getByLabelText("Filter Produk Histori"), { target: { value: "2" } });

    // Request kedua (baru) selesai lebih dulu
    resolveSecond([makeHistoryRow({ receiptItemId: 20, receiptKey: "rcv-produk-2-baru", productId: 2, sku: "BRG-002", productName: "Roti Tawar" })]);
    await waitFor(() => {
      expect(screen.getByText("rcv-produk-2-baru")).toBeTruthy();
    });

    // Request pertama (lama) selesai belakangan -> wajib diabaikan
    resolveFirst([makeHistoryRow({ receiptItemId: 10, receiptKey: "rcv-produk-1-basi", productId: 1 })]);
    await Promise.resolve();
    expect(screen.queryByText("rcv-produk-1-basi")).toBeNull();
    expect(screen.getByText("rcv-produk-2-baru")).toBeTruthy();
  });

  it("NEG-02: role tanpa izin (STOCK_CREW & CASHIER) tidak melihat tombol mutasi dan tidak memanggil API admin", () => {
    const listHistorySpy = vi.fn();
    const recordQuoteSpy = vi.fn();
    const ds = {
      ...createMockDataSource(),
      listPurchasePriceHistory: listHistorySpy,
      recordSupplierQuotation: recordQuoteSpy,
    };

    for (const role of ["STOCK_CREW", "CASHIER"] as const) {
      cleanup();
      render(
        <SupplierPricingPanel
          dataSource={ds}
          suppliers={SUPPLIERS}
          products={PRODUCTS}
          currentRole={role}
          onSessionExpired={() => {}}
        />,
      );
      expect(screen.getByText(/hanya untuk ADMIN/i)).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Catat Penawaran Supplier" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Bandingkan Penawaran" })).toBeNull();
      expect(listHistorySpy).not.toHaveBeenCalled();
      expect(recordQuoteSpy).not.toHaveBeenCalled();
    }
  });

  it("CodeRabbit PR #86: method hilang dibedakan dari kosong, harga kosong ditolak (0 eksplisit boleh), dan invalidasi comparison mereset cmpLoading", async () => {
    const dsMissing = createMockDataSource();
    render(
      <SupplierPricingPanel
        dataSource={dsMissing}
        suppliers={SUPPLIERS}
        products={PRODUCTS}
        currentRole="ADMIN"
        onSessionExpired={() => {}}
      />,
    );

    expect(screen.getByText(/Kontrak belum tersedia pada data source ini/i)).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "Catat Penawaran Supplier" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Bandingkan Penawaran" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Muat Riwayat Harga Beli" }) as HTMLButtonElement).disabled,
    ).toBe(true);

    // Uji harga kosong ditolak & 0 eksplisit diterima + cmpLoading di-reset saat filter berubah
    cleanup();
    const recordSpy = vi.fn().mockResolvedValue({
      id: 1,
      supplierId: 1,
      supplierName: "Supplier Alpha",
      productId: 1,
      productSku: "BRG-001",
      productName: "Air Mineral 600ml",
      unitCode: "PCS",
      quotedPriceRp: 0,
      quotedAtMs: BASE_MS,
      validUntilMs: null,
      note: null,
      recordedBy: 1,
      recordedAtMs: BASE_MS,
      isActualCost: false,
      costBasis: "QUOTATION",
    });
    const pendingCompare = new Promise<SupplierQuotationComparisonResult>(() => {});
    const ds = {
      ...createMockDataSource(),
      recordSupplierQuotation: recordSpy,
      listSupplierQuotationHistory: vi.fn().mockResolvedValue([]),
      compareSupplierQuotations: vi.fn().mockReturnValue(pendingCompare),
      listPurchasePriceHistory: vi.fn().mockResolvedValue([]),
    };
    render(
      <SupplierPricingPanel
        dataSource={ds}
        suppliers={SUPPLIERS}
        products={PRODUCTS}
        currentRole="ADMIN"
        onSessionExpired={() => {}}
      />,
    );

    // Kosong ditolak
    fireEvent.submit(screen.getByRole("button", { name: "Catat Penawaran Supplier" }).closest("form")!);
    expect(screen.getByText(/Harga penawaran wajib diisi/i)).toBeTruthy();
    expect(recordSpy).not.toHaveBeenCalled();

    // 0 eksplisit diterima
    fireEvent.change(screen.getByLabelText("Harga Penawaran (Rp)"), { target: { value: "0" } });
    fireEvent.submit(screen.getByRole("button", { name: "Catat Penawaran Supplier" }).closest("form")!);
    await waitFor(() => expect(recordSpy).toHaveBeenCalledTimes(1));

    // Start comparison pending lalu ganti filter -> cmpLoading di-reset sehingga tombol aktif kembali
    fireEvent.click(screen.getByRole("button", { name: "Bandingkan Penawaran" }));
    expect(
      (screen.getByRole("button", { name: "Bandingkan Penawaran" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    fireEvent.change(screen.getByLabelText("Satuan Setara"), { target: { value: "BOX" } });
    expect(
      (screen.getByRole("button", { name: "Bandingkan Penawaran" }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });
});
