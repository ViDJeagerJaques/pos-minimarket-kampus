import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ApiError } from "./api/errors";
import type { PosDataSource, ReceiveGoodsInput, SessionUser } from "./api/types";
import { defaultPage, isPageAllowed, NAV_BY_ROLE, type PageId } from "./app/navigation";
import { AppShell } from "./components/AppShell";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { StatusMessage } from "./components/StatusMessage";
import type { CartLine } from "./domain/cart";
import { isUnresolvedReceipt, type ReceiptAttempt } from "./domain/receivingAttempt";
import { clearReceivingRecovery, hasCheckoutRecovery, hasPendingClose, loadReceivingRecovery, saveReceivingRecovery } from "./domain/shiftCloseRecovery";
import { AccountsPage } from "./pages/AccountsPage";
import { CashierPage } from "./pages/CashierPage";
import { CrewDashboardPage } from "./pages/CrewDashboardPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ForbiddenPage } from "./pages/ForbiddenPage";
import { InventoryViewPage } from "./pages/InventoryViewPage";
import { LoginPage } from "./pages/LoginPage";
import { MembersPage } from "./pages/MembersPage";
import { OpnameBatchPage } from "./pages/OpnameBatchPage";
import { PrinterPage } from "./pages/PrinterPage";
import { PricingPage } from "./pages/PricingPage";
import { PromoPage } from "./pages/PromoPage";
import { SetupAdminPage } from "./pages/SetupAdminPage";
import { StockAdjustmentPage } from "./pages/StockAdjustmentPage";
import { BackupPage } from "./pages/BackupPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { ProductsPage } from "./pages/ProductsPage";
import { ReceiptPage } from "./pages/ReceiptPage";
import { ReceivingPage } from "./pages/ReceivingPage";
import { ReportsPage } from "./pages/ReportsPage";
import { ShiftDemoPage } from "./pages/ShiftDemoPage";
import { SuppliersPage } from "./pages/SuppliersPage";
import { SyncPage } from "./pages/SyncPage";

interface AppProps {
  dataSource: PosDataSource;
  /** Dipanggil setelah logout untuk membersihkan state; default memuat ulang halaman. */
  onAfterLogout?: () => void;
}

const PAGE_LABEL: Record<PageId, string> = {
  cashier: "Kasir",
  history: "Riwayat/Struk",
  shift: "Shift",
  members: "Member",
  promo: "Promo Diskon",
  dashboard: "Dashboard",
  products: "Barang/Stok",
  "product-list": "Daftar Barang",
  categories: "Kategori",
  pricing: "Harga & Pajak",
  suppliers: "Supplier",
  receiving: "Penerimaan",
  "stock-adjustment": "Koreksi Stok",
  "opname-batch": "Opname & Batch",
  inventory: "Inventaris",
  reports: "Laporan",
  accounts: "Akun",
  sync: "Sinkronisasi",
  printer: "Printer",
  password: "Ganti Sandi",
  backup: "Cadangan Data",
};

const ROLE_LABEL = { ADMIN: "Admin", CASHIER: "Kasir", STOCK_CREW: "Kru Stok" } as const;

function newDraftId(): string {
  return globalThis.crypto.randomUUID();
}

