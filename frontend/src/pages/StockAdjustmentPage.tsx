import { useEffect, useRef, useState } from "react";
import { ApiError } from "../api/errors";
import type {
  AdjustmentInput,
  BatchRecordDto,
  OpnameSessionDto,
  PosDataSource,
  ProductStockReport,
  SessionUser,
} from "../api/types";
import {
  IconArrowRight,
  IconCheckCircle,
  IconRefresh,
  IconRotateCcw,
  IconSearch,
  IconSliders,
} from "../components/AdminIcons";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Button } from "../components/Button";
import { StatusMessage } from "../components/StatusMessage";

type Props = { dataSource: PosDataSource; currentUser: SessionUser; onSessionExpired: () => void };

export function StockAdjustmentPage({ dataSource, currentUser, onSessionExpired }: Props) {
  const storageKey = `pos:adjustment:${currentUser.userId}`;
  const [products, setProducts] = useState<ProductStockReport[]>([]);
  const [filterText, setFilterText] = useState("");
  const [selected, setSelected] = useState("");
  const [target, setTarget] = useState("");
  const [reason, setReason] = useState("");
  const [recovery] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return { pending: null, blocked: false };
      const value: unknown = JSON.parse(raw);
      if (typeof value !== "object" || value === null) return { pending: null, blocked: true };
      const item = value as Partial<AdjustmentInput>;
      if (
        typeof item.adjustmentKey !== "string" ||
        !item.adjustmentKey ||
        !Number.isSafeInteger(item.productId) ||
        !Number.isSafeInteger(item.expectedOnHand) ||
        !Number.isSafeInteger(item.targetOnHand) ||
        typeof item.reason !== "string" ||
        !item.reason.trim()
      ) {
        return { pending: null, blocked: true };
      }
      return { pending: item as AdjustmentInput, blocked: false };
    } catch {
      return { pending: null, blocked: true };
    }
  });
  const [pending, setPending] = useState<AdjustmentInput | null>(recovery.pending);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const lock = useRef(false);

  // Kandidat V2-WP-026: pencatatan batch/kedaluwarsa & sesi stock opname ber-watermark
  const [batchHasBatch, setBatchHasBatch] = useState(true);
  const [batchLotCode, setBatchLotCode] = useState("");
  const [batchExpiryDate, setBatchExpiryDate] = useState("");
  const [batchQty, setBatchQty] = useState("");
  const [batchNote, setBatchNote] = useState("");
  const [batches, setBatches] = useState<BatchRecordDto[]>([]);
  const [batchMessage, setBatchMessage] = useState("");
  const [batchBusy, setBatchBusy] = useState(false);

  const [opnameSession, setOpnameSession] = useState<OpnameSessionDto | null>(null);
  const [opnameNote, setOpnameNote] = useState("");
  const [opnameCountQty, setOpnameCountQty] = useState("");
  const [opnameCountReason, setOpnameCountReason] = useState("");
  const [opnameCancelReason, setOpnameCancelReason] = useState("");
  const [opnameMessage, setOpnameMessage] = useState("");
  const [opnameBusy, setOpnameBusy] = useState(false);
  const [opnameStaleConflict, setOpnameStaleConflict] = useState(false);
  const [opnameConfirmApply, setOpnameConfirmApply] = useState(false);
  const [opnameStaleReconfirmed, setOpnameStaleReconfirmed] = useState(false);

  const hasCandidateControls = Boolean(
    dataSource.recordBatch || dataSource.listBatches || dataSource.openOpnameSession,
  );

  async function refreshBatches() {
    if (!dataSource.listBatches) return;
    const rows = await dataSource.listBatches(product ? { productId: product.productId } : undefined);
    setBatches(rows);
  }

  async function handleRecordBatch() {
    if (!dataSource.recordBatch || !product || batchBusy) return;
    const qtyRaw = batchQty.trim();
    if (!/^\d+$/.test(qtyRaw) || !Number.isSafeInteger(Number(qtyRaw))) {
      setBatchMessage("Jumlah batch harus bilangan bulat non-negatif.");
      return;
    }
    if (batchHasBatch && !batchLotCode.trim()) {
      setBatchMessage("Kode batch/lot wajib diisi untuk barang ber-batch.");
      return;
    }
    if (batchExpiryDate.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(batchExpiryDate.trim())) {
      setBatchMessage("Tanggal kedaluwarsa harus berformat YYYY-MM-DD.");
      return;
    }
    setBatchBusy(true);
    setBatchMessage("");
    try {
      const saved = await dataSource.recordBatch({
        batchKey: `batch_${crypto.randomUUID()}`,
        productId: product.productId,
        hasBatch: batchHasBatch,
        lotCode: batchHasBatch ? batchLotCode.trim() : null,
        expiryDate: batchExpiryDate.trim() || null,
        quantity: Number(qtyRaw),
        note: batchNote.trim() || null,
      });
      setBatchMessage(
        `Batch tersimpan (#${saved.id}, kebijakan alokasi: ${saved.allocationPolicy}). Saldo ledger tidak diubah.`,
      );
      setBatchLotCode("");
      setBatchExpiryDate("");
      setBatchQty("");
      setBatchNote("");
      await refreshBatches();
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setBatchMessage(error instanceof ApiError ? error.message : "Gagal mencatat batch.");
    } finally {
      setBatchBusy(false);
    }
  }

  async function handleOpenOpname() {
    if (!dataSource.openOpnameSession || !product || opnameBusy) return;
    setOpnameBusy(true);
    setOpnameMessage("");
    setOpnameStaleConflict(false);
    setOpnameStaleReconfirmed(false);
    try {
      const session = await dataSource.openOpnameSession({
        sessionKey: `opname_${crypto.randomUUID()}`,
        productIds: [product.productId],
        note: opnameNote.trim() || null,
      });
      setOpnameSession(session);
      setOpnameMessage(
        `Sesi ${session.sessionNo} dibuka (DRAFT). Snapshot saldo & watermark tersimpan; ledger belum berubah.`,
      );
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setOpnameMessage(error instanceof ApiError ? error.message : "Gagal membuka sesi opname.");
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleRecordOpnameCount() {
    if (!dataSource.recordOpnameCount || !opnameSession || !opnameSession.items[0] || opnameBusy) {
      return;
    }
    const rawQty = opnameCountQty.trim();
    if (!/^\d+$/.test(rawQty) || !Number.isSafeInteger(Number(rawQty))) {
      setOpnameMessage("Hasil hitung fisik harus bilangan bulat non-negatif.");
      return;
    }
    setOpnameBusy(true);
    setOpnameMessage("");
    try {
      const updated = await dataSource.recordOpnameCount({
        sessionId: opnameSession.id,
        productId: opnameSession.items[0].productId,
        countedOnHand: Number(rawQty),
        reason: opnameCountReason.trim() || null,
      });
      setOpnameSession(updated);
      setOpnameMessage("Hasil hitung fisik tersimpan di draft. Ledger stok belum berubah.");
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setOpnameMessage(error instanceof ApiError ? error.message : "Gagal mencatat hitung fisik.");
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleSubmitOpname() {
    if (!dataSource.submitOpnameSession || !opnameSession || opnameBusy) return;
    setOpnameBusy(true);
    setOpnameMessage("");
    try {
      const updated = await dataSource.submitOpnameSession(opnameSession.id);
      setOpnameSession(updated);
      setOpnameMessage("Sesi opname diajukan untuk review (SUBMITTED). Ledger belum berubah.");
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setOpnameMessage(error instanceof ApiError ? error.message : "Gagal mengajukan sesi opname.");
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleApproveOpname() {
    if (!dataSource.approveOpnameSession || !opnameSession || opnameBusy) return;
    setOpnameBusy(true);
    setOpnameMessage("");
    try {
      const updated = await dataSource.approveOpnameSession(opnameSession.id);
      setOpnameSession(updated);
      setOpnameStaleConflict(false);
      setOpnameStaleReconfirmed(false);
      setOpnameMessage("Sesi opname disetujui (APPROVED). Siap diterapkan setelah konfirmasi akhir.");
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
      } else if (error instanceof ApiError && error.status === 409) {
        setOpnameStaleConflict(true);
        setOpnameStaleReconfirmed(false);
        setOpnameMessage(
          `Selisih stale terdeteksi: ${error.message} Periksa ulang saldo terbaru dan konfirmasi ulang sebelum melanjutkan.`,
        );
        try {
          await load();
        } catch {
          // pertahankan pesan konflik utama
        }
      } else {
        setOpnameMessage(error instanceof ApiError ? error.message : "Gagal menyetujui sesi opname.");
      }
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleApplyOpname() {
    if (!dataSource.applyOpnameSession || !opnameSession || opnameBusy) return;
    if (opnameStaleConflict && !opnameStaleReconfirmed) {
      setOpnameMessage(
        "Selisih stale harus ditinjau dan dikonfirmasi ulang sebelum menerapkan koreksi opname.",
      );
      return;
    }
    setOpnameBusy(true);
    setOpnameMessage("");
    try {
      const result = await dataSource.applyOpnameSession({
        sessionId: opnameSession.id,
        applyKey: `apply_${crypto.randomUUID()}`,
      });
      setOpnameSession(result.session);
      setOpnameStaleConflict(false);
      setOpnameStaleReconfirmed(false);
      setOpnameMessage(
        `Sesi ${result.session.sessionNo} diterapkan ke ledger (${result.appliedMovements.length} penyesuaian).`,
      );
      try {
        await load();
      } catch {
        // biarkan hasil apply tampil
      }
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
      } else if (error instanceof ApiError && error.status === 409) {
        setOpnameStaleConflict(true);
        setOpnameStaleReconfirmed(false);
        setOpnameMessage(
          `Selisih stale terdeteksi: ${error.message} Koreksi ditahan; muat ulang saldo dan konfirmasi ulang sebelum mencoba lagi.`,
        );
        try {
          await load();
        } catch {
          // pertahankan pesan konflik utama
        }
      } else {
        setOpnameMessage(error instanceof ApiError ? error.message : "Gagal menerapkan sesi opname.");
      }
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleCancelOpname() {
    if (!dataSource.cancelOpnameSession || !opnameSession || opnameBusy) return;
    if (!opnameCancelReason.trim()) {
      setOpnameMessage("Alasan pembatalan sesi opname wajib diisi.");
      return;
    }
    setOpnameBusy(true);
    setOpnameMessage("");
    try {
      const updated = await dataSource.cancelOpnameSession({
        sessionId: opnameSession.id,
        reason: opnameCancelReason.trim(),
      });
      setOpnameSession(updated);
      setOpnameStaleConflict(false);
      setOpnameStaleReconfirmed(false);
      setOpnameMessage("Sesi opname dibatalkan (CANCELLED). Saldo ledger tidak berubah.");
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setOpnameMessage(error instanceof ApiError ? error.message : "Gagal membatalkan sesi opname.");
    } finally {
      setOpnameBusy(false);
    }
  }

  const product = products.find((item) => item.productId === Number(selected));
  const filteredProducts = products.filter((item) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    if (item.productId === Number(selected)) return true;
    return item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
  });

  async function load() {
    const report = await dataSource.getStockReport();
    setProducts(report.products);
  }

  useEffect(() => {
    let active = true;
    dataSource
      .getStockReport()
      .then((report) => {
        if (active) setProducts(report.products);
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
        else setMessage("Gagal memuat stok.");
      });
    return () => {
      active = false;
    };
  }, [dataSource, onSessionExpired]);

  function clearAttempt(attempt: AdjustmentInput) {
    const raw = localStorage.getItem(storageKey);
    if (raw && (JSON.parse(raw) as { adjustmentKey?: unknown }).adjustmentKey === attempt.adjustmentKey) {
      localStorage.removeItem(storageKey);
    }
    setPending((current) => (current?.adjustmentKey === attempt.adjustmentKey ? null : current));
  }

  async function submit(attempt: AdjustmentInput) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      const result = await dataSource.adjustStock(attempt);
      clearAttempt(attempt);
      setMessage(`Koreksi tersimpan. Stok ${result.previousOnHand} menjadi ${result.onHand}.`);
      try {
        await load();
      } catch {
        setMessage(
          `Koreksi tersimpan. Stok ${result.previousOnHand} menjadi ${result.onHand}; muat ulang halaman untuk memperbarui daftar.`,
        );
      }
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else if (
        error instanceof ApiError &&
        (error.code === "DEMO_UNSUPPORTED" || (error.status >= 400 && error.status < 500))
      ) {
        clearAttempt(attempt);
        setMessage(error.message);
        if (error.status === 409 && error.code === "CONFLICT") {
          try {
            await load();
          } catch {
            setMessage(`${error.message} Gagal memuat stok terbaru; buka ulang halaman sebelum mencoba lagi.`);
            setProducts([]);
          }
        }
      } else {
        setMessage("Hasil belum pasti. Ulangi permintaan yang sama sebelum membuat koreksi baru.");
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const parsedTarget =
    /^\d+$/.test(target.trim()) && Number.isSafeInteger(Number(target.trim()))
      ? Number(target.trim())
      : null;
  const delta = product && parsedTarget !== null ? parsedTarget - product.onHand : null;
  const isNoOp = delta === 0;

  function resetForm() {
    if (busy || pending) return;
    setSelected("");
    setTarget("");
    setReason("");
    setFilterText("");
    setMessage("");
  }

  function start() {
    if (
      lock.current ||
      pending ||
      recovery.blocked ||
      !product ||
      parsedTarget === null ||
      isNoOp ||
      !reason.trim()
    ) {
      return;
    }
    const attempt: AdjustmentInput = {
      adjustmentKey: `adjust_${crypto.randomUUID()}`,
      productId: product.productId,
      expectedOnHand: product.onHand,
      targetOnHand: parsedTarget,
      reason: reason.trim(),
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(attempt));
      setPending(attempt);
      void submit(attempt);
    } catch {
      setMessage("Catatan koreksi tidak dapat disimpan. Permintaan tidak dikirim.");
    }
  }

  return (
    <section className="admin-page" aria-labelledby="adjustment-title" aria-busy={busy}>
      <header className="admin-header">
        <div className="admin-header__titles">
          <h1 id="adjustment-title" className="admin-header__title">
            Koreksi Stok
          </h1>
          <p className="admin-header__subtitle">
            Sesuaikan saldo sistem dengan hasil hitung fisik (stok opname). Seluruh perubahan dicatat ke audit mutasi.
          </p>
        </div>
      </header>

      {dataSource.authMode === "DEMO" && (
        <StatusMessage
          tone="warning"
          text="DEMO — koreksi tidak tersimpan ke database operasional."
        />
      )}

      {recovery.blocked && (
        <p role="alert" className="field-error">
          Catatan koreksi tidak dapat dibaca. Jangan membuat koreksi baru sebelum rekonsiliasi.
        </p>
      )}

      {pending && (
        <div className="admin-card" style={{ borderLeft: "4px solid var(--color-warning)" }}>
          <h2 className="admin-card__title">Upaya Koreksi Belum Dipastikan</h2>
          <p style={{ margin: "6px 0 12px" }}>
            Upaya <code>{pending.adjustmentKey}</code> belum dipastikan. Produk #{pending.productId}, stok{" "}
            <strong>{pending.expectedOnHand}</strong> menjadi <strong>{pending.targetOnHand}</strong>.
          </p>
          <Button type="button" variant="primary" disabled={busy} onClick={() => void submit(pending)}>
            <IconRefresh size={18} />
            <span>Ulangi permintaan yang sama</span>
          </Button>
        </div>
      )}

      {message && (
        <p className="status status--info" role="status">
          {message}
        </p>
      )}

      <div className="admin-split-60-40">
        {/* Kolom Kiri (60%): Form Input Koreksi */}
        <div className="admin-card">
          <div className="admin-card__header">
            <div>
              <h2 className="admin-card__title">Input Hitung Fisik</h2>
              <p className="admin-card__desc">
                Masukkan jumlah akhir stok aktual (bukan selisih) beserta alasan wajib.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {products.length > 8 && (
              <div>
                <label htmlFor="adjust-search" className="field-label">
                  Filter daftar barang
                </label>
                <div className="input-with-icon">
                  <span className="input-with-icon__prefix">
                    <IconSearch size={16} />
                  </span>
                  <input
                    id="adjust-search"
                    type="search"
                    className="input input--pl"
                    placeholder="Ketik SKU atau nama barang…"
                    value={filterText}
                    disabled={busy || !!pending}
                    onChange={(e) => setFilterText(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="adjustment-form__field">
              <label htmlFor="adjust-product" className="field-label">
                Produk
              </label>
              <div className="adjustment-form__product-row">
                <select
                  id="adjust-product"
                  className="input"
                  value={selected}
                  disabled={busy || !!pending}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  <option value="">Pilih produk…</option>
                  {filteredProducts.map((item) => (
                    <option value={item.productId} key={item.productId}>
                      {item.sku} — {item.name}
                    </option>
                  ))}
                </select>
                {product && <p className="adjustment-form__stock-badge">Stok sekarang: {product.onHand}</p>}
              </div>
            </div>

            {product && (
              <div className="sync-card__meta-grid" style={{ padding: "10px 12px" }}>
                <div>
                  <span className="sync-card__kv-label">SKU</span>
                  <span className="sync-card__kv-value">
                    <code>{product.sku}</code>
                  </span>
                </div>
                <div>
                  <span className="sync-card__kv-label">Saldo Sistem</span>
                  <span className="sync-card__kv-value">{product.onHand} unit</span>
                </div>
                <div>
                  <span className="sync-card__kv-label">Masuk / Terjual</span>
                  <span className="sync-card__kv-value">
                    +{product.receipt} / -{product.sale}
                  </span>
                </div>
              </div>
            )}

            <div className="adjustment-form__field">
              <label htmlFor="adjust-target" className="field-label">
                Target stok
              </label>
              <input
                id="adjust-target"
                className="input"
                inputMode="numeric"
                placeholder="Contoh: 8 (jumlah fisik akhir, 0 valid)"
                value={target}
                disabled={busy || !!pending}
                onChange={(e) => setTarget(e.target.value)}
              />
              <span className="field-hint">
                Stok aktual fisik di rak/gudang. Selisih mutasi dihitung otomatis terhadap saldo sistem.
              </span>
            </div>

            <div className="adjustment-form__field">
              <label htmlFor="adjust-reason" className="field-label">
                Alasan
              </label>
              <input
                id="adjust-reason"
                className="input"
                maxLength={200}
                placeholder="Contoh: Hasil stok opname mingguan / kemasan rusak"
                value={reason}
                disabled={busy || !!pending}
                onChange={(e) => setReason(e.target.value)}
              />
              <span className="field-hint">Wajib diisi (1–200 karakter) untuk pencatatan pelaku dan audit.</span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan (40%): Ringkasan & Konfirmasi Perubahan */}
        <div className="adjustment-preview" aria-label="Pratinjau perubahan stok">
          <div className="admin-card__header" style={{ marginBottom: 0 }}>
            <h2 className="admin-card__title">
              <IconSliders size={18} />
              <span>Pratinjau Koreksi</span>
            </h2>
          </div>

          <div className="adjustment-preview__flow">
            <div>
              <span className="sync-card__kv-label">Stok Sebelumnya</span>
              <div className="adjustment-preview__num">{product ? product.onHand : "—"}</div>
            </div>
            <IconArrowRight size={20} />
            <div>
              <span className="sync-card__kv-label">Stok Aktual</span>
              <div className="adjustment-preview__num">{parsedTarget !== null ? parsedTarget : "—"}</div>
            </div>
          </div>

          <div
            className={[
              "adjustment-delta",
              delta !== null && delta > 0 ? "adjustment-delta--positive" : "",
              delta !== null && delta < 0 ? "adjustment-delta--negative" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span>Selisih Mutasi</span>
            <span>
              {delta === null
                ? "—"
                : delta > 0
                  ? `+${delta} unit`
                  : delta < 0
                    ? `${delta} unit`
                    : "0 (Tidak berubah)"}
            </span>
          </div>

          <div style={{ fontSize: "13px", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
            {!product ? (
              <p style={{ margin: 0 }}>Pilih barang di sebelah kiri untuk melihat perhitungan selisih stok.</p>
            ) : parsedTarget === null ? (
              <p style={{ margin: 0 }}>
                Masukkan angka bulat non-negatif pada <strong>Target stok</strong> untuk menghitung selisih dari saldo{" "}
                <strong>{product.onHand}</strong> unit.
              </p>
            ) : isNoOp ? (
              <p style={{ margin: 0 }}>
                Stok aktual sama dengan saldo sistem ({product.onHand} unit). Simpan koreksi dinonaktifkan karena tidak ada perubahan.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                <strong>{product.name}</strong> (<code>{product.sku}</code>) akan disesuaikan dari{" "}
                <strong>{product.onHand}</strong> menjadi <strong>{parsedTarget}</strong> unit (
                {delta !== null && delta > 0 ? `bertambah +${delta}` : `berkurang ${delta}`} unit).
                {reason.trim() ? ` Alasan: "${reason.trim()}".` : " Isi alasan sebelum menyimpan."}
              </p>
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "flex-end",
              gap: "8px",
              paddingTop: "12px",
              borderTop: "1px solid var(--color-border)",
            }}
          >
            <Button type="button" variant="secondary" disabled={busy || !!pending} onClick={resetForm}>
              <IconRotateCcw size={16} />
              <span>Reset</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={
                busy ||
                !!pending ||
                recovery.blocked ||
                !product ||
                parsedTarget === null ||
                isNoOp ||
                !reason.trim()
              }
              onClick={() => setConfirming(true)}
            >
              <IconCheckCircle size={18} />
              <span>Simpan koreksi</span>
            </Button>
          </div>
        </div>
      </div>
      {confirming && product && parsedTarget !== null && delta !== null && <ConfirmDialog title="Konfirmasi koreksi stok" message={`Barang: ${product.name}. Stok saat ini: ${product.onHand}. Stok setelah koreksi: ${parsedTarget}. Selisih: ${delta > 0 ? "+" : ""}${delta}. Alasan: ${reason.trim()}.`} confirmLabel="Ya, simpan koreksi" cancelLabel="Batal" onCancel={() => setConfirming(false)} onConfirm={() => { setConfirming(false); start(); }} />}

      {hasCandidateControls && (
        <div
          className="admin-card"
          aria-label="Kandidat batch dan stock opname"
          style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "16px" }}
        >
          <div className="admin-card__header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="admin-card__title">Kandidat Batch, Expiry &amp; Stock Opname (V2-WP-026)</h2>
              <p className="admin-card__desc">
                Status kandidat sandbox (BIZ-11 PENDING). Kebijakan alokasi batch belum dikunci; dilarang menghapus riwayat ledger atau melewati review selisih opname.
              </p>
            </div>
          </div>

          {(dataSource.recordBatch || dataSource.listBatches) && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
              <h3 style={{ margin: 0, fontSize: "15px" }}>Catatan Batch &amp; Kedaluwarsa</h3>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <input
                    type="checkbox"
                    checked={batchHasBatch}
                    onChange={(e) => {
                      setBatchHasBatch(e.target.checked);
                      if (!e.target.checked) setBatchLotCode("");
                    }}
                  />
                  Barang ber-batch
                </label>
                <div>
                  <label className="field-label" htmlFor="batch-lot-code">Kode Lot / Batch</label>
                  <input
                    id="batch-lot-code"
                    className="input"
                    value={batchLotCode}
                    disabled={!batchHasBatch || batchBusy}
                    onChange={(e) => setBatchLotCode(e.target.value)}
                    placeholder={batchHasBatch ? "Mis. LOT-2026-A" : "Tanpa batch"}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="batch-expiry-date">Tanggal Expiry (opsional)</label>
                  <input
                    id="batch-expiry-date"
                    className="input"
                    value={batchExpiryDate}
                    disabled={batchBusy}
                    onChange={(e) => setBatchExpiryDate(e.target.value)}
                    placeholder="YYYY-MM-DD"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="batch-qty">Jumlah Batch</label>
                  <input
                    id="batch-qty"
                    className="input"
                    inputMode="numeric"
                    value={batchQty}
                    disabled={batchBusy}
                    onChange={(e) => setBatchQty(e.target.value)}
                    placeholder="Mis. 10"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="batch-note">Catatan (opsional)</label>
                  <input
                    id="batch-note"
                    className="input"
                    value={batchNote}
                    disabled={batchBusy}
                    onChange={(e) => setBatchNote(e.target.value)}
                    placeholder="Catatan batch"
                  />
                </div>
                {dataSource.recordBatch && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={batchBusy || !product}
                    onClick={() => void handleRecordBatch()}
                  >
                    {batchBusy ? "Menyimpan…" : "Simpan Batch"}
                  </Button>
                )}
                {dataSource.listBatches && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={batchBusy}
                    onClick={() => void refreshBatches().catch((error) => {
                      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
                      else setBatchMessage(error instanceof ApiError ? error.message : "Gagal memuat batch.");
                    })}
                  >
                    Muat Batch
                  </Button>
                )}
              </div>
              {batchMessage && <p role="status" className="status status--info">{batchMessage}</p>}
              {batches.length > 0 && (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Produk #</th>
                        <th>Lot</th>
                        <th>Expiry</th>
                        <th className="num">Qty</th>
                        <th>Kebijakan Alokasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batches.map((b) => (
                        <tr key={b.id}>
                          <td>{b.productId}</td>
                          <td>{b.hasBatch && b.lotCode ? <code>{b.lotCode}</code> : "Tanpa batch"}</td>
                          <td>{b.expiryDate ?? "—"}</td>
                          <td className="num">{b.quantity}</td>
                          <td><code>{b.allocationPolicy}</code></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {dataSource.openOpnameSession && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "12px", borderTop: "1px solid var(--color-border)" }}>
              <h3 style={{ margin: 0, fontSize: "15px" }}>Sesi Stock Opname Ber-Watermark</h3>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
                <div>
                  <label className="field-label" htmlFor="opname-note">Catatan sesi (opsional)</label>
                  <input
                    id="opname-note"
                    className="input"
                    value={opnameNote}
                    disabled={opnameBusy}
                    onChange={(e) => setOpnameNote(e.target.value)}
                    placeholder="Mis. Opname rak minuman"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={opnameBusy || !product}
                  onClick={() => void handleOpenOpname()}
                >
                  Buka Sesi Opname
                </Button>
              </div>

              {opnameStaleConflict && (
                <div role="alert" className="field-error" style={{ padding: "10px", border: "1px solid var(--color-danger)", borderRadius: "6px" }}>
                  <p style={{ margin: "0 0 8px" }}>
                    <strong>Peringatan selisih stale:</strong> Saldo/watermark ledger berubah selama penghitungan. Koreksi opname ditahan sampai ditinjau ulang dan dikonfirmasi.
                  </p>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                    <input
                      type="checkbox"
                      checked={opnameStaleReconfirmed}
                      onChange={(e) => setOpnameStaleReconfirmed(e.target.checked)}
                    />
                    Saya sudah meninjau saldo terbaru dan mengonfirmasi ulang sesi opname ini
                  </label>
                </div>
              )}

              {opnameSession && opnameSession.items[0] && (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "12px", background: "var(--color-bg)", borderRadius: "6px" }}>
                  <p style={{ margin: 0, fontSize: "13px" }}>
                    Sesi: <code>{opnameSession.sessionNo}</code> · Status: <strong>{opnameSession.status}</strong> · Snapshot: <strong>{opnameSession.items[0].snapshotOnHand}</strong> (watermark #{opnameSession.items[0].snapshotWatermarkId}) · Hitung fisik: <strong>{opnameSession.items[0].countedOnHand ?? "—"}</strong> · Selisih: <strong>{opnameSession.items[0].varianceDelta ?? "—"}</strong>
                  </p>

                  {opnameSession.status === "DRAFT" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                      <div>
                        <label className="field-label" htmlFor="opname-count-qty">Hasil hitung fisik</label>
                        <input
                          id="opname-count-qty"
                          className="input"
                          inputMode="numeric"
                          value={opnameCountQty}
                          disabled={opnameBusy}
                          onChange={(e) => setOpnameCountQty(e.target.value)}
                          placeholder="0 atau lebih"
                        />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="opname-count-reason">Alasan selisih</label>
                        <input
                          id="opname-count-reason"
                          className="input"
                          value={opnameCountReason}
                          disabled={opnameBusy}
                          onChange={(e) => setOpnameCountReason(e.target.value)}
                          placeholder="Wajib bila ada selisih"
                        />
                      </div>
                      <Button type="button" variant="secondary" disabled={opnameBusy} onClick={() => void handleRecordOpnameCount()}>
                        Simpan Hitung Fisik
                      </Button>
                      <Button type="button" variant="primary" disabled={opnameBusy} onClick={() => void handleSubmitOpname()}>
                        Ajukan Review
                      </Button>
                    </div>
                  )}

                  {opnameSession.status === "SUBMITTED" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <Button type="button" variant="primary" disabled={opnameBusy} onClick={() => void handleApproveOpname()}>
                        Setujui Sesi Opname
                      </Button>
                    </div>
                  )}

                  {opnameSession.status === "APPROVED" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <Button
                        type="button"
                        variant="primary"
                        disabled={opnameBusy || (opnameStaleConflict && !opnameStaleReconfirmed)}
                        onClick={() => setOpnameConfirmApply(true)}
                      >
                        Terapkan ke Ledger
                      </Button>
                    </div>
                  )}

                  {(opnameSession.status === "DRAFT" ||
                    opnameSession.status === "SUBMITTED" ||
                    opnameSession.status === "APPROVED") && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end", paddingTop: "6px" }}>
                      <div>
                        <label className="field-label" htmlFor="opname-cancel-reason">Alasan batal draft/sesi</label>
                        <input
                          id="opname-cancel-reason"
                          className="input"
                          value={opnameCancelReason}
                          disabled={opnameBusy}
                          onChange={(e) => setOpnameCancelReason(e.target.value)}
                          placeholder="Mis. Salah pilih produk"
                        />
                      </div>
                      <Button type="button" variant="secondary" disabled={opnameBusy} onClick={() => void handleCancelOpname()}>
                        Batalkan Sesi Opname
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {opnameMessage && <p role="status" className="status status--info">{opnameMessage}</p>}
            </div>
          )}
        </div>
      )}

      {opnameConfirmApply && opnameSession && opnameSession.items[0] && (
        <ConfirmDialog
          title="Konfirmasi terapkan stock opname"
          message={`Sesi ${opnameSession.sessionNo}: saldo snapshot ${opnameSession.items[0].snapshotOnHand} menjadi ${opnameSession.items[0].countedOnHand ?? "—"} (selisih ${opnameSession.items[0].varianceDelta ?? 0}). Lanjutkan?`}
          confirmLabel="Ya, terapkan ke ledger"
          cancelLabel="Batal"
          onCancel={() => setOpnameConfirmApply(false)}
          onConfirm={() => {
            setOpnameConfirmApply(false);
            void handleApplyOpname();
          }}
        />
      )}
    </section>
  );
}
