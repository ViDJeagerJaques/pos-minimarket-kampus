import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type {
  PosDataSource,
  PrinterConfigDto,
  PrintTestSlipResultDto,
  SessionUser,
} from "../api/types";
import { Button } from "../components/Button";
import { StatusMessage } from "../components/StatusMessage";

interface PrinterPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function PrinterPage({ dataSource, currentUser, onSessionExpired }: PrinterPageProps) {
  const isAdmin = currentUser.role === "ADMIN";
  const formId = useId();
  const [config, setConfig] = useState<PrinterConfigDto | null>(null);
  const [channel, setChannel] = useState("VIRTUAL");
  const [deviceName, setDeviceName] = useState("");
  const [paperWidthMm, setPaperWidthMm] = useState("58");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [testingSlip, setTestingSlip] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<PrintTestSlipResultDto | null>(null);

  const loadConfig = useCallback(async () => {
    if (!dataSource.getPrinterConfig) {
      setLoadError("Pengaturan printer belum tersedia pada sumber data ini.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    setErrorMsg(null);
    try {
      const cfg = await dataSource.getPrinterConfig();
      setConfig(cfg);
      setChannel(cfg.channel || "VIRTUAL");
      setDeviceName(cfg.deviceName ?? "");
      setPaperWidthMm(String(cfg.paperWidthMm || 58));
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setLoadError(getErrorText(failure, "Konfigurasi printer gagal dimuat."));
    } finally {
      setLoading(false);
    }
  }, [dataSource, onSessionExpired]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  async function handleSave(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!isAdmin || !dataSource.setPrinterConfig) return;
    const width = Number(paperWidthMm);
    if (channel.trim() !== "VIRTUAL") {
      setErrorMsg(
        "Saluran printer fisik belum divalidasi (VAL-04); hanya saluran VIRTUAL yang dapat diaktifkan.",
      );
      return;
    }
    if (width !== 58 && width !== 80) {
      setErrorMsg("Lebar kertas hanya mendukung 58 mm atau 80 mm.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const trimmedDevice = deviceName.trim();
      const updated = await dataSource.setPrinterConfig({
        channel: channel.trim(),
        deviceName: trimmedDevice.length > 0 ? trimmedDevice : null,
        paperWidthMm: width,
      });
      setConfig(updated);
      setSuccessMsg("Konfigurasi printer berhasil disimpan.");
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Konfigurasi printer gagal disimpan."));
    } finally {
      setSaving(false);
    }
  }

  async function handleTestSlip(): Promise<void> {
    if (!dataSource.printTestSlip) {
      setErrorMsg("Layanan cetak uji belum tersedia.");
      return;
    }
    setTestingSlip(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await dataSource.printTestSlip();
      setTestResult(res);
      setSuccessMsg(
        res.channel === "VIRTUAL"
          ? "Cetak uji selesai melalui saluran VIRTUAL (bukan bukti printer fisik)."
          : `Cetak uji selesai melalui saluran ${res.channel}.`,
      );
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setTestResult(null);
      setErrorMsg(getErrorText(failure, "Cetak uji gagal dijalankan."));
    } finally {
      setTestingSlip(false);
    }
  }

  return (
    <div className="stack">
      <section className="panel" aria-labelledby="printer-title" aria-busy={loading}>
        <h1 id="printer-title" className="page-title">
          Pengaturan Printer
          {!isAdmin && <span className="chip chip--warning">Hanya lihat &amp; uji</span>}
        </h1>
        <p className="muted">
          Saluran cetak yang didukung backend saat ini adalah Virtual (simulasi DEMO) dan Windows
          Spooler (menunggu uji perangkat VAL-04). Saluran virtual bukan bukti cetak fisik.
        </p>

        {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
        {successMsg && <StatusMessage tone="success" text={successMsg} />}

        {loading && <p className="muted">Memuat konfigurasi printer...</p>}

        {!loading && loadError && (
          <div className="stack">
            <StatusMessage tone="danger" text={loadError} />
            <div>
              <Button type="button" variant="secondary" onClick={() => void loadConfig()}>
                Coba Lagi
              </Button>
            </div>
          </div>
        )}

        {!loading && !loadError && (
          <form className="form-grid" onSubmit={(e) => void handleSave(e)}>
            <label htmlFor={`${formId}-ch`}>
              <span>Saluran Printer</span>
              <select
                id={`${formId}-ch`}
                value={channel}
                disabled={!isAdmin}
                onChange={(e) => setChannel(e.target.value)}
              >
                <option value="VIRTUAL">Virtual (Simulasi DEMO)</option>
                <option value="WINDOWS_SPOOLER_PENDING_VAL04" disabled>
                  Windows Spooler (Menunggu Validasi VAL-04 — Nonaktif)
                </option>
              </select>
            </label>
            <label htmlFor={`${formId}-dev`}>
              <span>Nama Perangkat</span>
              <input
                id={`${formId}-dev`}
                type="text"
                value={deviceName}
                disabled={!isAdmin}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="Contoh: EPSON TM-T82"
              />
            </label>
            <label htmlFor={`${formId}-width`}>
              <span>Lebar Kertas</span>
              <select
                id={`${formId}-width`}
                value={paperWidthMm}
                disabled={!isAdmin}
                onChange={(e) => setPaperWidthMm(e.target.value)}
              >
                <option value="58">58 mm</option>
                <option value="80">80 mm</option>
              </select>
            </label>
            <div className="action-row">
              {isAdmin && (
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan Pengaturan Printer"}
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                disabled={testingSlip}
                onClick={() => void handleTestSlip()}
              >
                {testingSlip ? "Mencetak Uji..." : "Cetak Uji (Test Slip)"}
              </Button>
            </div>
          </form>
        )}

        {config && (
          <p className="muted" style={{ marginTop: "12px" }}>
            Konfigurasi aktif: <strong>{config.channel}</strong> · Perangkat:{" "}
            <strong>{config.deviceName || "Belum ditentukan"}</strong> · Kertas:{" "}
            <strong>{config.paperWidthMm} mm</strong>
          </p>
        )}

        {testResult && (
          <div style={{ marginTop: "16px" }}>
            <h2 className="section-title">Hasil Cetak Uji ({testResult.channel})</h2>
            <pre className="receipt-preview">{testResult.text}</pre>
          </div>
        )}
      </section>
    </div>
  );
}
