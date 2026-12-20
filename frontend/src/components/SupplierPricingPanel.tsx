import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type {
  CatalogProduct,
  PosDataSource,
  PurchasePriceHistoryEntryDto,
  Role,
  SupplierQuotationComparisonResult,
  SupplierQuotationDto,
  SupplierSummary,
} from "../api/types";
import { formatRupiah } from "../domain/money";
import { Button } from "./Button";
import { StatusMessage } from "./StatusMessage";

export interface PurchasePriceChangeAlert {
  key: string;
  supplierId: number;
  supplierName: string;
  productId: number;
  sku: string;
  productName: string;
  unitCode: string;
  previousPriceRp: number;
  newPriceRp: number;
  deltaRp: number;
  previousAtMs: number;
  latestAtMs: number;
  receiptKey: string;
}

/**
 * Hitung pengingat perubahan harga beli aktual per (supplierId, productId, unitCode).
 * - Hanya memakai snapshot biaya valid (`costRecorded && purchasePriceRp !== null`).
 * - Di-dedupe: maksimal 1 pengingat terbaru per kombinasi supplier/produk/satuan.
 * - Tidak mengubah harga jual atau HPP otomatis.
 */
export function buildPurchasePriceChangeAlerts(
  history: PurchasePriceHistoryEntryDto[],
): PurchasePriceChangeAlert[] {
  if (!Array.isArray(history)) return [];
  const grouped = new Map<string, PurchasePriceHistoryEntryDto[]>();
  for (const row of history) {
    if (!row.costRecorded || row.purchasePriceRp === null) continue;
    const key = `${row.supplierId}:${row.productId}:${row.unitCode}`;
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(row);
    } else {
      grouped.set(key, [row]);
    }
  }

  const alerts: PurchasePriceChangeAlert[] = [];
  for (const [key, entries] of grouped.entries()) {
    if (entries.length < 2) continue;
    entries.sort((a, b) => b.committedAtMs - a.committedAtMs || b.receiptItemId - a.receiptItemId);
    const latest = entries[0]!;
    const previous = entries[1]!;
    if (
      latest.purchasePriceRp === null ||
      previous.purchasePriceRp === null ||
      latest.purchasePriceRp === previous.purchasePriceRp
    ) {
      continue;
    }
    alerts.push({
      key,
      supplierId: latest.supplierId,
      supplierName: latest.supplierName,
      productId: latest.productId,
      sku: latest.sku,
      productName: latest.productName,
      unitCode: latest.unitCode,
      previousPriceRp: previous.purchasePriceRp,
      newPriceRp: latest.purchasePriceRp,
      deltaRp: latest.purchasePriceRp - previous.purchasePriceRp,
      previousAtMs: previous.committedAtMs,
      latestAtMs: latest.committedAtMs,
      receiptKey: latest.receiptKey,
    });
  }

  return alerts.sort((a, b) => b.latestAtMs - a.latestAtMs);
}

