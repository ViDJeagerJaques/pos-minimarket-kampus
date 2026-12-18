import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type { PosDataSource } from "../api/types";
import { Button } from "../components/Button";
import { DemoBanner } from "../components/DemoBanner";

interface SetupAdminPageProps {
  dataSource: PosDataSource;
  onCompleted: (username: string) => void;
  onAlreadyExists: () => void;
  onRecoverAdmin?: (input: { token: string; newPassword: string }) => Promise<{ username: string }>;
}

const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 1024;

function validateSetup(username: string, password: string, confirmPassword: string): string | null {
  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 64) {
    return "Nama pengguna harus 3-64 karakter.";
  }
  if (!USERNAME_PATTERN.test(trimmed)) {
    return "Nama pengguna hanya boleh huruf, angka, titik, strip, dan garis bawah.";
  }
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return `Kata sandi harus ${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} karakter.`;
  }
  if (password !== confirmPassword) {
    return "Konfirmasi kata sandi tidak cocok.";
  }
  return null;
}

export function EmergencyRecoveryForm({
  authMode,
  dataSource,
  onRecovered,
  onCancel,
  onRecoverAdmin,
}: {
  authMode: PosDataSource["authMode"];
  dataSource?: PosDataSource;
  onRecovered: (username: string) => void;
  onCancel: () => void;
  onRecoverAdmin?: (input: { token: string; newPassword: string }) => Promise<{ username: string }>;
}) {
  const [recoveryToken, setRecoveryToken] = useState("");
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryConfirm, setRecoveryConfirm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const tokenRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const errorId = useId();

  useEffect(() => {
    tokenRef.current?.focus();
  }, []);

  async function handleRecoverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    if (recoveryToken.trim().length === 0) {
      setError("Token pemulihan darurat wajib diisi.");
      return;
    }
    if (recoveryPassword.length < PASSWORD_MIN_LENGTH || recoveryPassword.length > PASSWORD_MAX_LENGTH) {
      setError(`Kata sandi baru harus ${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} karakter.`);
      return;
    }
    if (recoveryPassword !== recoveryConfirm) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);
    setRecoveryMessage(null);
    const controller = new AbortController();
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const deadlinePromise = new Promise<never>((_resolve, reject) => {
      timeoutId = setTimeout(() => {
        controller.abort();
        reject(new ApiError(0, "NETWORK_ERROR", "Batas waktu permintaan pemulihan terlampaui."));
      }, 10_000);
    });
    try {
      let recoveredUsername: string;
      if (onRecoverAdmin) {
        const res = await Promise.race([
          onRecoverAdmin({ token: recoveryToken.trim(), newPassword: recoveryPassword }),
          deadlinePromise,
        ]);
        recoveredUsername = res.username;
      } else if (typeof dataSource?.recoverAdmin === "function") {
        const res = await Promise.race([
          dataSource.recoverAdmin({ token: recoveryToken.trim(), newPassword: recoveryPassword }),
          deadlinePromise,
        ]);
        recoveredUsername = res.username;
      } else {
        let response: Response;
        try {
          response = await fetch("/api/v1/auth/recovery/consume", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: recoveryToken.trim(), newPassword: recoveryPassword }),
            signal: controller.signal,
          });
        } catch (networkError) {
          if (networkError instanceof TypeError) {
            throw new ApiError(0, "NETWORK_ERROR", "Gagal terhubung ke server lokal.");
          }
          throw networkError;
        }
        let rawPayload: unknown;
        try {
          rawPayload = await response.json();
        } catch (parseError) {
          if (parseError instanceof SyntaxError) {
            throw new ApiError(response.status, "INVALID_RESPONSE", "Respons server bukan JSON yang valid.");
          }
          throw new ApiError(response.status, "INVALID_RESPONSE", "Gagal membaca respons server.");
        }
        if (rawPayload === null || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
          throw new ApiError(response.status, "INVALID_RESPONSE", "Format respons pemulihan tidak valid.");
        }
        const payload = rawPayload as {
          data?: { recovered?: unknown; username?: unknown };
          error?: { message?: unknown };
        };
        if (!response.ok) {
          const message =
            payload.error && typeof payload.error.message === "string" && payload.error.message.length > 0
              ? payload.error.message
              : "Pemulihan akun admin ditolak.";
          throw new ApiError(response.status, "INVALID_CREDENTIALS", message);
        }
        if (
          !payload.data ||
          payload.data.recovered !== true ||
          typeof payload.data.username !== "string" ||
          payload.data.username.length === 0
        ) {
          throw new ApiError(response.status, "INVALID_RESPONSE", "Respons pemulihan akun admin tidak lengkap.");
        }
        recoveredUsername = payload.data.username;
      }
      setRecoveryToken("");
      setRecoveryPassword("");
      setRecoveryConfirm("");
      setRecoveryMessage(`Akun ADMIN ${recoveredUsername} berhasil dipulihkan secara lokal.`);
      onRecovered(recoveredUsername);
    } catch (caught) {
      const isTimeoutOrMissing =
        (caught instanceof Error && (caught.name === "AbortError" || caught.name === "TimeoutError")) ||
        (caught instanceof ApiError &&
          (caught.status === 0 || caught.code === "NETWORK_ERROR" || caught.code === "INVALID_RESPONSE"));
      if (isTimeoutOrMissing) {
        setError(
          "Status pemulihan tidak dapat dikonfirmasi (timeout/respons hilang). Kembali ke login dan coba masuk dengan sandi baru sebelum meminta token baru.",
        );
      } else {
        setError(caught instanceof Error ? caught.message : "Pemulihan akun admin gagal.");
      }
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login">
      <DemoBanner authMode={authMode} />
      <form
        className="login__card panel"
        onSubmit={handleRecoverySubmit}
        aria-labelledby="recovery-admin-title"
        aria-busy={isSubmitting}
        noValidate
      >
        <h1 id="recovery-admin-title" className="login__title">
          Pemulihan darurat akun ADMIN
        </h1>
        <p className="muted">
          Gunakan token sekali pakai (`emergency_recovery_tokens`) secara offline untuk membuka akun ADMIN yang terkunci.
        </p>
        <label htmlFor="recovery-token" className="field-label">
          Token pemulihan
        </label>
        <input
          ref={tokenRef}
          id="recovery-token"
          className="input"
          type="password"
          autoComplete="off"
          readOnly={isSubmitting}
          value={recoveryToken}
          onChange={(event) => {
            setRecoveryToken(event.target.value);
            setError(null);
          }}
          required
        />
        <label htmlFor="recovery-password" className="field-label">
          Kata sandi baru
        </label>
        <input
          id="recovery-password"
          className="input"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          readOnly={isSubmitting}
          value={recoveryPassword}
          onChange={(event) => {
            setRecoveryPassword(event.target.value);
            setError(null);
          }}
          required
        />
        <label htmlFor="recovery-confirm" className="field-label">
          Ulangi kata sandi baru
        </label>
        <input
          id="recovery-confirm"
          className="input"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          readOnly={isSubmitting}
          value={recoveryConfirm}
          onChange={(event) => {
            setRecoveryConfirm(event.target.value);
            setError(null);
          }}
          required
        />
        {recoveryMessage && <p className="muted" role="status">{recoveryMessage}</p>}
        {error && (
          <p id={errorId} className="field-error" role="alert">
            {error}
          </p>
        )}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Memulihkan…" : "Pulihkan akun ADMIN"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Kembali
          </Button>
        </div>
      </form>
    </div>
  );
}

