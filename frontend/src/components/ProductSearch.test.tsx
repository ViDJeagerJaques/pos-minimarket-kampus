import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import type { ProductSummary, SaleIdentityLookupDto } from "../api/types";
import { ProductSearch } from "./ProductSearch";

const PRODUCTS: ProductSummary[] = [
  {
    id: 1,
    sku: "SKU-001",
    name: "Air Mineral 600ml",
    priceRp: 4000,
    stock: 10,
    active: true,
  },
  {
    id: 2,
    sku: "SKU-002",
    name: "Air Kelapa 330ml",
    priceRp: 7000,
    stock: 5,
    active: true,
  },
];

describe("BUG-258, 261, 262, 264 ProductSearch dropdown melayang dan navigasi keyboard", () => {
  it("menampilkan combobox/listbox dengan aria-activedescendant, scrollIntoView, dan menutup setelah memilih atau Escape", async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
    const onAdd = vi.fn();
    const search = vi.fn(async () => PRODUCTS);
    const user = userEvent.setup();
    render(
      <ProductSearch
        search={search}
        onAdd={onAdd}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Cari barang" });
    expect(input.getAttribute("aria-activedescendant")).toBeNull();
    await user.type(input, "Air{Enter}");

    const listbox = await screen.findByRole("listbox", { name: "Hasil pencarian" });
    const options = listbox.querySelectorAll('[role="option"]');
    expect(options.length).toBe(2);
    expect(options[0]?.id).toBeTruthy();
    expect(options[1]?.id).toBeTruthy();
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });

    scrollIntoView.mockClear();
    await user.keyboard("{ArrowDown}");
    expect(options[1]?.getAttribute("aria-selected")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[1]?.id);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });

    await user.keyboard("{ArrowUp}");
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id);

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith(PRODUCTS[1]);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input.getAttribute("aria-activedescendant")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Cari" }));
    await screen.findByRole("listbox", { name: "Hasil pencarian" });
    await user.click(input);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input.getAttribute("aria-activedescendant")).toBeNull();
  });

  it("BUG-261: mengubah query saat pencarian masih berjalan membatalkan respons lama dan mereset state ke idle", async () => {
    let resolveSearch!: (items: ProductSummary[]) => void;
    const search = vi.fn(
      () =>
        new Promise<ProductSummary[]>((resolve) => {
          resolveSearch = resolve;
        }),
    );
    const user = userEvent.setup();
    render(<ProductSearch search={search} onAdd={vi.fn()} />);

    const input = screen.getByRole("combobox", { name: "Cari barang" });
    await user.type(input, "Air{Enter}");
    expect(screen.getByText("Mencari barang…")).toBeTruthy();

    await user.type(input, "x");
    expect(screen.queryByText("Mencari barang…")).toBeNull();

    await act(async () => {
      resolveSearch(PRODUCTS);
    });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.queryByText("Mencari barang…")).toBeNull();
  });
});

describe("V2-WP-018 kandidat: lookup identitas jual dari barcode (read-only)", () => {
  const IDENTITY: SaleIdentityLookupDto = {
    id: 21,
    productId: 1,
    kind: "UNIT",
    code: "UJI-UNIT",
    label: "Satuan Uji Sintetis",
    baseNum: 2,
    baseDen: 1,
    active: false,
    ratioStatus: "UNVERIFIED",
    version: 1,
    barcodes: ["000123456"],
    priceRp: 3500,
    priceEffectiveAtMs: 1_800_000_000_000,
  };

  it("menampilkan snapshot harga/rasio kandidat dari backend dan mempertahankan nol awal barcode tanpa mengganggu pilih produk lama", async () => {
    const search = vi.fn(async (): Promise<ProductSummary[]> => [PRODUCTS[0]!]);
    const lookupSaleIdentity = vi.fn(
      async (_barcode: string): Promise<SaleIdentityLookupDto | null> => IDENTITY,
    );
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(
      <ProductSearch
        search={search}
        onAdd={onAdd}
        lookupSaleIdentity={lookupSaleIdentity}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Cari barang" });
    await user.type(input, "000123456{Enter}");

    const note = await screen.findByRole("note", { name: "Identitas jual kandidat dari scan" });
    expect(lookupSaleIdentity).toHaveBeenCalledWith("000123456");
    expect(typeof lookupSaleIdentity.mock.calls[0]?.[0]).toBe("string");
    expect(note.textContent).toContain("Kandidat UNIT: Satuan Uji Sintetis");
    expect(note.textContent).toContain("Rasio 2/1");
    expect(note.textContent).toContain("UNVERIFIED");
    expect(note.textContent).toContain("nonaktif");
    expect(note.textContent).toContain("3.500");
    expect(note.textContent).toContain("belum aktif untuk transaksi toko");

    // Produk lama tanpa identitas tambahan tetap tampil dan dapat dipilih.
    const listbox = screen.getByRole("listbox", { name: "Hasil pencarian" });
    expect(listbox.textContent).toContain("Air Mineral 600ml");
    await user.click(screen.getByRole("button", { name: "Tambah Air Mineral 600ml" }));
    expect(onAdd).toHaveBeenCalledWith(PRODUCTS[0]);
  });

  it("menampilkan pesan error backend saat lookup identitas gagal tanpa menghilangkan hasil pencarian lama", async () => {
    const search = vi.fn(async (): Promise<ProductSummary[]> => [PRODUCTS[0]!]);
    const lookupSaleIdentity = vi.fn(
      async (_barcode: string): Promise<SaleIdentityLookupDto | null> => {
        throw new ApiError(409, "DUPLICATE_BARCODE", "Barcode 000123456 sudah dipakai.");
      },
    );
    const user = userEvent.setup();
    render(
      <ProductSearch
        search={search}
        onAdd={vi.fn()}
        lookupSaleIdentity={lookupSaleIdentity}
      />,
    );

    await user.type(screen.getByRole("combobox", { name: "Cari barang" }), "000123456{Enter}");
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Barcode 000123456 sudah dipakai.");
    expect(screen.getByRole("listbox", { name: "Hasil pencarian" }).textContent).toContain(
      "Air Mineral 600ml",
    );
  });

  it("mempertahankan snapshot lookup identitas saat pencarian produk gagal dan menolak respons query lama", async () => {
    let resolveFirstLookup!: (val: SaleIdentityLookupDto | null) => void;
    const search = vi
      .fn()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce([PRODUCTS[0]!]);
    const lookupSaleIdentity = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<SaleIdentityLookupDto | null>((resolve) => {
            resolveFirstLookup = resolve;
          }),
      )
      .mockResolvedValueOnce(null);

    const user = userEvent.setup();
    render(
      <ProductSearch
        search={search}
        onAdd={vi.fn()}
        lookupSaleIdentity={lookupSaleIdentity}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Cari barang" });
    await user.type(input, "aqua{Enter}");
    // Search gagal lebih dulu, identity lookup pertama belum selesai -> tidak menghapus identityLookup
    await screen.findByText("Pencarian gagal. Coba lagi.");

    resolveFirstLookup({
      ...IDENTITY,
      code: "PAK-AQUA",
      label: "Pak Aqua",
      priceRp: 4000,
    });
    const note = await screen.findByRole("note", { name: "Identitas jual kandidat dari scan" });
    expect(note.textContent).toContain("Pak Aqua");

    // Query baru "teh" menggantikan "aqua" dan tidak tertimpa
    await user.clear(input);
    await user.type(input, "teh{Enter}");
    await screen.findByRole("listbox", { name: "Hasil pencarian" });
    expect(screen.queryByRole("note", { name: "Identitas jual kandidat dari scan" })).toBeNull();
  });
});
