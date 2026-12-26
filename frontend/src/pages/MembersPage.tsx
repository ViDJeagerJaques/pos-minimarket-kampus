import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api/errors";
import type {
  MemberBillingSummaryRow,
  MemberGroupCode,
  MemberPublicSummary,
  PosDataSource,
  SessionUser,
} from "../api/types";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { MoneyText } from "../components/MoneyText";
import { StatusMessage } from "../components/StatusMessage";

interface MembersPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
}

const GROUP_LABEL: Record<MemberGroupCode, string> = {
  DOSEN: "Dosen",
  KARYAWAN: "Karyawan",
  UMUM_PENDING_BIZ12: "Umum (Pending BIZ-12)",
};

function formatDateId(ms: number): string {
  return new Date(ms).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return fallback;
}

export function MembersPage({ dataSource, currentUser, onSessionExpired }: MembersPageProps) {
  const isAdmin = currentUser.role === "ADMIN";
  const formId = useId();
  const [query, setQuery] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [members, setMembers] = useState<MemberPublicSummary[]>([]);
  const [receivablesMap, setReceivablesMap] = useState<Record<number, number>>({});
  const [receivableGateNote, setReceivableGateNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const searchSeqRef = useRef(0);
  const billingSeqRef = useRef(0);

  const [memberCode, setMemberCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [memberGroup, setMemberGroup] = useState<MemberGroupCode>("KARYAWAN");
  const [creditEligible, setCreditEligible] = useState(false);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [selectedMember, setSelectedMember] = useState<MemberPublicSummary | null>(null);
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [billingInfo, setBillingInfo] = useState<MemberBillingSummaryRow[] | null>(null);

  const [confirmToggle, setConfirmToggle] = useState<MemberPublicSummary | null>(null);
  const [toggling, setToggling] = useState(false);
  const lastSearchRef = useRef<{ q: string; includeInactive: boolean } | null>(null);

  const loadMembers = useCallback(
    async (searchText: string, showInactive: boolean) => {
      const trimmed = searchText.trim();
      if (!trimmed) {
        searchSeqRef.current += 1;
        setMembers([]);
        setReceivablesMap({});
        setHasSearched(false);
        setLoading(false);
        setErrorMsg("Masukkan nama atau kode member untuk mencari.");
        return;
      }
      if (!dataSource.lookupMembers) {
        setErrorMsg("Layanan pencarian member belum tersedia pada sumber data ini.");
        setLoading(false);
        return;
      }
      const seq = ++searchSeqRef.current;
      lastSearchRef.current = { q: trimmed, includeInactive: isAdmin ? showInactive : false };
      setHasSearched(true);
      setLoading(true);
      setErrorMsg(null);
      try {
        const rows = await dataSource.lookupMembers({
          q: trimmed,
          includeInactive: isAdmin ? showInactive : false,
          limit: 100,
        });
        if (seq !== searchSeqRef.current) return;
        setMembers(rows);
      } catch (failure: unknown) {
        if (seq !== searchSeqRef.current) return;
        if (failure instanceof ApiError && failure.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setMembers([]);
        setErrorMsg(getErrorText(failure, "Data member gagal dimuat."));
      } finally {
        if (seq === searchSeqRef.current) {
          setLoading(false);
        }
      }

      if (isAdmin && dataSource.getReceivablesDataset) {
        try {
          const ds = await dataSource.getReceivablesDataset();
          if (seq !== searchSeqRef.current) return;
          const map: Record<number, number> = {};
          for (const row of ds.rows) {
            map[row.memberId] = (map[row.memberId] ?? 0) + row.outstandingRp;
          }
          setReceivablesMap(map);
          setReceivableGateNote(null);
        } catch (failure: unknown) {
          if (seq !== searchSeqRef.current) return;
          if (failure instanceof ApiError && failure.isSessionExpired) {
            onSessionExpired();
            return;
          }
          setReceivablesMap({});
          setReceivableGateNote(
            getErrorText(failure, "Data tagihan piutang belum aktif pada profil ini."),
          );
        }
      }
    },
    [dataSource, isAdmin, onSessionExpired],
  );

  async function handleSearch(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSuccessMsg(null);
    await loadMembers(query, includeInactive);
  }

  async function handleCreateMember(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!isAdmin || !dataSource.createMember) return;
    const code = memberCode.trim();
    const name = fullName.trim();
    if (!code) {
      setErrorMsg("Kode member wajib diisi.");
      return;
    }
    if (!name) {
      setErrorMsg("Nama lengkap member wajib diisi.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const created = await dataSource.createMember({
        memberKey: `mbr-${code.toLowerCase().replace(/[^a-z0-9_-]/g, "-")}-${Date.now()}`,
        memberCode: code,
        fullName: name,
        memberGroup,
        active: true,
        creditEligible,
        phone: phone.trim() || null,
        note: note.trim() || null,
      });
      setMemberCode("");
      setFullName("");
      setPhone("");
      setNote("");
      setCreditEligible(false);
      setSuccessMsg(`Member "${created.fullName}" (${created.memberCode}) berhasil ditambahkan.`);
      if (lastSearchRef.current) {
        await loadMembers(lastSearchRef.current.q, lastSearchRef.current.includeInactive);
      }
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setErrorMsg(getErrorText(failure, "Member gagal disimpan."));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmStatusChange(): Promise<void> {
    if (!confirmToggle || !isAdmin || !dataSource.setMemberStatus) return;
    const target = confirmToggle;
    setToggling(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const nextActive = !target.active;
      const updated = await dataSource.setMemberStatus(target.id, {
        active: nextActive,
        reasonCode: nextActive ? "ADMIN_ACTIVATED" : "ADMIN_DEACTIVATED",
      });
      setConfirmToggle(null);
      setSuccessMsg(
        `Status member "${updated.fullName}" diubah menjadi ${updated.active ? "Aktif" : "Nonaktif"}.`,
      );
      if (lastSearchRef.current) {
        await loadMembers(lastSearchRef.current.q, lastSearchRef.current.includeInactive);
      }
    } catch (failure: unknown) {
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setConfirmToggle(null);
      setErrorMsg(getErrorText(failure, "Status member gagal diubah."));
    } finally {
      setToggling(false);
    }
  }

  async function handleInspectBilling(member: MemberPublicSummary): Promise<void> {
    const seq = ++billingSeqRef.current;
    setSelectedMember(member);
    setBillingInfo(null);
    setBillingError(null);
    if (!dataSource.getMemberBillingSummary) {
      setBillingError("Ringkasan tagihan member belum tersedia.");
      return;
    }
    setBillingLoading(true);
    try {
      const rows = await dataSource.getMemberBillingSummary({ memberId: member.id });
      if (seq !== billingSeqRef.current) return;
      setBillingInfo(rows);
    } catch (failure: unknown) {
      if (seq !== billingSeqRef.current) return;
      if (failure instanceof ApiError && failure.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setBillingError(getErrorText(failure, "Tagihan member gagal dimuat."));
    } finally {
      if (seq === billingSeqRef.current) {
        setBillingLoading(false);
      }
    }
  }

  return (
    <div className="stack">
      <section className="panel" aria-labelledby="members-title" aria-busy={loading}>
        <h1 id="members-title" className="page-title">
          Member &amp; Piutang
          {!isAdmin && <span className="chip chip--warning">Hanya lihat</span>}
        </h1>
        <p className="muted">
          Cari daftar member berdasarkan nama atau kode dan periksa status kelayakan maupun sisa
          tagihan bila modul aktif.
        </p>

        {errorMsg && <StatusMessage tone="danger" text={errorMsg} />}
        {successMsg && <StatusMessage tone="success" text={successMsg} />}
        {receivableGateNote && <StatusMessage tone="warning" text={receivableGateNote} />}

        <form className="report-toolbar" onSubmit={(e) => void handleSearch(e)}>
          <label className="field-inline" htmlFor={`${formId}-q`}>
            <span>Cari nama atau kode</span>
            <input
              id={`${formId}-q`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: M-001 atau Budi"
            />
          </label>
          {isAdmin && (
            <label className="checkbox-inline" htmlFor={`${formId}-inactive`}>
              <input
                id={`${formId}-inactive`}
                type="checkbox"
                checked={includeInactive}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setIncludeInactive(checked);
                  if (query.trim().length > 0) {
                    void loadMembers(query, checked);
                  }
                }}
              />
              <span>Tampilkan nonaktif</span>
            </label>
          )}
          <Button type="submit">
            Cari Member
          </Button>
        </form>

        {loading && <p className="muted">Memuat daftar member...</p>}
        {!loading && !hasSearched && (
          <p className="muted">Masukkan nama atau kode member lalu klik Cari Member.</p>
        )}
        {!loading && hasSearched && members.length === 0 && (
          <p className="muted">Belum ada data member yang cocok dengan pencarian ini.</p>
        )}

        {!loading && members.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama</th>
                  <th>Kelompok</th>
                  <th>Status</th>
                  <th>Kredit</th>
                  <th>Sisa Tagihan</th>
                  <th>Diperbarui</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => {
                  const outstanding = receivablesMap[m.id];
                  return (
                    <tr key={m.id}>
                      <td>{m.memberCode}</td>
                      <td>{m.fullName}</td>
                      <td>{GROUP_LABEL[m.memberGroup] ?? m.memberGroup}</td>
                      <td>
                        <span className={m.active ? "chip chip--success" : "chip chip--warning"}>
                          {m.active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td>{m.creditEligible ? "Ya" : "Tidak"}</td>
                      <td>{outstanding !== undefined ? <MoneyText amountRp={outstanding} /> : "—"}</td>
                      <td>{formatDateId(m.updatedAtMs)}</td>
                      <td>
                        <div className="action-row">
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => void handleInspectBilling(m)}
                          >
                            Lihat Tagihan
                          </Button>
                          {isAdmin && dataSource.setMemberStatus && (
                            <Button
                              type="button"
                              variant="secondary"
                              disabled={toggling}
                              onClick={() => setConfirmToggle(m)}
                            >
                              {m.active ? "Nonaktifkan" : "Aktifkan"}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedMember && (
        <section className="panel" aria-labelledby="member-billing-detail">
          <h2 id="member-billing-detail" className="section-title">
            Tagihan Member: {selectedMember.fullName} ({selectedMember.memberCode})
          </h2>
          {billingLoading && <p className="muted">Memuat ringkasan tagihan...</p>}
          {billingError && <StatusMessage tone="warning" text={billingError} />}
          {billingInfo && billingInfo.length === 0 && (
            <p className="muted">Belum ada catatan tagihan kredit untuk member ini.</p>
          )}
          {billingInfo && billingInfo.length > 0 && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Periode</th>
                    <th>Total Kredit</th>
                    <th>Pelunasan Kas</th>
                    <th>Potong Gaji</th>
                    <th>Sisa Tagihan</th>
                  </tr>
                </thead>
                <tbody>
                  {billingInfo.map((row) => (
                    <tr key={`${row.memberId}-${row.periodKey}`}>
                      <td>{row.periodKey}</td>
                      <td><MoneyText amountRp={row.creditTotalRp} /></td>
                      <td><MoneyText amountRp={row.cashRepaidRp} /></td>
                      <td><MoneyText amountRp={row.salaryDeductionTotalRp} /></td>
                      <td><strong><MoneyText amountRp={row.outstandingRp} /></strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {isAdmin && (
        <section className="panel" aria-labelledby="member-create-title">
          <h2 id="member-create-title" className="section-title">
            Tambah Member Baru
          </h2>
          <form className="form-grid" onSubmit={(e) => void handleCreateMember(e)}>
            <label htmlFor={`${formId}-code`}>
              <span>Kode Member</span>
              <input
                id={`${formId}-code`}
                type="text"
                value={memberCode}
                onChange={(e) => setMemberCode(e.target.value)}
                placeholder="M-001"
                required
              />
            </label>
            <label htmlFor={`${formId}-name`}>
              <span>Nama Lengkap</span>
              <input
                id={`${formId}-name`}
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama member"
                required
              />
            </label>
            <label htmlFor={`${formId}-group`}>
              <span>Kelompok</span>
              <select
                id={`${formId}-group`}
                value={memberGroup}
                onChange={(e) => setMemberGroup(e.target.value as MemberGroupCode)}
              >
                <option value="KARYAWAN">Karyawan</option>
                <option value="DOSEN">Dosen</option>
                <option value="UMUM_PENDING_BIZ12">Umum (Pending BIZ-12)</option>
              </select>
            </label>
            <label htmlFor={`${formId}-phone`}>
              <span>Nomor Telepon (opsional)</span>
              <input
                id={`${formId}-phone`}
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08..."
              />
            </label>
            <label htmlFor={`${formId}-note`}>
              <span>Catatan (opsional)</span>
              <input
                id={`${formId}-note`}
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Unit kerja atau catatan"
              />
            </label>
            <label className="checkbox-inline" htmlFor={`${formId}-credit`}>
              <input
                id={`${formId}-credit`}
                type="checkbox"
                checked={creditEligible}
                onChange={(e) => setCreditEligible(e.target.checked)}
              />
              <span>Izinkan kredit bila kebijakan disahkan</span>
            </label>
            <div>
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Member"}
              </Button>
            </div>
          </form>
        </section>
      )}

      {confirmToggle && (
        <ConfirmDialog
          title={confirmToggle.active ? "Nonaktifkan Member?" : "Aktifkan Member?"}
          message={`Ubah status "${confirmToggle.fullName}" (${confirmToggle.memberCode}) menjadi ${
            confirmToggle.active ? "Nonaktif" : "Aktif"
          }?`}
          confirmLabel={confirmToggle.active ? "Ya, Nonaktifkan" : "Ya, Aktifkan"}
          destructive={confirmToggle.active}
          onConfirm={() => void handleConfirmStatusChange()}
          onCancel={() => setConfirmToggle(null)}
        />
      )}
    </div>
  );
}
