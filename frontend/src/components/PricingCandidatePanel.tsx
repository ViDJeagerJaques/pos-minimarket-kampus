import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type {
  CatalogProduct,
  DiscountEvaluationResult,
  DiscountRuleDto,
  DiscountRuleKind,
  MarkupMarginSimulationResult,
  PosDataSource,
  PriceProposalDto,
  PricingFormulaMode,
  PricingRoundingPolicy,
  Role,
  TaxTreatmentDto,
  TaxTreatmentMode,
} from "../api/types";
import { formatRupiah } from "../domain/money";
import { Button } from "./Button";
import { StatusMessage } from "./StatusMessage";

export interface PricingCandidatePanelProps {
  dataSource: PosDataSource;
  products: CatalogProduct[];
  isReadOnly: boolean;
  currentRole?: Role;
  onSessionExpired: () => void;
  onReloadProducts: () => Promise<void> | void;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

function upsertById<T extends { id: number }>(prev: T[], item: T): T[] {
  return prev.some((existing) => existing.id === item.id)
    ? prev.map((existing) => (existing.id === item.id ? item : existing))
    : [item, ...prev];
}

export function PricingCandidatePanel({
  dataSource,
  products,
  isReadOnly,
  currentRole,
  onSessionExpired,
  onReloadProducts,
}: PricingCandidatePanelProps) {
  const effectiveRole: Role = currentRole ?? (isReadOnly ? "STOCK_CREW" : "ADMIN");
  const canAdminManage = effectiveRole === "ADMIN" && !isReadOnly;
  const canEvaluateDiscounts = effectiveRole === "ADMIN" || effectiveRole === "CASHIER";
  const baseId = useId();
  const loadGenRef = useRef(0);
  const loadInFlightRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [taxTreatments, setTaxTreatments] = useState<TaxTreatmentDto[]>([]);
  const [proposals, setProposals] = useState<PriceProposalDto[]>([]);
  const [discountRules, setDiscountRules] = useState<DiscountRuleDto[]>([]);

  // V2-TASK-044: Simulasi Markup vs Margin
  const [simCostRp, setSimCostRp] = useState("");
  const [simSellingRp, setSimSellingRp] = useState("");
  const [simResult, setSimResult] = useState<MarkupMarginSimulationResult | null>(null);

  // V2-TASK-046: Perlakuan Pajak (tanpa default 11%)
  const [taxCode, setTaxCode] = useState("");
  const [taxName, setTaxName] = useState("");
  const [taxMode, setTaxMode] = useState<TaxTreatmentMode>("NONE");
  const [taxRateBps, setTaxRateBps] = useState("");
  const [taxRounding, setTaxRounding] = useState<PricingRoundingPolicy>("ROUND");
  const [taxVersion, setTaxVersion] = useState("1");
  const [taxEffectiveDate, setTaxEffectiveDate] = useState("");
  const [taxActive, setTaxActive] = useState(false);

  // V2-TASK-048: Usulan Harga
  const [propProductId, setPropProductId] = useState<string>(() =>
    products[0] ? String(products[0].id) : "",
  );
  const [propCostBasisRp, setPropCostBasisRp] = useState("");
  const [propTaxId, setPropTaxId] = useState("");
  const [propMode, setPropMode] = useState<PricingFormulaMode>("MARKUP");
  const [propRateBps, setPropRateBps] = useState("");
  const [propRounding, setPropRounding] = useState<PricingRoundingPolicy>("ROUND");
  const [propRoundingStep, setPropRoundingStep] = useState("100");
  const [propReason, setPropReason] = useState("");
  const [propConflict, setPropConflict] = useState<string | null>(null);

  // V2-TASK-050: Review Usulan
  const [reviewReasons, setReviewReasons] = useState<Record<number, string>>({});

  // V2-TASK-052: Diskon
  const [discCode, setDiscCode] = useState("");
  const [discName, setDiscName] = useState("");
  const [discKind, setDiscKind] = useState<DiscountRuleKind>("NOMINAL");
  const [discValue, setDiscValue] = useState("");
  const [discMaxRp, setDiscMaxRp] = useState("");
  const [discMinSubtotalRp, setDiscMinSubtotalRp] = useState("");
  const [discStackable, setDiscStackable] = useState(false);
  const [discAllowAdmin, setDiscAllowAdmin] = useState(true);
  const [discAllowCashier, setDiscAllowCashier] = useState(true);
  const [discActive, setDiscActive] = useState(false);

  const [evalSubtotalRp, setEvalSubtotalRp] = useState("");
  const [evalCodesText, setEvalCodesText] = useState("");
  const [evalAllowInactive, setEvalAllowInactive] = useState(true);
  const [evalResult, setEvalResult] = useState<DiscountEvaluationResult | null>(null);

  useEffect(() => {
    if (!propProductId && products[0]) {
      setPropProductId(String(products[0].id));
    }
  }, [products, propProductId]);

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

  const loadCandidateData = useCallback(
    async (options: { preserveStatusMessages?: boolean } = {}) => {
      const gen = ++loadGenRef.current;
      if (!canAdminManage) {
        loadInFlightRef.current = false;
        setLoading(false);
        return;
      }
      if (
        typeof dataSource.listTaxTreatments !== "function" &&
        typeof dataSource.listPriceProposals !== "function" &&
        typeof dataSource.listDiscountRules !== "function"
      ) {
        loadInFlightRef.current = false;
        setLoading(false);
        return;
      }
      loadInFlightRef.current = true;
      setLoading(true);
      if (!options.preserveStatusMessages) {
        setErrorMsg(null);
      }
      try {
        const [taxes, propsList, rules] = await Promise.all([
          typeof dataSource.listTaxTreatments === "function"
            ? dataSource.listTaxTreatments()
            : Promise.resolve([]),
          typeof dataSource.listPriceProposals === "function"
            ? dataSource.listPriceProposals()
            : Promise.resolve([]),
          typeof dataSource.listDiscountRules === "function"
            ? dataSource.listDiscountRules()
            : Promise.resolve([]),
        ]);
        if (loadGenRef.current !== gen) return;
        setTaxTreatments(taxes);
        setProposals(propsList);
        setDiscountRules(rules);
      } catch (error) {
        if (loadGenRef.current !== gen) return;
        handleApiError(error, "Gagal memuat data kandidat harga dan diskon.");
      } finally {
        if (loadGenRef.current === gen) {
          loadInFlightRef.current = false;
          setLoading(false);
        }
      }
    },
    [canAdminManage, dataSource, handleApiError],
  );

  const reconcileAfterMutation = useCallback(() => {
    const hadInFlightLoad = loadInFlightRef.current;
    loadGenRef.current += 1;
    if (hadInFlightLoad) {
      void loadCandidateData({ preserveStatusMessages: true });
    } else {
      loadInFlightRef.current = false;
      setLoading(false);
    }
  }, [loadCandidateData]);

  useEffect(() => {
    void loadCandidateData();
  }, [loadCandidateData]);

  const selectedProduct = products.find((p) => String(p.id) === propProductId) ?? null;

  async function handleSimulate(event: FormEvent) {
    event.preventDefault();
    if (!canAdminManage) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (typeof dataSource.simulateMarkupVsMargin !== "function") {
      setErrorMsg("Kontrak simulasi markup/margin belum tersedia.");
      return;
    }
    const costRp = Number(simCostRp);
    const sellingPriceRp = Number(simSellingRp);
    if (!Number.isSafeInteger(costRp) || costRp <= 0 || !Number.isSafeInteger(sellingPriceRp) || sellingPriceRp <= 0) {
      setErrorMsg("Basis biaya dan harga jual simulasi wajib bilangan bulat positif.");
      return;
    }
    setBusyAction("simulate");
    try {
      const result = await dataSource.simulateMarkupVsMargin({ costRp, sellingPriceRp });
      setSimResult(result);
    } catch (error) {
      handleApiError(error, "Gagal menjalankan simulasi markup/margin.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleConfigureTax(event: FormEvent) {
    event.preventDefault();
    if (!canAdminManage) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (typeof dataSource.configureTaxTreatment !== "function") {
      setErrorMsg("Kontrak konfigurasi perlakuan pajak belum tersedia.");
      return;
    }
    if (taxRateBps.trim().length === 0) {
      setErrorMsg("Tarif pajak (bps) wajib diisi eksplisit (tidak menggunakan tarif default 11%).");
      return;
    }
    const rateBps = Number(taxRateBps);
    const version = Number(taxVersion);
    const effectiveAtMs = taxEffectiveDate ? Date.parse(taxEffectiveDate) : NaN;
    if (!Number.isFinite(effectiveAtMs) || effectiveAtMs < 0) {
      setErrorMsg("Tanggal efektif perlakuan pajak wajib diisi dengan format tanggal valid.");
      return;
    }
    setBusyAction("tax");
    try {
      const created = await dataSource.configureTaxTreatment({
        code: taxCode,
        name: taxName,
        taxMode,
        rateBps,
        roundingPolicy: taxRounding,
        version,
        effectiveAtMs,
        active: taxActive,
      });
      reconcileAfterMutation();
      setTaxTreatments((prev) => upsertById(prev, created));
      setTaxCode("");
      setTaxName("");
      setTaxRateBps("");
      setSuccessMsg(`Perlakuan pajak ${created.code} v${created.version} tersimpan (kandidat).`);
    } catch (error) {
      handleApiError(error, "Gagal menyimpan perlakuan pajak.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCreateProposal(event: FormEvent) {
    event.preventDefault();
    if (!canAdminManage) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setPropConflict(null);
    if (typeof dataSource.createPriceProposal !== "function") {
      setErrorMsg("Kontrak pengajuan usulan harga belum tersedia.");
      return;
    }
    if (!selectedProduct) {
      setErrorMsg("Pilih produk terlebih dahulu untuk membuat usulan harga.");
      return;
    }
    const costBasisRp = Number(propCostBasisRp);
    const rateBps = Number(propRateBps);
    const roundingStepRp = Number(propRoundingStep);
    if (propRateBps.trim().length === 0 || !Number.isSafeInteger(rateBps) || rateBps < 0) {
      setErrorMsg("Rate formula (bps) wajib bilangan bulat non-negatif.");
      return;
    }
    setBusyAction("proposal");
    try {
      const created = await dataSource.createPriceProposal({
        productId: selectedProduct.id,
        expectedCurrentPriceRp: selectedProduct.priceRp,
        costBasisRp,
        taxTreatmentId: propTaxId ? Number(propTaxId) : null,
        mode: propMode,
        rateBps,
        roundingPolicy: propRounding,
        roundingStepRp,
        reason: propReason,
      });
      reconcileAfterMutation();
      setProposals((prev) => upsertById(prev, created));
      setSuccessMsg(
        `Usulan #${created.id} dibuat (${formatRupiah(created.beforePriceRp)} -> ${formatRupiah(created.proposedPriceRp)}). Harga aktif belum berubah sebelum persetujuan.`,
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setPropConflict(error.message);
      } else {
        handleApiError(error, "Gagal membuat usulan harga.");
      }
    } finally {
      setBusyAction(null);
    }
  }

  async function handleApproveProposal(proposal: PriceProposalDto) {
    if (!canAdminManage) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setPropConflict(null);
    if (typeof dataSource.approvePriceProposal !== "function") {
      setErrorMsg("Kontrak persetujuan harga belum tersedia.");
      return;
    }
    const reason = (reviewReasons[proposal.id] ?? "").trim();
    if (!reason) {
      setErrorMsg("Alasan persetujuan wajib diisi sebelum menyetujui perubahan harga.");
      return;
    }
    setBusyAction(`approve-${proposal.id}`);
    try {
      const updated = await dataSource.approvePriceProposal(proposal.id, reason);
      reconcileAfterMutation();
      setProposals((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      await onReloadProducts();
      setSuccessMsg(
        `Usulan #${updated.id} disetujui: harga berubah ${formatRupiah(updated.beforePriceRp)} -> ${formatRupiah(updated.proposedPriceRp)}.`,
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setPropConflict(error.message);
      } else {
        handleApiError(error, "Gagal menyetujui usulan harga.");
      }
    } finally {
      setBusyAction(null);
    }
  }

  async function handleRejectProposal(proposal: PriceProposalDto) {
    if (!canAdminManage) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (typeof dataSource.rejectPriceProposal !== "function") {
      setErrorMsg("Kontrak penolakan usulan harga belum tersedia.");
      return;
    }
    const reason = (reviewReasons[proposal.id] ?? "").trim();
    if (!reason) {
      setErrorMsg("Alasan penolakan wajib diisi.");
      return;
    }
    setBusyAction(`reject-${proposal.id}`);
    try {
      const updated = await dataSource.rejectPriceProposal(proposal.id, reason);
      reconcileAfterMutation();
      setProposals((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSuccessMsg(`Usulan #${updated.id} ditolak; harga efektif tetap.`);
    } catch (error) {
      handleApiError(error, "Gagal menolak usulan harga.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleConfigureDiscount(event: FormEvent) {
    event.preventDefault();
    if (!canAdminManage) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (typeof dataSource.configureDiscountRule !== "function") {
      setErrorMsg("Kontrak aturan diskon belum tersedia.");
      return;
    }
    const allowedRoles: Array<"ADMIN" | "CASHIER"> = [];
    if (discAllowAdmin) allowedRoles.push("ADMIN");
    if (discAllowCashier) allowedRoles.push("CASHIER");
    if (allowedRoles.length === 0) {
      setErrorMsg("Pilih minimal satu role yang diizinkan untuk aturan diskon.");
      return;
    }
    setBusyAction("discount");
    try {
      const created = await dataSource.configureDiscountRule({
        code: discCode,
        name: discName,
        kind: discKind,
        value: Number(discValue),
        maxDiscountRp: discMaxRp.trim().length > 0 ? Number(discMaxRp) : null,
        minSubtotalRp: discMinSubtotalRp.trim().length > 0 ? Number(discMinSubtotalRp) : null,
        stackable: discStackable,
        allowedRoles,
        active: discActive,
      });
      reconcileAfterMutation();
      setDiscountRules((prev) => upsertById(prev, created));
      setDiscCode("");
      setDiscName("");
      setDiscValue("");
      setDiscMaxRp("");
      setDiscMinSubtotalRp("");
      setSuccessMsg(`Aturan diskon ${created.code} tersimpan (kandidat).`);
    } catch (error) {
      handleApiError(error, "Gagal menyimpan aturan diskon.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleEvaluateDiscounts(event: FormEvent) {
    event.preventDefault();
    if (!canEvaluateDiscounts) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (typeof dataSource.evaluateCheckoutDiscounts !== "function") {
      setErrorMsg("Kontrak evaluasi diskon server belum tersedia.");
      return;
    }
    const ruleCodes = evalCodesText
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    setBusyAction("evaluate");
    try {
      const result = await dataSource.evaluateCheckoutDiscounts({
        subtotalRp: Number(evalSubtotalRp),
        ruleCodes,
        allowInactiveCandidate: evalAllowInactive,
      });
      setEvalResult(result);
    } catch (error) {
      setEvalResult(null);
      handleApiError(error, "Evaluasi diskon ditolak server.");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <section aria-label="Pengaturan Harga, Pajak, Usulan, dan Diskon Kandidat" className="admin-stack">
      <div className="admin-card">
        <div className="admin-card__header">
          <div>
            <h2 className="admin-card__title">Pengaturan Harga, Pajak & Diskon (Kandidat V2-WP-020)</h2>
            <p className="admin-card__desc">
              Mode Kandidat — Belum aktif untuk toko sebelum pengesahan tertulis BIZ-04 s.d. BIZ-07.
              Menu harga lama tetap berjalan untuk produk tanpa aturan baru.
            </p>
          </div>
          {canAdminManage && (
            <Button
              type="button"
              variant="secondary"
              disabled={loading || busyAction !== null}
              onClick={() => void loadCandidateData()}
            >
              Muat ulang kandidat
            </Button>
          )}
        </div>

        <StatusMessage
          tone="warning"
          text="BIZ-04 s.d. BIZ-07 masih PENDING. Tarif pajak dan pembulatan wajib diisi eksplisit tanpa nilai default 11%."
        />

        {isReadOnly && (
          <div style={{ marginTop: "8px" }}>
            <StatusMessage
              tone="info"
              text="Mode Lihat Saja (Kru Stok): mutasi perlakuan pajak, usulan harga, persetujuan, dan aturan diskon khusus Admin."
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

      {/* 1. Simulasi Markup vs Margin (V2-TASK-044) */}
      {canAdminManage && (
        <div className="admin-card">
        <h3 className="admin-card__title">1. Simulasi Markup vs Margin (Preview Non-Persisten)</h3>
        <form onSubmit={handleSimulate} noValidate className="search__row" style={{ alignItems: "flex-end", marginTop: "8px" }}>
          <div>
            <label htmlFor={`${baseId}-sim-cost`} className="field-label">
              Basis Biaya / HPP (Rp)
            </label>
            <input
              id={`${baseId}-sim-cost`}
              className="input"
              type="number"
              min={1}
              value={simCostRp}
              onChange={(e) => setSimCostRp(e.target.value)}
              disabled={busyAction !== null}
            />
          </div>
          <div>
            <label htmlFor={`${baseId}-sim-sell`} className="field-label">
              Harga Jual Simulasi (Rp)
            </label>
            <input
              id={`${baseId}-sim-sell`}
              className="input"
              type="number"
              min={1}
              value={simSellingRp}
              onChange={(e) => setSimSellingRp(e.target.value)}
              disabled={busyAction !== null}
            />
          </div>
          <Button type="submit" variant="secondary" disabled={busyAction !== null}>
            Simulasikan Markup vs Margin
          </Button>
        </form>
        {simResult && (
          <div style={{ marginTop: "10px" }} data-testid="sim-result">
            <p>
              Selisih: <strong>{formatRupiah(simResult.diffRp)}</strong> · Markup (terhadap biaya):{" "}
              <strong>{simResult.markupPct}%</strong> ({simResult.markupBps} bps) · Margin (terhadap harga jual):{" "}
              <strong>{simResult.marginPct}%</strong> ({simResult.marginBps} bps) · Status:{" "}
              <strong>Preview saja (tidak disimpan)</strong>
            </p>
          </div>
        )}
        </div>
      )}

      {/* 2. Perlakuan Pajak (V2-TASK-046) */}
      {canAdminManage && (
        <div className="admin-card">
        <h3 className="admin-card__title">2. Perlakuan Pajak Tervalidasi</h3>
        {!isReadOnly && (
          <form onSubmit={handleConfigureTax} noValidate style={{ display: "grid", gap: "10px", marginTop: "8px" }}>
            <div className="search__row">
              <div>
                <label htmlFor={`${baseId}-tax-code`} className="field-label">Kode Pajak</label>
                <input
                  id={`${baseId}-tax-code`}
                  className="input"
                  type="text"
                  value={taxCode}
                  onChange={(e) => setTaxCode(e.target.value)}
                  placeholder="Mis. TAX-CAND-A"
                  required
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-tax-name`} className="field-label">Nama Perlakuan</label>
                <input
                  id={`${baseId}-tax-name`}
                  className="input"
                  type="text"
                  value={taxName}
                  onChange={(e) => setTaxName(e.target.value)}
                  placeholder="Nama perlakuan pajak"
                  required
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-tax-mode`} className="field-label">Mode Pajak</label>
                <select
                  id={`${baseId}-tax-mode`}
                  className="input"
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value as TaxTreatmentMode)}
                >
                  <option value="NONE">NONE</option>
                  <option value="INCLUDED">INCLUDED</option>
                  <option value="EXCLUDED">EXCLUDED</option>
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-tax-rate`} className="field-label">Tarif (bps, eksplisit)</label>
                <input
                  id={`${baseId}-tax-rate`}
                  className="input"
                  type="number"
                  min={0}
                  max={10000}
                  value={taxRateBps}
                  onChange={(e) => setTaxRateBps(e.target.value)}
                  placeholder="0 - 10000"
                />
              </div>
            </div>
            <div className="search__row" style={{ alignItems: "flex-end" }}>
              <div>
                <label htmlFor={`${baseId}-tax-round`} className="field-label">Pembulatan</label>
                <select
                  id={`${baseId}-tax-round`}
                  className="input"
                  value={taxRounding}
                  onChange={(e) => setTaxRounding(e.target.value as PricingRoundingPolicy)}
                >
                  <option value="ROUND">ROUND</option>
                  <option value="FLOOR">FLOOR</option>
                  <option value="CEIL">CEIL</option>
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-tax-ver`} className="field-label">Versi</label>
                <input
                  id={`${baseId}-tax-ver`}
                  className="input"
                  type="number"
                  min={1}
                  value={taxVersion}
                  onChange={(e) => setTaxVersion(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-tax-eff`} className="field-label">Tanggal Efektif</label>
                <input
                  id={`${baseId}-tax-eff`}
                  className="input"
                  type="date"
                  value={taxEffectiveDate}
                  onChange={(e) => setTaxEffectiveDate(e.target.value)}
                />
              </div>
              <label className="checkbox-row">
                <input type="checkbox" checked={taxActive} onChange={(e) => setTaxActive(e.target.checked)} />
                <span>Aktifkan kandidat</span>
              </label>
              <Button type="submit" variant="primary" disabled={busyAction !== null}>
                Simpan Perlakuan Pajak
              </Button>
            </div>
          </form>
        )}

        {taxTreatments.length === 0 ? (
          <p className="muted" style={{ marginTop: "8px" }}>Belum ada perlakuan pajak terdaftar.</p>
        ) : (
          <div className="table-wrap" style={{ marginTop: "8px" }}>
            <table className="table" aria-label="Daftar perlakuan pajak">
              <thead>
                <tr>
                  <th scope="col">Kode</th>
                  <th scope="col">Nama</th>
                  <th scope="col">Mode</th>
                  <th scope="col">Tarif (bps)</th>
                  <th scope="col">Versi</th>
                  <th scope="col">Efektif</th>
                </tr>
              </thead>
              <tbody>
                {taxTreatments.map((t) => (
                  <tr key={t.id}>
                    <td>{t.code}</td>
                    <td>{t.name}</td>
                    <td>{t.taxMode}</td>
                    <td>{t.rateBps}</td>
                    <td>v{t.version}</td>
                    <td>{new Date(t.effectiveAtMs).toISOString().slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      )}

      {/* 3. Rekomendasi & Persetujuan Perubahan Harga (V2-TASK-048 & V2-TASK-050) */}
      {canAdminManage && (
        <div className="admin-card">
        <h3 className="admin-card__title">3. Usulan & Persetujuan Perubahan Harga</h3>

        {propConflict && (
          <div style={{ marginTop: "8px" }}>
            <StatusMessage tone="warning" text={propConflict} />
            <div style={{ marginTop: "6px" }}>
              <Button type="button" variant="secondary" onClick={() => void onReloadProducts()}>
                Muat ulang produk (pertahankan draft)
              </Button>
            </div>
          </div>
        )}

        {!isReadOnly && (
          <form onSubmit={handleCreateProposal} noValidate style={{ display: "grid", gap: "10px", marginTop: "8px" }}>
            <div className="search__row">
              <div>
                <label htmlFor={`${baseId}-prop-prod`} className="field-label">Produk</label>
                <select
                  id={`${baseId}-prop-prod`}
                  className="input"
                  value={propProductId}
                  onChange={(e) => setPropProductId(e.target.value)}
                >
                  {products.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.sku} — {p.name} (Saat ini: {formatRupiah(p.priceRp)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-prop-cost`} className="field-label">Basis Biaya / HPP (Rp)</label>
                <input
                  id={`${baseId}-prop-cost`}
                  className="input"
                  type="number"
                  min={1}
                  value={propCostBasisRp}
                  onChange={(e) => setPropCostBasisRp(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-prop-tax`} className="field-label">Perlakuan Pajak (opsional)</label>
                <select
                  id={`${baseId}-prop-tax`}
                  className="input"
                  value={propTaxId}
                  onChange={(e) => setPropTaxId(e.target.value)}
                >
                  <option value="">Tanpa perlakuan pajak</option>
                  {taxTreatments.map((t) => (
                    <option key={t.id} value={String(t.id)}>
                      {t.code} v{t.version} ({t.taxMode} {t.rateBps} bps)
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="search__row" style={{ alignItems: "flex-end" }}>
              <div>
                <label htmlFor={`${baseId}-prop-mode`} className="field-label">Mode Formula</label>
                <select
                  id={`${baseId}-prop-mode`}
                  className="input"
                  value={propMode}
                  onChange={(e) => setPropMode(e.target.value as PricingFormulaMode)}
                >
                  <option value="MARKUP">MARKUP</option>
                  <option value="MARGIN">MARGIN</option>
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-prop-rate`} className="field-label">Rate (bps)</label>
                <input
                  id={`${baseId}-prop-rate`}
                  className="input"
                  type="number"
                  min={0}
                  value={propRateBps}
                  onChange={(e) => setPropRateBps(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-prop-round`} className="field-label">Pembulatan</label>
                <select
                  id={`${baseId}-prop-round`}
                  className="input"
                  value={propRounding}
                  onChange={(e) => setPropRounding(e.target.value as PricingRoundingPolicy)}
                >
                  <option value="ROUND">ROUND</option>
                  <option value="FLOOR">FLOOR</option>
                  <option value="CEIL">CEIL</option>
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-prop-step`} className="field-label">Kelipatan (Rp)</label>
                <input
                  id={`${baseId}-prop-step`}
                  className="input"
                  type="number"
                  min={1}
                  value={propRoundingStep}
                  onChange={(e) => setPropRoundingStep(e.target.value)}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label htmlFor={`${baseId}-prop-reason`} className="field-label">Alasan Usulan</label>
                <input
                  id={`${baseId}-prop-reason`}
                  className="input"
                  type="text"
                  value={propReason}
                  onChange={(e) => setPropReason(e.target.value)}
                  placeholder="Mis. Penyesuaian biaya beli"
                  required
                />
              </div>
              <Button type="submit" variant="primary" disabled={busyAction !== null}>
                Ajukan Usulan Harga
              </Button>
            </div>
          </form>
        )}

        {proposals.length === 0 ? (
          <p className="muted" style={{ marginTop: "8px" }}>Belum ada usulan perubahan harga.</p>
        ) : (
          <div className="table-wrap" style={{ marginTop: "8px" }}>
            <table className="table" aria-label="Daftar usulan harga">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Produk</th>
                  <th scope="col">Sebelum</th>
                  <th scope="col">Usulan</th>
                  <th scope="col">Formula</th>
                  <th scope="col">Status</th>
                  <th scope="col">Review Admin</th>
                </tr>
              </thead>
              <tbody>
                {proposals.map((prop) => {
                  const prod = products.find((p) => p.id === prop.productId);
                  return (
                    <tr key={prop.id}>
                      <td>#{prop.id}</td>
                      <td>{prod ? `${prod.sku} — ${prod.name}` : `#${prop.productId}`}</td>
                      <td>{formatRupiah(prop.beforePriceRp)}</td>
                      <td>{formatRupiah(prop.proposedPriceRp)}</td>
                      <td>{prop.mode} {prop.rateBps} bps</td>
                      <td>{prop.status}</td>
                      <td>
                        {prop.status === "PENDING" && !isReadOnly ? (
                          <div className="search__row" style={{ gap: "6px" }}>
                            <input
                              aria-label={`Alasan review usulan ${prop.id}`}
                              className="input"
                              type="text"
                              placeholder="Alasan persetujuan/penolakan"
                              value={reviewReasons[prop.id] ?? ""}
                              onChange={(e) =>
                                setReviewReasons((prev) => ({ ...prev, [prop.id]: e.target.value }))
                              }
                            />
                            <Button
                              type="button"
                              variant="primary"
                              disabled={busyAction !== null}
                              onClick={() => void handleApproveProposal(prop)}
                            >
                              Setujui Harga
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              disabled={busyAction !== null}
                              onClick={() => void handleRejectProposal(prop)}
                            >
                              Tolak Usulan
                            </Button>
                          </div>
                        ) : (
                          <span>{prop.reviewReason ?? "Menunggu review"}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        </div>
      )}

      {/* 4. Aturan Diskon Nominal/Persentase & Evaluasi Server (V2-TASK-052) */}
      {(canAdminManage || canEvaluateDiscounts) && (
        <div className="admin-card">
          <h3 className="admin-card__title">4. Aturan Diskon & Evaluasi Server (Anti-Manipulasi Klien)</h3>
          {canAdminManage && (
          <form onSubmit={handleConfigureDiscount} noValidate style={{ display: "grid", gap: "10px", marginTop: "8px" }}>
            <div className="search__row">
              <div>
                <label htmlFor={`${baseId}-disc-code`} className="field-label">Kode Diskon</label>
                <input
                  id={`${baseId}-disc-code`}
                  className="input"
                  type="text"
                  value={discCode}
                  onChange={(e) => setDiscCode(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-disc-name`} className="field-label">Nama Aturan</label>
                <input
                  id={`${baseId}-disc-name`}
                  className="input"
                  type="text"
                  value={discName}
                  onChange={(e) => setDiscName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-disc-kind`} className="field-label">Jenis</label>
                <select
                  id={`${baseId}-disc-kind`}
                  className="input"
                  value={discKind}
                  onChange={(e) => setDiscKind(e.target.value as DiscountRuleKind)}
                >
                  <option value="NOMINAL">NOMINAL (Rp)</option>
                  <option value="PERCENT_BPS">PERCENT_BPS (bps)</option>
                </select>
              </div>
              <div>
                <label htmlFor={`${baseId}-disc-val`} className="field-label">Nilai</label>
                <input
                  id={`${baseId}-disc-val`}
                  className="input"
                  type="number"
                  min={0}
                  value={discValue}
                  onChange={(e) => setDiscValue(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="search__row" style={{ alignItems: "flex-end" }}>
              <div>
                <label htmlFor={`${baseId}-disc-max`} className="field-label">Maks Diskon (Rp)</label>
                <input
                  id={`${baseId}-disc-max`}
                  className="input"
                  type="number"
                  min={0}
                  value={discMaxRp}
                  onChange={(e) => setDiscMaxRp(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-disc-min`} className="field-label">Min Subtotal (Rp)</label>
                <input
                  id={`${baseId}-disc-min`}
                  className="input"
                  type="number"
                  min={0}
                  value={discMinSubtotalRp}
                  onChange={(e) => setDiscMinSubtotalRp(e.target.value)}
                />
              </div>
              <label className="checkbox-row">
                <input type="checkbox" checked={discStackable} onChange={(e) => setDiscStackable(e.target.checked)} />
                <span>Dapat ditumpuk</span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={discAllowAdmin} onChange={(e) => setDiscAllowAdmin(e.target.checked)} />
                <span>Izin ADMIN</span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={discAllowCashier} onChange={(e) => setDiscAllowCashier(e.target.checked)} />
                <span>Izin CASHIER</span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={discActive} onChange={(e) => setDiscActive(e.target.checked)} />
                <span>Aktif</span>
              </label>
              <Button type="submit" variant="primary" disabled={busyAction !== null}>
                Simpan Aturan Diskon
              </Button>
            </div>
          </form>
        )}

        {canAdminManage && discountRules.length > 0 && (
          <div className="table-wrap" style={{ marginTop: "8px" }}>
            <table className="table" aria-label="Daftar aturan diskon">
              <thead>
                <tr>
                  <th scope="col">Kode</th>
                  <th scope="col">Nama</th>
                  <th scope="col">Jenis</th>
                  <th scope="col">Nilai</th>
                  <th scope="col">Stackable</th>
                  <th scope="col">Izin Role</th>
                </tr>
              </thead>
              <tbody>
                {discountRules.map((r) => (
                  <tr key={r.id}>
                    <td>{r.code}</td>
                    <td>{r.name}</td>
                    <td>{r.kind}</td>
                    <td>{r.kind === "NOMINAL" ? formatRupiah(r.value) : `${r.value} bps`}</td>
                    <td>{r.stackable ? "Ya" : "Tidak"}</td>
                    <td>{r.allowedRoles.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canEvaluateDiscounts && (
          <form onSubmit={handleEvaluateDiscounts} noValidate className="search__row" style={{ alignItems: "flex-end", marginTop: "12px" }}>
          <div>
            <label htmlFor={`${baseId}-eval-sub`} className="field-label">Subtotal Uji (Rp)</label>
            <input
              id={`${baseId}-eval-sub`}
              className="input"
              type="number"
              min={0}
              value={evalSubtotalRp}
              onChange={(e) => setEvalSubtotalRp(e.target.value)}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor={`${baseId}-eval-codes`} className="field-label">Kode Diskon (pisahkan koma)</label>
            <input
              id={`${baseId}-eval-codes`}
              className="input"
              type="text"
              value={evalCodesText}
              onChange={(e) => setEvalCodesText(e.target.value)}
              placeholder="DISC10, POT5000"
            />
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={evalAllowInactive}
              onChange={(e) => setEvalAllowInactive(e.target.checked)}
            />
            <span>Izinkan kandidat non-aktif</span>
          </label>
            <Button type="submit" variant="secondary" disabled={busyAction !== null}>
              Uji Evaluasi Diskon
            </Button>
          </form>
        )}
        {canEvaluateDiscounts && evalResult && (
          <div style={{ marginTop: "8px" }} data-testid="eval-discount-result">
            <p>
              Subtotal: <strong>{formatRupiah(evalResult.subtotalRp)}</strong> · Diskon Server:{" "}
              <strong>{formatRupiah(evalResult.totalDiscountRp)}</strong> · Total Akhir:{" "}
              <strong>{formatRupiah(evalResult.finalTotalRp)}</strong> · Diterapkan:{" "}
              <strong>{evalResult.appliedCodes.join(", ") || "-"}</strong>
            </p>
          </div>
        )}
        </div>
      )}
    </section>
  );
}
