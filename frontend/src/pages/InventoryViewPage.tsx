import { useEffect, useState } from "react";
import { ApiError } from "../api/errors";
import type { PosDataSource, ProductSummary } from "../api/types";
import { Button } from "../components/Button";
import { MoneyText } from "../components/MoneyText";
import { StatusMessage } from "../components/StatusMessage";
import { StockBadge } from "../components/StockBadge";

interface InventoryViewPageProps {
  dataSource: PosDataSource;
  onSessionExpired: () => void;
}

/**
 * Inventaris dibaca saja untuk Kru Stok (WP-016). Memakai endpoint katalog yang
 * sudah diizinkan backend untuk pembacaan; tidak ada tombol mutasi stok,
 * tidak membuka izin koreksi ADMIN.
 */
export function InventoryViewPage({ dataSource, onSessionExpired }: InventoryViewPageProps) {
  const [products, setProducts] = useState<ProductSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    dataSource
      .listProducts()
      .then((rows) => {
        if (!active) return;
        setProducts(rows);
      })
      .catch((failure: unknown) => {
        if (!active) return;
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setError(failure instanceof ApiError ? failure.message : "Data inventaris gagal dimuat.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dataSource, onSessionExpired, reloadKey]);

  return (
    <section className="panel" aria-labelledby="inventory-title" aria-busy={isLoading}>
      <h1 id="inventory-title" className="page-title">
        Inventaris <span className="chip chip--warning">Hanya lihat</span>
      </h1>
      <p className="muted">
        Menampilkan barang dan stok dari backend lokal. Untuk mengubah stok, gunakan alur
        penerimaan yang tersedia sesuai izin backend.
      </p>
      <div className="report-toolbar">
        <Button variant="secondary" disabled={isLoading} onClick={() => setReloadKey((n) => n + 1)}>
          {isLoading ? "Memuat…" : "Muat ulang"}
        </Button>
      </div>
      {error && <StatusMessage tone="danger" text={error} />}
      {!error && products && products.length === 0 && (
        <p className="muted">Belum ada barang pada inventaris.</p>
      )}
      {!error && products && products.length > 0 && (
        <div className="table-wrap">
          <table className="table" aria-label="Inventaris barang">
            <thead>
              <tr>
                <th scope="col">Barang</th>
                <th scope="col">SKU</th>
                <th scope="col" className="num">Harga</th>
                <th scope="col" className="num">Stok</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td><code>{product.sku}</code></td>
                  <td className="num"><MoneyText amountRp={product.priceRp} /></td>
                  <td className="num">{product.stock}</td>
                  <td><StockBadge stock={product.stock} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
