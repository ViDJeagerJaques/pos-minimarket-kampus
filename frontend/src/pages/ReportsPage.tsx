import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ApiError } from "../api/errors";
import type {
  AllocationBalanceDto,
  DesktopSalesHistoryDataset,
  MemberBillingSummaryRow,
  MemberFundingProofDto,
  MembershipAllocationDataset,
  OperationalFinanceDataset,
  PaymentReport,
  PosDataSource,
  ProfitMarginDataset,
  ReceivablesDataset,
  SessionUser,
  SheetsSyncStatus,
  ShiftDepositsDataset,
  SupplierPurchasesDataset,
  TopProductsDataset,
} from "../api/types";
import {
  IconEye,
  IconEyeOff,
  IconBarChart,
  IconCloud,
  IconDownload,
  IconFileSpreadsheet,
  IconHardDrive,
  IconPackage,
  IconRefresh,
} from "../components/AdminIcons";
import { Button } from "../components/Button";
import {
  DailyReportPanel,
  exclusiveEndMs,
  parseDay,
  toDateInputValue,
} from "../components/DailyReportPanel";
import { MoneyText } from "../components/MoneyText";
import { MemberFundingProofNotice } from "../components/ReceiptPanel";
import { StatusMessage, type StatusTone } from "../components/StatusMessage";
import { StockReportPanel } from "../components/StockReportPanel";
import { buildExcelWorkbook } from "../domain/excel";
import { buildCsv, triggerFileDownload } from "../domain/iposFeatures";

interface ReportsPageProps {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
  initialTab?: ReportTab;
}

export type ReportTab = "payments" | "sales" | "stock" | "sync" | "member-billing" | "desktop";
type Status = { tone: StatusTone; text: string };
type ManualDataset = "daily" | "payments" | "stock";

