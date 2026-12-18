import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { createMockDataSource } from "../api/mockDataSource";
import type {
  AddIdentityPriceInput,
  CatalogProduct,
  CategorySummary,
  CreateProductInput,
  CreateSaleIdentityInput,
  PackageCompositionApprovalDto,
  PackageCompositionDto,
  PosDataSource,
  SaleIdentityDto,
  SessionUser,
  SupplierSummary,
} from "../api/types";
import { ProductsPage } from "./ProductsPage";

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const ADMIN: SessionUser = {
  userId: 1,
  username: "admin.demo",
  displayName: "Admin DEMO",
  role: "ADMIN",
};

const PRODUCT: CatalogProduct = {
  id: 7,
  categoryId: 1,
  categoryName: "Minuman",
  sku: "SKU-001",
  name: "Produk Uji",
  priceRp: 5000,
  active: true,
  barcodes: ["000123"],
  supplierIds: [1],
  stockOnHand: 0,
};

function buildSource(overrides: Partial<PosDataSource> = {}): PosDataSource {
  const base = createMockDataSource({ latencyMs: 0 });
  return {
    ...base,
    catalogMode: "LOCAL_API",
    listCategories: vi.fn(async () => [{ id: 1, name: "Minuman" }]),
    listSuppliers: vi.fn(async () => [{ id: 1, name: "Supplier DEMO" }]),
    listCatalogProducts: vi.fn(async () => []),
    ...overrides,
  };
}

function renderPage(source: PosDataSource, onSessionExpired = vi.fn()) {
  const user = userEvent.setup();
  render(
    <ProductsPage
      dataSource={source}
      currentUser={ADMIN}
      onSessionExpired={onSessionExpired}
    />,
  );
  return { user, onSessionExpired };
}

async function fillCreateForm(user: ReturnType<typeof userEvent.setup>, barcode = "000123") {
  await screen.findByRole("option", { name: "Minuman" });
  await user.type(screen.getByLabelText("SKU"), "SKU-001");
  await user.type(screen.getByLabelText("Nama produk"), "Produk Uji");
  await user.type(screen.getByLabelText("Harga (Rp)"), "5000");
  expect((screen.getByLabelText("Harga (Rp)") as HTMLInputElement).value).toBe("5.000");
  await user.selectOptions(screen.getByLabelText("Kategori"), "1");
  await user.type(screen.getByLabelText("Barcode (satu per baris)"), barcode);
}

