import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ApiError } from "../api/errors";
import type { ProductSummary, SaleIdentityLookupDto } from "../api/types";
import { IconPlus, IconSearch } from "./AdminIcons";
import { Button } from "./Button";
import { MoneyText } from "./MoneyText";
import { StockBadge } from "./StockBadge";

type SearchState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "done"; results: ProductSummary[] };

type IdentityLookupState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; identity: SaleIdentityLookupDto | null };

interface ProductSearchProps {
  search: (query: string) => Promise<ProductSummary[]>;
  onAdd: (product: ProductSummary) => void;
  disabled?: boolean;
  /**
   * Kandidat V2-WP-018: lookup identitas jual (satuan/varian/paket) untuk
   * barcode. Tidak aktif bila prop tidak diberikan; hanya read-only snapshot.
   */
  lookupSaleIdentity?: (barcode: string) => Promise<SaleIdentityLookupDto | null>;
}

export function ProductSearch({
  search,
  onAdd,
  disabled = false,
  lookupSaleIdentity,
}: ProductSearchProps) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<SearchState>({ kind: "idle" });
  const [identityLookup, setIdentityLookup] = useState<IdentityLookupState>({ kind: "idle" });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchSeqRef = useRef(0);
  const containerRef = useRef<HTMLElement>(null);
  const inputId = useId();
  const listboxId = useId();

  const activeOptionId =
    isOpen &&
    state.kind === "done" &&
    activeIndex >= 0 &&
    activeIndex < state.results.length
      ? `${listboxId}-opt-${state.results[activeIndex]!.id}`
      : undefined;

  useEffect(() => {
    if (!activeOptionId) return;
    const el = document.getElementById(activeOptionId);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [activeOptionId]);

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  function selectProduct(product: ProductSummary) {
    if (disabled || product.stock <= 0) return;
    onAdd(product);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleQueryChange(nextValue: string) {
    searchSeqRef.current += 1;
    setQuery(nextValue);
    setState({ kind: "idle" });
    setIdentityLookup({ kind: "idle" });
    setIsOpen(false);
    setActiveIndex(-1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      searchSeqRef.current += 1;
      setState({ kind: "idle" });
      setIdentityLookup({ kind: "idle" });
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    const requestSeq = ++searchSeqRef.current;
    setState({ kind: "loading" });
    const isBarcodeLike = /^[\x21-\x7e]+$/.test(trimmed);
    const shouldLookupIdentity =
      typeof lookupSaleIdentity === "function" && isBarcodeLike && !disabled;
    setIdentityLookup(shouldLookupIdentity ? { kind: "loading" } : { kind: "idle" });
    type IdentityLookupOutcome =
      | { kind: "done"; identity: SaleIdentityLookupDto | null }
      | { kind: "error"; message: string };
    const identityPromise: Promise<IdentityLookupOutcome | null> = shouldLookupIdentity
      ? lookupSaleIdentity(trimmed).then(
          (identity): IdentityLookupOutcome => ({ kind: "done", identity }),
          (error: unknown): IdentityLookupOutcome => ({
            kind: "error",
            message:
              error instanceof ApiError
                ? error.message
                : "Lookup identitas jual kandidat gagal.",
          }),
        )
      : Promise.resolve(null);
    try {
      const [results, identityOutcome] = await Promise.all([search(trimmed), identityPromise]);
      if (requestSeq !== searchSeqRef.current) {
        return;
      }
      setState({ kind: "done", results });
      setIsOpen(results.length > 0);
      setActiveIndex(results.length > 0 ? 0 : -1);
      if (shouldLookupIdentity && identityOutcome) {
        if (identityOutcome.kind === "error") {
          setIdentityLookup({ kind: "error", message: identityOutcome.message });
        } else {
          setIdentityLookup({ kind: "done", identity: identityOutcome.identity });
        }
      }
    } catch {
      if (requestSeq !== searchSeqRef.current) {
        return;
      }
      setState({ kind: "error" });
      setIsOpen(false);
      setActiveIndex(-1);
      if (shouldLookupIdentity) {
        setIdentityLookup({ kind: "idle" });
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || state.kind !== "done" || state.results.length === 0) {
      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % state.results.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? state.results.length - 1 : prev - 1));
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      const target = state.results[activeIndex];
      if (target) {
        selectProduct(target);
      }
    }
  }

  return (
    <section ref={containerRef} className="search cashier-input-group" aria-label="Cari barang manual">
      <form className="cashier-input-group" onSubmit={handleSubmit} role="search" aria-label="Cari barang">
        <label htmlFor={inputId} className="cashier-input-group__label">
          Cari barang
        </label>
        <div className="cashier-input-row">
          <div className="cashier-input-icon-wrap">
            <span className="cashier-input-icon-wrap__icon" aria-hidden="true">
              <IconSearch size={16} />
            </span>
            <input
              id={inputId}
              className="input"
              type="search"
              autoComplete="off"
              maxLength={64}
              placeholder="Nama, SKU, atau barcode"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              onKeyDown={handleKeyDown}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listboxId : undefined}
              aria-activedescendant={activeOptionId}
              disabled={disabled}
            />
          </div>
          <Button type="submit" variant="secondary" disabled={disabled}>
            Cari
          </Button>
        </div>
      </form>
      {state.kind === "loading" && <p className="muted">Mencari barang…</p>}
      {state.kind === "error" && <p className="muted">Pencarian gagal. Coba lagi.</p>}
      {state.kind === "done" && state.results.length === 0 && (
        <p className="muted">Barang tidak ditemukan. Periksa barcode atau cari nama barang.</p>
      )}
      {lookupSaleIdentity && identityLookup.kind === "loading" && (
        <p className="muted">Memeriksa identitas jual kandidat…</p>
      )}
      {lookupSaleIdentity && identityLookup.kind === "error" && (
        <p className="field-error" role="alert">
          {identityLookup.message}
        </p>
      )}
      {lookupSaleIdentity &&
        identityLookup.kind === "done" &&
        identityLookup.identity === null && (
          <p className="muted">Tidak ada identitas jual kandidat untuk kode ini.</p>
        )}
      {lookupSaleIdentity &&
        identityLookup.kind === "done" &&
        identityLookup.identity !== null && (
          <div className="admin-card" role="note" aria-label="Identitas jual kandidat dari scan">
            <p style={{ margin: 0 }}>
              <strong>
                Kandidat {identityLookup.identity.kind}: {identityLookup.identity.label}
              </strong>{" "}
              · <code>{identityLookup.identity.code}</code>
            </p>
            <p className="muted" style={{ margin: "4px 0" }}>
              Rasio {identityLookup.identity.baseNum}/{identityLookup.identity.baseDen} · status{" "}
              {identityLookup.identity.ratioStatus} · identitas{" "}
              {identityLookup.identity.active ? "aktif" : "nonaktif"}
            </p>
            {identityLookup.identity.priceRp !== null ? (
              <p style={{ margin: 0 }}>
                Harga snapshot: <MoneyText amountRp={identityLookup.identity.priceRp} />{" "}
                <span className="muted">
                  (efektif{" "}
                  {identityLookup.identity.priceEffectiveAtMs !== null
                    ? new Date(identityLookup.identity.priceEffectiveAtMs).toLocaleString("id-ID")
                    : "—"}
                  )
                </span>
              </p>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                Harga snapshot identitas belum tersedia.
              </p>
            )}
            <p className="field-hint">
              Kandidat V2-WP-018 — belum aktif untuk transaksi toko sampai BIZ-01..03 disahkan;
              harga ditampilkan dari backend, bukan dihitung UI.
            </p>
          </div>
        )}
      {isOpen && state.kind === "done" && state.results.length > 0 && (
        <ul id={listboxId} className="search__results" role="listbox" aria-label="Hasil pencarian">
          {state.results.map((product, index) => (
            <li
              key={product.id}
              id={`${listboxId}-opt-${product.id}`}
              role="option"
              aria-selected={index === activeIndex}
              className={`search__item${index === activeIndex ? " search__item--active" : ""}`}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className="search__name">{product.name}</span>
              <MoneyText amountRp={product.priceRp} />
              <StockBadge stock={product.stock} />
              <Button
                variant="secondary"
                onClick={() => selectProduct(product)}
                disabled={disabled || product.stock <= 0}
                aria-label={`Tambah ${product.name}`}
              >
                <IconPlus size={14} /> Tambah
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
