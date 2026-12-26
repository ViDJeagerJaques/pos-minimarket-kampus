import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { createMockDataSource } from "../api/mockDataSource";
import type { PaymentReport, PosDataSource } from "../api/types";
import { ReportsPage } from "./ReportsPage";

const ADMIN = { userId: 1, username: "admin.demo", displayName: "Admin DEMO", role: "ADMIN" as const };

const REPORT: PaymentReport = {
  cash: { totalRp: 125_000, count: 5 },
  qrisManual: { totalRp: 75_000, count: 3, verifiedCount: 3 },
  totalRp: 200_000,
  qrisSales: [
    {
      saleId: 11,
      saleNo: "QRIS-001",
      committedAtMs: 1_700_000_000_000,
      totalRp: 25_000,
      cashierUsername: "kasir.demo",
      verifiedBy: 2,
      verifiedAtMs: 1_700_000_000_000,
      evidenceRef: "REF-1",
      status: "verified",
    },
  ],
};

function renderPage(source: PosDataSource, onSessionExpired = vi.fn()) {
  const user = userEvent.setup();
  render(<ReportsPage dataSource={source} currentUser={ADMIN} onSessionExpired={onSessionExpired} />);
  return { user, onSessionExpired };
}

function sourceWith(report: PaymentReport): PosDataSource {
  const base = createMockDataSource({ latencyMs: 0 });
  return {
    ...base,
    authMode: "LOCAL_API",
    catalogMode: "LOCAL_API",
    getPaymentReport: vi.fn(async () => report),
  };
}