export interface SupplierPricingPanelProps {
  dataSource: PosDataSource;
  suppliers: SupplierSummary[];
  products: CatalogProduct[];
  currentRole: Role;
  onSessionExpired: () => void;
  title?: string;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

function formatDateIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function parseDateMs(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Date.parse(trimmed);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function SupplierPricingPanel({
  dataSource,
  suppliers,
  products,
  currentRole,
  onSessionExpired,
  title = "Penawaran, Riwayat Harga Beli & Pengingat Supplier (Kandidat V2-WP-022)",
}: SupplierPricingPanelProps) {
  const baseId = useId();
  const isAdmin = currentRole === "ADMIN";
  const hasRecordQuote = typeof dataSource.recordSupplierQuotation === "function";
  const hasQuoteHistory = typeof dataSource.listSupplierQuotationHistory === "function";
  const hasCompareQuotes = typeof dataSource.compareSupplierQuotations === "function";
  const hasPriceHistory = typeof dataSource.listPurchasePriceHistory === "function";
  const missingCapabilities: string[] = [];
  if (!hasRecordQuote) missingCapabilities.push("recordSupplierQuotation");
  if (!hasQuoteHistory) missingCapabilities.push("listSupplierQuotationHistory");
  if (!hasCompareQuotes) missingCapabilities.push("compareSupplierQuotations");
  if (!hasPriceHistory) missingCapabilities.push("listPurchasePriceHistory");

  const compareGenRef = useRef(0);
  const quotesGenRef = useRef(0);
  const historyGenRef = useRef(0);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // V2-TASK-056: Catat penawaran supplier
  const [quoteSupplierId, setQuoteSupplierId] = useState<string>(() =>
    suppliers[0] ? String(suppliers[0].id) : "",
  );
  const [quoteProductId, setQuoteProductId] = useState<string>(() =>
    products[0] ? String(products[0].id) : "",
  );
  const [quoteUnitCode, setQuoteUnitCode] = useState("PCS");
  const [quotePriceRp, setQuotePriceRp] = useState("");
  const [quoteDate, setQuoteDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [quoteValidUntil, setQuoteValidUntil] = useState("");
  const [quoteNote, setQuoteNote] = useState("");

  // V2-TASK-056: Perbandingan penawaran (satuan & tanggal setara)
  const [cmpProductId, setCmpProductId] = useState<string>(() =>
    products[0] ? String(products[0].id) : "",
  );
  const [cmpUnitCode, setCmpUnitCode] = useState("PCS");
  const [cmpAsOfDate, setCmpAsOfDate] = useState("");
  const [cmpFromDate, setCmpFromDate] = useState("");
  const [cmpLoading, setCmpLoading] = useState(false);
  const [cmpResult, setCmpResult] = useState<SupplierQuotationComparisonResult | null>(null);
  const [quotationHistory, setQuotationHistory] = useState<SupplierQuotationDto[]>([]);
  const [quotesLoading, setQuotesLoading] = useState(false);

  // V2-TASK-058 & V2-TASK-148: Riwayat harga beli aktual & pengingat perubahan harga
  const [histSupplierId, setHistSupplierId] = useState("");
  const [histProductId, setHistProductId] = useState("");
  const [histUnitCode, setHistUnitCode] = useState("BASE");
  const [histFromDate, setHistFromDate] = useState("");
  const [histToDate, setHistToDate] = useState("");
  const [histLoading, setHistLoading] = useState(false);
  const [priceHistory, setPriceHistory] = useState<PurchasePriceHistoryEntryDto[]>([]);

  const cmpSelectionRef = useRef({
    productId: cmpProductId,
    unitCode: cmpUnitCode,
    asOfDate: cmpAsOfDate,
    fromDate: cmpFromDate,
  });
  useEffect(() => {
    cmpSelectionRef.current = {
      productId: cmpProductId,
      unitCode: cmpUnitCode,
      asOfDate: cmpAsOfDate,
      fromDate: cmpFromDate,
    };
  }, [cmpProductId, cmpUnitCode, cmpAsOfDate, cmpFromDate]);

  function invalidateComparison() {
    compareGenRef.current += 1;
    setCmpResult(null);
    setCmpLoading(false);
  }

  useEffect(() => {
    if (!quoteSupplierId && suppliers[0]) setQuoteSupplierId(String(suppliers[0].id));
  }, [suppliers, quoteSupplierId]);

  useEffect(() => {
    if (!quoteProductId && products[0]) setQuoteProductId(String(products[0].id));
    if (!cmpProductId && products[0]) setCmpProductId(String(products[0].id));
  }, [products, quoteProductId, cmpProductId]);

  const handleApiError = useCallback(
    (error: unknown, fallback: string) => {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(error, fallback));
    },
    [onSessionExpired],
  );

  const loadPriceHistory = useCallback(
    async (overrides?: {
      supplierId?: string;
      productId?: string;
      unitCode?: string;
      fromDate?: string;
      toDate?: string;
    }) => {
      if (!isAdmin || typeof dataSource.listPurchasePriceHistory !== "function") {
        setHistLoading(false);
        return;
      }
      const gen = ++historyGenRef.current;
      const supVal = overrides?.supplierId ?? histSupplierId;
      const prodVal = overrides?.productId ?? histProductId;
      const unitVal = overrides?.unitCode ?? histUnitCode;
      const fromVal = overrides?.fromDate ?? histFromDate;
      const toVal = overrides?.toDate ?? histToDate;

      setHistLoading(true);
      setPriceHistory([]);
      setErrorMsg(null);
      try {
        const rows = await dataSource.listPurchasePriceHistory({
          supplierId: supVal ? Number(supVal) : undefined,
          productId: prodVal ? Number(prodVal) : undefined,
          unitCode: unitVal.trim() || undefined,
          fromMs: parseDateMs(fromVal),
          toMs: parseDateMs(toVal),
        });
        if (historyGenRef.current !== gen) return;
        setPriceHistory(rows);
      } catch (error) {
        if (historyGenRef.current !== gen) return;
        handleApiError(error, "Gagal memuat riwayat harga beli.");
      } finally {
        if (historyGenRef.current === gen) {
          setHistLoading(false);
        }
      }
    },
    [
      dataSource,
      handleApiError,
      histFromDate,
      histProductId,
      histSupplierId,
      histToDate,
      histUnitCode,
      isAdmin,
    ],
  );

  const loadQuotationHistory = useCallback(
    async (productIdStr?: string, unitCodeStr?: string) => {
      if (!isAdmin || typeof dataSource.listSupplierQuotationHistory !== "function") {
        setQuotesLoading(false);
        return;
      }
      const gen = ++quotesGenRef.current;
      const pVal = productIdStr ?? cmpProductId;
      const uVal = unitCodeStr ?? cmpUnitCode;
      setQuotesLoading(true);
      setQuotationHistory([]);
      try {
        const rows = await dataSource.listSupplierQuotationHistory({
          productId: pVal ? Number(pVal) : undefined,
          unitCode: uVal.trim() || undefined,
        });
        if (quotesGenRef.current !== gen) return;
        setQuotationHistory(rows);
      } catch (error) {
        if (quotesGenRef.current !== gen) return;
        handleApiError(error, "Gagal memuat histori penawaran supplier.");
      } finally {
        if (quotesGenRef.current === gen) {
          setQuotesLoading(false);
        }
      }
    },
    [cmpProductId, cmpUnitCode, dataSource, handleApiError, isAdmin],
  );

  const runComparison = useCallback(
    async (overrides?: { productId?: string; unitCode?: string; asOfDate?: string; fromDate?: string }) => {
      if (!isAdmin || typeof dataSource.compareSupplierQuotations !== "function") {
        setCmpLoading(false);
        return;
      }
      const pVal = overrides?.productId ?? cmpProductId;
      const uVal = (overrides?.unitCode ?? cmpUnitCode).trim();
      if (!pVal || !uVal) {
        compareGenRef.current += 1;
        setCmpResult(null);
        setCmpLoading(false);
        return;
      }
      const gen = ++compareGenRef.current;
      setCmpLoading(true);
      setCmpResult(null);
      setErrorMsg(null);
      try {
        const result = await dataSource.compareSupplierQuotations({
          productId: Number(pVal),
          unitCode: uVal,
          asOfMs: parseDateMs(overrides?.asOfDate ?? cmpAsOfDate),
          fromMs: parseDateMs(overrides?.fromDate ?? cmpFromDate),
        });
        if (compareGenRef.current !== gen) return;
        setCmpResult(result);
      } catch (error) {
        if (compareGenRef.current !== gen) return;
        handleApiError(error, "Gagal membandingkan penawaran supplier.");
      } finally {
        if (compareGenRef.current === gen) {
          setCmpLoading(false);
        }
      }
    },
    [cmpAsOfDate, cmpFromDate, cmpProductId, cmpUnitCode, dataSource, handleApiError, isAdmin],
  );

  useEffect(() => {
    if (!isAdmin) return;
    void loadPriceHistory();
    void loadQuotationHistory();
  }, [isAdmin, loadPriceHistory, loadQuotationHistory]);

  async function handleRecordQuotation(event: FormEvent) {
    event.preventDefault();
    if (!isAdmin) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (typeof dataSource.recordSupplierQuotation !== "function") {
      setErrorMsg("Kontrak pencatatan penawaran supplier belum tersedia.");
      return;
    }
    const quotedAtMs = parseDateMs(quoteDate);
    if (!quoteSupplierId || !quoteProductId || !quoteUnitCode.trim() || quotedAtMs === undefined) {
      setErrorMsg("Supplier, produk, satuan, dan tanggal penawaran wajib diisi valid.");
      return;
    }
    const rawQuotePrice = quotePriceRp.trim();
    if (rawQuotePrice.length === 0) {
      setErrorMsg("Harga penawaran wajib diisi (0 diperbolehkan bila eksplisit).");
      return;
    }
    const quotedPriceRp = Number(rawQuotePrice);
    if (!Number.isSafeInteger(quotedPriceRp) || quotedPriceRp < 0) {
      setErrorMsg("Harga penawaran wajib bilangan bulat non-negatif.");
      return;
    }
    const validUntilMs = quoteValidUntil.trim() ? parseDateMs(quoteValidUntil) : undefined;
    setBusyAction("record-quote");
    try {
      const created = await dataSource.recordSupplierQuotation({
        supplierId: Number(quoteSupplierId),
        productId: Number(quoteProductId),
        unitCode: quoteUnitCode.trim().toUpperCase(),
        quotedPriceRp,
        quotedAtMs,
        validUntilMs: validUntilMs ?? null,
        note: quoteNote.trim() || null,
      });
      setQuotePriceRp("");
      setQuoteNote("");
      setSuccessMsg(
        `Penawaran ${created.supplierName} (${created.unitCode}: ${formatRupiah(created.quotedPriceRp)}) tercatat sebagai referensi penawaran (bukan HPP aktual).`,
      );
      const activeCmp = cmpSelectionRef.current;
      void loadQuotationHistory(activeCmp.productId, activeCmp.unitCode);
      if (
        activeCmp.productId === String(created.productId) &&
        activeCmp.unitCode.trim().toUpperCase() === created.unitCode
      ) {
        void runComparison({
          productId: activeCmp.productId,
          unitCode: activeCmp.unitCode,
          asOfDate: activeCmp.asOfDate,
          fromDate: activeCmp.fromDate,
        });
      }
    } catch (error) {
      handleApiError(error, "Gagal mencatat penawaran supplier.");
    } finally {
      setBusyAction(null);
    }
  }

  const priceChangeAlerts = useMemo(
    () => buildPurchasePriceChangeAlerts(priceHistory),
    [priceHistory],
  );

  return (
    <section aria-label="Riwayat dan Perbandingan Harga Supplier Kandidat" className="admin-stack">
      <div className="admin-card">
        <div className="admin-card__header">
          <div>
            <h2 className="admin-card__title">{title}</h2>
            <p className="admin-card__desc">
              Satu sumber query untuk perbandingan penawaran (bukan HPP), riwayat harga beli aktual, dan pengingat perubahan harga.
            </p>
          </div>
        </div>
        <StatusMessage
          tone="warning"
          text="Mode Kandidat V2-WP-022: BIZ-04, BIZ-05, BIZ-06, dan BIZ-08 masih PENDING. Penawaran dan notifikasi tidak mengubah HPP atau harga jual otomatis."
        />
        {!isAdmin && (
          <div style={{ marginTop: "8px" }}>
            <StatusMessage
              tone="info"
              text="Akses terbatas: pencatatan penawaran, perbandingan harga, dan riwayat biaya pembelian hanya untuk ADMIN."
            />
          </div>
        )}
        {isAdmin && missingCapabilities.length > 0 && (
          <div style={{ marginTop: "8px" }}>
            <StatusMessage
              tone="warning"
              text={`Kontrak belum tersedia pada data source ini: ${missingCapabilities.join(", ")}. Kontrol terkait dinonaktifkan.`}
            />
          </div>
        )}
        {errorMsg && (
          <div style={{ marginTop: "8px" }}>
            <StatusMessage tone="danger" text={errorMsg} />
          </div>
        )}
        {successMsg && (
          <div style={{ marginTop: "8px" }}>
            <StatusMessage tone="success" text={successMsg} />
          </div>
        )}
      </div>

      {isAdmin && (
        <>
          {/* V2-TASK-056: Catat & Bandingkan Penawaran Supplier */}
          <div className="admin-card">
            <h3 className="admin-card__title">1. Perbandingan Penawaran Supplier (Bukan HPP Aktual)</h3>
            <form onSubmit={handleRecordQuotation} noValidate style={{ display: "grid", gap: "10px", marginTop: "8px" }}>
              <div className="search__row">
                <div>
                  <label htmlFor={`${baseId}-q-sup`} className="field-label">Supplier Penawaran</label>
                  <select
                    id={`${baseId}-q-sup`}
                    className="input"
                    value={quoteSupplierId}
                    onChange={(e) => setQuoteSupplierId(e.target.value)}
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={String(s.id)}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${baseId}-q-prod`} className="field-label">Produk Penawaran</label>
                  <select
                    id={`${baseId}-q-prod`}
                    className="input"
                    value={quoteProductId}
                    onChange={(e) => setQuoteProductId(e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={String(p.id)}>{p.sku} — {p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${baseId}-q-unit`} className="field-label">Satuan Penawaran</label>
                  <input
                    id={`${baseId}-q-unit`}
                    className="input"
                    type="text"
                    value={quoteUnitCode}
                    onChange={(e) => setQuoteUnitCode(e.target.value)}
                    placeholder="PCS / BOX"
                  />
                </div>
                <div>
                  <label htmlFor={`${baseId}-q-price`} className="field-label">Harga Penawaran (Rp)</label>
                  <input
                    id={`${baseId}-q-price`}
                    className="input"
                    type="number"
                    min={0}
                    value={quotePriceRp}
                    onChange={(e) => setQuotePriceRp(e.target.value)}
                  />
                </div>
              </div>
              <div className="search__row" style={{ alignItems: "flex-end" }}>
                <div>
                  <label htmlFor={`${baseId}-q-date`} className="field-label">Tanggal Penawaran</label>
                  <input
                    id={`${baseId}-q-date`}
                    className="input"
                    type="date"
                    value={quoteDate}
                    onChange={(e) => setQuoteDate(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor={`${baseId}-q-valid`} className="field-label">Berlaku Sampai (opsional)</label>
                  <input
                    id={`${baseId}-q-valid`}
                    className="input"
                    type="date"
                    value={quoteValidUntil}
                    onChange={(e) => setQuoteValidUntil(e.target.value)}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label htmlFor={`${baseId}-q-note`} className="field-label">Catatan (opsional)</label>
                  <input
                    id={`${baseId}-q-note`}
                    className="input"
                    type="text"
                    value={quoteNote}
                    onChange={(e) => setQuoteNote(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="primary" disabled={busyAction !== null || !hasRecordQuote}>
                  Catat Penawaran Supplier
                </Button>
              </div>
            </form>

            <div className="search__row" style={{ alignItems: "flex-end", marginTop: "14px" }}>
              <div>
                <label htmlFor={`${baseId}-c-prod`} className="field-label">Produk Perbandingan</label>
                <select
                  id={`${baseId}-c-prod`}
                  className="input"
                  value={cmpProductId}
                  onChange={(e) => {
                    const nextProd = e.target.value;
                    setCmpProductId(nextProd);
                    invalidateComparison();
                  }}
                >
                  {products.map((p) => (
                    <option key={p.id} value={String(p.id)}>{p.sku} — {p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-c-unit`} className="field-label">Satuan Setara</label>
                <input
                  id={`${baseId}-c-unit`}
                  className="input"
                  type="text"
                  value={cmpUnitCode}
                  onChange={(e) => {
                    const nextUnit = e.target.value;
                    setCmpUnitCode(nextUnit);
                    invalidateComparison();
                  }}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-c-asof`} className="field-label">Tanggal Acuan</label>
                <input
                  id={`${baseId}-c-asof`}
                  className="input"
                  type="date"
                  value={cmpAsOfDate}
                  onChange={(e) => {
                    setCmpAsOfDate(e.target.value);
                    invalidateComparison();
                  }}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-c-from`} className="field-label">Sejak (opsional)</label>
                <input
                  id={`${baseId}-c-from`}
                  className="input"
                  type="date"
                  value={cmpFromDate}
                  onChange={(e) => {
                    setCmpFromDate(e.target.value);
                    invalidateComparison();
                  }}
                />
              </div>
              <Button type="button" variant="secondary" disabled={cmpLoading || !hasCompareQuotes} onClick={() => void runComparison()}>
                Bandingkan Penawaran
              </Button>
            </div>

            {cmpLoading && <p className="muted" style={{ marginTop: "8px" }}>Memuat perbandingan penawaran…</p>}
            {cmpResult && (
              <div style={{ marginTop: "10px" }} data-testid="quotation-comparison-result">
                <p>
                  <strong>Basis: Penawaran (bukan HPP aktual)</strong> · Produk: {cmpResult.productSku} — {cmpResult.productName} · Satuan: {cmpResult.unitCode} · Acuan: {formatDateIso(cmpResult.asOfMs)}
                </p>
                {cmpResult.quotes.length === 0 ? (
                  <p className="muted">Tidak ada penawaran aktif pada satuan dan tanggal acuan ini.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="table" aria-label="Hasil perbandingan penawaran supplier">
                      <thead>
                        <tr>
                          <th scope="col">Supplier</th>
                          <th scope="col">Harga Penawaran</th>
                          <th scope="col">Tanggal Penawaran</th>
                          <th scope="col">Selisih dari Terendah</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cmpResult.quotes.map((q) => (
                          <tr key={q.quotationId}>
                            <td>{q.supplierName}</td>
                            <td>{formatRupiah(q.quotedPriceRp)}</td>
                            <td>{formatDateIso(q.quotedAtMs)}</td>
                            <td>{formatRupiah(q.priceDiffFromLowestRp)}</td>
                            <td>{q.isLowest ? "Terendah" : "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {quotesLoading ? (
              <p className="muted" style={{ marginTop: "8px" }}>Memuat histori penawaran…</p>
            ) : quotationHistory.length > 0 ? (
              <div className="table-wrap" style={{ marginTop: "10px" }}>
                <table className="table" aria-label="Histori penawaran supplier">
                  <thead>
                    <tr>
                      <th scope="col">Tanggal Penawaran</th>
                      <th scope="col">Supplier</th>
                      <th scope="col">Produk</th>
                      <th scope="col">Satuan</th>
                      <th scope="col">Harga Penawaran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotationHistory.map((row) => (
                      <tr key={row.id}>
                        <td>{formatDateIso(row.quotedAtMs)}</td>
                        <td>{row.supplierName}</td>
                        <td>{row.productSku} — {row.productName}</td>
                        <td>{row.unitCode}</td>
                        <td>{formatRupiah(row.quotedPriceRp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>

          {/* V2-TASK-058: Riwayat Harga Beli Aktual */}
          <div className="admin-card">
            <h3 className="admin-card__title">2. Riwayat Harga Beli Aktual (Snapshot Penerimaan)</h3>
            <div className="search__row" style={{ alignItems: "flex-end", marginTop: "8px" }}>
              <div>
                <label htmlFor={`${baseId}-h-sup`} className="field-label">Filter Supplier Histori</label>
                <select
                  id={`${baseId}-h-sup`}
                  className="input"
                  value={histSupplierId}
                  onChange={(e) => {
                    setHistSupplierId(e.target.value);
                  }}
                >
                  <option value="">Semua supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={String(s.id)}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-h-prod`} className="field-label">Filter Produk Histori</label>
                <select
                  id={`${baseId}-h-prod`}
                  className="input"
                  value={histProductId}
                  onChange={(e) => {
                    setHistProductId(e.target.value);
                  }}
                >
                  <option value="">Semua produk</option>
                  {products.map((p) => (
                    <option key={p.id} value={String(p.id)}>{p.sku} — {p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-h-unit`} className="field-label">Filter Satuan Histori</label>
                <input
                  id={`${baseId}-h-unit`}
                  className="input"
                  type="text"
                  value={histUnitCode}
                  onChange={(e) => {
                    setHistUnitCode(e.target.value);
                  }}
                  placeholder="BASE"
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-h-from`} className="field-label">Dari Tanggal</label>
                <input
                  id={`${baseId}-h-from`}
                  className="input"
                  type="date"
                  value={histFromDate}
                  onChange={(e) => {
                    setHistFromDate(e.target.value);
                  }}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-h-to`} className="field-label">Sampai Tanggal</label>
                <input
                  id={`${baseId}-h-to`}
                  className="input"
                  type="date"
                  value={histToDate}
                  onChange={(e) => {
                    setHistToDate(e.target.value);
                  }}
                />
              </div>
              <Button type="button" variant="secondary" disabled={histLoading || !hasPriceHistory} onClick={() => void loadPriceHistory()}>
                Muat Riwayat Harga Beli
              </Button>
            </div>

            {!hasPriceHistory ? (
              <p className="muted" style={{ marginTop: "8px" }}>
                Kontrak riwayat harga beli (listPurchasePriceHistory) tidak tersedia pada data source ini.
              </p>
            ) : histLoading ? (
              <p className="muted" style={{ marginTop: "8px" }}>Memuat riwayat harga beli…</p>
            ) : priceHistory.length === 0 ? (
              <p className="muted" style={{ marginTop: "8px" }}>Belum ada riwayat harga beli untuk filter ini.</p>
            ) : (
              <div className="table-wrap" style={{ marginTop: "10px" }}>
                <table className="table" aria-label="Riwayat harga beli aktual">
                  <thead>
                    <tr>
                      <th scope="col">Tanggal</th>
                      <th scope="col">Receipt Key</th>
                      <th scope="col">Supplier</th>
                      <th scope="col">Produk</th>
                      <th scope="col">Satuan</th>
                      <th scope="col">Qty</th>
                      <th scope="col">Harga Beli</th>
                      <th scope="col">Petugas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {priceHistory.map((row) => (
                      <tr key={row.receiptItemId}>
                        <td>{formatDateIso(row.committedAtMs)}</td>
                        <td>{row.receiptKey}</td>
                        <td>{row.supplierName}</td>
                        <td>{row.sku} — {row.productName}</td>
                        <td>{row.unitCode}</td>
                        <td>{row.quantity}</td>
                        <td>{row.costRecorded && row.purchasePriceRp !== null ? formatRupiah(row.purchasePriceRp) : "N/A"}</td>
                        <td>{row.receivedByUsername}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* V2-TASK-148: Notifikasi Perubahan Harga Beli (Deduped, Tidak Auto-Update) */}
          <div className="admin-card">
            <h3 className="admin-card__title">3. Notifikasi Perubahan Harga Beli (Tinjau Admin — Tidak Auto-Update)</h3>
            {priceChangeAlerts.length === 0 ? (
              <p className="muted" style={{ marginTop: "8px" }}>Belum ada notifikasi perubahan harga beli.</p>
            ) : (
              <div className="table-wrap" style={{ marginTop: "8px" }} data-testid="price-change-alerts">
                <table className="table" aria-label="Notifikasi perubahan harga beli">
                  <thead>
                    <tr>
                      <th scope="col">Supplier</th>
                      <th scope="col">Produk</th>
                      <th scope="col">Satuan</th>
                      <th scope="col">Harga Lama</th>
                      <th scope="col">Harga Baru</th>
                      <th scope="col">Selisih</th>
                      <th scope="col">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {priceChangeAlerts.map((alert) => (
                      <tr key={alert.key}>
                        <td>{alert.supplierName}</td>
                        <td>{alert.sku} — {alert.productName}</td>
                        <td>{alert.unitCode}</td>
                        <td>{formatRupiah(alert.previousPriceRp)}</td>
                        <td>{formatRupiah(alert.newPriceRp)}</td>
                        <td>{alert.deltaRp > 0 ? `+${formatRupiah(alert.deltaRp)}` : formatRupiah(alert.deltaRp)}</td>
                        <td>{formatDateIso(alert.latestAtMs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