/**
 * Layar setup pertama kali (BUG-151): hanya tampil ketika database belum
 * memiliki akun sama sekali. Backend menolak bootstrap kedua dengan 409.
 */
export function SetupAdminPage({ dataSource, onCompleted, onAlreadyExists, onRecoverAdmin }: SetupAdminPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const usernameId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const errorId = useId();

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) {
      return;
    }
    const validationError = validateSetup(username, password, confirmPassword);
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    if (typeof dataSource.bootstrapAdmin !== "function") {
      setError("Sumber data tidak mendukung setup admin pertama.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      const created = await dataSource.bootstrapAdmin({
        username: username.trim(),
        password,
      });
      setPassword("");
      setConfirmPassword("");
      onCompleted(created.username);
    } catch (caught) {
      try {
        if (dataSource.getBootstrapStatus && !(await dataSource.getBootstrapStatus()).needsSetup) {
          onAlreadyExists();
          return;
        }
      } catch { /* Status tidak pasti; tetap tampilkan kegagalan. */ }
      if (caught instanceof ApiError) {
        setError(caught.message);
      } else {
        setError("Pembuatan akun admin pertama gagal. Coba lagi.");
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (recoveryMode) {
    return (
      <EmergencyRecoveryForm
        authMode={dataSource.authMode}
        dataSource={dataSource}
        onRecovered={(recovered) => {
          setRecoveryMode(false);
          onCompleted(recovered);
        }}
        onCancel={() => {
          setRecoveryMode(false);
          setError(null);
          setTimeout(() => usernameRef.current?.focus(), 0);
        }}
        onRecoverAdmin={onRecoverAdmin}
      />
    );
  }

  return (
    <div className="login">
      <DemoBanner authMode={dataSource.authMode} />
      <form
        className="login__card panel"
        onSubmit={handleSubmit}
        aria-labelledby="setup-admin-title"
        aria-busy={isSubmitting}
        noValidate
      >
        <h1 id="setup-admin-title" className="login__title">
          Buat akun admin pertama
        </h1>
        <p className="muted">
          Instalasi baru belum memiliki akun. Buat akun ADMIN pertama untuk mengelola kasir,
          katalog, dan stok secara lokal.
        </p>
        <label htmlFor={usernameId} className="field-label">
          Nama pengguna
        </label>
        <input
          ref={usernameRef}
          id={usernameId}
          className="input"
          type="text"
          autoComplete="username"
          maxLength={64}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          aria-describedby={error ? errorId : undefined}
          required
        />
        <label htmlFor={passwordId} className="field-label">
          Kata sandi
        </label>
        <input
          id={passwordId}
          className="input"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-describedby={error ? errorId : undefined}
          required
        />
        <label htmlFor={confirmId} className="field-label">
          Ulangi kata sandi
        </label>
        <input
          id={confirmId}
          className="input"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          aria-describedby={error ? errorId : undefined}
          required
        />
        <p className="muted">
          Minimal {PASSWORD_MIN_LENGTH} karakter. Sandi hanya disimpan sebagai hash di database
          lokal.
        </p>
        {error && (
          <p id={errorId} className="field-error" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Buat akun admin"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={isSubmitting}
          onClick={() => {
            setRecoveryMode(true);
            setError(null);
          }}
        >
          Pulihkan akun admin (token darurat)
        </Button>
      </form>
    </div>
  );
}