function parseReportRupiah(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function createReportKey(prefix: string): string {
  const random =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}_${random}`;
}

function isReportPeriodKey(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value.trim());
}

function formatTime(ms: number): string {
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? "waktu tidak diketahui" : date.toLocaleString("id-ID");
}

/**
 * Halaman Laporan ADMIN dengan 4 tab internal:
 * 1. Pembayaran (Tunai vs QRIS terverifikasi terpisah)
 * 2. Penjualan (per tanggal / shift)
 * 3. Persediaan & Mutasi (ledger stok + panel detail)
 * 4. Ekspor & Sinkronisasi (Excel Lokal, Google Sheets, Ekspor Manual)
 */
export function ReportsPage({
  dataSource,
  currentUser,
  onSessionExpired,
  initialTab = "payments",
}: ReportsPageProps) {
  const [activeTab, setActiveTab] = useState<ReportTab>(initialTab);
  const candidateBillingEnabled =
    dataSource.candidateMemberEnabled === true &&
    typeof dataSource.getMemberBillingSummary === "function";
  const isAdmin = currentUser.role === "ADMIN";
  const candidateDesktopEnabled =
    isAdmin && dataSource.candidateDesktopReportsEnabled === true;

  // Kandidat V2-WP-034: rekap tagihan, operasi admin alokasi/kredit/pelunasan kandidat (fail-closed).
  const [memberBillingRows, setMemberBillingRows] = useState<MemberBillingSummaryRow[]>([]);
  const [memberBillingLoading, setMemberBillingLoading] = useState(false);
  const [memberBillingError, setMemberBillingError] = useState<string | null>(null);
  const [memberBillingMessage, setMemberBillingMessage] = useState<string | null>(null);
  const [memberBillingFilterId, setMemberBillingFilterId] = useState("");
  const [memberBillingFilterPeriod, setMemberBillingFilterPeriod] = useState("");
  const [memberBillingOnlyOutstanding, setMemberBillingOnlyOutstanding] = useState(false);
  const memberBillingSeqRef = useRef(0);
  const appliedBillingFilterRef = useRef<{
    memberId?: number;
    periodKey?: string;
    onlyOutstanding?: boolean;
  }>({ onlyOutstanding: false });
  const [operatingMemberId, setOperatingMemberId] = useState("");
  const [operatingPeriod, setOperatingPeriod] = useState("");
  const [operatingOutstandingRp, setOperatingOutstandingRp] = useState<number | null>(null);
  const [operatingMemberLabel, setOperatingMemberLabel] = useState("");
  const [candidateFundingProof, setCandidateFundingProof] = useState<MemberFundingProofDto | null>(null);
  const [candidateActionBusy, setCandidateActionBusy] = useState(false);
  const [candidateActionError, setCandidateActionError] = useState<string | null>(null);
  const [candidateActionMessage, setCandidateActionMessage] = useState<string | null>(null);
  const [allocationBalance, setAllocationBalance] = useState<AllocationBalanceDto | null>(null);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [topUpFundingSource, setTopUpFundingSource] = useState("");
  const [topUpApprovalRef, setTopUpApprovalRef] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [creditDueDays, setCreditDueDays] = useState("");
  const [creditActive, setCreditActive] = useState(true);
  const [bankRepaymentAmount, setBankRepaymentAmount] = useState("");
  const [bankRepaymentEvidenceRef, setBankRepaymentEvidenceRef] = useState("");
  const [salaryAmount, setSalaryAmount] = useState("");
  const [salaryDocumentRef, setSalaryDocumentRef] = useState("");
  const [salaryProofConfirmed, setSalaryProofConfirmed] = useState(false);

  async function loadMemberBilling(filter?: {
    memberId?: number;
    periodKey?: string;
    onlyOutstanding?: boolean;
  }): Promise<void> {
    if (!dataSource.getMemberBillingSummary) return;
    const seq = ++memberBillingSeqRef.current;
    const targetGen = operatingTargetGenRef.current;
    const targetId = operatingMemberId.trim();
    const targetPeriod = operatingPeriod.trim();
    const effectiveFilter = filter ?? appliedBillingFilterRef.current;
    setMemberBillingLoading(true);
    setMemberBillingError(null);
    try {
      const rows = await dataSource.getMemberBillingSummary(effectiveFilter);
      if (seq !== memberBillingSeqRef.current) return;
      setMemberBillingRows(rows);
      if (targetGen === operatingTargetGenRef.current && targetId !== "" && targetPeriod !== "") {
        const targetRow = rows.find(
          (row) => row.memberId === Number(targetId) && row.periodKey === targetPeriod,
        );
        if (targetRow) {
          setOperatingOutstandingRp(targetRow.outstandingRp);
          setOperatingMemberLabel(`${targetRow.memberCode} — ${targetRow.fullName}`);
        }
      }
    } catch (error) {
      if (seq !== memberBillingSeqRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setMemberBillingError(
        error instanceof Error ? error.message : "Rekap tagihan member gagal dimuat.",
      );
    } finally {
      if (seq === memberBillingSeqRef.current) setMemberBillingLoading(false);
    }
  }

  async function handleLoadMemberBilling(): Promise<void> {
    const rawId = memberBillingFilterId.trim();
    if (rawId !== "" && (!/^\d+$/.test(rawId) || !Number.isSafeInteger(Number(rawId)) || Number(rawId) <= 0)) {
      setMemberBillingError("Filter ID member harus bilangan bulat positif atau dikosongkan.");
      return;
    }
    const rawPeriod = memberBillingFilterPeriod.trim();
    if (rawPeriod !== "" && !isReportPeriodKey(rawPeriod)) {
      setMemberBillingError("Filter periode harus format YYYY-MM atau dikosongkan.");
      return;
    }
    setMemberBillingMessage(null);
    const nextFilter = {
      memberId: rawId === "" ? undefined : Number(rawId),
      periodKey: rawPeriod === "" ? undefined : rawPeriod,
      onlyOutstanding: memberBillingOnlyOutstanding,
    };
    appliedBillingFilterRef.current = nextFilter;
    await loadMemberBilling(nextFilter);
  }

  const operatingTargetGenRef = useRef(0);
  const pendingReportOpKeysRef = useRef<Map<string, string>>(new Map());

  function getStableReportOpKey(prefix: string, fingerprint: string): string {
    const existing = pendingReportOpKeysRef.current.get(fingerprint);
    if (existing) {
      return existing;
    }
    const key = createReportKey(prefix);
    pendingReportOpKeysRef.current.set(fingerprint, key);
    return key;
  }

  function selectBillingRow(row: MemberBillingSummaryRow): void {
    operatingTargetGenRef.current += 1;
    setOperatingMemberId(String(row.memberId));
    setOperatingPeriod(row.periodKey);
    setOperatingOutstandingRp(row.outstandingRp);
    setOperatingMemberLabel(`${row.memberCode} — ${row.fullName}`);
    setAllocationBalance(null);
    setCandidateFundingProof(null);
    setCandidateActionError(null);
    setCandidateActionMessage(null);
    setSalaryProofConfirmed(false);
  }

  function validateOperatingTarget(): { memberId: number; periodKey: string } | null {
    const rawId = operatingMemberId.trim();
    const periodKey = operatingPeriod.trim();
    if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(Number(rawId)) || Number(rawId) <= 0) {
      setCandidateActionError("Pilih member dari rekap atau isi ID member yang valid.");
      return null;
    }
    if (!isReportPeriodKey(periodKey)) {
      setCandidateActionError("Periode operasi wajib eksplisit berformat YYYY-MM.");
      return null;
    }
    return { memberId: Number(rawId), periodKey };
  }

  async function handleLoadAllocationBalance(): Promise<void> {
    if (!dataSource.getAllocationBalance) return;
    const target = validateOperatingTarget();
    if (!target) return;
    const targetGen = operatingTargetGenRef.current;
    setCandidateActionError(null);
    setCandidateActionBusy(true);
    try {
      const balance = await dataSource.getAllocationBalance(target.memberId, target.periodKey);
      if (targetGen !== operatingTargetGenRef.current) return;
      setAllocationBalance(balance);
      setCandidateActionMessage(
        `Saldo alokasi ${balance.periodKey}: Rp${balance.balanceRp.toLocaleString("id-ID")} (bukan piutang).`,
      );
    } catch (error) {
      if (targetGen !== operatingTargetGenRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCandidateActionError(
        error instanceof Error ? error.message : "Saldo alokasi gagal dimuat.",
      );
    } finally {
      setCandidateActionBusy(false);
    }
  }

  async function handleTopUpAllocation(): Promise<void> {
    if (!dataSource.topUpAllocation) return;
    const target = validateOperatingTarget();
    if (!target) return;
    const amountRp = parseReportRupiah(topUpAmount);
    if (amountRp === null || amountRp <= 0) {
      setCandidateActionError("Nominal top-up alokasi harus bilangan bulat positif.");
      return;
    }
    if (topUpFundingSource.trim() === "" || topUpApprovalRef.trim() === "") {
      setCandidateActionError("Sumber dana dan referensi persetujuan wajib diisi.");
      return;
    }
    const targetGen = operatingTargetGenRef.current;
    const fingerprint = `topup:${target.memberId}:${target.periodKey}:${amountRp}:${topUpFundingSource.trim()}:${topUpApprovalRef.trim()}`;
    const topUpKey = getStableReportOpKey("topup", fingerprint);
    setCandidateActionError(null);
    setCandidateActionBusy(true);
    try {
      const result = await dataSource.topUpAllocation({
        topUpKey,
        memberId: target.memberId,
        periodKey: target.periodKey,
        amountRp,
        fundingSource: topUpFundingSource.trim(),
        approvalRef: topUpApprovalRef.trim(),
      });
      pendingReportOpKeysRef.current.delete(fingerprint);
      if (targetGen === operatingTargetGenRef.current) {
        setTopUpAmount("");
        setAllocationBalance((previous) =>
          previous &&
          previous.memberId === target.memberId &&
          previous.periodKey === target.periodKey
            ? {
                ...previous,
                topUpTotalRp: previous.topUpTotalRp + (result.duplicate ? 0 : result.deltaRp),
                balanceRp: result.balanceAfterRp,
              }
            : {
                memberId: target.memberId,
                periodKey: target.periodKey,
                topUpTotalRp: result.deltaRp,
                debitTotalRp: 0,
                adjustmentTotalRp: 0,
                balanceRp: result.balanceAfterRp,
                receivableCreated: false,
              },
        );
        setCandidateActionMessage(
          `Top-up alokasi Rp${result.deltaRp.toLocaleString("id-ID")} tersimpan. Saldo alokasi Rp${result.balanceAfterRp.toLocaleString("id-ID")} — bukan piutang.`,
        );
        if (dataSource.getAllocationBalance) {
          try {
            const freshBalance = await dataSource.getAllocationBalance(target.memberId, target.periodKey);
            if (targetGen === operatingTargetGenRef.current) {
              setAllocationBalance(freshBalance);
            }
          } catch (refreshError) {
            if (refreshError instanceof ApiError && refreshError.isSessionExpired) {
              onSessionExpired();
              return;
            }
            // Top-up sudah commit; jangan laporkan gagal commit jika refresh saldo gagal.
          }
        }
      }
      await loadMemberBilling();
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCandidateActionError(
        error instanceof Error ? error.message : "Top-up alokasi gagal diproses.",
      );
    } finally {
      setCandidateActionBusy(false);
    }
  }

  async function handleSaveCreditPolicy(): Promise<void> {
    if (!dataSource.configureCreditPolicy) return;
    const target = validateOperatingTarget();
    if (!target) return;
    const creditLimitRp = parseReportRupiah(creditLimit);
    if (creditLimitRp === null) {
      setCandidateActionError("Batas kredit harus bilangan bulat non-negatif.");
      return;
    }
    let dueDays: number | null = null;
    const trimmedDueDays = creditDueDays.trim();
    if (trimmedDueDays !== "") {
      if (!/^\d+$/.test(trimmedDueDays)) {
        setCandidateActionError("Batas hari jatuh tempo harus bilangan bulat positif atau kosong.");
        return;
      }
      const parsedDueDays = Number(trimmedDueDays);
      if (!Number.isSafeInteger(parsedDueDays) || parsedDueDays <= 0) {
        setCandidateActionError("Batas hari jatuh tempo harus bilangan bulat positif atau kosong.");
        return;
      }
      dueDays = parsedDueDays;
    }
    const targetGen = operatingTargetGenRef.current;
    setCandidateActionError(null);
    setCandidateActionBusy(true);
    try {
      const policy = await dataSource.configureCreditPolicy({
        memberId: target.memberId,
        creditLimitRp,
        dueDays,
        active: creditActive,
      });
      if (targetGen === operatingTargetGenRef.current) {
        setCandidateActionMessage(
          `Kebijakan kredit member #${policy.memberId} tersimpan: limit Rp${policy.creditLimitRp.toLocaleString("id-ID")}, aktif=${policy.active}.`,
        );
      }
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCandidateActionError(
        error instanceof Error ? error.message : "Kebijakan kredit gagal disimpan.",
      );
    } finally {
      setCandidateActionBusy(false);
    }
  }

  async function handleBankProofRepayment(): Promise<void> {
    if (!dataSource.repayReceivable) return;
    const target = validateOperatingTarget();
    if (!target) return;
    if (operatingOutstandingRp === null) {
      setCandidateActionError("Pilih baris rekap terlebih dahulu agar sisa piutang diketahui.");
      return;
    }
    const amountRp = parseReportRupiah(bankRepaymentAmount);
    if (amountRp === null || amountRp <= 0) {
      setCandidateActionError("Nominal pelunasan harus bilangan bulat positif.");
      return;
    }
    if (amountRp > operatingOutstandingRp) {
      setCandidateActionError(
        "Nominal pelunasan melebihi sisa piutang periode target. Periksa kembali nominal.",
      );
      return;
    }
    if (bankRepaymentEvidenceRef.trim() === "") {
      setCandidateActionError("Referensi bukti transfer wajib diisi.");
      return;
    }
    const targetGen = operatingTargetGenRef.current;
    const fingerprint = `rep:${target.memberId}:${target.periodKey}:${amountRp}:${bankRepaymentEvidenceRef.trim()}`;
    const repaymentKey = getStableReportOpKey("rep", fingerprint);
    setCandidateActionError(null);
    setCandidateActionBusy(true);
    try {
      const result = await dataSource.repayReceivable({
        repaymentKey,
        memberId: target.memberId,
        periodKey: target.periodKey,
        amountRp,
        paymentChannel: "BANK_PROOF_MANUAL",
        evidenceRef: bankRepaymentEvidenceRef.trim(),
      });
      pendingReportOpKeysRef.current.delete(fingerprint);
      if (targetGen === operatingTargetGenRef.current) {
        const row = memberBillingRows.find(
          (item) => item.memberId === target.memberId && item.periodKey === target.periodKey,
        );
        setOperatingOutstandingRp(result.receivableBalanceAfterRp);
        setCandidateFundingProof({
          kind: "REPAYMENT_BANK",
          memberId: target.memberId,
          memberCode: row?.memberCode ?? `#${target.memberId}`,
          memberFullName: operatingMemberLabel || row?.fullName || `Member #${target.memberId}`,
          periodKey: result.periodKey,
          referenceKey: result.entryKey,
          amountRp,
          evidenceRef: bankRepaymentEvidenceRef.trim(),
          receivableBalanceAfterRp: result.receivableBalanceAfterRp,
        });
        setBankRepaymentAmount("");
        setCandidateActionMessage(
          `Pelunasan transfer Rp${amountRp.toLocaleString("id-ID")} tersimpan. Piutang berkurang; ini bukan kas fisik laci dan bukan alokasi bulanan.`,
        );
      }
      await loadMemberBilling();
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCandidateActionError(
        error instanceof Error ? error.message : "Pelunasan bukti transfer gagal diproses.",
      );
    } finally {
      setCandidateActionBusy(false);
    }
  }

  async function handleSalaryDeduction(): Promise<void> {
    if (!dataSource.settleSalaryDeduction) return;
    const target = validateOperatingTarget();
    if (!target) return;
    if (operatingOutstandingRp === null) {
      setCandidateActionError("Pilih baris rekap terlebih dahulu agar sisa piutang diketahui.");
      return;
    }
    const amountRp = parseReportRupiah(salaryAmount);
    if (amountRp === null || amountRp <= 0) {
      setCandidateActionError("Nominal potongan gaji harus bilangan bulat positif.");
      return;
    }
    if (amountRp > operatingOutstandingRp) {
      setCandidateActionError(
        "Nominal potongan gaji melebihi sisa piutang periode target. Periksa kembali nominal.",
      );
      return;
    }
    const documentRef = salaryDocumentRef.trim();
    if (documentRef === "") {
      setCandidateActionError("Referensi dokumen potongan gaji wajib diisi.");
      return;
    }
    if (!salaryProofConfirmed) {
      setCandidateActionError("Pelunasan potongan gaji memerlukan konfirmasi bukti penerimaan.");
      return;
    }
    const targetGen = operatingTargetGenRef.current;
    const fingerprint = `sal:${target.memberId}:${target.periodKey}:${amountRp}:${documentRef}`;
    const settlementKey = getStableReportOpKey("sal", fingerprint);
    setCandidateActionError(null);
    setCandidateActionBusy(true);
    try {
      const result = await dataSource.settleSalaryDeduction({
        settlementKey,
        memberId: target.memberId,
        periodKey: target.periodKey,
        amountRp,
        documentRef,
        settlementProofConfirmed: true,
      });
      pendingReportOpKeysRef.current.delete(fingerprint);
      if (targetGen === operatingTargetGenRef.current) {
        const row = memberBillingRows.find(
          (item) => item.memberId === target.memberId && item.periodKey === target.periodKey,
        );
        setOperatingOutstandingRp(result.receivableBalanceAfterRp);
        setCandidateFundingProof({
          kind: "SALARY_DEDUCTION",
          memberId: target.memberId,
          memberCode: row?.memberCode ?? `#${target.memberId}`,
          memberFullName: operatingMemberLabel || row?.fullName || `Member #${target.memberId}`,
          periodKey: result.periodKey,
          referenceKey: result.entryKey,
          amountRp,
          evidenceRef: documentRef,
          receivableBalanceAfterRp: result.receivableBalanceAfterRp,
        });
        setSalaryAmount("");
        setSalaryProofConfirmed(false);
        setCandidateActionMessage(
          `Pelunasan potongan gaji Rp${amountRp.toLocaleString("id-ID")} tersimpan berdasarkan dokumen ${documentRef}; bukan kas masuk laci dan bukan alokasi bulanan.`,
        );
      }
      await loadMemberBilling();
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCandidateActionError(
        error instanceof Error ? error.message : "Pelunasan potongan gaji gagal diproses.",
      );
    } finally {
      setCandidateActionBusy(false);
    }
  }
  const [excel, setExcel] = useState<{ file: string | null; lastSync: number | null } | null>(null);
  const [excelBusy, setExcelBusy] = useState(false);
  const [excelMessage, setExcelMessage] = useState("");
  const excelEpochRef = useRef(0);
  useEffect(() => {
    let active = true;
    const epoch = excelEpochRef.current;
    dataSource.getExcelSync?.().then(result => {
      if (active && excelEpochRef.current === epoch) setExcel(result);
    }).catch(error => {
      if (active && excelEpochRef.current === epoch && error instanceof ApiError && error.isSessionExpired) onSessionExpired();
    });
    return () => { active = false; };
  }, [dataSource, onSessionExpired]);
  async function excelAction(action: "choose" | "sync" | "open") {
    if (excelBusy) return; setExcelBusy(true); setExcelMessage("");
    try {
      if (action === "choose") { const file = await window.POS_SPIKE?.chooseExcelFile(); if (file && dataSource.configureExcelSync) { excelEpochRef.current += 1; setExcel(await dataSource.configureExcelSync(file)); setExcelMessage("Lokasi tersimpan."); } }
      if (action === "sync" && dataSource.runExcelSync) { excelEpochRef.current += 1; setExcel(await dataSource.runExcelSync()); setExcelMessage("Sinkronisasi berhasil."); }
      if (action === "open" && !(await dataSource.openExcelSync?.())) setExcelMessage("File tidak dapat dibuka. Pastikan file tersedia dan aplikasi Excel terpasang.");
    } catch (error) { if (error instanceof ApiError && error.isSessionExpired) onSessionExpired(); else setExcelMessage(error instanceof ApiError ? error.message : "Operasi Excel gagal. Periksa lokasi dan apakah file sedang dibuka."); }
    finally { setExcelBusy(false); }
  }
  const [report, setReport] = useState<PaymentReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // State Google Sheets (dipindahkan dari ProductsPage sesuai UI_UX_ADMIN.md §4.6 A)
  const [sheetsSyncStatus, setSheetsSyncStatus] = useState<SheetsSyncStatus | null>(null);
  const [sheetsSyncLoading, setSheetsSyncLoading] = useState(false);
  const [sheetsSyncStatusError, setSheetsSyncStatusError] = useState<string | null>(null);
  const [sheetsSyncReloadKey, setSheetsSyncReloadKey] = useState(0);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const configDialogRef = useRef<HTMLDivElement>(null);
  const configOpenerRef = useRef<HTMLElement | null>(null);
  const wasConfigOpenRef = useRef(false);
  useEffect(() => {
    if (configOpen) {
      if (!wasConfigOpenRef.current) {
        wasConfigOpenRef.current = true;
        configOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const firstFocusable = configDialogRef.current?.querySelector<HTMLElement>(
          'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        firstFocusable?.focus();
      }
      return;
    }
    if (wasConfigOpenRef.current) {
      wasConfigOpenRef.current = false;
      configOpenerRef.current?.focus();
      configOpenerRef.current = null;
    }
  }, [configOpen]);
  function handleConfigDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      if (!configBusy) {
        event.preventDefault();
        setWebhookSecret("");
        setConfigOpen(false);
      }
      return;
    }
    if (event.key !== "Tab") return;
    const dialog = configDialogRef.current;
    if (!dialog) return;
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusables.length === 0) return;
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [futureSalesOnly, setFutureSalesOnly] = useState(false);
  const [configBusy, setConfigBusy] = useState(false);
  const [configMessage, setConfigMessage] = useState("");
  const [configState, setConfigState] = useState<{ configured: boolean; restartRequired: boolean; legacy?: boolean } | null>(null);
  useEffect(() => {
    if (!dataSource.getSheetsConfig) return;
    let active = true;
    dataSource.getSheetsConfig().then(value => { if (active) setConfigState(value); }).catch(error => {
      if (active && error instanceof ApiError && error.isSessionExpired) onSessionExpired();
    });
    return () => { active = false; };
  }, [dataSource, onSessionExpired, sheetsSyncReloadKey]);
  async function openConfig() {
    setConfigOpen(true); setConfigMessage(""); setWebhookUrl(""); setWebhookSecret(""); setShowSecret(false); setFutureSalesOnly(false);
    try { if (dataSource.getSheetsConfig) setConfigState(await dataSource.getSheetsConfig()); }
    catch (error) { if (error instanceof ApiError && error.isSessionExpired) onSessionExpired(); else setConfigMessage("Status konfigurasi tidak dapat dimuat."); }
  }
  async function configure(action: "ping" | "save") {
    if (configBusy || !webhookUrl.trim() || webhookSecret.length === 0) return;
    setConfigBusy(true); setConfigMessage("");
    try {
      if (action === "ping" && dataSource.pingSheetsConfig) {
        const result = await dataSource.pingSheetsConfig({ webhookUrl, secret: webhookSecret });
        setConfigMessage(result.connected ? "Terhubung: receiver merespons ping." : "Gagal terhubung. Periksa URL, secret, dan jaringan.");
      } else if (action === "save" && dataSource.saveSheetsConfig) {
        await dataSource.saveSheetsConfig({ webhookUrl, secret: webhookSecret, futureSalesOnly });
        setWebhookSecret(""); setConfigState({ configured: true, restartRequired: true }); setConfigMessage("Konfigurasi tersimpan. Restart aplikasi secara manual saat aman untuk mengaktifkannya.");
      }
    } catch (error) { if (error instanceof ApiError && error.isSessionExpired) onSessionExpired(); else setConfigMessage(error instanceof ApiError ? error.message : "Operasi konfigurasi gagal."); }
    finally { setConfigBusy(false); }
  }
  const [sheetsSyncFeedback, setSheetsSyncFeedback] = useState<Status | null>(null);

  // State Ekspor Manual terpusat
  const today = toDateInputValue(new Date());
  const [manualDataset, setManualDataset] = useState<ManualDataset>("daily");
  const [manualStart, setManualStart] = useState(today);
  const [manualEnd, setManualEnd] = useState(today);
  const [manualShiftId, setManualShiftId] = useState("");
  const [manualThreshold, setManualThreshold] = useState("5");
  const [manualExporting, setManualExporting] = useState(false);
  const [manualFeedback, setManualFeedback] = useState<Status | null>(null);

  // Kandidat V2-WP-041: Laporan Desktop lintas domain (ADMIN saja, fail-closed)
  const [desktopStart, setDesktopStart] = useState(today);
  const [desktopEnd, setDesktopEnd] = useState(today);
  const [desktopPeriodKey, setDesktopPeriodKey] = useState("");
  const [desktopTopSortBy, setDesktopTopSortBy] = useState<"UNITS" | "REVENUE">("UNITS");
  const [desktopMemberQuery, setDesktopMemberQuery] = useState("");
  const [desktopLoading, setDesktopLoading] = useState(false);
  const [desktopError, setDesktopError] = useState<string | null>(null);
  const [desktopHistory, setDesktopHistory] = useState<DesktopSalesHistoryDataset | null>(null);
  const [desktopHistoryBounds, setDesktopHistoryBounds] = useState<{ startMs: number; endMs: number } | null>(null);
  const [desktopHistoryPaging, setDesktopHistoryPaging] = useState(false);
  const [desktopProfit, setDesktopProfit] = useState<ProfitMarginDataset | null>(null);
  const [desktopSuppliers, setDesktopSuppliers] = useState<SupplierPurchasesDataset | null>(null);
  const [desktopTopProducts, setDesktopTopProducts] = useState<TopProductsDataset | null>(null);
  const [desktopMembership, setDesktopMembership] = useState<MembershipAllocationDataset | null>(null);
  const [desktopReceivables, setDesktopReceivables] = useState<ReceivablesDataset | null>(null);
  const [desktopFinance, setDesktopFinance] = useState<OperationalFinanceDataset | null>(null);
  const [desktopDeposits, setDesktopDeposits] = useState<ShiftDepositsDataset | null>(null);
  const desktopSeqRef = useRef(0);

  async function loadDesktopDatasets(): Promise<void> {
    if (!candidateDesktopEnabled) return;
    const startMs = parseDay(desktopStart);
    const endMs = exclusiveEndMs(desktopEnd);
    if (startMs === null || endMs === null || startMs >= endMs) {
      setDesktopError("Rentang tanggal laporan desktop tidak valid (mulai wajib <= akhir).");
      return;
    }
    const trimmedPeriod = desktopPeriodKey.trim();
    if (trimmedPeriod !== "" && !isReportPeriodKey(trimmedPeriod)) {
      setDesktopError("Periode member/piutang wajib format YYYY-MM atau dikosongkan.");
      return;
    }
    const seq = ++desktopSeqRef.current;
    setDesktopHistoryPaging(false);
    setDesktopLoading(true);
    setDesktopError(null);
    try {
      const periodFilter = trimmedPeriod === "" ? {} : { periodKey: trimmedPeriod };
      const [hist, profit, suppliers, topProd, membership, receivables, finance, deposits] =
        await Promise.all([
          dataSource.getDesktopSalesHistory
            ? dataSource.getDesktopSalesHistory({ startMs, endMs, limit: 100 })
            : Promise.resolve(null),
          dataSource.getProfitMarginDataset
            ? dataSource.getProfitMarginDataset({ startMs, endMs })
            : Promise.resolve(null),
          dataSource.getSupplierPurchasesDataset
            ? dataSource.getSupplierPurchasesDataset({ startMs, endMs })
            : Promise.resolve(null),
          dataSource.getTopProductsDataset
            ? dataSource.getTopProductsDataset({ startMs, endMs, sortBy: desktopTopSortBy })
            : Promise.resolve(null),
          dataSource.getMembershipAllocationDataset
            ? dataSource.getMembershipAllocationDataset(periodFilter)
            : Promise.resolve(null),
          dataSource.getReceivablesDataset
            ? dataSource.getReceivablesDataset(periodFilter)
            : Promise.resolve(null),
          dataSource.getOperationalFinanceDataset
            ? dataSource.getOperationalFinanceDataset({ startMs, endMs })
            : Promise.resolve(null),
          dataSource.getShiftDepositsDataset
            ? dataSource.getShiftDepositsDataset({ startMs, endMs })
            : Promise.resolve(null),
        ]);
      if (seq !== desktopSeqRef.current) return;
      setDesktopHistory(hist);
      setDesktopHistoryBounds(hist ? { startMs, endMs } : null);
      setDesktopProfit(profit);
      setDesktopSuppliers(suppliers);
      setDesktopTopProducts(topProd);
      setDesktopMembership(membership);
      setDesktopReceivables(receivables);
      setDesktopFinance(finance);
      setDesktopDeposits(deposits);
    } catch (error) {
      if (seq !== desktopSeqRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setDesktopError(error instanceof Error ? error.message : "Dataset laporan desktop gagal dimuat.");
    } finally {
      if (seq === desktopSeqRef.current) setDesktopLoading(false);
    }
  }

  async function loadNextDesktopHistoryPage(): Promise<void> {
    if (
      !candidateDesktopEnabled ||
      !dataSource.getDesktopSalesHistory ||
      !desktopHistory?.hasMore ||
      !desktopHistory.nextCursor ||
      !desktopHistoryBounds ||
      desktopLoading ||
      desktopHistoryPaging
    ) {
      return;
    }
    const { startMs, endMs } = desktopHistoryBounds;
    const seq = desktopSeqRef.current;
    setDesktopHistoryPaging(true);
    try {
      const next = await dataSource.getDesktopSalesHistory({
        startMs,
        endMs,
        limit: 100,
        cursorCommittedAtMs: desktopHistory.nextCursor.committedAtMs,
        cursorSaleId: desktopHistory.nextCursor.saleId,
      });
      if (seq !== desktopSeqRef.current) return;
      setDesktopHistory((prev) => {
        if (!prev) return next;
        const seen = new Set(prev.items.map((item) => item.saleId));
        const merged = [...prev.items, ...next.items.filter((item) => !seen.has(item.saleId))];
        return {
          ...next,
          items: merged,
        };
      });
    } catch (error) {
      if (seq !== desktopSeqRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setDesktopError(error instanceof Error ? error.message : "Halaman riwayat berikutnya gagal dimuat.");
    } finally {
      if (seq === desktopSeqRef.current) setDesktopHistoryPaging(false);
    }
  }

  const handleError = useCallback(
    (error: unknown, fallback: string) => {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setLoadError(error instanceof ApiError ? error.message : fallback);
    },
    [onSessionExpired],
  );

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    dataSource
      .getPaymentReport()
      .then((data) => {
        if (!isActive) return;
        setReport(data);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isActive) handleError(error, "Laporan pembayaran gagal dimuat.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, [dataSource, handleError, reloadKey]);

  useEffect(() => {
    if (!dataSource.getSheetsSyncStatus) {
      setSheetsSyncStatus(null);
      setSheetsSyncStatusError(null);
      setSheetsSyncLoading(false);
      return;
    }
    let active = true;
    setSheetsSyncLoading(true);
    setSheetsSyncStatusError(null);
    dataSource
      .getSheetsSyncStatus()
      .then((result) => {
        if (!active) return;
        setSheetsSyncStatus(result);
        setSheetsSyncStatusError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setSheetsSyncStatus(null);
        setSheetsSyncStatusError(
          error instanceof ApiError
            ? error.message
            : "Status sinkronisasi spreadsheet gagal dimuat.",
        );
      })
      .finally(() => {
        if (active) setSheetsSyncLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dataSource, onSessionExpired, sheetsSyncReloadKey]);

  async function handleSyncSheets(): Promise<void> {
    if (syncingSheets || !dataSource.syncSheetsNow || !sheetsSyncStatus?.enabled) return;
    setSyncingSheets(true);
    setSheetsSyncFeedback(null);
    try {
      const result = await dataSource.syncSheetsNow();
      setSheetsSyncStatus({ enabled: result.enabled, pendingCount: result.pendingCount });
      if (!result.enabled) {
        setSheetsSyncFeedback({
          tone: "warning",
          text: "Sinkronisasi spreadsheet belum dikonfigurasi pada server lokal.",
        });
      } else if (result.pendingCount === 0) {
        setSheetsSyncFeedback({
          tone: "success",
          text:
            result.sentCount > 0
              ? `Sinkronisasi spreadsheet berhasil: ${result.sentCount} penjualan terkirim.`
              : "Sinkronisasi spreadsheet berhasil: tidak ada penjualan tertunda.",
        });
      } else {
        const reasons: Record<NonNullable<typeof result.failure>, string> = {
          NETWORK: "Jaringan tidak tersedia atau permintaan habis waktu.",
          UNSAFE_REDIRECT: "Pengalihan receiver tidak aman.",
          HTTP_ERROR: "Layanan receiver mengembalikan kesalahan HTTP.",
          INVALID_RESPONSE: "Respons receiver tidak dapat dibaca.",
          SALE_CONFLICT: "Nomor struk sudah ada dengan data yang berbeda; periksa receiver dan laporan.",
          NAMESPACE_MISMATCH: "Identitas database tidak sesuai dengan receiver.",
          REJECTED: "Receiver menolak transaksi; periksa konfigurasi dan data.",
        };
        setSheetsSyncFeedback({
          tone: "warning",
          text:
            result.sentCount > 0
              ? `Sinkronisasi sebagian berhasil: ${result.sentCount} terkirim, ${result.pendingCount} masih tertunda.`
              : `Sinkronisasi spreadsheet gagal: ${result.pendingCount} penjualan masih tertunda.`,
        });
        if (result.failure) setSheetsSyncFeedback(previous => previous ? { ...previous, text: `${previous.text} ${reasons[result.failure!]}` } : previous);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setSheetsSyncFeedback({
        tone: "danger",
        text: error instanceof ApiError ? error.message : "Sinkronisasi spreadsheet gagal. Coba lagi.",
      });
    } finally {
      setSyncingSheets(false);
    }
  }

  async function runManualExport(format: "csv" | "xlsx"): Promise<void> {
    if (manualExporting) return;
    setManualFeedback(null);

    if (manualDataset === "daily") {
      const startMs = parseDay(manualStart);
      const endMs = exclusiveEndMs(manualEnd);
      if (startMs === null || endMs === null || startMs >= endMs) {
        setManualFeedback({
          tone: "danger",
          text: "Pilih tanggal mulai dan akhir yang valid (tanggal akhir tidak sebelum tanggal mulai).",
        });
        return;
      }
      const parsedShift = manualShiftId.trim() === "" ? null : Number(manualShiftId.trim());
      if (parsedShift !== null && (!Number.isSafeInteger(parsedShift) || parsedShift <= 0)) {
        setManualFeedback({
          tone: "danger",
          text: "ID shift harus berupa bilangan bulat positif atau dikosongkan.",
        });
        return;
      }

      setManualExporting(true);
      try {
        const daily = await dataSource.getDailyReport({
          startMs,
          endMs,
          ...(parsedShift === null ? {} : { shiftId: parsedShift }),
        });
        const headers = ["No. Penjualan", "Waktu", "Shift", "Kasir", "Metode", "Total (Rp)"];
        const rows = daily.sales.map((s) => [
          s.saleNo,
          formatTime(s.committedAtMs),
          `#${s.shiftId}`,
          s.cashierUsername ?? "Kasir tidak diketahui",
          s.method === "CASH"
            ? "Tunai"
            : s.method === "ALLOCATION"
              ? "Alokasi member"
              : s.method === "CREDIT"
                ? "Kredit member"
                : "QRIS manual",
          s.amountRp,
        ]);
        const suffix = `${manualStart}_sd_${manualEnd}`;
        if (format === "csv") {
          triggerFileDownload(`laporan-penjualan-${suffix}.csv`, buildCsv(headers, rows), "text/csv;charset=utf-8");
        } else {
          triggerFileDownload(
            `laporan-penjualan-${suffix}.xlsx`,
            buildExcelWorkbook(`Laporan Penjualan ${manualStart} s.d. ${manualEnd}`, headers, rows),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          );
        }
        setManualFeedback({
          tone: daily.salesTruncated ? "warning" : "success",
          text: daily.salesTruncated
            ? `File laporan penjualan diunduh (${daily.sales.length} dari ${daily.saleCount} transaksi; rincian dibatasi 100 baris oleh backend).`
            : `File laporan penjualan (${daily.sales.length} transaksi) berhasil disiapkan untuk diunduh.`,
        });
      } catch (error) {
        if (error instanceof ApiError && error.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setManualFeedback({
          tone: "danger",
          text: error instanceof ApiError ? error.message : "Gagal mengekspor laporan penjualan.",
        });
      } finally {
        setManualExporting(false);
      }
      return;
    }

    if (manualDataset === "payments") {
      setManualExporting(true);
      try {
        const payments = await dataSource.getPaymentReport();
        const headers = ["No. Penjualan", "Waktu", "Kasir Verifikasi", "Referensi Bukti", "Total (Rp)"];
        const rows = payments.qrisSales.map((s) => [
          s.saleNo,
          formatTime(s.verifiedAtMs),
          s.cashierUsername ?? `#${s.verifiedBy}`,
          s.evidenceRef ?? "",
          s.totalRp,
        ]);
        if (format === "csv") {
          triggerFileDownload("laporan-qris.csv", buildCsv(headers, rows), "text/csv;charset=utf-8");
        } else {
          triggerFileDownload(
            "laporan-qris.xlsx",
            buildExcelWorkbook("Laporan Pembayaran QRIS", headers, rows),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          );
        }
        setManualFeedback({
          tone: "success",
          text: `File rincian pembayaran QRIS (${payments.qrisSales.length} baris) berhasil disiapkan untuk diunduh.`,
        });
      } catch (error) {
        if (error instanceof ApiError && error.isSessionExpired) {
          onSessionExpired();
          return;
        }
        setManualFeedback({
          tone: "danger",
          text: error instanceof ApiError ? error.message : "Gagal mengekspor laporan pembayaran.",
        });
      } finally {
        setManualExporting(false);
      }
      return;
    }

    const rawThreshold = manualThreshold.trim();
    if (rawThreshold !== "" && (!/^\d+$/.test(rawThreshold) || !Number.isSafeInteger(Number(rawThreshold)))) {
      setManualFeedback({
        tone: "danger",
        text: "Ambang stok harus berupa bilangan bulat non-negatif atau dikosongkan.",
      });
      return;
    }

    setManualExporting(true);
    try {
      const stock = await dataSource.getStockReport(
        rawThreshold === "" ? {} : { lowStockThreshold: Number(rawThreshold) },
      );
      const headers = ["SKU", "Nama", "Stok Awal", "Penerimaan", "Penjualan", "Koreksi", "Saldo"];
      const rows = stock.products.map((p) => [
        p.sku,
        p.name,
        p.opening,
        p.receipt,
        p.sale,
        p.adjustment,
        p.onHand,
      ]);
      if (format === "csv") {
        triggerFileDownload("laporan-stok.csv", buildCsv(headers, rows), "text/csv;charset=utf-8");
      } else {
        triggerFileDownload(
          "laporan-stok.xlsx",
          buildExcelWorkbook("Laporan Stok", headers, rows),
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        );
      }
      setManualFeedback({
        tone: "success",
        text: `File snapshot persediaan (${stock.products.length} produk) berhasil disiapkan untuk diunduh.`,
      });
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setManualFeedback({
        tone: "danger",
        text: error instanceof ApiError ? error.message : "Gagal mengekspor laporan stok.",
      });
    } finally {
      setManualExporting(false);
    }
  }

  const isDemo = dataSource.authMode === "DEMO" || dataSource.catalogMode === "DEMO";
  const hasPaymentTotal = report !== null && report.totalRp > 0;
  const cashPercent = hasPaymentTotal ? Math.round((report.cash.totalRp / report.totalRp) * 100) : 0;
  const qrisPercent = hasPaymentTotal ? Math.max(0, 100 - cashPercent) : 0;
  const parsedBankRepaymentRp = parseReportRupiah(bankRepaymentAmount);
  const bankRepaymentOverpay =
    operatingOutstandingRp !== null &&
    parsedBankRepaymentRp !== null &&
    parsedBankRepaymentRp > operatingOutstandingRp;
  const parsedSalaryAmountRp = parseReportRupiah(salaryAmount);
  const salaryOverpay =
    operatingOutstandingRp !== null &&
    parsedSalaryAmountRp !== null &&
    parsedSalaryAmountRp > operatingOutstandingRp;

  return (
    <section className="admin-page" aria-labelledby="reports-title" aria-busy={isLoading}>
      <header className="admin-header">
        <div className="admin-header__titles">
          <h1 id="reports-title" className="admin-header__title">
            Laporan
          </h1>
          <p className="admin-header__subtitle">
            {isDemo
              ? "Mode DEMO menampilkan angka sintetis untuk pratinjau UI, bukan bukti transaksi."
              : "Pusat rekap pembayaran, penjualan per shift, audit persediaan, serta ekspor dan sinkronisasi laporan."}
          </p>
        </div>
      </header>

      {isDemo && (
        <StatusMessage
          tone="warning"
          text="Mode DEMO: angka laporan sintetis untuk pratinjau UI, bukan bukti transaksi nyata."
        />
      )}

      {/* Empat Tab Internal Laporan */}
      <div className="admin-tabs" role="tablist" aria-label="Kategori Laporan">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "payments"}
          className={activeTab === "payments" ? "admin-tab admin-tab--active" : "admin-tab"}
          onClick={() => setActiveTab("payments")}
        >
          <IconBarChart size={18} />
          <span>Pembayaran</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "sales"}
          className={activeTab === "sales" ? "admin-tab admin-tab--active" : "admin-tab"}
          onClick={() => setActiveTab("sales")}
        >
          <IconFileSpreadsheet size={18} />
          <span>Penjualan</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "stock"}
          className={activeTab === "stock" ? "admin-tab admin-tab--active" : "admin-tab"}
          onClick={() => setActiveTab("stock")}
        >
          <IconPackage size={18} />
          <span>Persediaan &amp; Mutasi</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "sync"}
          className={activeTab === "sync" ? "admin-tab admin-tab--active" : "admin-tab"}
          onClick={() => setActiveTab("sync")}
        >
          <IconCloud size={18} />
          <span>Ekspor &amp; Sinkronisasi</span>
        </button>
        {candidateBillingEnabled && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "member-billing"}
            className={activeTab === "member-billing" ? "admin-tab admin-tab--active" : "admin-tab"}
            onClick={() => setActiveTab("member-billing")}
          >
            <IconFileSpreadsheet size={18} />
            <span>Tagihan Member</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "desktop"}
            className={activeTab === "desktop" ? "admin-tab admin-tab--active" : "admin-tab"}
            onClick={() => setActiveTab("desktop")}
          >
            <IconBarChart size={18} />
            <span>Laporan Desktop</span>
          </button>
        )}
      </div>

      {/* TAB 1: PEMBAYARAN */}
      {activeTab === "payments" && (
        <div className="admin-card">
          <div className="admin-card__header">
            <div>
              <h2 className="admin-card__title">Laporan Pembayaran</h2>
              <p className="admin-card__desc">
                QRIS (verifikasi kasir) dipisahkan dari kas tunai karena tidak menambah uang fisik di laci.
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => setReloadKey((value) => value + 1)} disabled={isLoading}>
                <IconRefresh size={16} />
                <span>{isLoading ? "Memuat…" : "Muat ulang"}</span>
              </Button>
              {!loadError && report && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const headers = ["No. Penjualan", "Waktu", "Kasir Verifikasi", "Referensi Bukti", "Total (Rp)"];
                      const rows = report.qrisSales.map((s) => [
                        s.saleNo,
                        formatTime(s.verifiedAtMs),
                        s.cashierUsername ?? `#${s.verifiedBy}`,
                        s.evidenceRef ?? "",
                        s.totalRp,
                      ]);
                      triggerFileDownload("laporan-qris.csv", buildCsv(headers, rows), "text/csv;charset=utf-8");
                    }}
                  >
                    <IconDownload size={16} />
                    <span>Ekspor CSV</span>
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const headers = ["No. Penjualan", "Waktu", "Kasir Verifikasi", "Referensi Bukti", "Total (Rp)"];
                      const rows = report.qrisSales.map((s) => [
                        s.saleNo,
                        formatTime(s.verifiedAtMs),
                        s.cashierUsername ?? `#${s.verifiedBy}`,
                        s.evidenceRef ?? "",
                        s.totalRp,
                      ]);
                      triggerFileDownload(
                        "laporan-qris.xlsx",
                        buildExcelWorkbook("Laporan Pembayaran QRIS", headers, rows),
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                      );
                    }}
                  >
                    <IconFileSpreadsheet size={16} />
                    <span>Ekspor Excel</span>
                  </Button>
                </>
              )}
            </div>
          </div>

          {loadError && (
            <div className="account-load-error">
              <p className="field-error" role="alert">
                {loadError}
              </p>
              <Button variant="secondary" disabled={isLoading} onClick={() => setReloadKey((value) => value + 1)}>
                Coba lagi
              </Button>
            </div>
          )}

          {!loadError && report && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="admin-kpi-grid admin-kpi-grid--3">
                <div className="admin-kpi-card admin-kpi-card--primary">
                  <h3 className="admin-kpi-card__label">Total seluruh pembayaran</h3>
                  <div className="admin-kpi-card__value">
                    <MoneyText amountRp={report.totalRp} />
                  </div>
                  <p className="admin-kpi-card__meta">
                    {report.cash.count + report.qrisManual.count} transaksi tersimpan
                  </p>
                </div>

                <div className="admin-kpi-card">
                  <h3 className="admin-kpi-card__label">Kas tunai</h3>
                  <div className="admin-kpi-card__value">
                    <MoneyText amountRp={report.cash.totalRp} />
                  </div>
                  <p className="admin-kpi-card__meta">{report.cash.count} transaksi · penjualan CASH tercatat</p>
                </div>

                <div className="admin-kpi-card">
                  <h3 className="admin-kpi-card__label">QRIS manual</h3>
                  <div className="admin-kpi-card__value">
                    <MoneyText amountRp={report.qrisManual.totalRp} />
                  </div>
                  <p className="admin-kpi-card__meta">
                    {report.qrisManual.count} transaksi · {report.qrisManual.verifiedCount} terverifikasi · tidak masuk kas fisik
                  </p>
                </div>
              </div>

              {/* Stacked Bar Distribusi Nominal */}
              <div style={{ padding: "12px 16px", background: "var(--color-bg)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                <span className="field-label">Distribusi Nominal Pembayaran</span>
                <div className="stacked-bar" aria-hidden="true">
                  {hasPaymentTotal && (
                    <>
                      <div className="stacked-bar__segment--cash" style={{ width: `${cashPercent}%` }} />
                      <div className="stacked-bar__segment--qris" style={{ width: `${qrisPercent}%` }} />
                    </>
                  )}
                </div>
                <div className="stacked-bar-legend">
                  <span>
                    <span className="payment-dot payment-dot--cash" aria-hidden="true" />
                    Tunai: <MoneyText amountRp={report.cash.totalRp} />
                    {hasPaymentTotal ? ` (${cashPercent}%)` : ""}
                  </span>
                  <span>
                    <span className="payment-dot payment-dot--qris" aria-hidden="true" />
                    QRIS (verifikasi kasir): <MoneyText amountRp={report.qrisManual.totalRp} />
                    {hasPaymentTotal ? ` (${qrisPercent}%)` : ""}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="section-title">Rincian QRIS terverifikasi</h3>
                {report.qrisSales.length < report.qrisManual.verifiedCount && (
                  <p className="muted" role="note">
                    Daftar menampilkan {report.qrisSales.length} dari {report.qrisManual.verifiedCount} transaksi QRIS terverifikasi. Total di atas tetap mencakup seluruh transaksi tersimpan.
                  </p>
                )}
                {report.qrisSales.length === 0 ? (
                  <p className="muted">Belum ada transaksi QRIS terverifikasi.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="table" aria-label="Rincian QRIS terverifikasi">
                      <thead>
                        <tr>
                          <th scope="col">No. penjualan</th>
                          <th scope="col">Waktu</th>
                          <th scope="col">Kasir verifikasi</th>
                          <th scope="col">Referensi bukti</th>
                          <th scope="col">Status</th>
                          <th scope="col" className="num">
                            Nominal
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.qrisSales.map((sale) => (
                          <tr key={sale.saleId}>
                            <td>
                              <code>{sale.saleNo}</code>
                            </td>
                            <td>{formatTime(sale.verifiedAtMs)}</td>
                            <td>{sale.cashierUsername ?? `#${sale.verifiedBy}`}</td>
                            <td>{sale.evidenceRef ?? <span className="muted">—</span>}</td>
                            <td>
                              <span className="badge badge--ok">QRIS (verifikasi kasir)</span>
                            </td>
                            <td className="num">
                              <MoneyText amountRp={sale.totalRp} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PENJUALAN */}
      {activeTab === "sales" && (
        <DailyReportPanel dataSource={dataSource} onSessionExpired={onSessionExpired} />
      )}

      {/* TAB 3: PERSEDIAAN & MUTASI */}
      {activeTab === "stock" && (
        <StockReportPanel dataSource={dataSource} onSessionExpired={onSessionExpired} />
      )}

      {/* TAB 4: EKSPOR & SINKRONISASI */}
      {activeTab === "sync" && (
        <div className="sync-stack">
          {/* Kartu 1: Microsoft Excel Lokal */}
          <article className="sync-card" aria-label="Microsoft Excel Lokal">
            <div className="admin-card__header" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="admin-card__title">
                  <IconHardDrive size={20} />
                  <span>Microsoft Excel — Lokal / Offline</span>
                </h2>
                <p className="admin-card__desc">
                  Perbarui satu workbook (.xlsx) lokal yang sama tanpa membuat file baru setiap hari.
                </p>
              </div>
              <span className="badge">{excelBusy ? "Memproses…" : excel?.file ? "Dikonfigurasi" : "Belum dikonfigurasi"}</span>
            </div>

            <div className="sync-card__meta-grid">
              <div>
                <span className="sync-card__kv-label">File tujuan</span>
                <span className="sync-card__kv-value">{excel?.file ?? "Belum memilih file"}</span>
              </div>
              <div>
                <span className="sync-card__kv-label">Sinkronisasi terakhir</span>
                <span className="sync-card__kv-value">
                  {excel?.lastSync ? formatTime(excel.lastSync) : "Belum pernah"}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <span className="muted" style={{ fontSize: "12px" }}>
                Workbook khusus laporan POS. Perubahan manual dapat tertimpa saat sinkronisasi.
              </span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Button type="button" variant="secondary" disabled={excelBusy || !window.POS_SPIKE?.chooseExcelFile || !dataSource.configureExcelSync} onClick={() => void excelAction("choose")}>
                  Pilih file
                </Button>
                <Button type="button" variant="secondary" disabled={excelBusy || !excel?.file} onClick={() => void excelAction("sync")}>
                  Sinkronkan
                </Button>
                <Button type="button" variant="secondary" disabled={excelBusy || !excel?.lastSync} onClick={() => void excelAction("open")}>Buka File Excel</Button>
              </div>
            </div>
            {excelMessage && <p role="status">{excelMessage}</p>}
          </article>

          {/* Kartu 2: Google Sheets — Online (Integrasi Existing Dipindahkan dari Barang/Stok) */}
          <article className="sync-card" aria-label="Google Sheets Online">
            <div className="admin-card__header" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="admin-card__title">
                  <IconCloud size={20} />
                  <span>Google Sheets — Online</span>
                </h2>
                <p className="admin-card__desc">
                  Kirim antrean penjualan tersimpan ke Google Sheets melalui layanan sinkronisasi server lokal.
                </p>
              </div>
              {sheetsSyncLoading ? (
                <span className="badge">Memuat status…</span>
              ) : sheetsSyncStatusError !== null ? (
                <span className="badge badge--danger">Gagal membaca status</span>
              ) : syncingSheets ? (
                <span className="badge badge--info">Mengirim…</span>
              ) : configState?.restartRequired ? (
                <span className="badge badge--warning">Tersimpan, restart diperlukan</span>
              ) : sheetsSyncStatus?.enabled ? (
                <span className="badge badge--ok">Siap di server lokal</span>
              ) : (
                <span className="badge">Belum dikonfigurasi</span>
              )}
            </div>

            {sheetsSyncFeedback && (
              <StatusMessage tone={sheetsSyncFeedback.tone} text={sheetsSyncFeedback.text} />
            )}

            {sheetsSyncStatusError !== null && (
              <div className="account-load-error">
                <span className="field-error" role="alert">
                  {sheetsSyncStatusError}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setSheetsSyncReloadKey((value) => value + 1)}
                >
                  Coba lagi
                </Button>
              </div>
            )}

            <div className="sync-card__meta-grid">
              <div>
                <span className="sync-card__kv-label">Status integrasi</span>
                <span className="sync-card__kv-value">
                  {sheetsSyncLoading
                    ? "Memeriksa konfigurasi…"
                    : sheetsSyncStatusError !== null
                      ? "Status tidak dapat dimuat"
                      : configState?.restartRequired
                        ? "Konfigurasi tersimpan, restart diperlukan."
                      : sheetsSyncStatus?.enabled
                        ? "Konfigurasi webhook aktif (bukan bukti koneksi internet)"
                        : "Sinkronisasi spreadsheet belum dikonfigurasi."}
                </span>
              </div>
              <div>
                <span className="sync-card__kv-label">Transaksi tertunda</span>
                <span className="sync-card__kv-value">
                  {sheetsSyncStatus !== null ? `${sheetsSyncStatus.pendingCount} penjualan dalam antrean` : "—"}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <span className="muted" style={{ fontSize: "12px" }}>
                SQLite lokal tetap menjadi sumber kebenaran; kegagalan internet tidak menghambat kasir.
              </span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={sheetsSyncLoading || syncingSheets}
                  onClick={() => setSheetsSyncReloadKey((value) => value + 1)}
                >
                  <IconRefresh size={16} />
                  <span>Perbarui status</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!dataSource.getSheetsConfig || syncingSheets}
                  onClick={() => void openConfig()}
                >
                  Konfigurasi
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={
                    syncingSheets ||
                    sheetsSyncLoading ||
                    sheetsSyncStatusError !== null ||
                    !sheetsSyncStatus?.enabled
                  }
                  onClick={() => void handleSyncSheets()}
                >
                  <IconCloud size={18} />
                  <span>{syncingSheets ? "Menyinkronkan…" : "Sinkronkan Spreadsheet"}</span>
                </Button>
              </div>
            </div>
          </article>

          {/* Kartu 3: Ekspor Manual */}
          <article className="sync-card" aria-label="Ekspor Manual">
            <div className="admin-card__header" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="admin-card__title">
                  <IconFileSpreadsheet size={20} />
                  <span>Ekspor Manual</span>
                </h2>
                <p className="admin-card__desc">
                  Unduh salinan laporan baru (.csv atau .xlsx) berdasarkan data tersimpan pada database lokal.
                </p>
              </div>
            </div>

            {manualFeedback && <StatusMessage tone={manualFeedback.tone} text={manualFeedback.text} />}

            <div className="form-grid">
              <div>
                <label htmlFor="manual-export-dataset" className="field-label">
                  Jenis laporan
                </label>
                <select
                  id="manual-export-dataset"
                  className="input"
                  value={manualDataset}
                  disabled={manualExporting}
                  onChange={(e) => {
                    setManualDataset(e.target.value as ManualDataset);
                    setManualFeedback(null);
                  }}
                >
                  <option value="daily">Penjualan per Periode</option>
                  <option value="payments">Pembayaran QRIS Terverifikasi</option>
                  <option value="stock">Persediaan &amp; Saldo Stok</option>
                </select>
              </div>

              {manualDataset === "daily" && (
                <>
                  <div>
                    <label htmlFor="manual-export-start" className="field-label">
                      Tanggal mulai
                    </label>
                    <input
                      id="manual-export-start"
                      type="date"
                      className="input"
                      value={manualStart}
                      disabled={manualExporting}
                      onChange={(e) => setManualStart(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-export-end" className="field-label">
                      Tanggal akhir
                    </label>
                    <input
                      id="manual-export-end"
                      type="date"
                      className="input"
                      value={manualEnd}
                      disabled={manualExporting}
                      onChange={(e) => setManualEnd(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-export-shift" className="field-label">
                      ID shift (opsional)
                    </label>
                    <input
                      id="manual-export-shift"
                      type="text"
                      inputMode="numeric"
                      className="input"
                      placeholder="Semua shift"
                      value={manualShiftId}
                      disabled={manualExporting}
                      onChange={(e) => setManualShiftId(e.target.value)}
                    />
                  </div>
                </>
              )}

              {manualDataset === "stock" && (
                <div>
                  <label htmlFor="manual-export-threshold" className="field-label">
                    Ambang stok menipis (opsional)
                  </label>
                  <input
                    id="manual-export-threshold"
                    type="text"
                    inputMode="numeric"
                    className="input"
                    value={manualThreshold}
                    disabled={manualExporting}
                    onChange={(e) => setManualThreshold(e.target.value)}
                  />
                </div>
              )}
            </div>

            {manualDataset === "payments" && (
              <p className="field-hint" style={{ margin: 0 }}>
                Mengekspor daftar transaksi QRIS terverifikasi sesuai cakupan endpoint laporan pembayaran saat ini.
              </p>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", flexWrap: "wrap" }}>
              <Button
                type="button"
                variant="secondary"
                disabled={manualExporting}
                onClick={() => void runManualExport("csv")}
              >
                <IconDownload size={16} />
                <span>{manualExporting ? "Menyiapkan…" : "Unduh CSV"}</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={manualExporting}
                onClick={() => void runManualExport("xlsx")}
              >
                <IconFileSpreadsheet size={18} />
                <span>{manualExporting ? "Menyiapkan…" : "Unduh Excel (.xlsx)"}</span>
              </Button>
            </div>
          </article>
        </div>
      )}
      {/* TAB 5 (KANDIDAT V2-WP-034): TAGIHAN MEMBER */}
      {activeTab === "member-billing" && candidateBillingEnabled && (
        <div className="admin-card" aria-label="Rekap tagihan piutang member kandidat">
          <div className="admin-card__header">
            <div>
              <h2 className="admin-card__title">Rekap Tagihan Piutang Member (Kandidat V2-WP-033/034)</h2>
              <p className="admin-card__desc">
                Piutang kredit, pelunasan kas, potongan gaji, dan alokasi bulanan dipisahkan. Belum aktif untuk toko sampai BIZ-12..16 disahkan.
              </p>
            </div>
            <span className="badge badge--warning">SEBAGIAN — BIZ-12..16 PENDING</span>
          </div>

          <StatusMessage
            tone="warning"
            text="Kandidat sandbox: alokasi bulanan bukan piutang; kredit bukan kas masuk; pelunasan tunai/transfer/potongan gaji wajib dibedakan pada bukti."
          />

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end", marginTop: "12px" }}>
            <div>
              <label className="field-label" htmlFor="member-billing-filter-id">
                Filter ID member (opsional)
              </label>
              <input
                id="member-billing-filter-id"
                className="input"
                inputMode="numeric"
                value={memberBillingFilterId}
                disabled={memberBillingLoading}
                onChange={(event) => setMemberBillingFilterId(event.target.value)}
                placeholder="Semua member"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="member-billing-filter-period">
                Filter periode (YYYY-MM, opsional)
              </label>
              <input
                id="member-billing-filter-period"
                className="input"
                value={memberBillingFilterPeriod}
                disabled={memberBillingLoading}
                onChange={(event) => setMemberBillingFilterPeriod(event.target.value)}
                placeholder="Semua periode"
              />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <input
                type="checkbox"
                checked={memberBillingOnlyOutstanding}
                disabled={memberBillingLoading}
                onChange={(event) => setMemberBillingOnlyOutstanding(event.target.checked)}
              />
              Hanya yang masih berutang
            </label>
            <Button
              type="button"
              variant="primary"
              disabled={memberBillingLoading}
              onClick={() => void handleLoadMemberBilling()}
            >
              {memberBillingLoading ? "Memuat…" : "Muat Rekap Tagihan"}
            </Button>
          </div>

          {memberBillingError && (
            <p className="field-error" role="alert">
              {memberBillingError}
            </p>
          )}
          {memberBillingMessage && (
            <p className="status status--info" role="status">
              {memberBillingMessage}
            </p>
          )}

          {memberBillingRows.length === 0 ? (
            <p className="muted">Belum ada data tagihan member untuk filter ini.</p>
          ) : (
            <div className="table-wrap" style={{ marginTop: "12px" }}>
              <table className="table" aria-label="Rekap tagihan piutang member">
                <thead>
                  <tr>
                    <th scope="col">Member</th>
                    <th scope="col">Periode</th>
                    <th scope="col" className="num">Piutang kredit (bukan kas)</th>
                    <th scope="col" className="num">Pelunasan</th>
                    <th scope="col" className="num">Potongan gaji</th>
                    <th scope="col" className="num">Kas masuk pelunasan</th>
                    <th scope="col" className="num">Sisa piutang</th>
                    <th scope="col">Operasi</th>
                  </tr>
                </thead>
                <tbody>
                  {memberBillingRows.map((row) => (
                    <tr key={`${row.memberId}-${row.periodKey}`} data-testid={`member-billing-row-${row.memberId}-${row.periodKey}`}>
                      <td>
                        <strong>{row.fullName}</strong>{" "}
                        <span className="muted">#{row.memberId} — <code>{row.memberCode}</code> ({row.memberGroup})</span>
                      </td>
                      <td>{row.periodKey}</td>
                      <td className="num"><MoneyText amountRp={row.creditTotalRp} /></td>
                      <td className="num"><MoneyText amountRp={row.repaymentTotalRp} /></td>
                      <td className="num"><MoneyText amountRp={row.salaryDeductionTotalRp} /></td>
                      <td className="num"><MoneyText amountRp={row.cashRepaidRp} /></td>
                      <td className="num"><MoneyText amountRp={row.outstandingRp} /></td>
                      <td>
                        <Button type="button" variant="secondary" onClick={() => selectBillingRow(row)}>
                          Pilih Member untuk Operasi
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <section
            aria-label="Operasi admin member kandidat V2-WP-034"
            style={{ marginTop: "16px", padding: "12px", border: "1px solid var(--color-border)", borderRadius: "8px", display: "flex", flexDirection: "column", gap: "10px" }}
          >
            <h3 style={{ margin: 0, fontSize: "14px" }}>Target Operasi Member</h3>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
              <div>
                <label className="field-label" htmlFor="member-operation-id">ID member</label>
                <input
                  id="member-operation-id"
                  className="input"
                  inputMode="numeric"
                  value={operatingMemberId}
                  disabled={candidateActionBusy}
                  onChange={(event) => {
                    operatingTargetGenRef.current += 1;
                    setOperatingMemberId(event.target.value);
                    setOperatingOutstandingRp(null);
                    setOperatingMemberLabel("");
                    setAllocationBalance(null);
                    setCandidateFundingProof(null);
                    setSalaryProofConfirmed(false);
                  }}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="member-operation-period">Periode (YYYY-MM)</label>
                <input
                  id="member-operation-period"
                  className="input"
                  value={operatingPeriod}
                  disabled={candidateActionBusy}
                  onChange={(event) => {
                    operatingTargetGenRef.current += 1;
                    setOperatingPeriod(event.target.value);
                    setOperatingOutstandingRp(null);
                    setOperatingMemberLabel("");
                    setAllocationBalance(null);
                    setCandidateFundingProof(null);
                    setSalaryProofConfirmed(false);
                  }}
                  placeholder="Mis. 2026-12"
                />
              </div>
              {operatingMemberLabel && <span className="cashier-chip cashier-chip--info">{operatingMemberLabel}</span>}
              {operatingOutstandingRp !== null && (
                <span className="cashier-chip cashier-chip--warning" data-testid="operating-outstanding">
                  Sisa piutang periode: Rp{operatingOutstandingRp.toLocaleString("id-ID")}
                </span>
              )}
            </div>

            {candidateActionError && (
              <p className="field-error" role="alert">{candidateActionError}</p>
            )}
            {candidateActionMessage && (
              <p className="status status--info" role="status">{candidateActionMessage}</p>
            )}

            {!isAdmin ? (
              <p className="muted" style={{ margin: 0 }}>
                Operasi top-up alokasi, kebijakan kredit, pelunasan transfer, dan potongan gaji hanya untuk ADMIN (backend menolak role lain).
              </p>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
                  <h4 style={{ margin: 0, fontSize: "13px" }}>Alokasi Bulanan Member (bukan piutang)</h4>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={candidateActionBusy || !dataSource.getAllocationBalance}
                      onClick={() => void handleLoadAllocationBalance()}
                    >
                      Muat Saldo Alokasi
                    </Button>
                    {allocationBalance && (
                      <span className="cashier-chip cashier-chip--success" data-testid="report-allocation-balance">
                        Saldo alokasi {allocationBalance.periodKey}: Rp{allocationBalance.balanceRp.toLocaleString("id-ID")} (bukan piutang)
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div>
                      <label className="field-label" htmlFor="member-topup-amount">Nominal top-up alokasi (Rp)</label>
                      <input id="member-topup-amount" className="input" inputMode="numeric" value={topUpAmount} disabled={candidateActionBusy} onChange={(event) => setTopUpAmount(event.target.value)} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="member-topup-source">Sumber dana alokasi</label>
                      <input id="member-topup-source" className="input" value={topUpFundingSource} disabled={candidateActionBusy} onChange={(event) => setTopUpFundingSource(event.target.value)} placeholder="Mis. setoran koperasi" />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="member-topup-approval">Referensi persetujuan top-up</label>
                      <input id="member-topup-approval" className="input" value={topUpApprovalRef} disabled={candidateActionBusy} onChange={(event) => setTopUpApprovalRef(event.target.value)} placeholder="Mis. APV-001" />
                    </div>
                    <Button type="button" variant="secondary" disabled={candidateActionBusy || !dataSource.topUpAllocation} onClick={() => void handleTopUpAllocation()}>
                      Catat Top-Up Alokasi
                    </Button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
                  <h4 style={{ margin: 0, fontSize: "13px" }}>Kebijakan Kredit Member (ADMIN)</h4>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div>
                      <label className="field-label" htmlFor="member-credit-limit">Batas kredit (Rp)</label>
                      <input id="member-credit-limit" className="input" inputMode="numeric" value={creditLimit} disabled={candidateActionBusy} onChange={(event) => setCreditLimit(event.target.value)} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="member-credit-due">Hari jatuh tempo (opsional)</label>
                      <input id="member-credit-due" className="input" inputMode="numeric" value={creditDueDays} disabled={candidateActionBusy} onChange={(event) => setCreditDueDays(event.target.value)} />
                    </div>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input type="checkbox" checked={creditActive} disabled={candidateActionBusy} onChange={(event) => setCreditActive(event.target.checked)} />
                      Kebijakan kredit aktif
                    </label>
                    <Button type="button" variant="secondary" disabled={candidateActionBusy || !dataSource.configureCreditPolicy} onClick={() => void handleSaveCreditPolicy()}>
                      Simpan Kebijakan Kredit
                    </Button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
                  <h4 style={{ margin: 0, fontSize: "13px" }}>Pelunasan Piutang Transfer Manual (ADMIN — bukan kas laci)</h4>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div>
                      <label className="field-label" htmlFor="member-bank-amount">Nominal pelunasan transfer (Rp)</label>
                      <input id="member-bank-amount" className="input" inputMode="numeric" value={bankRepaymentAmount} disabled={candidateActionBusy} onChange={(event) => setBankRepaymentAmount(event.target.value)} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="member-bank-evidence">Referensi bukti transfer</label>
                      <input id="member-bank-evidence" className="input" value={bankRepaymentEvidenceRef} disabled={candidateActionBusy} onChange={(event) => setBankRepaymentEvidenceRef(event.target.value)} placeholder="Mis. TRF-001" />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={
                        candidateActionBusy ||
                        !dataSource.repayReceivable ||
                        operatingOutstandingRp === null ||
                        parsedBankRepaymentRp === null ||
                        parsedBankRepaymentRp <= 0 ||
                        bankRepaymentOverpay
                      }
                      onClick={() => void handleBankProofRepayment()}
                    >
                      Catat Pelunasan Transfer
                    </Button>
                  </div>
                  {bankRepaymentOverpay && (
                    <p className="field-error" role="alert" style={{ margin: 0 }}>
                      Nominal pelunasan melebihi sisa piutang periode target. Periksa kembali nominal.
                    </p>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
                  <h4 style={{ margin: 0, fontSize: "13px" }}>Pelunasan Potongan Gaji (ADMIN — berbasis dokumen, bukan kas masuk)</h4>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div>
                      <label className="field-label" htmlFor="member-salary-amount">Nominal potongan gaji (Rp)</label>
                      <input id="member-salary-amount" className="input" inputMode="numeric" value={salaryAmount} disabled={candidateActionBusy} onChange={(event) => setSalaryAmount(event.target.value)} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="member-salary-doc">Dokumen potongan gaji</label>
                      <input id="member-salary-doc" className="input" value={salaryDocumentRef} disabled={candidateActionBusy} onChange={(event) => setSalaryDocumentRef(event.target.value)} placeholder="Mis. SK-POTONG-001" />
                    </div>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input type="checkbox" checked={salaryProofConfirmed} disabled={candidateActionBusy} onChange={(event) => setSalaryProofConfirmed(event.target.checked)} />
                      Saya mengonfirmasi bukti potongan gaji diterima
                    </label>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={
                        candidateActionBusy ||
                        !dataSource.settleSalaryDeduction ||
                        operatingOutstandingRp === null ||
                        parsedSalaryAmountRp === null ||
                        parsedSalaryAmountRp <= 0 ||
                        salaryOverpay ||
                        !salaryProofConfirmed
                      }
                      onClick={() => void handleSalaryDeduction()}
                    >
                      Catat Pelunasan Potongan Gaji
                    </Button>
                  </div>
                  {salaryOverpay && (
                    <p className="field-error" role="alert" style={{ margin: 0 }}>
                      Nominal potongan gaji melebihi sisa piutang periode target. Periksa kembali nominal.
                    </p>
                  )}
                </div>

                {candidateFundingProof && <MemberFundingProofNotice proof={candidateFundingProof} />}
              </>
            )}
          </section>
        </div>
      )}
      {/* TAB 6: LAPORAN DESKTOP KANDIDAT V2-WP-041 (ADMIN SAJA, FAIL-CLOSED) */}
      {activeTab === "desktop" && !isAdmin && (
        <p className="field-error" role="alert">
          Laporan desktop kandidat hanya dapat diakses oleh ADMIN.
        </p>
      )}
      {activeTab === "desktop" && isAdmin && !candidateDesktopEnabled && (
        <div className="admin-card" aria-label="Laporan desktop lintas domain nonaktif">
          <div className="admin-card__header">
            <div>
              <h2 className="admin-card__title">Laporan Desktop Lintas Domain</h2>
              <p className="admin-card__desc">
                Mencakup keanggotaan, keuangan operasional, laba &amp; margin, piutang, riwayat
                penjualan, setoran shift, pembelian supplier, dan produk terlaris.
              </p>
            </div>
            <span className="cashier-chip cashier-chip--warning">Nonaktif</span>
          </div>
          <StatusMessage
            tone="warning"
            text="Laporan Desktop saat ini nonaktif (fail-closed). Flag kandidat hanya membuka uji sandbox; untuk pemakaian toko tetap wajib persetujuan tertulis kebijakan bisnis BIZ-04 sampai BIZ-17."
          />
        </div>
      )}
      {activeTab === "desktop" && candidateDesktopEnabled && (
        <div className="admin-card" aria-label="Laporan desktop lintas domain kandidat">
          <div className="admin-card__header">
            <div>
              <h2 className="admin-card__title">Laporan Desktop Lintas Domain (Kandidat V2-WP-041 — Sandbox)</h2>
              <p className="admin-card__desc">
                Membaca dataset agregasi backend V2-WP-040. Fitur belum aktif untuk toko; kebijakan BIZ-04..17 tetap pending.
              </p>
            </div>
            <span className="cashier-chip cashier-chip--warning">SEBAGIAN — BIZ PENDING</span>
          </div>

          <div className="admin-toolbar" style={{ background: "var(--color-bg)", marginBottom: "16px" }}>
            <div className="admin-toolbar__controls">
              <div className="admin-toolbar__field">
                <label className="field-label" htmlFor="desktop-start">Tanggal mulai</label>
                <input id="desktop-start" type="date" className="input" value={desktopStart} onChange={(e) => setDesktopStart(e.target.value)} />
              </div>
              <div className="admin-toolbar__field">
                <label className="field-label" htmlFor="desktop-end">Tanggal akhir</label>
                <input id="desktop-end" type="date" className="input" value={desktopEnd} onChange={(e) => setDesktopEnd(e.target.value)} />
              </div>
              <div className="admin-toolbar__field">
                <label className="field-label" htmlFor="desktop-period">Periode Member (YYYY-MM)</label>
                <input id="desktop-period" className="input" value={desktopPeriodKey} onChange={(e) => setDesktopPeriodKey(e.target.value)} placeholder="Opsional" />
              </div>
              <div className="admin-toolbar__field">
                <label className="field-label" htmlFor="desktop-sort">Urutkan Terlaris</label>
                <select id="desktop-sort" className="input" value={desktopTopSortBy} onChange={(e) => setDesktopTopSortBy(e.target.value as "UNITS" | "REVENUE")}>
                  <option value="UNITS">Unit Terjual</option>
                  <option value="REVENUE">Omzet</option>
                </select>
              </div>
              <div className="admin-toolbar__field">
                <label className="field-label" htmlFor="desktop-member-search">Cari Member (Kode / Nama / ID)</label>
                <input
                  id="desktop-member-search"
                  className="input"
                  value={desktopMemberQuery}
                  onChange={(e) => setDesktopMemberQuery(e.target.value)}
                  placeholder="Nol awal dipertahankan, mis. 00123"
                />
              </div>
            </div>
            <div className="admin-toolbar__actions">
              <Button variant="primary" disabled={desktopLoading} onClick={() => void loadDesktopDatasets()}>
                <IconRefresh size={16} />
                <span>{desktopLoading ? "Memuat…" : "Muat Laporan Desktop"}</span>
              </Button>
            </div>
          </div>

          {desktopError && <p className="field-error" role="alert">{desktopError}</p>}

          {desktopProfit && (
            <section aria-label="Ringkasan keuntungan dan margin" style={{ marginBottom: "16px" }}>
              <h3>Keuntungan &amp; Margin (V2-TASK-154)</h3>
              <p data-testid="desktop-profit-summary">
                Omzet total: <MoneyText amountRp={desktopProfit.totalRevenueRp} /> · HPP diketahui:{" "}
                {desktopProfit.knownCostRp === null ? "N/A" : <MoneyText amountRp={desktopProfit.knownCostRp} />} ·{" "}
                Laba kotor:{" "}
                {desktopProfit.grossProfitOnKnownCostRp === null ? (
                  <strong>N/A</strong>
                ) : (
                  <strong><MoneyText amountRp={desktopProfit.grossProfitOnKnownCostRp} /></strong>
                )}{" "}
                · Margin:{" "}
                {desktopProfit.marginPctOnKnownCost === null ? "N/A" : `${desktopProfit.marginPctOnKnownCost}%`} ·{" "}
                Item tanpa HPP: {desktopProfit.missingCostItemCount}
              </p>
            </section>
          )}

          {desktopFinance && (
            <section aria-label="Ringkasan keuangan operasional" style={{ marginBottom: "16px" }}>
              <h3>Keuangan Operasional: Fisik vs Non-Kas (V2-TASK-165)</h3>
              <p>
                <strong>Kas Fisik:</strong> Penjualan tunai <MoneyText amountRp={desktopFinance.physicalCash.cashSalesRp} /> ·{" "}
                Pelunasan piutang tunai <MoneyText amountRp={desktopFinance.physicalCash.cashReceivableRepaidRp} /> ·{" "}
                Kas masuk operasional <MoneyText amountRp={desktopFinance.physicalCash.operationalCashInRp} /> ·{" "}
                Kas keluar operasional <MoneyText amountRp={desktopFinance.physicalCash.operationalCashOutRp} /> ·{" "}
                Pembayaran supplier <MoneyText amountRp={desktopFinance.physicalCash.supplierCashOutRp} /> ·{" "}
                Arus kas fisik bersih: <strong><MoneyText amountRp={desktopFinance.physicalCash.netPhysicalCashFlowRp} /></strong>
              </p>
              <p className="muted">
                <strong>Non-Kas:</strong> QRIS <MoneyText amountRp={desktopFinance.nonCash.qrisManualRp} /> ·{" "}
                Alokasi <MoneyText amountRp={desktopFinance.nonCash.allocationUsedRp} /> ·{" "}
                Kredit <MoneyText amountRp={desktopFinance.nonCash.creditChargedRp} /> ·{" "}
                Transfer <MoneyText amountRp={desktopFinance.nonCash.bankRepaidRp} /> ·{" "}
                Potongan gaji <MoneyText amountRp={desktopFinance.nonCash.salaryDeductionRp} />
              </p>
            </section>
          )}

          {desktopSuppliers && (
            <section aria-label="Pembelian per supplier" style={{ marginBottom: "16px" }}>
              <h3>Pembelian per Supplier (V2-TASK-156)</h3>
              {desktopSuppliers.suppliers.length === 0 ? (
                <p className="muted">Belum ada penerimaan pada periode ini.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Supplier</th>
                        <th className="num">Penerimaan</th>
                        <th className="num">Unit</th>
                        <th className="num">Cakupan Harga</th>
                        <th className="num">Total Diketahui</th>
                      </tr>
                    </thead>
                    <tbody>
                      {desktopSuppliers.suppliers.map((s) => (
                        <tr key={s.supplierId}>
                          <td>{s.supplierName}</td>
                          <td className="num">{s.receiptCount}</td>
                          <td className="num">{s.totalUnits}</td>
                          <td className="num">{s.coveragePct}%</td>
                          <td className="num"><MoneyText amountRp={s.totalKnownPurchaseRp} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {desktopTopProducts && (
            <section aria-label="Produk terlaris" style={{ marginBottom: "16px" }}>
              <h3>Produk Terlaris — Urut {desktopTopProducts.sortBy} (V2-TASK-159)</h3>
              {desktopTopProducts.products.length === 0 ? (
                <p className="muted">Belum ada penjualan produk pada periode ini.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>SKU</th>
                        <th>Produk</th>
                        <th className="num">Unit</th>
                        <th className="num">Omzet</th>
                        <th className="num">Nota</th>
                      </tr>
                    </thead>
                    <tbody>
                      {desktopTopProducts.products.map((p) => (
                        <tr key={p.productId}>
                          <td><code>{p.sku}</code></td>
                          <td>{p.name}</td>
                          <td className="num">{p.totalUnits}</td>
                          <td className="num"><MoneyText amountRp={p.totalRevenueRp} /></td>
                          <td className="num">{p.saleCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {desktopMembership && (
            <section aria-label="Laporan membership alokasi" style={{ marginBottom: "16px" }}>
              <h3>Laporan Membership Alokasi (V2-TASK-161)</h3>
              {(() => {
                const q = desktopMemberQuery.trim().toLowerCase();
                const filtered = q === ""
                  ? desktopMembership.rows
                  : desktopMembership.rows.filter(
                      (r) =>
                        r.memberCode.toLowerCase().includes(q) ||
                        r.fullName.toLowerCase().includes(q) ||
                        String(r.memberId) === q,
                    );
                return filtered.length === 0 ? (
                  <p className="muted">Tidak ada entri alokasi member yang cocok.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Member</th>
                          <th>Periode</th>
                          <th className="num">Top-up</th>
                          <th className="num">Debit</th>
                          <th className="num">Saldo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((r) => (
                          <tr key={`${r.memberId}-${r.periodKey}`}>
                            <td>#{r.memberId} — <code>{r.memberCode}</code> — {r.fullName} ({r.memberGroup})</td>
                            <td>{r.periodKey}</td>
                            <td className="num"><MoneyText amountRp={r.topUpTotalRp} /></td>
                            <td className="num"><MoneyText amountRp={r.debitTotalRp} /></td>
                            <td className="num"><MoneyText amountRp={r.balanceRp} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </section>
          )}

          {desktopReceivables && (
            <section aria-label="Laporan piutang dan pelunasan" style={{ marginBottom: "16px" }}>
              <h3>Piutang &amp; Pelunasan Member (V2-TASK-163)</h3>
              {(() => {
                const q = desktopMemberQuery.trim().toLowerCase();
                const filtered = q === ""
                  ? desktopReceivables.rows
                  : desktopReceivables.rows.filter(
                      (r) =>
                        r.memberCode.toLowerCase().includes(q) ||
                        r.fullName.toLowerCase().includes(q) ||
                        String(r.memberId) === q,
                    );
                return filtered.length === 0 ? (
                  <p className="muted">Tidak ada entri piutang member yang cocok.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Member</th>
                          <th>Periode</th>
                          <th className="num">Kredit</th>
                          <th className="num">Lunas Tunai</th>
                          <th className="num">Lunas Non-Tunai</th>
                          <th className="num">Sisa Piutang</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((r) => (
                          <tr key={`${r.memberId}-${r.periodKey}`}>
                            <td>#{r.memberId} — <code>{r.memberCode}</code> — {r.fullName}</td>
                            <td>{r.periodKey}</td>
                            <td className="num"><MoneyText amountRp={r.creditAddedRp} /></td>
                            <td className="num"><MoneyText amountRp={r.cashRepaidRp} /></td>
                            <td className="num"><MoneyText amountRp={r.nonCashRepaidRp} /></td>
                            <td className="num"><MoneyText amountRp={r.outstandingRp} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </section>
          )}

          {desktopDeposits && (
            <section aria-label="Setoran kasir per shift" style={{ marginBottom: "16px" }}>
              <h3>Setoran Kasir per Shift (V2-TASK-167)</h3>
              {desktopDeposits.shifts.length === 0 ? (
                <p className="muted">Belum ada shift pada periode ini.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Shift</th>
                        <th>Kasir</th>
                        <th className="num">Modal</th>
                        <th className="num">Tunai Tersimpan</th>
                        <th className="num">QRIS Tersimpan</th>
                        <th className="num">Setoran</th>
                        <th className="num">Selisih</th>
                      </tr>
                    </thead>
                    <tbody>
                      {desktopDeposits.shifts.map((s) => (
                        <tr key={s.shiftId}>
                          <td>#{s.shiftId}</td>
                          <td>{s.cashierUsername ?? "—"}</td>
                          <td className="num"><MoneyText amountRp={s.openingCashRp} /></td>
                          <td className="num">{s.savedCashTotalRp === null ? "N/A" : <MoneyText amountRp={s.savedCashTotalRp} />}</td>
                          <td className="num">{s.savedQrisTotalRp === null ? "N/A" : <MoneyText amountRp={s.savedQrisTotalRp} />}</td>
                          <td className="num">{s.declaredCashRp === null ? "N/A" : <MoneyText amountRp={s.declaredCashRp} />}</td>
                          <td className="num">{s.varianceRp === null ? "N/A" : <MoneyText amountRp={s.varianceRp} />}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {desktopHistory && (
            <section aria-label="Riwayat transaksi keyset desktop">
              <h3>Riwayat Transaksi Desktop (Keyset — {desktopHistory.items.length} baris dimuat)</h3>
              {desktopHistory.items.length === 0 ? (
                <p className="muted">Tidak ada transaksi pada periode ini.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>No. Struk</th>
                        <th>Shift</th>
                        <th className="num">Total</th>
                        <th>Pembayaran</th>
                      </tr>
                    </thead>
                    <tbody>
                      {desktopHistory.items.map((item) => (
                        <tr key={item.saleId}>
                          <td><code>{item.saleNo}</code></td>
                          <td>#{item.shiftId}</td>
                          <td className="num"><MoneyText amountRp={item.totalRp} /></td>
                          <td>{item.payments.map((p) => `${p.method}: Rp${p.amountRp}`).join(", ")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {desktopHistory.hasMore && (
                <Button
                  variant="secondary"
                  disabled={desktopLoading || desktopHistoryPaging}
                  onClick={() => void loadNextDesktopHistoryPage()}
                  style={{ marginTop: "8px" }}
                >
                  {desktopHistoryPaging ? "Memuat halaman berikutnya…" : "Muat Halaman Berikutnya"}
                </Button>
              )}
            </section>
          )}
        </div>
      )}

      {configOpen && <div className="dialog-backdrop"><div ref={configDialogRef} onKeyDown={handleConfigDialogKeyDown} className="dialog" role="dialog" aria-modal="true" aria-labelledby="sheets-config-title">
        <h2 id="sheets-config-title">Konfigurasi Google Sheets</h2>
        <p>Pastikan tujuan spreadsheet sudah benar. Dalam sandbox, gunakan data sintetis hanya dengan persetujuan. Hanya penjualan baru sejak konfigurasi disimpan yang akan dikirim setelah restart; histori dan antrean lama tidak dipindahkan.</p>
        {configState?.legacy && <p role="alert">Konfigurasi lama ditemukan; perubahan memerlukan rekonsiliasi manual agar antrean existing aman.</p>}
        {configState?.configured && <p>{configState.restartRequired ? "Konfigurasi tersimpan, restart diperlukan." : "Konfigurasi aktif; koneksi belum tentu teruji."}</p>}
        <label className="field-label" htmlFor="sheets-url">URL web app Apps Script</label><input id="sheets-url" className="input" value={webhookUrl} onChange={event => { setWebhookUrl(event.target.value); setConfigMessage(""); }} disabled={configBusy} autoComplete="off" />
        <label className="field-label" htmlFor="sheets-secret">Secret</label><div className="input-with-icon"><input id="sheets-secret" className="input input--pr" type={showSecret ? "text" : "password"} value={webhookSecret} onChange={event => { setWebhookSecret(event.target.value); setConfigMessage(""); }} disabled={configBusy} autoComplete="new-password" /><button type="button" aria-label={showSecret ? "Sembunyikan secret" : "Tampilkan secret"} onClick={() => setShowSecret(!showSecret)}>{showSecret ? <IconEyeOff /> : <IconEye />}</button></div>
        <label><input type="checkbox" checked={futureSalesOnly} onChange={event => setFutureSalesOnly(event.target.checked)} /> Saya menyetujui pengiriman hanya transaksi baru.</label>
        {configMessage && <p role="status">{configMessage}</p>}
        <div className="dialog__actions"><Button disabled={configBusy} onClick={() => { setWebhookSecret(""); setConfigOpen(false); }}>Batal</Button><Button disabled={configBusy || webhookSecret.length === 0 || !webhookUrl.trim()} onClick={() => void configure("ping")}>Uji Koneksi</Button><Button variant="primary" disabled={configBusy || webhookSecret.length === 0 || !webhookUrl.trim() || (!configState?.configured && !futureSalesOnly)} onClick={() => void configure("save")}>Simpan Konfigurasi</Button></div>
      </div></div>}
    </section>
  );
}
