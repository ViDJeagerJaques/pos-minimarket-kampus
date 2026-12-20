import { useEffect, useId, useRef, useState } from "react";
import { ApiError } from "../api/errors";
import type {
  CashCategory,
  CashDirection,
  CashLedgerSummaryDto,
  PaymentReport,
  PosDataSource,
  SessionUser,
  ShiftClosePreview,
  ShiftClosing,
  ShiftClosingReceiptDto,
  ShiftSummary,
} from "../api/types";
import {
  IconCheckCircle,
  IconChevronDown,
  IconClock,
  IconRefresh,
} from "../components/AdminIcons";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { MoneyText } from "../components/MoneyText";
import { closePrefix, pendingClose, type PendingShiftClose } from "../domain/shiftCloseRecovery";

interface Props {
  dataSource: PosDataSource;
  currentUser: SessionUser;
  onSessionExpired: () => void;
  onPendingChange: (pending: boolean) => void;
  onShiftActiveChange?: (active: boolean) => void;
}

export function ShiftDemoPage({
  dataSource,
  currentUser,
  onSessionExpired,
  onPendingChange,
  onShiftActiveChange,
}: Props) {
  const [paymentReport, setPaymentReport] = useState<PaymentReport | null>(null);
  const [paymentError, setPaymentError] = useState("");
  const [shift, setShift] = useState<ShiftSummary | null>(null);
  const [preview, setPreview] = useState<ShiftClosePreview | null>(null);
  const [pending, setPending] = useState<PendingShiftClose | null>(null);
  const [closing, setClosing] = useState<ShiftClosing | null>(null);
  const [cash, setCash] = useState("");
  const [varianceNote, setVarianceNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(true);
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState("");
  const [recoveryFailedShiftId, setRecoveryFailedShiftId] = useState<number | null>(null);
  const [recoveryReason, setRecoveryReason] = useState("");
  // Kandidat V2-WP-036: state operasional kas & persetujuan (tidak mengedit/menghapus histori)
  const [cashLedger, setCashLedger] = useState<CashLedgerSummaryDto | null>(null);
  const [cashLedgerError, setCashLedgerError] = useState("");
  const [cashOpsMsg, setCashOpsMsg] = useState("");
  const [cashOpsBusy, setCashOpsBusy] = useState(false);
  const [cashDir, setCashDir] = useState<CashDirection>("CASH_OUT");
  const [cashCat, setCashCat] = useState<CashCategory>("OPERATIONAL");
  const [cashAmount, setCashAmount] = useState("");
  const [cashReason, setCashReason] = useState("");
  const [cashRefCode, setCashRefCode] = useState("");
  const [cashSupplierId, setCashSupplierId] = useState("");
  const [cashReceiptId, setCashReceiptId] = useState("");
  const [cashInvoiceId, setCashInvoiceId] = useState("");
  const [cashApprovalId, setCashApprovalId] = useState("");
  const [decisionApprovalId, setDecisionApprovalId] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const [adminShiftId, setAdminShiftId] = useState<number | null>(null);
  const [adminShiftError, setAdminShiftError] = useState("");
  const [previewRefreshError, setPreviewRefreshError] = useState("");
  const [closingReceipt, setClosingReceipt] = useState<ShiftClosingReceiptDto | null>(null);
  const [closingReceiptError, setClosingReceiptError] = useState("");
  const [closingReceiptBusy, setClosingReceiptBusy] = useState(false);
  const mountedRef = useRef(true);
  const ledgerReqGenRef = useRef(0);
  const activeLedgerShiftIdRef = useRef<number | null>(null);
  const adminShiftGenRef = useRef(0);
  const previewReqGenRef = useRef(0);
  const closingReceiptReqGenRef = useRef(0);
  const activeClosingShiftIdRef = useRef<number | null>(null);
  const activeUserIdRef = useRef<number>(currentUser.userId);
  const pendingCashAttemptRef = useRef<Map<string, string>>(new Map());
  const pendingApprovalReqRef = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  const lock = useRef(false);
  const cashId = useId();
  const noteId = useId();
  const cashOpsAmountId = useId();
  const cashOpsReasonId = useId();
  const cashOpsRefId = useId();
  const owner = currentUser.role === "CASHIER" && dataSource.authMode !== "DEMO";
  const isCashAdmin = currentUser.role === "ADMIN" && dataSource.authMode !== "DEMO";
  activeClosingShiftIdRef.current = closing?.shiftId ?? null;
  activeUserIdRef.current = currentUser.userId;
  const activeLedgerShiftId = owner ? (shift?.id ?? null) : isCashAdmin ? adminShiftId : null;
  activeLedgerShiftIdRef.current = activeLedgerShiftId;
  const hasCashLedgerApi =
    typeof dataSource.getCashLedgerSummary === "function" &&
    dataSource.authMode !== "DEMO" &&
    (currentUser.role === "CASHIER" || currentUser.role === "ADMIN");

  async function refreshCashLedger(targetShiftId: number) {
    if (!dataSource.getCashLedgerSummary) return;
    const reqId = ++ledgerReqGenRef.current;
    try {
      const summary = await dataSource.getCashLedgerSummary(targetShiftId);
      if (
        mountedRef.current &&
        reqId === ledgerReqGenRef.current &&
        activeLedgerShiftIdRef.current === targetShiftId
      ) {
        setCashLedger(summary);
        setCashLedgerError("");
      }
    } catch (error) {
      if (
        !mountedRef.current ||
        reqId !== ledgerReqGenRef.current ||
        activeLedgerShiftIdRef.current !== targetShiftId
      ) {
        return;
      }
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCashLedgerError("Ringkasan buku kas gagal dimuat.");
    }
  }

  async function loadAdminShift() {
    if (!isCashAdmin || !dataSource.getCashLedgerSummary) return;
    const reqId = ++adminShiftGenRef.current;
    try {
      const current = await dataSource.getCurrentShift();
      if (!mountedRef.current || reqId !== adminShiftGenRef.current) return;
      setAdminShiftId(current?.id ?? null);
      setAdminShiftError("");
    } catch (error) {
      if (!mountedRef.current || reqId !== adminShiftGenRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setAdminShiftError("Shift aktif gagal dimuat. Coba muat ulang.");
    }
  }

  useEffect(() => {
    if (!isCashAdmin || !dataSource.getCashLedgerSummary) return;
    void loadAdminShift();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataSource, isCashAdmin]);

  useEffect(() => {
    if (!hasCashLedgerApi || activeLedgerShiftId === null) return;
    void refreshCashLedger(activeLedgerShiftId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasCashLedgerApi, activeLedgerShiftId, dataSource]);

  async function loadClosingReceipt(targetShiftId: number) {
    if (!dataSource.getShiftClosingReceipt) return;
    const reqId = ++closingReceiptReqGenRef.current;
    const ownerUserId = activeUserIdRef.current;
    setClosingReceiptBusy(true);
    setClosingReceiptError("");
    try {
      const receipt = await dataSource.getShiftClosingReceipt(targetShiftId);
      if (
        mountedRef.current &&
        reqId === closingReceiptReqGenRef.current &&
        activeClosingShiftIdRef.current === targetShiftId &&
        activeUserIdRef.current === ownerUserId
      ) {
        setClosingReceipt(receipt);
        setClosingReceiptError("");
      }
    } catch (error) {
      if (
        !mountedRef.current ||
        reqId !== closingReceiptReqGenRef.current ||
        activeClosingShiftIdRef.current !== targetShiftId ||
        activeUserIdRef.current !== ownerUserId
      ) {
        return;
      }
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setClosingReceiptError(
        "Struk setoran gagal dimuat. Shift tetap tertutup; gunakan tombol muat ulang struk setoran.",
      );
    } finally {
      if (
        mountedRef.current &&
        reqId === closingReceiptReqGenRef.current &&
        activeClosingShiftIdRef.current === targetShiftId &&
        activeUserIdRef.current === ownerUserId
      ) {
        setClosingReceiptBusy(false);
      }
    }
  }

  useEffect(() => {
    closingReceiptReqGenRef.current += 1;
    setClosingReceipt(null);
    setClosingReceiptError("");
    setClosingReceiptBusy(false);
    if (!closing || closing.closedBy !== currentUser.userId || typeof dataSource.getShiftClosingReceipt !== "function") return;
    void loadClosingReceipt(closing.shiftId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing?.shiftId, closing?.closedBy, currentUser.userId, dataSource]);

  function parsePositiveIntField(raw: string): number | null {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const num = Number(trimmed);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }

  async function submitCashMovement(mode: "RECORD" | "REQUEST_APPROVAL") {
    if (!owner || !shift || cashOpsBusy || lock.current) return;
    setCashOpsMsg("");
    const amountRp = parsePositiveIntField(cashAmount);
    const reason = cashReason.trim();
    const referenceCode = cashRefCode.trim();
    if (amountRp === null || amountRp > 1_000_000_000) {
      setCashOpsMsg("Nominal kas harus bilangan bulat lebih dari 0 (maks 1.000.000.000).");
      return;
    }
    if (reason.length === 0 || referenceCode.length === 0) {
      setCashOpsMsg("Alasan dan kode referensi wajib diisi sebelum mengirim.");
      return;
    }
    const supplierId = cashCat === "SUPPLIER_PAYMENT" ? parsePositiveIntField(cashSupplierId) : null;
    const receiptId = cashCat === "SUPPLIER_PAYMENT" ? parsePositiveIntField(cashReceiptId) : null;
    const invoiceId = cashCat === "SUPPLIER_PAYMENT" ? parsePositiveIntField(cashInvoiceId) : null;
    const approvalId = cashApprovalId.trim().length > 0 ? parsePositiveIntField(cashApprovalId) : null;
    if (cashCat === "SUPPLIER_PAYMENT") {
      if (cashDir !== "CASH_OUT") {
        setCashOpsMsg("Pembayaran supplier harus berarah kas keluar (CASH_OUT).");
        return;
      }
      if (supplierId === null || (receiptId === null && invoiceId === null)) {
        setCashOpsMsg("Pembayaran supplier wajib menyertakan ID supplier serta ID penerimaan atau faktur.");
        return;
      }
      if (mode === "RECORD" && approvalId === null) {
        setCashOpsMsg("Pembayaran supplier dari laci wajib memiliki ID persetujuan yang sudah APPROVED.");
        return;
      }
    }
    lock.current = true;
    setCashOpsBusy(true);
    try {
      if (mode === "REQUEST_APPROVAL") {
        if (!dataSource.requestCashExpenseApproval) {
          setCashOpsMsg("Layanan pengajuan persetujuan kas tidak tersedia.");
          return;
        }
        const signature = JSON.stringify({
          mode: "REQUEST_APPROVAL",
          shiftId: shift.id,
          direction: cashDir,
          category: cashCat,
          amountRp,
          reason,
          referenceCode,
          supplierId,
          receiptId,
          invoiceId,
        });
        const existingReqKey = pendingApprovalReqRef.current.get(signature);
        const requestKey = existingReqKey ?? `apr_${crypto.randomUUID()}`;
        pendingApprovalReqRef.current.set(signature, requestKey);
        const created = await dataSource.requestCashExpenseApproval({
          requestKey,
          shiftId: shift.id,
          direction: cashDir,
          category: cashCat,
          amountRp,
          reason,
          referenceCode,
          ...(supplierId !== null ? { supplierId } : {}),
          ...(receiptId !== null ? { receiptId } : {}),
          ...(invoiceId !== null ? { invoiceId } : {}),
        });
        pendingApprovalReqRef.current.delete(signature);
        setCashOpsMsg(
          `Pengajuan #${created.id} tersimpan (${created.status}). Persetujuan belum mencatat mutasi uang.`,
        );
      } else {
        if (!dataSource.recordCashMovement) {
          setCashOpsMsg("Layanan pencatatan mutasi kas tidak tersedia.");
          return;
        }
        const signature = JSON.stringify({
          mode: "RECORD",
          shiftId: shift.id,
          direction: cashDir,
          category: cashCat,
          amountRp,
          reason,
          referenceCode,
          approvalId,
          supplierId,
          receiptId,
          invoiceId,
        });
        const existingAttemptKey = pendingCashAttemptRef.current.get(signature);
        const attemptKey = existingAttemptKey ?? `cm_${crypto.randomUUID()}`;
        pendingCashAttemptRef.current.set(signature, attemptKey);
        const recorded = await dataSource.recordCashMovement({
          attemptKey,
          shiftId: shift.id,
          direction: cashDir,
          category: cashCat,
          amountRp,
          reason,
          referenceCode,
          ...(approvalId !== null ? { approvalId } : {}),
          ...(supplierId !== null ? { supplierId } : {}),
          ...(receiptId !== null ? { receiptId } : {}),
          ...(invoiceId !== null ? { invoiceId } : {}),
        });
        pendingCashAttemptRef.current.delete(signature);
        setCashAmount("");
        setCashReason("");
        setCashRefCode("");
        setCashApprovalId("");
        await refreshCashLedger(shift.id);
        let previewWarning = "";
        const previewReqId = ++previewReqGenRef.current;
        try {
          const freshPreview = await dataSource.getShiftClosePreview(shift.id);
          if (mountedRef.current && previewReqId === previewReqGenRef.current) {
            if (freshPreview.shiftId === shift.id) {
              setPreview(freshPreview);
              setPreviewRefreshError("");
            } else {
              setPreview(null);
              previewWarning = " Pratinjau penutupan tidak cocok; muat ulang sebelum menutup shift.";
              setPreviewRefreshError("Pratinjau penutupan tidak cocok; muat ulang sebelum menutup shift.");
            }
          }
        } catch (previewError) {
          if (previewError instanceof ApiError && previewError.isSessionExpired) {
            onSessionExpired();
            return;
          }
          if (mountedRef.current && previewReqId === previewReqGenRef.current) {
            setPreview(null);
            previewWarning = " Pratinjau penutupan gagal dimuat ulang; jangan gunakan angka lama.";
            setPreviewRefreshError("Pratinjau penutupan gagal dimuat ulang; jangan gunakan angka lama.");
          }
        }
        setCashOpsMsg(
          (recorded.duplicate
            ? `Mutasi kas #${recorded.id} sudah tercatat sebelumnya (idempoten).`
            : `Mutasi kas #${recorded.id} tersimpan.`) + previewWarning,
        );
      }
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCashOpsMsg(error instanceof Error ? error.message : "Operasi kas gagal disimpan.");
    } finally {
      lock.current = false;
      if (mountedRef.current) setCashOpsBusy(false);
    }
  }

  async function submitApprovalDecision(decision: "APPROVED" | "REJECTED") {
    if (!isCashAdmin || cashOpsBusy) return;
    setCashOpsMsg("");
    const approvalId = parsePositiveIntField(decisionApprovalId);
    if (approvalId === null) {
      setCashOpsMsg("ID pengajuan persetujuan harus bilangan bulat positif.");
      return;
    }
    if (!dataSource.approveCashExpense) {
      setCashOpsMsg("Layanan persetujuan pengeluaran tidak tersedia.");
      return;
    }
    setCashOpsBusy(true);
    try {
      const updated = await dataSource.approveCashExpense(approvalId, {
        decision,
        ...(decisionNote.trim().length > 0 ? { note: decisionNote.trim() } : {}),
      });
      setCashOpsMsg(
        `Pengajuan #${updated.id} diputuskan: ${updated.status}. Persetujuan tidak langsung mencatat uang.`,
      );
      setDecisionApprovalId("");
      setDecisionNote("");
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setCashOpsMsg(error instanceof Error ? error.message : "Keputusan persetujuan gagal disimpan.");
    } finally {
      if (mountedRef.current) setCashOpsBusy(false);
    }
  }
  const value = /^\d+$/.test(cash) ? Number(cash) : null;
  const valid = value !== null && Number.isSafeInteger(value) && value <= 1_000_000_000;
  const estimatedVariance = valid && preview ? value - preview.expectedCashRp : null;
  const needsNote = estimatedVariance !== null && estimatedVariance !== 0;
  const trimmedNote = varianceNote.trim();
  const noteValid = !needsNote || (trimmedNote.length > 0 && trimmedNote.length <= 500);
  const canClose = valid && noteValid;

  function varianceClass(variance: number): string {
    if (variance < 0) return "variance--negative";
    if (variance > 0) return "variance--positive";
    return "";
  }
  function formatSignedRp(amount: number): string {
    const abs = Math.abs(amount).toLocaleString("id-ID");
    if (amount < 0) return `-Rp${abs}`;
    if (amount > 0) return `+Rp${abs}`;
    return "Rp0";
  }

  function errorMessage(error: unknown) {
    if (error instanceof ApiError && error.isSessionExpired) { onSessionExpired(); return; }
    setMessage("Status penutupan belum dapat dipastikan. Cek kembali sebelum melanjutkan.");
  }
  function accept(result: ShiftClosing, attempt: PendingShiftClose) {
    if (result.shiftId !== attempt.shiftId || result.closeKey !== attempt.closeKey || result.closedBy !== currentUser.userId) {
      setMessage("Hasil penutupan berbeda dari upaya ini. Minta rekonsiliasi; jangan buat penutupan baru.");
      return;
    }
    try {
      localStorage.removeItem(`${closePrefix(currentUser.userId)}${attempt.closeKey}`);
      const remaining = pendingClose(currentUser.userId);
      setClosing(result);
      if (mountedRef.current) {
        if (shift && shift.id === result.shiftId) {
          onShiftActiveChange?.(false);
        } else {
          void dataSource.getCurrentShift().then((activeShift) => {
            if (mountedRef.current) onShiftActiveChange?.(activeShift !== null);
          }).catch(() => {});
        }
      }
      setPending(remaining?.value ?? null);
      onPendingChange(remaining !== null);
      setMessage(remaining ? "Masih ada upaya penutupan lain yang perlu diperiksa." : "Penutupan tersimpan. Shift berikutnya dapat dibuka di halaman Kasir.");
    } catch {
      setMessage("Hasil tersimpan, tetapi catatan pemulihan tidak dapat dibersihkan. Cek kembali sebelum melanjutkan.");
    }
  }
  async function restoreShiftAfterRejection(shiftId: number, reason: string) {
    try {
      const activeShift = await dataSource.getCurrentShift();
      if (activeShift && activeShift.cashierId === currentUser.userId && activeShift.id === shiftId) {
        const fresh = await dataSource.getShiftClosePreview(activeShift.id);
        if (fresh.shiftId === activeShift.id) {
          setShift(activeShift);
          setPreview(fresh);
          setRecoveryFailedShiftId(null);
          setRecoveryReason("");
          setMessage(reason);
          return;
        }
      }
      setRecoveryFailedShiftId(shiftId);
      setRecoveryReason(reason);
      setMessage(`${reason} Pratinjau shift gagal dimuat ulang; klik Coba lagi muat shift.`);
    } catch (previewError) {
      if (previewError instanceof ApiError && previewError.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setRecoveryFailedShiftId(shiftId);
      setRecoveryReason(reason);
      setMessage(`${reason} Pratinjau shift gagal dimuat ulang; klik Coba lagi muat shift.`);
    }
  }
  async function retryRecovery() {
    if (recoveryFailedShiftId === null || lock.current) return;
    lock.current = true; setBusy(true);
    try {
      await restoreShiftAfterRejection(recoveryFailedShiftId, recoveryReason);
    } finally { lock.current = false; setBusy(false); }
  }
  async function check(attempt: PendingShiftClose, rejectedMessage?: string) {
    setChecked(false);
    try { accept(await dataSource.getShiftClosing(attempt.shiftId), attempt); }
    catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        if (rejectedMessage) {
          try {
            localStorage.removeItem(`${closePrefix(currentUser.userId)}${attempt.closeKey}`);
            const remaining = pendingClose(currentUser.userId);
            setPending(remaining?.value ?? null);
            onPendingChange(remaining !== null);
            if (!remaining) {
              await restoreShiftAfterRejection(attempt.shiftId, rejectedMessage);
            } else {
              setMessage(rejectedMessage);
            }
          } catch {
            setChecked(true);
            setMessage("Penutupan ditolak, tetapi catatan lokal tidak dapat dibersihkan. Cek kembali sebelum melanjutkan.");
          }
          return;
        }
        setChecked(true);
        setMessage("Hasil belum ditemukan; penutupan mungkin masih berjalan. Cek lagi atau ulangi permintaan yang sama.");
      } else errorMessage(error);
    }
  }
  useEffect(() => {
    if (!owner) { setBusy(false); return; }
    let active = true;
    async function load() {
      try {
        let saved;
        try { saved = pendingClose(currentUser.userId); }
        catch (error) { if (active) onPendingChange(true); throw error; }
        if (saved) {
          if (active) { setPending(saved.value); onPendingChange(true); }
          if (active) await check(saved.value);
        } else {
          const activeShift = await dataSource.getCurrentShift();
          if (!active) return;
          if (activeShift && activeShift.cashierId === currentUser.userId) {
            const data = await dataSource.getShiftClosePreview(activeShift.id);
            if (!active) return;
            if (data.shiftId !== activeShift.id) throw new Error("Shift tidak cocok");
            setShift(activeShift); setPreview(data);
          } else { setMessage("Tidak ada shift aktif milik Anda. Buka shift melalui halaman Kasir."); }
        }
      } catch (error) { if (active) errorMessage(error); }
      finally { if (active) setBusy(false); }
    }
    void load();
    return () => { active = false; };
    // Status dan callbacks dipertahankan untuk satu mount halaman/sesi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataSource, currentUser.userId, owner]);

  useEffect(() => {
    if (currentUser.role !== "CASHIER") return;
    let active = true;
    dataSource.getPaymentReport().then(report => { if (active) setPaymentReport(report); }).catch(error => {
      if (!active) return;
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setPaymentError("Rincian QRIS tidak dapat dimuat.");
    });
    return () => { active = false; };
  }, [dataSource, currentUser.userId, currentUser.role, onSessionExpired]);

  async function retryRefreshPreview() {
    if (!shift || pending || closing || lock.current || cashOpsBusy) return;
    lock.current = true;
    setBusy(true);
    const previewReqId = ++previewReqGenRef.current;
    try {
      const freshPreview = await dataSource.getShiftClosePreview(shift.id);
      if (!mountedRef.current || previewReqId !== previewReqGenRef.current) return;
      if (freshPreview.shiftId === shift.id) {
        setPreview(freshPreview);
        setPreviewRefreshError("");
        setCashOpsMsg("");
      } else {
        setPreview(null);
        setPreviewRefreshError("Pratinjau penutupan tidak cocok; muat ulang sebelum menutup shift.");
      }
    } catch (error) {
      if (!mountedRef.current || previewReqId !== previewReqGenRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setPreview(null);
      setPreviewRefreshError("Pratinjau penutupan gagal dimuat ulang; jangan gunakan angka lama.");
    } finally {
      lock.current = false;
      if (mountedRef.current) setBusy(false);
    }
  }
  async function reloadPreview() {
    if (!shift || pending || closing || lock.current || cashOpsBusy) return;
    lock.current = true; setBusy(true); setMessage("");
    const previewReqId = ++previewReqGenRef.current;
    try {
      const result = await dataSource.getShiftClosePreview(shift.id);
      if (!mountedRef.current || previewReqId !== previewReqGenRef.current) return;
      if (result.shiftId !== shift.id) throw new Error("Shift tidak cocok");
      setPreview(result);
    } catch (error) {
      if (!mountedRef.current || previewReqId !== previewReqGenRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setMessage("Pratinjau gagal dimuat ulang. Angka sebelumnya masih ditampilkan.");
    } finally { lock.current = false; setBusy(false); }
  }
  async function checkStatus() {
    if (!pending || lock.current) return;
    lock.current = true; setBusy(true);
    try { await check(pending); } finally { lock.current = false; setBusy(false); }
  }
  async function submit(attempt: PendingShiftClose) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setChecked(false);
    try {
      const payload = {
        closeKey: attempt.closeKey,
        declaredCashRp: attempt.declaredCashRp,
        ...(attempt.varianceNote ? { varianceNote: attempt.varianceNote } : {}),
      };
      const result = await dataSource.closeShift(attempt.shiftId, payload);
      accept(result, attempt);
    }
    catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else if (error instanceof ApiError && error.status === 422 && error.code === "VALIDATION_ERROR") {
        await check(attempt, error.message);
      } else await check(attempt);
    } finally { lock.current = false; setBusy(false); }
  }
  function start() {
    if (!shift || !canClose || value === null || lock.current) return;
    setConfirming(false);
    try {
      const existing = pendingClose(currentUser.userId);
      if (existing) { setPending(existing.value); setChecked(false); onPendingChange(true); setMessage("Ada penutupan yang belum diperiksa. Cek statusnya."); return; }
      const attempt: PendingShiftClose = {
        shiftId: shift.id,
        closeKey: `close_${crypto.randomUUID()}`,
        declaredCashRp: value,
        ...(needsNote ? { varianceNote: trimmedNote } : {}),
      };
      localStorage.setItem(`${closePrefix(currentUser.userId)}${attempt.closeKey}`, JSON.stringify(attempt));
      setPending(attempt); onPendingChange(true); void submit(attempt);
    } catch { onPendingChange(true); setMessage("Catatan upaya tidak dapat disimpan atau dibaca. Penutupan tidak dikirim; periksa penyimpanan lokal."); }
  }
  return (
    <section className="shift-page" aria-labelledby="shift-title">
      <div className="shift-card">
        <div className="shift-card__head">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span className="shift-open-card__icon" aria-hidden="true">
              <IconClock size={20} />
            </span>
            <div>
              <h1 id="shift-title" className="shift-card__title">Penutupan shift</h1>
              <p className="muted" role="note" style={{ margin: "2px 0 0", fontSize: "12.5px" }}>
                <strong>DEMO:</strong> Rumus setoran masih fixture uji; SOP pengelola belum disahkan.
              </p>
            </div>
          </div>
          {shift && !closing && (
            <span className="cashier-chip cashier-chip--success">Shift #{shift.id} Aktif</span>
          )}
        </div>

        {!owner && (
          <p className="muted" style={{ margin: 0 }}>
            Penutupan hanya tersedia bagi kasir pemilik melalui backend lokal. Mode DEMO tidak menyimpan shift.
          </p>
        )}
        {busy && <p role="status" className="muted" style={{ margin: 0 }}>Memeriksa shift…</p>}
        {message && <p role="status" className="field-error" style={{ margin: 0 }}>{message}</p>}
        {recoveryFailedShiftId !== null && !preview && !pending && !closing && (
          <div>
            <Button variant="secondary" disabled={busy} onClick={() => void retryRecovery()}>
              Coba lagi muat shift
            </Button>
          </div>
        )}
        {previewRefreshError && shift && !preview && !pending && !closing && (
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <p className="field-error" role="alert" style={{ margin: 0 }}>{previewRefreshError}</p>
            <Button variant="secondary" disabled={busy || cashOpsBusy} onClick={() => void retryRefreshPreview()}>
              Muat ulang pratinjau
            </Button>
          </div>
        )}
      </div>

      {preview && !pending && !closing && (
        <div className="shift-close-grid">
          <div className="shift-card">
            <div className="shift-card__head">
              <h2 className="shift-card__title">Pratinjau shift #{shift?.id}</h2>
              <Button variant="secondary" disabled={busy || confirming} onClick={() => void reloadPreview()}>
                <IconRefresh size={14} /> Muat ulang pratinjau
              </Button>
            </div>
            <div className="table-wrap">
              <table className="cashier-cart-table" aria-label="Ringkasan shift">
                <tbody>
                  <tr>
                    <th scope="row">Modal awal</th>
                    <td className="cashier-cart-table__num">
                      {preview.openingCashRp === null ? "Tidak dicatat (fixture: 0)" : <MoneyText amountRp={preview.openingCashRp} />}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Penjualan CASH</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={preview.cashTotalRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Penjualan QRIS</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={preview.qrisTotalRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Total penghasilan (CASH + QRIS)</th>
                    <td className="cashier-cart-table__num"><strong><MoneyText amountRp={preview.cashTotalRp + preview.qrisTotalRp} /></strong></td>
                  </tr>
                  <tr>
                    <th scope="row">Uang tunai harapan</th>
                    <td className="cashier-cart-table__num"><strong><MoneyText amountRp={preview.expectedCashRp} /></strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: "12.5px" }}>
              Pratinjau dapat berubah jika penjualan tersimpan sebelum shift ditutup. QRIS tidak masuk kas tunai.
            </p>
          </div>

          <div className="shift-card">
            <h2 className="shift-card__title">Hitung Kas &amp; Tutup Shift</h2>
            <div className="cashier-input-group shift-close-row">
              <label className="field-label" htmlFor={cashId}>Uang dihitung (Rp)</label>
              <input
                id={cashId}
                className="input"
                inputMode="numeric"
                placeholder="0"
                value={cash.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
                onChange={(e) => setCash(e.target.value.replace(/\./g, ""))}
              />
            </div>

            {cash !== "" && !valid && (
              <p className="field-error" role="alert" style={{ margin: 0 }}>
                Masukkan bilangan rupiah bulat dari 0 sampai 1.000.000.000.
              </p>
            )}

            {estimatedVariance !== null && (
              <p
                style={{ margin: 0 }}
                className={
                  estimatedVariance === 0
                    ? "shift-variance-box shift-variance-box--ok"
                    : estimatedVariance < 0
                      ? "shift-variance-box shift-variance-box--short"
                      : "shift-variance-box shift-variance-box--over"
                }
              >
                Perkiraan selisih:{" "}
                <span className={varianceClass(estimatedVariance)}>
                  {estimatedVariance > 0 ? "+" : ""}
                  <MoneyText amountRp={estimatedVariance} />
                </span>
              </p>
            )}

            {needsNote && (
              <div className="cashier-input-group">
                <label className="field-label" htmlFor={noteId}>Catatan/Alasan Selisih</label>
                <input
                  id={noteId}
                  className="input"
                  type="text"
                  maxLength={500}
                  placeholder="Jelaskan alasan selisih kas"
                  value={varianceNote}
                  onChange={(e) => setVarianceNote(e.target.value)}
                  required
                />
                {trimmedNote.length === 0 && (
                  <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
                    Wajib diisi sebelum menutup shift karena selisih bukan Rp0.
                  </p>
                )}
              </div>
            )}

            {estimatedVariance !== null && preview.qrisTotalRp > 0 && estimatedVariance !== 0 && Math.abs(estimatedVariance) === preview.qrisTotalRp && (
              <p className="muted" role="note" style={{ margin: 0, fontSize: "12.5px" }}>
                Petunjuk rekonsiliasi: selisih kas sama persis dengan total QRIS (<MoneyText amountRp={preview.qrisTotalRp} />). Periksa apakah ada transaksi QRIS yang salah dicatat sebagai Tunai atau sebaliknya.
              </p>
            )}

            <Button
              variant="primary"
              block
              className="cashier-pay-cta"
              disabled={!canClose || busy}
              onClick={() => setConfirming(true)}
            >
              Tutup shift
            </Button>
          </div>
        </div>
      )}

      {pending && (
        <div className="shift-card">
          <p style={{ margin: 0 }}>
            Upaya penutupan shift #{pending.shiftId}: <code>{pending.closeKey}</code>. Jangan membuat penutupan baru.
          </p>
          <div className="dialog__actions" style={{ justifyContent: "flex-start" }}>
            <Button variant="secondary" disabled={busy} onClick={() => void checkStatus()}>
              Cek status penutupan
            </Button>
            {checked && (
              <Button variant="primary" disabled={busy} onClick={() => void submit(pending)}>
                Ulangi permintaan yang sama
              </Button>
            )}
          </div>
        </div>
      )}

      {closing && (
        <div className="shift-card">
          <h2 className="shift-card__title" style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--color-primary-dark)" }}>
            <IconCheckCircle size={18} /> Penutupan tersimpan
          </h2>
          <p style={{ margin: 0 }}>
            Shift #{closing.shiftId} · CASH <MoneyText amountRp={closing.totals.cashRp} /> · QRIS <MoneyText amountRp={closing.totals.qrisManualRp} />
          </p>
          <p style={{ margin: 0 }}>
            Total penghasilan (CASH + QRIS): <strong><MoneyText amountRp={closing.totals.cashRp + closing.totals.qrisManualRp} /></strong>
          </p>
          <p style={{ margin: 0 }}>
            Uang harapan <MoneyText amountRp={closing.expectedCashRp} /> · selisih{" "}
            {closing.varianceRp === null ? (
              "tidak dicatat"
            ) : (
              <span className={varianceClass(closing.varianceRp)}>
                {closing.varianceRp > 0 ? "+" : ""}
                <MoneyText amountRp={closing.varianceRp} />
              </span>
            )}
          </p>
          {closing.varianceNote && (
            <p style={{ margin: 0 }}>Catatan selisih: <strong>{closing.varianceNote}</strong></p>
          )}
          {closing.totals.qrisManualRp > 0 && closing.varianceRp !== null && closing.varianceRp !== 0 && Math.abs(closing.varianceRp) === closing.totals.qrisManualRp && (
            <p className="muted" role="note" style={{ margin: 0 }}>
              Petunjuk rekonsiliasi: selisih kas sama persis dengan total QRIS (<MoneyText amountRp={closing.totals.qrisManualRp} />). Periksa kemungkinan salah klasifikasi Tunai/QRIS.
            </p>
          )}
          {typeof dataSource.getShiftClosingReceipt === "function" && (
            <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <p className="muted" role="note" style={{ margin: 0, fontSize: "12.5px" }}>
                Struk setoran kandidat (BIZ-17/VAL-05 pending). Printer thermal fisik belum diuji (VAL-04).
              </p>
              {closingReceiptBusy && (
                <p role="status" className="muted" style={{ margin: 0 }}>
                  Memuat struk setoran…
                </p>
              )}
              {closingReceiptError && (
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <p className="field-error" role="alert" style={{ margin: 0 }}>{closingReceiptError}</p>
                  <Button
                    variant="secondary"
                    disabled={closingReceiptBusy}
                    onClick={() => void loadClosingReceipt(closing.shiftId)}
                  >
                    Coba lagi muat struk setoran
                  </Button>
                </div>
              )}
              {closingReceipt && (
                <>
                  <pre aria-label="Struk tutup shift" style={{ margin: 0, padding: "10px", background: "var(--color-surface-alt, #f6f7f8)", borderRadius: "6px", overflowX: "auto", fontSize: "12px" }}>
                    {closingReceipt.text}
                  </pre>
                  <div>
                    <Button
                      variant="secondary"
                      disabled={closingReceiptBusy}
                      onClick={() => void loadClosingReceipt(closing.shiftId)}
                    >
                      Muat ulang struk setoran
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {currentUser.role === "CASHIER" && (
        <details className="shift-card" open>
          <summary className="shift-card__head" style={{ cursor: "pointer", listStyle: "none" }}>
            <h2 className="shift-card__title">Rincian QRIS terverifikasi</h2>
            <IconChevronDown size={16} />
          </summary>
          <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <p className="muted" role="note">Rincian ini mencakup seluruh transaksi milik akun Anda, bukan khusus shift aktif. Gunakan pratinjau shift untuk rekonsiliasi.</p>
            {dataSource.authMode === "DEMO" && <p className="muted" style={{ margin: 0 }}>DEMO — data sintetis.</p>}
            {paymentError && <p className="field-error" role="alert" style={{ margin: 0 }}>{paymentError}</p>}
            {paymentReport && (
              <>
                <p style={{ margin: 0 }}>
                  Total QRIS: <strong><MoneyText amountRp={paymentReport.qrisManual.totalRp} /></strong> ·{" "}
                  <span className="cashier-chip cashier-chip--success">{paymentReport.qrisManual.verifiedCount} terverifikasi</span>
                </p>
                {paymentReport.qrisSales.length < paymentReport.qrisManual.verifiedCount && (
                  <p className="muted" style={{ margin: 0 }}>
                    Menampilkan {paymentReport.qrisSales.length} dari {paymentReport.qrisManual.verifiedCount} transaksi terverifikasi.
                  </p>
                )}
                {paymentReport.qrisSales.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>Belum ada transaksi QRIS terverifikasi.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="cashier-cart-table" aria-label="Rincian QRIS terverifikasi">
                      <thead>
                        <tr>
                          <th>No. penjualan</th>
                          <th>Waktu</th>
                          <th>Kasir verifikasi</th>
                          <th>Referensi bukti</th>
                          <th>Status</th>
                          <th className="cashier-cart-table__num">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentReport.qrisSales.map((sale) => (
                          <tr key={sale.saleId}>
                            <td><strong>{sale.saleNo}</strong></td>
                            <td>{new Date(sale.verifiedAtMs).toLocaleString("id-ID")}</td>
                            <td>{sale.cashierUsername ?? `#${sale.verifiedBy}`}</td>
                            <td>{sale.evidenceRef ?? "—"}</td>
                            <td><span className="cashier-chip cashier-chip--success">Terverifikasi</span></td>
                            <td className="cashier-cart-table__num"><MoneyText amountRp={sale.totalRp} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </details>
      )}

      {hasCashLedgerApi && (
        <section className="shift-card" aria-labelledby="cash-ops-title">
          <div className="shift-card__head">
            <div>
              <h2 id="cash-ops-title" className="shift-card__title">Operasional kas &amp; persetujuan (kandidat)</h2>
              <p className="muted" role="note" style={{ margin: "2px 0 0", fontSize: "12.5px" }}>
                Kandidat V2-WP-036 (BIZ-09/10/17/21 pending). Histori mutasi kas bersifat immutable (tidak dapat diedit atau dihapus).
              </p>
            </div>
            {activeLedgerShiftId !== null && (
              <Button variant="secondary" disabled={cashOpsBusy} onClick={() => void refreshCashLedger(activeLedgerShiftId)}>
                <IconRefresh size={14} /> Muat ulang buku kas
              </Button>
            )}
          </div>

          {cashLedgerError && <p className="field-error" role="alert" style={{ margin: 0 }}>{cashLedgerError}</p>}
          {isCashAdmin && adminShiftError && (
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <p className="field-error" role="alert" style={{ margin: 0 }}>{adminShiftError}</p>
              <Button variant="secondary" disabled={cashOpsBusy} onClick={() => void loadAdminShift()}>
                Coba lagi muat shift
              </Button>
            </div>
          )}
          {cashOpsMsg && <p role="alert" className="muted" style={{ margin: 0 }}>{cashOpsMsg}</p>}

          {cashLedger && (
            <div className="table-wrap" style={{ marginTop: "10px" }}>
              <table className="cashier-cart-table" aria-label="Ringkasan buku kas">
                <tbody>
                  <tr>
                    <th scope="row">Penjualan kas fisik (CASH)</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={cashLedger.cashSalesRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Penjualan nonkas (QRIS_MANUAL — terpisah)</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={cashLedger.qrisManualRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Kas masuk operasional</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={cashLedger.cashInRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Kas keluar operasional</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={cashLedger.cashOutOperationalRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Pembayaran supplier (bukan penjualan negatif)</th>
                    <td className="cashier-cart-table__num"><MoneyText amountRp={cashLedger.supplierPaymentOutRp} /></td>
                  </tr>
                  <tr>
                    <th scope="row">Kas bersih harapan</th>
                    <td className="cashier-cart-table__num"><strong><MoneyText amountRp={cashLedger.netExpectedCashRp} /></strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {owner && shift && !closing && (
            <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <h3 className="shift-card__title" style={{ fontSize: "14px" }}>Catat / ajukan mutasi kas</h3>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <label className="field-label">
                  Arah
                  <select className="input" aria-label="Arah mutasi kas" value={cashDir} onChange={(e) => setCashDir(e.target.value as CashDirection)}>
                    <option value="CASH_OUT">Kas keluar</option>
                    <option value="CASH_IN">Kas masuk</option>
                  </select>
                </label>
                <label className="field-label">
                  Kategori
                  <select className="input" aria-label="Kategori mutasi kas" value={cashCat} onChange={(e) => setCashCat(e.target.value as CashCategory)}>
                    <option value="OPERATIONAL">Operasional</option>
                    <option value="SUPPLIER_PAYMENT">Pembayaran supplier</option>
                  </select>
                </label>
              </div>
              <div className="cashier-input-group">
                <label className="field-label" htmlFor={cashOpsAmountId}>Nominal kas (Rp)</label>
                <input id={cashOpsAmountId} className="input" inputMode="numeric" placeholder="0" value={cashAmount} onChange={(e) => setCashAmount(e.target.value)} />
              </div>
              <div className="cashier-input-group">
                <label className="field-label" htmlFor={cashOpsReasonId}>Alasan mutasi kas</label>
                <input id={cashOpsReasonId} className="input" type="text" placeholder="Wajib diisi" value={cashReason} onChange={(e) => setCashReason(e.target.value)} />
              </div>
              <div className="cashier-input-group">
                <label className="field-label" htmlFor={cashOpsRefId}>Referensi mutasi kas</label>
                <input id={cashOpsRefId} className="input" type="text" placeholder="Nomor nota / surat jalan" value={cashRefCode} onChange={(e) => setCashRefCode(e.target.value)} />
              </div>
              {cashCat === "SUPPLIER_PAYMENT" && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input className="input" aria-label="ID supplier" placeholder="ID supplier" value={cashSupplierId} onChange={(e) => setCashSupplierId(e.target.value)} />
                  <input className="input" aria-label="ID penerimaan" placeholder="ID penerimaan" value={cashReceiptId} onChange={(e) => setCashReceiptId(e.target.value)} />
                  <input className="input" aria-label="ID faktur" placeholder="ID faktur" value={cashInvoiceId} onChange={(e) => setCashInvoiceId(e.target.value)} />
                  <input className="input" aria-label="ID persetujuan" placeholder="ID approval APPROVED" value={cashApprovalId} onChange={(e) => setCashApprovalId(e.target.value)} />
                </div>
              )}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Button variant="secondary" disabled={cashOpsBusy || busy} onClick={() => void submitCashMovement("REQUEST_APPROVAL")}>
                  Ajukan persetujuan kas
                </Button>
                <Button variant="primary" disabled={cashOpsBusy || busy} onClick={() => void submitCashMovement("RECORD")}>
                  Catat mutasi kas
                </Button>
              </div>
            </div>
          )}

          {isCashAdmin && (
            <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <h3 className="shift-card__title" style={{ fontSize: "14px" }}>Persetujuan pengeluaran (ADMIN)</h3>
              <p className="muted" style={{ margin: 0, fontSize: "12.5px" }}>
                Pemohon dan penyetuju harus berbeda. Persetujuan tidak langsung mencatat mutasi uang.
              </p>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <input className="input" aria-label="ID pengajuan persetujuan" placeholder="ID pengajuan" value={decisionApprovalId} onChange={(e) => setDecisionApprovalId(e.target.value)} />
                <input className="input" aria-label="Catatan keputusan" placeholder="Catatan (opsional)" value={decisionNote} onChange={(e) => setDecisionNote(e.target.value)} />
                <Button variant="primary" disabled={cashOpsBusy} onClick={() => void submitApprovalDecision("APPROVED")}>
                  Setujui pengeluaran
                </Button>
                <Button variant="secondary" disabled={cashOpsBusy} onClick={() => void submitApprovalDecision("REJECTED")}>
                  Tolak pengeluaran
                </Button>
              </div>
            </div>
          )}

          {cashLedger && cashLedger.movements.length > 0 && (
            <div className="table-wrap" style={{ marginTop: "12px" }}>
              <table className="cashier-cart-table" aria-label="Histori mutasi kas">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Arah</th>
                    <th>Kategori</th>
                    <th>Referensi</th>
                    <th>Alasan</th>
                    <th className="cashier-cart-table__num">Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  {cashLedger.movements.map((mv) => (
                    <tr key={mv.id}>
                      <td>#{mv.id}</td>
                      <td>{mv.direction}</td>
                      <td>{mv.category}</td>
                      <td>{mv.referenceCode}</td>
                      <td>{mv.reason}</td>
                      <td className="cashier-cart-table__num"><MoneyText amountRp={mv.amountRp} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {confirming && shift && value !== null && estimatedVariance !== null && (
        <ConfirmDialog
          title="Konfirmasi tutup shift"
          message={`Yakin tutup shift #${shift.id} dengan uang dihitung Rp${value.toLocaleString("id-ID")} dan selisih ${formatSignedRp(estimatedVariance)}? Hasil akhir mengikuti transaksi tersimpan.`}
          confirmLabel="Ya, tutup shift"
          onCancel={() => setConfirming(false)}
          onConfirm={start}
        />
      )}
    </section>
  );
}
