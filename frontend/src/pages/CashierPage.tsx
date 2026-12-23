import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import { ApiError } from "../api/errors";
import type {
  AllocationBalanceDto,
  BillingStatementDto,
  CheckoutPaymentMethod,
  CheckoutStatusResult,
  CommitCheckoutResult,
  ExternalPaymentStatus,
  MemberFundingProofDto,
  MemberPublicSummary,
  MemberTransactionHistoryDto,
  PaymentConfirmation,
  PosDataSource,
  PrepareCheckoutResult,
  ProductSummary,
  ShiftSummary,
} from "../api/types";
import {
  IconBanknote,
  IconCheckCircle,
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconQrCode,
  IconShoppingCart,
} from "../components/AdminIcons";
import { BarcodeInput } from "../components/BarcodeInput";
import { Button } from "../components/Button";
import { CartList } from "../components/CartList";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { MoneyText } from "../components/MoneyText";
import { ProductSearch } from "../components/ProductSearch";
import { MemberFundingProofNotice, ReceiptPanel } from "../components/ReceiptPanel";
import { StatusMessage, type StatusTone } from "../components/StatusMessage";
import {
  addProduct,
  cartItemCount,
  cartTotalRp,
  lineTotalRp,
  removeLine,
  setQuantity,
  type AddResult,
  type CartLine,
} from "../domain/cart";
import {
  buildCustomerDisplayState,
  calculatePromoDiscountRp,
  getCustomerPoints,
  recordCustomerPoints,
  renderCustomerDisplayHtml,
  type PromoKind,
} from "../domain/iposFeatures";

interface CashierPageProps {
  dataSource: PosDataSource;
  lines: CartLine[];
  draftId: string;
  onDraftConsumed: (draftId: string, soldProductIds: number[] | null) => void;
  onDraftRestore: (draftId: string, lines: CartLine[]) => void;
  onLinesChange: Dispatch<SetStateAction<CartLine[]>>;
  sessionEpoch: number;
  cashierId: number;
  /** 401 dari shift/checkout: App wajib membersihkan sesi dan kembali ke login. */
  onSessionExpired: () => void;
  /** Beri tahu shell tentang status shift aktif kasir saat ini. */
  onShiftActiveChange?: (active: boolean) => void;
  /** Fitur Layar Pelanggan dinonaktifkan untuk MVP (UI_UX_CASHIER §3), dapat diaktifkan di test integrasi. */
  enableCustomerDisplay?: boolean;
}

interface Status {
  tone: StatusTone;
  text: string;
}

/**
 * Fase checkout. `attemptKey` dan `requestHash` disimpan di fase selama retry;
 * tidak pernah dibuat upaya baru otomatis, terutama saat respons commit lambat.
 */
type CheckoutPhase =
  | { kind: "idle" }
  | { kind: "preparing" }
  | { kind: "recoveryError" }
  | { kind: "payment"; attempt: PrepareCheckoutResult }
  | { kind: "committing"; attempt: PrepareCheckoutResult }
  | {
      kind: "timeout";
      attempt: PrepareCheckoutResult;
      cashReceivedRp: number;
      /** Konfirmasi asli yang dipakai saat commit; dipakai ulang saat retry. */
      paymentConfirmation?: PaymentConfirmation;
      known?: Extract<CheckoutStatusResult, { status: "PREPARED" | "ABANDONED" }>["status"];
      /** Upaya yang sudah ditolak tidak boleh di-replay lewat status lookup. */
      noReplay?: boolean;
      /** Alasan VALIDATION_ERROR yang masih bisa dicoba dengan attempt pengganti. */
      replacementReason?: string;
    }
  | { kind: "priceChanged"; attempt: PrepareCheckoutResult; previousTotalRp: number }
  | { kind: "success"; result: CommitCheckoutResult; committedLines: CartLine[] };

const MSG_NOT_FOUND = "Barang tidak ditemukan. Periksa barcode atau cari nama barang.";
const MSG_NO_STOCK = "Stok tidak cukup untuk jumlah ini.";
const MSG_TIMEOUT =
  "Status pembayaran belum diketahui. Jangan bayar ulang atau scan ulang barang — cek status upaya dan bukti pembayaran fisik terlebih dahulu.";
const MSG_DEMO =
  "Mode DEMO: shift dan checkout memerlukan backend lokal. Tombol bayar sengaja dinonaktifkan.";

function createAttemptKey(): string {
  const random =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `co_${random}`;
}

function parseRupiahInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function confirmationAmount(confirmation: PaymentConfirmation): number {
  return confirmation.method === "CASH" ? confirmation.cashReceivedRp : confirmation.confirmedAmountRp;
}

function formatShiftTime(openedAtMs: number): string {
  const date = new Date(openedAtMs);
  return Number.isNaN(date.getTime()) ? "waktu tidak diketahui" : date.toLocaleString("id-ID");
}

/**
 * Layar kasir (DESIGN_SYSTEM §5.2): scan/cari di kiri, ringkasan dan aksi di kanan.
 * Checkout memakai kontrak prepare/commit TASK-016. Hanya status `COMMITTED`
 * dari backend yang boleh ditampilkan sebagai sukses; `PREPARED` bukan penjualan.
 */
