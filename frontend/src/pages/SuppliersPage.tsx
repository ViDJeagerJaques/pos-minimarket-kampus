import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { listAllCatalogProducts } from "../api/catalogLoader";
import { ApiError } from "../api/errors";
import type {
  CatalogProduct,
  PosDataSource,
  SessionUser,
  SupplierPurchasesDataset,
  SupplierSummary,
} from "../api/types";
import { Button } from "../components/Button";
import { MoneyText } from "../components/MoneyText";
import { StatusMessage } from "../components/StatusMessage";
import { SupplierPricingPanel } from "../components/SupplierPricingPanel";

interface SuppliersPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

function localTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseLocalDateRange(startStr: string, endStr: string): { startMs: number; endMs: number } | null {
  const mStart = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startStr);
  const mEnd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(endStr);
  if (!mStart || !mEnd) return null;
  const startMs = new Date(Number(mStart[1]), Number(mStart[2]) - 1, Number(mStart[3])).getTime();
  const endBaseMs = new Date(Number(mEnd[1]), Number(mEnd[2]) - 1, Number(mEnd[3])).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endBaseMs) || startMs > endBaseMs) return null;
  const endMs = new Date(Number(mEnd[1]), Number(mEnd[2]) - 1, Number(mEnd[3]) + 1).getTime();
  return { startMs, endMs };
}