describe("TASK-012 katalog ADMIN", () => {
  it("mengirim barcode sebagai string sehingga nol awal tidak hilang", async () => {
    const createProduct = vi.fn(async (_input: CreateProductInput): Promise<CatalogProduct> => PRODUCT);
    const source = buildSource({ createProduct });
    const { user } = renderPage(source);

    await fillCreateForm(user, "000123");
    await user.click(screen.getByRole("button", { name: "Simpan produk" }));
    expect(screen.getByRole("dialog", { name: "Simpan produk baru?" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Ya, simpan produk" }));

    await waitFor(() => expect(createProduct).toHaveBeenCalledTimes(1));
    const payload = createProduct.mock.calls[0]?.[0];
    expect(payload?.barcodes).toEqual(["000123"]);
    expect(typeof payload?.barcodes[0]).toBe("string");
    expect(screen.getByRole("status").textContent).toContain("tersimpan");
  });

  it("menampilkan pesan server saat barcode duplikat", async () => {
    const createProduct = vi.fn(async () => {
      throw new ApiError(409, "DUPLICATE_BARCODE", "Barcode sudah dipakai produk lain.");
    });
    const { user } = renderPage(buildSource({ createProduct }));

    await fillCreateForm(user);
    await user.click(screen.getByRole("button", { name: "Simpan produk" }));
    await user.click(screen.getByRole("button", { name: "Ya, simpan produk" }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain("Barcode sudah dipakai produk lain.");
    });
  });

  it("menampilkan pesan server saat SKU invalid (422)", async () => {
    const createProduct = vi.fn(async () => {
      throw new ApiError(422, "VALIDATION_ERROR", "SKU tidak boleh mengandung spasi.");
    });
    const { user } = renderPage(buildSource({ createProduct }));

    await fillCreateForm(user);
    await user.click(screen.getByRole("button", { name: "Simpan produk" }));
    await user.click(screen.getByRole("button", { name: "Ya, simpan produk" }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain("SKU tidak boleh mengandung spasi.");
    });
  });

  it("meminta konfirmasi sebelum menonaktifkan produk", async () => {
    const updateProduct = vi.fn(async () => ({ ...PRODUCT, active: false }));
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [PRODUCT]),
      updateProduct,
    });
    const { user } = renderPage(source);

    await screen.findByRole("table", { name: "Daftar barang" });
    await user.click(screen.getByRole("button", { name: "Nonaktifkan SKU-001" }));
    expect(screen.getByRole("dialog", { name: "Nonaktifkan produk?" })).toBeTruthy();
    expect(updateProduct).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Batal" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(updateProduct).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Nonaktifkan SKU-001" }));
    await user.click(screen.getByRole("button", { name: "Ya, nonaktifkan" }));

    await waitFor(() => expect(updateProduct).toHaveBeenCalledWith(7, { active: false }));
  });

  it("403 ditampilkan sebagai penolakan backend tanpa mengakhiri sesi", async () => {
    const createCategory = vi.fn(async () => {
      throw new ApiError(403, "FORBIDDEN", "Akses ditolak oleh backend (403). Tindakan ini hanya untuk ADMIN.");
    });
    const source = buildSource({ createCategory });
    const { user, onSessionExpired } = renderPage(source);

    await user.type(screen.getByLabelText("Nama kategori baru"), "Kategori Dilarang");
    await user.click(screen.getByRole("button", { name: "Tambah kategori" }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain("Akses ditolak oleh backend (403)");
    });
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it("401 dari backend memanggil onSessionExpired, bukan menampilkan katalog kosong", async () => {
    const source = buildSource({
      listCategories: vi.fn(async () => {
        throw new ApiError(401, "SESSION_INVALID", "Sesi berakhir. Silakan masuk lagi.");
      }),
    });
    const { onSessionExpired } = renderPage(source);

    await waitFor(() => expect(onSessionExpired).toHaveBeenCalledTimes(1));
  });

  it("BUG-006: respons pencarian lama yang selesai setelah mutasi produk tidak menimpa data produk terbaru", async () => {
    const staleSearch = createDeferred<CatalogProduct[]>();
    const updatedProduct: CatalogProduct = {
      ...PRODUCT,
      name: "Produk Baru",
      priceRp: 6500,
    };
    let catalogCall = 0;
    const listCatalogProducts = vi.fn(() => {
      catalogCall += 1;
      if (catalogCall === 1) {
        return Promise.resolve([PRODUCT]);
      }
      if (catalogCall === 2) {
        return staleSearch.promise;
      }
      return Promise.resolve([updatedProduct]);
    });
    const updateProduct = vi.fn(async () => updatedProduct);

    const { user } = renderPage(buildSource({ listCatalogProducts, updateProduct }));

    await screen.findByText("Produk Uji");

    // Picu pencarian yang responsnya tertunda (call #2)
    await user.type(screen.getByLabelText("Cari produk"), "SKU-001");
    await user.click(screen.getByRole("button", { name: "Cari" }));
    await waitFor(() => expect(listCatalogProducts).toHaveBeenCalledTimes(2));

    // Mutasi produk selesai lebih dulu sebelum pencarian #2 selesai
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const editForm = screen.getByRole("form", { name: "Ubah produk" });
    const nameInput = within(editForm).getByLabelText("Nama produk");
    await user.clear(nameInput);
    await user.type(nameInput, "Produk Baru");
    await user.click(within(editForm).getByRole("button", { name: "Simpan perubahan" }));

    await waitFor(() => expect(updateProduct).toHaveBeenCalledTimes(1));
    await screen.findByText("Produk Baru");

    // Respons pencarian lama (#2) tiba terlambat dengan nama lama -> tidak boleh menimpa
    await act(async () => {
      staleSearch.resolve([PRODUCT]);
      await Promise.resolve();
    });

    expect(screen.getByText("Produk Baru")).toBeTruthy();
    expect(screen.queryByText("Produk Uji")).toBeNull();
  });

  it("BUG-006: respons baca lama yang selesai setelah mutasi kategori tidak menimpa kategori baru", async () => {
    const staleCategories = createDeferred<CategorySummary[]>();
    const initialCategory: CategorySummary = { id: 1, name: "Minuman" };
    const createdCategory: CategorySummary = { id: 2, name: "Makanan Ringan" };

    let catCall = 0;
    let categoryCreated = false;
    const listCategories = vi.fn(() => {
      catCall += 1;
      if (catCall === 1) return Promise.resolve([initialCategory]);
      if (catCall === 2) return staleCategories.promise;
      return Promise.resolve(
        categoryCreated ? [initialCategory, createdCategory] : [initialCategory],
      );
    });

    const { user } = renderPage(
      buildSource({
        listCategories,
        createCategory: vi.fn(async () => {
          categoryCreated = true;
          return createdCategory;
        }),
      }),
    );

    await screen.findByRole("option", { name: "Minuman" });

    // Picu baca ulang lewat pencarian (call #2 tertunda)
    await user.type(screen.getByLabelText("Cari produk"), "uji");
    await user.click(screen.getByRole("button", { name: "Cari" }));
    await waitFor(() => expect(listCategories).toHaveBeenCalledTimes(2));

    // Mutasi kategori selesai lebih dulu dan memicu refresh (#3)
    await user.type(screen.getByLabelText("Nama kategori baru"), "Makanan Ringan");
    await user.click(screen.getByRole("button", { name: "Tambah kategori" }));
    await waitFor(() => expect(listCategories).toHaveBeenCalledTimes(3));
    await screen.findByRole("option", { name: "Makanan Ringan" });

    // Respons lama (#2) tiba terlambat -> kategori baru harus tetap ada
    await act(async () => {
      staleCategories.resolve([initialCategory]);
      await Promise.resolve();
    });

    expect(screen.getByRole("option", { name: "Makanan Ringan" })).toBeTruthy();
  });

  it("BUG-006: respons baca lama yang selesai setelah mutasi supplier memicu refresh dan tidak menimpa supplier baru", async () => {
    const staleSuppliers = createDeferred<SupplierSummary[]>();
    const initialSupplier: SupplierSummary = { id: 1, name: "Supplier DEMO" };
    const createdSupplier: SupplierSummary = { id: 2, name: "PT Sumber Segar" };

    let supCall = 0;
    let supplierCreated = false;
    const listSuppliers = vi.fn(() => {
      supCall += 1;
      if (supCall === 1) return Promise.resolve([initialSupplier]);
      if (supCall === 2) return staleSuppliers.promise;
      return Promise.resolve(
        supplierCreated ? [initialSupplier, createdSupplier] : [initialSupplier],
      );
    });

    const { user } = renderPage(
      buildSource({
        listSuppliers,
        createSupplier: vi.fn(async () => {
          supplierCreated = true;
          return createdSupplier;
        }),
      }),
    );

    await screen.findByLabelText("Supplier DEMO");

    // Picu baca ulang supplier lewat pencarian (call #2 tertunda)
    await user.type(screen.getByLabelText("Cari produk"), "uji");
    await user.click(screen.getByRole("button", { name: "Cari" }));
    await waitFor(() => expect(listSuppliers).toHaveBeenCalledTimes(2));

    // Mutasi supplier selesai lebih dulu -> harus menginvalidasi #2 dan memicu refresh #3
    await user.type(screen.getByLabelText("Nama supplier baru"), "PT Sumber Segar");
    await user.click(screen.getByRole("button", { name: "Tambah supplier" }));
    await waitFor(() => expect(listSuppliers).toHaveBeenCalledTimes(3));
    await screen.findByLabelText("PT Sumber Segar");

    // Respons lama (#2) tiba terlambat -> supplier baru dari refresh harus tetap ada
    await act(async () => {
      staleSuppliers.resolve([initialSupplier]);
      await Promise.resolve();
    });

    expect(screen.getByLabelText("PT Sumber Segar")).toBeTruthy();
  });

  it("BUG-006: invalidatePendingReadsAndRefresh menaikkan token secara sinkron sebelum efek refresh berjalan", async () => {
    const staleCategories = createDeferred<CategorySummary[]>();
    const pendingCreate = createDeferred<CategorySummary>();
    const pendingRefresh = createDeferred<CategorySummary[]>();
    const initialCategory: CategorySummary = { id: 1, name: "Minuman" };
    const createdCategory: CategorySummary = { id: 2, name: "Makanan Ringan" };

    let catCall = 0;
    const listCategories = vi.fn(() => {
      catCall += 1;
      if (catCall === 1) return Promise.resolve([initialCategory]);
      if (catCall === 2) return staleCategories.promise;
      return pendingRefresh.promise;
    });

    const { user } = renderPage(
      buildSource({
        listCategories,
        createCategory: vi.fn(() => pendingCreate.promise),
      }),
    );

    await screen.findByRole("option", { name: "Minuman" });

    // Picu baca ulang (call #2 tertunda)
    await user.type(screen.getByLabelText("Cari produk"), "uji");
    await user.click(screen.getByRole("button", { name: "Cari" }));
    await waitFor(() => expect(listCategories).toHaveBeenCalledTimes(2));

    // Mulai mutasi kategori (masih tertunda)
    await user.type(screen.getByLabelText("Nama kategori baru"), "Makanan Ringan");
    await user.click(screen.getByRole("button", { name: "Tambah kategori" }));

    // Selesaikan mutasi lalu langsung selesaikan respons lama sebelum efek refresh #3 berjalan
    await act(async () => {
      pendingCreate.resolve(createdCategory);
      await Promise.resolve();
      expect(listCategories).toHaveBeenCalledTimes(2);

      staleCategories.resolve([initialCategory]);
      await Promise.resolve();
    });

    expect(screen.getByRole("option", { name: "Makanan Ringan" })).toBeTruthy();
  });

  it("BUG-007: klik ganda konfirmasi hapus barcode hanya mengirim satu permintaan dan hapus normal tetap bekerja", async () => {
    const pendingRemove = createDeferred<CatalogProduct>();
    const updatedProduct: CatalogProduct = { ...PRODUCT, barcodes: [] };
    let removed = false;
    const removeBarcode = vi.fn(() => {
      removed = true;
      return pendingRemove.promise;
    });
    const listCatalogProducts = vi.fn(async () => [removed ? updatedProduct : PRODUCT]);

    const { user } = renderPage(buildSource({ listCatalogProducts, removeBarcode }));

    await screen.findByRole("table", { name: "Daftar barang" });
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    await user.click(screen.getByRole("button", { name: "Hapus barcode 000123" }));
    const confirmBtn = screen.getByRole("button", { name: "Ya, hapus barcode" });

    await user.click(confirmBtn);
    await user.click(confirmBtn);

    expect(removeBarcode).toHaveBeenCalledTimes(1);
    expect(removeBarcode).toHaveBeenCalledWith(PRODUCT.id, "000123");

    await act(async () => {
      pendingRemove.resolve(updatedProduct);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain('Barcode "000123" dihapus dari SKU-001.');
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it("BUG-205/206: harga edit berformat ribuan dan badge stok mengikuti saldo", async () => {
  const updateProduct = vi.fn(async () => ({ ...PRODUCT, priceRp: 3000 }));
  const { user } = renderPage(buildSource({ listCatalogProducts: vi.fn(async () => [PRODUCT, { ...PRODUCT, id: 8, sku: "SKU-002", stockOnHand: 5 }, { ...PRODUCT, id: 9, sku: "SKU-003", stockOnHand: 6 }]), updateProduct }));
  await screen.findByText("Stok habis");
  expect(screen.getByText("Stok menipis")).toBeTruthy();
  expect(screen.getByText("Stok aman")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
  const form = screen.getByRole("form", { name: "Ubah produk" });
  const input = within(form).getByLabelText("Harga (Rp)");
  expect((input as HTMLInputElement).value).toBe("5.000");
  await user.clear(input); await user.type(input, "3000");
  expect((input as HTMLInputElement).value).toBe("3.000");
  await user.click(within(form).getByRole("button", { name: "Simpan perubahan" }));
  await waitFor(() => expect(updateProduct).toHaveBeenCalledWith(7, expect.objectContaining({ priceRp: 3000 })));
});

it("BUG-224/225/234: Daftar Barang memfilter langsung dengan saran, filter kategori, dan UI standar", async () => {
  const user = userEvent.setup();
  const dataSource = buildSource({
    listCategories: vi.fn(async () => [
      { id: 1, name: "Minuman" },
      { id: 2, name: "Makanan" },
    ]),
    listCatalogProducts: vi.fn(async () => [
      { ...PRODUCT, id: 7, sku: "SKU-001", name: "Teh Botol", categoryId: 1, categoryName: "Minuman" },
      { ...PRODUCT, id: 8, sku: "SKU-002", name: "Roti Tawar", categoryId: 2, categoryName: "Makanan" },
    ]),
  });

  render(
    <ProductsPage
      dataSource={dataSource}
      currentUser={ADMIN}
      onSessionExpired={vi.fn()}
      view="list"
    />,
  );

  await screen.findByText("Teh Botol");
  expect(screen.getAllByRole("heading", { name: /Barang\/Stok/i })).toHaveLength(1);
  expect(screen.queryByText(/403/)).toBeNull();
  const searchInput = screen.getByLabelText("Cari produk");
  expect(searchInput.closest(".catalog-search")).toBeTruthy();

  await user.type(searchInput, "Roti");
  const table = screen.getByRole("table", { name: "Daftar barang" });
  expect(within(table).getByText("Roti Tawar")).toBeTruthy();
  expect(within(table).queryByText("Teh Botol")).toBeNull();
  const suggestions = screen.getByRole("listbox", { name: "Saran produk" });
  expect(within(suggestions).getByText("Roti Tawar")).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Tampilkan semua" }));
  expect(within(table).getByText("Teh Botol")).toBeTruthy();
  expect(within(table).getByText("Roti Tawar")).toBeTruthy();

  const categoryGroup = screen.getByRole("group", { name: "Filter kategori barang" });
  await user.click(within(categoryGroup).getByRole("button", { name: "Minuman" }));
  expect(within(table).getByText("Teh Botol")).toBeTruthy();
  expect(within(table).queryByText("Roti Tawar")).toBeNull();
});

it("BUG-238: filter kategori memaginasi produk di luar 100 pertama dan mempertahankan produk nonaktif serta catatan 100 produk", async () => {
  const user = userEvent.setup();
  const firstHundred = Array.from({ length: 100 }, (_, index) => ({
    ...PRODUCT,
    id: index + 1,
    sku: `MIN-${String(index + 1).padStart(3, "0")}`,
    name: `Minuman ${index + 1}`,
    categoryId: 1,
    categoryName: "Minuman",
    active: true,
  }));
  const food101 = {
    ...PRODUCT,
    id: 101,
    sku: "MAK-101",
    name: "Roti Keju Nonaktif",
    categoryId: 2,
    categoryName: "Makanan",
    active: false,
  };
  const listCatalogProducts = vi.fn(async (options?: { offset?: number; includeInactive?: boolean }) => {
    if ((options?.offset ?? 0) === 0) return firstHundred;
    if (options?.offset === 100) return options.includeInactive ? [food101] : [];
    return [];
  });

  render(
    <ProductsPage
      dataSource={buildSource({
        listCategories: vi.fn(async () => [
          { id: 1, name: "Minuman" },
          { id: 2, name: "Makanan" },
        ]),
        listCatalogProducts,
      })}
      currentUser={ADMIN}
      onSessionExpired={vi.fn()}
      view="list"
    />,
  );

  await screen.findByText("Minuman 1");
  await user.type(screen.getByLabelText("Cari produk"), "tidak-ada-sama-sekali");
  expect(screen.getByText(/Menampilkan 100 produk pertama/)).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Tampilkan semua" }));
  const categoryGroup = screen.getByRole("group", { name: "Filter kategori barang" });
  await user.click(within(categoryGroup).getByRole("button", { name: "Makanan" }));

  expect(await screen.findByText("Roti Keju Nonaktif")).toBeTruthy();
});

it("BUG-240: mengubah kata kunci pencarian live setelah submit mencari di luar hasil submit sebelumnya", async () => {
  const user = userEvent.setup();
  const all = [
    { ...PRODUCT, id: 7, sku: "SKU-001", name: "Teh Botol", categoryId: 1, categoryName: "Minuman" },
    { ...PRODUCT, id: 8, sku: "SKU-002", name: "Roti Tawar", categoryId: 2, categoryName: "Makanan" },
  ];
  const listCatalogProducts = vi.fn(async (options?: { query?: string }) => {
    const q = options?.query?.toLowerCase();
    if (!q) return all;
    return all.filter((item) => item.name.toLowerCase().includes(q));
  });

  render(
    <ProductsPage
      dataSource={buildSource({
        listCategories: vi.fn(async () => [
          { id: 1, name: "Minuman" },
          { id: 2, name: "Makanan" },
        ]),
        listCatalogProducts,
      })}
      currentUser={ADMIN}
      onSessionExpired={vi.fn()}
      view="list"
    />,
  );

  await screen.findByText("Teh Botol");
  const searchInput = screen.getByLabelText("Cari produk");
  await user.type(searchInput, "Roti");
  await user.click(screen.getByRole("button", { name: "Cari" }));
  await waitFor(() =>
    expect(listCatalogProducts).toHaveBeenCalledWith(expect.objectContaining({ query: "Roti" })),
  );

  await user.clear(searchInput);
  await user.type(searchInput, "Teh");

  const table = await screen.findByRole("table", { name: "Daftar barang" });
  expect(within(table).getByText("Teh Botol")).toBeTruthy();
  const suggestions = screen.getByRole("listbox", { name: "Saran produk" });
  expect(within(suggestions).getByText("Teh Botol")).toBeTruthy();
});

it("BUG-241: gagal muat halaman lanjutan kategori menampilkan error dan tombol coba lagi tanpa pesan kosong palsu", async () => {
  const user = userEvent.setup();
  const firstHundred = Array.from({ length: 100 }, (_, index) => ({
    ...PRODUCT,
    id: index + 1,
    sku: `MIN-${String(index + 1).padStart(3, "0")}`,
    name: `Minuman ${index + 1}`,
    categoryId: 1,
    categoryName: "Minuman",
    active: true,
  }));
  const food101 = {
    ...PRODUCT,
    id: 101,
    sku: "MAK-101",
    name: "Roti Lapis",
    categoryId: 2,
    categoryName: "Makanan",
    active: true,
  };
  let failSecondPage = true;
  const listCatalogProducts = vi.fn(async (options?: { offset?: number; includeInactive?: boolean }) => {
    if ((options?.offset ?? 0) === 0) return firstHundred;
    if (options?.offset === 100) {
      if (options.includeInactive && failSecondPage) {
        failSecondPage = false;
        throw new ApiError(500, "INTERNAL_ERROR", "Gagal memuat halaman kategori.");
      }
      return options.includeInactive ? [food101] : [];
    }
    return [];
  });

  render(
    <ProductsPage
      dataSource={buildSource({
        listCategories: vi.fn(async () => [
          { id: 1, name: "Minuman" },
          { id: 2, name: "Makanan" },
        ]),
        listCatalogProducts,
      })}
      currentUser={ADMIN}
      onSessionExpired={vi.fn()}
      view="list"
    />,
  );

  await screen.findByText("Minuman 1");
  const categoryGroup = screen.getByRole("group", { name: "Filter kategori barang" });
  await user.click(within(categoryGroup).getByRole("button", { name: "Makanan" }));

  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toContain("Gagal memuat halaman kategori.");
  expect(screen.queryByText("Belum ada produk yang cocok.")).toBeNull();

  await user.click(screen.getByRole("button", { name: "Coba lagi" }));
  expect(await screen.findByText("Roti Lapis")).toBeTruthy();
});

it("BUG-245: memilih saran produk dengan nama lebih dari 80 karakter memotong query ke 80 karakter", async () => {
  const user = userEvent.setup();
  const longName = `Minuman Kemasan Spesial Kampus ${"A".repeat(70)}`;
  expect(longName.length).toBeGreaterThan(80);
  const listCatalogProducts = vi.fn(async () => [
    { ...PRODUCT, id: 9, sku: "LONG-001", name: longName, categoryId: 1, categoryName: "Minuman" },
  ]);

  render(
    <ProductsPage
      dataSource={buildSource({
        listCategories: vi.fn(async () => [{ id: 1, name: "Minuman" }]),
        listCatalogProducts,
      })}
      currentUser={ADMIN}
      onSessionExpired={vi.fn()}
      view="list"
    />,
  );

  await screen.findByText(longName);
  const searchInput = screen.getByLabelText("Cari produk") as HTMLInputElement;
  await user.type(searchInput, "Minuman");
  const suggestions = screen.getByRole("listbox", { name: "Saran produk" });
  await user.click(within(suggestions).getByRole("button"));

  expect(searchInput.value.length).toBe(80);
  await user.click(screen.getByRole("button", { name: "Cari" }));
  await waitFor(() =>
    expect(listCatalogProducts).toHaveBeenCalledWith(
      expect.objectContaining({ query: longName.slice(0, 80) }),
    ),
  );
});

it("BUG-246: memilih saran produk dengan emoji di batas 80 karakter tidak membelah surrogate pair", async () => {
  const user = userEvent.setup();
  const prefix79 = `Minuman ${"A".repeat(71)}`;
  expect(prefix79.length).toBe(79);
  const emojiName = `${prefix79}🧃 Dingin`;
  const listCatalogProducts = vi.fn(async (options?: { query?: string }) => {
    const q = options?.query?.toLowerCase();
    const item = { ...PRODUCT, id: 10, sku: "EMOJI-001", name: emojiName, categoryId: 1, categoryName: "Minuman" };
    if (!q) return [item];
    return emojiName.toLowerCase().includes(q) ? [item] : [];
  });

  render(
    <ProductsPage
      dataSource={buildSource({
        listCategories: vi.fn(async () => [{ id: 1, name: "Minuman" }]),
        listCatalogProducts,
      })}
      currentUser={ADMIN}
      onSessionExpired={vi.fn()}
      view="list"
    />,
  );

  await screen.findByText(emojiName);
  const searchInput = screen.getByLabelText("Cari produk") as HTMLInputElement;
  await user.type(searchInput, "Minuman");
  const suggestions = screen.getByRole("listbox", { name: "Saran produk" });
  await user.click(within(suggestions).getByRole("button"));

  expect(searchInput.value).toBe(prefix79);
  expect(searchInput.value.length).toBe(79);
  expect(/[\uD800-\uDFFF]/.test(searchInput.value)).toBe(false);

  await user.click(screen.getByRole("button", { name: "Cari" }));
  await waitFor(() =>
    expect(listCatalogProducts).toHaveBeenCalledWith(
      expect.objectContaining({ query: prefix79 }),
    ),
  );
  expect(await screen.findByText(emojiName)).toBeTruthy();
});

it("BUG-255: filter Status dan Kondisi Stok menyaring daftar barang bersama pencarian", async () => {
  const items: CatalogProduct[] = [
    { ...PRODUCT, id: 1, sku: "S-1", name: "Air Mineral Aman", active: true, stockOnHand: 12 },
    { ...PRODUCT, id: 2, sku: "S-2", name: "Air Mineral Menipis", active: true, stockOnHand: 3 },
    { ...PRODUCT, id: 3, sku: "S-3", name: "Air Mineral Habis", active: true, stockOnHand: 0 },
    { ...PRODUCT, id: 4, sku: "S-4", name: "Air Mineral Nonaktif", active: false, stockOnHand: 15 },
  ];
  const source = buildSource({
    listCatalogProducts: vi.fn(async () => items),
  });
  const { user } = renderPage(source);

  await screen.findByText("Air Mineral Aman");
  const statusSelect = screen.getByLabelText("Filter status barang");
  const stockSelect = screen.getByLabelText("Filter kondisi stok");

  await user.selectOptions(statusSelect, "inactive");
  expect(screen.queryByText("Air Mineral Aman")).toBeNull();
  expect(screen.getByText("Air Mineral Nonaktif")).toBeTruthy();

  await user.selectOptions(statusSelect, "active");
  await user.selectOptions(stockSelect, "low");
  expect(screen.queryByText("Air Mineral Aman")).toBeNull();
  expect(screen.getByText("Air Mineral Menipis")).toBeTruthy();
  expect(screen.queryByText("Air Mineral Habis")).toBeNull();

  await user.selectOptions(stockSelect, "empty");
  expect(screen.getByText("Air Mineral Habis")).toBeTruthy();
  expect(screen.queryByText("Air Mineral Menipis")).toBeNull();

  await user.selectOptions(stockSelect, "safe");
  expect(screen.getByText("Air Mineral Aman")).toBeTruthy();
  expect(screen.queryByText("Air Mineral Habis")).toBeNull();

  await user.click(screen.getByRole("button", { name: "Tampilkan semua" }));
  expect(screen.getByText("Air Mineral Nonaktif")).toBeTruthy();
  expect(screen.getByText("Air Mineral Habis")).toBeTruthy();
});

it("BUG-256: kolom stok menumpuk angka dan badge serta tombol Nonaktifkan memakai gaya outline-danger", async () => {
  const source = buildSource({
    listCatalogProducts: vi.fn(async () => [
      { ...PRODUCT, id: 10, sku: "S-10", name: "Roti Cokelat", active: true, stockOnHand: 4 },
    ]),
  });
  renderPage(source);

  await screen.findByText("Roti Cokelat");
  const qty = document.querySelector(".stock-cell__qty");
  expect(qty?.textContent).toBe("4");
  const badge = document.querySelector(".stock-cell .badge");
  expect(badge?.textContent).toBe("Stok menipis");
  const deactivateButton = screen.getByRole("button", { name: "Nonaktifkan S-10" });
  expect(deactivateButton.className).toContain("btn--outline-danger");
});

it("UI_UX_ADMIN §4.2 & §4.3: tidak menampilkan tombol Sinkronkan Spreadsheet di Barang/Stok dan menyediakan 4 tab di Daftar Barang", async () => {
  const user = userEvent.setup();
  const source = buildSource({
    listCategories: vi.fn(async () => [{ id: 1, name: "Minuman" }]),
    listSuppliers: vi.fn(async () => [{ id: 1, name: "PT Segar" }]),
    listCatalogProducts: vi.fn(async () => [PRODUCT]),
    getSheetsSyncStatus: vi.fn(async () => ({ enabled: true, pendingCount: 2 })),
  });

  const { unmount } = render(
    <ProductsPage
      dataSource={source}
      currentUser={ADMIN}
      view="list"
      onSessionExpired={vi.fn()}
    />,
  );
  await screen.findByText("Produk Uji");
  expect(screen.queryByRole("button", { name: /Sinkronkan Spreadsheet/i })).toBeNull();
  unmount();

  render(
    <ProductsPage
      dataSource={source}
      currentUser={ADMIN}
      view="manage"
      onSessionExpired={vi.fn()}
    />,
  );
  expect(await screen.findByRole("heading", { name: "Daftar Barang" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Sinkronkan Spreadsheet/i })).toBeNull();
  expect(screen.getByRole("tab", { name: /Tambah Barang/ })).toBeTruthy();

  await user.click(screen.getByRole("tab", { name: /Kategori/ }));
  expect(screen.getByRole("table", { name: "Daftar kategori" }).textContent).toContain("Minuman");

  await user.click(screen.getByRole("tab", { name: /Supplier/ }));
  expect(screen.getByRole("table", { name: "Daftar supplier" }).textContent).toContain("PT Segar");

  await user.click(screen.getByRole("tab", { name: /Tag Harga/ }));
  expect(screen.getByRole("button", { name: /Cetak \/ PDF Tag Harga/ })).toBeTruthy();
});

it("V2-WP-016: STOCK_CREW hanya lihat pada Barang/Stok tanpa Tambah Barang, Edit, edit barcode, atau toggle aktif", async () => {
  const crew: SessionUser = {
    userId: 3,
    username: "kru.stok",
    displayName: "Kru Stok",
    role: "STOCK_CREW",
  };
  const source = Object.assign(createMockDataSource({ latencyMs: 0 }), {
    listCategories: vi.fn(async () => [{ id: 1, name: "Minuman" }]),
    listSuppliers: vi.fn(async () => [{ id: 1, name: "PT Segar" }]),
    listCatalogProducts: vi.fn(async () => [
      {
        id: 1,
        sku: "SKU-001",
        name: "Air Mineral 600ml",
        categoryId: 1,
        categoryName: "Minuman",
        priceRp: 3500,
        active: true,
        barcodes: ["8991234567890"],
        stockOnHand: 24,
      },
    ]),
  });

  render(
    <ProductsPage
      dataSource={source}
      currentUser={crew}
      view="list"
      onNavigateToCreate={vi.fn()}
      onSessionExpired={vi.fn()}
    />,
  );

  await screen.findByText("Air Mineral 600ml");
  expect(screen.getByText("8991234567890")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Tambah Barang/i })).toBeNull();
  expect(screen.queryByRole("button", { name: /Ubah SKU-001/i })).toBeNull();
  expect(screen.queryByRole("button", { name: /Nonaktifkan SKU-001/i })).toBeNull();
  expect(screen.queryByRole("button", { name: /Aktifkan SKU-001/i })).toBeNull();
  expect(screen.queryByRole("columnheader", { name: "Aksi" })).toBeNull();
  expect(screen.queryByRole("form", { name: "Ubah produk" })).toBeNull();
});

const IDENTITY_UNIT: SaleIdentityDto = {
  id: 21,
  productId: 7,
  kind: "UNIT",
  code: "UJI-UNIT",
  label: "Satuan Uji Kandidat",
  baseNum: 2,
  baseDen: 1,
  active: false,
  ratioStatus: "UNVERIFIED",
  version: 1,
  barcodes: ["000555"],
};

describe("V2-WP-018 kandidat: satuan, barcode, harga, paket dan varian", () => {
  it("NEG-01: rasio tidak valid ditolak pesan backend tanpa mutasi daftar identitas", async () => {
    const createSaleIdentity = vi.fn(
      async (_input: CreateSaleIdentityInput): Promise<SaleIdentityDto> => {
        throw new ApiError(
          422,
          "VALIDATION_ERROR",
          "baseNum dan baseDen wajib diisi untuk UNIT/VARIANT.",
        );
      },
    );
    const listSaleIdentities = vi.fn(async () => []);
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [PRODUCT]),
      listSaleIdentities,
      createSaleIdentity,
    });
    const { user } = renderPage(source);

    await screen.findByText("Produk Uji");
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = screen.getByRole("form", { name: "Ubah produk" });
    await within(form).findByText("Belum ada identitas jual kandidat untuk produk ini.");

    await user.type(within(form).getByLabelText("Kode identitas kandidat"), "UJI-RASIO");
    await user.type(within(form).getByLabelText("Label identitas kandidat"), "Satuan Uji");
    await user.type(within(form).getByLabelText("Pembilang rasio kandidat"), "1");
    await user.type(within(form).getByLabelText("Penyebut rasio kandidat"), "0");
    await user.click(within(form).getByRole("button", { name: "Tambah identitas kandidat" }));

    await waitFor(() =>
      expect(createSaleIdentity).toHaveBeenCalledWith({
        productId: 7,
        kind: "UNIT",
        code: "UJI-RASIO",
        label: "Satuan Uji",
        baseNum: 1,
        baseDen: 0,
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain(
        "baseNum dan baseDen wajib diisi untuk UNIT/VARIANT.",
      ),
    );
    expect(within(form).queryByText("UJI-RASIO")).toBeNull();
    expect((within(form).getByLabelText("Kode identitas kandidat") as HTMLInputElement).value).toBe(
      "UJI-RASIO",
    );
    expect(listSaleIdentities).toHaveBeenCalledTimes(1);
  });

  it("NEG-01: barcode identitas duplikat ditolak backend dan draft dipertahankan tanpa duplikasi chip", async () => {
    const addIdentityBarcode = vi.fn(
      async (_identityId: number, _barcode: string): Promise<SaleIdentityDto> => {
        throw new ApiError(409, "DUPLICATE_BARCODE", "Barcode 000555 sudah dipakai.");
      },
    );
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [PRODUCT]),
      listSaleIdentities: vi.fn(async () => [IDENTITY_UNIT]),
      addIdentityBarcode,
    });
    const { user } = renderPage(source);

    await screen.findByText("Produk Uji");
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = screen.getByRole("form", { name: "Ubah produk" });
    await within(form).findByText("Satuan · Satuan Uji Kandidat");

    const barcodeInput = within(form).getByLabelText("Barcode baru identitas UJI-UNIT");
    await user.type(barcodeInput, "000555");
    await user.click(within(form).getByRole("button", { name: "Tambah barcode UJI-UNIT" }));

    await waitFor(() => expect(addIdentityBarcode).toHaveBeenCalledWith(21, "000555"));
    expect(typeof addIdentityBarcode.mock.calls[0]?.[1]).toBe("string");
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Barcode 000555 sudah dipakai."),
    );
    const chipList = within(form).getByLabelText("Barcode identitas UJI-UNIT");
    expect(within(chipList).getAllByText("000555")).toHaveLength(1);
    expect((barcodeInput as HTMLInputElement).value).toBe("000555");
  });

  it("NEG-02: barcode nol awal identitas dikirim sebagai string dan produk lama tetap tampil", async () => {
    const productStok: CatalogProduct = { ...PRODUCT, stockOnHand: 24 };
    const updatedIdentity: SaleIdentityDto = {
      ...IDENTITY_UNIT,
      barcodes: ["000555", "000777"],
    };
    const addIdentityBarcode = vi.fn(async (_identityId: number, _barcode: string): Promise<SaleIdentityDto> => updatedIdentity);
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [productStok]),
      listSaleIdentities: vi.fn(async () => [IDENTITY_UNIT]),
      addIdentityBarcode,
    });
    const { user } = renderPage(source);

    const table = await screen.findByRole("table", { name: "Daftar barang" });
    expect(table.textContent).toContain("Produk Uji");
    expect(table.textContent).toContain("000123");

    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = screen.getByRole("form", { name: "Ubah produk" });
    await within(form).findByText("Satuan · Satuan Uji Kandidat");

    await user.type(within(form).getByLabelText("Barcode baru identitas UJI-UNIT"), "000777");
    await user.click(within(form).getByRole("button", { name: "Tambah barcode UJI-UNIT" }));

    await waitFor(() => expect(addIdentityBarcode).toHaveBeenCalledWith(21, "000777"));
    expect(typeof addIdentityBarcode.mock.calls[0]?.[1]).toBe("string");
    const chipList = within(form).getByLabelText("Barcode identitas UJI-UNIT");
    await waitFor(() => expect(within(chipList).getByText("000777")).toBeTruthy());
    expect(within(chipList).getByText("000555")).toBeTruthy();

    const tableAfter = screen.getByRole("table", { name: "Daftar barang" });
    expect(tableAfter.textContent).toContain("Produk Uji");
    expect(tableAfter.textContent).toContain("000123");
    expect(tableAfter.querySelector(".stock-cell__qty")?.textContent).toBe("24");
  });

  it("TASK-036/042: varian kandidat mengirim rasio apa adanya ke backend dan tetap nonaktif/UNVERIFIED", async () => {
    const created: SaleIdentityDto = {
      id: 23,
      productId: 7,
      kind: "VARIANT",
      code: "UJI-VARIAN",
      label: "Varian Rasa Uji",
      baseNum: 3,
      baseDen: 2,
      active: false,
      ratioStatus: "UNVERIFIED",
      version: 1,
      barcodes: [],
    };
    const createSaleIdentity = vi.fn(async () => created);
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [PRODUCT]),
      listSaleIdentities: vi.fn(async () => []),
      createSaleIdentity,
    });
    const { user } = renderPage(source);

    await screen.findByText("Produk Uji");
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = screen.getByRole("form", { name: "Ubah produk" });
    await within(form).findByText("Belum ada identitas jual kandidat untuk produk ini.");

    await user.selectOptions(within(form).getByLabelText("Jenis identitas kandidat"), "VARIANT");
    await user.type(within(form).getByLabelText("Kode identitas kandidat"), "UJI-VARIAN");
    await user.type(within(form).getByLabelText("Label identitas kandidat"), "Varian Rasa Uji");
    await user.type(within(form).getByLabelText("Pembilang rasio kandidat"), "3");
    await user.type(within(form).getByLabelText("Penyebut rasio kandidat"), "2");
    await user.click(within(form).getByRole("button", { name: "Tambah identitas kandidat" }));

    await waitFor(() =>
      expect(createSaleIdentity).toHaveBeenCalledWith({
        productId: 7,
        kind: "VARIANT",
        code: "UJI-VARIAN",
        label: "Varian Rasa Uji",
        baseNum: 3,
        baseDen: 2,
      }),
    );
    await within(form).findByText("Varian · Varian Rasa Uji");
    expect(within(form).getByText("Rasio 3/2")).toBeTruthy();
    expect(within(form).getByText("Nonaktif")).toBeTruthy();
    expect(within(form).getByText("UNVERIFIED")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("belum aktif untuk toko");
  });

  it("TASK-038: konflik harga efektif 409 menampilkan pesan backend dan mempertahankan draft harga/alasan", async () => {
    const addIdentityPrice = vi.fn(
      async (_identityId: number, _input: AddIdentityPriceInput) => {
        throw new ApiError(
          409,
          "DUPLICATE_SKU",
          "Harga untuk waktu efektif tersebut sudah tersimpan.",
        );
      },
    );
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [PRODUCT]),
      listSaleIdentities: vi.fn(async () => [IDENTITY_UNIT]),
      getIdentityPrice: vi.fn(async () => null),
      addIdentityPrice,
    });
    const { user } = renderPage(source);

    await screen.findByText("Produk Uji");
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = screen.getByRole("form", { name: "Ubah produk" });
    await within(form).findByText("Satuan · Satuan Uji Kandidat");

    const priceInput = within(form).getByLabelText("Harga identitas UJI-UNIT");
    const reasonInput = within(form).getByLabelText("Alasan harga UJI-UNIT");
    await user.type(priceInput, "4500");
    await user.type(reasonInput, "uji konflik harga");
    await user.click(within(form).getByRole("button", { name: "Simpan harga UJI-UNIT" }));

    await waitFor(() =>
      expect(addIdentityPrice).toHaveBeenCalledWith(21, {
        priceRp: 4500,
        reason: "uji konflik harga",
      }),
    );
    await waitFor(() => {
      const statusText = screen.getByRole("status").textContent ?? "";
      expect(statusText).toContain("Konflik harga dari backend");
      expect(statusText).toContain("Harga untuk waktu efektif tersebut sudah tersimpan.");
      expect(statusText).toContain("draft harga dipertahankan");
    });
    expect((priceInput as HTMLInputElement).value).toBe("4500");
    expect((reasonInput as HTMLInputElement).value).toBe("uji konflik harga");
    expect(within(form).getByText("Harga snapshot identitas belum tersedia.")).toBeTruthy();
  });

  it("TASK-040: komposisi paket berversi dibuat dan disetujui kandidat tanpa mengaktifkan identitas", async () => {
    const component: CatalogProduct = {
      ...PRODUCT,
      id: 8,
      sku: "SKU-002",
      name: "Komponen Uji",
      barcodes: [],
    };
    const packageIdentity: SaleIdentityDto = {
      id: 22,
      productId: 7,
      kind: "PACKAGE",
      code: "PKG-1",
      label: "Paket Uji",
      baseNum: 1,
      baseDen: 1,
      active: false,
      ratioStatus: "UNVERIFIED",
      version: 1,
      barcodes: [],
    };
    const composition: PackageCompositionDto = {
      packageIdentityId: 22,
      version: 1,
      components: [{ componentProductId: 8, qtyBase: 2 }],
    };
    const approval: PackageCompositionApprovalDto = {
      packageIdentityId: 22,
      compositionVersion: 1,
      baseNum: 1,
      baseDen: 1,
      roundingPolicy: "EXACT",
      approvedBy: 1,
      approvedAtMs: 1_800_000_000_000,
    };
    const createPackageComposition = vi.fn(async () => composition);
    const approvePackageComposition = vi.fn(async () => approval);
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [PRODUCT, component]),
      listSaleIdentities: vi.fn(async () => [packageIdentity]),
      createPackageComposition,
      approvePackageComposition,
    });
    const { user } = renderPage(source);

    await screen.findByText("Produk Uji");
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = screen.getByRole("form", { name: "Ubah produk" });
    await within(form).findByText("Paket · Paket Uji");

    await user.click(within(form).getByRole("button", { name: "Komposisi paket PKG-1" }));
    await user.selectOptions(
      within(form).getByLabelText("Komponen paket PKG-1 #1"),
      "8",
    );
    await user.type(within(form).getByLabelText("Qty dasar #1"), "2");
    await user.click(within(form).getByRole("button", { name: "Simpan komposisi PKG-1" }));

    await waitFor(() =>
      expect(createPackageComposition).toHaveBeenCalledWith(22, [
        { componentProductId: 8, qtyBase: 2 },
      ]),
    );
    const approveButton = await within(form).findByRole("button", {
      name: "Sahkan komposisi versi 1 (kandidat)",
    });
    expect((approveButton as HTMLButtonElement).disabled).toBe(false);
    await user.click(approveButton);

    await waitFor(() => expect(approvePackageComposition).toHaveBeenCalledWith(22, 1));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("identitas tetap belum aktif untuk toko"),
    );
    expect(within(form).getByText(/Komposisi versi 1 disahkan/).textContent).toContain(
      "pembulatan EXACT",
    );
    expect(within(form).getByText("Nonaktif")).toBeTruthy();
    expect(within(form).queryByRole("button", { name: /Aktifkan/i })).toBeNull();
  });

  it("V2-WP-016/018: STOCK_CREW hanya melihat identitas kandidat tanpa form/aksi mutasi dan tanpa includeInactive", async () => {
    const crew: SessionUser = {
      userId: 3,
      username: "kru.stok",
      displayName: "Kru Stok",
      role: "STOCK_CREW",
    };
    const listSaleIdentities = vi.fn(async () => [IDENTITY_UNIT]);
    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [{ ...PRODUCT, stockOnHand: 24 }]),
      listSaleIdentities,
    });

    render(
      <ProductsPage
        dataSource={source}
        currentUser={crew}
        view="list"
        onSessionExpired={vi.fn()}
      />,
    );

    await screen.findByText("Produk Uji");
    await userEvent.setup().click(
      screen.getByRole("button", { name: "Lihat identitas kandidat SKU-001" }),
    );

    const section = await screen.findByRole("region", {
      name: "Identitas jual kandidat hanya lihat",
    });
    expect(listSaleIdentities).toHaveBeenCalledWith(7, undefined);
    expect(section.textContent).toContain("Satuan · Satuan Uji Kandidat");
    expect(section.textContent).toContain("Nonaktif");
    expect(section.textContent).toContain("UNVERIFIED");
    expect(section.textContent).toContain("000555");
    expect(within(section).queryByRole("button", { name: "Tambah identitas kandidat" })).toBeNull();
    expect(within(section).queryByRole("button", { name: "Tambah barcode UJI-UNIT" })).toBeNull();
    expect(within(section).queryByRole("button", { name: "Simpan harga UJI-UNIT" })).toBeNull();
    expect(screen.queryByRole("form", { name: "Ubah produk" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Tambah Barang/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Ubah SKU-001/i })).toBeNull();
  });

  it("CodeRabbit PR #78: error baca harga tampil dengan tombol coba lagi, draft paket terisolasi, dan opsi komponen mencakup komponen lama", async () => {
    const pkgA: SaleIdentityDto = {
      id: 31,
      productId: 7,
      kind: "PACKAGE",
      code: "PAKET-A",
      label: "Paket A",
      baseNum: 1,
      baseDen: 1,
      active: false,
      ratioStatus: "UNVERIFIED",
      version: 1,
      barcodes: [],
    };
    const pkgB: SaleIdentityDto = {
      id: 32,
      productId: 7,
      kind: "PACKAGE",
      code: "PAKET-B",
      label: "Paket B",
      baseNum: 1,
      baseDen: 1,
      active: false,
      ratioStatus: "UNVERIFIED",
      version: 1,
      barcodes: [],
    };
    const oldComponentProduct: CatalogProduct = {
      ...PRODUCT,
      id: 99,
      sku: "SKU-OLD-99",
      name: "Komponen Lama",
      active: false,
    };

    const getIdentityPrice = vi
      .fn()
      .mockRejectedValueOnce(new Error("Harga timeout"))
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 501,
        identityId: 31,
        priceRp: 12000,
        reason: "retry ok",
        effectiveAtMs: 1_700_000_000_000,
      });

    let resolvePkgA!: (val: PackageCompositionDto) => void;
    const getPackageComposition = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<PackageCompositionDto>((resolve) => {
            resolvePkgA = resolve;
          }),
      )
      .mockResolvedValueOnce({
        packageIdentityId: 32,
        version: 1,
        components: [{ componentProductId: 99, qtyBase: 3 }],
      });

    const createPackageComposition = vi.fn(async (identityId: number, components) => ({
      packageIdentityId: identityId,
      version: 2,
      components,
    }));

    const source = buildSource({
      listCatalogProducts: vi.fn(async () => [
        { ...PRODUCT, stockOnHand: 24 },
        { ...PRODUCT, id: 8, sku: "SKU-002", name: "Produk Komponen" },
      ]),
      listSaleIdentities: vi.fn(async () => [pkgA, pkgB]),
      getIdentityPrice,
      getPackageComposition,
      createPackageComposition,
    });

    const user = userEvent.setup();
    render(
      <ProductsPage
        dataSource={source}
        currentUser={ADMIN}
        view="list"
        onSessionExpired={vi.fn()}
      />,
    );

    await screen.findByText("Produk Uji");
    await user.click(screen.getByRole("button", { name: "Ubah SKU-001" }));
    const form = await screen.findByRole("form", { name: "Ubah produk" });

    // Temuan 3: gagal baca harga tidak dianggap null, ada tombol Coba lagi
    await within(form).findByText("Harga snapshot gagal dimuat.");
    await user.click(within(form).getByRole("button", { name: "Coba lagi harga PAKET-A" }));
    await within(form).findByText(/12\.000/);

    // Temuan 6 & 7: buka PAKET-A (masih loading), lalu pindah ke PAKET-B;
    // resolusi lambat PAKET-A tidak menimpa draft PAKET-B, dan komponen lama #99 tetap ada di opsi select
    await user.click(within(form).getByRole("button", { name: "Komposisi paket PAKET-A" }));
    await user.click(within(form).getByRole("button", { name: "Komposisi paket PAKET-B" }));
    await waitFor(() =>
      expect(
        (within(form).getByLabelText("Komponen paket PAKET-B #1") as HTMLSelectElement).value,
      ).toBe("99"),
    );

    resolvePkgA({
      packageIdentityId: 31,
      version: 1,
      components: [{ componentProductId: oldComponentProduct.id === 99 ? 8 : 8, qtyBase: 5 }],
    });
    // Draft PAKET-B tetap mempertahankan komponen 99 & qty 3
    expect(
      (within(form).getByLabelText("Komponen paket PAKET-B #1") as HTMLSelectElement).value,
    ).toBe("99");
    expect((within(form).getByLabelText("Qty dasar #1") as HTMLInputElement).value).toBe("3");

    await user.click(within(form).getByRole("button", { name: "Simpan komposisi PAKET-B" }));
    await waitFor(() =>
      expect(createPackageComposition).toHaveBeenCalledWith(32, [
        { componentProductId: 99, qtyBase: 3 },
      ]),
    );
  });
});
