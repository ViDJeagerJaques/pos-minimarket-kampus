import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type { PosDataSource, SessionUser, SheetsSyncStatus } from "../api/types";
import { Button } from "../components/Button";
import { StatusMessage } from "../components/StatusMessage";

interface SyncPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

const FAILURE_LABEL: Record<string, string> = {
  NETWORK: "Gagal terhubung ke jaringan atau internet terputus.",
  UNSAFE_REDIRECT: "Alamat tujuan dialihkan ke tautan tidak aman.",
  HTTP_ERROR: "Server Google Sheets menolak permintaan atau sedang bermasalah.",
  INVALID_RESPONSE: "Balasan dari Google Sheets tidak dikenali.",
  SALE_CONFLICT: "Nomor struk bentrok dengan data yang sudah tercatat di Sheets.",
  NAMESPACE_MISMATCH: "Database lokal tidak cocok dengan target Sheets.",
  REJECTED: "Data ditolak permanen oleh penerima Sheets.",
  PAYLOAD_TOO_LARGE: "Ukuran data transaksi terlalu besar untuk dikirim sekaligus.",
};

function formatDateTimeId(ms: number | null | undefined): string {
  if (!ms) return "Belum pernah";
  return new Date(ms).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function SyncPage({
  dataSource,
  currentUser: _currentUser,
  onSessionExpired,
}: SyncPageProps) {
  const formId = useId();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [sheetsStatus, setSheetsStatus] = useState<SheetsSyncStatus | null>(null);
  const [sheetsConfigured, setSheetsConfigured] = useState<{
    configured: boolean;
    restartRequired: boolean;
  } | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [futureSalesOnly, setFutureSalesOnly] = useState<boolean | null>(null);
  const [sheetsBusy, setSheetsBusy] = useState(false);

  const [excelStatus, setExcelStatus] = useState<{
    file: string | null;
    lastSync: number | null;
  } | null>(null);
  const [excelFile, setExcelFile] = useState("");
  const [excelDirty, setExcelDirty] = useState(false);
  const [excelBusy, setExcelBusy] = useState(false);
  const excelRevRef = useRef(0);

  const loadAll = useCallback(
    async (options?: { preserveMessages?: boolean }) => {
      setLoading(true);
      if (!options?.preserveMessages) {
        setErrorMsg(null);
      }
      try {
        if (dataSource.getSheetsSyncStatus) {
          setSheetsStatus(await dataSource.getSheetsSyncStatus());
        }
        if (dataSource.getSheetsConfig) {
          setSheetsConfigured(await dataSource.getSheetsConfig());
        }
      } catch (failure: unknown) {
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setErrorMsg((prev) =>
          options?.preserveMessages && prev
            ? prev
            : getErrorText(failure, "Status sinkronisasi Google Sheets gagal dimuat."),
        );
      }

      const reqExcelRev = excelRevRef.current;
      try {
        if (dataSource.getExcelSync) {
          const ex = await dataSource.getExcelSync();
          setExcelStatus(ex);
          if (!excelDirty && excelRevRef.current === reqExcelRev) {
            setExcelFile(ex.file ?? "");
          }
        }
      } catch (failure: unknown) {
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setErrorMsg(
          (prev) => prev ?? getErrorText(failure, "Status sinkronisasi Excel gagal dimuat."),
        );
      } finally {
        setLoading(false);
      }
    },
    [dataSource, excelDirty, onSessionExpired],
  );

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleFlushSheets(): Promise<void> {
    if (!dataSource.syncSheetsNow) {
      setErrorMsg("Layanan kirim ulang Google Sheets belum tersedia.");
      return;
    }
    setSheetsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await dataSource.syncSheetsNow();
      if (!res.enabled) {
        setErrorMsg("Sinkronisasi Google Sheets belum diaktifkan.");
      } else if (res.failure) {
        setErrorMsg(
          `Pengiriman Sheets gagal: ${FAILURE_LABEL[res.failure] ?? res.failure} (${res.pendingCount} tertunda).`,
        );
      } else {
        setSuccessMsg(
          `Pengiriman selesai: ${res.sentCount} transaksi terkirim, ${res.pendingCount} antrean tertunda.`,
        );
      }
      await loadAll({ preserveMessages: true });
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Gagal mengirim ulang antrean Sheets."));
    } finally {
      setSheetsBusy(false);
    }
  }

  async function handlePingSheets(): Promise<void> {
    if (!dataSource.pingSheetsConfig) return;
    if (!webhookUrl.trim() || !secret.trim()) {
      setErrorMsg("URL Apps Script dan kunci rahasia wajib diisi untuk uji koneksi.");
      return;
    }
    setSheetsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await dataSource.pingSheetsConfig({
        webhookUrl: webhookUrl.trim(),
        secret: secret.trim(),
      });
      if (res.connected) {
        setSuccessMsg("Koneksi ke Google Sheets berhasil terhubung.");
      } else {
        setErrorMsg("Koneksi Google Sheets gagal. Periksa URL dan kunci rahasia.");
      }
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Uji koneksi Google Sheets gagal."));
    } finally {
      setSheetsBusy(false);
    }
  }

  async function handleSaveSheets(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.saveSheetsConfig) return;
    if (!webhookUrl.trim() || !secret.trim()) {
      setErrorMsg("URL Apps Script dan kunci rahasia wajib diisi.");
      return;
    }
    if (futureSalesOnly === null) {
      setErrorMsg("Pilih persetujuan cakupan data Google Sheets secara eksplisit terlebih dahulu.");
      return;
    }
    setSheetsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await dataSource.saveSheetsConfig({
        webhookUrl: webhookUrl.trim(),
        secret: secret.trim(),
        futureSalesOnly,
      });
      setSecret("");
      setSuccessMsg(
        res.restartRequired
          ? "Konfigurasi Google Sheets tersimpan. Mulai ulang aplikasi agar pengaturan aktif."
          : "Konfigurasi Google Sheets berhasil disimpan.",
      );
      await loadAll({ preserveMessages: true });
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Konfigurasi Google Sheets gagal disimpan."));
    } finally {
      setSheetsBusy(false);
    }
  }

  async function handleSaveExcel(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.configureExcelSync) return;
    if (!excelFile.trim()) {
      setErrorMsg("Path file Excel wajib diisi.");
      return;
    }
    const reqExcelRev = excelRevRef.current;
    setExcelBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await dataSource.configureExcelSync(excelFile.trim());
      setExcelStatus(updated);
      if (excelRevRef.current === reqExcelRev) {
        setExcelDirty(false);
        setExcelFile(updated.file ?? "");
      }
      setSuccessMsg("Konfigurasi file Excel berhasil disimpan.");
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Konfigurasi Excel gagal disimpan."));
    } finally {
      setExcelBusy(false);
    }
  }

  async function handleRunExcel(): Promise<void> {
    if (!dataSource.runExcelSync) return;
    const reqExcelRev = excelRevRef.current;
    setExcelBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await dataSource.runExcelSync();
      setExcelStatus(res);
      if (!excelDirty && excelRevRef.current === reqExcelRev) {
        setExcelFile(res.file ?? "");
      }
      setSuccessMsg("Sinkronisasi ke file Excel berhasil dijalankan.");
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Sinkronisasi Excel gagal dijalankan."));
    } finally {
      setExcelBusy(false);
    }
  }

  return (
    <div className="stack">
      <section className="panel" aria-labelledby="sync-title" aria-busy={loading}>
        <h1 id="sync-title" className="page-title">
          Sinkronisasi Data
        </h1>
        <p className="muted">
          Pantau antrean kirim Google Sheets dan sinkronisasi Excel lokal. Gangguan jaringan tidak
          menghambat kasir.
        </p>

        {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
        {successMsg && <StatusMessage tone="success" text={successMsg} />}

        <h2 className="section-title">Status Google Sheets</h2>
        {loading && <p className="muted">Memuat status sinkronisasi...</p>}
        {!loading && sheetsStatus && (
          <div className="stack">
            <p>
              Status: <strong>{sheetsStatus.enabled ? "Aktif" : "Nonaktif"}</strong> · Antrean
              tertunda: <strong>{sheetsStatus.pendingCount}</strong> · Ditolak permanen:{" "}
              <strong>{sheetsStatus.rejectedCount ?? 0}</strong> · Terkirim terakhir:{" "}
              <strong>{formatDateTimeId(sheetsStatus.lastAckAtMs)}</strong>
            </p>
            {sheetsConfigured && (
              <p className="muted">
                Konfigurasi tersimpan: {sheetsConfigured.configured ? "Ya" : "Belum"}{" "}
                {sheetsConfigured.restartRequired ? "(perlu mulai ulang aplikasi)" : ""}
              </p>
            )}
            {sheetsStatus.lastFailure && (
              <StatusMessage
                tone="warning"
                text={`Error terakhir: ${
                  FAILURE_LABEL[sheetsStatus.lastFailure] ?? sheetsStatus.lastFailure
                }`}
              />
            )}
            <div className="action-row">
              <Button
                type="button"
                disabled={sheetsBusy}
                onClick={() => void handleFlushSheets()}
              >
                {sheetsBusy ? "Mengirim..." : "Kirim Ulang Antrean"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={loading}
                onClick={() => void loadAll()}
              >
                Segarkan Status
              </Button>
            </div>
          </div>
        )}

        <h3 className="section-title" style={{ marginTop: "16px" }}>
          Pengaturan Google Sheets
        </h3>
        <form className="form-grid" onSubmit={(e) => void handleSaveSheets(e)}>
          <label htmlFor={`${formId}-url`}>
            <span>URL Apps Script (HTTPS)</span>
            <input
              id={`${formId}-url`}
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
            />
          </label>
          <label htmlFor={`${formId}-sec`}>
            <span>Kunci Rahasia</span>
            <input
              id={`${formId}-sec`}
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Isi secret baru"
            />
          </label>
          <fieldset
            style={{
              border: "1px solid var(--border, #d0d7de)",
              borderRadius: "6px",
              padding: "10px 12px",
            }}
          >
            <legend>Persetujuan Cakupan Kirim Pertama Kali (Wajib Dipilih Admin)</legend>
            <div className="stack">
              <label className="checkbox-inline" htmlFor={`${formId}-future-yes`}>
                <input
                  id={`${formId}-future-yes`}
                  type="radio"
                  name={`${formId}-future-consent`}
                  checked={futureSalesOnly === true}
                  onChange={() => setFutureSalesOnly(true)}
                />
                <span>Hanya kirim transaksi baru setelah pengaturan disimpan</span>
              </label>
              <label className="checkbox-inline" htmlFor={`${formId}-future-no`}>
                <input
                  id={`${formId}-future-no`}
                  type="radio"
                  name={`${formId}-future-consent`}
                  checked={futureSalesOnly === false}
                  onChange={() => setFutureSalesOnly(false)}
                />
                <span>Sertakan seluruh antrean transaksi yang belum terkirim</span>
              </label>
            </div>
          </fieldset>
          <div className="action-row">
            <Button
              type="button"
              variant="secondary"
              disabled={sheetsBusy}
              onClick={() => void handlePingSheets()}
            >
              Uji Koneksi
            </Button>
            <Button type="submit" disabled={sheetsBusy}>
              {sheetsBusy ? "Menyimpan..." : "Simpan Pengaturan Sheets"}
            </Button>
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="excel-sync-title">
        <h2 id="excel-sync-title" className="section-title">
          Sinkronisasi Excel Lokal
        </h2>
        <p className="muted">
          File aktif: <strong>{excelStatus?.file ?? "Belum diatur"}</strong> · Terakhir sinkron:{" "}
          <strong>{formatDateTimeId(excelStatus?.lastSync)}</strong>
        </p>
        <form className="report-toolbar" onSubmit={(e) => void handleSaveExcel(e)}>
          <label className="field-inline" htmlFor={`${formId}-exfile`}>
            <span>Path File Excel (.xlsx)</span>
            <input
              id={`${formId}-exfile`}
              type="text"
              value={excelFile}
              onChange={(e) => {
                excelRevRef.current += 1;
                setExcelFile(e.target.value);
                setExcelDirty(true);
              }}
              placeholder="C:\POS\laporan.xlsx"
            />
          </label>
          <Button type="submit" variant="secondary" disabled={excelBusy}>
            Simpan Path Excel
          </Button>
          <Button type="button" disabled={excelBusy} onClick={() => void handleRunExcel()}>
            {excelBusy ? "Menyinkronkan..." : "Jalankan Sinkronisasi Excel"}
          </Button>
        </form>
      </section>
    </div>
  );
}