export function SuppliersPage({ dataSource, currentUser, onSessionExpired }: SuppliersPageProps) {
  const formId = useId();
  const [suppliers, setSuppliers] = useState<SupplierSummary[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [supplierName, setSupplierName] = useState("");
  const [saving, setSaving] = useState(false);
  const supplierDraftRevRef = useRef(0);

  const today = localTodayDate();
  const [purchaseStart, setPurchaseStart] = useState(today);
  const [purchaseEnd, setPurchaseEnd] = useState(today);
  const [purchases, setPurchases] = useState<SupplierPurchasesDataset | null>(null);
  const [purchasesError, setPurchasesError] = useState<string | null>(null);
  const [purchasesLoading, setPurchasesLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [supRows, prodRows] = await Promise.all([
        dataSource.listSuppliers(),
        listAllCatalogProducts(dataSource),
      ]);
      setSuppliers(supRows);
      setProducts(prodRows);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Data supplier gagal dimuat."));
    } finally {
      setLoading(false);
    }
  }, [dataSource, onSessionExpired]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSaveSupplier(event: FormEvent): Promise<void> {
    event.preventDefault();
    const trimmed = supplierName.trim();
    if (!trimmed) {
      setErrorMsg("Nama supplier wajib diisi.");
      return;
    }
    const submitRev = supplierDraftRevRef.current;
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      if (editingId !== null) {
        if (!dataSource.updateSupplier) {
          setErrorMsg("Pembaruan supplier belum tersedia pada sumber data ini.");
          return;
        }
        const updated = await dataSource.updateSupplier(editingId, trimmed);
        setSuccessMsg(`Supplier "${updated.name}" berhasil diperbarui.`);
      } else {
        const created = await dataSource.createSupplier(trimmed);
        setSuccessMsg(`Supplier "${created.name}" berhasil ditambahkan.`);
      }
      if (supplierDraftRevRef.current === submitRev) {
        setEditingId(null);
        setSupplierName("");
      }
      await loadAll();
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Data supplier gagal disimpan."));
    } finally {
      setSaving(false);
    }
  }

  async function handleLoadPurchases(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.getSupplierPurchasesDataset) {
      setPurchasesError("Laporan pembelian supplier belum tersedia pada sumber data ini.");
      return;
    }
    const range = parseLocalDateRange(purchaseStart, purchaseEnd);
    if (!range) {
      setPurchasesError("Rentang tanggal tidak valid (tanggal awal wajib <= tanggal akhir).");
      return;
    }
    setPurchasesLoading(true);
    setPurchasesError(null);
    try {
      const ds = await dataSource.getSupplierPurchasesDataset({
        startMs: range.startMs,
        endMs: range.endMs,
      });
      setPurchases(ds);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setPurchases(null);
      setPurchasesError(getErrorText(failure, "Riwayat pembelian supplier gagal dimuat."));
    } finally {
      setPurchasesLoading(false);
    }
  }

  return (
    <div className="stack">
      <section className="panel" aria-labelledby="suppliers-title" aria-busy={loading}>
        <h1 id="suppliers-title" className="page-title">
          Supplier &amp; Penawaran
        </h1>
        <p className="muted">
          Kelola daftar supplier, catat atau bandingkan penawaran harga beli, dan lihat riwayat
          pembelian per supplier.
        </p>

        {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
        {successMsg && <StatusMessage tone="success" text={successMsg} />}

        <form className="report-toolbar" onSubmit={(e) => void handleSaveSupplier(e)}>
          <label className="field-inline" htmlFor={`${formId}-name`}>
            <span>{editingId !== null ? `Ubah Supplier #${editingId}` : "Nama Supplier Baru"}</span>
            <input
              id={`${formId}-name`}
              type="text"
              value={supplierName}
              onChange={(e) => {
                supplierDraftRevRef.current += 1;
                setSupplierName(e.target.value);
              }}
              placeholder="Contoh: PT Sumber Makmur"
              required
            />
          </label>
          <Button type="submit" disabled={saving}>
            {saving ? "Menyimpan..." : editingId !== null ? "Simpan Perubahan" : "Tambah Supplier"}
          </Button>
          {editingId !== null && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                supplierDraftRevRef.current += 1;
                setEditingId(null);
                setSupplierName("");
              }}
            >
              Batal
            </Button>
          )}
        </form>

        {loading && <p className="muted">Memuat daftar supplier...</p>}
        {!loading && suppliers.length === 0 && (
          <p className="muted">Belum ada supplier yang terdaftar.</p>
        )}
        {!loading && suppliers.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama Supplier</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          supplierDraftRevRef.current += 1;
                          setEditingId(s.id);
                          setSupplierName(s.name);
                          setSuccessMsg(null);
                          setErrorMsg(null);
                        }}
                      >
                        Ubah
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SupplierPricingPanel
        dataSource={dataSource}
        products={products}
        suppliers={suppliers}
        currentRole={currentUser.role}
        onSessionExpired={onSessionExpired}
      />

      <section className="panel" aria-labelledby="supplier-purchases-title">
        <h2 id="supplier-purchases-title" className="section-title">
          Riwayat Pembelian Supplier
        </h2>
        <form className="report-toolbar" onSubmit={(e) => void handleLoadPurchases(e)}>
          <label className="field-inline" htmlFor={`${formId}-start`}>
            <span>Dari Tanggal</span>
            <input
              id={`${formId}-start`}
              type="date"
              value={purchaseStart}
              onChange={(e) => setPurchaseStart(e.target.value)}
            />
          </label>
          <label className="field-inline" htmlFor={`${formId}-end`}>
            <span>Sampai Tanggal</span>
            <input
              id={`${formId}-end`}
              type="date"
              value={purchaseEnd}
              onChange={(e) => setPurchaseEnd(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={purchasesLoading}>
            {purchasesLoading ? "Memuat..." : "Muat Pembelian Supplier"}
          </Button>
        </form>
        {purchasesError && <StatusMessage tone="warning" text={purchasesError} />}
        {purchases && purchases.suppliers.length === 0 && (
          <p className="muted">Belum ada catatan pembelian supplier pada rentang tanggal ini.</p>
        )}
        {purchases && purchases.suppliers.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Jumlah Penerimaan</th>
                  <th>Total Qty</th>
                  <th>Total Diketahui</th>
                  <th>Cakupan Harga</th>
                </tr>
              </thead>
              <tbody>
                {purchases.suppliers.map((row) => (
                  <tr key={row.supplierId}>
                    <td>{row.supplierName}</td>
                    <td>{row.receiptCount}</td>
                    <td>{row.totalUnits}</td>
                    <td><MoneyText amountRp={row.totalKnownPurchaseRp} /></td>
                    <td>
                      {row.coveragePct}% ({row.unpricedItemCount} tanpa harga)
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