export function CashierPage({
  dataSource,
  lines,
  draftId,
  onDraftConsumed,
  onDraftRestore,
  onLinesChange,
  sessionEpoch,
  cashierId,
  onSessionExpired,
  onShiftActiveChange,
  enableCustomerDisplay = false,
}: CashierPageProps) {
  const isDemo = dataSource.authMode === "DEMO";
  const [status, setStatus] = useState<Status>({ tone: "info", text: "Siap scan barang." });
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);
  const [shift, setShift] = useState<ShiftSummary | null | undefined>(isDemo ? null : undefined);
  const [shiftError, setShiftError] = useState<string | null>(null);
  const [isOpeningShift, setIsOpeningShift] = useState(false);

  // Kandidat V2-WP-028: split CASH + QRIS_MANUAL dan validator EDC manual (sandbox)
  // Temuan ronde 2 #3: simpan per attemptKey agar tab bersamaan tidak saling menimpa/menghapus catatan.
  const splitStoragePrefix = `pos.checkout.split.${cashierId}`;
  const splitKeyFor = (attemptKey: string) => `${splitStoragePrefix}.${attemptKey}`;
  const candidateMountedRef = useRef(true);
  useEffect(() => {
    candidateMountedRef.current = true;
    return () => {
      candidateMountedRef.current = false;
    };
  }, []);

  // Kandidat V2-WP-031: Lookup member terintegrasi (OBS-15, tanpa tab tambahan, terisolasi dari BarcodeInput)
  const [memberLookupMode, setMemberLookupMode] = useState<"q" | "code">("q");
  const [memberLookupInput, setMemberLookupInput] = useState("");
  const [memberLookupBusy, setMemberLookupBusy] = useState(false);
  const [memberLookupError, setMemberLookupError] = useState<string | null>(null);
  const [memberLookupResults, setMemberLookupResults] = useState<MemberPublicSummary[]>([]);
  const [memberLookupSearched, setMemberLookupSearched] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberPublicSummary | null>(null);
  const [memberCreditBusy, setMemberCreditBusy] = useState(false);
  const [memberCreditMessage, setMemberCreditMessage] = useState<string | null>(null);
  const [memberCreditError, setMemberCreditError] = useState<string | null>(null);
  const memberLookupSeqRef = useRef(0);
  const memberSelectSeqRef = useRef(0);

  // Kandidat V2-WP-034: operasional alokasi, piutang, pelunasan, dan bukti pendanaan.
  // Status SEBAGIAN — fail-closed di belakang candidateMemberEnabled dan gate backend BIZ-12..16.
  const [memberPeriodKey, setMemberPeriodKey] = useState("");
  const [memberFinanceBusy, setMemberFinanceBusy] = useState(false);
  const [memberActionBusy, setMemberActionBusy] = useState(false);
  const [memberFinanceError, setMemberFinanceError] = useState<string | null>(null);
  const [memberFinanceMessage, setMemberFinanceMessage] = useState<string | null>(null);
  const [allocationBalance, setAllocationBalance] = useState<AllocationBalanceDto | null>(null);
  const [memberStatement, setMemberStatement] = useState<BillingStatementDto | null>(null);
  const [memberHistory, setMemberHistory] = useState<MemberTransactionHistoryDto | null>(null);
  const [memberFundingProof, setMemberFundingProof] = useState<MemberFundingProofDto | null>(null);
  const [allocationCheckoutAmount, setAllocationCheckoutAmount] = useState("");
  const [allocationCashReceived, setAllocationCashReceived] = useState("");
  const [creditCheckoutAmount, setCreditCheckoutAmount] = useState("");
  const [creditCashReceived, setCreditCashReceived] = useState("");
  const [repaymentAmount, setRepaymentAmount] = useState("");
  const memberFinanceSeqRef = useRef(0);
  const selectedMemberIdRef = useRef<number | null>(null);
  const memberPeriodKeyRef = useRef(memberPeriodKey);
  memberPeriodKeyRef.current = memberPeriodKey;

  function isExplicitPeriodKey(value: string): boolean {
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(value.trim());
  }

  function resetMemberFinanceState(): void {
    memberFinanceSeqRef.current += 1;
    selectedMemberIdRef.current = null;
    setAllocationBalance(null);
    setMemberStatement(null);
    setMemberHistory(null);
    setMemberFundingProof(null);
    setMemberFinanceError(null);
    setMemberFinanceMessage(null);
    setMemberFinanceBusy(false);
    setMemberActionBusy(false);
    setAllocationCheckoutAmount("");
    setAllocationCashReceived("");
    setCreditCheckoutAmount("");
    setCreditCashReceived("");
    setRepaymentAmount("");
  }

  async function loadMemberFinance(
    member: MemberPublicSummary,
    periodKey: string,
    options: { silent?: boolean } = {},
  ): Promise<void> {
    const trimmedPeriod = periodKey.trim();
    if (!isExplicitPeriodKey(trimmedPeriod)) {
      if (!options.silent) {
        setMemberFinanceError("Periode wajib diisi eksplisit dengan format YYYY-MM.");
      }
      return;
    }
    const epoch = sessionEpochRef.current;
    const seq = ++memberFinanceSeqRef.current;
    setMemberFinanceBusy(true);
    if (!options.silent) setMemberFinanceError(null);
    try {
      const [balance, statement, history] = await Promise.all([
        dataSource.getAllocationBalance
          ? dataSource.getAllocationBalance(member.id, trimmedPeriod)
          : Promise.resolve(null),
        dataSource.getBillingStatement
          ? dataSource.getBillingStatement(member.id, trimmedPeriod)
          : Promise.resolve(null),
        dataSource.getMemberTransactionHistory
          ? dataSource.getMemberTransactionHistory(member.id)
          : Promise.resolve(null),
      ]);
      if (
        !candidateMountedRef.current ||
        epoch !== sessionEpochRef.current ||
        seq !== memberFinanceSeqRef.current ||
        selectedMemberIdRef.current !== member.id
      ) {
        return;
      }
      setAllocationBalance(balance);
      setMemberStatement(statement);
      setMemberHistory(history);
    } catch (error) {
      if (
        !candidateMountedRef.current ||
        epoch !== sessionEpochRef.current ||
        seq !== memberFinanceSeqRef.current ||
        selectedMemberIdRef.current !== member.id
      ) {
        return;
      }
      if (error instanceof ApiError && error.status === 401) {
        onSessionExpired();
        return;
      }
      setMemberFinanceError(
        error instanceof Error ? error.message : "Gagal memuat saldo/tagihan member.",
      );
    } finally {
      if (candidateMountedRef.current && epoch === sessionEpochRef.current && seq === memberFinanceSeqRef.current) {
        setMemberFinanceBusy(false);
      }
    }
  }

  async function handleLoadMemberFinance(): Promise<void> {
    if (!selectedMember) return;
    await loadMemberFinance(selectedMember, memberPeriodKey);
  }

  function memberCartItems(): Array<{ productId: number; quantity: number }> {
    return lines.map((line) => ({ productId: line.productId, quantity: line.quantity }));
  }

  const draftIdRef = useRef(draftId);
  draftIdRef.current = draftId;
  const pendingMemberOpKeysRef = useRef<Map<string, string>>(new Map());
  type PendingMemberCheckout =
    | {
        kind: "ALLOCATION";
        fingerprint: string;
        submittedDraftId: string;
        submittedProductIds: number[];
        submittedMember: MemberPublicSummary;
        payload: import("../api/types").CommitAllocationCheckoutInput;
      }
    | {
        kind: "CREDIT";
        fingerprint: string;
        submittedDraftId: string;
        submittedProductIds: number[];
        submittedMember: MemberPublicSummary;
        payload: import("../api/types").CommitCreditCheckoutInput;
      };
  const pendingMemberCheckoutRef = useRef<PendingMemberCheckout | null>(null);
  const [pendingMemberCheckout, setPendingMemberCheckout] = useState<PendingMemberCheckout | null>(null);

  function getStableMemberOpKey(fingerprint: string): string {
    const existing = pendingMemberOpKeysRef.current.get(fingerprint);
    if (existing) {
      return existing;
    }
    const key = createAttemptKey();
    pendingMemberOpKeysRef.current.set(fingerprint, key);
    return key;
  }

  function handleMemberCheckoutSuccess(
    message: string,
    submittedDraftId: string,
    submittedProductIds: number[],
  ): void {
    if (submittedProductIds.length > 0) {
      onDraftConsumed(submittedDraftId, submittedProductIds);
      if (submittedDraftId === draftIdRef.current) {
        onLinesChange([]);
      }
    }
    setMemberFinanceMessage(message);
    setAllocationCheckoutAmount("");
    setAllocationCashReceived("");
    setCreditCheckoutAmount("");
    setCreditCashReceived("");
  }

  async function retryPendingMemberCheckout(): Promise<void> {
    const pending = pendingMemberCheckoutRef.current;
    if (!pending || memberActionBusy) return;
    setMemberFinanceError(null);
    const epoch = sessionEpochRef.current;
    barcodeSeqRef.current += 1;
    checkoutLockRef.current = true;
    setMemberActionBusy(true);
    try {
      if (pending.kind === "ALLOCATION") {
        if (!dataSource.commitAllocationCheckout) {
          setMemberFinanceError("Fitur checkout alokasi kandidat tidak tersedia.");
          return;
        }
        const result = await dataSource.commitAllocationCheckout(pending.payload);
        if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
        pendingMemberCheckoutRef.current = null;
        setPendingMemberCheckout(null);
        checkoutLockRef.current = false;
        pendingMemberOpKeysRef.current.delete(pending.fingerprint);
        handleMemberCheckoutSuccess(
          `Transaksi alokasi ${result.saleNo} tersimpan. Alokasi bukan piutang; sisa tunai Rp${result.cashRemainderRp}.`,
          pending.submittedDraftId,
          pending.submittedProductIds,
        );
        if (
          selectedMemberIdRef.current !== pending.submittedMember.id ||
          memberPeriodKeyRef.current.trim() !== pending.payload.periodKey
        ) {
          return;
        }
        memberFinanceSeqRef.current += 1;
        setMemberFundingProof({
          kind: "ALLOCATION",
          memberId: pending.submittedMember.id,
          memberCode: pending.submittedMember.memberCode,
          memberFullName: pending.submittedMember.fullName,
          periodKey: result.periodKey,
          referenceKey: result.attemptKey,
          saleId: result.saleId,
          allocationDebitedRp: result.allocationDebitedRp,
          allocationBalanceAfterRp: result.allocationBalanceAfterRp,
          cashRemainderRp: result.cashRemainderRp,
          cashReceivedRp: result.cashReceivedRp,
          changeRp: result.changeRp,
        });
        setAllocationBalance((previous) =>
          previous && !result.duplicate
            ? {
                ...previous,
                debitTotalRp: previous.debitTotalRp + result.allocationDebitedRp,
                balanceRp: result.allocationBalanceAfterRp,
              }
            : previous,
        );
        await loadMemberFinance(pending.submittedMember, pending.payload.periodKey, { silent: true });
      } else {
        if (!dataSource.commitCreditCheckout) {
          setMemberFinanceError("Fitur checkout kredit kandidat tidak tersedia.");
          return;
        }
        const result = await dataSource.commitCreditCheckout(pending.payload);
        if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
        pendingMemberCheckoutRef.current = null;
        setPendingMemberCheckout(null);
        checkoutLockRef.current = false;
        pendingMemberOpKeysRef.current.delete(pending.fingerprint);
        handleMemberCheckoutSuccess(
          `Transaksi kredit ${result.saleNo} tersimpan. Porsi kredit Rp${result.creditChargedRp} menjadi piutang (bukan kas masuk).`,
          pending.submittedDraftId,
          pending.submittedProductIds,
        );
        if (
          selectedMemberIdRef.current !== pending.submittedMember.id ||
          memberPeriodKeyRef.current.trim() !== pending.payload.periodKey
        ) {
          return;
        }
        memberFinanceSeqRef.current += 1;
        setMemberFundingProof({
          kind: "CREDIT",
          memberId: pending.submittedMember.id,
          memberCode: pending.submittedMember.memberCode,
          memberFullName: pending.submittedMember.fullName,
          periodKey: result.periodKey,
          referenceKey: result.attemptKey,
          saleId: result.saleId,
          creditChargedRp: result.creditChargedRp,
          receivableBalanceAfterRp: result.receivableBalanceAfterRp,
          cashRemainderRp: result.cashRemainderRp,
          cashReceivedRp: result.cashReceivedRp,
          changeRp: result.changeRp,
        });
        await loadMemberFinance(pending.submittedMember, pending.payload.periodKey, { silent: true });
      }
    } catch (error) {
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      const isDefinitiveClientRejection =
        error instanceof ApiError &&
        error.code !== "INVALID_RESPONSE" &&
        error.status >= 400 &&
        error.status < 500;
      if (isDefinitiveClientRejection) {
        pendingMemberCheckoutRef.current = null;
        setPendingMemberCheckout(null);
        checkoutLockRef.current = false;
        setMemberFinanceError(error.message);
      } else {
        checkoutLockRef.current = true;
        setMemberFinanceError(
          error instanceof Error
            ? `${error.message} Hasil pemulihan belum pasti; kunci transaksi tetap ditahan.`
            : "Hasil pemulihan belum pasti; kunci transaksi tetap ditahan.",
        );
      }
    } finally {
      if (candidateMountedRef.current && epoch === sessionEpochRef.current) {
        setMemberActionBusy(false);
      }
    }
  }

  async function handleAllocationCheckout(): Promise<void> {
    setMemberFinanceError(null);
    if (!selectedMember || !dataSource.commitAllocationCheckout) {
      setMemberFinanceError("Fitur checkout alokasi kandidat tidak tersedia.");
      return;
    }
    if (pendingMemberCheckoutRef.current !== null) {
      setMemberFinanceError(
        "Ada checkout member tertunda yang belum pasti hasilnya. Gunakan panel Pemulihan Checkout Member Tertunda terlebih dahulu.",
      );
      return;
    }
    if (isCheckoutActive || checkoutLockRef.current || memberActionBusy) {
      setMemberFinanceError("Checkout lain sedang diproses. Tunggu hingga selesai.");
      return;
    }
    const periodKey = memberPeriodKey.trim();
    if (!isExplicitPeriodKey(periodKey)) {
      setMemberFinanceError("Periode wajib diisi eksplisit dengan format YYYY-MM.");
      return;
    }
    if (!shift) {
      setMemberFinanceError("Shift aktif diperlukan untuk checkout alokasi.");
      return;
    }
    if (lines.length === 0) {
      setMemberFinanceError("Keranjang kosong. Tambahkan barang terlebih dahulu.");
      return;
    }
    const totalRp = cartTotalRp(lines);
    if (totalRp === null) {
      setMemberFinanceError("Total keranjang tidak valid.");
      return;
    }
    const allocationAmountRp = parseRupiahInput(allocationCheckoutAmount);
    if (allocationAmountRp === null || allocationAmountRp <= 0) {
      setMemberFinanceError("Nominal alokasi harus bilangan bulat positif.");
      return;
    }
    if (allocationAmountRp > totalRp) {
      setMemberFinanceError("Nominal alokasi tidak boleh melebihi total belanja.");
      return;
    }
    if (allocationBalance && allocationAmountRp > allocationBalance.balanceRp) {
      setMemberFinanceError("Nominal alokasi melebihi saldo alokasi periode ini.");
      return;
    }
    const remainderRp = totalRp - allocationAmountRp;
    const rawCashText = allocationCashReceived.trim();
    const cashReceivedRp = rawCashText === "" ? 0 : parseRupiahInput(rawCashText);
    if (cashReceivedRp === null) {
      setMemberFinanceError("Uang tunai yang diterima harus bilangan bulat non-negatif.");
      return;
    }
    if (remainderRp === 0 && cashReceivedRp > 0) {
      setMemberFinanceError("Tunai tidak diperlukan saat seluruh total tertutup alokasi.");
      return;
    }
    if (remainderRp > 0 && cashReceivedRp < remainderRp) {
      setMemberFinanceError("Uang tunai yang diterima wajib mencukupi sisa pembayaran tunai.");
      return;
    }
    const submittedDraftId = draftIdRef.current;
    const submittedItems = memberCartItems();
    const submittedProductIds = submittedItems.map((i) => i.productId);
    const submittedMember = selectedMember;
    const allocFingerprint = `alloc:${shift.id}:${submittedMember.id}:${periodKey}:${allocationAmountRp}:${cashReceivedRp}:${totalRp}:${JSON.stringify(submittedItems)}`;
    const attemptKey = getStableMemberOpKey(allocFingerprint);
    const payload: import("../api/types").CommitAllocationCheckoutInput = {
      attemptKey,
      shiftId: shift.id,
      memberId: submittedMember.id,
      periodKey,
      items: submittedItems,
      allocationAmountRp,
      cashReceivedRp,
      approvedTotalRp: totalRp,
    };
    const epoch = sessionEpochRef.current;
    barcodeSeqRef.current += 1;
    checkoutLockRef.current = true;
    setMemberActionBusy(true);
    try {
      const result = await dataSource.commitAllocationCheckout(payload);
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      pendingMemberCheckoutRef.current = null;
      setPendingMemberCheckout(null);
      checkoutLockRef.current = false;
      pendingMemberOpKeysRef.current.delete(allocFingerprint);
      handleMemberCheckoutSuccess(
        `Transaksi alokasi ${result.saleNo} tersimpan. Alokasi bukan piutang; sisa tunai Rp${result.cashRemainderRp}.`,
        submittedDraftId,
        submittedProductIds,
      );
      if (
        selectedMemberIdRef.current !== submittedMember.id ||
        memberPeriodKeyRef.current.trim() !== payload.periodKey
      ) {
        return;
      }
      memberFinanceSeqRef.current += 1;
      setMemberFundingProof({
        kind: "ALLOCATION",
        memberId: submittedMember.id,
        memberCode: submittedMember.memberCode,
        memberFullName: submittedMember.fullName,
        periodKey: result.periodKey,
        referenceKey: result.attemptKey,
        saleId: result.saleId,
        allocationDebitedRp: result.allocationDebitedRp,
        allocationBalanceAfterRp: result.allocationBalanceAfterRp,
        cashRemainderRp: result.cashRemainderRp,
        cashReceivedRp: result.cashReceivedRp,
        changeRp: result.changeRp,
      });
      setAllocationBalance((previous) =>
        previous && !result.duplicate
          ? {
              ...previous,
              debitTotalRp: previous.debitTotalRp + result.allocationDebitedRp,
              balanceRp: result.allocationBalanceAfterRp,
            }
          : previous,
      );
      await loadMemberFinance(submittedMember, payload.periodKey, { silent: true });
    } catch (error) {
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      const isDefinitiveClientRejection =
        error instanceof ApiError &&
        error.code !== "INVALID_RESPONSE" &&
        error.status >= 400 &&
        error.status < 500;
      if (isDefinitiveClientRejection) {
        pendingMemberCheckoutRef.current = null;
        setPendingMemberCheckout(null);
        checkoutLockRef.current = false;
        setMemberFinanceError(error.message);
      } else {
        const nextPending: PendingMemberCheckout = {
          kind: "ALLOCATION",
          fingerprint: allocFingerprint,
          submittedDraftId,
          submittedProductIds,
          submittedMember,
          payload,
        };
        pendingMemberCheckoutRef.current = nextPending;
        setPendingMemberCheckout(nextPending);
        checkoutLockRef.current = true;
        setMemberFinanceError(
          error instanceof Error
            ? `${error.message} Hasil checkout alokasi belum pasti; kunci transaksi ditahan dan gunakan panel pemulihan.`
            : "Hasil checkout alokasi belum pasti; kunci transaksi ditahan dan gunakan panel pemulihan.",
        );
      }
    } finally {
      if (candidateMountedRef.current && epoch === sessionEpochRef.current) {
        setMemberActionBusy(false);
      }
    }
  }

  async function handleCreditCheckout(): Promise<void> {
    setMemberFinanceError(null);
    if (!selectedMember || !dataSource.commitCreditCheckout) {
      setMemberFinanceError("Fitur checkout kredit kandidat tidak tersedia.");
      return;
    }
    if (pendingMemberCheckoutRef.current !== null) {
      setMemberFinanceError(
        "Ada checkout member tertunda yang belum pasti hasilnya. Gunakan panel Pemulihan Checkout Member Tertunda terlebih dahulu.",
      );
      return;
    }
    if (!selectedMember.creditEligible) {
      setMemberFinanceError(
        `Member ${selectedMember.memberCode} belum memenuhi syarat kredit; hanya pelunasan/alokasi yang diizinkan.`,
      );
      return;
    }
    if (isCheckoutActive || checkoutLockRef.current || memberActionBusy) {
      setMemberFinanceError("Checkout lain sedang diproses. Tunggu hingga selesai.");
      return;
    }
    const periodKey = memberPeriodKey.trim();
    if (!isExplicitPeriodKey(periodKey)) {
      setMemberFinanceError("Periode wajib diisi eksplisit dengan format YYYY-MM.");
      return;
    }
    if (!shift) {
      setMemberFinanceError("Shift aktif diperlukan untuk checkout kredit.");
      return;
    }
    if (lines.length === 0) {
      setMemberFinanceError("Keranjang kosong. Tambahkan barang terlebih dahulu.");
      return;
    }
    const totalRp = cartTotalRp(lines);
    if (totalRp === null) {
      setMemberFinanceError("Total keranjang tidak valid.");
      return;
    }
    const creditAmountRp = parseRupiahInput(creditCheckoutAmount);
    if (creditAmountRp === null || creditAmountRp <= 0) {
      setMemberFinanceError("Nominal kredit harus bilangan bulat positif.");
      return;
    }
    if (creditAmountRp > totalRp) {
      setMemberFinanceError("Nominal kredit tidak boleh melebihi total belanja.");
      return;
    }
    const remainderRp = totalRp - creditAmountRp;
    const rawCashText = creditCashReceived.trim();
    const cashReceivedRp = rawCashText === "" ? 0 : parseRupiahInput(rawCashText);
    if (cashReceivedRp === null) {
      setMemberFinanceError("Uang tunai yang diterima harus bilangan bulat non-negatif.");
      return;
    }
    if (remainderRp === 0 && cashReceivedRp > 0) {
      setMemberFinanceError("Tunai tidak diperlukan saat seluruh total tertutup kredit.");
      return;
    }
    if (remainderRp > 0 && cashReceivedRp < remainderRp) {
      setMemberFinanceError("Uang tunai yang diterima wajib mencukupi sisa pembayaran tunai.");
      return;
    }
    const submittedDraftId = draftIdRef.current;
    const submittedItems = memberCartItems();
    const submittedProductIds = submittedItems.map((i) => i.productId);
    const submittedMember = selectedMember;
    const creditFingerprint = `credit:${shift.id}:${submittedMember.id}:${periodKey}:${creditAmountRp}:${cashReceivedRp}:${totalRp}:${JSON.stringify(submittedItems)}`;
    const attemptKey = getStableMemberOpKey(creditFingerprint);
    const payload: import("../api/types").CommitCreditCheckoutInput = {
      attemptKey,
      shiftId: shift.id,
      memberId: submittedMember.id,
      periodKey,
      items: submittedItems,
      creditAmountRp,
      cashReceivedRp,
      approvedTotalRp: totalRp,
    };
    const epoch = sessionEpochRef.current;
    barcodeSeqRef.current += 1;
    checkoutLockRef.current = true;
    setMemberActionBusy(true);
    try {
      const result = await dataSource.commitCreditCheckout(payload);
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      pendingMemberCheckoutRef.current = null;
      setPendingMemberCheckout(null);
      checkoutLockRef.current = false;
      pendingMemberOpKeysRef.current.delete(creditFingerprint);
      handleMemberCheckoutSuccess(
        `Transaksi kredit ${result.saleNo} tersimpan. Porsi kredit Rp${result.creditChargedRp} menjadi piutang (bukan kas masuk).`,
        submittedDraftId,
        submittedProductIds,
      );
      if (
        selectedMemberIdRef.current !== submittedMember.id ||
        memberPeriodKeyRef.current.trim() !== payload.periodKey
      ) {
        return;
      }
      memberFinanceSeqRef.current += 1;
      setMemberFundingProof({
        kind: "CREDIT",
        memberId: submittedMember.id,
        memberCode: submittedMember.memberCode,
        memberFullName: submittedMember.fullName,
        periodKey: result.periodKey,
        referenceKey: result.attemptKey,
        saleId: result.saleId,
        creditChargedRp: result.creditChargedRp,
        receivableBalanceAfterRp: result.receivableBalanceAfterRp,
        cashRemainderRp: result.cashRemainderRp,
        cashReceivedRp: result.cashReceivedRp,
        changeRp: result.changeRp,
      });
      await loadMemberFinance(submittedMember, payload.periodKey, { silent: true });
    } catch (error) {
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      const isDefinitiveClientRejection =
        error instanceof ApiError &&
        error.code !== "INVALID_RESPONSE" &&
        error.status >= 400 &&
        error.status < 500;
      if (isDefinitiveClientRejection) {
        pendingMemberCheckoutRef.current = null;
        setPendingMemberCheckout(null);
        checkoutLockRef.current = false;
        setMemberFinanceError(error.message);
      } else {
        const nextPending: PendingMemberCheckout = {
          kind: "CREDIT",
          fingerprint: creditFingerprint,
          submittedDraftId,
          submittedProductIds,
          submittedMember,
          payload,
        };
        pendingMemberCheckoutRef.current = nextPending;
        setPendingMemberCheckout(nextPending);
        checkoutLockRef.current = true;
        setMemberFinanceError(
          error instanceof Error
            ? `${error.message} Hasil checkout kredit belum pasti; kunci transaksi ditahan dan gunakan panel pemulihan.`
            : "Hasil checkout kredit belum pasti; kunci transaksi ditahan dan gunakan panel pemulihan.",
        );
      }
    } finally {
      if (candidateMountedRef.current && epoch === sessionEpochRef.current) {
        setMemberActionBusy(false);
      }
    }
  }

  async function handleCashReceivableRepayment(): Promise<void> {
    setMemberFinanceError(null);
    if (!selectedMember || !dataSource.repayReceivable) {
      setMemberFinanceError("Fitur pelunasan piutang kandidat tidak tersedia.");
      return;
    }
    const periodKey = memberPeriodKey.trim();
    if (!isExplicitPeriodKey(periodKey)) {
      setMemberFinanceError("Periode wajib diisi eksplisit dengan format YYYY-MM.");
      return;
    }
    if (!shift) {
      setMemberFinanceError("Shift aktif diperlukan untuk pelunasan tunai.");
      return;
    }
    if (!memberStatement || memberStatement.periodKey !== periodKey) {
      setMemberFinanceError("Muat saldo & tagihan periode target terlebih dahulu sebelum mencatat pelunasan.");
      return;
    }
    const amountRp = parseRupiahInput(repaymentAmount);
    if (amountRp === null || amountRp <= 0) {
      setMemberFinanceError("Nominal pelunasan harus bilangan bulat positif.");
      return;
    }
    if (amountRp > memberStatement.outstandingRp) {
      setMemberFinanceError(
        "Nominal pelunasan melebihi sisa piutang periode target. Periksa kembali nominal.",
      );
      return;
    }
    const submittedMember = selectedMember;
    const epoch = sessionEpochRef.current;
    const repayFingerprint = `repay:${shift.id}:${submittedMember.id}:${periodKey}:${amountRp}`;
    const repaymentKey = getStableMemberOpKey(repayFingerprint);
    setMemberActionBusy(true);
    try {
      const result = await dataSource.repayReceivable({
        repaymentKey,
        memberId: submittedMember.id,
        periodKey,
        amountRp,
        paymentChannel: "CASH",
        shiftId: shift.id,
      });
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      pendingMemberOpKeysRef.current.delete(repayFingerprint);
      if (selectedMemberIdRef.current !== submittedMember.id) return;
      memberFinanceSeqRef.current += 1;
      setMemberFundingProof({
        kind: "REPAYMENT_CASH",
        memberId: submittedMember.id,
        memberCode: submittedMember.memberCode,
        memberFullName: submittedMember.fullName,
        periodKey: result.periodKey,
        referenceKey: result.entryKey,
        amountRp,
        cashReceivedRp: amountRp,
        receivableBalanceAfterRp: result.receivableBalanceAfterRp,
      });
      setMemberStatement((previous) =>
        previous
          ? {
              ...previous,
              repaymentTotalRp: previous.repaymentTotalRp + (result.duplicate ? 0 : amountRp),
              cashRepaidRp: previous.cashRepaidRp + (result.duplicate ? 0 : amountRp),
              outstandingRp: result.receivableBalanceAfterRp,
            }
          : previous,
      );
      setRepaymentAmount("");
      setMemberFinanceMessage(
        `Pelunasan tunai Rp${amountRp} tersimpan. Kas masuk laci shift; sisa piutang periode Rp${result.receivableBalanceAfterRp}.`,
      );
      await loadMemberFinance(submittedMember, periodKey, { silent: true });
    } catch (error) {
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setMemberFinanceError(
        error instanceof Error ? error.message : "Pelunasan tunai gagal diproses.",
      );
    } finally {
      if (candidateMountedRef.current && epoch === sessionEpochRef.current) {
        setMemberActionBusy(false);
      }
    }
  }

  async function handleLookupMembers(event: FormEvent) {
    event.preventDefault();
    if (!dataSource.lookupMembers) return;
    const trimmed = memberLookupInput.trim();
    if (!trimmed) {
      setMemberLookupError("Masukkan kode atau nama member.");
      return;
    }
    const seq = ++memberLookupSeqRef.current;
    setMemberLookupBusy(true);
    setMemberLookupError(null);
    setMemberLookupSearched(true);
    try {
      const list = await dataSource.lookupMembers({
        code: memberLookupMode === "code" ? trimmed : undefined,
        q: memberLookupMode === "q" ? trimmed : undefined,
        includeInactive: true,
      });
      if (!candidateMountedRef.current || seq !== memberLookupSeqRef.current) return;
      setMemberLookupResults(list);
    } catch (error) {
      if (!candidateMountedRef.current || seq !== memberLookupSeqRef.current) return;
      if (error instanceof ApiError && error.status === 401) {
        onSessionExpired();
        return;
      }
      setMemberLookupError(
        error instanceof Error ? error.message : "Gagal mencari member kandidat.",
      );
    } finally {
      if (candidateMountedRef.current && seq === memberLookupSeqRef.current) {
        setMemberLookupBusy(false);
      }
    }
  }

  async function handleSelectMemberCandidate(member: MemberPublicSummary) {
    const seq = ++memberSelectSeqRef.current;
    // Ganti member: saldo, tagihan, dan bukti member sebelumnya tidak boleh tersisa.
    resetMemberFinanceState();
    setSelectedMember(null);
    setMemberCreditError(null);
    setMemberCreditMessage(null);
    // NEG-01: tolak member nonaktif; member aktif tetap dapat dipilih sampai panel pelunasan walau creditEligible=false
    if (!member.active) {
      setMemberCreditBusy(false);
      setMemberCreditError(
        `Member ${member.memberCode} (${member.fullName}) berstatus NONAKTIF dan tidak boleh dipilih.`,
      );
      return;
    }
    if (member.creditEligible && dataSource.checkMemberCreditEligibility) {
      setMemberCreditBusy(true);
      try {
        const verified = await dataSource.checkMemberCreditEligibility(member.id);
        if (!candidateMountedRef.current || seq !== memberSelectSeqRef.current) return;
        selectedMemberIdRef.current = verified.id;
        setSelectedMember(verified);
        setMemberCreditMessage(
          `Member terpilih (kandidat): ${verified.memberCode} — ${verified.fullName} [${verified.memberGroup}].`,
        );
      } catch (error) {
        if (!candidateMountedRef.current || seq !== memberSelectSeqRef.current) return;
        if (error instanceof ApiError && error.status === 401) {
          onSessionExpired();
          return;
        }
        selectedMemberIdRef.current = null;
        setSelectedMember(null);
        setMemberCreditError(
          error instanceof Error ? error.message : "Member tidak memenuhi syarat kredit.",
        );
      } finally {
        if (candidateMountedRef.current && seq === memberSelectSeqRef.current) {
          setMemberCreditBusy(false);
        }
      }
      return;
    }
    selectedMemberIdRef.current = member.id;
    setSelectedMember(member);
    setMemberCreditMessage(
      `Member terpilih (kandidat): ${member.memberCode} — ${member.fullName} [${member.memberGroup}].`,
    );
  }

  type StoredSplitAttempt = {
    storageKey: string;
    attemptKey: string;
    draftId?: string | null;
    payload: {
      shiftId: number;
      items: Array<{ productId: number; quantity: number }>;
      cashAmountRp: number;
      cashReceivedRp: number;
      qrisAmountRp: number;
      qrisExternalStatus: ExternalPaymentStatus;
      qrisEvidenceRef: string | null;
    };
    snapshot: Array<{ productId: number; quantity: number }>;
    uncertain: boolean;
  };

  function isValidSplitItems(value: unknown): value is Array<{ productId: number; quantity: number }> {
    if (!Array.isArray(value) || value.length === 0) return false;
    return value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        Number.isSafeInteger((item as { productId?: unknown }).productId) &&
        ((item as { productId: number }).productId > 0) &&
        Number.isSafeInteger((item as { quantity?: unknown }).quantity) &&
        ((item as { quantity: number }).quantity > 0),
    );
  }

  function readStoredSplitAttempt(): { attempt: StoredSplitAttempt | null; corrupt: boolean } {
    try {
      const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
        .filter((k): k is string => k !== null && (k === splitStoragePrefix || k.startsWith(`${splitStoragePrefix}.`)))
        .sort();
      if (keys.length === 0) return { attempt: null, corrupt: false };
      // Temuan ronde 3 #2: validasi SEMUA catatan matching; bila satu saja rusak, pertahankan dan aktifkan splitCorrupt.
      let lastValid: StoredSplitAttempt | null = null;
      for (const storageKey of keys) {
        const raw = localStorage.getItem(storageKey);
        // Temuan ronde 4 #1: lewati entri yang menghilang di antara enumerasi & getItem (null),
        // tetapi tetap tolak string kosong ("") atau JSON rusak.
        if (raw === null) continue;
        if (raw.length === 0) return { attempt: null, corrupt: true };
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== "object" || parsed === null) return { attempt: null, corrupt: true };
        const rec = parsed as Record<string, unknown>;
        const payload = rec.payload;
        if (
          typeof rec.attemptKey !== "string" ||
          rec.attemptKey.trim().length === 0 ||
          typeof payload !== "object" ||
          payload === null ||
          !isValidSplitItems(rec.snapshot)
        ) {
          return { attempt: null, corrupt: true };
        }
        const p = payload as Record<string, unknown>;
        const validStatus =
          p.qrisExternalStatus === "UNKNOWN" ||
          p.qrisExternalStatus === "FAILED" ||
          p.qrisExternalStatus === "SUCCEEDED";
        const validEvidenceRef =
          p.qrisEvidenceRef === null ||
          p.qrisEvidenceRef === undefined ||
          typeof p.qrisEvidenceRef === "string";
        if (
          !Number.isSafeInteger(p.shiftId) ||
          (p.shiftId as number) <= 0 ||
          !isValidSplitItems(p.items) ||
          !Number.isSafeInteger(p.cashAmountRp) ||
          (p.cashAmountRp as number) <= 0 ||
          !Number.isSafeInteger(p.qrisAmountRp) ||
          (p.qrisAmountRp as number) <= 0 ||
          !Number.isSafeInteger(p.cashReceivedRp) ||
          (p.cashReceivedRp as number) < (p.cashAmountRp as number) ||
          !validStatus ||
          !validEvidenceRef
        ) {
          return { attempt: null, corrupt: true };
        }
        // Temuan ronde 2 #2: tiap attempt yang dipulihkan diperlakukan tidak pasti (uncertain: true).
        lastValid = {
          storageKey,
          attemptKey: rec.attemptKey,
          draftId: typeof rec.draftId === "string" ? rec.draftId : null,
          payload: {
            shiftId: p.shiftId as number,
            items: p.items,
            cashAmountRp: p.cashAmountRp as number,
            cashReceivedRp: p.cashReceivedRp as number,
            qrisAmountRp: p.qrisAmountRp as number,
            qrisExternalStatus: p.qrisExternalStatus as ExternalPaymentStatus,
            qrisEvidenceRef: typeof p.qrisEvidenceRef === "string" ? p.qrisEvidenceRef : null,
          },
          snapshot: rec.snapshot,
          uncertain: true,
        };
      }
      return { corrupt: false, attempt: lastValid };
    } catch {
      return { attempt: null, corrupt: true };
    }
  }

  const initialSplitState = useRef<{ attempt: StoredSplitAttempt | null; corrupt: boolean } | undefined>(undefined);
  if (initialSplitState.current === undefined) {
    initialSplitState.current = readStoredSplitAttempt();
  }
  const initialSplitAttempt = initialSplitState.current.attempt;

  const [splitCashAmt, setSplitCashAmt] = useState(
    () => (initialSplitAttempt ? String(initialSplitAttempt.payload.cashAmountRp) : ""),
  );
  const [splitCashReceived, setSplitCashReceived] = useState(
    () => (initialSplitAttempt ? String(initialSplitAttempt.payload.cashReceivedRp) : ""),
  );
  const [splitQrisAmt, setSplitQrisAmt] = useState(
    () => (initialSplitAttempt ? String(initialSplitAttempt.payload.qrisAmountRp) : ""),
  );
  const [splitQrisRef, setSplitQrisRef] = useState(
    () => initialSplitAttempt?.payload.qrisEvidenceRef ?? "",
  );
  const [splitQrisStatus, setSplitQrisStatus] = useState<ExternalPaymentStatus>(
    () => initialSplitAttempt?.payload.qrisExternalStatus ?? "UNKNOWN",
  );
  const [splitMessage, setSplitMessage] = useState(() =>
    initialSplitState.current?.corrupt
      ? "Catatan pemulihan split rusak dan dipertahankan untuk rekonsiliasi. Jangan membuat transaksi split baru sebelum diperiksa."
      : initialSplitAttempt
        ? `Memulihkan upaya split belum selesai (${initialSplitAttempt.attemptKey}). Jangan tagih ulang QRIS; ulangi dengan payload & kunci yang sama.`
        : "",
  );
  const [splitCorrupt, setSplitCorrupt] = useState(() => Boolean(initialSplitState.current?.corrupt));
  const [splitBusy, setSplitBusy] = useState(false);
  const pendingSplitAttemptRef = useRef<StoredSplitAttempt | null>(initialSplitAttempt);
  const reconciledSplitKeysRef = useRef<Set<string>>(new Set());
  const [pendingSplitUncertain, setPendingSplitUncertain] = useState(
    () => Boolean(initialSplitAttempt),
  );

  // Temuan ronde 3 #1: sesudah hasil terminal (sukses/4xx definitif), muat ulang catatan pemulihan tersimpan.
  function reloadNextSplitAttempt(baseMessage: string): void {
    const next = readStoredSplitAttempt();
    if (next.corrupt) {
      pendingSplitAttemptRef.current = null;
      setPendingSplitUncertain(false);
      setSplitCorrupt(true);
      setSplitMessage(
        `${baseMessage} Namun ditemukan catatan pemulihan split rusak; periksa sebelum membuat transaksi split baru.`,
      );
      return;
    }
    if (next.attempt) {
      pendingSplitAttemptRef.current = next.attempt;
      setPendingSplitUncertain(true);
      setSplitCorrupt(false);
      setSplitCashAmt(String(next.attempt.payload.cashAmountRp));
      setSplitCashReceived(String(next.attempt.payload.cashReceivedRp));
      setSplitQrisAmt(String(next.attempt.payload.qrisAmountRp));
      setSplitQrisRef(next.attempt.payload.qrisEvidenceRef ?? "");
      setSplitQrisStatus(next.attempt.payload.qrisExternalStatus);
      setSplitMessage(
        `${baseMessage} Memuat upaya split belum selesai berikutnya (${next.attempt.attemptKey}).`,
      );
      return;
    }
    pendingSplitAttemptRef.current = null;
    setPendingSplitUncertain(false);
    setSplitCorrupt(false);
    setSplitCashAmt("");
    setSplitCashReceived("");
    setSplitQrisAmt("");
    setSplitQrisRef("");
    setSplitQrisStatus("UNKNOWN");
    setSplitMessage(baseMessage);
  }

  const [edcAmt, setEdcAmt] = useState("");
  const [edcRef, setEdcRef] = useState("");
  const [edcStatus, setEdcStatus] = useState<ExternalPaymentStatus>("UNKNOWN");
  const [edcMessage, setEdcMessage] = useState("");
  const [edcBusy, setEdcBusy] = useState(false);

  // Temuan #5: hanya tampil bila bukan DEMO dan backend tidak mematikan kapabilitas kandidat.
  const hasCandidatePaymentControls =
    dataSource.authMode !== "DEMO" &&
    dataSource.candidatePaymentsEnabled !== false &&
    Boolean(dataSource.commitSplitCheckout || dataSource.validateEdcManualPayment);

  async function handleCommitSplitCandidate(): Promise<void> {
    if (!dataSource.commitSplitCheckout || splitBusy || checkoutLockRef.current || splitCorrupt) return;
    if (phase.kind !== "idle") {
      setSplitMessage("Selesaikan atau batalkan pembayaran standar yang sedang berjalan terlebih dahulu.");
      return;
    }
    const existing = pendingSplitAttemptRef.current;
    let attempt: StoredSplitAttempt;

    if (existing) {
      // Temuan ronde 2 #1 & #2: replay attempt belum selesai memakai payload tersimpan & key asli
      // tanpa mewajibkan shift aktif sekarang (validasi shift hanya untuk attempt baru).
      attempt = existing;
    } else {
      if (!shift) {
        setSplitMessage("Buka shift terlebih dahulu untuk transaksi split baru.");
        return;
      }
      const snapshot = lines.map((line) => ({ productId: line.productId, quantity: line.quantity }));
      if (snapshot.length === 0) {
        setSplitMessage("Keranjang kosong; tambahkan barang terlebih dahulu.");
        return;
      }
      // NEG-02: UI dilarang mengizinkan commit bila status verifikasi QRIS masih UNKNOWN / FAILED.
      if (splitQrisStatus !== "SUCCEEDED") {
        setSplitMessage(
          `Status verifikasi QRIS masih ${splitQrisStatus}. Jangan commit atau tagih ulang sebelum hasil eksternal dipastikan.`,
        );
        return;
      }
      const cashNum = /^\d+$/.test(splitCashAmt.trim()) ? Number(splitCashAmt.trim()) : NaN;
      const recvNum = /^\d+$/.test(splitCashReceived.trim()) ? Number(splitCashReceived.trim()) : NaN;
      const qrisNum = /^\d+$/.test(splitQrisAmt.trim()) ? Number(splitQrisAmt.trim()) : NaN;
      if (!Number.isSafeInteger(cashNum) || cashNum <= 0 || !Number.isSafeInteger(qrisNum) || qrisNum <= 0) {
        setSplitMessage("Porsi tunai dan QRIS harus bilangan bulat positif.");
        return;
      }
      if (!Number.isSafeInteger(recvNum) || recvNum < cashNum) {
        setSplitMessage("Uang tunai diterima harus >= porsi tunai split.");
        return;
      }
      const attemptKey = `split_${crypto.randomUUID()}`;
      attempt = {
        storageKey: splitKeyFor(attemptKey),
        attemptKey,
        draftId,
        payload: {
          shiftId: shift.id,
          items: snapshot,
          cashAmountRp: cashNum,
          cashReceivedRp: recvNum,
          qrisAmountRp: qrisNum,
          qrisExternalStatus: splitQrisStatus,
          qrisEvidenceRef: splitQrisRef.trim() || null,
        },
        snapshot,
        uncertain: false,
      };
      try {
        localStorage.setItem(attempt.storageKey, JSON.stringify(attempt));
        pendingSplitAttemptRef.current = attempt;
      } catch {
        setSplitMessage("Identitas upaya split tidak dapat disimpan lokal. Permintaan tidak dikirim.");
        return;
      }
    }

    const epoch = sessionEpochRef.current;
    checkoutLockRef.current = true;
    setSplitBusy(true);
    setSplitMessage("");
    try {
      const result = await dataSource.commitSplitCheckout({
        attemptKey: attempt.attemptKey,
        ...attempt.payload,
      });
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      try {
        localStorage.removeItem(attempt.storageKey);
      } catch {
        // tetap tampilkan hasil commit; kunci sudah selesai di server
      }
      pendingSplitAttemptRef.current = null;
      setPendingSplitUncertain(false);
      // Temuan ronde 4 #3 & ronde 5 #2: hanya rekonsiliasi draf asal (attempt.draftId === draftId)
      // dan paling banyak sekali lintas tab (guard bersama di localStorage + fallback ref memori).
      const reconciledStorageKey = `pos.checkout.split.reconciled.${cashierId}.${attempt.attemptKey}`;
      let alreadyReconciledCrossTab = false;
      try {
        alreadyReconciledCrossTab = localStorage.getItem(reconciledStorageKey) !== null;
      } catch {
        // fallback ke ref memori saja bila localStorage tidak tersedia
      }
      if (
        attempt.draftId === draftId &&
        !reconciledSplitKeysRef.current.has(attempt.attemptKey) &&
        !alreadyReconciledCrossTab
      ) {
        reconciledSplitKeysRef.current.add(attempt.attemptKey);
        try {
          localStorage.setItem(reconciledStorageKey, "1");
        } catch {
          // tetap terlindungi di memori tab ini
        }
        const soldByProduct = new Map<number, number>();
        for (const s of attempt.snapshot) {
          soldByProduct.set(s.productId, (soldByProduct.get(s.productId) ?? 0) + s.quantity);
        }
        onLinesChange((current) =>
          current
            .map((line) => {
              const sold = soldByProduct.get(line.productId) ?? 0;
              if (sold === 0) return line;
              const remaining = line.quantity - sold;
              return remaining > 0 ? { ...line, quantity: remaining } : null;
            })
            .filter((line): line is CartLine => line !== null),
        );
      }
      reloadNextSplitAttempt(
        `Split tersimpan: ${result.saleNo} (Total Rp${result.totalRp}, Kembalian tunai Rp${result.changeRp}).`,
      );
    } catch (error) {
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
      } else if (error instanceof ApiError && error.code !== "INVALID_RESPONSE" && error.status >= 400 && error.status < 500) {
        try {
          localStorage.removeItem(attempt.storageKey);
        } catch {
          // abaikan kegagalan hapus storage pada penolakan definitif
        }
        reloadNextSplitAttempt(error.message);
      } else {
        const marked: StoredSplitAttempt = { ...attempt, uncertain: true };
        pendingSplitAttemptRef.current = marked;
        try {
          localStorage.setItem(attempt.storageKey, JSON.stringify(marked));
        } catch {
          // tetap pertahankan di ref memori
        }
        setPendingSplitUncertain(true);
        setSplitMessage(
          error instanceof ApiError
            ? `${error.message} Hasil belum pasti; jangan tagih ulang QRIS. Ulangi dengan kunci yang sama.`
            : "Hasil belum pasti; jangan tagih ulang QRIS. Ulangi dengan kunci yang sama.",
        );
      }
    } finally {
      checkoutLockRef.current = false;
      if (candidateMountedRef.current && epoch === sessionEpochRef.current) {
        setSplitBusy(false);
      }
    }
  }

  async function handleValidateEdcCandidate(): Promise<void> {
    if (!dataSource.validateEdcManualPayment || edcBusy) return;
    // NEG-02: UI dilarang mengizinkan validasi/commit bila status EDC masih UNKNOWN / FAILED.
    if (edcStatus !== "SUCCEEDED") {
      setEdcMessage(
        `Status verifikasi EDC masih ${edcStatus}. Jangan commit sebelum hasil mesin EDC dipastikan.`,
      );
      return;
    }
    const amt = /^\d+$/.test(edcAmt.trim()) ? Number(edcAmt.trim()) : NaN;
    if (!Number.isSafeInteger(amt) || amt <= 0) {
      setEdcMessage("Nominal EDC harus bilangan bulat positif.");
      return;
    }
    const epoch = sessionEpochRef.current;
    setEdcBusy(true);
    setEdcMessage("");
    try {
      const result = await dataSource.validateEdcManualPayment({
        amountRp: amt,
        referenceCode: edcRef.trim(),
        externalStatus: edcStatus,
      });
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      setEdcMessage(
        `Validasi EDC manual sukses: ${result.referenceCode} (Rp${result.amountRp}). Tidak menyimpan PAN/PIN.`,
      );
    } catch (error) {
      if (!candidateMountedRef.current || epoch !== sessionEpochRef.current) return;
      if (error instanceof ApiError && error.isSessionExpired) onSessionExpired();
      else setEdcMessage(error instanceof ApiError ? error.message : "Validasi EDC manual gagal.");
    } finally {
      if (candidateMountedRef.current && epoch === sessionEpochRef.current) {
        setEdcBusy(false);
      }
    }
  }
  const storagePrefix = `pos.checkout.recovery.${cashierId}`;
  // Rekaman lama (satu key per kasir) tetap dibaca saat upgrade.
  function readRecovery(excludeKey?: string): {
    phase: CheckoutPhase; key: string | null; snapshot: CartLine[]; draftId: string | null;
    priorQrisConfirmation?: PaymentConfirmation | null; priorQrisReconciled?: boolean;
    customerCode?: string | null;
  } {
    try {
      const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
        .filter((key): key is string => key !== null && key !== excludeKey &&
          (key === storagePrefix || key.startsWith(`${storagePrefix}.`)))
        .sort();
      const records = keys.map((key) => ({ key, saved: JSON.parse(localStorage.getItem(key) ?? "null") }));
      const replacedKeys = new Set(records.map(({ saved }) => saved?.replacesAttemptKey)
        .filter((key): key is string => typeof key === "string"));
      // Pilih ujung rantai pengganti, terlepas dari urutan key localStorage.
      const key = records.find(({ saved }) => !replacedKeys.has(saved?.attempt?.attemptKey))?.key;
      if (records.length > 0 && !key) {
        return { phase: { kind: "recoveryError" }, key: null, snapshot: [], draftId: null };
      }
      if (!key) return { phase: { kind: "idle" }, key: null, snapshot: [], draftId: null };
      const saved = JSON.parse(localStorage.getItem(key) ?? "null");
      if (saved?.attempt?.status === "PREPARED" && typeof saved.attempt.attemptKey === "string" &&
          typeof saved.attempt.requestHash === "string" && Number.isSafeInteger(saved.cashReceivedRp) &&
          Number.isSafeInteger(saved.attempt.quote?.totalRp) && Array.isArray(saved.attempt.quote?.items)) {
        // Rekaman lama memiliki item quote, tetapi belum memiliki snapshot draft.
        const snapshot = Array.isArray(saved.snapshot) ? saved.snapshot : saved.attempt.quote.items;
        if (!snapshot.every((line: CartLine) => Number.isSafeInteger(line.productId))) {
          return { phase: { kind: "recoveryError" }, key, snapshot: [], draftId: null };
        }
        const savedConfirmation = saved.paymentConfirmation;
        const paymentConfirmation: PaymentConfirmation | undefined =
          savedConfirmation?.method === "QRIS_MANUAL" &&
          savedConfirmation.merchantConfirmed === true &&
          Number.isSafeInteger(savedConfirmation.confirmedAmountRp) &&
          (savedConfirmation.evidenceRef === null || typeof savedConfirmation.evidenceRef === "string")
            ? {
                method: "QRIS_MANUAL",
                merchantConfirmed: true,
                confirmedAmountRp: savedConfirmation.confirmedAmountRp,
                evidenceRef: savedConfirmation.evidenceRef,
              }
            : savedConfirmation?.method === "CASH" &&
              Number.isSafeInteger(savedConfirmation.cashReceivedRp)
              ? { method: "CASH", cashReceivedRp: savedConfirmation.cashReceivedRp }
              : undefined;
        const original = saved.originalQrisConfirmation;
        const priorQrisConfirmation: PaymentConfirmation | null =
          original?.method === "QRIS_MANUAL" &&
          original.merchantConfirmed === true &&
          Number.isSafeInteger(original.confirmedAmountRp) &&
          (original.evidenceRef === null || typeof original.evidenceRef === "string")
            ? {
                method: "QRIS_MANUAL",
                merchantConfirmed: true,
                confirmedAmountRp: original.confirmedAmountRp,
                evidenceRef: original.evidenceRef,
              }
            : null;
        const savedCustomerCode = typeof saved.customerCode === "string" && saved.customerCode.trim()
          ? saved.customerCode.trim()
          : null;
        // Rekaman pengganti yang belum dikirim kembali ke form pembayaran,
        // bukan ke dialog "status belum diketahui".
        if (saved.paymentState === "UNSUBMITTED") {
          return {
            phase: { kind: "payment", attempt: saved.attempt },
            key, snapshot, draftId: typeof saved.draftId === "string" ? saved.draftId : null,
            priorQrisConfirmation,
            priorQrisReconciled: false,
            customerCode: savedCustomerCode,
          };
        }
        const noReplay = saved.noReplay === true;
        const replacementReason = noReplay && typeof saved.replacementReason === "string"
          ? saved.replacementReason : undefined;
        return { phase: { kind: "timeout", attempt: saved.attempt, cashReceivedRp: saved.cashReceivedRp, paymentConfirmation, noReplay, replacementReason }, key, snapshot, draftId: typeof saved.draftId === "string" ? saved.draftId : null, customerCode: savedCustomerCode };
      }
      return { phase: { kind: "recoveryError" }, key, snapshot: [], draftId: null };
    } catch {
      return { phase: { kind: "recoveryError" }, key: null, snapshot: [], draftId: null };
    }
  }
  const [initialRecovery] = useState(() => isDemo
    ? { phase: { kind: "idle" } as CheckoutPhase, key: null, snapshot: [] as CartLine[], draftId: null }
    : readRecovery());
  const [phase, setPhase] = useState<CheckoutPhase>(initialRecovery.phase);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const recoveryKeyRef = useRef<string | null>(initialRecovery.key);
  const [cashInput, setCashInput] = useState("");
  const [openingCashInput, setOpeningCashInput] = useState("");
  const [openingCashCaretTick, setOpeningCashCaretTick] = useState(0);
  const openingCashInputRef = useRef<HTMLInputElement>(null);
  const openingCashCaretRef = useRef<number | null>(null);
  const formattedOpeningCash = openingCashInput.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  useLayoutEffect(() => {
    const targetChars = openingCashCaretRef.current;
    const input = openingCashInputRef.current;
    if (targetChars === null || !input) {
      return;
    }
    openingCashCaretRef.current = null;
    let seen = 0;
    let nextPos = formattedOpeningCash.length;
    if (targetChars === 0) {
      nextPos = 0;
    } else {
      for (let i = 0; i < formattedOpeningCash.length; i += 1) {
        if (formattedOpeningCash[i] !== ".") {
          seen += 1;
          if (seen === targetChars) {
            nextPos = i + 1;
            break;
          }
        }
      }
    }
    input.setSelectionRange(nextPos, nextPos);
  }, [formattedOpeningCash, openingCashCaretTick]);
  const [selectedMethod, setSelectedMethod] = useState<CheckoutPaymentMethod>("CASH");
  const [merchantConfirmed, setMerchantConfirmed] = useState(false);
  const [evidenceRefInput, setEvidenceRefInput] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  /** Transfer QRIS lama yang ditolak karena harga/stok; tidak dipakai ulang untuk pembayaran baru. */
  const [priorQrisConfirmation, setPriorQrisConfirmation] = useState<PaymentConfirmation | null>(
    initialRecovery.priorQrisConfirmation ?? null,
  );
  const [priorQrisReconciled, setPriorQrisReconciled] = useState(
    initialRecovery.priorQrisReconciled ?? priorQrisConfirmation === null,
  );
  const [priorQrisAttempt, setPriorQrisAttempt] = useState<PrepareCheckoutResult | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [customerCode, setCustomerCode] = useState(initialRecovery.customerCode ?? "");
  const [pointsNotice, setPointsNotice] = useState<string | null>(null);
  const [promoKind, setPromoKind] = useState<PromoKind>("NONE");
  const [showCustomerDisplay, setShowCustomerDisplay] = useState(false);
  const [showModalItems, setShowModalItems] = useState(false);

  const cashierRef = useRef<HTMLDivElement>(null);
  const customerDisplayPopupRef = useRef<Window | null>(null);
  const barcodeRef = useRef<HTMLInputElement>(null);
  const cashInputRef = useRef<HTMLInputElement>(null);
  const isConfirmingCancelRef = useRef(false);
  const barcodeSeqRef = useRef(0);
  const sessionEpochRef = useRef(sessionEpoch);
  const checkoutLockRef = useRef(false);
  /** Mencegah dua retry pengganti berjalan bersamaan. */
  const replacementLockRef = useRef(false);
  const [isRetryingReplacement, setIsRetryingReplacement] = useState(false);
  /** Invalidasi hasil cek status yang kembali setelah recovery berganti. */
  const recoveryEpochRef = useRef(0);
  /** Garis draft yang benar-benar dikirim pada prepare; dipakai saat membersihkan draft. */
  const snapshotLinesRef = useRef<CartLine[]>(initialRecovery.snapshot);
  const snapshotDraftIdRef = useRef<string | null>(initialRecovery.draftId);
  const snapshotCustomerCodeRef = useRef<string | null>(initialRecovery.customerCode ?? null);
  const cashInputId = useId();
  const openingCashId = useId();
  const customerCodeId = useId();
  const promoSelectId = useId();
  sessionEpochRef.current = sessionEpoch;
  /** Draft dikunci sejak prepare sampai checkout selesai atau dibatalkan. */
  const isCheckoutActive = phase.kind !== "idle";

  useEffect(() => {
    if (!isDemo && shift !== undefined) {
      onShiftActiveChange?.(shift !== null);
    }
  }, [isDemo, onShiftActiveChange, shift]);

  const handleActionError = useCallback(
    (error: unknown, fallback: string) => {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      setStatus({ tone: "danger", text: error instanceof ApiError ? error.message : fallback });
    },
    [onSessionExpired],
  );

  function removeRecovery(): string | null {
    const key = recoveryKeyRef.current;
    if (!key) return null;
    try {
      localStorage.removeItem(key);
      recoveryKeyRef.current = null;
      return null;
    } catch {
      setStorageWarning("Rekaman pemulihan tidak dapat dihapus. Catatan tetap tersimpan dan dapat muncul kembali setelah halaman dibuka ulang.");
      return key;
    }
  }

  function openNextRecovery(excludeKey?: string): void {
    recoveryEpochRef.current += 1;
    const next = readRecovery(excludeKey);
    recoveryKeyRef.current = next.key;
    snapshotLinesRef.current = next.snapshot;
    snapshotDraftIdRef.current = next.draftId;
    snapshotCustomerCodeRef.current = next.customerCode ?? null;
    setCustomerCode(next.customerCode ?? "");
    setPriorQrisConfirmation(next.priorQrisConfirmation ?? null);
    setPriorQrisReconciled(next.priorQrisReconciled ?? true);
    setPhase(next.phase);
  }

  /** Simpan keputusan noReplay pada rekaman attempt agar tetap berlaku setelah reload. */
  function persistNoReplay(attemptKey: string, replacementReason?: string): void {
    try {
      const attemptKeyStorage = `${storagePrefix}.${encodeURIComponent(attemptKey)}`;
      const activeKey = recoveryKeyRef.current;
      const active = activeKey === null ? null : JSON.parse(localStorage.getItem(activeKey) ?? "null");
      const key = active?.attempt?.attemptKey === attemptKey ? activeKey! : attemptKeyStorage;
      const raw = localStorage.getItem(key);
      if (raw === null) return;
      const saved = JSON.parse(raw) as Record<string, unknown>;
      saved.noReplay = true;
      saved.replacementReason = replacementReason;
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {
      setStorageWarning("Keputusan blokir replay tidak tersimpan; periksa status upaya secara manual.");
    }
  }

  /** Pensiunkan pendahulu yang sudah selesai digantikan oleh commit baru. */
  function retireReplacedRecords(successAttemptKey: string): void {
    try {
      const currentKey = `${storagePrefix}.${encodeURIComponent(successAttemptKey)}`;
      const raw = localStorage.getItem(currentKey);
      if (raw === null) return;
      const saved = JSON.parse(raw) as { replacesAttemptKey?: unknown };
      const predecessor =
        typeof saved.replacesAttemptKey === "string" ? saved.replacesAttemptKey : null;
      if (predecessor !== null) {
        localStorage.removeItem(`${storagePrefix}.${encodeURIComponent(predecessor)}`);
      }
    } catch {
      // Rekaman usang dapat muncul lagi setelah reload; commit tetap sah.
    }
  }

  function focusBarcode() {
    // Jangan mencuri fokus selama dialog konfirmasi terbuka.
    if (!isConfirmingCancelRef.current && phase.kind === "idle") {
      barcodeRef.current?.focus();
    }
  }

  useEffect(() => {
    checkoutLockRef.current = false;
    pendingMemberCheckoutRef.current = null;
    setPendingMemberCheckout(null);
    pendingMemberOpKeysRef.current.clear();
    setMemberActionBusy(false);
    setMemberFinanceBusy(false);
    focusBarcode();
    return () => {
      // Batalkan lookup barcode tertunda saat keluar halaman atau logout.
      barcodeSeqRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionEpoch]);

  useEffect(() => {
    if (!isDemo && shift) {
      focusBarcode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo, shift]);

  useEffect(() => {
    if (isDemo) {
      return;
    }
    let isActive = true;
    const epoch = sessionEpochRef.current;
    dataSource
      .getCurrentShift()
      .then((current) => {
        if (!isActive || epoch !== sessionEpochRef.current) return;
        setShift(current);
        setShiftError(null);
      })
      .catch((error: unknown) => {
        if (!isActive || epoch !== sessionEpochRef.current) return;
        if (error instanceof ApiError && error.isSessionExpired) {
          onSessionExpired();
          return;
        }
        // Tampilkan form + retry, bukan "Memuat shift…" selamanya.
        setShift(null);
        setShiftError(error instanceof ApiError ? error.message : "Shift gagal dimuat.");
      });
    return () => {
      isActive = false;
    };
  }, [dataSource, isDemo, onSessionExpired, sessionEpoch]);

  useEffect(() => {
    if (phase.kind === "payment") {
      cashInputRef.current?.focus();
    }
  }, [phase.kind]);

  function applyResult(result: AddResult, successText: string) {
    if (result.ok) {
      onLinesChange(result.lines);
      setStatus({ tone: "success", text: successText });
    } else if (result.reason === "INSUFFICIENT_STOCK") {
      setStatus({ tone: "warning", text: MSG_NO_STOCK });
    } else {
      setStatus({ tone: "warning", text: "Jumlah tidak valid." });
    }
  }

  function addToCart(product: ProductSummary) {
    if (isCheckoutActive || checkoutLockRef.current) return;
    applyResult(addProduct(lines, product), `${product.name} ditambahkan ke keranjang (draft).`);
  }

  async function handleBarcode(code: string) {
    if (isCheckoutActive || checkoutLockRef.current) return;
    const requestSeq = ++barcodeSeqRef.current;
    const requestEpoch = sessionEpochRef.current;
    try {
      const product = await dataSource.findActiveProductByBarcode(code);
      if (requestSeq !== barcodeSeqRef.current || requestEpoch !== sessionEpochRef.current) {
        return;
      }
      if (!product) {
        setStatus({ tone: "warning", text: MSG_NOT_FOUND });
        return;
      }
      onLinesChange((current) => {
        if (requestSeq !== barcodeSeqRef.current || requestEpoch !== sessionEpochRef.current) {
          return current;
        }
        const result = addProduct(current, product);
        if (result.ok) {
          setStatus({ tone: "success", text: `${product.name} ditambahkan ke keranjang (draft).` });
        } else {
          setStatus({
            tone: "warning",
            text: result.reason === "INSUFFICIENT_STOCK" ? MSG_NO_STOCK : "Jumlah tidak valid.",
          });
        }
        return result.lines;
      });
    } catch {
      if (requestSeq !== barcodeSeqRef.current || requestEpoch !== sessionEpochRef.current) {
        return;
      }
      setStatus({ tone: "danger", text: "Pencarian barcode gagal. Coba scan ulang." });
    } finally {
      if (requestEpoch === sessionEpochRef.current) {
        focusBarcode();
      }
    }
  }

  function handleAddFromSearch(product: ProductSummary) {
    addToCart(product);
    focusBarcode();
  }

  function changeQuantity(productId: number, delta: number) {
    if (isCheckoutActive || checkoutLockRef.current) return;
    const line = lines.find((item) => item.productId === productId);
    if (!line) {
      return;
    }
    applyResult(setQuantity(lines, productId, line.quantity + delta), `Jumlah ${line.name} diperbarui.`);
  }

  function handleRemove(productId: number) {
    if (isCheckoutActive || checkoutLockRef.current) return;
    const line = lines.find((item) => item.productId === productId);
    onLinesChange(removeLine(lines, productId));
    if (line) {
      setStatus({ tone: "info", text: `${line.name} dihapus dari keranjang.` });
    }
    focusBarcode();
  }

  function openCancelDialog() {
    if (pendingMemberCheckoutRef.current !== null) {
      setStatus({
        tone: "warning",
        text: "Selesaikan pemulihan checkout member yang tertunda terlebih dahulu sebelum membatalkan draft.",
      });
      return;
    }
    isConfirmingCancelRef.current = true;
    setIsConfirmingCancel(true);
  }

  function confirmCancelDraft() {
    if (pendingMemberCheckoutRef.current !== null) {
      isConfirmingCancelRef.current = false;
      setIsConfirmingCancel(false);
      setStatus({
        tone: "warning",
        text: "Selesaikan pemulihan checkout member yang tertunda terlebih dahulu sebelum membatalkan draft.",
      });
      return;
    }
    // Hanya membuang draft di memori UI; tidak memanggil API apa pun (AC-03.07).
    barcodeSeqRef.current += 1;
    isConfirmingCancelRef.current = false;
    onDraftConsumed(draftId, null);
    setIsConfirmingCancel(false);
    setStatus({ tone: "info", text: "Draft dibatalkan. Tidak ada transaksi yang disimpan." });
    barcodeRef.current?.focus();
  }

  function closeCancelDialog() {
    isConfirmingCancelRef.current = false;
    setIsConfirmingCancel(false);
    barcodeRef.current?.focus();
  }

  async function handleOpenShift(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isOpeningShift || checkoutLockRef.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const raw = String(data.get("openingCash") ?? "").replace(/\./g, "").trim();
    const openingCashRp = raw.length === 0 ? undefined : parseRupiahInput(raw);
    if (openingCashRp === null) {
      setShiftError("Modal awal harus bilangan rupiah bulat dan tidak negatif.");
      return;
    }
    setIsOpeningShift(true);
    try {
      const opened = await dataSource.openShift(
        openingCashRp === undefined ? {} : { openingCashRp },
      );
      setShift(opened);
      setOpeningCashInput("");
      setShiftError(null);
      setStatus({ tone: "success", text: `Shift #${opened.id} dibuka untuk kasir ini.` });
    } catch (error) {
      handleActionError(error, "Shift gagal dibuka.");
      if (error instanceof ApiError && error.code === "SHIFT_ALREADY_OPEN") {
        setShiftError(error.message);
        void reloadShift();
      }
    } finally {
      setIsOpeningShift(false);
    }
  }

  async function reloadShift(): Promise<void> {
    if (isDemo) return;
    try {
      setShift(await dataSource.getCurrentShift());
    } catch (error) {
      handleActionError(error, "Shift gagal dimuat ulang.");
    }
  }

  function cartItems(source: CartLine[]): Array<{ productId: number; quantity: number }> {
    return source.map((line) => ({ productId: line.productId, quantity: line.quantity }));
  }

  async function runPrepare(
    attemptKey: string,
    source: CartLine[],
    method: CheckoutPaymentMethod,
  ): Promise<PrepareCheckoutResult> {
    if (shift === null || shift === undefined) {
      throw new ApiError(409, "SHIFT_NOT_ACTIVE", "Shift aktif tidak ditemukan.");
    }
    return dataSource.prepareCheckout({
      attemptKey,
      shiftId: shift.id,
      items: cartItems(source),
      paymentMethod: method,
    });
  }

  async function startCheckout(): Promise<void> {
    if (checkoutLockRef.current || phase.kind !== "idle") return;
    const total = cartTotalRp(lines);
    if (lines.length === 0 || total === null) {
      setStatus({ tone: "warning", text: "Keranjang kosong atau total tidak dapat dihitung." });
      return;
    }
    if (!isDemo && (shift === null || shift === undefined)) {
      setStatus({ tone: "warning", text: "Buka shift milik Anda terlebih dahulu sebelum checkout." });
      return;
    }
    checkoutLockRef.current = true;
    // Batalkan lookup barcode yang masih berjalan agar tidak menambah baris setelah quote.
    barcodeSeqRef.current += 1;
    // Snapshot garis yang dikirim ke backend; commit hanya boleh menghapus ini.
    snapshotLinesRef.current = lines;
    snapshotDraftIdRef.current = draftId;
    snapshotCustomerCodeRef.current = customerCode.trim() || null;
    setPhase({ kind: "preparing" });
    try {
      // attemptKey baru dibuat sekali per niat; retry memakai kunci yang sama.
      const attempt = await runPrepare(createAttemptKey(), snapshotLinesRef.current, selectedMethod);
      setCashInput("");
      setMerchantConfirmed(false);
      setEvidenceRefInput("");
      setPaymentError(null);
      setPriorQrisConfirmation(null);
      setPriorQrisReconciled(false);
      setPhase({ kind: "payment", attempt });
      setStatus({ tone: "info", text: "Quote pricing tersimpan. Periksa total sebelum membayar." });
    } catch (error) {
      snapshotLinesRef.current = [];
      setPhase({ kind: "idle" });
      handleActionError(error, "Quote checkout gagal disiapkan.");
    } finally {
      checkoutLockRef.current = false;
    }
  }

  /** Setelah PRICE_CHANGED: upaya lama tidak bisa dipakai, tapi user yang menyetujui harga baru. */
  async function prepareRevisedQuote(
    previous: PrepareCheckoutResult,
    paymentConfirmation: PaymentConfirmation,
  ): Promise<void> {
    const previousTotalRp = previous.quote.totalRp;
    // Transfer lama harus tetap terlihat & direkonsiliasi, tidak dipakai ulang.
    if (paymentConfirmation.method === "QRIS_MANUAL") {
      setPriorQrisConfirmation(paymentConfirmation);
      setPriorQrisAttempt(previous);
      setPriorQrisReconciled(false);
    } else {
      setPriorQrisConfirmation(null);
      setPriorQrisAttempt(null);
    }
    try {
      if (snapshotLinesRef.current.length === 0) throw new Error("Snapshot kosong");
      const attempt = await runPrepare(
        createAttemptKey(),
        snapshotLinesRef.current,
        previous.quote.payment.method,
      );
      setCashInput("");
      setMerchantConfirmed(false);
      setEvidenceRefInput("");
      setPaymentError(null);
      setPhase({ kind: "priceChanged", attempt, previousTotalRp });
      setStatus({ tone: "warning", text: "Harga berubah. Setujui ringkasan baru sebelum melanjutkan." });
    } catch (error) {
      // Simpan rekaman dan snapshot lama agar pembelian dapat diperiksa lagi.
      setPhase({
        kind: "timeout",
        attempt: previous,
        cashReceivedRp: confirmationAmount(paymentConfirmation),
        paymentConfirmation,
      });
      handleActionError(error, "Quote harga baru gagal disiapkan. Periksa kembali upaya ini.");
    }
  }

  function commitSucceeded(result: CommitCheckoutResult, epoch: number): void {
    // Commit bisa selesai setelah logout/pindah halaman; jangan sentuh draft sesi baru.
    if (epoch !== sessionEpochRef.current) return;
    // Pengganti sukses: pensiunkan pendahulu yang sedang direkonsiliasi.
    retireReplacedRecords(result.attemptKey);
    try {
      const activeKey = recoveryKeyRef.current;
      if (activeKey !== null) {
        const saved = JSON.parse(localStorage.getItem(activeKey) ?? "null");
        if (saved?.attempt?.attemptKey === result.attemptKey) removeRecovery();
      }
      localStorage.removeItem(`${storagePrefix}.${encodeURIComponent(result.attemptKey)}`);
    } catch {
      setStorageWarning("Rekaman pemulihan tidak dapat dihapus. Catatan tetap tersimpan dan dapat muncul kembali setelah halaman dibuka ulang.");
    }
    const committedLines = snapshotLinesRef.current.length > 0 ? snapshotLinesRef.current : lines;
    recoveryEpochRef.current += 1;
    setPhase({ kind: "success", result, committedLines });
    setPriorQrisConfirmation(null);
    setPriorQrisReconciled(false);
    setPriorQrisAttempt(null);
    // Draft dibersihkan HANYA setelah backend mengonfirmasi COMMITTED, dan hanya
    // garis yang masuk snapshot prepare. Baris lain tidak ikut terhapus.
    if (snapshotDraftIdRef.current !== null) {
      onDraftConsumed(snapshotDraftIdRef.current, committedLines.map((line) => line.productId));
    }
    const trimmedCustomer = (snapshotCustomerCodeRef.current ?? "").trim();
    if (trimmedCustomer) {
      const pts = recordCustomerPoints(trimmedCustomer, result.totalRp);
      setPointsNotice(
        `Poin pelanggan ${pts.customerCode}: +${pts.earned} poin (total ${pts.totalPoints} poin).`,
      );
    } else {
      setPointsNotice(null);
    }
    snapshotCustomerCodeRef.current = null;
    snapshotLinesRef.current = [];
    barcodeSeqRef.current += 1;
    setStatus({ tone: "success", text: `Transaksi ${result.saleNo} tersimpan di backend.` });
  }

  function finishRejectedAttempt(): void {
    // Snapshot rekaman lama dapat berasal dari quote tanpa petunjuk stok.
    const source = snapshotLinesRef.current;
    const snapshot = source.map((line) => ({ ...line, stockHint: Number.isSafeInteger(line.stockHint) && line.stockHint >= 0 ? line.stockHint : 0 }));
    if (snapshot.length === 0 || !snapshot.every((line) =>
      Number.isSafeInteger(line.productId) && line.productId > 0 &&
      typeof line.sku === "string" && typeof line.name === "string" &&
      Number.isSafeInteger(line.unitPriceRp) && line.unitPriceRp >= 0 &&
      Number.isSafeInteger(line.quantity) && line.quantity > 0)) {
      setStorageWarning("Barang upaya tidak dapat dipulihkan. Rekaman tetap disimpan untuk pemeriksaan.");
      openNextRecovery();
      return;
    }
    const failedKey = removeRecovery();
    if (failedKey === null) onDraftRestore(draftId, snapshot);
    openNextRecovery(failedKey ?? undefined);
  }

  function rejectQrisAttempt(
    attempt: PrepareCheckoutResult,
    paymentConfirmation: PaymentConfirmation,
    blockReplay = false,
  ): void {
    // QRIS gagal setelah uang ditransfer: rekaman lokal sengaja dipertahankan.
    setPhase({
      kind: "timeout",
      attempt,
      cashReceivedRp: confirmationAmount(paymentConfirmation),
      paymentConfirmation,
      noReplay: blockReplay,
    });
    if (blockReplay) {
      persistNoReplay(attempt.attemptKey);
    }
    setStatus({
      tone: "danger",
      text: blockReplay
        ? "Shift sudah ditutup. Transfer QRIS tercatat; periksa aplikasi merchant dan status upaya. Jangan ulangi penyimpanan ini tanpa rekonsiliasi."
        : "Transfer QRIS tercatat. Periksa aplikasi merchant dan status upaya; jangan bayar ulang tanpa rekonsiliasi.",
    });
  }

  /**
   * VALIDATION_ERROR tidak menghasilkan sale, tetapi attemptKey lama sudah
   * dipakai. Siapkan identitas baru sambil mempertahankan rekaman lama sampai
   * rekaman attempt baru tersimpan.
   */
  async function retryValidationWithNewAttempt(
    attempt: PrepareCheckoutResult,
    paymentConfirmation: PaymentConfirmation,
    reason: string,
  ): Promise<void> {
    if (replacementLockRef.current || isCheckingStatus) return;
    replacementLockRef.current = true;
    setIsRetryingReplacement(true);
    persistNoReplay(attempt.attemptKey, reason);
    try {
      if (snapshotLinesRef.current.length === 0) throw new Error("Snapshot kosong");
      const fresh = await runPrepare(
        createAttemptKey(),
        snapshotLinesRef.current,
        attempt.quote.payment.method,
      );
      const key = `${storagePrefix}.${encodeURIComponent(fresh.attemptKey)}`;
      // Rekaman asli (dengan konfirmasi nyata) sengaja tidak dihapus sampai pengganti sukses.
      localStorage.setItem(
        key,
        JSON.stringify({
          attempt: fresh,
          cashReceivedRp: 0,
          paymentConfirmation: null,
          paymentState: "UNSUBMITTED",
          replacesAttemptKey: attempt.attemptKey,
          originalQrisConfirmation:
            paymentConfirmation.method === "QRIS_MANUAL" ? paymentConfirmation : null,
          snapshot: snapshotLinesRef.current,
          draftId: snapshotDraftIdRef.current,
          customerCode: snapshotCustomerCodeRef.current,
        }),
      );
      recoveryKeyRef.current = key;
      if (paymentConfirmation.method === "QRIS_MANUAL") {
        setPriorQrisConfirmation(paymentConfirmation);
        setPriorQrisAttempt(attempt);
        setPriorQrisReconciled(false);
      }
      setCashInput("");
      setMerchantConfirmed(false);
      setEvidenceRefInput("");
      setPaymentError(
        `Status: GAGAL — ${reason} Upaya pengganti disiapkan; periksa transfer lama sebelum konfirmasi ulang.`,
      );
      setStatus({
        tone: "danger",
        text:
          paymentConfirmation.method === "QRIS_MANUAL"
            ? "Transfer QRIS lama tetap tercatat. Tentukan apakah transfer itu menyelesaikan quote baru sebelum mengirim konfirmasi ulang."
            : "Upaya pengganti disiapkan. Isi ulang konfirmasi pembayaran.",
      });
      setPhase({ kind: "payment", attempt: fresh });
    } catch (error) {
      if (error instanceof ApiError && error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      // Jangan buka payment dengan kunci yang sudah ditolak; arahkan ke recovery.
      persistNoReplay(attempt.attemptKey, reason);
      setPhase({
        kind: "timeout",
        attempt,
        cashReceivedRp: confirmationAmount(paymentConfirmation),
        paymentConfirmation,
        noReplay: true,
        replacementReason: reason,
      });
      setStatus({
        tone: "danger",
        text: "Upaya pengganti gagal dibuat. Cek status upaya, lalu coba buat pengganti lagi; jangan bayar ulang.",
      });
    } finally {
      replacementLockRef.current = false;
      setIsRetryingReplacement(false);
    }
  }

  async function handleCommitError(
    error: unknown,
    attempt: PrepareCheckoutResult,
    paymentConfirmation: PaymentConfirmation,
  ): Promise<void> {
    const cashReceivedRp = confirmationAmount(paymentConfirmation);
    if (error instanceof ApiError) {
      if (error.isSessionExpired) {
        onSessionExpired();
        return;
      }
      if (error.code === "VALIDATION_ERROR") {
        // Verifikasi QRIS/tunai ditolak backend: tidak ada sale, tapi kunci lama
        // tidak boleh dipakai ulang. Pindah ke attempt baru.
        await retryValidationWithNewAttempt(attempt, paymentConfirmation, error.message);
        return;
      }
      if (error.code === "PRICE_CHANGED") {
        await prepareRevisedQuote(attempt, paymentConfirmation);
        return;
      }
      if (error.code === "SHIFT_NOT_ACTIVE") {
        if (paymentConfirmation.method === "QRIS_MANUAL") {
          rejectQrisAttempt(attempt, paymentConfirmation, true);
        } else {
          finishRejectedAttempt();
        }
        setShift(null);
        setStatus({ tone: "warning", text: error.message });
        void reloadShift();
        return;
      }
      if (error.code === "INSUFFICIENT_STOCK") {
        if (paymentConfirmation.method === "QRIS_MANUAL") {
          rejectQrisAttempt(attempt, paymentConfirmation);
          setStatus({ tone: "danger", text: `${error.message} Transfer QRIS tercatat; periksa merchant sebelum melanjutkan.` });
        } else {
          finishRejectedAttempt();
          handleActionError(error, "Stok tidak cukup.");
        }
        return;
      }
      if (error.code === "NETWORK_ERROR" || error.code === "INVALID_RESPONSE") {
        // Respons bisa saja berhasil di server tetapi gagal dibaca klien. Jangan
        // buat upaya baru dan jangan minta pembayaran fisik lagi: arahkan ke lookup.
        setPhase({ kind: "timeout", attempt, cashReceivedRp, paymentConfirmation });
        setStatus({ tone: "danger", text: MSG_TIMEOUT });
        return;
      }
    }
    // Kesalahan lain tidak membuktikan commit gagal; tetap kunci dan cek status.
    setPhase({ kind: "timeout", attempt, cashReceivedRp, paymentConfirmation });
    setStatus({ tone: "danger", text: MSG_TIMEOUT });
  }

  async function confirmCommit(): Promise<void> {
    if (checkoutLockRef.current || phase.kind !== "payment") return;
    const attempt = phase.attempt;
    const quoteTotalRp = attempt.quote.totalRp;
    let paymentConfirmation: PaymentConfirmation;

    if (attempt.quote.payment.method === "QRIS_MANUAL") {
      if (!merchantConfirmed) {
        setPaymentError("Status: GAGAL — centang konfirmasi hanya setelah melihat transaksi di aplikasi merchant. Tidak ada penjualan.");
        return;
      }
      paymentConfirmation = {
        method: "QRIS_MANUAL",
        merchantConfirmed: true,
        confirmedAmountRp: quoteTotalRp,
        evidenceRef: evidenceRefInput.trim().length > 0 ? evidenceRefInput.trim().slice(0, 120) : null,
      };
    } else {
      const cashReceivedRp = parseRupiahInput(cashInput);
      if (cashReceivedRp === null || cashReceivedRp < quoteTotalRp) {
        setStatus({ tone: "warning", text: "Nominal tunai harus berupa bilangan bulat dan minimal sama dengan total." });
        return;
      }
      paymentConfirmation = { method: "CASH", cashReceivedRp };
    }

    setPaymentError(null);
    const cashReceivedRp = confirmationAmount(paymentConfirmation);
    const epoch = sessionEpochRef.current;
    // Catat sebelum mengirim commit; bila penyimpanan gagal, jangan kirim.
    try {
      const key = `${storagePrefix}.${encodeURIComponent(attempt.attemptKey)}`;
      // Jangan menimpa rekaman dengan konfirmasi nyata. Placeholder dari
      // retry VALIDATION_ERROR belum memiliki konfirmasi dan boleh ditimpa.
      let link: { replacesAttemptKey?: string; originalQrisConfirmation?: unknown } = {};
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        const parsed = JSON.parse(stored) as {
          paymentConfirmation?: unknown;
          replacesAttemptKey?: string;
          originalQrisConfirmation?: unknown;
        };
        if (parsed.paymentConfirmation !== null && parsed.paymentConfirmation !== undefined) {
          throw new Error("Attempt already recorded");
        }
        link = {
          replacesAttemptKey: parsed.replacesAttemptKey,
          originalQrisConfirmation: parsed.originalQrisConfirmation,
        };
      }
      localStorage.setItem(key, JSON.stringify({ attempt, cashReceivedRp, paymentConfirmation, paymentState: "SUBMITTED", ...link, snapshot: snapshotLinesRef.current, draftId: snapshotDraftIdRef.current, customerCode: snapshotCustomerCodeRef.current }));
      // Quote baru sudah terlindungi sebelum rekaman lama dihapus.
      if (recoveryKeyRef.current && recoveryKeyRef.current !== key) removeRecovery();
      recoveryKeyRef.current = key;
    } catch {
      setStatus({ tone: "danger", text: "Identitas upaya tidak dapat disimpan lokal. Checkout tidak dikirim." });
      return;
    }
    checkoutLockRef.current = true;
    setPhase({ kind: "committing", attempt });
    try {
      const result = await dataSource.commitCheckout({
        attemptKey: attempt.attemptKey,
        requestHash: attempt.requestHash,
        paymentConfirmation,
      });
      commitSucceeded(result, epoch);
    } catch (error) {
      await handleCommitError(error, attempt, paymentConfirmation);
    } finally {
      checkoutLockRef.current = false;
    }
  }

  /** Lanjutkan UPAYA YANG SAMA setelah status PREPARED diketahui (bukan transaksi baru). */
  async function resumeSameAttempt(
    attempt: PrepareCheckoutResult,
    paymentConfirmation: PaymentConfirmation,
  ): Promise<void> {
    if (checkoutLockRef.current) return;
    const epoch = sessionEpochRef.current;
    checkoutLockRef.current = true;
    setPhase({ kind: "committing", attempt });
    try {
      const result = await dataSource.commitCheckout({
        attemptKey: attempt.attemptKey,
        requestHash: attempt.requestHash,
        paymentConfirmation,
      });
      commitSucceeded(result, epoch);
    } catch (error) {
      await handleCommitError(error, attempt, paymentConfirmation);
    } finally {
      checkoutLockRef.current = false;
    }
  }

  async function checkAttemptStatus(): Promise<void> {
    if (isCheckingStatus || replacementLockRef.current || phase.kind !== "timeout") return;
    const { attempt } = phase;
    const epoch = sessionEpochRef.current;
    const recoveryEpoch = recoveryEpochRef.current;
    setIsCheckingStatus(true);
    setPhase({ ...phase, known: undefined });
    try {
      const result = await dataSource.getCheckoutStatus(attempt.attemptKey);
      // Rekaman bisa berganti (draft baru/transaksi baru) saat lookup berjalan.
      if (recoveryEpoch !== recoveryEpochRef.current) return;
      if (result.status === "COMMITTED") {
        commitSucceeded(result, epoch);
        return;
      }
      setPhase({ ...phase, known: result.status });
      setStatus({
        tone: result.status === "PREPARED" ? "warning" : "danger",
        text:
          result.status === "PREPARED"
            ? "Upaya masih PREPARED dan belum menghasilkan penjualan. Periksa bukti pembayaran fisik sebelum melanjutkan penyimpanan ini."
            : "Upaya ini sudah ABANDONED dan tidak dapat disimpan. Buat draft baru.",
      });
    } catch (error) {
      handleActionError(error, "Status upaya belum dapat dipastikan. Jangan bayar ulang.");
    } finally {
      setIsCheckingStatus(false);
    }
  }

  function startNewDraft(): void {
    // Jangan biarkan lookup yang masih berjalan menimpa draft baru.
    if (isCheckingStatus || replacementLockRef.current) return;
    recoveryEpochRef.current += 1;
    // Tidak ada API dipanggil; ini hanya membersihkan UI setelah status ABANDONED.
    const failedKey = removeRecovery();
    if (snapshotDraftIdRef.current !== null) {
      onDraftConsumed(snapshotDraftIdRef.current, null);
    }
    openNextRecovery(failedKey ?? undefined);
    setCashInput("");
    setStatus({ tone: "info", text: "Draft baru siap. Tidak ada transaksi yang disimpan." });
    focusBarcode();
  }

  function rejectRevisedQuote(): void {
    if (priorQrisConfirmation?.method === "QRIS_MANUAL" && priorQrisAttempt !== null) {
      // Tolak harga baru, tapi jangan buang transfer lama yang belum selesai.
      setPhase({
        kind: "timeout",
        attempt: priorQrisAttempt,
        cashReceivedRp: confirmationAmount(priorQrisConfirmation),
        paymentConfirmation: priorQrisConfirmation,
        noReplay: true,
      });
      setStatus({
        tone: "warning",
        text: "Harga baru ditolak. Transfer QRIS lama tetap tercatat; cek status upaya dan rekonsiliasi sebelum transaksi baru.",
      });
      setCashInput("");
      return;
    }
    const failedKey = removeRecovery();
    openNextRecovery(failedKey ?? undefined);
    setCashInput("");
    focusBarcode();
  }

  function closePayment(): void {
    // PREPARED tidak membuat penjualan; menutup dialog hanya membuang referensi UI.
    if (recoveryKeyRef.current) {
      const failedKey = removeRecovery();
      openNextRecovery(failedKey ?? undefined);
    } else {
      snapshotLinesRef.current = [];
      setPhase({ kind: "idle" });
    }
    setCashInput("");
    focusBarcode();
  }

  const totalRp = cartTotalRp(lines);
  const promoDiscountRp = calculatePromoDiscountRp(lines, promoKind);
  const netPreviewTotalRp = totalRp !== null ? Math.max(0, totalRp - promoDiscountRp) : null;
  const normalizedCustomerCode = customerCode.trim().toUpperCase();
  const currentCustomerPoints = normalizedCustomerCode ? getCustomerPoints(normalizedCustomerCode) : 0;
  const customerDisplayState =
    phase.kind === "success"
      ? {
          items: phase.committedLines.map((line) => ({
            name: line.name,
            quantity: line.quantity,
            lineTotalRp: lineTotalRp(line) ?? 0,
          })),
          totalRp: phase.result.totalRp,
          changeRp: phase.result.payment.changeRp,
          promoLabel: null,
        }
      : buildCustomerDisplayState(lines, promoKind, null);
  const customerDisplayHtml = renderCustomerDisplayHtml(customerDisplayState);

  useEffect(() => {
    const popup = customerDisplayPopupRef.current;
    if (!popup) return;
    if (popup.closed) {
      customerDisplayPopupRef.current = null;
      return;
    }
    popup.document.open();
    popup.document.write(customerDisplayHtml);
    popup.document.close();
  }, [customerDisplayHtml]);
  const itemCount = cartItemCount(lines);
  const isCartEmpty = lines.length === 0;
  const cashValue = parseRupiahInput(cashInput);
  const canPay =
    !isDemo && shift !== null && shift !== undefined && !isCartEmpty && totalRp !== null &&
    (phase.kind === "idle" || phase.kind === "success");
  const payReason = isDemo
    ? MSG_DEMO
    : shift === null || shift === undefined
      ? "Buka shift milik Anda terlebih dahulu."
      : isCartEmpty
        ? "Tambahkan barang ke keranjang terlebih dahulu."
        : "";
  // Kembalian mengikuti total pada quote yang disetujui, bukan draft yang bisa berubah.
  const quoteTotalRp = phase.kind === "payment" ? phase.attempt.quote.totalRp : null;
  const quoteChangeRp =
    quoteTotalRp !== null && cashValue !== null && cashValue >= quoteTotalRp
      ? cashValue - quoteTotalRp
      : null;
  const paymentIsQris =
    phase.kind === "payment" && phase.attempt.quote.payment.method === "QRIS_MANUAL";
  const canCommitPayment = paymentIsQris
    ? (!priorQrisConfirmation || priorQrisReconciled) && merchantConfirmed
    : cashValue !== null && quoteTotalRp !== null && cashValue >= quoteTotalRp;
  const timeoutConfirmation: PaymentConfirmation | null = phase.kind === "timeout"
    ? phase.paymentConfirmation ??
      (phase.attempt.quote.payment.method === "CASH"
        ? { method: "CASH", cashReceivedRp: phase.cashReceivedRp }
        : null)
    : null;
  const canResumeTimeout = timeoutConfirmation !== null;

  const parsedCashRepaymentRp = parseRupiahInput(repaymentAmount);
  const repaymentOverpay =
    memberStatement !== null &&
    parsedCashRepaymentRp !== null &&
    parsedCashRepaymentRp > memberStatement.outstandingRp;
  const repaymentValidationError =
    repaymentAmount.trim() !== "" &&
    (parsedCashRepaymentRp === null || parsedCashRepaymentRp <= 0)
      ? "Nominal pelunasan harus bilangan bulat positif."
      : repaymentOverpay
        ? "Nominal pelunasan melebihi sisa piutang periode target. Periksa kembali nominal."
        : null;

  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      const root = cashierRef.current;
      if (!root) return;
      if (event.target instanceof Node && event.target !== document.body && !root.contains(event.target)) {
        return;
      }
      const dialogOpen = isConfirmingCancel || isConfirmingCancelRef.current || root.querySelector('[role="dialog"]') !== null;
      if (event.key === "F2" && phase.kind === "idle" && !dialogOpen) { event.preventDefault(); barcodeRef.current?.focus(); }
      if (event.key === "F9" && phase.kind === "idle" && !dialogOpen) { event.preventDefault(); void startCheckout(); }
      if (event.key === "Escape" && phase.kind === "payment") { event.preventDefault(); closePayment(); }
      if (event.key === "Enter" && phase.kind === "payment" && event.target === cashInputRef.current && canCommitPayment) { event.preventDefault(); void confirmCommit(); }
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  });

  return (
    <div className="cashier-workspace" ref={cashierRef}>
      <section className="cashier-left" aria-label="Scan dan keranjang">
        {!isDemo && shift === null ? (
          <div className="shift-open-wrap" style={{ padding: "8px 0" }}>
            <div className="shift-open-card" aria-label="Shift kasir">
              <div className="shift-open-card__head">
                <span className="shift-open-card__icon" aria-hidden="true">
                  <IconClock size={22} />
                </span>
                <div>
                  <h2 className="shift-open-card__title">Buka Shift Kasir</h2>
                  <p className="shift-open-card__subtitle">
                    Belum ada shift aktif milik kasir ini. Masukkan modal awal kas laci untuk mulai melayani transaksi.
                  </p>
                </div>
              </div>
              {shiftError !== null && (
                <div style={{ marginBottom: "14px" }}>
                  <p className="field-error" role="alert">
                    {shiftError}
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShiftError(null);
                      void reloadShift();
                    }}
                  >
                    Coba lagi
                  </Button>
                </div>
              )}
              <form onSubmit={(event) => void handleOpenShift(event)} aria-label="Buka shift" className="stack-form">
                <label htmlFor={openingCashId} className="field-label">
                  Modal awal (Rp, opsional)
                </label>
                <input
                  ref={openingCashInputRef}
                  id={openingCashId}
                  className="input"
                  type="text"
                  inputMode="numeric"
                  name="openingCash"
                  placeholder="0"
                  value={formattedOpeningCash}
                  onChange={(event) => {
                    const rawValue = event.target.value;
                    const nextUnformatted = rawValue.replace(/\./g, "");
                    const caret = event.target.selectionStart ?? rawValue.length;
                    openingCashCaretRef.current = rawValue
                      .slice(0, caret)
                      .replace(/\./g, "").length;
                    setOpeningCashInput(nextUnformatted);
                    if (nextUnformatted === openingCashInput) {
                      setOpeningCashCaretTick((tick) => tick + 1);
                    }
                  }}
                />
                <Button type="submit" variant="primary" block disabled={isOpeningShift}>
                  {isOpeningShift ? "Membuka…" : "Buka shift"}
                </Button>
              </form>
            </div>
          </div>
        ) : (
          <>
            <div className="cashier-input-bar">
              <BarcodeInput
                ref={barcodeRef}
                onSubmitCode={(code) => void handleBarcode(code)}
                disabled={isCheckoutActive}
              />
              <ProductSearch
                search={(query) => dataSource.searchActiveProducts(query)}
                onAdd={handleAddFromSearch}
                disabled={isCheckoutActive}
              />
            </div>

            <div className="cashier-cart-card">
              <div className="cashier-cart-card__header">
                <h2 className="cashier-cart-card__title">
                  <IconShoppingCart size={16} />
                  <span>Keranjang</span>
                </h2>
                {isDemo ? (
                  <span className="cashier-chip cashier-chip--warning">Mode DEMO</span>
                ) : shift === undefined ? (
                  <span className="cashier-chip cashier-chip--neutral">Memuat shift…</span>
                ) : shift ? (
                  <span className="cashier-chip cashier-chip--success">
                    Shift #{shift.id} · dibuka {formatShiftTime(shift.openedAtMs)}
                  </span>
                ) : null}
              </div>

              <CartList
                lines={lines}
                onIncrease={(id) => changeQuantity(id, 1)}
                onDecrease={(id) => changeQuantity(id, -1)}
                onRemove={handleRemove}
                disabled={isCheckoutActive}
              />

              <div className="cashier-cart-footer">
                <span className="cashier-cart-footer__meta">{lines.length} baris</span>
                <Button
                  variant="secondary"
                  disabled={isCartEmpty || phase.kind !== "idle"}
                  onClick={openCancelDialog}
                >
                  Batal draft
                </Button>
              </div>
            </div>
          </>
        )}

        <div className="cashier__status">
          <StatusMessage tone={status.tone} text={status.text} />
          {storageWarning && <StatusMessage tone="warning" text={storageWarning} />}
        </div>
      </section>

      <aside className="cashier-summary-card" aria-label="Ringkasan belanja">
        <h2 className="cashier-summary-card__title">Ringkasan Belanja</h2>

        <div className="cashier-summary-rows">
          <div className="cashier-summary-row">
            <span>Jumlah barang</span>
            <strong>{itemCount} barang</strong>
          </div>
          <div className="cashier-summary-row">
            <span>Subtotal</span>
            <strong><MoneyText amountRp={totalRp} /></strong>
          </div>
          {promoDiscountRp > 0 && (
            <div className="cashier-summary-row" role="status">
              <span>Potongan promo lokal (DEMO)</span>
              <strong>-<MoneyText amountRp={promoDiscountRp} /></strong>
            </div>
          )}
          {promoDiscountRp > 0 && (
            <div className="cashier-summary-row">
              <span>Estimasi bersih</span>
              <strong><MoneyText amountRp={netPreviewTotalRp} /></strong>
            </div>
          )}
        </div>

        <div className="cashier-summary-total">
          <span className="cashier-summary-total__label">Total Bayar</span>
          <MoneyText amountRp={totalRp} className="cashier-summary-total__value" />
        </div>

        <fieldset style={{ border: "none", padding: 0, margin: 0 }} disabled={isDemo || isCheckoutActive}>
          <legend className="cashier-input-group__label" style={{ marginBottom: "8px" }}>
            Metode pembayaran
          </legend>
          <div className="pay-method-group">
            <label
              className={
                selectedMethod === "CASH"
                  ? "pay-method-btn pay-method-btn--active"
                  : "pay-method-btn"
              }
            >
              <input
                type="radio"
                className="visually-hidden"
                name="payment-method"
                checked={selectedMethod === "CASH"}
                onChange={() => setSelectedMethod("CASH")}
              />
              <IconBanknote size={18} />
              <span>Tunai</span>
            </label>
            <label
              className={
                selectedMethod === "QRIS_MANUAL"
                  ? "pay-method-btn pay-method-btn--active"
                  : "pay-method-btn"
              }
            >
              <input
                type="radio"
                className="visually-hidden"
                name="payment-method"
                checked={selectedMethod === "QRIS_MANUAL"}
                onChange={() => setSelectedMethod("QRIS_MANUAL")}
              />
              <IconQrCode size={18} />
              <span>QRIS manual</span>
            </label>
          </div>
          <p className="muted" style={{ fontSize: "11.5px", marginTop: "6px", marginBottom: 0 }}>
            QRIS tidak otomatis lunas dan tidak masuk kas fisik.
          </p>
        </fieldset>

        <Button
          variant="primary"
          block
          className="cashier-pay-cta"
          disabled={!canPay}
          aria-describedby="payment-disabled-reason"
          onClick={() => void startCheckout()}
        >
          {phase.kind === "preparing" ? "Menyiapkan…" : "Lanjut pembayaran"}
        </Button>

        {payReason && (
          <p id="payment-disabled-reason" className="summary__reason" style={{ margin: 0 }}>
            {payReason}
          </p>
        )}

        <details>
          <summary className="cashier-collapse-btn">
            <span>Promo &amp; Pelanggan</span>
            <IconChevronDown size={15} />
          </summary>
          <div className="cashier-collapse-body">
            <label className="field-label" htmlFor={promoSelectId}>
              Promo lokal (DEMO)
            </label>
            <select
              id={promoSelectId}
              className="input"
              value={promoKind}
              disabled={isCheckoutActive}
              onChange={(event) => setPromoKind(event.target.value as PromoKind)}
            >
              <option value="NONE">Tanpa promo</option>
              <option value="BUY_2_GET_1">Beli 2 gratis 1 (item termurah)</option>
              <option value="TEBUS_MURAH">Tebus murah (hemat Rp2.000 min. Rp50.000)</option>
            </select>
            <label className="field-label" htmlFor={customerCodeId}>
              Kode pelanggan / poin (opsional)
            </label>
            <input
              id={customerCodeId}
              className="input"
              type="text"
              value={customerCode}
              disabled={isCheckoutActive}
              onChange={(event) => setCustomerCode(event.target.value)}
              placeholder="Mis. MHS001"
            />
            {normalizedCustomerCode && (
              <p className="muted" role="status" style={{ margin: 0 }}>
                Pelanggan {normalizedCustomerCode}: <strong>{currentCustomerPoints} poin</strong> tersimpan.
              </p>
            )}
          </div>
        </details>

        {enableCustomerDisplay && (
          <>
            <Button
              variant="secondary"
              block
              onClick={() => setShowCustomerDisplay((prev) => !prev)}
            >
              {showCustomerDisplay ? "Tutup layar pelanggan" : "Layar pelanggan"}
            </Button>
            {showCustomerDisplay && (
              <section className="customer-display-preview panel" aria-label="Layar pelanggan">
                <p>
                  <strong>Layar pelanggan</strong> · {customerDisplayState.items.length} baris ·{" "}
                  <MoneyText amountRp={customerDisplayState.totalRp} />
                </p>
                {customerDisplayState.promoLabel && (
                  <p className="muted">
                    {customerDisplayState.promoLabel}: -<MoneyText amountRp={promoDiscountRp} />
                  </p>
                )}
                <Button
                  variant="secondary"
                  onClick={() => {
                    const popup = window.open("", "pos-customer-display", "width=480,height=640");
                    customerDisplayPopupRef.current = popup;
                    if (popup && !popup.closed) {
                      popup.document.open();
                      popup.document.write(customerDisplayHtml);
                      popup.document.close();
                    }
                  }}
                >
                  Buka jendela pelanggan
                </Button>
              </section>
            )}
          </>
        )}

        <p className="cashier-shortcut-hint" style={{ margin: 0 }}>
          F2 Cari/scan · F9 Bayar · Esc Kembali · Enter Konfirmasi
        </p>
      </aside>

      {isConfirmingCancel && (
        <ConfirmDialog
          title="Batalkan draft?"
          message="Semua barang di keranjang akan dibuang. Belum ada transaksi yang tersimpan."
          confirmLabel="Ya, batalkan draft"
          cancelLabel="Kembali ke keranjang"
          destructive
          onConfirm={confirmCancelDraft}
          onCancel={closeCancelDialog}
        />
      )}

      {phase.kind === "payment" && (
        <div className="dialog-backdrop">
          <div className="dialog cashier-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title">
            <h2 id="payment-title" className="dialog__title">
              {paymentIsQris ? "Konfirmasi QRIS manual" : "Konfirmasi pembayaran tunai"}
            </h2>
            <p className="cashier-modal__amount-box" style={{ margin: "0 0 14px" }}>
              <span>Total:</span>
              <MoneyText className="money--total" amountRp={phase.attempt.quote.totalRp} />
            </p>
            <p style={{ margin: "0 0 8px" }}>
              <span className="cashier-chip cashier-chip--warning">
                {paymentIsQris ? "PENDING · Menunggu verifikasi kasir — belum ada penjualan" : "PENDING - belum ada penjualan"}
              </span>
            </p>
            <p className="muted" role="note" style={{ margin: "0 0 10px", fontSize: "12.5px" }}>
              {paymentIsQris
                ? "Pemeriksaan metode: pastikan pelanggan membayar lewat QRIS merchant, bukan uang tunai."
                : "Pemeriksaan metode: pastikan pelanggan membayar tunai langsung, bukan transfer QRIS."}
            </p>

            {paymentIsQris ? (
              <div className="qris-panel">
                {priorQrisConfirmation?.method === "QRIS_MANUAL" && (
                  <p className="muted">
                    Transfer QRIS sebelumnya <MoneyText amountRp={priorQrisConfirmation.confirmedAmountRp} />{" "}
                    (ref. {priorQrisConfirmation.evidenceRef ?? "—"}) masih perlu direkonsiliasi.
                    Tentukan apakah transfer itu menyelesaikan quote ini sebelum mengirim transfer baru.
                  </p>
                )}
                {priorQrisConfirmation?.method === "QRIS_MANUAL" && (
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={priorQrisReconciled}
                      onChange={(event) => setPriorQrisReconciled(event.target.checked)}
                    />
                    Transfer lama tidak dipakai untuk quote ini; sudah saya cocokkan dengan aplikasi merchant
                  </label>
                )}
                <p className="muted" style={{ fontSize: "12.5px" }}>
                  Buka aplikasi merchant di luar POS. Periksa transaksi berhasil dan nominalnya
                  sebelum mencentang. POS tidak menerima notifikasi bank dan tidak otomatis lunas.
                </p>
                {paymentError && (
                  <p className="field-error" role="alert">{paymentError}</p>
                )}
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={merchantConfirmed}
                    onChange={(event) => {
                      setMerchantConfirmed(event.target.checked);
                      setPaymentError(null);
                    }}
                  />
                  Saya sudah memeriksa transaksi di aplikasi merchant sesuai total{" "}
                  <MoneyText amountRp={phase.attempt.quote.totalRp} />
                </label>
                <label htmlFor={`${cashInputId}-ref`} className="field-label">
                  Referensi bukti (opsional)
                </label>
                <input
                  id={`${cashInputId}-ref`}
                  className="input"
                  type="text"
                  maxLength={120}
                  value={evidenceRefInput}
                  onChange={(event) => setEvidenceRefInput(event.target.value)}
                  placeholder="Mis. ID transaksi di aplikasi merchant"
                />
              </div>
            ) : (
              <>
                {paymentError && (
                  <p className="field-error" role="alert">{paymentError}</p>
                )}
                <label htmlFor={cashInputId} className="field-label">Uang diterima (Rp)</label>
                <input
                  id={cashInputId}
                  ref={cashInputRef}
                  className="input"
                  type="text"
                  inputMode="numeric"
                  value={cashInput.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
                  onChange={(event) => {
                    setCashInput(event.target.value.replace(/\./g, ""));
                    setPaymentError(null);
                  }}
                  aria-describedby="change-info"
                />
                <div className="cashier-quick-grid" aria-label="Nominal tunai cepat">
                  <Button variant="secondary" onClick={() => setCashInput(String(phase.attempt.quote.totalRp))}>
                    Uang pas
                  </Button>
                  {[10000, 20000, 50000, 100000].map((amount) => (
                    <Button key={amount} variant="secondary" onClick={() => setCashInput(String(amount))}>
                      {amount.toLocaleString("id-ID")}
                    </Button>
                  ))}
                </div>
                <p
                  id="change-info"
                  style={{ margin: "12px 0 0" }}
                  className={
                    cashValue !== null && cashValue < phase.attempt.quote.totalRp
                      ? "cashier-change-box cashier-change-box--short"
                      : "cashier-change-box cashier-change-box--ok"
                  }
                >
                  {cashValue !== null && cashValue < phase.attempt.quote.totalRp
                    ? "Kurang bayar:"
                    : cashValue === phase.attempt.quote.totalRp
                      ? "Uang pas · Kembalian:"
                      : "Kembalian:"}{" "}
                  <strong>
                    <MoneyText
                      amountRp={
                        cashValue !== null && cashValue < phase.attempt.quote.totalRp
                          ? phase.attempt.quote.totalRp - cashValue
                          : quoteChangeRp
                      }
                    />
                  </strong>
                </p>
              </>
            )}

            <div className="cashier-items-summary">
              <button
                type="button"
                className="cashier-items-summary__toggle"
                onClick={() => setShowModalItems((prev) => !prev)}
                aria-expanded={showModalItems}
              >
                <span>Rincian barang ({phase.attempt.quote.items.length} item)</span>
                {showModalItems ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
              </button>
              {showModalItems && (
                <ul className="cashier-items-summary__list">
                  {phase.attempt.quote.items.map((item) => (
                    <li key={item.productId}>
                      <span>{item.name} ({item.quantity} × <MoneyText amountRp={item.unitPriceRp} />)</span>
                      <strong><MoneyText amountRp={item.lineTotalRp} /></strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p className="muted" style={{ fontSize: "11.5px", marginTop: "10px", marginBottom: 0 }}>
              Jangan ulangi pembayaran fisik jika respons lambat.
            </p>
            <div className="dialog__actions">
              <Button variant="secondary" onClick={closePayment}>Batal</Button>
              <Button
                variant="primary"
                disabled={!canCommitPayment}
                onClick={() => void confirmCommit()}
              >
                {paymentIsQris ? "Konfirmasi Lunas" : "Ya, simpan pembayaran"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {phase.kind === "priceChanged" && (
        <div className="dialog-backdrop">
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="price-title">
            <h2 id="price-title" className="dialog__title">Harga berubah — setujui ulang</h2>
            <p>
              Total sebelumnya <MoneyText amountRp={phase.previousTotalRp} /> berubah menjadi{" "}
              <strong><MoneyText amountRp={phase.attempt.quote.totalRp} /></strong>. Tidak ada penjualan yang tersimpan.
            </p>
            <ul className="catalog-list">
              {phase.attempt.quote.items.map((item) => (
                <li key={item.productId}>
                  {item.sku} · {item.quantity} × <MoneyText amountRp={item.unitPriceRp} />
                </li>
              ))}
            </ul>
            {priorQrisConfirmation?.method === "QRIS_MANUAL" && (
              <div className="qris-prior">
                <p>
                  Transfer QRIS lama <MoneyText amountRp={priorQrisConfirmation.confirmedAmountRp} />{" "}
                  dengan referensi <code>{priorQrisConfirmation.evidenceRef ?? "—"}</code> tidak dipakai
                  untuk quote baru. Rekonsiliasi transfer itu sebelum melanjutkan.
                </p>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={priorQrisReconciled}
                    onChange={(event) => setPriorQrisReconciled(event.target.checked)}
                  />
                  Saya sudah memeriksa dan menyesuaikan transfer QRIS lama di aplikasi merchant
                </label>
              </div>
            )}
            <div className="dialog__actions">
              <Button variant="secondary" onClick={rejectRevisedQuote}>Tolak dan kembali</Button>
              <Button
                variant="primary"
                disabled={priorQrisConfirmation?.method === "QRIS_MANUAL" && !priorQrisReconciled}
                onClick={() => {
                  setCashInput("");
                  setMerchantConfirmed(false);
                  setEvidenceRefInput("");
                  setPhase({ kind: "payment", attempt: phase.attempt });
                }}
              >
                Setuju harga baru
              </Button>
            </div>
          </div>
        </div>
      )}

      {phase.kind === "recoveryError" && (
        <div className="dialog-backdrop"><div className="dialog" role="alertdialog" aria-label="Pemulihan memerlukan rekonsiliasi">
          <h2>Pemulihan memerlukan rekonsiliasi</h2>
          <p>Data upaya lokal tidak dapat dibaca. Jangan bayar ulang; periksa transaksi tersimpan dan bukti pembayaran fisik bersama penanggung jawab.</p>
        </div></div>
      )}
      {phase.kind === "timeout" && (
        <div className="dialog-backdrop">
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="timeout-title">
            <h2 id="timeout-title" className="dialog__title">Status pembayaran belum diketahui</h2>
            <p>{MSG_TIMEOUT}</p>
            <p className="muted">
              Status pembayaran belum diketahui ·{" "}
              {phase.attempt.quote.payment.method === "QRIS_MANUAL"
                ? "nominal merchant"
                : "uang diterima"}{" "}
              <MoneyText amountRp={phase.cashReceivedRp} /> · total{" "}
              <MoneyText amountRp={phase.attempt.quote.totalRp} />.
            </p>
            {phase.noReplay && (
              <p className="field-error" role="alert">
                Upaya ini tidak boleh disimpan ulang. Periksa aplikasi merchant dan status
                tersimpan; bila transfer berhasil tanpa penjualan, catat untuk rekonsiliasi
                pengelola sebelum membuat transaksi baru.
              </p>
            )}
            {phase.known !== undefined && (
              <p className="field-error" role="alert">
                {phase.known === "PREPARED"
                  ? phase.attempt.quote.payment.method === "QRIS_MANUAL"
                    ? "Status: PENDING — belum ada penjualan. Periksa dulu aplikasi merchant; jangan minta bayar ulang."
                    : "Status: PREPARED (belum ada penjualan)."
                  : "Status: ABANDONED (upaya dibatalkan)."}
              </p>
            )}
            <div className="dialog__actions">
              <Button variant="secondary" disabled={isCheckingStatus || isRetryingReplacement} onClick={() => void checkAttemptStatus()}>
                {isCheckingStatus ? "Mengecek…" : "Cek status upaya"}
              </Button>
              {phase.known === "PREPARED" && canResumeTimeout && !phase.noReplay && (
                <Button
                  variant="primary"
                  disabled={isCheckingStatus || isRetryingReplacement}
                  onClick={() => void resumeSameAttempt(
                    phase.attempt,
                    timeoutConfirmation as PaymentConfirmation,
                  )}
                >
                  Lanjutkan penyimpanan ini
                </Button>
              )}
              {phase.known === "PREPARED" && !canResumeTimeout && !phase.noReplay && (
                <p className="field-error" role="alert">
                  Konfirmasi QRIS belum tersimpan. Periksa aplikasi merchant dan status upaya di
                  backend; jangan minta transfer baru tanpa rekonsiliasi.
                </p>
              )}
              {phase.replacementReason !== undefined && (
                <Button
                  variant="primary"
                  disabled={isRetryingReplacement || isCheckingStatus}
                  onClick={() => void retryValidationWithNewAttempt(
                    phase.attempt,
                    phase.paymentConfirmation ?? {
                      method: "CASH",
                      cashReceivedRp: phase.cashReceivedRp,
                    },
                    phase.replacementReason as string,
                  )}
                >
                  Coba upaya pengganti
                </Button>
              )}
              {phase.noReplay && (
                <Button variant="secondary" disabled={isCheckingStatus || isRetryingReplacement} onClick={startNewDraft}>
                  Selesai rekonsiliasi, draft baru
                </Button>
              )}
              {phase.known === "ABANDONED" && (
                <Button variant="primary" disabled={isCheckingStatus || isRetryingReplacement} onClick={startNewDraft}>Buat draft baru</Button>
              )}
            </div>
          </div>
        </div>
      )}

      {phase.kind === "committing" && (
        <div className="dialog-backdrop">
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="committing-title">
            <h2 id="committing-title" className="dialog__title">Menyimpan transaksi…</h2>
            <p className="muted">Jangan tutup jendela atau bayar ulang. Upaya sedang diproses backend.</p>
          </div>
        </div>
      )}

      {phase.kind === "success" && (
        <div className="dialog-backdrop">
          <div className="dialog cashier-modal cashier-modal--wide dialog--receipt" role="dialog" aria-modal="true" aria-labelledby="success-title">
            <h2 id="success-title" className="dialog__title" style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--color-primary-dark)" }}>
              <IconCheckCircle size={20} /> Transaksi tersimpan
            </h2>
            <div className="dialog__body">
              <div className="cashier-modal__amount-box">
                <span>
                  Nomor penjualan <strong>{phase.result.saleNo}</strong> · {phase.result.status}
                </span>
                <MoneyText amountRp={phase.result.totalRp} />
              </div>
              {phase.result.payment.method === "QRIS_MANUAL" ? (
                <>
                  <p style={{ margin: "0 0 8px" }}>
                    <span className="cashier-chip cashier-chip--success">TERVERIFIKASI</span>{" "}
                    Pembayaran QRIS manual.
                  </p>
                  {phase.result.qrisVerification?.status === "verified" && (
                    <p className="muted" style={{ fontSize: "12.5px" }}>
                      Diverifikasi kasir #{phase.result.qrisVerification.verifiedBy} pada{" "}
                      {formatShiftTime(phase.result.qrisVerification.verifiedAtMs)} oleh backend. QRIS tidak masuk kas fisik.
                    </p>
                  )}
                </>
              ) : (
                <p style={{ margin: "0 0 10px" }}>
                  Uang diterima <strong><MoneyText amountRp={phase.result.payment.cashReceivedRp} /></strong> · Kembalian{" "}
                  <strong><MoneyText amountRp={phase.result.payment.changeRp} /></strong>.
                </p>
              )}
              {pointsNotice && (
                <p className="cashier-chip cashier-chip--success" role="status" style={{ marginBottom: "10px" }}>
                  {pointsNotice}
                </p>
              )}
              <ReceiptPanel
                dataSource={dataSource}
                saleId={phase.result.saleId}
                onSessionExpired={onSessionExpired}
                autoLoad
                collapsiblePreview
              />
            </div>
            <div className="dialog__actions dialog__actions--sticky">
              <Button variant="primary" onClick={() => { const failedKey = removeRecovery(); openNextRecovery(failedKey ?? undefined); }}>
                Transaksi baru
              </Button>
            </div>
          </div>
        </div>
      )}

      {hasCandidatePaymentControls && (
        <section
          aria-label="Opsi pembayaran kandidat V2-WP-028"
          style={{
            marginTop: "16px",
            padding: "14px",
            border: "1px solid var(--color-border)",
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "15px" }}>
              Opsi Pembayaran Kandidat (V2-WP-028 — Sandbox)
            </h2>
            <p className="muted" style={{ margin: "4px 0 0", fontSize: "12.5px" }}>
              Status kandidat (BIZ-01/25 PENDING). Total final diverifikasi backend V2-WP-027; jangan commit bila status verifikasi masih UNKNOWN.
            </p>
          </div>

          {dataSource.commitSplitCheckout && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h3 style={{ margin: 0, fontSize: "14px" }}>Split Payment: CASH + QRIS_MANUAL</h3>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                <div>
                  <label className="field-label" htmlFor="split-cash-amt">Porsi Tunai (Rp)</label>
                  <input
                    id="split-cash-amt"
                    className="input"
                    inputMode="numeric"
                    value={splitCashAmt}
                    disabled={splitBusy}
                    onChange={(e) => setSplitCashAmt(e.target.value)}
                    placeholder="Mis. 10000"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="split-cash-recv">Tunai Diterima (Rp)</label>
                  <input
                    id="split-cash-recv"
                    className="input"
                    inputMode="numeric"
                    value={splitCashReceived}
                    disabled={splitBusy}
                    onChange={(e) => setSplitCashReceived(e.target.value)}
                    placeholder="Mis. 20000"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="split-qris-amt">Porsi QRIS (Rp)</label>
                  <input
                    id="split-qris-amt"
                    className="input"
                    inputMode="numeric"
                    value={splitQrisAmt}
                    disabled={splitBusy}
                    onChange={(e) => setSplitQrisAmt(e.target.value)}
                    placeholder="Mis. 15000"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="split-qris-ref">Ref QRIS (opsional)</label>
                  <input
                    id="split-qris-ref"
                    className="input"
                    value={splitQrisRef}
                    disabled={splitBusy}
                    onChange={(e) => setSplitQrisRef(e.target.value)}
                    placeholder="REF-QRIS"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="split-qris-status">Status Verifikasi QRIS</label>
                  <select
                    id="split-qris-status"
                    className="input"
                    value={splitQrisStatus}
                    disabled={splitBusy}
                    onChange={(e) => setSplitQrisStatus(e.target.value as ExternalPaymentStatus)}
                  >
                    <option value="UNKNOWN">UNKNOWN (belum pasti)</option>
                    <option value="FAILED">FAILED (gagal)</option>
                    <option value="SUCCEEDED">SUCCEEDED (terverifikasi)</option>
                  </select>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  disabled={splitBusy || splitCorrupt || (!pendingSplitUncertain && (!shift || lines.length === 0 || splitQrisStatus !== "SUCCEEDED"))}
                  onClick={() => void handleCommitSplitCandidate()}
                >
                  {splitBusy ? "Menyimpan…" : "Simpan Split CASH+QRIS"}
                </Button>
              </div>
              {splitQrisStatus !== "SUCCEEDED" && (
                <p className="field-error" role="alert" style={{ margin: 0 }}>
                  Status QRIS masih {splitQrisStatus} — commit split dinonaktifkan. Pastikan hasil pembayaran sebelum melanjutkan.
                </p>
              )}
              {splitMessage && <p role="status" className="status status--info" style={{ margin: 0 }}>{splitMessage}</p>}
            </div>
          )}

          {dataSource.validateEdcManualPayment && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
              <h3 style={{ margin: 0, fontSize: "14px" }}>Validasi EDC Manual (tanpa PAN/PIN)</h3>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                <div>
                  <label className="field-label" htmlFor="edc-amt">Nominal EDC (Rp)</label>
                  <input
                    id="edc-amt"
                    className="input"
                    inputMode="numeric"
                    value={edcAmt}
                    disabled={edcBusy}
                    onChange={(e) => setEdcAmt(e.target.value)}
                    placeholder="Mis. 25000"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="edc-ref">Referensi EDC</label>
                  <input
                    id="edc-ref"
                    className="input"
                    value={edcRef}
                    disabled={edcBusy}
                    onChange={(e) => setEdcRef(e.target.value)}
                    placeholder="EDC-2026-0001"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="edc-status">Status Verifikasi EDC</label>
                  <select
                    id="edc-status"
                    className="input"
                    value={edcStatus}
                    disabled={edcBusy}
                    onChange={(e) => setEdcStatus(e.target.value as ExternalPaymentStatus)}
                  >
                    <option value="UNKNOWN">UNKNOWN (belum pasti)</option>
                    <option value="FAILED">FAILED (gagal)</option>
                    <option value="SUCCEEDED">SUCCEEDED (terverifikasi)</option>
                  </select>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={edcBusy || edcStatus !== "SUCCEEDED"}
                  onClick={() => void handleValidateEdcCandidate()}
                >
                  {edcBusy ? "Memvalidasi…" : "Catat Validasi EDC Manual"}
                </Button>
              </div>
              {edcStatus !== "SUCCEEDED" && (
                <p className="field-error" role="alert" style={{ margin: 0 }}>
                  Status EDC masih {edcStatus} — tombol validasi dinonaktifkan.
                </p>
              )}
              {edcMessage && <p role="status" className="status status--info" style={{ margin: 0 }}>{edcMessage}</p>}
            </div>
          )}
        </section>
      )}

      {dataSource.candidateMemberEnabled === true && dataSource.lookupMembers && (
        <section
          aria-label="Lookup member kandidat V2-WP-031"
          style={{
            marginTop: "16px",
            padding: "14px",
            border: "1px solid var(--color-border)",
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <h2 style={{ margin: 0, fontSize: "15px" }}>Identifikasi Member (Kandidat V2-WP-031 · Terintegrasi)</h2>
            <span className="cashier-chip cashier-chip--warning">SEBAGIAN · BIZ-12..16 PENDING</span>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: "12.5px" }}>
            Cari member berdasarkan kode persis (nol awal dipertahankan) atau nama tanpa membuka tab baru. Nama sama dipilih eksplisit.
          </p>
          <form
            onSubmit={(e) => void handleLookupMembers(e)}
            style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}
          >
            <div>
              <label className="field-label" htmlFor="cashier-member-mode">Mode</label>
              <select
                id="cashier-member-mode"
                className="input"
                value={memberLookupMode}
                onChange={(e) => setMemberLookupMode(e.target.value as "q" | "code")}
                disabled={memberLookupBusy}
              >
                <option value="q">Nama</option>
                <option value="code">Kode (nol awal)</option>
              </select>
            </div>
            <div style={{ flex: "1 1 200px" }}>
              <label className="field-label" htmlFor="cashier-member-query">Cari Member</label>
              <input
                id="cashier-member-query"
                className="input"
                value={memberLookupInput}
                onChange={(e) => setMemberLookupInput(e.target.value)}
                placeholder={memberLookupMode === "code" ? "Mis. 00123" : "Mis. Budi"}
                disabled={memberLookupBusy}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={memberLookupBusy}>
              {memberLookupBusy ? "Mencari…" : "Cari Member"}
            </Button>
          </form>

          {memberLookupError && <p className="field-error" role="alert" style={{ margin: 0 }}>{memberLookupError}</p>}
          {memberCreditError && <p className="field-error" role="alert" style={{ margin: 0 }}>{memberCreditError}</p>}
          {memberCreditMessage && (
            <p className="status status--info" role="status" style={{ margin: 0 }}>
              {memberCreditMessage}
            </p>
          )}
          {selectedMember && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <span className="cashier-chip cashier-chip--success">
                Dipilih: #{selectedMember.id} · {selectedMember.memberCode} · {selectedMember.fullName} ({selectedMember.memberGroup})
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={memberCreditBusy || memberActionBusy}
                onClick={() => {
                  memberSelectSeqRef.current += 1;
                  resetMemberFinanceState();
                  setSelectedMember(null);
                  setMemberCreditMessage(null);
                  setMemberCreditError(null);
                  setMemberCreditBusy(false);
                }}
              >
                Lepas Member
              </Button>
            </div>
          )}

          {memberLookupSearched && !memberLookupBusy && memberLookupResults.length === 0 && !memberLookupError && (
            <p className="muted" style={{ margin: 0 }}>Tidak ada member yang cocok.</p>
          )}

          {memberLookupResults.length > 0 && (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
              {memberLookupResults.map((member) => {
                const blocked = !member.active;
                return (
                  <li
                    key={member.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 10px",
                      border: "1px solid var(--color-border)",
                      borderRadius: "6px",
                    }}
                  >
                    <div>
                      <strong>{member.fullName}</strong>{" "}
                      <span className="muted">(#{member.id} · <code>{member.memberCode}</code> · {member.memberGroup})</span>{" "}
                      {!member.active && <span className="cashier-chip cashier-chip--warning">Nonaktif</span>}
                      {member.active && !member.creditEligible && (
                        <span className="cashier-chip cashier-chip--neutral">Belum layak kredit</span>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={blocked || memberCreditBusy || memberActionBusy}
                      onClick={() => void handleSelectMemberCandidate(member)}
                    >
                      {blocked ? "Tidak layak" : "Pilih Member"}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {dataSource.candidateMemberEnabled === true &&
        !selectedMember &&
        (memberFinanceError || memberFinanceMessage) && (
          <section
            aria-label="Umpan balik pemulihan checkout member"
            style={{
              marginTop: "16px",
              padding: "12px 14px",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {memberFinanceError && (
              <p className="field-error" role="alert" style={{ margin: 0 }}>
                {memberFinanceError}
              </p>
            )}
            {memberFinanceMessage && (
              <p className="status status--info" role="status" style={{ margin: 0 }}>
                {memberFinanceMessage}
              </p>
            )}
          </section>
        )}

      {dataSource.candidateMemberEnabled === true && pendingMemberCheckout && (
        <section
          aria-label="Pemulihan checkout member tertunda"
          style={{
            marginTop: "16px",
            padding: "14px",
            border: "2px solid var(--color-warning, #b45309)",
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "15px" }}>
            Pemulihan Checkout Member Tertunda ({pendingMemberCheckout.kind === "ALLOCATION" ? "Alokasi Bulanan" : "Kredit Member"})
          </h2>
          <p className="muted" style={{ margin: 0, fontSize: "12.5px" }}>
            Member tersimpan: #{pendingMemberCheckout.submittedMember.id} —{" "}
            {pendingMemberCheckout.submittedMember.memberCode} — {pendingMemberCheckout.submittedMember.fullName} ·
            Periode {pendingMemberCheckout.payload.periodKey} · Total keranjang{" "}
            <MoneyText amountRp={pendingMemberCheckout.payload.approvedTotalRp} /> ·{" "}
            {pendingMemberCheckout.kind === "ALLOCATION" ? (
              <>
                Alokasi <MoneyText amountRp={pendingMemberCheckout.payload.allocationAmountRp} />
              </>
            ) : (
              <>
                Kredit <MoneyText amountRp={pendingMemberCheckout.payload.creditAmountRp} />
              </>
            )}{" "}
            · Kunci <code>{pendingMemberCheckout.payload.attemptKey}</code>
          </p>
          <div>
            <Button
              type="button"
              variant="primary"
              disabled={memberActionBusy}
              onClick={() => void retryPendingMemberCheckout()}
            >
              {memberActionBusy ? "Memproses Pemulihan…" : "Ulangi Pemulihan Checkout"}
            </Button>
          </div>
        </section>
      )}

      {dataSource.candidateMemberEnabled === true &&
        selectedMember &&
        (dataSource.getAllocationBalance ||
          dataSource.getBillingStatement ||
          dataSource.commitAllocationCheckout ||
          dataSource.commitCreditCheckout ||
          dataSource.repayReceivable) && (
          <section
            aria-label="Operasional member kandidat V2-WP-034"
            style={{
              marginTop: "16px",
              padding: "14px",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <h2 style={{ margin: 0, fontSize: "15px" }}>
                Operasional Alokasi, Piutang &amp; Pelunasan Member (Kandidat V2-WP-034 — Sandbox)
              </h2>
              <span className="cashier-chip cashier-chip--warning">SEBAGIAN — BIZ-12..16 PENDING</span>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: "12.5px" }}>
              Member: #{selectedMember.id} — {selectedMember.memberCode} — {selectedMember.fullName}. Periode diisi eksplisit; tidak ada reset/rollover otomatis. Alokasi bulanan dan piutang kredit dicatat terpisah dari kas.
            </p>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
              <div>
                <label className="field-label" htmlFor="cashier-member-period">
                  Periode (YYYY-MM)
                </label>
                <input
                  id="cashier-member-period"
                  className="input"
                  value={memberPeriodKey}
                  onChange={(event) => {
                    memberFinanceSeqRef.current += 1;
                    memberPeriodKeyRef.current = event.target.value;
                    setMemberPeriodKey(event.target.value);
                    setAllocationBalance(null);
                    setMemberStatement(null);
                    setMemberFundingProof(null);
                    setMemberFinanceError(null);
                    setMemberFinanceMessage(null);
                  }}
                  placeholder="Mis. 2026-12"
                  disabled={memberFinanceBusy || memberActionBusy}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                disabled={memberFinanceBusy || memberActionBusy || !isExplicitPeriodKey(memberPeriodKey)}
                onClick={() => void handleLoadMemberFinance()}
              >
                {memberFinanceBusy ? "Memuat…" : "Muat Saldo & Tagihan"}
              </Button>
            </div>

            {memberFinanceError && (
              <p className="field-error" role="alert" style={{ margin: 0 }}>
                {memberFinanceError}
              </p>
            )}
            {memberFinanceMessage && (
              <p className="status status--info" role="status" style={{ margin: 0 }}>
                {memberFinanceMessage}
              </p>
            )}

            {allocationBalance && (
              <div
                aria-label="Saldo alokasi bulanan member"
                style={{ padding: "10px", border: "1px solid var(--color-border)", borderRadius: "6px" }}
              >
                <h3 style={{ margin: "0 0 4px", fontSize: "14px" }}>
                  Alokasi Bulanan — {allocationBalance.periodKey} (bukan piutang)
                </h3>
                <p style={{ margin: "0 0 4px" }}>
                  Saldo alokasi: <MoneyText amountRp={allocationBalance.balanceRp} /> · Top-up{" "}
                  <MoneyText amountRp={allocationBalance.topUpTotalRp} /> · Debit{" "}
                  <MoneyText amountRp={allocationBalance.debitTotalRp} />
                </p>
                <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
                  Alokasi tidak membuat piutang (receivableCreated=false) dan tidak sama dengan pelunasan piutang kas.
                </p>
              </div>
            )}

            {memberStatement && (
              <div
                aria-label="Ringkasan piutang kredit member"
                style={{ padding: "10px", border: "1px solid var(--color-border)", borderRadius: "6px" }}
              >
                <h3 style={{ margin: "0 0 4px", fontSize: "14px" }}>
                  Piutang Kredit — {memberStatement.periodKey} (bukan kas masuk)
                </h3>
                <p style={{ margin: "0 0 4px" }}>
                  Sisa piutang: <strong data-testid="cashier-outstanding"><MoneyText amountRp={memberStatement.outstandingRp} /></strong>{" "}
                  · Kredit <MoneyText amountRp={memberStatement.creditTotalRp} /> · Pelunasan{" "}
                  <MoneyText amountRp={memberStatement.repaymentTotalRp} /> · Potongan gaji{" "}
                  <MoneyText amountRp={memberStatement.salaryDeductionTotalRp} /> · Kas masuk pelunasan{" "}
                  <MoneyText amountRp={memberStatement.cashRepaidRp} />
                </p>
              </div>
            )}

            {memberHistory && (
              <div
                aria-label="Riwayat transaksi member"
                style={{ padding: "10px", border: "1px solid var(--color-border)", borderRadius: "6px" }}
              >
                <h3 style={{ margin: "0 0 4px", fontSize: "14px" }}>Riwayat Transaksi Member</h3>
                <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
                  {memberHistory.sales.length} penjualan · {memberHistory.allocations.length} mutasi alokasi ·{" "}
                  {memberHistory.receivables.length} mutasi piutang
                </p>
                {memberHistory.sales.length > 0 && (
                  <ul style={{ margin: "6px 0 0", paddingLeft: "18px", fontSize: "12px" }}>
                    {memberHistory.sales.map((sale) => (
                      <li key={sale.saleId}>
                        <code>{sale.saleNo}</code> — {sale.fundingType === "ALLOCATION" ? "Alokasi (bukan piutang)" : "Kredit (piutang, bukan kas)"} —{" "}
                        <MoneyText amountRp={sale.totalRp} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {dataSource.commitAllocationCheckout && (
              <div
                aria-label="Checkout alokasi member"
                style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}
              >
                <h3 style={{ margin: 0, fontSize: "14px" }}>Checkout Alokasi Bulanan (KASIR)</h3>
                <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
                  Total keranjang: <MoneyText amountRp={cartTotalRp(lines)} />. Debit alokasi dicatat terpisah dan tidak membuat piutang.
                </p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div>
                    <label className="field-label" htmlFor="cashier-allocation-amount">
                      Nominal alokasi (Rp)
                    </label>
                    <input
                      id="cashier-allocation-amount"
                      className="input"
                      inputMode="numeric"
                      value={allocationCheckoutAmount}
                      disabled={memberActionBusy}
                      onChange={(event) => setAllocationCheckoutAmount(event.target.value)}
                      placeholder="Mis. 10000"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="cashier-allocation-cash">
                      Uang tunai diterima (Rp)
                    </label>
                    <input
                      id="cashier-allocation-cash"
                      className="input"
                      inputMode="numeric"
                      value={allocationCashReceived}
                      disabled={memberActionBusy}
                      onChange={(event) => setAllocationCashReceived(event.target.value)}
                      placeholder="Isi bila ada sisa tunai"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={memberActionBusy || pendingMemberCheckout !== null || lines.length === 0 || !shift}
                    onClick={() => void handleAllocationCheckout()}
                  >
                    {memberActionBusy ? "Memproses…" : "Commit Checkout Alokasi"}
                  </Button>
                </div>
              </div>
            )}

            {dataSource.commitCreditCheckout && (
              <div
                aria-label="Checkout kredit member"
                style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}
              >
                <h3 style={{ margin: 0, fontSize: "14px" }}>Checkout Kredit Member (KASIR)</h3>
                <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
                  Porsi kredit menjadi piutang member dan bukan kas masuk (cashInflowFromCreditRp=0).
                </p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div>
                    <label className="field-label" htmlFor="cashier-credit-amount">
                      Nominal kredit (Rp)
                    </label>
                    <input
                      id="cashier-credit-amount"
                      className="input"
                      inputMode="numeric"
                      value={creditCheckoutAmount}
                      disabled={memberActionBusy}
                      onChange={(event) => setCreditCheckoutAmount(event.target.value)}
                      placeholder="Mis. 10000"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="cashier-credit-cash">
                      Uang tunai diterima (Rp)
                    </label>
                    <input
                      id="cashier-credit-cash"
                      className="input"
                      inputMode="numeric"
                      value={creditCashReceived}
                      disabled={memberActionBusy}
                      onChange={(event) => setCreditCashReceived(event.target.value)}
                      placeholder="Isi bila ada sisa tunai"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={memberActionBusy || pendingMemberCheckout !== null || lines.length === 0 || !shift || !selectedMember.creditEligible}
                    onClick={() => void handleCreditCheckout()}
                  >
                    {memberActionBusy ? "Memproses…" : "Commit Checkout Kredit"}
                  </Button>
                </div>
              </div>
            )}

            {dataSource.repayReceivable && (
              <div
                aria-label="Pelunasan piutang tunai member"
                style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}
              >
                <h3 style={{ margin: 0, fontSize: "14px" }}>Pelunasan Piutang Tunai (KASIR — kas masuk laci shift)</h3>
                <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
                  {memberStatement
                    ? `Sisa piutang periode ${memberStatement.periodKey}: Rp${memberStatement.outstandingRp.toLocaleString("id-ID")}. Nominal tidak boleh melebihi sisa piutang.`
                    : "Muat saldo & tagihan periode terlebih dahulu agar sisa piutang diketahui."}
                </p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div>
                    <label className="field-label" htmlFor="cashier-repayment-amount">
                      Nominal pelunasan tunai (Rp)
                    </label>
                    <input
                      id="cashier-repayment-amount"
                      className="input"
                      inputMode="numeric"
                      value={repaymentAmount}
                      disabled={memberActionBusy}
                      onChange={(event) => setRepaymentAmount(event.target.value)}
                      placeholder="Mis. 5000"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={
                      memberActionBusy ||
                      !shift ||
                      !memberStatement ||
                      memberStatement.periodKey !== memberPeriodKey.trim() ||
                      memberStatement.outstandingRp <= 0 ||
                      parsedCashRepaymentRp === null ||
                      parsedCashRepaymentRp <= 0 ||
                      repaymentOverpay
                    }
                    onClick={() => void handleCashReceivableRepayment()}
                  >
                    {memberActionBusy ? "Memproses…" : "Catat Pelunasan Tunai"}
                  </Button>
                </div>
                {repaymentValidationError && (
                  <p className="field-error" role="alert" style={{ margin: 0 }}>
                    {repaymentValidationError}
                  </p>
                )}
              </div>
            )}

            {memberFundingProof && <MemberFundingProofNotice proof={memberFundingProof} />}
          </section>
        )}
    </div>
  );
}
