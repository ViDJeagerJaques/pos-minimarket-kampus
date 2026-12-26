import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type {
  ConfigureDiscountRuleInput,
  DiscountEvaluationResult,
  DiscountRuleDto,
  DiscountRuleKind,
  MarkupMarginSimulationResult,
  PosDataSource,
  SessionUser,
} from "../api/types";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { MoneyText } from "../components/MoneyText";
import { StatusMessage } from "../components/StatusMessage";

interface PromoPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function PromoPage({ dataSource, currentUser, onSessionExpired }: PromoPageProps) {
  const isAdmin = currentUser.role === "ADMIN";
  const formId = useId();
  const [rules, setRules] = useState<DiscountRuleDto[]>([]);
  const [loading, setLoading] = useState(isAdmin);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [editingOriginalRule, setEditingOriginalRule] = useState<DiscountRuleDto | null>(null);
  const [editingAllowedRoles, setEditingAllowedRoles] = useState<Array<"ADMIN" | "CASHIER"> | null>(
    null,
  );
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<DiscountRuleKind>("NOMINAL");
  const [valueInput, setValueInput] = useState("1000");
  const [maxDiscountInput, setMaxDiscountInput] = useState("");
  const [minSubtotalInput, setMinSubtotalInput] = useState("");
  const [stackable, setStackable] = useState(false);
  const [allowCashier, setAllowCashier] = useState(true);
  const [activeFlag, setActiveFlag] = useState(true);
  const [savingRule, setSavingRule] = useState(false);
  const [confirmToggle, setConfirmToggle] = useState<DiscountRuleDto | null>(null);
  const [toggling, setToggling] = useState(false);
  const formDraftRevRef = useRef(0);
  const editSessionIdRef = useRef(0);
  const activeEditRuleIdRef = useRef<number | null>(null);
  const canUpdateRule = typeof dataSource.updateDiscountRule === "function";

  const [evalSubtotal, setEvalSubtotal] = useState("50000");
  const [evalCodes, setEvalCodes] = useState("");
  const [evalBusy, setEvalBusy] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<DiscountEvaluationResult | null>(null);

  const [simCost, setSimCost] = useState("10000");
  const [simPrice, setSimPrice] = useState("12500");
  const [simBusy, setSimBusy] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<MarkupMarginSimulationResult | null>(null);

  const loadRules = useCallback(
    async (options?: { preserveError?: boolean }) => {
      if (!isAdmin) {
        setLoading(false);
        return;
      }
      if (!dataSource.listDiscountRules) {
        setErrorMsg("Layanan daftar aturan diskon belum tersedia pada sumber data ini.");
        setLoading(false);
        return;
      }
      setLoading(true);
      if (!options?.preserveError) {
        setErrorMsg(null);
      }
      try {
        const rows = await dataSource.listDiscountRules();
        setRules(rows);
      } catch (failure: unknown) {
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setRules([]);
        setErrorMsg((prev) =>
          options?.preserveError && prev ? prev : getErrorText(failure, "Aturan diskon gagal dimuat."),
        );
      } finally {
        setLoading(false);
      }
    },
    [dataSource, isAdmin, onSessionExpired],
  );

  useEffect(() => {
    void loadRules();
  }, [loadRules]);

  function fillFormForEdit(rule: DiscountRuleDto): void {
    formDraftRevRef.current += 1;
    editSessionIdRef.current += 1;
    activeEditRuleIdRef.current = rule.id;
    setEditingRuleId(rule.id);
    setEditingOriginalRule(rule);
    setEditingAllowedRoles([...rule.allowedRoles]);
    setCode(rule.code);
    setName(rule.name);
    setKind(rule.kind);
    setValueInput(String(rule.value));
    setMaxDiscountInput(rule.maxDiscountRp === null ? "" : String(rule.maxDiscountRp));
    setMinSubtotalInput(rule.minSubtotalRp === null ? "" : String(rule.minSubtotalRp));
    setStackable(rule.stackable);
    setAllowCashier(rule.allowedRoles.includes("CASHIER"));
    setActiveFlag(rule.active);
    setSuccessMsg(null);
    setErrorMsg(null);
  }