describe("TASK-037 laporan QRIS terpisah dari kas", () => {
  it("menjelaskan konflik struk saat antrean Sheets gagal", async () => {
    const source: PosDataSource = { ...sourceWith(REPORT), getSheetsSyncStatus: vi.fn(async () => ({ enabled: true, pendingCount: 4 })), syncSheetsNow: vi.fn(async () => ({ enabled: true, sentCount: 0, pendingCount: 4, failure: "SALE_CONFLICT" as const })) };
    const { user } = renderPage(source);
    await user.click(screen.getByRole("tab", { name: /Ekspor & Sinkronisasi/ }));
    const button = await screen.findByRole("button", { name: "Sinkronkan Spreadsheet" });
    await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
    await user.click(button);
    expect(await screen.findByText(/Nomor struk sudah ada dengan data yang berbeda/)).toBeTruthy();
  });
  it("Excel lokal memilih tujuan lalu menyinkronkan dan membuka file", async () => {
    const file = "C:\\sandbox\\laporan.xlsx";
    const chooseExcelFile = vi.fn(async () => file);
    vi.stubGlobal("POS_SPIKE", { chooseExcelFile });
    const configureExcelSync = vi.fn(async () => ({ file, lastSync: null }));
    const runExcelSync = vi.fn(async () => ({ file, lastSync: 1700000000000 }));
    const openExcelSync = vi.fn(async () => true);
    const source = { ...sourceWith(REPORT), getExcelSync: vi.fn(async () => ({ file: null, lastSync: null })), configureExcelSync, runExcelSync, openExcelSync };
    const { user } = renderPage(source);
    await user.click(screen.getByRole("tab", { name: /Ekspor & Sinkronisasi/ }));
    await user.click(screen.getByRole("button", { name: "Pilih file" }));
    expect(configureExcelSync).toHaveBeenCalledWith(file);
    await user.click(screen.getByRole("button", { name: "Sinkronkan" }));
    expect(await screen.findByText("Sinkronisasi berhasil.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Buka File Excel" }));
    expect(openExcelSync).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
  it("menampilkan total kas dan QRIS terpisah beserta baris verifikasi", async () => {
    const source = sourceWith(REPORT);
    renderPage(source);

    expect(await screen.findByText("Rincian QRIS terverifikasi")).toBeTruthy();
    const cash = screen.getByRole("heading", { name: "Kas tunai" }).parentElement;
    const qris = screen.getByRole("heading", { name: "QRIS manual" }).parentElement;
    expect(cash?.textContent).toContain("Rp125.000");
    expect(cash?.textContent).toContain("5 transaksi");
    expect(qris?.textContent).toContain("Rp75.000");
    expect(qris?.textContent).toContain("3 terverifikasi");

    const table = screen.getByRole("table", { name: "Rincian QRIS terverifikasi" });
    expect(table.textContent).toContain("QRIS-001");
    expect(table.textContent).toContain("kasir.demo");
    expect(table.textContent).toContain("REF-1");
    expect(source.getPaymentReport).toHaveBeenCalledTimes(1);
  });

  it("mode DEMO memberi label bahwa angka laporan sintetis", async () => {
    const base = createMockDataSource({ latencyMs: 0 });
    const source: PosDataSource = {
      ...base,
      getPaymentReport: vi.fn(async () => REPORT),
    };
    renderPage(source);
    expect(await screen.findByText(/angka laporan sintetis/)).toBeTruthy();
  });

  it("403 dari backend ditampilkan tanpa mengakhiri sesi", async () => {
    const base = createMockDataSource({ latencyMs: 0 });
    const source: PosDataSource = {
      ...base,
      authMode: "LOCAL_API",
      catalogMode: "LOCAL_API",
      getPaymentReport: vi.fn(async () => {
        throw new ApiError(403, "FORBIDDEN", "Laporan pembayaran hanya untuk ADMIN.");
      }),
    };
    const { onSessionExpired } = renderPage(source);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("hanya untuk ADMIN");
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it("401 dari backend memanggil onSessionExpired", async () => {
    const base = createMockDataSource({ latencyMs: 0 });
    const source: PosDataSource = {
      ...base,
      authMode: "LOCAL_API",
      catalogMode: "LOCAL_API",
      getPaymentReport: vi.fn(async () => {
        throw new ApiError(401, "AUTH_REQUIRED", "Sesi berakhir. Silakan masuk lagi.");
      }),
    };
    const { onSessionExpired } = renderPage(source);
    await waitFor(() => expect(onSessionExpired).toHaveBeenCalledTimes(1));
  });

  it("BUG-228: ekspor Excel Laporan menghasilkan file .xlsx asli dengan format tabel", async () => {
    const blobs: Blob[] = [];
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn((blob: Blob) => {
        blobs.push(blob);
        return "blob:qris-xlsx";
      }),
      revokeObjectURL: vi.fn(),
    });
    const downloads: string[] = [];
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download);
    });

    const source = sourceWith(REPORT);
    const { user } = renderPage(source);
    expect(await screen.findByText("Rincian QRIS terverifikasi")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    expect(downloads).toEqual(["laporan-qris.xlsx"]);
    const xlsx = new Uint8Array(await blobs[0]!.arrayBuffer());
    expect(Array.from(xlsx.slice(0, 4))).toEqual([80, 75, 3, 4]);
    const xml = new TextDecoder().decode(xlsx);
    expect(xml).toContain("xl/tables/table1.xml");
    expect(xml).toContain("autoFilter");
    expect(xml).toContain("xl/styles.xml");
    expect(xml).toContain("QRIS-001");

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });

  it("BUG-257 (dipindah ke Laporan §4.6 A): tombol Sinkronkan Spreadsheet memicu flush saat aktif, nonaktif saat belum terkonfigurasi, dan menandai Excel Lokal/Konfigurasi belum tersedia", async () => {
    const syncSheetsNow = vi.fn(async () => ({ enabled: true, sentCount: 2, pendingCount: 0 }));
    const enabledSource: PosDataSource = {
      ...sourceWith(REPORT),
      getSheetsSyncStatus: vi.fn(async () => ({ enabled: true, pendingCount: 2 })),
      syncSheetsNow,
    };
    const user = userEvent.setup();
    const first = render(<ReportsPage dataSource={enabledSource} currentUser={ADMIN} onSessionExpired={vi.fn()} />);

    await user.click(screen.getByRole("tab", { name: /Ekspor & Sinkronisasi/ }));
    expect((screen.getByRole("button", { name: "Pilih file" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Konfigurasi" }) as HTMLButtonElement).disabled).toBe(true);

    const syncButton = await screen.findByRole("button", { name: "Sinkronkan Spreadsheet" });
    await waitFor(() => expect((syncButton as HTMLButtonElement).disabled).toBe(false));
    await user.click(syncButton);
    expect(syncSheetsNow).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/2 penjualan terkirim/)).toBeTruthy();
    first.unmount();

    const disabledSource: PosDataSource = {
      ...sourceWith(REPORT),
      getSheetsSyncStatus: vi.fn(async () => ({ enabled: false, pendingCount: 0 })),
    };
    render(<ReportsPage dataSource={disabledSource} currentUser={ADMIN} onSessionExpired={vi.fn()} />);
    await user.click(screen.getByRole("tab", { name: /Ekspor & Sinkronisasi/ }));
    const disabledButton = await screen.findByRole("button", { name: "Sinkronkan Spreadsheet" });
    await waitFor(() => expect((disabledButton as HTMLButtonElement).disabled).toBe(true));
    expect(screen.getByText(/Sinkronisasi spreadsheet belum dikonfigurasi/)).toBeTruthy();
  });

  it("BUG-263 (dipindah ke Laporan §4.6 A): gagal muat status sinkronisasi menampilkan error dan tombol Coba lagi, bukan pesan belum dikonfigurasi", async () => {
    const getSheetsSyncStatus = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, "NETWORK_ERROR", "Server sinkronisasi sementara sibuk."))
      .mockResolvedValueOnce({ enabled: true, pendingCount: 1 });
    const source: PosDataSource = {
      ...sourceWith(REPORT),
      getSheetsSyncStatus,
    };
    const user = userEvent.setup();
    render(<ReportsPage dataSource={source} currentUser={ADMIN} onSessionExpired={vi.fn()} />);

    await user.click(screen.getByRole("tab", { name: /Ekspor & Sinkronisasi/ }));
    expect(await screen.findByText("Server sinkronisasi sementara sibuk.")).toBeTruthy();
    expect(screen.queryByText(/Sinkronisasi spreadsheet belum dikonfigurasi/)).toBeNull();
    const syncButton = screen.getByRole("button", { name: "Sinkronkan Spreadsheet" }) as HTMLButtonElement;
    expect(syncButton.disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    await waitFor(() => expect(syncButton.disabled).toBe(false));
    expect(screen.queryByText("Server sinkronisasi sementara sibuk.")).toBeNull();
  });
});

