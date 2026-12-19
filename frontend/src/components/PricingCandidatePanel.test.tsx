import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { createMockDataSource } from "../api/mockDataSource";
import type { CatalogProduct, PosDataSource, SessionUser } from "../api/types";
import { PricingCandidatePanel } from "./PricingCandidatePanel";

const ADMIN_USER: SessionUser = {
  userId: 1,
  username: "admin.demo",
  displayName: "Admin DEMO",
  role: "ADMIN",
};

const SAMPLE_PRODUCTS: CatalogProduct[] = [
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
];

afterEach(() => {
  cleanup();
});

async function makeLoggedInMockDataSource() {
  const ds = createMockDataSource();
  const res = await ds.login(ADMIN_USER.username, "demo1234");
  expect(res.ok).toBe(true);
  return ds;
}

describe("PricingCandidatePanel (V2-WP-020)", () => {
  it("V2-TASK-044: membedakan markup dan margin serta menolak denominator non-positif", async () => {
    const ds = await makeLoggedInMockDataSource();
    render(
      <PricingCandidatePanel
        dataSource={ds}
        products={SAMPLE_PRODUCTS}
        isReadOnly={false}
        onSessionExpired={() => {}}
        onReloadProducts={() => {}}
      />,
    );

    await waitFor(() =>
      expect(
        (screen.getByRole("button", { name: "Muat ulang kandidat" }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );

    // Non-positif ditolak tanpa mutasi
    fireEvent.change(screen.getAllByLabelText("Basis Biaya / HPP (Rp)")[0]!, { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("Harga Jual Simulasi (Rp)"), { target: { value: "10000" } });
    fireEvent.submit(screen.getByRole("button", { name: "Simulasikan Markup vs Margin" }).closest("form")!);
    expect(screen.getByText(/wajib bilangan bulat positif/i)).toBeTruthy();

    // Valid: cost 8000, selling 10000 => markup 25%, margin 20%
    fireEvent.change(screen.getAllByLabelText("Basis Biaya / HPP (Rp)")[0]!, { target: { value: "8000" } });
    fireEvent.change(screen.getByLabelText("Harga Jual Simulasi (Rp)"), { target: { value: "10000" } });
    fireEvent.submit(screen.getByRole("button", { name: "Simulasikan Markup vs Margin" }).closest("form")!);

    const sim = await screen.findByTestId("sim-result");
    expect(sim.textContent).toContain("25%");
    expect(sim.textContent).toContain("20%");
    expect(sim.textContent).toContain("Preview saja");
  });

  it("V2-TASK-046: mewajibkan tarif pajak eksplisit tanpa default 11% dan menyimpan perlakuan pajak", async () => {
    const ds = await makeLoggedInMockDataSource();
    render(
      <PricingCandidatePanel
        dataSource={ds}
        products={SAMPLE_PRODUCTS}
        isReadOnly={false}
        onSessionExpired={() => {}}
        onReloadProducts={() => {}}
      />,
    );

    await waitFor(() =>
      expect(
        (screen.getByRole("button", { name: "Muat ulang kandidat" }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );

    const rateInput = screen.getByLabelText("Tarif (bps, eksplisit)") as HTMLInputElement;
    expect(rateInput.value).toBe("");

    fireEvent.change(screen.getByLabelText("Kode Pajak"), { target: { value: "TAX-CAND" } });
    fireEvent.change(screen.getByLabelText("Nama Perlakuan"), { target: { value: "Pajak Uji 5%" } });
    fireEvent.change(screen.getByLabelText("Mode Pajak"), { target: { value: "EXCLUDED" } });
    fireEvent.change(screen.getByLabelText("Tanggal Efektif"), { target: { value: "2026-12-20" } });

    // Kosong -> ditolak eksplisit
    fireEvent.submit(screen.getByRole("button", { name: "Simpan Perlakuan Pajak" }).closest("form")!);
    expect(screen.getByText(/tidak menggunakan tarif default 11%/i)).toBeTruthy();

    // Isi eksplisit 500 bps (5%)
    fireEvent.change(rateInput, { target: { value: "500" } });
    fireEvent.submit(screen.getByRole("button", { name: "Simpan Perlakuan Pajak" }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("TAX-CAND")).toBeTruthy();
    });
  });

  it("V2-TASK-048/050 & NEG-02: usulan harga tidak mengubah harga sebelum approval, tolak tanpa alasan, dan pertahankan draft saat konflik 409", async () => {
    const ds = await makeLoggedInMockDataSource();
    const demoProducts = await ds.listCatalogProducts();
    const reloadSpy = vi.fn();
    render(
      <PricingCandidatePanel
        dataSource={ds}
        products={demoProducts}
        isReadOnly={false}
        onSessionExpired={() => {}}
        onReloadProducts={reloadSpy}
      />,
    );

    await waitFor(() =>
      expect(
        (screen.getByRole("button", { name: "Muat ulang kandidat" }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );

    const costInputs = screen.getAllByLabelText("Basis Biaya / HPP (Rp)");
    fireEvent.change(costInputs[1]!, { target: { value: "3000" } });
    fireEvent.change(screen.getByLabelText("Rate (bps)"), { target: { value: "2500" } });
    fireEvent.change(screen.getByLabelText("Alasan Usulan"), { target: { value: "Naik modal" } });
    fireEvent.submit(screen.getByRole("button", { name: "Ajukan Usulan Harga" }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByText(/PENDING/)).toBeTruthy();
    });
    expect(reloadSpy).not.toHaveBeenCalled();

    // NEG-02: klik Setujui Harga tanpa alasan review -> ditolak tanpa mutasi
    fireEvent.click(screen.getByRole("button", { name: "Setujui Harga" }));
    expect(screen.getByText(/Alasan persetujuan wajib diisi/i)).toBeTruthy();
    expect(reloadSpy).not.toHaveBeenCalled();

    // Isi alasan review dan setujui
    fireEvent.change(screen.getByLabelText("Alasan review usulan 1"), {
      target: { value: "Disetujui manager" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Setujui Harga" }));

    await waitFor(() => {
      expect(screen.getByText(/APPROVED/)).toBeTruthy();
    });
    expect(reloadSpy).toHaveBeenCalledTimes(1);

    // Konflik 409: pertahankan draft usulan
    const conflictDs: PosDataSource = {
      ...ds,
      createPriceProposal: vi.fn().mockRejectedValue(
        new ApiError(409, "CONFLICT", "Harga saat ini (3500) sudah berubah; muat ulang dan pertahankan draft."),
      ),
    };
    cleanup();
    render(
      <PricingCandidatePanel
        dataSource={conflictDs}
        products={SAMPLE_PRODUCTS}
        isReadOnly={false}
        onSessionExpired={() => {}}
        onReloadProducts={() => {}}
      />,
    );
    const costInputs2 = screen.getAllByLabelText("Basis Biaya / HPP (Rp)");
    fireEvent.change(costInputs2[1]!, { target: { value: "3200" } });
    fireEvent.change(screen.getByLabelText("Rate (bps)"), { target: { value: "1500" } });
    fireEvent.change(screen.getByLabelText("Alasan Usulan"), { target: { value: "Draft tetap ada" } });
    fireEvent.submit(screen.getByRole("button", { name: "Ajukan Usulan Harga" }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Muat ulang produk/i })).toBeTruthy();
    });
    expect((screen.getByLabelText("Alasan Usulan") as HTMLInputElement).value).toBe("Draft tetap ada");
  });

  it("V2-TASK-052 & NEG-01: simpan aturan diskon, evaluasi server konsisten, dan tolak total negatif", async () => {
    const ds = await makeLoggedInMockDataSource();
    render(
      <PricingCandidatePanel
        dataSource={ds}
        products={SAMPLE_PRODUCTS}
        isReadOnly={false}
        onSessionExpired={() => {}}
        onReloadProducts={() => {}}
      />,
    );

    await waitFor(() =>
      expect(
        (screen.getByRole("button", { name: "Muat ulang kandidat" }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );

    fireEvent.change(screen.getByLabelText("Kode Diskon"), { target: { value: "POT5000" } });
    fireEvent.change(screen.getByLabelText("Nama Aturan"), { target: { value: "Potongan 5rb" } });
    fireEvent.change(screen.getByLabelText("Nilai"), { target: { value: "5000" } });
    fireEvent.submit(screen.getByRole("button", { name: "Simpan Aturan Diskon" }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("POT5000")).toBeTruthy();
    });

    // Uji evaluasi valid
    fireEvent.change(screen.getByLabelText("Subtotal Uji (Rp)"), { target: { value: "20000" } });
    fireEvent.change(screen.getByLabelText("Kode Diskon (pisahkan koma)"), { target: { value: "POT5000" } });
    fireEvent.submit(screen.getByRole("button", { name: "Uji Evaluasi Diskon" }).closest("form")!);

    const evalRes = await screen.findByTestId("eval-discount-result");
    expect(evalRes.textContent).toContain("POT5000");

    // NEG-01: subtotal 3000 dengan diskon 5000 -> total negatif ditolak server
    fireEvent.change(screen.getByLabelText("Subtotal Uji (Rp)"), { target: { value: "3000" } });
    fireEvent.submit(screen.getByRole("button", { name: "Uji Evaluasi Diskon" }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByText(/tidak boleh negatif/i)).toBeTruthy();
    });
  });

  it("Kru Stok (isReadOnly): hanya dapat melihat, tanpa list admin, simulasi, mutasi, atau evaluasi diskon", async () => {
    const ds = await makeLoggedInMockDataSource();
    const listTaxSpy = vi.fn().mockResolvedValue([]);
    const listPropSpy = vi.fn().mockResolvedValue([]);
    const listDiscSpy = vi.fn().mockResolvedValue([]);
    render(
      <PricingCandidatePanel
        dataSource={{
          ...ds,
          listTaxTreatments: listTaxSpy,
          listPriceProposals: listPropSpy,
          listDiscountRules: listDiscSpy,
        }}
        products={SAMPLE_PRODUCTS}
        isReadOnly={true}
        currentRole="STOCK_CREW"
        onSessionExpired={() => {}}
        onReloadProducts={() => {}}
      />,
    );

    expect(screen.getByText(/Mode Lihat Saja \(Kru Stok\)/i)).toBeTruthy();
    expect(listTaxSpy).not.toHaveBeenCalled();
    expect(listPropSpy).not.toHaveBeenCalled();
    expect(listDiscSpy).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Simulasikan Markup vs Margin" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Simpan Perlakuan Pajak" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Ajukan Usulan Harga" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Simpan Aturan Diskon" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Uji Evaluasi Diskon" })).toBeNull();
  });

  it("CASHIER: tidak memanggil list admin, tetapi tetap dapat menjalankan evaluasi diskon", async () => {
    const ds = await makeLoggedInMockDataSource();
    const listTaxSpy = vi.fn().mockResolvedValue([]);
    render(
      <PricingCandidatePanel
        dataSource={{ ...ds, listTaxTreatments: listTaxSpy }}
        products={SAMPLE_PRODUCTS}
        isReadOnly={true}
        currentRole="CASHIER"
        onSessionExpired={() => {}}
        onReloadProducts={() => {}}
      />,
    );

    expect(listTaxSpy).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Simulasikan Markup vs Margin" })).toBeNull();
    expect(screen.getByRole("button", { name: "Uji Evaluasi Diskon" })).toBeTruthy();
  });

  it("mockDataSource: override harga proposal disetujui konsisten di semua query katalog/kasir", async () => {
    const ds = await makeLoggedInMockDataSource();
    const [first] = await ds.listCatalogProducts();
    expect(first).toBeTruthy();
    const prop = await ds.createPriceProposal!({
      productId: first!.id,
      expectedCurrentPriceRp: first!.priceRp,
      costBasisRp: first!.priceRp,
      taxTreatmentId: null,
      mode: "MARKUP",
      rateBps: 5000,
      roundingPolicy: "ROUND",
      roundingStepRp: 100,
      reason: "Uji konsistensi override",
    });
    const approved = await ds.approvePriceProposal!(prop.id, "Disetujui");

    const catalogAfter = (await ds.listCatalogProducts()).find((p) => p.id === first!.id);
    const listAfter = (await ds.listProducts()).find((p) => p.id === first!.id);
    const searchAfter = (await ds.searchActiveProducts(first!.sku)).find((p) => p.id === first!.id);
    const barcodeAfter = first!.barcodes[0]
      ? await ds.findActiveProductByBarcode(first!.barcodes[0])
      : null;

    expect(catalogAfter?.priceRp).toBe(approved.proposedPriceRp);
    expect(listAfter?.priceRp).toBe(approved.proposedPriceRp);
    expect(searchAfter?.priceRp).toBe(approved.proposedPriceRp);
    if (barcodeAfter) {
      expect(barcodeAfter.priceRp).toBe(approved.proposedPriceRp);
    }
  });

  it("GET awal terlambat dan 401 basi tidak menimpa mutasi yang sudah commit, memanggil load pengganti otoritatif, dan membersihkan loading", async () => {
    const ds = await makeLoggedInMockDataSource();
    let rejectInitialGet!: (err: unknown) => void;
    const initialGetPromise = new Promise<never>((_resolve, reject) => {
      rejectInitialGet = reject;
    });
    const sessionExpiredSpy = vi.fn();
    let listCallCount = 0;

    render(
      <PricingCandidatePanel
        dataSource={{
          ...ds,
          listTaxTreatments: () => {
            listCallCount += 1;
            if (listCallCount === 1) return initialGetPromise;
            return ds.listTaxTreatments!();
          },
          listDiscountRules: async () => [
            {
              id: 99,
              code: "EXISTING99",
              name: "Diskon Existing",
              kind: "NOMINAL",
              value: 1000,
              maxDiscountRp: null,
              minSubtotalRp: null,
              stackable: false,
              allowedRoles: ["ADMIN"],
              active: true,
              createdBy: 1,
              createdAtMs: Date.now(),
            },
          ],
        }}
        products={SAMPLE_PRODUCTS}
        isReadOnly={false}
        currentRole="ADMIN"
        onSessionExpired={sessionExpiredSpy}
        onReloadProducts={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText("Kode Pajak"), { target: { value: "TAX-NEW" } });
    fireEvent.change(screen.getByLabelText("Nama Perlakuan"), { target: { value: "Pajak Baru" } });
    fireEvent.change(screen.getByLabelText("Tarif (bps, eksplisit)"), { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("Tanggal Efektif"), { target: { value: "2026-12-20" } });
    fireEvent.submit(screen.getByRole("button", { name: "Simpan Perlakuan Pajak" }).closest("form")!);

    // Load pengganti otoritatif melengkapi koleksi lain (EXISTING99) dan mempertahankan TAX-NEW serta melepas loading
    await waitFor(() => {
      expect(screen.getAllByText("TAX-NEW")).toHaveLength(1);
      expect(screen.getByText("EXISTING99")).toBeTruthy();
      expect(
        (screen.getByRole("button", { name: "Muat ulang kandidat" }) as HTMLButtonElement).disabled,
      ).toBe(false);
    });

    // Reject GET awal dengan 401 setelah mutasi -> harus diabaikan
    rejectInitialGet(new ApiError(401, "SESSION_INVALID", "Sesi basi"));
    await Promise.resolve();
    expect(sessionExpiredSpy).not.toHaveBeenCalled();
    expect(screen.getByText("TAX-NEW")).toBeTruthy();
    expect(listCallCount).toBe(2);
  });
});
