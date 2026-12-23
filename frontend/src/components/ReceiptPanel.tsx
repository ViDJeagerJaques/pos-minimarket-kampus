import { useEffect, useState } from "react";
import { ApiError } from "../api/errors";
import type {
  MemberFundingProofDto,
  MemberFundingProofKind,
  PosDataSource,
  PrintResult,
  ReceiptView,
} from "../api/types";
import { buildDemoTaxInvoiceText } from "../domain/iposFeatures";
import { IconCopy, IconPrinter, IconReceipt, IconRefresh } from "./AdminIcons";
import { Button } from "./Button";
import { MoneyText } from "./MoneyText";

interface ReceiptPanelProps {
  dataSource: PosDataSource;
  /** ID transaksi yang sudah COMMITTED; bukan attemptKey/checkout baru. */
  saleId: number;
  onSessionExpired?: () => void;
  /** Halaman riwayat memuat struk segera setelah saleId dipilih. */
  autoLoad?: boolean;
  collapsiblePreview?: boolean;
  /** Bukti pendanaan member (V2-WP-034) agar alokasi vs piutang/kas tidak tercampur. */
  memberFundingProof?: MemberFundingProofDto;
}

const FUNDING_PROOF_LABEL: Record<MemberFundingProofKind, { title: string; badge: string; note: string }> = {
  ALLOCATION: {
    title: "ALOKASI BULANAN — bukan piutang",
    badge: "Alokasi",
    note: "Debit alokasi mengurangi saldo alokasi bulanan. Tidak membuat piutang baru dan bukan pelunasan kas piutang.",
  },
  CREDIT: {
    title: "PIUTANG KREDIT — bukan kas masuk",
    badge: "Piutang",
    note: "Porsi kredit menambah piutang member; arus kas dari kredit = Rp0. Bukan alokasi bulanan.",
  },
  REPAYMENT_CASH: {
    title: "PELUNASAN PIUTANG TUNAI — kas masuk laci shift",
    badge: "Kas masuk",
    note: "Mengurangi sisa piutang dan dicatat sebagai kas masuk shift. Bukan penambahan alokasi bulanan.",
  },
  REPAYMENT_BANK: {
    title: "PELUNASAN PIUTANG TRANSFER — bukti manual",
    badge: "Transfer",
    note: "Mengurangi piutang dengan bukti transfer manual; bukan kas fisik laci dan bukan alokasi bulanan.",
  },
  SALARY_DEDUCTION: {
    title: "PELUNASAN POTONGAN GAJI — berbasis dokumen",
    badge: "Potongan gaji",
    note: "Mengurangi piutang berdasarkan dokumen potongan gaji terkonfirmasi; bukan kas masuk laci dan bukan alokasi bulanan.",
  },
};

