import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type { CategorySummary, PosDataSource, SessionUser } from "../api/types";
import type { PageId } from "../app/navigation";
import { Button } from "../components/Button";
import { StatusMessage } from "../components/StatusMessage";

interface CategoriesPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
  onNavigate?: (page: PageId) => void;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function CategoriesPage({
  dataSource,
  currentUser: _currentUser,
  onSessionExpired,
  onNavigate,
}: CategoriesPageProps) {
  const formId = useId();
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const loadSeqRef = useRef(0);
  const draftRevRef = useRef(0);

  const loadCategories = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setErrorMsg(null);
    try {
      const rows = await dataSource.listCategories();
      if (seq !== loadSeqRef.current) return;
      setCategories(rows);
    } catch (failure: unknown) {
      if (seq !== loadSeqRef.current) return;
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Daftar kategori gagal dimuat."));
    } finally {
      if (seq === loadSeqRef.current) {
        setLoading(false);
      }
    }
  }, [dataSource, onSessionExpired]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  async function handleCreate(event: FormEvent): Promise<void> {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg("Nama kategori wajib diisi.");
      return;
    }
    const submitRev = draftRevRef.current;
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const created = await dataSource.createCategory(trimmed);
      if (draftRevRef.current === submitRev) {
        setName("");
      }
      setSuccessMsg(`Kategori "${created.name}" berhasil ditambahkan.`);
      await loadCategories();
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Kategori gagal ditambahkan."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="categories-title" aria-busy={loading}>
      <h1 id="categories-title" className="page-title">
        Kategori Barang
      </h1>
      <p className="muted">
        Kelola daftar kategori untuk pengelompokan barang. Perubahan nama kategori lama belum
        tersedia di backend.
      </p>

      {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
      {successMsg && <StatusMessage tone="success" text={successMsg} />}

      <form className="report-toolbar" onSubmit={(e) => void handleCreate(e)}>
        <label className="field-inline" htmlFor={`${formId}-name`}>
          <span>Nama Kategori Baru</span>
          <input
            id={`${formId}-name`}
            type="text"
            value={name}
            onChange={(e) => {
              draftRevRef.current += 1;
              setName(e.target.value);
            }}
            placeholder="Contoh: Minuman Dingin"
            required
          />
        </label>
        <Button type="submit" disabled={saving}>
          {saving ? "Menyimpan..." : "Tambah Kategori"}
        </Button>
        {onNavigate && (
          <Button type="button" variant="secondary" onClick={() => onNavigate("product-list")}>
            Buka Daftar Barang
          </Button>
        )}
      </form>

      {loading && <p className="muted">Memuat daftar kategori...</p>}
      {!loading && categories.length === 0 && (
        <p className="muted">Belum ada kategori barang yang terdaftar.</p>
      )}
      {!loading && categories.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Kategori</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