  function resetForm(): void {
    formDraftRevRef.current += 1;
    editSessionIdRef.current += 1;
    activeEditRuleIdRef.current = null;
    setEditingRuleId(null);
    setEditingOriginalRule(null);
    setEditingAllowedRoles(null);
    setCode("");
    setName("");
    setKind("NOMINAL");
    setValueInput("1000");
    setMaxDiscountInput("");
    setMinSubtotalInput("");
    setStackable(false);
    setAllowCashier(true);
    setActiveFlag(true);
  }

  async function handleSaveRule(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!isAdmin) return;
    if (editingRuleId !== null && !dataSource.updateDiscountRule) return;
    if (editingRuleId === null && !dataSource.configureDiscountRule) return;
    const trimmedCode = code.trim();
    const trimmedName = name.trim();
    const numericVal = Number(valueInput);
    if (!trimmedCode || !trimmedName) {
      setErrorMsg("Kode dan nama aturan diskon wajib diisi.");
      return;
    }
    if (!Number.isInteger(numericVal) || numericVal < 0) {
      setErrorMsg("Nilai diskon wajib bilangan bulat >= 0.");
      return;
    }
    const maxDisc = maxDiscountInput.trim() === "" ? null : Number(maxDiscountInput);
    const minSub = minSubtotalInput.trim() === "" ? null : Number(minSubtotalInput);
    if (maxDisc !== null && (!Number.isInteger(maxDisc) || maxDisc < 0)) {
      setErrorMsg("Maksimal diskon wajib bilangan bulat >= 0.");
      return;
    }
    if (minSub !== null && (!Number.isInteger(minSub) || minSub < 0)) {
      setErrorMsg("Minimal belanja wajib bilangan bulat >= 0.");
      return;
    }

