import { useCallback, useEffect, useState } from "react";
import { listAllCatalogProducts } from "../api/catalogLoader";
import { ApiError } from "../api/errors";
import type {
  CatalogProduct,
  PosDataSource,
  PurchasePriceHistoryEntryDto,
  SessionUser,
} from "../api/types";
import { Button } from "../components/Button";
import { MoneyText } from "../components/MoneyText";
import { PricingCandidatePanel } from "../components/PricingCandidatePanel";
import { StatusMessage } from "../components/StatusMessage";

interface PricingPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function PricingPage({ dataSource, currentUser, onSessionExpired }: PricingPageProps) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [history, setHistory] = useState<PurchasePriceHistoryEntryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    setHistoryError(null);
    try {
      const prodRows = await listAllCatalogProducts(dataSource);
      setProducts(prodRows);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Data barang untuk harga gagal dimuat."));
    }

    if (dataSource.listPurchasePriceHistory) {
      try {
        const histRows = await dataSource.listPurchasePriceHistory({ limit: 50 });
        setHistory(histRows);
      } catch (failure: unknown) {
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setHistory([]);
        setHistoryError(getErrorText(failure, "Riwayat harga beli gagal dimuat."));
      }
    }
    setLoading(false);
  }, [dataSource, onSessionExpired]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div className="stack">
      <section className="panel" aria-labelledby="pricing-page-title" aria-busy={loading}>
        <h1 id="pricing-page-title" className="page-title">
          Harga, Usulan &amp; Pajak
        </h1>
        <p className="muted">
          Kelola usulan perubahan harga, persetujuan, perlakuan pajak, dan tinjau riwayat harga beli
          dari penerimaan barang.
        </p>
        {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
        <div className="report-toolbar">
          <Button type="button" variant="secondary" disabled={loading} onClick={() => void loadAll()}>
            {loading ? "Memuat..." : "Muat Ulang Data Harga"}
          </Button>
        </div>
      </section>

      <PricingCandidatePanel
        dataSource={dataSource}
        products={products}
        isReadOnly={false}
        currentRole={currentUser.role}
        onSessionExpired={onSessionExpired}
        onReloadProducts={loadAll}
      />

      <section className="panel" aria-labelledby="price-history-title">
        <h2 id="price-history-title" className="section-title">
          Riwayat Harga Beli (Penerimaan)
        </h2>
        {historyError && <StatusMessage tone="warning" text={historyError} />}
        {!loading && !historyError && history.length === 0 && (
          <p className="muted">Belum ada riwayat harga beli yang tercatat.</p>
        )}
        {history.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Supplier</th>
                  <th>Barang</th>
                  <th>Satuan</th>
                  <th>Harga Beli</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.receiptItemId}>
                    <td>{new Date(h.committedAtMs).toLocaleDateString("id-ID")}</td>
                    <td>{h.supplierName}</td>
                    <td>{h.productName}</td>
                    <td>{h.unitCode}</td>
                    <td>
                      {h.purchasePriceRp !== null ? (
                        <MoneyText amountRp={h.purchasePriceRp} />
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
