import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { createMockDataSource } from "../api/mockDataSource";
import type { PosDataSource, StockReport } from "../api/types";
import { StockReportPanel } from "./StockReportPanel";
import { ExpiryBadge } from "./StockBadge";
import { StockAdjustmentPage } from "../pages/StockAdjustmentPage";
import type { ExpiringBatchDto, OpnameSessionDto, SessionUser } from "../api/types";

const REPORT: StockReport = {
  generatedAtMs: 1_700_000_000_000,
  lowStockThreshold: 5,
  products: [
    {
      productId: 1,
      sku: "FX-1",
      name: "Barang A",
      onHand: 7,
      opening: 2,
      receipt: 5,
      sale: 0,
      adjustment: 0,
      matched: true,
      low: false,
      zero: false,
      movements: [
        {
          id: 9,
          kind: "RECEIPT",
          delta: 5,
          createdAtMs: 1_700_000_000_000,
          actorId: 1,
          sourceType: "RECEIPT_ITEM",
          sourceId: 1,
          sourceRef: "rcv_hist_1",
          sourceQuantity: 5,
          adjustmentReason: null,
        },
      ],
      movementsTruncated: false,
    },
  ],
};

function makeSource(getStockReport: PosDataSource["getStockReport"]) {
  return { ...createMockDataSource(), authMode: "LOCAL_API" as const, getStockReport };
}

function renderPanel(source: PosDataSource, onSessionExpired = vi.fn()) {
  render(<StockReportPanel dataSource={source} onSessionExpired={onSessionExpired} />);
  return { onSessionExpired };
}

describe("TASK-027 StockReportPanel — saldo dan mutasi dari backend", () => {
  it("menampilkan saldo, komponen, dan riwayat mutasi apa adanya", async () => {
    const getStockReport = vi.fn(async (_filter: Parameters<PosDataSource["getStockReport"]>[0]) => REPORT);
    renderPanel(makeSource(getStockReport));
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Muat stok" }));

    await waitFor(() => expect(getStockReport).toHaveBeenCalledTimes(1));
    expect(getStockReport.mock.calls[0]![0]).toEqual({});
    const table = await screen.findByRole("table", { name: "Laporan stok per produk" });
    expect(table.textContent).toContain("FX-1");
    expect(table.textContent).toContain("7");
    const movements = screen.getByRole("table", { name: "Mutasi FX-1" });
    expect(movements.textContent).toContain("Penerimaan");
    expect(movements.textContent).toContain("rcv_hist_1");
  });

  it("ambang stok menipis diteruskan ke backend", async () => {
    const getStockReport = vi.fn(async (_filter: Parameters<PosDataSource["getStockReport"]>[0]) => REPORT);
    renderPanel(makeSource(getStockReport));
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/Ambang stok menipis/), "5");
    await user.click(screen.getByRole("button", { name: "Muat stok" }));
    await waitFor(() => expect(getStockReport).toHaveBeenCalledTimes(1));
    expect(getStockReport.mock.calls[0]![0]).toEqual({ lowStockThreshold: 5 });
  });

  it("ambang tidak valid ditolak tanpa memanggil backend", async () => {
    const getStockReport = vi.fn(async (_filter: Parameters<PosDataSource["getStockReport"]>[0]) => REPORT);
    renderPanel(makeSource(getStockReport));
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/Ambang stok menipis/), "abc");
    await user.click(screen.getByRole("button", { name: "Muat stok" }));
    expect((await screen.findByRole("alert")).textContent).toContain("bilangan bulat");
    expect(getStockReport).not.toHaveBeenCalled();
  });

  it("403 ditampilkan sebagai error tanpa mengakhiri sesi", async () => {
    const getStockReport = vi.fn(async () => {
      throw new ApiError(403, "FORBIDDEN", "Laporan stok hanya untuk ADMIN.");
    });
    const { onSessionExpired } = renderPanel(makeSource(getStockReport));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Muat stok" }));
    expect((await screen.findByRole("alert")).textContent).toContain("hanya untuk ADMIN");
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it("401 mengalihkan ke login", async () => {
    const getStockReport = vi.fn(async () => {
      throw new ApiError(401, "AUTH_REQUIRED", "Sesi berakhir.");
    });
    const { onSessionExpired } = renderPanel(makeSource(getStockReport));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Muat stok" }));
    await waitFor(() => expect(onSessionExpired).toHaveBeenCalledTimes(1));
  });
});