it("Sheets DEMO dialog menguji koneksi dan menyimpan tanpa menampilkan secret sesudahnya", async () => {
 const secret = Array.from(crypto.getRandomValues(new Uint8Array(24)), x => x.toString(16).padStart(2, "0")).join("");
 const endpoint = "https://script.google.com/macros/s/synthetic/exec";
 const getSheetsConfig = vi.fn(async () => ({ configured: false, restartRequired: false }));
 const pingSheetsConfig = vi.fn(async () => ({ connected: true }));
 const saveSheetsConfig = vi.fn(async () => ({ saved: true, restartRequired: true }));
 const { user } = renderPage({ ...sourceWith(REPORT), getSheetsConfig, pingSheetsConfig, saveSheetsConfig });
 await user.click(screen.getByRole("tab", { name: /Ekspor & Sinkronisasi/ }));
 await user.click(screen.getByRole("button", { name: "Konfigurasi" }));
 await user.type(screen.getByLabelText("URL web app Apps Script"), endpoint);
 await user.type(screen.getByLabelText("Secret"), secret);
 await user.click(screen.getByRole("button", { name: "Uji Koneksi" }));
 expect(await screen.findByText(/receiver merespons ping/)).toBeTruthy();
 await user.click(screen.getByRole("checkbox", { name: /transaksi baru/ }));
 await user.click(screen.getByRole("button", { name: "Simpan Konfigurasi" }));
 expect(await screen.findByText(/Konfigurasi tersimpan. Restart aplikasi/)).toBeTruthy();
 expect(saveSheetsConfig).toHaveBeenCalledWith({ webhookUrl: endpoint, secret, futureSalesOnly: true });
 expect((screen.getByLabelText("Secret") as HTMLInputElement).value).toBe("");
});

