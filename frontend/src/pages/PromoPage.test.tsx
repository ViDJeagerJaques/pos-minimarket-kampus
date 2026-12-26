// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { createMockDataSource } from "../api/mockDataSource";
import type { DiscountRuleDto, PosDataSource, SessionUser } from "../api/types";
import { isPageAllowed } from "../app/navigation";
import { PromoPage } from "./PromoPage";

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

const SAMPLE_RULE: DiscountRuleDto = {
  id: 1,
  code: "HEMAT5K",
  name: "Potongan 5 Ribu",
  kind: "NOMINAL",
  value: 5000,
  maxDiscountRp: null,
  minSubtotalRp: 20000,
  stackable: false,
  allowedRoles: ["ADMIN", "CASHIER"],
  active: true,
  createdBy: 1,
  createdAtMs: 1700000000000,
  version: "v1",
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
    listDiscountRules: vi.fn().mockResolvedValue([SAMPLE_RULE]),
    configureDiscountRule: vi.fn().mockResolvedValue({
      ...SAMPLE_RULE,
      id: 2,
      code: "HEMAT10",
      name: "Diskon 10 Persen",
    }),
    updateDiscountRule: vi.fn().mockResolvedValue({
      ...SAMPLE_RULE,
      name: "Potongan 5 Ribu Baru",
      active: false,
    }),
    evaluateCheckoutDiscounts: vi.fn().mockResolvedValue({
      subtotalRp: 50000,
      totalDiscountRp: 5000,
      finalTotalRp: 45000,
      appliedCodes: ["HEMAT5K"],
    }),
    simulateMarkupVsMargin: vi.fn().mockResolvedValue({
      costRp: 10000,
      sellingPriceRp: 12500,
      diffRp: 2500,
      markupBps: 2500,
      marginBps: 2000,
      markupPct: 25,
      marginPct: 20,
    }),
    ...overrides,
  } as unknown as PosDataSource;
}