describe("V2-WP-026: peringatan kedaluwarsa (NEG-02), batch, dan opname stale guard (NEG-01)", () => {
  const adminUser: SessionUser = { userId: 1, username: "admin.fixture", displayName: "Admin Fixture", role: "ADMIN" };

  it("NEG-02: ExpiryBadge dan panel expiry membedakan kedaluwarsa, mendekati kedaluwarsa, dan batch aman tanpa mutasi", async () => {
    const items: ExpiringBatchDto[] = [
      {
        batchId: 1,
        productId: 1,
        sku: "SKU-EXP",
        name: "Susu UHT",
        hasBatch: true,
        lotCode: "LOT-EXP",
        expiryDate: "2026-12-10",
        quantity: 2,
        daysUntilExpiry: -11,
        status: "EXPIRED",
        allocationPolicy: "UNDECIDED_PENDING_BIZ11",
      },
      {
        batchId: 2,
        productId: 1,
        sku: "SKU-SOON",
        name: "Roti Tawar",
        hasBatch: true,
        lotCode: "LOT-SOON",
        expiryDate: "2026-12-28",
        quantity: 3,
        daysUntilExpiry: 7,
        status: "EXPIRING_SOON",
        allocationPolicy: "UNDECIDED_PENDING_BIZ11",
      },
      {
        batchId: 3,
        productId: 1,
        sku: "SKU-OK",
        name: "Air Mineral",
        hasBatch: true,
        lotCode: "LOT-OK",
        expiryDate: "2027-06-01",
        quantity: 10,
        daysUntilExpiry: 162,
        status: "OK",
        allocationPolicy: "UNDECIDED_PENDING_BIZ11",
      },
    ];
    const listExpiringBatches = vi.fn(async () => items);
    const adjustStock = vi.fn();
    const recordBatch = vi.fn();
    const source = {
      ...makeSource(vi.fn(async () => REPORT)),
      listExpiringBatches,
      adjustStock,
      recordBatch,
    } as unknown as PosDataSource;

    render(<StockReportPanel dataSource={source} onSessionExpired={vi.fn()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Muat peringatan expiry" }));

    expect(await screen.findByText("LOT-EXP")).toBeTruthy();
    expect(screen.getByText("Kedaluwarsa: 1")).toBeTruthy();
    expect(screen.getByText("Mendekati kedaluwarsa: 1")).toBeTruthy();
    expect(screen.getByText("Batch aman: 1")).toBeTruthy();
    expect(screen.getByText(/Kedaluwarsa \(11 hari lalu\)/)).toBeTruthy();
    expect(screen.getByText(/Mendekati kedaluwarsa \(7 hari lagi\)/)).toBeTruthy();
    expect(screen.getByText(/Batch aman \(162 hari lagi\)/)).toBeTruthy();
    expect(adjustStock).not.toHaveBeenCalled();
    expect(recordBatch).not.toHaveBeenCalled();

    // Render standalone ExpiryBadge tanpa expiry
    const { container } = render(<ExpiryBadge status="NO_EXPIRY" />);
    expect(container.textContent).toContain("Tanpa kedaluwarsa");
  });

  it("V2-TASK-083/150: empty state 0 batch dan validasi ambang hari tidak memanggil backend", async () => {
    const listExpiringBatches = vi.fn(async () => []);
    const source = {
      ...makeSource(vi.fn(async () => REPORT)),
      listExpiringBatches,
    } as unknown as PosDataSource;

    render(<StockReportPanel dataSource={source} onSessionExpired={vi.fn()} />);
    const user = userEvent.setup();
    await user.clear(screen.getByLabelText(/Ambang hari/));
    await user.type(screen.getByLabelText(/Ambang hari/), "xyz");
    await user.click(screen.getByRole("button", { name: "Muat peringatan expiry" }));
    expect((await screen.findByRole("alert")).textContent).toContain("bilangan bulat non-negatif");
    expect(listExpiringBatches).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/Ambang hari/));
    await user.type(screen.getByLabelText(/Ambang hari/), "14");
    await user.click(screen.getByRole("button", { name: "Muat peringatan expiry" }));
    expect((await screen.findByRole("status")).textContent).toContain("cocok dengan filter pencarian terpilih");
    expect(screen.getByText(/Hasil untuk filter terkirim:/)).toBeTruthy();
  });

  it("V2-TASK-063: form batch mencatat batch/non-batch dengan kebijakan UNDECIDED_PENDING_BIZ11", async () => {
    const recordBatch = vi.fn(async (input) => ({
      id: 99,
      ...input,
      lotCode: input.lotCode ?? null,
      expiryDate: input.expiryDate ?? null,
      receiptId: null,
      allocationPolicy: "UNDECIDED_PENDING_BIZ11" as const,
      note: input.note ?? null,
      actorId: 1,
      createdAtMs: 1,
      duplicate: false,
    }));
    const listBatches = vi.fn(async () => []);
    const source = {
      ...makeSource(vi.fn(async () => REPORT)),
      recordBatch,
      listBatches,
    } as unknown as PosDataSource;

    render(
      <StockAdjustmentPage
        dataSource={source}
        currentUser={adminUser}
        onSessionExpired={vi.fn()}
      />,
    );
    const user = userEvent.setup();
    const select = await screen.findByLabelText("Produk");
    await waitFor(() => expect((select as HTMLSelectElement).options.length).toBeGreaterThan(1));
    await user.selectOptions(select, "1");
    await user.type(screen.getByLabelText("Kode Lot / Batch"), "LOT-2026-Z");
    await user.type(screen.getByLabelText(/Tanggal Expiry/), "2026-12-30");
    await user.type(screen.getByLabelText("Jumlah Batch"), "5");
    await user.click(screen.getByRole("button", { name: "Simpan Batch" }));

    expect((await screen.findByRole("status")).textContent).toContain("UNDECIDED_PENDING_BIZ11");
    expect(recordBatch).toHaveBeenCalledWith(
      expect.objectContaining({ hasBatch: true, lotCode: "LOT-2026-Z", expiryDate: "2026-12-30", quantity: 5 }),
    );
  });

  it("NEG-01: selisih stale (409) pada sesi opname menahan apply ulang sampai dikonfirmasi ulang eksplisit", async () => {
    const baseSession: OpnameSessionDto = {
      id: 7,
      sessionKey: "opn-ui-1",
      sessionNo: "OPN-UI-1",
      status: "APPROVED",
      note: "Uji stale",
      createdBy: 1,
      createdAtMs: 1,
      submittedBy: 1,
      submittedAtMs: 2,
      approvedBy: 1,
      approvedAtMs: 3,
      appliedBy: null,
      appliedAtMs: null,
      cancelledBy: null,
      cancelledAtMs: null,
      cancelReason: null,
      duplicate: false,
      items: [
        {
          productId: 1,
          sku: "SKU-1",
          name: "Produk Satu",
          snapshotOnHand: 7,
          snapshotWatermarkId: 10,
          countedOnHand: 5,
          varianceDelta: -2,
          reason: "Selisih uji",
          countedBy: 1,
          countedAtMs: 2,
          movementId: null,
        },
      ],
    };
    const getStockReport = vi.fn(async () => REPORT);
    const openOpnameSession = vi.fn(async () => baseSession);
    const getOpnameSession = vi.fn(async () => baseSession);
    const applyOpnameSession = vi.fn(async () => {
      throw new ApiError(409, "CONFLICT", "Watermark ledger berubah.");
    });
    const source = {
      ...makeSource(getStockReport),
      openOpnameSession,
      getOpnameSession,
      applyOpnameSession,
    } as unknown as PosDataSource;

    render(
      <StockAdjustmentPage
        dataSource={source}
        currentUser={adminUser}
        onSessionExpired={vi.fn()}
      />,
    );
    const user = userEvent.setup();
    const select = await screen.findByLabelText("Produk");
    await waitFor(() => expect((select as HTMLSelectElement).options.length).toBeGreaterThan(1));
    await user.selectOptions(select, "1");
    await user.click(screen.getByRole("button", { name: "Buka Sesi Opname" }));

    // Produk halaman, Reset, dan Buka Sesi Opname dikunci saat sesi opname aktif (temuan #7 ronde 1, #3/#5 ronde 2)
    await waitFor(() => expect((screen.getByLabelText("Produk") as HTMLSelectElement).disabled).toBe(true));
    expect((screen.getByRole("button", { name: "Reset" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Buka Sesi Opname" }) as HTMLButtonElement).disabled).toBe(true);

    const applyBtn = await screen.findByRole("button", { name: "Terapkan ke Ledger" });
    await user.click(applyBtn);
    await user.click(await screen.findByRole("button", { name: "Ya, terapkan ke ledger" }));

    expect((await screen.findByRole("alert")).textContent).toContain("Peringatan selisih stale");
    expect((screen.getByRole("button", { name: "Terapkan ke Ledger" }) as HTMLButtonElement).disabled).toBe(true);
    const reconfirmCheckbox = screen.getByLabelText(/Saya sudah memuat ulang/) as HTMLInputElement;
    // Checkbox nonaktif sampai operator memuat ulang & meninjau sesi (temuan #3 & #8)
    expect(reconfirmCheckbox.disabled).toBe(true);
    expect(getStockReport).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole("button", { name: "Muat Ulang & Tinjau Sesi" }));
    await waitFor(() => expect(getOpnameSession).toHaveBeenCalledWith(7));
    await waitFor(() => expect(reconfirmCheckbox.disabled).toBe(false));
    await user.click(reconfirmCheckbox);
    expect((screen.getByRole("button", { name: "Terapkan ke Ledger" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("CodeRabbit #6: kegagalan refreshBatches tidak menimpa konfirmasi batch tersimpan", async () => {
    const recordBatch = vi.fn(async (input) => ({
      id: 42,
      ...input,
      lotCode: input.lotCode ?? null,
      expiryDate: input.expiryDate ?? null,
      receiptId: null,
      allocationPolicy: "UNDECIDED_PENDING_BIZ11" as const,
      note: input.note ?? null,
      actorId: 1,
      createdAtMs: 1,
      duplicate: false,
    }));
    const listBatches = vi.fn(async () => {
      throw new ApiError(500, "INTERNAL_ERROR", "Gagal muat daftar");
    });
    const source = {
      ...makeSource(vi.fn(async () => REPORT)),
      recordBatch,
      listBatches,
    } as unknown as PosDataSource;

    render(
      <StockAdjustmentPage
        dataSource={source}
        currentUser={adminUser}
        onSessionExpired={vi.fn()}
      />,
    );
    const user = userEvent.setup();
    const select = await screen.findByLabelText("Produk");
    await waitFor(() => expect((select as HTMLSelectElement).options.length).toBeGreaterThan(1));
    await user.selectOptions(select, "1");
    await user.type(screen.getByLabelText("Kode Lot / Batch"), "LOT-REFRESH-FAIL");
    await user.type(screen.getByLabelText("Jumlah Batch"), "3");
    await user.click(screen.getByRole("button", { name: "Simpan Batch" }));

    const status = await screen.findByRole("status");
    expect(status.textContent).toContain("Batch tersimpan (#42");
    expect(status.textContent).toContain("gagal memuat ulang daftar batch");
  });
});