/** Komponen bukti pendanaan kandidat V2-WP-034 (NEG-02). */
export function MemberFundingProofNotice({ proof }: { proof: MemberFundingProofDto }) {
  const info = FUNDING_PROOF_LABEL[proof.kind];
  return (
    <section
      aria-label="Bukti pendanaan member"
      style={{
        padding: "10px",
        border: "1px solid var(--color-border)",
        borderRadius: "6px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      <h3 style={{ margin: 0, fontSize: "14px" }}>
        <span className="cashier-chip cashier-chip--warning">{info.badge}</span> {info.title}
      </h3>
      <p style={{ margin: 0, fontSize: "12.5px" }} data-testid="funding-proof-kind">
        Jenis bukti: <strong>{proof.kind}</strong> — {info.note}
      </p>
      <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
        Member #{proof.memberId} — {proof.memberCode} — {proof.memberFullName} · Periode {proof.periodKey} · Referensi{" "}
        <code>{proof.referenceKey}</code>
        {proof.saleId !== undefined ? <> · Sale #{proof.saleId}</> : null}
      </p>
      {proof.allocationDebitedRp !== undefined && (
        <p style={{ margin: 0, fontSize: "12.5px" }}>
          Debit alokasi: <MoneyText amountRp={proof.allocationDebitedRp} /> · Saldo alokasi sesudah:{" "}
          <MoneyText amountRp={proof.allocationBalanceAfterRp ?? 0} />
        </p>
      )}
      {proof.creditChargedRp !== undefined && (
        <p style={{ margin: 0, fontSize: "12.5px" }}>
          Porsi piutang kredit: <MoneyText amountRp={proof.creditChargedRp} /> · Saldo piutang sesudah:{" "}
          <MoneyText amountRp={proof.receivableBalanceAfterRp ?? 0} />
        </p>
      )}
      {proof.amountRp !== undefined && (
        <p style={{ margin: 0, fontSize: "12.5px" }}>
          Nominal bukti: <MoneyText amountRp={proof.amountRp} /> · Sisa piutang sesudah:{" "}
          <MoneyText amountRp={proof.receivableBalanceAfterRp ?? 0} />
        </p>
      )}
      {(proof.cashRemainderRp !== undefined || proof.cashReceivedRp !== undefined || proof.changeRp !== undefined) && (
        <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
          Porsi tunai: sisa <MoneyText amountRp={proof.cashRemainderRp ?? 0} /> · diterima{" "}
          <MoneyText amountRp={proof.cashReceivedRp ?? 0} /> · kembalian <MoneyText amountRp={proof.changeRp ?? 0} />
        </p>
      )}
      {proof.evidenceRef ? (
        <p className="muted" style={{ margin: 0, fontSize: "12px" }}>
          Referensi bukti: <code>{proof.evidenceRef}</code>
        </p>
      ) : null}
    </section>
  );
}

/**
 * Panel struk TASK-021. Semua data berasa dari backend (sale tersimpan).
 * Kegagalan cetak hanya mengubah status panel; tidak pernah membuat sale baru.
 * Teks struk dapat disalin/dicatat manual bila printer belum tersedia.
 */
export function ReceiptPanel({ dataSource, saleId, onSessionExpired, autoLoad = false, collapsiblePreview = false, memberFundingProof }: ReceiptPanelProps) {
  const [view, setView] = useState<ReceiptView | null>(null);
  const [printResult, setPrintResult] = useState<PrintResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyNote, setCopyNote] = useState<string | null>(null);
  const [showTaxInvoice, setShowTaxInvoice] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const text = view?.text ?? printResult?.text ?? "";

  function handleFailure(failure: unknown, fallback: string): void {
    if (failure instanceof ApiError && failure.isSessionExpired) {
      onSessionExpired?.();
      setError("Sesi berakhir. Masuk lagi untuk mencetak ulang.");
      return;
    }
    setError(failure instanceof ApiError ? failure.message : fallback);
  }

  async function loadReceipt(): Promise<void> {
    if (isBusy) return;
    setIsBusy(true);
    setError(null);
    try {
      setView(await dataSource.getSaleReceipt(saleId));
    } catch (failure) {
      handleFailure(failure, "Struk tersimpan gagal dimuat.");
    } finally {
      setIsBusy(false);
    }
  }

  async function handlePrint(): Promise<void> {
    if (isBusy) return;
    setIsBusy(true);
    setError(null);
    setCopyNote(null);
    try {
      const result = await dataSource.printSaleReceipt(saleId);
      setPrintResult(result);
      // Pastikan pratinjau tetap diambil dari sale tersimpan, bukan dari hasil klik.
      if (view === null) {
        try {
          setView(await dataSource.getSaleReceipt(saleId));
        } catch (previewFailure) {
          // Sesi habis harus mengembalikan aplikasi ke login walaupun cetak sukses.
          // Kegagalan pratinjau lain tetap diam agar teks hasil cetak dipakai.
          if (previewFailure instanceof ApiError && previewFailure.isSessionExpired) {
            handleFailure(previewFailure, "Struk tersimpan gagal dimuat.");
          }
        }
      }
    } catch (failure) {
      handleFailure(
        failure,
        "Cetak gagal. Transaksi tetap tersimpan; periksa printer lalu cetak ulang.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  function copyText(): void {
    if (text.length === 0) {
      setCopyNote("Muat struk terlebih dahulu sebelum menyalin.");
      return;
    }
    const clipboard = globalThis.navigator?.clipboard;
    if (clipboard && typeof clipboard.writeText === "function") {
      void clipboard.writeText(text).then(
        () => setCopyNote("Teks struk disalin. Gunakan sebagai fallback manual bila printer belum tersedia."),
        () => setCopyNote("Salin teks pada kotak di bawah secara manual."),
      );
      return;
    }
    setCopyNote("Salin teks pada kotak di bawah secara manual.");
  }

  useEffect(() => {
    if (autoLoad) void loadReceipt();
    // Hanya pemetaan awal: loadReceipt dibuat ulang tiap render, bukan pemicu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLoad]);

  return (
    <section className="receipt-panel" aria-label="Struk transaksi tersimpan">
      <p className="muted" style={{ fontSize: "12.5px", margin: "0 0 10px" }}>
        Struk virtual DEMO dari transaksi tersimpan. Printer thermal fisik belum diuji (VAL-04 / V2-WP-045); ini
        bukan bukti pembayaran. Struk ini menampilkan metode pembayaran transaksi tersimpan; bukti pendanaan alokasi bulanan dan piutang member dibuktikan terpisah.
      </p>
      {memberFundingProof && <MemberFundingProofNotice proof={memberFundingProof} />}
      {collapsiblePreview && <Button variant="secondary" aria-expanded={previewOpen} onClick={() => setPreviewOpen(!previewOpen)}>{previewOpen ? "Tutup pratinjau struk" : "Lihat pratinjau struk"}</Button>}
      {(!collapsiblePreview || previewOpen) && view && (
        <p className="receipt-panel__summary" style={{ margin: "0 0 10px" }}>
          <span className="cashier-chip cashier-chip--success">Asli</span> · <strong>{view.receipt.saleNo}</strong> ·{" "}
          <MoneyText amountRp={view.receipt.totalRp} /> ·{" "}
          {view.receipt.payment.method === "CASH"
            ? "Tunai"
            : view.receipt.payment.method === "ALLOCATION"
              ? "Alokasi member (bukan tunai)"
              : view.receipt.payment.method === "CREDIT"
                ? "Kredit member / piutang (bukan tunai)"
                : "QRIS manual"}
        </p>
      )}
      {(!collapsiblePreview || previewOpen) && view && (
        <div className="table-wrap" style={{ marginBottom: "10px" }}>
          <table className="cashier-cart-table" aria-label="Rincian barang struk">
            <thead>
              <tr>
                <th>Barang</th>
                <th>SKU</th>
                <th className="cashier-cart-table__num">Jumlah</th>
                <th className="cashier-cart-table__num">Harga satuan</th>
                <th className="cashier-cart-table__num">Total baris</th>
              </tr>
            </thead>
            <tbody>
              {view.receipt.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td><span className="cashier-cart-table__sku">{item.sku}</span></td>
                  <td className="cashier-cart-table__num">{item.quantity}</td>
                  <td className="cashier-cart-table__num"><MoneyText amountRp={item.unitPriceRp} /></td>
                  <td className="cashier-cart-table__num"><MoneyText amountRp={item.lineTotalRp} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(!collapsiblePreview || previewOpen) && text.length > 0 && (
        <div className="receipt-paper">
          <pre className="receipt-panel__text" data-testid="receipt-text">
            {text}
          </pre>
        </div>
      )}
      {printResult && (
        <p className="cashier-chip cashier-chip--success" role="status" style={{ marginTop: "8px" }}>
          TERCETAK (virtual DEMO) · kanal {printResult.channel} · transaksi {printResult.saleNo}
        </p>
      )}
      {error && (
        <p className="field-error" role="alert">
          Status: GAGAL — {error} Transaksi tetap tersimpan; periksa printer lalu cetak ulang.
          Tidak ada transaksi atau mutasi stok baru.
        </p>
      )}
      {copyNote && <p className="muted" role="status">{copyNote}</p>}
      <div className="receipt-panel__actions-row" style={{ marginTop: "12px" }}>
        <Button variant="primary" disabled={isBusy} onClick={() => void handlePrint()}>
          <IconPrinter size={15} /> {printResult || error ? "Cetak ulang" : "Cetak struk"}
        </Button>
        <Button variant="secondary" disabled={isBusy} onClick={() => void loadReceipt()}>
          <IconRefresh size={15} /> {isBusy ? "Memproses…" : view ? "Muat ulang struk" : "Lihat struk"}
        </Button>
        <Button variant="secondary" disabled={isBusy || text.length === 0} onClick={copyText}>
          <IconCopy size={15} /> Salin teks (fallback manual)
        </Button>
        {view && (
          <Button variant="secondary" disabled={isBusy} onClick={() => setShowTaxInvoice((prev) => !prev)}>
            <IconReceipt size={15} /> {showTaxInvoice ? "Tutup faktur pajak" : "Faktur Pajak (Simulasi DEMO)"}
          </Button>
        )}
      </div>
      {showTaxInvoice && view && (
        <div className="receipt-paper">
          <pre className="receipt-panel__text" data-testid="tax-invoice-text">
            {buildDemoTaxInvoiceText({
              saleNo: view.receipt.saleNo,
              committedAtMs: view.receipt.committedAtMs,
              totalRp: view.receipt.totalRp,
            })}
          </pre>
        </div>
      )}
    </section>
  );
}
