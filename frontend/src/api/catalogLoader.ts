import type { CatalogProduct, PosDataSource } from "./types";

/**
 * Muat seluruh halaman katalog (batas per halaman 100) agar dropdown/pemilih
 * tidak terpotong pada 20 produk pertama.
 */
export async function listAllCatalogProducts(
  dataSource: PosDataSource,
  includeInactive = false,
): Promise<CatalogProduct[]> {
  const pageSize = 100;
  const all: CatalogProduct[] = [];
  let offset = 0;
  while (true) {
    const page = await dataSource.listCatalogProducts({
      includeInactive,
      limit: pageSize,
      offset,
    });
    all.push(...page);
    if (page.length < pageSize) break;
    offset += pageSize;
  }
  return all;
}