describe("PromoPage", () => {
  it("menu promo tampil untuk ADMIN dan CASHIER, ditolak untuk STOCK_CREW", () => {
    expect(isPageAllowed("ADMIN", "promo")).toBe(true);
    expect(isPageAllowed("CASHIER", "promo")).toBe(true);
    expect(isPageAllowed("STOCK_CREW", "promo")).toBe(false);
  });

  it("ADMIN dapat melihat daftar aturan, menyimpan aturan, dan menguji simulasi diskon", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource();
    render(<PromoPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Potongan 5 Ribu")).toBeTruthy();

    await user.type(screen.getByLabelText("Kode Aturan"), "HEMAT10");
    await user.type(screen.getByLabelText("Nama Aturan"), "Diskon 10 Persen");
    await user.click(screen.getByRole("button", { name: "Simpan Aturan Diskon" }));

    await waitFor(() => {
      expect(ds.configureDiscountRule).toHaveBeenCalledWith(
        expect.objectContaining({ code: "HEMAT10", name: "Diskon 10 Persen" }),
      );
    });

    await user.type(screen.getByLabelText("Kode Aturan (pisah koma)"), "HEMAT5K");
    await user.click(screen.getByRole("button", { name: "Hitung Simulasi Diskon" }));
    expect(await screen.findByTestId("discount-eval-result")).toBeTruthy();
    expect(screen.getByText(/Rp\s?45\.000/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Ubah" }));
    await user.clear(screen.getByLabelText("Nama Aturan"));
    await user.type(screen.getByLabelText("Nama Aturan"), "Potongan 5 Ribu Baru");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan Aturan" }));
    await waitFor(() => {
      expect(ds.updateDiscountRule).toHaveBeenCalledWith(1, {
        name: "Potongan 5 Ribu Baru",
        expectedVersion: "v1",
      });
    });

    await user.click(screen.getByRole("button", { name: "Nonaktifkan" }));
    await user.click(screen.getByRole("button", { name: "Ya, Nonaktifkan" }));
    await waitFor(() => {
      expect(ds.updateDiscountRule).toHaveBeenLastCalledWith(1, {
        active: false,
        expectedVersion: "v1",
      });
    });
  });

  it("menonaktifkan tombol Ubah/Nonaktifkan bila updateDiscountRule tidak tersedia, menjaga allowedRoles, dan tidak mereset draf baru saat simpan async berjalan", async () => {
    const user = userEvent.setup();
    const dsNoUpdate = makeDataSource({ updateDiscountRule: undefined });
    render(<PromoPage dataSource={dsNoUpdate} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);
    expect(await screen.findByText("Potongan 5 Ribu")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Ubah" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Nonaktifkan" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    cleanup();

    let resolveSave!: (value: DiscountRuleDto) => void;
    const deferredSave = new Promise<DiscountRuleDto>((resolve) => {
      resolveSave = resolve;
    });
    const customRule: DiscountRuleDto = {
      ...SAMPLE_RULE,
      id: 7,
      allowedRoles: ["CASHIER", "ADMIN"],
    };
    const ds = makeDataSource({
      listDiscountRules: vi.fn().mockResolvedValue([customRule]),
      configureDiscountRule: vi.fn().mockReturnValue(deferredSave),
    });
    render(<PromoPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);
    expect(await screen.findByText("Potongan 5 Ribu")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Ubah" }));
    await user.click(screen.getByLabelText("Izinkan dipakai Kasir"));
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan Aturan" }));
    await waitFor(() => {
      expect(ds.updateDiscountRule).toHaveBeenCalledWith(7, {
        allowedRoles: ["ADMIN"],
        expectedVersion: "v1",
      });
    });

    await user.type(screen.getByLabelText("Kode Aturan"), "BARU1");
    await user.type(screen.getByLabelText("Nama Aturan"), "Promo Pertama");
    await user.click(screen.getByRole("button", { name: "Simpan Aturan Diskon" }));

    await user.clear(screen.getByLabelText("Kode Aturan"));
    await user.type(screen.getByLabelText("Kode Aturan"), "DRAF2");

    resolveSave({ ...SAMPLE_RULE, id: 9, code: "BARU1", name: "Promo Pertama" });
    expect(await screen.findByText(/Promo Pertama/i)).toBeTruthy();
    expect((screen.getByLabelText("Kode Aturan") as HTMLInputElement).value).toBe("DRAF2");
  });

  it("mockDataSource.updateDiscountRule menolak persentase > 100% dan menjaga aturan lama tetap", async () => {
    const mockDs = createMockDataSource();
    const loginRes = await mockDs.login("admin.demo", "demo");
    expect(loginRes.ok).toBe(true);
    const created = await mockDs.configureDiscountRule!({
      code: "PERSEN10",
      name: "Diskon 10%",
      kind: "PERCENT_BPS",
      value: 1000,
      maxDiscountRp: null,
      minSubtotalRp: null,
      stackable: false,
      allowedRoles: ["ADMIN", "CASHIER"],
      active: true,
    });

    await expect(
      mockDs.updateDiscountRule!(created.id, {
        kind: "PERCENT_BPS",
        value: 10001,
        expectedVersion: created.version,
      }),
    ).rejects.toThrow(/maksimal 100%/i);

    const rules = await mockDs.listDiscountRules!();
    const stillSame = rules.find((r) => r.id === created.id);
    expect(stillSame?.value).toBe(1000);
    expect(stillSame?.version).toBe(created.version);

    const zeroRule = await mockDs.configureDiscountRule!({
      code: "nol-rp",
      name: "Diskon Nol",
      kind: "NOMINAL",
      value: 0,
      maxDiscountRp: null,
      minSubtotalRp: null,
      stackable: false,
      allowedRoles: ["ADMIN"],
      active: true,
    });
    expect(zeroRule.value).toBe(0);
    const renamedZero = await mockDs.updateDiscountRule!(zeroRule.id, {
      name: "Diskon Nol Diubah",
      expectedVersion: zeroRule.version,
    });
    expect(renamedZero.name).toBe("Diskon Nol Diubah");
    expect(renamedZero.value).toBe(0);
  });

  it("mempertahankan huruf asli kode promo dan menjaga pesan konflik 409 saat daftar disegarkan", async () => {
    const user = userEvent.setup();
    const ds = makeDataSource({
      updateDiscountRule: vi
        .fn()
        .mockRejectedValue(new ApiError(409, "CONFLICT", "Aturan diskon sudah diubah admin lain.")),
    });
    render(<PromoPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);
    expect(await screen.findByText("Potongan 5 Ribu")).toBeTruthy();

    await user.type(screen.getByLabelText("Kode Aturan"), "HematCampur");
    await user.type(screen.getByLabelText("Nama Aturan"), "Promo Campur");
    await user.clear(screen.getByLabelText("Nilai Diskon"));
    await user.type(screen.getByLabelText("Nilai Diskon"), "0");
    await user.click(screen.getByRole("button", { name: "Simpan Aturan Diskon" }));
    await waitFor(() => {
      expect(ds.configureDiscountRule).toHaveBeenCalledWith(
        expect.objectContaining({ code: "HematCampur", value: 0 }),
      );
    });

    await user.click(screen.getByRole("button", { name: "Ubah" }));
    await user.clear(screen.getByLabelText("Nama Aturan"));
    await user.type(screen.getByLabelText("Nama Aturan"), "Bentrok");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan Aturan" }));
    expect(await screen.findByText("Aturan diskon sudah diubah admin lain.")).toBeTruthy();
  });

  it("evaluasi kode promo mempertahankan huruf asli dan hasil simpan edit lama tidak menimpa sesi edit baru", async () => {
    const user = userEvent.setup();
    let resolveFirstUpdate!: (val: DiscountRuleDto) => void;
    const updateDiscountRule = vi
      .fn()
      .mockReturnValueOnce(new Promise((r) => { resolveFirstUpdate = r; }))
      .mockResolvedValue({ ...SAMPLE_RULE, id: 2, code: "RuleDua", name: "Rule Dua Baru", version: "v2-2" });
    const ruleTwo: DiscountRuleDto = {
      ...SAMPLE_RULE,
      id: 2,
      code: "RuleDua",
      name: "Rule Dua",
      version: "v2",
    };
    const ds = makeDataSource({
      listDiscountRules: vi.fn().mockResolvedValue([SAMPLE_RULE, ruleTwo]),
      updateDiscountRule,
    });
    render(<PromoPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);
    expect(await screen.findByText("Potongan 5 Ribu")).toBeTruthy();

    await user.type(screen.getByLabelText("Kode Aturan (pisah koma)"), "HematCampur");
    await user.click(screen.getByRole("button", { name: "Hitung Simulasi Diskon" }));
    await waitFor(() => {
      expect(ds.evaluateCheckoutDiscounts).toHaveBeenCalledWith({
        subtotalRp: 50000,
        ruleCodes: ["HematCampur"],
      });
    });

    const editButtons = screen.getAllByRole("button", { name: "Ubah" });
    await user.click(editButtons[0]!);
    await user.clear(screen.getByLabelText("Nama Aturan"));
    await user.type(screen.getByLabelText("Nama Aturan"), "Edit Satu");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan Aturan" }));

    await user.click(editButtons[1]!);
    await user.clear(screen.getByLabelText("Nama Aturan"));
    await user.type(screen.getByLabelText("Nama Aturan"), "Edit Dua");

    resolveFirstUpdate({ ...SAMPLE_RULE, id: 1, name: "Edit Satu", version: "v1-new" });
    expect(await screen.findByText(/Edit Satu/i)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Simpan Perubahan Aturan" }));
    await waitFor(() => {
      expect(updateDiscountRule).toHaveBeenLastCalledWith(2, {
        name: "Edit Dua",
        expectedVersion: "v2",
      });
    });
  });

  it("CASHIER hanya melihat uji simulasi diskon tanpa memanggil listDiscountRules", async () => {
    const ds = makeDataSource();
    render(<PromoPage dataSource={ds} currentUser={CASHIER_USER} onSessionExpired={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Hitung Simulasi Diskon" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Simpan Aturan Diskon" })).toBeNull();
    expect(ds.listDiscountRules).not.toHaveBeenCalled();
  });

  it("menampilkan pesan error API saat backend menolak daftar aturan", async () => {
    const ds = makeDataSource({
      listDiscountRules: vi
        .fn()
        .mockRejectedValue(new ApiError(403, "FORBIDDEN", "Aturan promo belum diaktifkan.")),
    });
    render(<PromoPage dataSource={ds} currentUser={ADMIN_USER} onSessionExpired={vi.fn()} />);

    expect(await screen.findByText("Aturan promo belum diaktifkan.")).toBeTruthy();
  });
});
