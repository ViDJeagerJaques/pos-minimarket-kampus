import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { createMockDataSource } from "../api/mockDataSource";
import type {
  CheckoutStatusResult,
  CommitCheckoutResult,
  PosDataSource,
  PrepareCheckoutResult,
  ShiftSummary,
} from "../api/types";
import type { CartLine } from "../domain/cart";
import { CashierPage } from "./CashierPage";

const SHIFT: ShiftSummary = {
  id: 7,
  cashierId: 2,
  openedAtMs: 1_700_000_000_000,
  openingCashRp: 50_000,
};

const LINE: CartLine = {
  productId: 1,
  sku: "QRIS-001",
  name: "Produk QRIS",
  unitPriceRp: 5000,
  quantity: 1,
  stockHint: 5,
};

const PREPARED_QRIS: PrepareCheckoutResult = {
  attemptKey: "co_qris_1",
  requestHash: "a".repeat(64),
  status: "PREPARED",
  quote: {
    shiftId: 7,
    cashierId: 2,
    items: [
      {
        productId: 1,
        sku: "QRIS-001",
        name: "Produk QRIS",
        quantity: 1,
        unitPriceRp: 5000,
        lineTotalRp: 5000,
      },
    ],
    totalRp: 5000,
    payment: { method: "QRIS_MANUAL" },
  },
};

const COMMITTED_QRIS: CommitCheckoutResult = {
  saleId: 12,
  saleNo: "QRIS-001",
  attemptKey: PREPARED_QRIS.attemptKey,
  requestHash: PREPARED_QRIS.requestHash,
  status: "COMMITTED",
  totalRp: 5000,
  committedAtMs: 1_700_000_001_000,
  payment: {
    method: "QRIS_MANUAL",
    amountRp: 5000,
    cashReceivedRp: null,
    changeRp: 0,
    verifiedBy: 2,
    verifiedAtMs: 1_700_000_001_000,
    evidenceRef: "REF-MERCHANT-1",
  },
  qrisVerification: {
    status: "verified",
    verifiedBy: 2,
    verifiedAtMs: 1_700_000_001_000,
  },
};

type Options = {
  prepare?: PosDataSource["prepareCheckout"];
  commit?: PosDataSource["commitCheckout"];
  status?: PosDataSource["getCheckoutStatus"];
};

function buildSource(options: Options = {}) {
  const base = createMockDataSource({ latencyMs: 0 });
  const source: PosDataSource = {
    ...base,
    authMode: "LOCAL_API",
    catalogMode: "LOCAL_API",
    getCurrentShift: vi.fn(async () => SHIFT),
    openShift: vi.fn(async () => SHIFT),
    prepareCheckout: options.prepare ?? vi.fn(async () => PREPARED_QRIS),
    commitCheckout: options.commit ?? vi.fn(async () => COMMITTED_QRIS),
    getCheckoutStatus: options.status ?? vi.fn(async (): Promise<CheckoutStatusResult> => COMMITTED_QRIS),
  };
  return source;
}

function Harness({ source, onSessionExpired = vi.fn() }: { source: PosDataSource; onSessionExpired?: () => void }) {
  const [lines, setLines] = useState<CartLine[]>([LINE]);
  return (
    <CashierPage
      dataSource={source}
      lines={lines}
      draftId="draft-qris"
      onDraftConsumed={vi.fn()}
      onDraftRestore={vi.fn()}
      onLinesChange={setLines}
      sessionEpoch={1}
      cashierId={2}
      onSessionExpired={onSessionExpired}
    />
  );
}

async function openQrisPayment(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: /QRIS manual/ }));
  const pay = await screen.findByRole("button", { name: "Lanjut pembayaran" });
  await waitFor(() => expect((pay as HTMLButtonElement).disabled).toBe(false));
  await user.click(pay);
  return screen.findByRole("dialog", { name: "Konfirmasi QRIS manual" });
}