    const submitRev = formDraftRevRef.current;
    const submitEditSessionId = editSessionIdRef.current;
    setSavingRule(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      let resolvedRoles: Array<"ADMIN" | "CASHIER">;
      if (editingRuleId !== null && editingAllowedRoles !== null) {
        const hadCashier = editingAllowedRoles.includes("CASHIER");
        if (allowCashier === hadCashier) {
          resolvedRoles = [...editingAllowedRoles];
        } else if (allowCashier) {
          resolvedRoles = Array.from(new Set([...editingAllowedRoles, "CASHIER"]));
        } else {
          const withoutCashier = editingAllowedRoles.filter((role) => role !== "CASHIER");
          resolvedRoles = withoutCashier.length > 0 ? withoutCashier : ["ADMIN"];
        }
      } else {
        resolvedRoles = allowCashier ? ["ADMIN", "CASHIER"] : ["ADMIN"];
      }
      let saved: DiscountRuleDto;
      if (editingRuleId !== null && dataSource.updateDiscountRule) {
        const patch: Partial<ConfigureDiscountRuleInput> & { expectedVersion?: string } = {};
        if (!editingOriginalRule || trimmedCode !== editingOriginalRule.code) {
          patch.code = trimmedCode;
        }
        if (!editingOriginalRule || trimmedName !== editingOriginalRule.name) {
          patch.name = trimmedName;
        }
        if (!editingOriginalRule || kind !== editingOriginalRule.kind) {
          patch.kind = kind;
        }
        if (!editingOriginalRule || numericVal !== editingOriginalRule.value) {
          patch.value = numericVal;
        }
        if (!editingOriginalRule || maxDisc !== editingOriginalRule.maxDiscountRp) {
          patch.maxDiscountRp = maxDisc;
        }
        if (!editingOriginalRule || minSub !== editingOriginalRule.minSubtotalRp) {
          patch.minSubtotalRp = minSub;
        }
        if (!editingOriginalRule || stackable !== editingOriginalRule.stackable) {
          patch.stackable = stackable;
        }
        if (
          !editingOriginalRule ||
          JSON.stringify(resolvedRoles) !== JSON.stringify(editingOriginalRule.allowedRoles)
        ) {
          patch.allowedRoles = resolvedRoles;
        }
        if (!editingOriginalRule || activeFlag !== editingOriginalRule.active) {
          patch.active = activeFlag;
        }
        if (Object.keys(patch).length === 0) {
          setSavingRule(false);
          setErrorMsg("Belum ada perubahan aturan diskon untuk disimpan.");
          return;
        }
        if (editingOriginalRule?.version) {
          patch.expectedVersion = editingOriginalRule.version;
        }
        saved = await dataSource.updateDiscountRule(editingRuleId, patch);
      } else {
        saved = await dataSource.configureDiscountRule!({
          code: trimmedCode,
          name: trimmedName,
          kind,
          value: numericVal,
          maxDiscountRp: maxDisc,
          minSubtotalRp: minSub,
          stackable,
          allowedRoles: resolvedRoles,
          active: activeFlag,
        });
      }
      if (formDraftRevRef.current === submitRev) {
        resetForm();
      } else if (
        editSessionIdRef.current === submitEditSessionId &&
        activeEditRuleIdRef.current === saved.id
      ) {
        setEditingOriginalRule(saved);
      }
      setSuccessMsg(`Aturan diskon "${saved.name}" (${saved.code}) berhasil disimpan.`);
      await loadRules({ preserveError: true });
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Aturan diskon gagal disimpan."));
      if (failure instanceof ApiError && failure.status === 409) {
        await loadRules({ preserveError: true });
      }
    } finally {
      setSavingRule(false);
    }
  }

  async function handleConfirmToggle(): Promise<void> {
    if (!confirmToggle || !isAdmin || !dataSource.updateDiscountRule) return;
    const target = confirmToggle;
    setToggling(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await dataSource.updateDiscountRule(target.id, {
        active: !target.active,
        ...(target.version ? { expectedVersion: target.version } : {}),
      });
      setConfirmToggle(null);
      setSuccessMsg(
        `Aturan "${updated.code}" sekarang ${updated.active ? "Aktif" : "Nonaktif"}.`,
      );
      await loadRules({ preserveError: true });
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setConfirmToggle(null);
      setErrorMsg(getErrorText(failure, "Status aturan diskon gagal diubah."));
      if (failure instanceof ApiError && failure.status === 409) {
        await loadRules({ preserveError: true });
      }
    } finally {
      setToggling(false);
    }
  }

  async function handleEvaluate(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!dataSource.evaluateCheckoutDiscounts) {
      setEvalError("Layanan uji aturan diskon belum tersedia.");
      return;
    }
    const subtotalRp = Number(evalSubtotal);
    const ruleCodes = evalCodes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!Number.isInteger(subtotalRp) || subtotalRp < 0) {
      setEvalError("Subtotal belanja wajib bilangan bulat >= 0.");
      return;
    }
    if (ruleCodes.length === 0) {
      setEvalError("Masukkan minimal satu kode aturan diskon.");
      return;
    }
    setEvalBusy(true);
    setEvalError(null);
    try {
      const res = await dataSource.evaluateCheckoutDiscounts({
        subtotalRp,
        ruleCodes,
      });
      setEvalResult(res);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setEvalResult(null);
      setEvalError(getErrorText(failure, "Uji aturan diskon gagal dijalankan."));
    } finally {
      setEvalBusy(false);
    }
  }

  async function handleSimulatePrice(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!isAdmin || !dataSource.simulateMarkupVsMargin) return;
    const costRp = Number(simCost);
    const sellingPriceRp = Number(simPrice);
    if (!Number.isInteger(costRp) || costRp < 0 || !Number.isInteger(sellingPriceRp) || sellingPriceRp < 0) {
      setSimError("HPP dan harga jual wajib bilangan bulat >= 0.");
      return;
    }
    setSimBusy(true);
    setSimError(null);
    try {
      const res = await dataSource.simulateMarkupVsMargin({ costRp, sellingPriceRp });
      setSimResult(res);
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setSimResult(null);
      setSimError(getErrorText(failure, "Simulasi harga gagal dijalankan."));
    } finally {
      setSimBusy(false);
    }
  }

  return (
    <div className="stack">
      {isAdmin && (
        <section className="panel" aria-labelledby="promo-list-title" aria-busy={loading}>
          <h1 id="promo-list-title" className="page-title">
            Promo &amp; Aturan Diskon
          </h1>
          <p className="muted">
            Kelola aturan diskon dan uji simulasi harga sebelum serta sesudah diskon sesuai aturan
            backend.
          </p>

          {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
          {successMsg && <StatusMessage tone="success" text={successMsg} />}

          {loading && <p className="muted">Memuat daftar aturan diskon...</p>}
          {!loading && rules.length === 0 && (
            <p className="muted">Belum ada aturan diskon yang tersimpan.</p>
          )}
          {!loading && rules.length > 0 && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama</th>
                    <th>Jenis</th>
                    <th>Nilai</th>
                    <th>Min. Belanja</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((r) => (
                    <tr key={r.id}>
                      <td>{r.code}</td>
                      <td>{r.name}</td>
                      <td>{r.kind === "NOMINAL" ? "Nominal (Rp)" : "Persen (bps)"}</td>
                      <td>
                        {r.kind === "NOMINAL" ? (
                          <MoneyText amountRp={r.value} />
                        ) : (
                          `${(r.value / 100).toFixed(2)}%`
                        )}
                      </td>
                      <td>{r.minSubtotalRp !== null ? <MoneyText amountRp={r.minSubtotalRp} /> : "—"}</td>
                      <td>
                        <span className={r.active ? "chip chip--success" : "chip chip--warning"}>
                          {r.active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td>
                        <div className="action-row">
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={!canUpdateRule}
                            title={!canUpdateRule ? "Ubah aturan belum tersedia pada sumber data ini." : undefined}
                            onClick={() => fillFormForEdit(r)}
                          >
                            Ubah
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={toggling || !canUpdateRule}
                            title={!canUpdateRule ? "Ubah status belum tersedia pada sumber data ini." : undefined}
                            onClick={() => setConfirmToggle(r)}
                          >
                            {r.active ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {isAdmin && (
        <section className="panel" aria-labelledby="promo-form-title">
          <h2 id="promo-form-title" className="section-title">
            Tambah / Ubah Aturan Diskon
          </h2>
          <form className="form-grid" onSubmit={(e) => void handleSaveRule(e)}>
            <label htmlFor={`${formId}-code`}>
              <span>Kode Aturan</span>
              <input
                id={`${formId}-code`}
                type="text"
                value={code}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setCode(e.target.value);
                }}
                placeholder="HEMAT10"
                required
              />
            </label>
            <label htmlFor={`${formId}-name`}>
              <span>Nama Aturan</span>
              <input
                id={`${formId}-name`}
                type="text"
                value={name}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setName(e.target.value);
                }}
                placeholder="Diskon Hemat"
                required
              />
            </label>
            <label htmlFor={`${formId}-kind`}>
              <span>Jenis Diskon</span>
              <select
                id={`${formId}-kind`}
                value={kind}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setKind(e.target.value as DiscountRuleKind);
                }}
              >
                <option value="NOMINAL">Nominal (Rp)</option>
                <option value="PERCENT_BPS">Persentase (basis poin, 100 = 1%)</option>
              </select>
            </label>
            <label htmlFor={`${formId}-val`}>
              <span>Nilai Diskon</span>
              <input
                id={`${formId}-val`}
                type="number"
                value={valueInput}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setValueInput(e.target.value);
                }}
                required
              />
            </label>
            <label htmlFor={`${formId}-min`}>
              <span>Minimal Belanja (opsional)</span>
              <input
                id={`${formId}-min`}
                type="number"
                value={minSubtotalInput}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setMinSubtotalInput(e.target.value);
                }}
              />
            </label>
            <label htmlFor={`${formId}-max`}>
              <span>Maksimal Diskon (opsional)</span>
              <input
                id={`${formId}-max`}
                type="number"
                value={maxDiscountInput}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setMaxDiscountInput(e.target.value);
                }}
              />
            </label>
            <label className="checkbox-inline" htmlFor={`${formId}-stack`}>
              <input
                id={`${formId}-stack`}
                type="checkbox"
                checked={stackable}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setStackable(e.target.checked);
                }}
              />
              <span>Bisa digabung aturan lain</span>
            </label>
            <label className="checkbox-inline" htmlFor={`${formId}-cashier`}>
              <input
                id={`${formId}-cashier`}
                type="checkbox"
                checked={allowCashier}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setAllowCashier(e.target.checked);
                }}
              />
              <span>Izinkan dipakai Kasir</span>
            </label>
            <label className="checkbox-inline" htmlFor={`${formId}-active`}>
              <input
                id={`${formId}-active`}
                type="checkbox"
                checked={activeFlag}
                onChange={(e) => {
                  formDraftRevRef.current += 1;
                  setActiveFlag(e.target.checked);
                }}
              />
              <span>Aktif</span>
            </label>
            <div className="action-row">
              <Button type="submit" disabled={savingRule}>
                {savingRule
                  ? "Menyimpan..."
                  : editingRuleId !== null
                    ? "Simpan Perubahan Aturan"
                    : "Simpan Aturan Diskon"}
              </Button>
              {editingRuleId !== null && (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  Batal Ubah
                </Button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="panel" aria-labelledby="promo-eval-title">
        {!isAdmin ? (
          <h1 id="promo-eval-title" className="page-title">
            Uji Promo Diskon <span className="chip chip--warning">Simulasi Kasir</span>
          </h1>
        ) : (
          <h2 id="promo-eval-title" className="section-title">
            Uji Aturan Diskon
          </h2>
        )}
        <p className="muted">
          Hitung total diskon dan harga akhir sebelum serta sesudah diskon langsung melalui backend.
        </p>
        {evalError && <StatusMessage tone="danger" text={evalError} />}
        <form className="report-toolbar" onSubmit={(e) => void handleEvaluate(e)}>
          <label className="field-inline" htmlFor={`${formId}-sub`}>
            <span>Subtotal (Rp)</span>
            <input
              id={`${formId}-sub`}
              type="number"
              value={evalSubtotal}
              onChange={(e) => setEvalSubtotal(e.target.value)}
            />
          </label>
          <label className="field-inline" htmlFor={`${formId}-codes`}>
            <span>Kode Aturan (pisah koma)</span>
            <input
              id={`${formId}-codes`}
              type="text"
              value={evalCodes}
              onChange={(e) => setEvalCodes(e.target.value)}
              placeholder="HEMAT10"
            />
          </label>
          <Button type="submit" disabled={evalBusy}>
            {evalBusy ? "Menghitung..." : "Hitung Simulasi Diskon"}
          </Button>
        </form>
        {evalResult && (
          <p data-testid="discount-eval-result">
            Sebelum diskon: <strong><MoneyText amountRp={evalResult.subtotalRp} /></strong> · Total
            diskon: <strong><MoneyText amountRp={evalResult.totalDiscountRp} /></strong> · Sesudah
            diskon: <strong><MoneyText amountRp={evalResult.finalTotalRp} /></strong> (kode:{" "}
            {evalResult.appliedCodes.join(", ") || "tidak ada"})
          </p>
        )}
      </section>

      {isAdmin && (
        <section className="panel" aria-labelledby="promo-sim-title">
          <h2 id="promo-sim-title" className="section-title">
            Simulasi Harga &amp; Margin
          </h2>
          {simError && <StatusMessage tone="danger" text={simError} />}
          <form className="report-toolbar" onSubmit={(e) => void handleSimulatePrice(e)}>
            <label className="field-inline" htmlFor={`${formId}-cost`}>
              <span>HPP (Rp)</span>
              <input
                id={`${formId}-cost`}
                type="number"
                value={simCost}
                onChange={(e) => setSimCost(e.target.value)}
              />
            </label>
            <label className="field-inline" htmlFor={`${formId}-sell`}>
              <span>Harga Jual (Rp)</span>
              <input
                id={`${formId}-sell`}
                type="number"
                value={simPrice}
                onChange={(e) => setSimPrice(e.target.value)}
              />
            </label>
            <Button type="submit" disabled={simBusy}>
              {simBusy ? "Menghitung..." : "Simulasikan Harga"}
            </Button>
          </form>
          {simResult && (
            <p data-testid="price-sim-result">
              Selisih: <strong><MoneyText amountRp={simResult.diffRp} /></strong> · Markup:{" "}
              <strong>{simResult.markupPct}%</strong> · Margin:{" "}
              <strong>{simResult.marginPct}%</strong>
            </p>
          )}
        </section>
      )}

      {confirmToggle && (
        <ConfirmDialog
          title={confirmToggle.active ? "Nonaktifkan Aturan Diskon?" : "Aktifkan Aturan Diskon?"}
          message={`Ubah status aturan "${confirmToggle.name}" (${confirmToggle.code}) menjadi ${
            confirmToggle.active ? "Nonaktif" : "Aktif"
          }?`}
          confirmLabel={confirmToggle.active ? "Ya, Nonaktifkan" : "Ya, Aktifkan"}
          destructive={confirmToggle.active}
          onConfirm={() => void handleConfirmToggle()}
          onCancel={() => setConfirmToggle(null)}
        />
      )}
    </div>
  );
}