describe("V2-WP-041: Laporan Desktop Admin, NEG-01 paginasi >100, NEG-02 non-ADMIN, & OBS-15", () => {
  it("fail-closed & NEG-02: non-ADMIN tidak melihat tab dan ditolak tanpa memanggil dataset desktop", async () => {
    const getProfitMarginDataset = vi.fn();
    const cashierSource: PosDataSource = {
      ...sourceWith(REPORT),
      candidateDesktopReportsEnabled: true,
      getProfitMarginDataset,
    };
    const cashierUser = { userId: 2, username: "kasir.lokal", displayName: "Kasir", role: "CASHIER" as const };
    render(
      <ReportsPage
        dataSource={cashierSource}
        currentUser={cashierUser}
        onSessionExpired={vi.fn()}
        initialTab="desktop"
      />,
    );
    expect(screen.queryByRole("tab", { name: /Laporan Desktop/ })).toBeNull();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("hanya dapat diakses oleh ADMIN");
    expect(getProfitMarginDataset).not.toHaveBeenCalled();
  });

  it("ADMIN tetap melihat tab Laporan Desktop dengan penjelasan polos saat flag kandidat nonaktif dan tidak dapat memuat dataset", async () => {
    const user = userEvent.setup();
    const getProfitMarginDataset = vi.fn();
    const getOperationalFinanceDataset = vi.fn();
    const disabledDesktopSource: PosDataSource = {
      ...sourceWith(REPORT),
      candidateDesktopReportsEnabled: false,
      getProfitMarginDataset,
      getOperationalFinanceDataset,
    };
    render(
      <ReportsPage
        dataSource={disabledDesktopSource}
        currentUser={ADMIN}
        onSessionExpired={vi.fn()}
      />,
    );
    const tab = screen.getByRole("tab", { name: /Laporan Desktop/ });
    expect(tab).toBeTruthy();
    await user.click(tab);
    expect(await screen.findByText(/Flag kandidat hanya membuka uji sandbox/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Muat Laporan Desktop/i })).toBeNull();
    expect(getProfitMarginDataset).not.toHaveBeenCalled();
    expect(getOperationalFinanceDataset).not.toHaveBeenCalled();
  });

  it("NEG-01 & OBS-15: paginasi >100 transaksi bebas duplikat & pencarian member dalam halaman", async () => {
    const page1Items = Array.from({ length: 100 }, (_, i) => ({
      saleId: 200 - i,
      saleNo: `S-${200 - i}`,
      committedAtMs: 1_766_400_000_000 - i * 1000,
      shiftId: 1,
      cashierUsername: "kasir.lokal",
      totalRp: 2500,
      payments: [{ method: "CASH", amountRp: 2500 }],
    }));
    const page2Items = [
      // Sertakan 1 duplikat batas (saleId 101) untuk membuktikan deduplikasi + 5 baris baru
      page1Items[99]!,
      ...Array.from({ length: 5 }, (_, i) => ({
        saleId: 100 - i,
        saleNo: `S-${100 - i}`,
        committedAtMs: 1_766_399_000_000 - i * 1000,
        shiftId: 1,
        cashierUsername: "kasir.lokal",
        totalRp: 2500,
        payments: [{ method: "CASH", amountRp: 2500 }],
      })),
    ];

    const getDesktopSalesHistory = vi
      .fn()
      .mockResolvedValueOnce({
        candidateStatus: "CANDIDATE_PENDING_BIZ",
        pendingBiz: ["BIZ-04"],
        items: page1Items,
        hasMore: true,
        nextCursor: { committedAtMs: page1Items[99]!.committedAtMs, saleId: page1Items[99]!.saleId },
      })
      .mockResolvedValueOnce({
        candidateStatus: "CANDIDATE_PENDING_BIZ",
        pendingBiz: ["BIZ-04"],
        items: page2Items,
        hasMore: false,
        nextCursor: null,
      });

    const desktopSource: PosDataSource = {
      ...sourceWith(REPORT),
      candidateDesktopReportsEnabled: true,
      getDesktopSalesHistory,
      getProfitMarginDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04", "BIZ-05", "BIZ-06"],
        startMs: 0,
        endMs: 1,
        totalRevenueRp: 262_500,
        knownCostRevenueRp: 0,
        knownCostRp: null,
        grossProfitOnKnownCostRp: null,
        marginPctOnKnownCost: null,
        missingCostItemCount: 1,
        costCoveragePct: 0,
        products: [],
      })),
      getSupplierPurchasesDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04", "BIZ-08"],
        startMs: 0,
        endMs: 1,
        totalKnownPurchaseRp: 50_000,
        suppliers: [
          {
            supplierId: 1,
            supplierName: "Supplier Kampus",
            receiptCount: 1,
            totalUnits: 10,
            pricedItemCount: 1,
            unpricedItemCount: 0,
            totalKnownPurchaseRp: 50_000,
            coveragePct: 100,
          },
        ],
      })),
      getTopProductsDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04"],
        startMs: 0,
        endMs: 1,
        sortBy: "UNITS" as const,
        products: [{ productId: 1, sku: "SKU-1", name: "Produk Satu", totalUnits: 105, totalRevenueRp: 262_500, saleCount: 105 }],
      })),
      getMembershipAllocationDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04", "BIZ-12"],
        periodKey: null,
        totalTopUpRp: 100_000,
        totalDebitRp: 20_000,
        totalBalanceRp: 80_000,
        rows: [
          { memberId: 1, memberCode: "00123", fullName: "Budi Santoso", memberGroup: "DOSEN", periodKey: "2026-12", topUpTotalRp: 100_000, debitTotalRp: 20_000, adjustmentTotalRp: 0, balanceRp: 80_000 },
          { memberId: 2, memberCode: "00456", fullName: "Budi Santoso", memberGroup: "KARYAWAN", periodKey: "2026-12", topUpTotalRp: 50_000, debitTotalRp: 0, adjustmentTotalRp: 0, balanceRp: 50_000 },
        ],
      })),
      getReceivablesDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04", "BIZ-15"],
        periodKey: null,
        totalCreditAddedRp: 15_000,
        totalCashRepaidRp: 5_000,
        totalNonCashRepaidRp: 0,
        totalOutstandingRp: 10_000,
        rows: [],
      })),
      getOperationalFinanceDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04", "BIZ-09", "BIZ-17"],
        startMs: 0,
        endMs: 1,
        physicalCash: { cashSalesRp: 262_500, cashReceivableRepaidRp: 5_000, operationalCashInRp: 0, operationalCashOutRp: 1_000, supplierCashOutRp: 0, netPhysicalCashFlowRp: 266_500 },
        nonCash: { qrisManualRp: 0, allocationUsedRp: 20_000, creditChargedRp: 15_000, bankRepaidRp: 0, salaryDeductionRp: 0 },
      })),
      getShiftDepositsDataset: vi.fn(async () => ({
        candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
        pendingBiz: ["BIZ-04", "BIZ-17"],
        startMs: 0,
        endMs: 1,
        shifts: [],
      })),
    };

    const user = userEvent.setup();
    render(<ReportsPage dataSource={desktopSource} currentUser={ADMIN} onSessionExpired={vi.fn()} />);
    await user.click(screen.getByRole("tab", { name: /Laporan Desktop/ }));
    await user.click(screen.getByRole("button", { name: /Muat Laporan Desktop/ }));

    expect(await screen.findByText(/100 baris dimuat/)).toBeTruthy();
    expect(screen.getByTestId("desktop-profit-summary").textContent).toContain("N/A");

    // OBS-15: cari member kode nol awal "00123" dalam halaman tanpa tab tambahan
    await user.type(screen.getByLabelText(/Cari Member/), "00123");
    expect(screen.getByText("00123")).toBeTruthy();
    expect(screen.queryByText("00456")).toBeNull();

    // NEG-01: muat halaman berikutnya melewati 100 baris tanpa duplikat (100 + 5 = 105)
    await user.click(screen.getByRole("button", { name: /Muat Halaman Berikutnya/ }));
    expect(await screen.findByText(/105 baris dimuat/)).toBeTruthy();
  });

  it("V2-WP-041: pagination memakai batas tanggal muat terakhir & menonaktifkan/mereset state saat muat ulang penuh", async () => {
    let resolvePage2!: (value: Awaited<ReturnType<NonNullable<PosDataSource["getDesktopSalesHistory"]>>>) => void;
    let resolveReload!: (value: Awaited<ReturnType<NonNullable<PosDataSource["getDesktopSalesHistory"]>>>) => void;
    let historyCall = 0;

    const getDesktopSalesHistory = vi.fn((_query: { startMs: number; endMs: number; cursorSaleId?: number }) => {
      historyCall += 1;
      if (historyCall === 1) {
        return Promise.resolve({
          candidateStatus: "CANDIDATE_PENDING_BIZ" as const,
          pendingBiz: ["BIZ-04", "BIZ-13"],
          hasMore: true,
          nextCursor: { committedAtMs: 1_000, saleId: 1 },
          items: [
            { saleId: 1, saleNo: "S-1", shiftId: 1, cashierUsername: "kasir", committedAtMs: 1_000, totalRp: 5_000, payments: [{ method: "CASH", amountRp: 5_000 }] },
          ],
        });
      }
      if (historyCall === 2) {
        return new Promise<Awaited<ReturnType<NonNullable<PosDataSource["getDesktopSalesHistory"]>>>>((resolve) => {
          resolvePage2 = resolve;
        });
      }
      return new Promise<Awaited<ReturnType<NonNullable<PosDataSource["getDesktopSalesHistory"]>>>>((resolve) => {
        resolveReload = resolve;
      });
    });

    const desktopSource: PosDataSource = {
      ...createMockDataSource(),
      candidateDesktopReportsEnabled: true,
      getDesktopSalesHistory,
    };

    const user = userEvent.setup();
    render(<ReportsPage dataSource={desktopSource} currentUser={ADMIN} onSessionExpired={vi.fn()} />);
    await user.click(screen.getByRole("tab", { name: /Laporan Desktop/ }));

    const startInput = screen.getByLabelText("Tanggal mulai") as HTMLInputElement;
    const endInput = screen.getByLabelText("Tanggal akhir") as HTMLInputElement;
    fireEvent.change(startInput, { target: { value: "2026-12-01" } });
    fireEvent.change(endInput, { target: { value: "2026-12-02" } });

    await user.click(screen.getByRole("button", { name: /Muat Laporan Desktop/ }));
    expect(await screen.findByText(/1 baris dimuat/)).toBeTruthy();

    const firstStartMs = getDesktopSalesHistory.mock.calls[0]![0].startMs;
    const firstEndMs = getDesktopSalesHistory.mock.calls[0]![0].endMs;

    // Ubah kontrol tanggal tanpa klik Muat Laporan Desktop lagi, lalu klik Muat Halaman Berikutnya
    fireEvent.change(startInput, { target: { value: "2026-12-10" } });
    fireEvent.change(endInput, { target: { value: "2026-12-15" } });

    const nextBtn = screen.getByRole("button", { name: /Muat Halaman Berikutnya/ }) as HTMLButtonElement;
    await user.click(nextBtn);

    expect(getDesktopSalesHistory).toHaveBeenCalledTimes(2);
    expect(getDesktopSalesHistory.mock.calls[1]![0].startMs).toBe(firstStartMs);
    expect(getDesktopSalesHistory.mock.calls[1]![0].endMs).toBe(firstEndMs);

    // Saat pagination masih berjalan, klik Muat Laporan Desktop: tombol pagination wajib disabled & paging direset
    await user.click(screen.getByRole("button", { name: /Muat Laporan Desktop/ }));
    expect((screen.getByRole("button", { name: /Muat Halaman Berikutnya/ }) as HTMLButtonElement).disabled).toBe(true);

    // Selesaikan request pagination basi: tidak boleh menimpa state
    await act(async () => {
      resolvePage2({
        candidateStatus: "CANDIDATE_PENDING_BIZ",
        pendingBiz: ["BIZ-04", "BIZ-13"],
        hasMore: false,
        nextCursor: null,
        items: [
          { saleId: 999, saleNo: "STALE-999", shiftId: 1, cashierUsername: "kasir", committedAtMs: 999, totalRp: 1_000, payments: [{ method: "CASH", amountRp: 1_000 }] },
        ],
      });
    });
    expect(screen.queryByText("STALE-999")).toBeNull();

    // Selesaikan muat ulang penuh
    await act(async () => {
      resolveReload({
        candidateStatus: "CANDIDATE_PENDING_BIZ",
        pendingBiz: ["BIZ-04", "BIZ-13"],
        hasMore: true,
        nextCursor: { committedAtMs: 2_000, saleId: 2 },
        items: [
          { saleId: 2, saleNo: "NEW-2", shiftId: 1, cashierUsername: "kasir", committedAtMs: 2_000, totalRp: 7_000, payments: [{ method: "CASH", amountRp: 7_000 }] },
        ],
      });
    });
    expect(await screen.findByText("NEW-2")).toBeTruthy();
    expect((screen.getByRole("button", { name: /Muat Halaman Berikutnya/ }) as HTMLButtonElement).disabled).toBe(false);
  });
});