describe("TASK-037 kasir: QRIS manual tidak lunas otomatis", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("prepare QRIS dan commit hanya setelah kasir centang konfirmasi merchant", async () => {
    const source = buildSource();
    const user = userEvent.setup();
    render(<Harness source={source} />);

    const dialog = await openQrisPayment(user);
    expect(dialog.textContent).toContain("PENDING");
    expect(dialog.querySelector(".money--total")?.textContent).toBe("Rp5.000");
    expect(source.prepareCheckout).toHaveBeenCalledWith(
      expect.objectContaining({ paymentMethod: "QRIS_MANUAL" }),
    );
    expect(source.commitCheckout).not.toHaveBeenCalled();

    const commitButton = screen.getByRole("button", { name: "Konfirmasi Lunas" }) as HTMLButtonElement;
    expect(commitButton.disabled).toBe(true);
    expect(screen.queryByLabelText(/Nominal yang terlihat di merchant/)).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: /sudah memeriksa transaksi/ }));
    expect(commitButton.disabled).toBe(false);

    await user.type(screen.getByLabelText(/Referensi bukti/), "REF-MERCHANT-1");
    await user.click(commitButton);

    expect(source.commitCheckout).toHaveBeenCalledWith({
      attemptKey: "co_qris_1",
      requestHash: "a".repeat(64),
      paymentConfirmation: {
        method: "QRIS_MANUAL",
        merchantConfirmed: true,
        confirmedAmountRp: 5000,
        evidenceRef: "REF-MERCHANT-1",
      },
    });
    const success = await screen.findByRole("dialog", { name: "Transaksi tersimpan" });
    expect(success.textContent).not.toContain("Kembalian");
    expect(success.textContent).not.toContain("co_qris_1");
    expect(success.textContent).toContain("TERVERIFIKASI");
    expect(success.textContent).toContain("QRIS tidak masuk kas fisik");
  });

  it("BUG-259: konfirmasi QRIS terkunci sebelum centang dan otomatis memakai total quote tanpa ketik nominal", async () => {
    const source = buildSource();
    const user = userEvent.setup();
    render(<Harness source={source} />);
    await openQrisPayment(user);

    const commitButton = screen.getByRole("button", { name: "Konfirmasi Lunas" }) as HTMLButtonElement;
    expect(commitButton.disabled).toBe(true);
    expect(screen.queryByLabelText(/Nominal yang terlihat di merchant/)).toBeNull();
    await user.click(commitButton);
    expect(source.commitCheckout).not.toHaveBeenCalled();
  });

  it("VALIDATION_ERROR QRIS memakai attempt pengganti setelah transfer lama direkonsiliasi", async () => {
    const NEW_HASH = "b".repeat(64);
    let prepareCalls = 0;
    const prepare = vi.fn(async () => {
      prepareCalls += 1;
      return prepareCalls === 1
        ? PREPARED_QRIS
        : { ...PREPARED_QRIS, attemptKey: "co_qris_2", requestHash: NEW_HASH };
    });
    let commitCalls = 0;
    const commit = vi.fn(async () => {
      commitCalls += 1;
      if (commitCalls === 1) {
        throw new ApiError(422, "VALIDATION_ERROR", "Nominal konfirmasi QRIS tidak sama dengan total belanja.");
      }
      return { ...COMMITTED_QRIS, attemptKey: "co_qris_2", requestHash: NEW_HASH, saleNo: "QRIS-002" };
    });
    const source = buildSource({ prepare, commit });
    const user = userEvent.setup();
    const view = render(<Harness source={source} />);
    await openQrisPayment(user);

    await user.click(screen.getByRole("checkbox", { name: /sudah memeriksa transaksi/ }));
    await user.click(screen.getByRole("button", { name: "Konfirmasi Lunas" }));

    expect(await screen.findByText(/Status: GAGAL/)).toBeTruthy();
    expect(screen.queryByRole("dialog", { name: "Transaksi tersimpan" })).toBeNull();
    expect(prepareCalls).toBe(2);
    expect(screen.queryByText(/co_qris_2/)).toBeNull();
    expect(localStorage.getItem("pos.checkout.recovery.2.co_qris_2")).not.toBeNull();

    view.unmount();
    render(<Harness source={source} />);
    expect(await screen.findByRole("dialog", { name: "Konfirmasi QRIS manual" })).toBeTruthy();
    expect(screen.queryByText(/co_qris_2/)).toBeNull();
    expect(localStorage.getItem("pos.checkout.recovery.2.co_qris_2")).not.toBeNull();
    expect(screen.getByRole("checkbox", { name: /Transfer lama tidak dipakai/ })).toBeTruthy();
    expect(localStorage.getItem("pos.checkout.recovery.2.co_qris_1")).not.toBeNull();

    // Tombol commit tetap terkunci sampai kasir menyatakan transfer lama tidak dipakai.
    const commitButton = screen.getByRole("button", { name: "Konfirmasi Lunas" }) as HTMLButtonElement;
    expect(commitButton.disabled).toBe(true);
    await user.click(screen.getByRole("checkbox", { name: /Transfer lama tidak dipakai/ }));
    await user.click(screen.getByRole("checkbox", { name: /sudah memeriksa transaksi/ }));
    await user.type(screen.getByLabelText(/Referensi bukti/), "REF-MERCHANT-2");
    expect(commitButton.disabled).toBe(false);
    await user.click(commitButton);

    expect(await screen.findByRole("dialog", { name: "Transaksi tersimpan" })).toBeTruthy();
    const calls = vi.mocked(source.commitCheckout).mock.calls;
    expect(calls[0]?.[0].attemptKey).toBe("co_qris_1");
    expect(calls[0]?.[0].requestHash).toBe("a".repeat(64));
    expect(calls[1]?.[0].attemptKey).toBe("co_qris_2");
    expect(calls[1]?.[0].requestHash).toBe(NEW_HASH);
    // Pendahulu yang sudah digantikan tidak boleh muncul lagi di recovery.
    const recoveryKeys = Object.keys(localStorage).filter((key) =>
      key.startsWith("pos.checkout.recovery."),
    );
    expect(recoveryKeys).toEqual([]);
  });


  it.each([false, true])("commit recovery legacy membersihkan key asli, kegagalan hapus=%s", async (failDelete) => {
    localStorage.setItem("pos.checkout.recovery.2", JSON.stringify({
      attempt: PREPARED_QRIS, cashReceivedRp: 5000, snapshot: [LINE],
    }));
    const source = buildSource();
    const user = userEvent.setup();
    const remove = failDelete
      ? vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("storage"); })
      : null;
    try {
      const view = render(<Harness source={source} />);
      await user.click(screen.getByRole("button", { name: "Cek status upaya" }));
      expect(await screen.findByRole("dialog", { name: "Transaksi tersimpan" })).toBeTruthy();
      if (failDelete) {
        expect(screen.getByText(/Rekaman pemulihan tidak dapat dihapus/)).toBeTruthy();
      } else {
        expect(localStorage.getItem("pos.checkout.recovery.2")).toBeNull();
        view.unmount();
        render(<Harness source={source} />);
        expect(screen.queryByRole("dialog")).toBeNull();
      }
    } finally {
      remove?.mockRestore();
    }
  });

  it("reload kegagalan pengganti mempertahankan retry dan mengunci lookup serta keluar saat prepare", async () => {
    const confirmation = { method: "QRIS_MANUAL", merchantConfirmed: true,
      confirmedAmountRp: 5000, evidenceRef: "TRANSFER-ASLI" };
    localStorage.setItem("pos.checkout.recovery.2.co_qris_1", JSON.stringify({
      attempt: PREPARED_QRIS, cashReceivedRp: 5000, snapshot: [LINE],
      paymentConfirmation: confirmation,
    }));
    let resolvePrepare!: (result: PrepareCheckoutResult) => void;
    let resolveStatus!: (result: CheckoutStatusResult) => void;
    const prepare = vi.fn<PosDataSource["prepareCheckout"]>()
      .mockRejectedValueOnce(new ApiError(0, "NETWORK_ERROR", "offline"))
      .mockImplementationOnce(() => new Promise((resolve) => { resolvePrepare = resolve; }));
    const status = vi.fn<PosDataSource["getCheckoutStatus"]>()
      .mockResolvedValueOnce(PREPARED_QRIS)
      .mockImplementationOnce(() => new Promise((resolve) => { resolveStatus = resolve; }));
    const source = buildSource({ prepare, status, commit: vi.fn(async () => {
      throw new ApiError(422, "VALIDATION_ERROR", "Konfirmasi ditolak");
    }) });
    const user = userEvent.setup();
    const view = render(<Harness source={source} />);
    await user.click(screen.getByRole("button", { name: "Cek status upaya" }));
    await user.click(await screen.findByRole("button", { name: "Lanjutkan penyimpanan ini" }));
    expect(await screen.findByRole("button", { name: "Coba upaya pengganti" })).toBeTruthy();
    view.unmount();
    render(<Harness source={source} />);
    const retry = screen.getByRole("button", { name: "Coba upaya pengganti" }) as HTMLButtonElement;
    await user.click(screen.getByRole("button", { name: "Cek status upaya" }));
    expect(retry.disabled).toBe(true);
    await user.click(retry);
    expect(prepare).toHaveBeenCalledTimes(1);
    await act(async () => resolveStatus(PREPARED_QRIS));
    expect(screen.queryByRole("button", { name: "Lanjutkan penyimpanan ini" })).toBeNull();
    await user.click(retry);
    const lookup = screen.getByRole("button", { name: "Cek status upaya" }) as HTMLButtonElement;
    const exit = screen.getByRole("button", { name: /Selesai rekonsiliasi/ }) as HTMLButtonElement;
    expect(lookup.disabled).toBe(true);
    expect(exit.disabled).toBe(true);
    await user.click(lookup);
    await user.click(exit);
    expect(status).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem("pos.checkout.recovery.2.co_qris_1")).not.toBeNull();
    await act(async () => resolvePrepare({ ...PREPARED_QRIS, attemptKey: "co_qris_2" }));
    expect(await screen.findByRole("dialog", { name: "Konfirmasi QRIS manual" })).toBeTruthy();
    expect(screen.queryByText(/co_qris_2/)).toBeNull();
    expect(localStorage.getItem("pos.checkout.recovery.2.co_qris_2")).not.toBeNull();
  });

  it.each(["co_aaa", "co_zzz"])("reload memilih pengganti %s terlepas urutan key", async (replacementKey) => {
    const confirmation = { method: "QRIS_MANUAL", merchantConfirmed: true,
      confirmedAmountRp: 5000, evidenceRef: "TRANSFER-ASLI" };
    localStorage.setItem("pos.checkout.recovery.2.co_qris_1", JSON.stringify({
      attempt: PREPARED_QRIS, cashReceivedRp: 5000, snapshot: [LINE], noReplay: true,
      paymentConfirmation: confirmation,
    }));
    localStorage.setItem(`pos.checkout.recovery.2.${replacementKey}`, JSON.stringify({
      attempt: { ...PREPARED_QRIS, attemptKey: replacementKey },
      cashReceivedRp: 0, snapshot: [LINE], paymentState: "UNSUBMITTED",
      replacesAttemptKey: "co_qris_1", originalQrisConfirmation: confirmation,
    }));
    render(<Harness source={buildSource()} />);
    expect(screen.getByRole("dialog", { name: "Konfirmasi QRIS manual" })).toBeTruthy();
    expect(screen.queryByText(new RegExp(replacementKey))).toBeNull();
    expect(localStorage.getItem(`pos.checkout.recovery.2.${replacementKey}`)).not.toBeNull();
    expect(screen.getByText(/TRANSFER-ASLI/)).toBeTruthy();
  });

  it("SHIFT_NOT_ACTIVE QRIS tidak membuka replay attempt yang PREPARED", async () => {
    const commit = vi.fn(async () => {
      throw new ApiError(409, "SHIFT_NOT_ACTIVE", "Shift tidak aktif atau bukan milik kasir ini.");
    });
    const status = vi.fn(async (): Promise<CheckoutStatusResult> => ({
      ...PREPARED_QRIS,
      status: "PREPARED",
      qrisVerification: { status: "pending" },
    }));
    const source = buildSource({ commit, status });
    const user = userEvent.setup();
    const view = render(<Harness source={source} />);
    await openQrisPayment(user);
    await user.click(screen.getByRole("checkbox", { name: /sudah memeriksa transaksi/ }));
    await user.click(screen.getByRole("button", { name: "Konfirmasi Lunas" }));

    expect(await screen.findByRole("dialog", { name: "Status pembayaran belum diketahui" })).toBeTruthy();
    expect(screen.getByText(/tidak boleh disimpan ulang/)).toBeTruthy();
    // Blokir replay harus bertahan setelah reload halaman.
    view.unmount();
    render(<Harness source={source} />);
    expect(screen.getByText(/tidak boleh disimpan ulang/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Cek status upaya" }));
    await waitFor(() => expect(screen.getByText(/Status: PENDING/)).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Lanjutkan penyimpanan ini" })).toBeNull();
    expect(screen.getByRole("button", { name: /Selesai rekonsiliasi/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Coba upaya pengganti" })).toBeNull();
  });

  it("timeout QRIS mengarahkan ke lookup dan memakai upaya yang sama saat lanjut", async () => {
    let commitCalls = 0;
    const commit = vi.fn(async () => {
      commitCalls += 1;
      if (commitCalls === 1) {
        throw new ApiError(200, "INVALID_RESPONSE", "Respons backend tidak valid.");
      }
      return COMMITTED_QRIS;
    });
    const status = vi.fn(async (): Promise<CheckoutStatusResult> => ({
      ...PREPARED_QRIS,
      status: "PREPARED",
      qrisVerification: { status: "pending" },
    }));
    const source = buildSource({ commit, status });
    const user = userEvent.setup();
    const view = render(<Harness source={source} />);
    await openQrisPayment(user);
    await user.click(screen.getByRole("checkbox", { name: /sudah memeriksa transaksi/ }));
    await user.type(screen.getByLabelText(/Referensi bukti/), "REF-MERCHANT-2");
    await user.click(screen.getByRole("button", { name: "Konfirmasi Lunas" }));

    expect(await screen.findByRole("dialog", { name: "Status pembayaran belum diketahui" })).toBeTruthy();
    // Respons hilang: reload/remount harus memuat rekaman dari localStorage.
    view.unmount();
    render(<Harness source={source} />);
    await user.click(screen.getByRole("button", { name: "Cek status upaya" }));
    await waitFor(() => expect(screen.getByText(/Status: PENDING/)).toBeTruthy());
    await user.click(screen.getByRole("button", { name: "Lanjutkan penyimpanan ini" }));

    expect(await screen.findByRole("dialog", { name: "Transaksi tersimpan" })).toBeTruthy();
    expect(commitCalls).toBe(2);
    const calls = vi.mocked(source.commitCheckout).mock.calls;
    const expected = {
      attemptKey: "co_qris_1",
      requestHash: "a".repeat(64),
      paymentConfirmation: {
        method: "QRIS_MANUAL",
        merchantConfirmed: true,
        confirmedAmountRp: 5000,
        evidenceRef: "REF-MERCHANT-2",
      },
    };
    expect(calls[0]?.[0]).toMatchObject(expected);
    expect(calls[1]?.[0]).toMatchObject(expected);
  });
});

describe("V2-WP-028 NEG-02: blokir commit split QRIS & validasi EDC saat status UNKNOWN/FAILED", () => {
  it("menonaktifkan tombol commit split & EDC saat UNKNOWN/FAILED dan hanya mengizinkan saat SUCCEEDED", async () => {
    const commitSplitCheckout = vi.fn(async (input) => ({
      saleId: 77,
      saleNo: "SPL-001",
      attemptKey: input.attemptKey,
      requestHash: "b".repeat(64),
      status: "COMMITTED" as const,
      totalRp: 25000,
      committedAtMs: 1_700_000_000_000,
      cashReceivedRp: 20000,
      changeRp: 10000,
      payment: {
        method: "CASH" as const,
        amountRp: 10000,
        cashReceivedRp: 20000,
        changeRp: 10000,
        verifiedBy: null,
        verifiedAtMs: null,
        evidenceRef: null,
      },
      payments: [
        {
          method: "CASH" as const,
          amountRp: 10000,
          cashReceivedRp: 20000,
          changeRp: 10000,
          verifiedBy: null,
          verifiedAtMs: null,
          evidenceRef: null,
        },
        {
          method: "QRIS_MANUAL" as const,
          amountRp: 15000,
          cashReceivedRp: null,
          changeRp: 0,
          verifiedBy: 2,
          verifiedAtMs: 1_700_000_000_000,
          evidenceRef: "REF-SPL",
        },
      ],
    }));
    const validateEdcManualPayment = vi.fn(async (input) => ({
      method: "EDC_MANUAL" as const,
      amountRp: input.amountRp,
      referenceCode: input.referenceCode,
      externalStatus: "SUCCEEDED" as const,
      isExternalManual: true as const,
    }));
    const source = {
      ...buildSource(),
      commitSplitCheckout,
      validateEdcManualPayment,
    };
    const user = userEvent.setup();
    render(<Harness source={source} />);

    // Tambah 1 barang agar keranjang tidak kosong
    await user.type(await screen.findByPlaceholderText(/Arahkan scanner/), "899100210001{Enter}");

    // Default status UNKNOWN -> kedua tombol wajib nonaktif (NEG-02)
    const splitBtn = screen.getByRole("button", { name: "Simpan Split CASH+QRIS" }) as HTMLButtonElement;
    const edcBtn = screen.getByRole("button", { name: "Catat Validasi EDC Manual" }) as HTMLButtonElement;
    expect(splitBtn.disabled).toBe(true);
    expect(edcBtn.disabled).toBe(true);

    // FAILED juga wajib nonaktif
    await user.selectOptions(screen.getByLabelText("Status Verifikasi QRIS"), "FAILED");
    await user.selectOptions(screen.getByLabelText("Status Verifikasi EDC"), "FAILED");
    expect(splitBtn.disabled).toBe(true);
    expect(edcBtn.disabled).toBe(true);

    // SUCCEEDED -> aktif dan kirim payload tepat
    await user.type(screen.getByLabelText("Porsi Tunai (Rp)"), "10000");
    await user.type(screen.getByLabelText("Tunai Diterima (Rp)"), "20000");
    await user.type(screen.getByLabelText("Porsi QRIS (Rp)"), "15000");
    await user.type(screen.getByLabelText("Ref QRIS (opsional)"), "REF-SPL");
    await user.selectOptions(screen.getByLabelText("Status Verifikasi QRIS"), "SUCCEEDED");
    expect(splitBtn.disabled).toBe(false);
    await user.click(splitBtn);
    await waitFor(() => expect(commitSplitCheckout).toHaveBeenCalledTimes(1));
    expect((await screen.findByText(/SPL-001/)).textContent).toContain("Kembalian tunai Rp10000");

    await user.type(screen.getByLabelText("Nominal EDC (Rp)"), "25000");
    await user.type(screen.getByLabelText("Referensi EDC"), "EDC-2026-0001");
    await user.selectOptions(screen.getByLabelText("Status Verifikasi EDC"), "SUCCEEDED");
    expect(edcBtn.disabled).toBe(false);
    await user.click(edcBtn);
    await waitFor(() =>
      expect(validateEdcManualPayment).toHaveBeenCalledWith({
        amountRp: 25000,
        referenceCode: "EDC-2026-0001",
        externalStatus: "SUCCEEDED",
      }),
    );
  });

  it("V2-WP-031 OBS-15, NEG-01, NEG-02: lookup member terintegrasi, leading zero, nama kembar, tolak nonaktif, tidak menimpa scan barcode", async () => {
    const members = [
      {
        id: 1,
        memberCode: "00123",
        fullName: "Budi Santoso",
        memberGroup: "DOSEN" as const,
        active: true,
        creditEligible: true,
        createdAtMs: 1_700_000_000_000,
        updatedAtMs: 1_700_000_000_000,
      },
      {
        id: 2,
        memberCode: "00456",
        fullName: "Budi Santoso",
        memberGroup: "KARYAWAN" as const,
        active: false,
        creditEligible: true,
        createdAtMs: 1_700_000_000_000,
        updatedAtMs: 1_700_000_000_000,
      },
    ];
    const lookupMembers = vi.fn().mockResolvedValue(members);
    const checkMemberCreditEligibility = vi.fn().mockResolvedValue(members[0]);
    const lookupProductByBarcode = vi.fn().mockResolvedValue(null);

    // Fail-closed: saat candidateMemberEnabled tidak true, panel member tidak tampil
    render(
      <Harness
        source={{
          ...buildSource(),
          lookupMembers,
          checkMemberCreditEligibility,
        }}
      />,
    );
    await screen.findByPlaceholderText(/Arahkan scanner/);
    expect(screen.queryByLabelText("Lookup member kandidat V2-WP-031")).toBeNull();
    cleanup();

    const ds = {
      ...buildSource(),
      candidateMemberEnabled: true,
      lookupMembers,
      checkMemberCreditEligibility,
      lookupProductByBarcode,
    };
    const user = userEvent.setup();
    render(<Harness source={ds} />);

    await screen.findByPlaceholderText(/Arahkan scanner/);

    // NEG-02: ketik di input barcode lalu cari member -> input barcode tetap utuh tidak tertimpa
    const barcodeInput = screen.getByPlaceholderText(/Arahkan scanner/) as HTMLInputElement;
    await user.type(barcodeInput, "899000111");
    expect(barcodeInput.value).toBe("899000111");

    await user.selectOptions(screen.getByLabelText("Mode"), "code");
    await user.type(screen.getByLabelText("Cari Member"), "00123");
    await user.click(screen.getByRole("button", { name: "Cari Member" }));

    await waitFor(() =>
      expect(lookupMembers).toHaveBeenCalledWith({
        code: "00123",
        q: undefined,
        includeInactive: true,
      }),
    );
    expect(barcodeInput.value).toBe("899000111");
    expect(lookupProductByBarcode).not.toHaveBeenCalled();

    // OBS-15: dua nama kembar tampil terbedakan oleh #id & memberCode, tanpa auto-select
    expect(screen.getByText(/#1 ·/)).toBeTruthy();
    expect(screen.getByText(/#2 ·/)).toBeTruthy();
    expect(screen.queryByText(/Dipilih:/)).toBeNull();

    // NEG-01: member nonaktif (#2) tombolnya disabled ("Tidak layak")
    const blockedBtn = screen.getByRole("button", { name: "Tidak layak" }) as HTMLButtonElement;
    expect(blockedBtn.disabled).toBe(true);

    // Member aktif & layak (#1) dapat dipilih via checkMemberCreditEligibility
    await user.click(screen.getByRole("button", { name: "Pilih Member" }));
    await waitFor(() => expect(checkMemberCreditEligibility).toHaveBeenCalledWith(1));
    expect(await screen.findByText(/Dipilih: #1 · 00123 · Budi Santoso/)).toBeTruthy();
  });
});
