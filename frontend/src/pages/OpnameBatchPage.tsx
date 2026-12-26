import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { listAllCatalogProducts } from "../api/catalogLoader";
import { ApiError } from "../api/errors";
import type {
  BatchRecordDto,
  CatalogProduct,
  ExpiringBatchDto,
  OpnameSessionDto,
  PosDataSource,
  SessionUser,
} from "../api/types";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { StatusMessage } from "../components/StatusMessage";

interface OpnameBatchPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

function localTodayDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function OpnameBatchPage({
  dataSource,
  currentUser: _currentUser,
  onSessionExpired,
}: OpnameBatchPageProps) {
  const formId = useId();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [batches, setBatches] = useState<BatchRecordDto[]>([]);
  const [expiring, setExpiring] = useState<ExpiringBatchDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [batchProductId, setBatchProductId] = useState("");
  const [lotCode, setLotCode] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [batchQty, setBatchQty] = useState("1");
  const [savingBatch, setSavingBatch] = useState(false);

  const MAX_OPNAME_SESSION_PRODUCTS = 250;
  const [opnameSession, setOpnameSession] = useState<OpnameSessionDto | null>(null);
  const [lookupSessionId, setLookupSessionId] = useState("");
  const [newSessionNote, setNewSessionNote] = useState("");
  const [selectedOpnameProductIds, setSelectedOpnameProductIds] = useState<number[]>([]);
  const [opnameProductFilter, setOpnameProductFilter] = useState("");
  const [opnameBusy, setOpnameBusy] = useState(false);
  const [opnameError, setOpnameError] = useState<string | null>(null);

  const [countProductId, setCountProductId] = useState("");
  const [countedQty, setCountedQty] = useState("");
  const [countReason, setCountReason] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  const [batchesLoaded, setBatchesLoaded] = useState(false);
  const [expiringLoaded, setExpiringLoaded] = useState(false);
  const loadSeqRef = useRef(0);
  const batchDraftRevRef = useRef(0);
  const sessionDraftRevRef = useRef(0);
  const countDraftRevRef = useRef(0);
  const pendingBatchOpRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const pendingSessionOpRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const pendingApplyOpRef = useRef<{ sessionId: number; key: string } | null>(null);

  const loadBatchesAndExpiring = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setErrorMsg(null);
    try {
      const prodRows = await listAllCatalogProducts(dataSource);
      if (seq !== loadSeqRef.current) return;
      setProducts(prodRows);
      if (prodRows.length > 0) {
        setBatchProductId((prev) => prev || String(prodRows[0]!.id));
      }
    } catch (failure: unknown) {
      if (seq !== loadSeqRef.current) return;
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Data barang gagal dimuat."));
    }

    if (dataSource.listBatches) {
      try {
        const rows = await dataSource.listBatches();
        if (seq !== loadSeqRef.current) return;
        setBatches(rows);
        setBatchesLoaded(true);
      } catch (failure: unknown) {
        if (seq !== loadSeqRef.current) return;
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setBatches([]);
        setBatchesLoaded(false);
        setErrorMsg(getErrorText(failure, "Data batch gagal dimuat."));
      }
    }

    if (dataSource.listExpiringBatches) {
      try {
        const expRows = await dataSource.listExpiringBatches({
          asOfDate: localTodayDate(),
          withinDays: 30,
          includeExpired: true,
        });
        if (seq !== loadSeqRef.current) return;
        setExpiring(expRows);
        setExpiringLoaded(true);
      } catch (failure: unknown) {
        if (seq !== loadSeqRef.current) return;
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setExpiring([]);
        setExpiringLoaded(false);
        setErrorMsg((prev) => prev ?? getErrorText(failure, "Data kedaluwarsa gagal dimuat."));
      }
    }

    if (seq === loadSeqRef.current) {
      setLoading(false);
    }
  }, [dataSource, onSessionExpired]);

  useEffect(() => {
    void loadBatchesAndExpiring();
  }, [loadBatchesAndExpiring]);

  useEffect(() => {
    if (!opnameSession || opnameSession.items.length === 0) {
      setCountProductId("");
      return;
    }
    setCountProductId(String(opnameSession.items[0]!.productId));
  }, [opnameSession?.id]);

  async function handleRecordBatch(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.recordBatch) {
      setErrorMsg("Pencatatan batch belum tersedia pada sumber data ini.");
      return;
    }
    const productId = Number(batchProductId);
    const quantity = Number(batchQty);
    if (!Number.isInteger(productId) || productId <= 0) {
      setErrorMsg("Pilih barang terlebih dahulu.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setErrorMsg("Jumlah batch wajib bilangan bulat positif.");
      return;
    }
    const trimmedLot = lotCode.trim() || null;
    const trimmedExpiry = expiryDate.trim() || null;
    const fingerprint = `${productId}|${trimmedLot ?? ""}|${trimmedExpiry ?? ""}|${quantity}`;
    if (!pendingBatchOpRef.current || pendingBatchOpRef.current.fingerprint !== fingerprint) {
      pendingBatchOpRef.current = {
        fingerprint,
        key: `batch-${productId}-${Date.now()}`,
      };
    }
    const submitBatchRev = batchDraftRevRef.current;
    setSavingBatch(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const saved = await dataSource.recordBatch({
        batchKey: pendingBatchOpRef.current.key,
        productId,
        hasBatch: Boolean(trimmedLot || trimmedExpiry),
        lotCode: trimmedLot,
        expiryDate: trimmedExpiry,
        quantity,
      });
      pendingBatchOpRef.current = null;
      if (batchDraftRevRef.current === submitBatchRev) {
        setLotCode("");
        setExpiryDate("");
        setBatchQty("1");
      }
      setSuccessMsg(`Batch #${saved.id} berhasil dicatat.`);
      await loadBatchesAndExpiring();
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Batch gagal disimpan."));
    } finally {
      setSavingBatch(false);
    }
  }

  async function handleOpenOpname(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.openOpnameSession) {
      setOpnameError("Layanan opname belum tersedia pada sumber data ini.");
      return;
    }
    const trimmedNote = newSessionNote.trim() || null;
    const productIds = [...selectedOpnameProductIds].sort((a, b) => a - b);
    if (productIds.length === 0) {
      setOpnameError("Pilih minimal 1 barang untuk sesi opname.");
      return;
    }
    if (productIds.length > MAX_OPNAME_SESSION_PRODUCTS) {
      setOpnameError(
        `Maksimal ${MAX_OPNAME_SESSION_PRODUCTS} barang per sesi opname agar permintaan tidak melebihi batas ukuran.`,
      );
      return;
    }
    const fingerprint = `${trimmedNote ?? ""}|${productIds.join(",")}`;
    if (!pendingSessionOpRef.current || pendingSessionOpRef.current.fingerprint !== fingerprint) {
      pendingSessionOpRef.current = {
        fingerprint,
        key: `opname-${Date.now()}`,
      };
    }
    const submitSessionRev = sessionDraftRevRef.current;
    setOpnameBusy(true);
    setOpnameError(null);
    setSuccessMsg(null);
    try {
      const session = await dataSource.openOpnameSession({
        sessionKey: pendingSessionOpRef.current.key,
        productIds,
        note: trimmedNote,
      });
      pendingSessionOpRef.current = null;
      setOpnameSession(session);
      setLookupSessionId(String(session.id));
      if (sessionDraftRevRef.current === submitSessionRev) {
        setNewSessionNote("");
        setSelectedOpnameProductIds([]);
        setOpnameProductFilter("");
      }
      setSuccessMsg(`Sesi opname ${session.sessionNo} (#${session.id}) dibuat.`);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setOpnameError(getErrorText(failure, "Gagal membuat sesi opname."));
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleLoadOpnameSession(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.getOpnameSession) return;
    const id = Number(lookupSessionId);
    if (!Number.isInteger(id) || id <= 0) {
      setOpnameError("Masukkan ID sesi opname yang valid.");
      return;
    }
    setOpnameBusy(true);
    setOpnameError(null);
    try {
      const session = await dataSource.getOpnameSession(id);
      setOpnameSession(session);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setOpnameError(getErrorText(failure, "Sesi opname tidak ditemukan."));
    } finally {
      setOpnameBusy(false);
    }
  }

  async function handleRecordCount(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!opnameSession || !dataSource.recordOpnameCount) return;
    const productId = Number(countProductId);
    const trimmedCount = countedQty.trim();
    if (trimmedCount === "") {
      setOpnameError("Jumlah hitungan fisik wajib diisi.");
      return;
    }
    const countedOnHand = Number(trimmedCount);
    if (!Number.isInteger(productId) || productId <= 0) {
      setOpnameError("Pilih barang yang dihitung.");
      return;
    }
    if (!Number.isInteger(countedOnHand) || countedOnHand < 0) {
      setOpnameError("Jumlah hitungan wajib bilangan bulat >= 0.");
      return;
    }
    const submitCountRev = countDraftRevRef.current;
    setOpnameBusy(true);
    setOpnameError(null);
    setSuccessMsg(null);
    try {
      const updated = await dataSource.recordOpnameCount({
        sessionId: opnameSession.id,
        productId,
        countedOnHand,
        reason: countReason.trim() || null,
      });
      setOpnameSession(updated);
      if (countDraftRevRef.current === submitCountRev) {
        setCountReason("");
      }
      setSuccessMsg("Hitungan opname tersimpan.");
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setOpnameError(getErrorText(failure, "Hitungan opname gagal disimpan."));
    } finally {
      setOpnameBusy(false);
    }
  }

  async function runSessionAction(
    action: "submit" | "approve" | "apply" | "cancel",
  ): Promise<void> {
    if (!opnameSession) return;
    setOpnameBusy(true);
    setOpnameError(null);
    setSuccessMsg(null);
    try {
      if (action === "submit" && dataSource.submitOpnameSession) {
        const updated = await dataSource.submitOpnameSession(opnameSession.id);
        setOpnameSession(updated);
        setSuccessMsg("Sesi opname diajukan untuk review.");
      } else if (action === "approve" && dataSource.approveOpnameSession) {
        const updated = await dataSource.approveOpnameSession(opnameSession.id);
        setOpnameSession(updated);
        setSuccessMsg("Sesi opname disetujui.");
      } else if (action === "apply" && dataSource.applyOpnameSession) {
        if (!pendingApplyOpRef.current || pendingApplyOpRef.current.sessionId !== opnameSession.id) {
          pendingApplyOpRef.current = {
            sessionId: opnameSession.id,
            key: `apply-${opnameSession.id}-${Date.now()}`,
          };
        }
        const res = await dataSource.applyOpnameSession({
          sessionId: opnameSession.id,
          applyKey: pendingApplyOpRef.current.key,
        });
        pendingApplyOpRef.current = null;
        setOpnameSession(res.session);
        setSuccessMsg(`Selisih opname diterapkan (${res.appliedMovements.length} barang).`);
      } else if (action === "cancel" && dataSource.cancelOpnameSession) {
        const updated = await dataSource.cancelOpnameSession({
          sessionId: opnameSession.id,
          reason: "Dibatalkan melalui menu Opname",
        });
        setOpnameSession(updated);
        setConfirmCancel(false);
        setSuccessMsg("Sesi opname dibatalkan.");
      }
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setConfirmCancel(false);
      setOpnameError(getErrorText(failure, "Aksi sesi opname gagal."));
    } finally {
      setOpnameBusy(false);
    }
  }

  return (
    <div className="stack">
      <section className="panel" aria-labelledby="batch-title" aria-busy={loading}>
        <h1 id="batch-title" className="page-title">
          Opname Stok, Batch &amp; Kedaluwarsa
        </h1>
        <p className="muted">
          Pantau daftar batch, peringatan barang dekat kedaluwarsa, dan kelola sesi opname stok.
        </p>

        {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
        {successMsg && <StatusMessage tone="success" text={successMsg} />}

        <h2 className="section-title">Peringatan Dekat Kedaluwarsa (30 Hari)</h2>
        {loading && <p className="muted">Memuat data batch dan kedaluwarsa...</p>}
        {!loading && expiringLoaded && expiring.length === 0 && (
          <p className="muted">Tidak ada batch yang mendekati atau melewati kedaluwarsa.</p>
        )}
        {expiring.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Nama Barang</th>
                  <th>Lot</th>
                  <th>Kedaluwarsa</th>
                  <th>Sisa Hari</th>
                  <th>Status</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {expiring.map((e) => (
                  <tr key={e.batchId}>
                    <td>{e.sku}</td>
                    <td>{e.name}</td>
                    <td>{e.lotCode ?? "—"}</td>
                    <td>{e.expiryDate ?? "—"}</td>
                    <td>{e.daysUntilExpiry ?? "—"}</td>
                    <td>
                      <span
                        className={
                          e.status === "EXPIRED" || e.status === "EXPIRING_SOON"
                            ? "chip chip--warning"
                            : "chip chip--success"
                        }
                      >
                        {e.status}
                      </span>
                    </td>
                    <td>{e.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h2 className="section-title" style={{ marginTop: "16px" }}>
          Daftar Batch Tercatat ({batches.length})
        </h2>
        {!loading && batchesLoaded && batches.length === 0 && (
          <p className="muted">Belum ada batch yang dicatat.</p>
        )}
        {batches.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID Batch</th>
                  <th>ID Barang</th>
                  <th>Kode Lot</th>
                  <th>Tanggal Kedaluwarsa</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.productId}</td>
                    <td>{b.lotCode ?? "—"}</td>
                    <td>{b.expiryDate ?? "—"}</td>
                    <td>{b.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h2 className="section-title" style={{ marginTop: "16px" }}>
          Catat Batch Baru
        </h2>
        <form className="form-grid" onSubmit={(e) => void handleRecordBatch(e)}>
          <label htmlFor={`${formId}-bprod`}>
            <span>Barang</span>
            <select
              id={`${formId}-bprod`}
              value={batchProductId}
              onChange={(e) => setBatchProductId(e.target.value)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor={`${formId}-lot`}>
            <span>Kode Lot</span>
            <input
              id={`${formId}-lot`}
              type="text"
              value={lotCode}
              onChange={(e) => {
                batchDraftRevRef.current += 1;
                setLotCode(e.target.value);
              }}
              placeholder="LOT-2026-01"
            />
          </label>
          <label htmlFor={`${formId}-exp`}>
            <span>Tanggal Kedaluwarsa</span>
            <input
              id={`${formId}-exp`}
              type="date"
              value={expiryDate}
              onChange={(e) => {
                batchDraftRevRef.current += 1;
                setExpiryDate(e.target.value);
              }}
            />
          </label>
          <label htmlFor={`${formId}-bqty`}>
            <span>Jumlah</span>
            <input
              id={`${formId}-bqty`}
              type="number"
              value={batchQty}
              onChange={(e) => {
                batchDraftRevRef.current += 1;
                setBatchQty(e.target.value);
              }}
              required
            />
          </label>
          <div>
            <Button type="submit" disabled={savingBatch}>
              {savingBatch ? "Menyimpan..." : "Simpan Batch"}
            </Button>
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="opname-title">
        <h2 id="opname-title" className="section-title">
          Sesi Opname Stok
        </h2>
        {opnameError && <StatusMessage tone="danger" text={opnameError} />}

        {(() => {
          const needle = opnameProductFilter.trim().toLowerCase();
          const visibleOpnameProducts = products
            .filter(
              (p) =>
                !needle ||
                p.sku.toLowerCase().includes(needle) ||
                p.name.toLowerCase().includes(needle),
            )
            .slice(0, MAX_OPNAME_SESSION_PRODUCTS);
          return (
            <form className="stack" onSubmit={(e) => void handleOpenOpname(e)}>
              <div className="report-toolbar">
                <label className="field-inline" htmlFor={`${formId}-onote`}>
                  <span>Catatan Sesi Baru</span>
                  <input
                    id={`${formId}-onote`}
                    type="text"
                    value={newSessionNote}
                    onChange={(e) => {
                      sessionDraftRevRef.current += 1;
                      setNewSessionNote(e.target.value);
                    }}
                    placeholder="Opname rak minuman"
                  />
                </label>
                <label className="field-inline" htmlFor={`${formId}-ofilter`}>
                  <span>Cari Barang Opname</span>
                  <input
                    id={`${formId}-ofilter`}
                    type="text"
                    value={opnameProductFilter}
                    onChange={(e) => setOpnameProductFilter(e.target.value)}
                    placeholder="Filter SKU atau nama"
                  />
                </label>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setSelectedOpnameProductIds(visibleOpnameProducts.map((p) => p.id))}
                >
                  Pilih Terlihat (Maks {MAX_OPNAME_SESSION_PRODUCTS})
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setSelectedOpnameProductIds([])}
                >
                  Kosongkan Pilihan
                </Button>
                <Button type="submit" disabled={opnameBusy}>
                  {opnameBusy ? "Memproses..." : "Buat Sesi Opname"}
                </Button>
              </div>
              <p className="muted">
                Dipilih untuk opname: <strong>{selectedOpnameProductIds.length}</strong> / maks{" "}
                {MAX_OPNAME_SESSION_PRODUCTS} barang
              </p>
              {products.length > 0 && (
                <div
                  role="group"
                  aria-label="Pilih barang untuk sesi opname"
                  style={{
                    maxHeight: "160px",
                    overflowY: "auto",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: "6px",
                    padding: "8px",
                    border: "1px solid var(--border, #d0d7de)",
                    borderRadius: "6px",
                  }}
                >
                  {visibleOpnameProducts.map((p) => {
                    const checked = selectedOpnameProductIds.includes(p.id);
                    return (
                      <label key={p.id} className="checkbox-inline">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedOpnameProductIds((prev) =>
                                prev.includes(p.id) ? prev : [...prev, p.id],
                              );
                            } else {
                              setSelectedOpnameProductIds((prev) =>
                                prev.filter((id) => id !== p.id),
                              );
                            }
                          }}
                        />
                        <span>
                          {p.sku} — {p.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </form>
          );
        })()}

        <form className="report-toolbar" onSubmit={(e) => void handleLoadOpnameSession(e)}>
          <label className="field-inline" htmlFor={`${formId}-oid`}>
            <span>Buka Sesi ID</span>
            <input
              id={`${formId}-oid`}
              type="number"
              value={lookupSessionId}
              onChange={(e) => setLookupSessionId(e.target.value)}
              placeholder="1"
            />
          </label>
          <Button type="submit" variant="secondary" disabled={opnameBusy}>
            Muat Sesi
          </Button>
        </form>

        {!opnameSession && (
          <p className="muted">Belum ada sesi opname yang dibuka. Buat sesi baru atau muat ID sesi.</p>
        )}

        {opnameSession && (
          <div className="stack">
            <p>
              Sesi <strong>{opnameSession.sessionNo}</strong> (#{opnameSession.id}) · Status:{" "}
              <strong>{opnameSession.status}</strong>
            </p>

            <form className="report-toolbar" onSubmit={(e) => void handleRecordCount(e)}>
              <label className="field-inline" htmlFor={`${formId}-cprod`}>
                <span>Barang</span>
                <select
                  id={`${formId}-cprod`}
                  value={countProductId}
                  onChange={(e) => setCountProductId(e.target.value)}
                >
                  {opnameSession.items.map((item) => (
                    <option key={item.productId} value={item.productId}>
                      {item.sku} — {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-inline" htmlFor={`${formId}-cqty`}>
                <span>Hitungan Fisik</span>
                <input
                  id={`${formId}-cqty`}
                  type="number"
                  required
                  value={countedQty}
                  onChange={(e) => setCountedQty(e.target.value)}
                />
              </label>
              <label className="field-inline" htmlFor={`${formId}-creason`}>
                <span>Alasan Selisih</span>
                <input
                  id={`${formId}-creason`}
                  type="text"
                  value={countReason}
                  onChange={(e) => {
                    countDraftRevRef.current += 1;
                    setCountReason(e.target.value);
                  }}
                  placeholder="Selisih rak"
                />
              </label>
              <Button type="submit" disabled={opnameBusy}>
                Simpan Hitungan
              </Button>
            </form>

            <div className="action-row">
              <Button
                type="button"
                variant="secondary"
                disabled={opnameBusy || opnameSession.status !== "DRAFT"}
                onClick={() => void runSessionAction("submit")}
              >
                Ajukan Review
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={opnameBusy || opnameSession.status !== "SUBMITTED"}
                onClick={() => void runSessionAction("approve")}
              >
                Setujui
              </Button>
              <Button
                type="button"
                disabled={opnameBusy || opnameSession.status !== "APPROVED"}
                onClick={() => void runSessionAction("apply")}
              >
                Terapkan Selisih
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={
                  opnameBusy ||
                  opnameSession.status === "APPLIED" ||
                  opnameSession.status === "CANCELLED"
                }
                onClick={() => setConfirmCancel(true)}
              >
                Batalkan Sesi
              </Button>
            </div>

            {opnameSession.items.length > 0 && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Nama Barang</th>
                      <th>Stok Sistem</th>
                      <th>Hitungan</th>
                      <th>Selisih</th>
                      <th>Alasan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opnameSession.items.map((item) => (
                      <tr key={item.productId}>
                        <td>{item.sku}</td>
                        <td>{item.name}</td>
                        <td>{item.snapshotOnHand}</td>
                        <td>{item.countedOnHand ?? "—"}</td>
                        <td>{item.varianceDelta ?? "—"}</td>
                        <td>{item.reason ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      {confirmCancel && opnameSession && (
        <ConfirmDialog
          title="Batalkan Sesi Opname?"
          message={`Batalkan sesi opname ${opnameSession.sessionNo} tanpa mengubah stok?`}
          confirmLabel="Ya, Batalkan"
          destructive
          onConfirm={() => void runSessionAction("cancel")}
          onCancel={() => setConfirmCancel(false)}
        />
      )}
    </div>
  );
}