export function App({ dataSource, onAfterLogout = () => window.location.reload() }: AppProps) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [page, setPage] = useState<PageId>("cashier");
  const [notice, setNotice] = useState<string | null>(null);
  const [closePending, setClosePending] = useState(false);
  // Upaya penerimaan dimiliki App agar tidak hilang saat halaman dibongkar.
  const [receiptAttempt, setReceiptAttemptState] = useState<ReceiptAttempt | null>(null);
  const receiptAttemptRef = useRef<ReceiptAttempt | null>(null);
  // Recovery terpisah per pemilik agar pergantian user tidak membuang upaya user lain.
  const recoveredReceiptRef = useRef(new Map<number, ReceiptAttempt>());
  const setReceiptAttempt = useCallback((next: ReceiptAttempt | null) => {
    receiptAttemptRef.current = next;
    setReceiptAttemptState(next);
  }, []);
  const hasUnresolvedReceipt = useCallback(() => {
    if (isUnresolvedReceipt(receiptAttemptRef.current)) return true;
    return Array.from(recoveredReceiptRef.current.values()).some((attempt) => isUnresolvedReceipt(attempt));
  }, []);
  // Draft keranjang disimpan di App agar tidak hilang saat berpindah halaman.
  const [draft, setDraft] = useState(() => ({ id: newDraftId(), lines: [] as CartLine[] }));
  const setDraftLines: Dispatch<SetStateAction<CartLine[]>> = (update) => {
    setDraft((current) => ({
      ...current,
      lines: typeof update === "function" ? update(current.lines) : update,
    }));
  };
  function restoreDraft(expectedId: string, lines: CartLine[]) {
    setDraft((current) => current.id === expectedId && current.lines.length === 0
      ? { ...current, lines }
      : current);
  }
  function consumeDraft(expectedId: string, soldProductIds: number[] | null) {
    setDraft((current) => {
      if (current.id !== expectedId) return current;
      const sold = soldProductIds === null ? null : new Set(soldProductIds);
      return { id: newDraftId(), lines: sold ? current.lines.filter((line) => !sold.has(line.productId)) : [] };
    });
  }
  const [sessionEpoch, setSessionEpoch] = useState(0);
  const sessionEpochRef = useRef(0);
  const shouldCheckBootstrap =
    dataSource.authMode !== "DEMO" && typeof dataSource.getBootstrapStatus === "function";
  const [needsSetup, setNeedsSetup] = useState(false);
  const [bootstrapState, setBootstrapState] = useState<"loading" | "ready" | "error">(shouldCheckBootstrap ? "loading" : "ready");
  const [bootstrapRetry, setBootstrapRetry] = useState(0);
  const [cashierShiftActive, setCashierShiftActive] = useState<boolean | null>(null);
  const cashierShiftEpochRef = useRef(0);
  const updateCashierShiftActive = useCallback((active: boolean) => {
    cashierShiftEpochRef.current += 1;
    setCashierShiftActive(active);
  }, []);

  useEffect(() => {
    const epoch = ++cashierShiftEpochRef.current;
    if (!user || user.role !== "CASHIER" || dataSource.authMode === "DEMO" || typeof dataSource.getCurrentShift !== "function") {
      setCashierShiftActive(null);
      return;
    }
    let active = true;
    dataSource
      .getCurrentShift()
      .then((res) => {
        if (!active || cashierShiftEpochRef.current !== epoch) return;
        setCashierShiftActive(res !== null);
      })
      .catch(() => {
        if (active && cashierShiftEpochRef.current === epoch) setCashierShiftActive(null);
      });
    return () => {
      active = false;
    };
  }, [dataSource, user]);

  useEffect(() => {
    if (
      user !== null ||
      !shouldCheckBootstrap ||
      typeof dataSource.getBootstrapStatus !== "function"
    ) {
      return;
    }
    let active = true;
    setBootstrapState("loading");
    dataSource
      .getBootstrapStatus()
      .then((status) => {
        if (!active) return;
        setNeedsSetup(status.needsSetup);
        setBootstrapState("ready");
      })
      .catch(() => {
        if (!active) return;
        setBootstrapState("error");
      });
    return () => {
      active = false;
    };
  }, [dataSource, shouldCheckBootstrap, user, bootstrapRetry]);

  const handleLoggedIn = useCallback((nextUser: SessionUser) => {
    cancelClosePrompt("operator berubah");
    const nextEpoch = sessionEpochRef.current + 1;
    sessionEpochRef.current = nextEpoch;
    setSessionEpoch(nextEpoch);
    setDraft({ id: newDraftId(), lines: [] });
    // Pulihkan hanya untuk user yang sama; user lain tidak boleh melihat upayanya.
    const recovered = recoveredReceiptRef.current.get(nextUser.userId);
    recoveredReceiptRef.current.delete(nextUser.userId);
    const stored = recovered ? null : loadReceivingRecovery(nextUser.userId);
    setReceiptAttempt(recovered ?? (stored ? {
      receiptKey: stored.receiptKey,
      payload: stored.payload as ReceiveGoodsInput,
      status: "UNKNOWN",
      result: null,
      error: null,
    } : null));
    if (stored) clearReceivingRecovery(nextUser.userId);
    setNotice(null);
    setUser(nextUser);
    const pending = nextUser.role === "CASHIER" && dataSource.authMode !== "DEMO" && hasPendingClose(nextUser.userId);
    setClosePending(pending);
    setPage(pending ? "shift" : defaultPage(nextUser.role));
  }, [dataSource]);

  const handleSessionExpired = useCallback(() => {
    if (sessionEpochRef.current !== sessionEpoch) {
      return;
    }
    cancelClosePrompt("sesi berakhir");
    const nextEpoch = sessionEpochRef.current + 1;
    sessionEpochRef.current = nextEpoch;
    setSessionEpoch(nextEpoch);
    setDraft({ id: newDraftId(), lines: [] });
    // Pertahankan kunci/payload PENDING maupun UNKNOWN untuk pemiliknya,
    // tetapi jangan tampilkan di UI saat sesi tidak terautentikasi.
    const current = receiptAttemptRef.current;
    if (current && isUnresolvedReceipt(current) && user) {
      recoveredReceiptRef.current.set(user.userId, { ...current, status: "UNKNOWN" });
    }
    setReceiptAttempt(null);
    setUser(null);
    setPage("cashier");
    setNotice("Sesi berakhir atau tidak lagi valid. Silakan masuk kembali.");
    // Bersihkan token di memori klien; kegagalan revoke server ditangani TTL backend.
    void dataSource.logout();
  }, [dataSource, sessionEpoch, setReceiptAttempt, user]);

  const submitReceipt = useCallback(
    async (payload: ReceiveGoodsInput) => {
      const current = receiptAttemptRef.current;
      if (current && current.status === "PENDING") return;
      const epoch = sessionEpochRef.current;
      const attempt: ReceiptAttempt = {
        receiptKey: payload.receiptKey,
        payload,
        status: "PENDING",
        result: null,
        error: null,
      };
      setReceiptAttempt(attempt);
      try {
        const result = await dataSource.receiveGoods(payload);
        if (epoch !== sessionEpochRef.current) return;
        setReceiptAttempt({ ...attempt, status: "COMMITTED", result, error: null });
      } catch (error) {
        if (epoch !== sessionEpochRef.current) return;
        if (error instanceof ApiError && error.isSessionExpired) {
          // Hasil 401 bisa saja terjadi setelah commit; simpan sebagai UNKNOWN
          // sebelum sesi dibersihkan agar same-user recovery menyimpan kuncinya.
          setReceiptAttempt({ ...attempt, status: "UNKNOWN", result: null, error: error.message });
          handleSessionExpired();
          return;
        }
        // DEMO_UNSUPPORTED adalah tolakan tegas: tidak ada penerimaan yang
        // disimpan, jadi draft boleh dikoreksi/dibatalkan (tidak dikunci).
        // Semua kegagalan lain tetap UNKNOWN dengan kunci/payload asli.
        const confirmedRejection =
          error instanceof ApiError && error.code === "DEMO_UNSUPPORTED";
        setReceiptAttempt({
          ...attempt,
          status: confirmedRejection ? "REJECTED" : "UNKNOWN",
          result: null,
          error: error instanceof ApiError ? error.message : "Penerimaan gagal disimpan.",
        });
      }
    },
    [dataSource, handleSessionExpired, setReceiptAttempt],
  );

  const retryReceipt = useCallback(() => {
    const current = receiptAttemptRef.current;
    // Retry memakai payload snapshot yang sama, bukan draft yang sudah diubah.
    if (current) void submitReceipt(current.payload);
  }, [submitReceipt]);

  const clearReceiptAttempt = useCallback(() => setReceiptAttempt(null), [setReceiptAttempt]);

  // V2-WP-053 — close guard renderer. Main process menanyakan keputusan ini
  // lewat IPC sebelum menutup jendela/menghentikan backend.
  type ClosePrompt = { title: string; message: string; confirmLabel: string; cancelLabel: string; reason: string };
  const [closeDialog, setCloseDialog] = useState<ClosePrompt | null>(null);
  const closeAttemptRef = useRef<number | null>(null);
  const closeDialogRef = useRef<ClosePrompt | null>(null);

  function closeBridge() {
    return (window as unknown as {
      POS_SPIKE?: {
        onRequestClose?: (cb: (attempt?: number) => void) => () => void;
        onCloseExpired?: (cb: () => void) => () => void;
        submitCloseDecision?: (decision: { allow: boolean; reason?: string; attempt?: number }) => Promise<unknown>;
      };
    }).POS_SPIKE;
  }

  function cancelClosePrompt(reason: string): void {
    if (!closeDialogRef.current) return;
    void closeBridge()?.submitCloseDecision?.({ allow: false, reason, attempt: closeAttemptRef.current ?? undefined });
    setCloseDialog(null);
    closeDialogRef.current = null;
    closeAttemptRef.current = null;
  }

  function answerClose(allow: boolean): void {
    const reason = allow ? closeDialog?.reason ?? "pengguna memilih tetap tutup" : "";
    if (allow && user && hasUnresolvedReceipt()) {
      const current = isUnresolvedReceipt(receiptAttemptRef.current) ? receiptAttemptRef.current : null;
      const stored = current ?? Array.from(recoveredReceiptRef.current.values()).find((attempt) => isUnresolvedReceipt(attempt));
      if (stored) saveReceivingRecovery(user.userId, stored.receiptKey, stored.payload);
    }
    setCloseDialog(null);
    closeDialogRef.current = null;
    void closeBridge()?.submitCloseDecision?.({ allow, reason, attempt: closeAttemptRef.current ?? undefined });
    closeAttemptRef.current = null;
  }

  function promptClose(prompt: ClosePrompt): void {
    if (!closeDialogRef.current) {
      closeDialogRef.current = prompt;
      setCloseDialog(prompt);
    }
  }

  useEffect(() => {
    closeDialogRef.current = closeDialog;
  }, [closeDialog]);

  function handleCloseRequest(attempt?: number): void {
    const bridge = closeBridge();
    if (!bridge?.submitCloseDecision || closeDialog) return;
    closeAttemptRef.current = attempt ?? null;
    if (hasUnresolvedReceipt()) {
      promptClose({
        title: "Penerimaan belum selesai",
        message: "Masih ada upaya penerimaan dengan hasil belum pasti. Jangan anggap berhasil maupun gagal; periksa status dengan kunci dan data yang sama setelah aplikasi dibuka lagi. Stok hanya berubah jika backend menyimpan commit.",
        confirmLabel: "Tetap tutup",
        cancelLabel: "Kembali ke penerimaan",
        reason: "penerimaan belum pasti",
      });
      return;
    }
    if (user && hasCheckoutRecovery(user.userId)) {
      promptClose({
        title: "Status pembayaran belum pasti",
        message: "Masih ada rekaman upaya checkout lokal. Tetap tutup hanya jika Anda akan memeriksa status transaksi tersimpan dan bukti pembayaran fisik setelah aplikasi dibuka lagi. Jangan mengulang pembayaran tanpa pemeriksaan.",
        confirmLabel: "Tetap tutup",
        cancelLabel: "Periksa dulu",
        reason: "checkout belum pasti",
      });
      return;
    }
    if (draft.lines.length > 0) {
      promptClose({
        title: "Transaksi belum selesai",
        message: `Keranjang berisi ${draft.lines.length} item dan belum dibayar. Menutup aplikasi TIDAK membuat penjualan, TIDAK memproses pembayaran, dan TIDAK menyimpan keranjang sebagai transaksi final.`,
        confirmLabel: "Tetap tutup",
        cancelLabel: "Lanjutkan transaksi",
        reason: "keranjang berisi",
      });
      return;
    }
    if (user && hasPendingClose(user.userId)) {
      promptClose({
        title: "Penutupan shift tertunda",
        message: "Masih ada penutupan shift yang belum selesai. Aplikasi tidak akan menutup shift atau membuat setoran otomatis; rekaman lokal tetap tersimpan untuk dilanjutkan.",
        confirmLabel: "Tetap tutup",
        cancelLabel: "Kembali ke shift",
        reason: "penutupan shift tertunda",
      });
      return;
    }
    if (user?.role === "CASHIER" && dataSource.authMode !== "DEMO" && cashierShiftActive !== false) {
      promptClose({
        title: cashierShiftActive === null ? "Status shift belum dipastikan" : "Shift masih aktif",
        message: cashierShiftActive === null
          ? "Status shift belum dapat dipastikan. Menutup aplikasi tidak menutup shift dan tidak mengubah setoran. Periksa status setelah login kembali."
          : "Shift kasir masih aktif. Menutup aplikasi tidak menutup shift dan tidak mengubah setoran. Shift dapat dilanjutkan setelah login kembali.",
        confirmLabel: "Tetap tutup",
        cancelLabel: "Kembali ke aplikasi",
        reason: cashierShiftActive === null ? "shift belum dipastikan" : "shift aktif",
      });
      return;
    }
    void bridge.submitCloseDecision({ allow: true, attempt: closeAttemptRef.current ?? undefined });
  }

  useEffect(() => {
    const bridge = closeBridge();
    if (!bridge?.onRequestClose) return;
    return bridge.onRequestClose((attempt) => handleCloseRequest(attempt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, draft.lines, receiptAttempt, cashierShiftActive, closeDialog]);

  useEffect(() => {
    const bridge = closeBridge();
    if (!bridge?.onCloseExpired) return;
    return bridge.onCloseExpired(() => {
      setCloseDialog(null);
      closeDialogRef.current = null;
      closeAttemptRef.current = null;
      setNotice("Pemeriksaan penutupan kedaluwarsa. Coba tutup aplikasi lagi setelah siap.");
    });
  }, []);

  const closeDialogView = closeDialog ? (
    <ConfirmDialog
      title={closeDialog.title}
      message={closeDialog.message}
      confirmLabel={closeDialog.confirmLabel}
      cancelLabel={closeDialog.cancelLabel}
      destructive
      onConfirm={() => answerClose(true)}
      onCancel={() => answerClose(false)}
    />
  ) : null;

  async function handleLogout() {
    if (isUnresolvedReceipt(receiptAttempt)) {
      setNotice("Penerimaan belum selesai atau hasilnya belum pasti. Periksa ulang dengan receiptKey yang sama sebelum keluar.");
      return;
    }
    cancelClosePrompt("sesi pengguna berubah");
    const logoutEpoch = sessionEpochRef.current + 1;
    sessionEpochRef.current = logoutEpoch;
    setSessionEpoch(logoutEpoch);
    // Sembunyikan halaman terlindungi dan bersihkan state klien seketika
    // tanpa menunggu respons backend.
    setDraft({ id: newDraftId(), lines: [] });
    setReceiptAttempt(null);
    setUser(null);
    setPage("cashier");
    setNotice(null);
    try {
      await dataSource.logout();
    } finally {
      // Reload akan membuang recovery milik user lain yang masih berada di memori.
      if (sessionEpochRef.current === logoutEpoch && recoveredReceiptRef.current.size === 0) {
        onAfterLogout();
      }
    }
  }

  if (!user) {
    if (shouldCheckBootstrap && bootstrapState !== "ready") {
      return bootstrapState === "loading" ? <p>Memeriksa status setup…</p> : <div role="alert">Status setup tidak dapat diperiksa. <button type="button" onClick={() => setBootstrapRetry((n) => n + 1)}>Coba lagi</button></div>;
    }
    if (needsSetup) {
      return (
        <SetupAdminPage
          dataSource={dataSource}
          onAlreadyExists={() => {
            setNeedsSetup(false);
            setNotice("Akun admin sudah ada. Silakan masuk.");
          }}
          onCompleted={(createdUsername) => {
            setNeedsSetup(false);
            setNotice(`Akun admin pertama "${createdUsername}" dibuat. Silakan masuk.`);
          }}
        />
      );
    }
    return <LoginPage dataSource={dataSource} onLoggedIn={handleLoggedIn} notice={notice} />;
  }
  const currentUser = user;

  // Penjaga navigasi UI saja; otorisasi sesungguhnya di backend (DEC-014).
  if (!isPageAllowed(currentUser.role, page)) {
    return (
      <AppShell
        user={currentUser}
        authMode={dataSource.authMode}
        navItems={NAV_BY_ROLE[currentUser.role]}
        activePage={defaultPage(currentUser.role)}
        onNavigate={setPage}
        onLogout={handleLogout}
      >
        <ForbiddenPage
          attemptedLabel={PAGE_LABEL[page]}
          roleLabel={ROLE_LABEL[currentUser.role]}
          onBack={() => navigateTo(defaultPage(currentUser.role))}
        />
        {closeDialogView}
      </AppShell>
    );
  }

  const activePage = page;

  function navigateTo(next: PageId): void {
    if (isUnresolvedReceipt(receiptAttempt) && next !== "receiving") {
      setNotice(
        "Penerimaan belum selesai atau hasilnya belum pasti. Periksa ulang dengan receiptKey yang sama sebelum pindah halaman.",
      );
      return;
    }
    setNotice(null);
    setPage(next);
  }

  function renderPage() {
    if (activePage === "dashboard" && currentUser.role === "STOCK_CREW") {
      return <CrewDashboardPage onNavigate={navigateTo} />;
    }
    if (activePage === "dashboard") {
      return (
        <DashboardPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
          onNavigate={navigateTo}
        />
      );
    }
    if (activePage === "cashier") {
      return (
        <CashierPage
          dataSource={dataSource}
          lines={draft.lines}
          draftId={draft.id}
          onDraftConsumed={consumeDraft}
          onDraftRestore={restoreDraft}
          onLinesChange={setDraftLines}
          sessionEpoch={sessionEpochRef.current}
          cashierId={currentUser.userId}
          onSessionExpired={handleSessionExpired}
          onShiftActiveChange={(active) => { if (sessionEpochRef.current === sessionEpoch) updateCashierShiftActive(active); }}
        />
      );
    }
    if (activePage === "shift") {
      return (
        <ShiftDemoPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
          onPendingChange={(pending) => { if (sessionEpochRef.current === sessionEpoch) setClosePending(pending); }}
          onShiftActiveChange={(active) => { if (sessionEpochRef.current === sessionEpoch) updateCashierShiftActive(active); }}
        />
      );
    }
    if (activePage === "products") {
      return (
        <ProductsPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
          view="list"
          onNavigateToCreate={() => navigateTo("product-list")}
        />
      );
    }
    if (activePage === "product-list") {
      return (
        <ProductsPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
          view="manage"
        />
      );
    }
    if (activePage === "accounts") {
      return (
        <AccountsPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
        />
      );
    }
    if (activePage === "password") {
      return (
        <AccountsPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
          selfServiceOnly
        />
      );
    }
    if (activePage === "reports") {
      return (
        <ReportsPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
        />
      );
    }
    if (activePage === "history") {
      return <ReceiptPage dataSource={dataSource} onSessionExpired={handleSessionExpired} />;
    }
    if (activePage === "receiving") {
      return (
        <ReceivingPage
          dataSource={dataSource}
          currentUser={currentUser}
          onSessionExpired={handleSessionExpired}
          attempt={receiptAttempt}
          onSubmitAttempt={(payload) => void submitReceipt(payload)}
          onRetryAttempt={retryReceipt}
          onClearAttempt={clearReceiptAttempt}
        />
      );
    }
    if (activePage === "stock-adjustment") return <StockAdjustmentPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "opname-batch") return <OpnameBatchPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "sync") return <SyncPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "printer") return <PrinterPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "members") return <MembersPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "promo") return <PromoPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "suppliers") return <SuppliersPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "categories") return <CategoriesPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} onNavigate={navigateTo} />;
    if (activePage === "pricing") return <PricingPage dataSource={dataSource} currentUser={currentUser} onSessionExpired={handleSessionExpired} />;
    if (activePage === "inventory") return <InventoryViewPage dataSource={dataSource} onSessionExpired={handleSessionExpired} />;
    return <BackupPage dataSource={dataSource} onSessionExpired={handleSessionExpired} />;
  }

  return (
    <AppShell
      user={currentUser}
      authMode={dataSource.authMode}
      navItems={NAV_BY_ROLE[currentUser.role]}
      activePage={activePage}
      onNavigate={(next) => { if (!closePending || next === "shift") navigateTo(next); }}
      onLogout={handleLogout}
      shiftActive={cashierShiftActive}
    >
      {notice && <StatusMessage tone="warning" text={notice} />}
      {renderPage()}
      {closeDialogView}
    </AppShell>
  );
}
