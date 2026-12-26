/**
 * Tipe sisi UI yang meniru bentuk respons baseline di
 * docs/architecture/API_CONTRACT.md v0.1.1 §3 (GET /auth/me, GET /products)
 * dan DTO nyata TASK-009 (`backend/src/auth/service.ts`).
 * File ini TIDAK mengubah kontrak backend. Bila kontrak berubah lewat review,
 * sesuaikan di sini dan pindahkan DTO ke `shared/` (CODING_STANDARDS §2).
 */
/** STOCK_CREW adalah peran target WP-015/016; tidak aktif sebelum migrasi & izin. */
export type Role = "ADMIN" | "CASHIER" | "STOCK_CREW";

/** `DEMO` = mock di memori; `LOCAL_API` = backend loopback nyata. */
export type AuthMode = "DEMO" | "LOCAL_API";

/** `DEMO` = katalog sintetis di memori; `LOCAL_API` = master katalog backend. */
export type CatalogMode = "DEMO" | "LOCAL_API";

export interface SessionUser {
  userId: number;
  username: string;
  displayName: string;
  role: Role;
}

/** API_CONTRACT §3: `GET /products` → id, sku, name, price, stock, active. */
export interface ProductSummary {
  id: number;
  sku: string;
  name: string;
  priceRp: number;
  stock: number;
  active: boolean;
}

/** DTO produk master TASK-010 (`GET /products`). Barcode selalu string. */
export interface CatalogProduct {
  id: number;
  categoryId: number;
  categoryName: string;
  sku: string;
  name: string;
  priceRp: number;
  active: boolean;
  barcodes: string[];
  supplierIds: number[];
  stockOnHand: number;
}

export interface CategorySummary {
  id: number;
  name: string;
}

export interface SupplierSummary {
  id: number;
  name: string;
}

export interface CreateProductInput {
  categoryId: number;
  sku: string;
  name: string;
  priceRp: number;
  /** Dikirim sebagai teks; nol awal tidak boleh diubah menjadi number. */
  barcodes: string[];
  supplierIds: number[];
}

export interface UpdateProductInput {
  name?: string;
  categoryId?: number;
  priceRp?: number;
  active?: boolean;
}

export interface CatalogQuery {
  query?: string;
  barcode?: string;
  includeInactive?: boolean;
  limit?: number;
  offset?: number;
}

/** `GET /shifts/current` / `POST /shifts/open` TASK-014. ID dipertahankan setelah restart. */
export interface ShiftSummary {
  id: number;
  cashierId: number;
  openedAtMs: number;
  openingCashRp: number | null;
}

export interface ShiftClosePreview {
  shiftId: number; openingCashRp: number | null; cashTotalRp: number;
  qrisTotalRp: number; expectedCashRp: number; saleCount: number;
}
export interface ShiftClosing {
  shiftId: number; closeKey: string; requestHash: string; closedAtMs: number;
  closedBy: number; openingCashRp: number | null; expectedCashRp: number;
  declaredCashRp: number | null; varianceRp: number | null;
  varianceNote?: string | null;
  totals: { cashRp: number; qrisManualRp: number; totalSalesRp: number; saleCount: number };
}
/** Metode bayar yang didukung: tunai dan QRIS manual (DEC-016 masih PENDING untuk SOP). */
export type CheckoutPaymentMethod = "CASH" | "QRIS_MANUAL";

export interface CheckoutQuoteItem {
  productId: number;
  sku: string;
  name: string;
  quantity: number;
  unitPriceRp: number;
  lineTotalRp: number;
}

/** Snapshot harga dari backend; UI tidak boleh mengirim harga sendiri (API_CONTRACT §2A). */
export interface CheckoutQuote {
  shiftId: number;
  cashierId: number;
  items: CheckoutQuoteItem[];
  totalRp: number;
  payment: { method: CheckoutPaymentMethod };
}

export interface PrepareCheckoutInput {
  attemptKey: string;
  shiftId: number;
  items: Array<{ productId: number; quantity: number }>;
  paymentMethod: CheckoutPaymentMethod;
}

/** `requestHash` berasal dari backend dan dikirim balik apa adanya saat commit. */
export interface PrepareCheckoutResult {
  attemptKey: string;
  requestHash: string;
  status: "PREPARED";
  quote: CheckoutQuote;
}

export type PaymentConfirmation =
  | { method: "CASH"; cashReceivedRp: number }
  | {
      method: "QRIS_MANUAL";
      /** Kasir sudah memeriksa transaksi di aplikasi merchant di luar POS. */
      merchantConfirmed: true;
      /** Nominal yang terlihat di merchant; backend menyamakan dengan quote total. */
      confirmedAmountRp: number;
      /** Referensi opsional, bukan kredensial/data rekening. */
      evidenceRef: string | null;
    };

export type PendingQrisVerification = { status: "pending" };
export type VerifiedQrisVerification = {
  status: "verified";
  verifiedBy: number;
  verifiedAtMs: number;
};
export type QrisVerification = PendingQrisVerification | VerifiedQrisVerification;

export interface CommitCheckoutInput {
  attemptKey: string;
  requestHash: string;
  paymentConfirmation: PaymentConfirmation;
}

export interface CommitCheckoutResult {
  saleId: number;
  saleNo: string;
  attemptKey: string;
  requestHash: string;
  status: "COMMITTED";
  totalRp: number;
  committedAtMs: number;
  payment: {
    method: CheckoutPaymentMethod;
    amountRp: number;
    cashReceivedRp: number | null;
    changeRp: number | null;
    verifiedBy: number | null;
    verifiedAtMs: number | null;
    evidenceRef: string | null;
  };
  /** Hanya tersedia untuk QRIS_MANUAL yang COMMITTED. */
  qrisVerification?: VerifiedQrisVerification;
}

export type CheckoutStatusResult =
  | {
      attemptKey: string;
      requestHash: string;
      status: "PREPARED";
      quote: CheckoutQuote | null;
      /** Lookup PREPARED hanya boleh membawa status pending. */
      qrisVerification?: PendingQrisVerification;
    }
  | { attemptKey: string; requestHash: string; status: "ABANDONED"; abandonedAtMs: number }
  | CommitCheckoutResult;

/**
 * Struk TASK-021: dibangun backend dari sale/items/payments yang COMMITTED.
 * Harga pada item adalah harga historis (snapshot), bukan harga katalog kini.
 */
export interface ReceiptItem {
  sku: string;
  name: string;
  quantity: number;
  unitPriceRp: number;
  lineTotalRp: number;
}

export type SaleDisplayMethod = CheckoutPaymentMethod | "ALLOCATION" | "CREDIT";

export interface ReceiptPayment {
  method: SaleDisplayMethod;
  amountRp: number;
  cashReceivedRp: number | null;
  changeRp: number | null;
  evidenceRef: string | null;
  verifiedAtMs: number | null;
}

export interface Receipt {
  saleId: number;
  saleNo: string;
  committedAtMs: number;
  totalRp: number;
  items: ReceiptItem[];
  payment: ReceiptPayment;
}

/** Pratinjau struk virtual DEMO; `demo` selalu true sampai printer fisik diuji. */
export interface ReceiptView {
  receipt: Receipt;
  text: string;
  demo: true;
}

export interface PrintResult {
  saleId: number;
  saleNo: string;
  status: "PRINTED";
  channel: string;
  printedAtMs: number;
  text: string;
  demo: true;
}

/** Laporan pembayaran TASK-037: QRIS tidak dicampur ke kas fisik. */
export interface PaymentReport {
  cash: { totalRp: number; count: number };
  qrisManual: { totalRp: number; count: number; verifiedCount: number };
  totalRp: number;
  qrisSales: Array<{
    saleId: number;
    saleNo: string;
    committedAtMs: number;
    totalRp: number;
    cashierUsername: string | null;
    verifiedBy: number;
    verifiedAtMs: number;
    evidenceRef: string | null;
    status: "verified";
  }>;
}

/**
 * Penerimaan barang TASK-025/027: draft hanya ada di klien dan dibatalkan
 * tanpa API. `receiptKey` adalah identitas upaya idempoten yang dihitung
 * ulang oleh backend dari isi (bukan dipercaya dari klien).
 */
export interface ReceiveGoodsInput {
  receiptKey: string;
  supplierId: number;
  items: Array<{ productId: number; quantity: number }>;
  supplierRef?: string | null;
}

export interface ReceiptResultItem {
  receiptItemId: number;
  productId: number;
  sku: string;
  name: string;
  quantity: number;
  movementId: number;
}

export interface ReceiptResult {
  receiptId: number;
  receiptKey: string;
  requestHash: string;
  supplierId: number;
  supplierRef: string | null;
  committedAtMs: number;
  totalQuantity: number;
  items: ReceiptResultItem[];
  /** true bila respons berasal dari penerimaan yang sudah tersimpan (retry identik). */
  duplicate: boolean;
}

/** Laporan harian TASK-026: filter `[startMs,endMs)` epoch ms, shift opsional. */
export interface DailyReportFilter {
  startMs: number;
  endMs: number;
  shiftId?: number | null;
}

export interface DailySaleRow {
  items?: ReceiptItem[];
  saleId: number;
  saleNo: string;
  committedAtMs: number;
  shiftId: number;
  cashierUsername: string | null;
  method: SaleDisplayMethod;
  amountRp: number;
}

export interface DailyReport {
  startMs: number;
  endMs: number;
  shiftId: number | null;
  cash: { totalRp: number; count: number };
  qrisManual: { totalRp: number; count: number; verifiedCount: number };
  totalRp: number;
  saleCount: number;
  sales: DailySaleRow[];
  salesTruncated: boolean;
  generatedAtMs: number;
}

/** Laporan stok TASK-026: saldo dan mutasi dari ledger, bukan saldo cache. */
export interface StockMovementEntry {
  id: number;
  kind: "OPENING" | "SALE" | "RECEIPT" | "ADJUSTMENT";
  delta: number;
  createdAtMs: number;
  actorId: number;
  sourceType: string | null;
  sourceId: number | null;
  sourceRef: string | null;
  sourceQuantity: number | null;
  adjustmentReason: string | null;
}

export interface ProductStockReport {
  productId: number;
  sku: string;
  name: string;
  onHand: number;
  opening: number;
  receipt: number;
  sale: number;
  adjustment: number;
  matched: boolean;
  low: boolean;
  zero: boolean;
  movements: StockMovementEntry[];
  movementsTruncated: boolean;
}

export interface StockReport {
  generatedAtMs: number;
  lowStockThreshold: number;
  products: ProductStockReport[];
}

/** `GET /users` TASK-009. Tidak pernah memuat hash/kata sandi. */
export interface AccountSummary {
  id: number;
  username: string;
  role: Role;
  active: boolean;
  /** false bila backend melaporkan role tersimpan yang belum didukung runtime. */
  roleSupported?: boolean;
}

/** `POST /users` TASK-009; kata sandi hanya dikirim ke backend, tidak disimpan UI. */
export interface CreateAccountInput {
  username: string;
  password: string;
  role: Role;
}

export type LoginResult =
  | { ok: true; user: SessionUser }
  /** Pesan generik: tidak membocorkan apakah akun ada atau nonaktif (AC-01.02). */
  | { ok: false; code: "INVALID_CREDENTIALS" };

/**
 * Antarmuka data yang dipakai layar.
 * `authMode`/`catalogMode` dipakai UI untuk memberi label DEMO yang jujur:
 * autentikasi lokal nyata tetap bukan izin transaksi uang sungguhan.
 */
export interface AdjustmentInput { adjustmentKey: string; productId: number; expectedOnHand: number; targetOnHand: number; reason: string }
export interface BootstrapStatus {
  needsSetup: boolean;
}
export interface BootstrapAdminInput {
  username: string;
  password: string;
}
export interface AdjustmentResult { productId: number; previousOnHand: number; onHand: number; delta: number; duplicate: boolean }
export interface PrinterConfigDto {
  channel: string;
  deviceName: string | null;
  paperWidthMm: number;
  updatedAtMs?: number | null;
  demo?: boolean;
}

export interface PrintTestSlipResultDto {
  status: "PRINTED";
  channel: string;
  printedAtMs: number;
  text: string;
  demo: true;
}

export interface BackupEntry { name: string; valid: boolean; createdAtMs: number | null }
export interface SheetsSyncStatus {
  enabled: boolean;
  pendingCount: number;
  rejectedCount?: number;
  lastAckAtMs?: number | null;
  oldestPendingAtMs?: number | null;
  lastFailure?: SheetsSyncFailure | "PAYLOAD_TOO_LARGE" | null;
  lastFailureAtMs?: number | null;
}
export type SheetsSyncFailure = "NETWORK" | "UNSAFE_REDIRECT" | "HTTP_ERROR" | "INVALID_RESPONSE" | "SALE_CONFLICT" | "NAMESPACE_MISMATCH" | "REJECTED";
export interface SheetsSyncResult { enabled: boolean; sentCount: number; pendingCount: number; failure?: SheetsSyncFailure }

/**
 * Identitas jual kandidat V2-WP-017/018 (frontend read model).
 * Semua record baru dari backend default `active=false` dan `ratioStatus=UNVERIFIED`;
 * belum boleh diaktifkan untuk toko sebelum `BIZ-01..03` disahkan.
 */
export type SaleIdentityKind = "BASE" | "UNIT" | "VARIANT" | "PACKAGE";
export type SaleIdentityRatioStatus = "UNVERIFIED" | "APPROVED";

export interface SaleIdentityDto {
  id: number;
  productId: number;
  kind: SaleIdentityKind;
  code: string;
  label: string;
  baseNum: number;
  baseDen: number;
  active: boolean;
  ratioStatus: SaleIdentityRatioStatus;
  version: number;
  barcodes: string[];
}

export interface CreateSaleIdentityInput {
  productId: number;
  kind: SaleIdentityKind;
  code: string;
  label: string;
  baseNum?: number;
  baseDen?: number;
}

export interface IdentityPriceDto {
  id: number;
  identityId: number;
  priceRp: number;
  effectiveAtMs: number;
  changedBy: number;
  reason: string;
}

export interface AddIdentityPriceInput {
  priceRp: number;
  effectiveAtMs?: number;
  reason: string;
}

export interface PackageComponentInput {
  componentProductId: number;
  qtyBase: number;
}

export interface PackageComponentDto {
  componentProductId: number;
  qtyBase: number;
}

export interface PackageCompositionDto {
  packageIdentityId: number;
  version: number;
  components: PackageComponentDto[];
}

export interface PackageCompositionApprovalDto {
  packageIdentityId: number;
  compositionVersion: number;
  baseNum: number;
  baseDen: number;
  roundingPolicy: "EXACT";
  approvedBy: number;
  approvedAtMs: number;
}

export interface SaleIdentityLookupDto extends SaleIdentityDto {
  priceRp: number | null;
  priceEffectiveAtMs: number | null;
}
export type CashDirection = "CASH_IN" | "CASH_OUT";
export type CashCategory = "OPERATIONAL" | "SUPPLIER_PAYMENT";
export type CashApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "EXECUTED";

export interface CashExpenseApprovalDto {
  id: number;
  requestKey: string;
  shiftId: number;
  direction: CashDirection;
  category: CashCategory;
  amountRp: number;
  reason: string;
  referenceCode: string;
  supplierId: number | null;
  receiptId: number | null;
  invoiceId: number | null;
  status: CashApprovalStatus;
  requestedBy: number;
  requestedAtMs: number;
  decidedBy: number | null;
  decidedAtMs: number | null;
  decisionNote: string | null;
  duplicate: boolean;
}

export interface CashMovementDto {
  id: number;
  attemptKey: string;
  shiftId: number;
  direction: CashDirection;
  category: CashCategory;
  amountRp: number;
  reason: string;
  referenceCode: string;
  approvalId: number | null;
  supplierId: number | null;
  receiptId: number | null;
  invoiceId: number | null;
  recordedBy: number;
  approvedBy: number | null;
  recordedAtMs: number;
}

export interface CashLedgerSummaryDto {
  shiftId: number;
  openingCashRp: number | null;
  cashSalesRp: number;
  qrisManualRp: number;
  cashInRp: number;
  cashOutOperationalRp: number;
  supplierPaymentOutRp: number;
  netExpectedCashRp: number;
  movements: CashMovementDto[];
}

export interface RequestCashApprovalInput {
  requestKey: string;
  shiftId: number;
  direction: CashDirection;
  category: CashCategory;
  amountRp: number;
  reason: string;
  referenceCode: string;
  supplierId?: number | null;
  receiptId?: number | null;
  invoiceId?: number | null;
}

export interface RecordCashMovementInput {
  attemptKey: string;
  shiftId: number;
  direction: CashDirection;
  category: CashCategory;
  amountRp: number;
  reason: string;
  referenceCode: string;
  approvalId?: number | null;
  supplierId?: number | null;
  receiptId?: number | null;
  invoiceId?: number | null;
}

export interface ShiftClosingReceiptDto {
  shiftId: number;
  closeKey: string;
  closedBy: number;
  closedAtMs: number;
  openingCashRp: number | null;
  cashSalesRp: number;
  qrisManualRp: number;
  cashInRp: number;
  cashOutOperationalRp: number;
  supplierPaymentOutRp: number;
  totalSalesRp: number;
  saleCount: number;
  expectedCashRp: number;
  declaredCashRp: number | null;
  varianceRp: number | null;
  varianceNote: string | null;
  formulaStatus: "CANDIDATE_PENDING_BIZ17_VAL05";
  demo: true;
  text: string;
}

export interface PosDataSource {
  getExcelSync?: () => Promise<{ file: string | null; lastSync: number | null }>;
  configureExcelSync?: (file: string) => Promise<{ file: string | null; lastSync: number | null }>;
  runExcelSync?: () => Promise<{ file: string | null; lastSync: number | null }>;
  openExcelSync?: () => Promise<boolean>;
  getBootstrapStatus?: () => Promise<BootstrapStatus>;
  bootstrapAdmin?: (input: BootstrapAdminInput) => Promise<AccountSummary>;
  recoverAdmin?: (input: { token: string; newPassword: string }) => Promise<{ username: string }>;
  getSheetsSyncStatus?: () => Promise<SheetsSyncStatus>;
  getSheetsConfig?: () => Promise<{ configured: boolean; restartRequired: boolean; legacy?: boolean }>;
  saveSheetsConfig?: (input: { webhookUrl: string; secret: string; futureSalesOnly: boolean }) => Promise<{ saved: boolean; restartRequired: boolean }>;
  pingSheetsConfig?: (input: { webhookUrl: string; secret: string }) => Promise<{ connected: boolean }>;
  syncSheetsNow?: () => Promise<SheetsSyncResult>;
  adjustStock(input: AdjustmentInput): Promise<AdjustmentResult>;
  listBackups(): Promise<BackupEntry[]>;
  createBackup(): Promise<BackupEntry>;
  restoreBackupTest(name: string): Promise<{ destinationPath: string }>;
  readonly authMode: AuthMode;
  readonly catalogMode: CatalogMode;
  login(username: string, password: string): Promise<LoginResult>;
  logout(): Promise<void>;
  changePassword(input: { oldPassword: string; newPassword: string }): Promise<void>;
  resetAccountPassword(userId: number, input: { newPassword: string }): Promise<void>;
  /** `GET /auth/me`; profil/role diambil ulang dari backend, bukan dari UI. */
  getProfile(): Promise<SessionUser>;
  listAccounts(): Promise<AccountSummary[]>;
  createAccount(input: CreateAccountInput): Promise<AccountSummary>;
  setAccountActive(userId: number, active: boolean): Promise<AccountSummary>;
  /** Katalog master TASK-010/TASK-012. */
  listCategories(): Promise<CategorySummary[]>;
  createCategory(name: string): Promise<CategorySummary>;
  listSuppliers(): Promise<SupplierSummary[]>;
  createSupplier(name: string): Promise<SupplierSummary>;
  updateSupplier?(supplierId: number, name: string): Promise<SupplierSummary>;
  listCatalogProducts(options?: CatalogQuery): Promise<CatalogProduct[]>;
  createProduct(input: CreateProductInput): Promise<CatalogProduct>;
  updateProduct(productId: number, input: UpdateProductInput): Promise<CatalogProduct>;
  addBarcode(productId: number, barcode: string): Promise<CatalogProduct>;
  removeBarcode(productId: number, barcode: string): Promise<CatalogProduct>;
  /** Lookup kasir: hanya produk aktif. */
  findActiveProductByBarcode(barcode: string): Promise<ProductSummary | null>;
  searchActiveProducts(query: string): Promise<ProductSummary[]>;
  listProducts(): Promise<ProductSummary[]>;
  /** Shift milik kasir dari sesi backend (TASK-014). */
  getCurrentShift(): Promise<ShiftSummary | null>;
  openShift(input?: { openingCashRp?: number }): Promise<ShiftSummary>;
  getShiftClosePreview(shiftId: number): Promise<ShiftClosePreview>;
  getShiftClosing(shiftId: number): Promise<ShiftClosing>;
  closeShift(shiftId: number, input: { closeKey: string; declaredCashRp: number; varianceNote?: string | null }): Promise<ShiftClosing>;
  /** Kandidat V2-WP-038 / V2-WP-037: struk tutup shift read-only dari snapshot closing. */
  getShiftClosingReceipt?(shiftId: number): Promise<ShiftClosingReceiptDto>;
  /** Kandidat V2-WP-036 / V2-WP-035: operasional kas & persetujuan (opsional). */
  getCashLedgerSummary?(shiftId: number): Promise<CashLedgerSummaryDto>;
  requestCashExpenseApproval?(input: RequestCashApprovalInput): Promise<CashExpenseApprovalDto>;
  approveCashExpense?(approvalId: number, input: { decision: "APPROVED" | "REJECTED"; note?: string | null }): Promise<CashExpenseApprovalDto>;
  recordCashMovement?(input: RecordCashMovementInput): Promise<CashMovementDto & { duplicate: boolean }>;
  /** Checkout dua fase TASK-016, dengan CASH dan QRIS_MANUAL (TASK-037). */
  prepareCheckout(input: PrepareCheckoutInput): Promise<PrepareCheckoutResult>;
  commitCheckout(input: CommitCheckoutInput): Promise<CommitCheckoutResult>;
  getCheckoutStatus(attemptKey: string): Promise<CheckoutStatusResult>;
  /** TASK-021: baca struk dari sale tersimpan (reprint tidak membuat sale baru). */
  getRecentSales(options?: { startMs?: number; endMs?: number; limit?: number; offset?: number }): Promise<Array<{ saleId: number; saleNo: string; committedAtMs: number; totalRp: number; method: SaleDisplayMethod }>>;
  getSaleReceipt(saleId: number): Promise<ReceiptView>;
  printSaleReceipt(saleId: number): Promise<PrintResult>;
  getPrinterConfig?: () => Promise<PrinterConfigDto>;
  setPrinterConfig?: (input: { channel: string; deviceName: string | null; paperWidthMm: number }) => Promise<PrinterConfigDto>;
  printTestSlip?: () => Promise<PrintTestSlipResultDto>;
  /** Laporan ADMIN: omzet CASH dan QRIS dipisah (TASK-037). */
  getPaymentReport(): Promise<PaymentReport>;
  /** Penerimaan ADMIN (TASK-025). Draft dibatalkan di UI tanpa memanggil ini. */
  receiveGoods(input: ReceiveGoodsInput): Promise<ReceiptResult>;
  /** Laporan harian per tanggal/shift dan stok dari ledger (TASK-026). */
  getDailyReport(filter: DailyReportFilter): Promise<DailyReport>;
  getStockReport(filter?: { lowStockThreshold?: number }): Promise<StockReport>;
  /**
   * Kontrak kandidat V2-WP-017/018. Opsional karena route HTTP belum
   * terhubung di backend lokal; UI wajib menampilkan status jujur bila absen.
   */
  listSaleIdentities?: (
    productId?: number,
    options?: { includeInactive?: boolean },
  ) => Promise<SaleIdentityDto[]>;
  createSaleIdentity?: (input: CreateSaleIdentityInput) => Promise<SaleIdentityDto>;
  addIdentityBarcode?: (identityId: number, barcode: string) => Promise<SaleIdentityDto>;
  getIdentityPrice?: (
    identityId: number,
    options?: { atMs?: number; includeInactive?: boolean },
  ) => Promise<IdentityPriceDto | null>;
  addIdentityPrice?: (
    identityId: number,
    input: AddIdentityPriceInput,
  ) => Promise<IdentityPriceDto>;
  lookupSaleIdentityByBarcode?: (
    barcode: string,
    options?: { atMs?: number; includeInactive?: boolean },
  ) => Promise<SaleIdentityLookupDto | null>;
  createPackageComposition?: (
    packageIdentityId: number,
    components: PackageComponentInput[],
  ) => Promise<PackageCompositionDto>;
  getPackageComposition?: (
    packageIdentityId: number,
    version?: number,
    options?: { includeInactive?: boolean },
  ) => Promise<PackageCompositionDto>;
  approvePackageComposition?: (
    packageIdentityId: number,
    version: number,
  ) => Promise<PackageCompositionApprovalDto>;
  getPackageCompositionApproval?: (
    packageIdentityId: number,
    options?: { includeInactive?: boolean },
  ) => Promise<PackageCompositionApprovalDto | null>;
  /**
   * Kontrak kandidat V2-WP-019 / V2-WP-020: simulasi margin vs markup,
   * perlakuan pajak tervalidasi, usulan/persetujuan perubahan harga, & diskon.
   */
  simulateMarkupVsMargin?: (input: SimulateMarkupMarginInput) => Promise<MarkupMarginSimulationResult>;
  listTaxTreatments?: () => Promise<TaxTreatmentDto[]>;
  configureTaxTreatment?: (input: ConfigureTaxTreatmentInput) => Promise<TaxTreatmentDto>;
  listPriceProposals?: (productId?: number) => Promise<PriceProposalDto[]>;
  createPriceProposal?: (input: CreatePriceProposalInput) => Promise<PriceProposalDto>;
  approvePriceProposal?: (proposalId: number, reviewReason: string) => Promise<PriceProposalDto>;
  rejectPriceProposal?: (proposalId: number, reviewReason: string) => Promise<PriceProposalDto>;
  listDiscountRules?: () => Promise<DiscountRuleDto[]>;
  configureDiscountRule?: (input: ConfigureDiscountRuleInput) => Promise<DiscountRuleDto>;
  updateDiscountRule?: (
    ruleId: number,
    input: Partial<ConfigureDiscountRuleInput> & { expectedVersion?: string },
  ) => Promise<DiscountRuleDto>;
  evaluateCheckoutDiscounts?: (
    input: EvaluateCheckoutDiscountsInput,
  ) => Promise<DiscountEvaluationResult>;
  /**
   * Kontrak kandidat V2-WP-021 / V2-WP-022: penawaran supplier immutable,
   * perbandingan pada satuan/tanggal setara, & riwayat harga beli aktual.
   */
  recordSupplierQuotation?: (
    input: RecordSupplierQuotationInput,
  ) => Promise<SupplierQuotationDto>;
  listSupplierQuotationHistory?: (
    filter?: SupplierQuotationFilter,
  ) => Promise<SupplierQuotationDto[]>;
  compareSupplierQuotations?: (
    input: CompareSupplierQuotationsInput,
  ) => Promise<SupplierQuotationComparisonResult>;
  listPurchasePriceHistory?: (
    filter?: PurchasePriceHistoryFilter,
  ) => Promise<PurchasePriceHistoryEntryDto[]>;
  // Kandidat V2-WP-026 (terhubung ke domain V2-WP-025; opsional agar mock lama tidak rusak)
  recordBatch?: (input: RecordBatchInput) => Promise<BatchRecordDto>;
  listBatches?: (options?: { productId?: number }) => Promise<BatchRecordDto[]>;
  listExpiringBatches?: (query: ExpiringBatchQuery) => Promise<ExpiringBatchDto[]>;
  openOpnameSession?: (input: OpenOpnameSessionInput) => Promise<OpnameSessionDto>;
  recordOpnameCount?: (input: RecordOpnameCountInput) => Promise<OpnameSessionDto>;
  submitOpnameSession?: (sessionId: number) => Promise<OpnameSessionDto>;
  approveOpnameSession?: (sessionId: number) => Promise<OpnameSessionDto>;
  applyOpnameSession?: (input: ApplyOpnameSessionInput) => Promise<ApplyOpnameResultDto>;
  cancelOpnameSession?: (input: CancelOpnameSessionInput) => Promise<OpnameSessionDto>;
  getOpnameSession?: (sessionId: number) => Promise<OpnameSessionDto>;
  // Kandidat V2-WP-028 (terhubung ke domain V2-WP-027; opsional agar mock lama tidak rusak)
  candidatePaymentsEnabled?: boolean;
  commitSplitCheckout?: (input: SplitCheckoutInput) => Promise<SplitCheckoutResult>;
  validateEdcManualPayment?: (input: EdcManualValidationInput) => Promise<EdcManualValidationResult>;
  // Kandidat V2-WP-031 (terhubung ke domain V2-WP-030; opsional agar mock lama tidak rusak)
  candidateMemberEnabled?: boolean;
  // Kandidat V2-WP-041 (terhubung ke domain V2-WP-040; default nonaktif / fail-closed)
  candidateDesktopReportsEnabled?: boolean;
  getDesktopSalesHistory?: (filter: DesktopSalesHistoryFilter) => Promise<DesktopSalesHistoryDataset>;
  getProfitMarginDataset?: (filter: DailyReportFilter) => Promise<ProfitMarginDataset>;
  getSupplierPurchasesDataset?: (filter: DailyReportFilter) => Promise<SupplierPurchasesDataset>;
  getTopProductsDataset?: (
    filter: DailyReportFilter & { sortBy?: "UNITS" | "REVENUE"; limit?: number },
  ) => Promise<TopProductsDataset>;
  getMembershipAllocationDataset?: (filter?: { periodKey?: string }) => Promise<MembershipAllocationDataset>;
  getReceivablesDataset?: (filter?: {
    periodKey?: string;
    onlyOutstanding?: boolean;
  }) => Promise<ReceivablesDataset>;
  getOperationalFinanceDataset?: (filter: DailyReportFilter) => Promise<OperationalFinanceDataset>;
  getShiftDepositsDataset?: (filter: DailyReportFilter) => Promise<ShiftDepositsDataset>;
  createMember?: (input: CreateMemberCandidateInput) => Promise<MemberPublicSummary>;
  lookupMembers?: (query: LookupMembersQuery) => Promise<MemberPublicSummary[]>;
  setMemberStatus?: (memberId: number, input: SetMemberStatusInput) => Promise<MemberPublicSummary>;
  checkMemberCreditEligibility?: (memberId: number) => Promise<MemberPublicSummary>;
  // Kandidat V2-WP-034 (terhubung ke domain V2-WP-032/033; opsional, fail-closed)
  getAllocationBalance?: (memberId: number, periodKey: string) => Promise<AllocationBalanceDto>;
  topUpAllocation?: (input: TopUpAllocationInput) => Promise<AllocationEntryDto>;
  commitAllocationCheckout?: (
    input: CommitAllocationCheckoutInput,
  ) => Promise<CommitAllocationCheckoutResultDto>;
  configureCreditPolicy?: (input: ConfigureCreditPolicyInput) => Promise<CreditPolicyDto>;
  commitCreditCheckout?: (
    input: CommitCreditCheckoutInput,
  ) => Promise<CommitCreditCheckoutResultDto>;
  repayReceivable?: (input: RepayReceivableInput) => Promise<ReceivableEntryResultDto>;
  settleSalaryDeduction?: (
    input: SettleSalaryDeductionInput,
  ) => Promise<ReceivableEntryResultDto>;
  getBillingStatement?: (memberId: number, periodKey: string) => Promise<BillingStatementDto>;
  getMemberTransactionHistory?: (memberId: number) => Promise<MemberTransactionHistoryDto>;
  getMemberBillingSummary?: (
    filter?: MemberBillingSummaryFilter,
  ) => Promise<MemberBillingSummaryRow[]>;
}

export interface SupplierQuotationDto {
  id: number;
  supplierId: number;
  supplierName: string;
  productId: number;
  productSku: string;
  productName: string;
  unitCode: string;
  quotedPriceRp: number;
  quotedAtMs: number;
  validUntilMs: number | null;
  note: string | null;
  recordedBy: number;
  recordedAtMs: number;
  isActualCost: false;
  costBasis: "QUOTATION";
}

export interface RecordSupplierQuotationInput {
  supplierId: number;
  productId: number;
  unitCode: string;
  quotedPriceRp: number;
  quotedAtMs: number;
  validUntilMs?: number | null;
  note?: string | null;
}

export interface SupplierQuotationFilter {
  supplierId?: number;
  productId?: number;
  unitCode?: string;
  fromMs?: number;
  toMs?: number;
}

export interface CompareSupplierQuotationsInput {
  productId: number;
  unitCode: string;
  asOfMs?: number;
  fromMs?: number;
}

export interface SupplierQuotationComparisonRow {
  quotationId: number;
  supplierId: number;
  supplierName: string;
  unitCode: string;
  quotedPriceRp: number;
  quotedAtMs: number;
  validUntilMs: number | null;
  priceDiffFromLowestRp: number;
  isLowest: boolean;
}

export interface SupplierQuotationComparisonResult {
  productId: number;
  productSku: string;
  productName: string;
  unitCode: string;
  asOfMs: number;
  fromMs: number | null;
  isActualCost: false;
  costBasis: "QUOTATION";
  quotes: SupplierQuotationComparisonRow[];
}

export interface PurchasePriceHistoryFilter {
  supplierId?: number;
  productId?: number;
  unitCode?: string;
  fromMs?: number;
  toMs?: number;
  limit?: number;
}

export interface PurchasePriceHistoryEntryDto {
  receiptItemId: number;
  receiptId: number;
  receiptKey: string;
  supplierId: number;
  supplierName: string;
  productId: number;
  sku: string;
  productName: string;
  unitCode: "BASE";
  quantity: number;
  purchasePriceRp: number | null;
  costRecorded: boolean;
  costBasis: "ACTUAL_RECEIPT";
  receivedBy: number;
  receivedByUsername: string;
  committedAtMs: number;
}

export type PricingRoundingPolicy = "ROUND" | "FLOOR" | "CEIL";
export type TaxTreatmentMode = "NONE" | "INCLUDED" | "EXCLUDED";
export type PricingFormulaMode = "MARKUP" | "MARGIN";
export type DiscountRuleKind = "NOMINAL" | "PERCENT_BPS";

export interface SimulateMarkupMarginInput {
  costRp: number;
  sellingPriceRp: number;
}

export interface MarkupMarginSimulationResult {
  costRp: number;
  sellingPriceRp: number;
  diffRp: number;
  markupBps: number;
  marginBps: number;
  markupPct: number;
  marginPct: number;
  persisted: false;
}

export interface TaxTreatmentDto {
  id: number;
  code: string;
  name: string;
  taxMode: TaxTreatmentMode;
  rateBps: number;
  roundingPolicy: PricingRoundingPolicy;
  version: number;
  effectiveAtMs: number;
  active: boolean;
  createdBy: number;
  createdAtMs: number;
}

export interface ConfigureTaxTreatmentInput {
  code: string;
  name: string;
  taxMode: TaxTreatmentMode;
  rateBps: number;
  roundingPolicy: PricingRoundingPolicy;
  version: number;
  effectiveAtMs: number;
  active: boolean;
}

export interface PriceProposalDto {
  id: number;
  productId: number;
  beforePriceRp: number;
  costBasisRp: number;
  taxTreatmentId: number | null;
  mode: PricingFormulaMode;
  rateBps: number;
  roundingPolicy: PricingRoundingPolicy;
  roundingStepRp: number;
  proposedPriceRp: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  proposedBy: number;
  proposedAtMs: number;
  reviewedBy: number | null;
  reviewedAtMs: number | null;
  reviewReason: string | null;
}

export interface CreatePriceProposalInput {
  productId: number;
  expectedCurrentPriceRp: number;
  costBasisRp: number;
  taxTreatmentId: number | null;
  mode: PricingFormulaMode;
  rateBps: number;
  roundingPolicy: PricingRoundingPolicy;
  roundingStepRp: number;
  reason: string;
}

export interface DiscountRuleDto {
  id: number;
  code: string;
  name: string;
  kind: DiscountRuleKind;
  value: number;
  maxDiscountRp: number | null;
  minSubtotalRp: number | null;
  stackable: boolean;
  allowedRoles: Array<"ADMIN" | "CASHIER">;
  active: boolean;
  createdBy: number;
  createdAtMs: number;
  version?: string;
}

export interface ConfigureDiscountRuleInput {
  code: string;
  name: string;
  kind: DiscountRuleKind;
  value: number;
  maxDiscountRp: number | null;
  minSubtotalRp: number | null;
  stackable: boolean;
  allowedRoles: Array<"ADMIN" | "CASHIER">;
  active: boolean;
}

export interface EvaluateCheckoutDiscountsInput {
  subtotalRp: number;
  ruleCodes: string[];
  allowInactiveCandidate?: boolean;
}

export interface DiscountEvaluationResult {
  subtotalRp: number;
  totalDiscountRp: number;
  finalTotalRp: number;
  appliedCodes: string[];
}

// ============================================================================
// Kandidat V2-WP-026 (selaras kontrak domain V2-WP-025)
// Status: SEBAGIAN — BIZ-01/04/08/10/11/21 masih PENDING.
// ============================================================================

export type BatchAllocationPolicy = "UNDECIDED_PENDING_BIZ11";
export type OpnameSessionStatus = "DRAFT" | "SUBMITTED" | "APPROVED" | "APPLIED" | "CANCELLED";
export type ExpiryStatus = "EXPIRED" | "EXPIRING_SOON" | "OK" | "NO_EXPIRY";

export interface RecordBatchInput {
  batchKey: string;
  productId: number;
  hasBatch: boolean;
  lotCode?: string | null;
  expiryDate?: string | null;
  quantity: number;
  receiptId?: number | null;
  note?: string | null;
}

export interface BatchRecordDto {
  id: number;
  batchKey: string;
  productId: number;
  hasBatch: boolean;
  lotCode: string | null;
  expiryDate: string | null;
  quantity: number;
  receiptId: number | null;
  allocationPolicy: BatchAllocationPolicy;
  note: string | null;
  actorId: number;
  createdAtMs: number;
  duplicate: boolean;
}

export interface ExpiringBatchQuery {
  asOfDate: string;
  withinDays?: number;
  productId?: number;
  includeExpired?: boolean;
}

export interface ExpiringBatchDto {
  batchId: number;
  productId: number;
  sku: string;
  name: string;
  hasBatch: boolean;
  lotCode: string | null;
  expiryDate: string | null;
  quantity: number;
  daysUntilExpiry: number | null;
  status: ExpiryStatus;
  allocationPolicy: BatchAllocationPolicy;
}

export interface OpenOpnameSessionInput {
  sessionKey: string;
  sessionNo?: string | null;
  productIds: number[];
  note?: string | null;
}

export interface RecordOpnameCountInput {
  sessionId: number;
  productId: number;
  countedOnHand: number;
  reason?: string | null;
}

export interface ApplyOpnameSessionInput {
  sessionId: number;
  applyKey: string;
}

export interface CancelOpnameSessionInput {
  sessionId: number;
  reason: string;
}

export interface OpnameSessionItemDto {
  productId: number;
  sku: string;
  name: string;
  snapshotOnHand: number;
  snapshotWatermarkId: number;
  countedOnHand: number | null;
  varianceDelta: number | null;
  reason: string | null;
  countedBy: number | null;
  countedAtMs: number | null;
  movementId: number | null;
}

export interface OpnameSessionDto {
  id: number;
  sessionKey: string;
  sessionNo: string;
  status: OpnameSessionStatus;
  note: string | null;
  createdBy: number;
  createdAtMs: number;
  submittedBy: number | null;
  submittedAtMs: number | null;
  approvedBy: number | null;
  approvedAtMs: number | null;
  appliedBy: number | null;
  appliedAtMs: number | null;
  cancelledBy: number | null;
  cancelledAtMs: number | null;
  cancelReason: string | null;
  items: OpnameSessionItemDto[];
  duplicate: boolean;
}

export interface ApplyOpnameResultDto {
  session: OpnameSessionDto;
  applyKey: string;
  appliedMovements: Array<{
    productId: number;
    movementId: number;
    previousOnHand: number;
    onHand: number;
    delta: number;
    reason: string;
    snapshotWatermarkId: number;
  }>;
  duplicate: boolean;
}

// ============================================================================
// Kandidat V2-WP-028 (selaras kontrak domain V2-WP-027)
// Status: SEBAGIAN — BIZ-01..07, 12..16, 25 masih PENDING.
// ============================================================================

export type ExternalPaymentStatus = "SUCCEEDED" | "FAILED" | "UNKNOWN";

export interface SplitCheckoutInput {
  attemptKey: string;
  shiftId: number;
  items: Array<{ productId: number; quantity: number }>;
  cashAmountRp: number;
  cashReceivedRp: number;
  qrisAmountRp: number;
  qrisExternalStatus: ExternalPaymentStatus;
  qrisEvidenceRef?: string | null;
}

export interface SplitCheckoutResult extends CommitCheckoutResult {
  payments: Array<CommitCheckoutResult["payment"]>;
  cashReceivedRp: number;
  changeRp: number;
}

export interface EdcManualValidationInput {
  amountRp: number;
  referenceCode: string;
  externalStatus: ExternalPaymentStatus;
}

export interface EdcManualValidationResult {
  method: "EDC_MANUAL";
  amountRp: number;
  referenceCode: string;
  externalStatus: "SUCCEEDED";
  isExternalManual: true;
}

// ============================================================================
// Kandidat V2-WP-031 (selaras kontrak domain V2-WP-030)
// Status: SEBAGIAN — BIZ-12..16 & VAL-02 masih PENDING; jangan aktifkan ke toko.
// ============================================================================

export type MemberGroupCode = "DOSEN" | "KARYAWAN" | "UMUM_PENDING_BIZ12";

export type MemberStatusReasonCode =
  | "ADMIN_ACTIVATED"
  | "ADMIN_DEACTIVATED"
  | "RESIGNED"
  | "GRADUATED"
  | "POLICY_REVIEW"
  | "DATA_CORRECTION"
  | "OTHER";

export interface MemberPublicSummary {
  id: number;
  memberCode: string;
  fullName: string;
  memberGroup: MemberGroupCode;
  active: boolean;
  creditEligible: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CreateMemberCandidateInput {
  memberKey: string;
  memberCode: string;
  identityNo?: string | null;
  fullName: string;
  memberGroup: MemberGroupCode;
  active?: boolean;
  creditEligible?: boolean;
  phone?: string | null;
  note?: string | null;
}

export interface SetMemberStatusInput {
  active: boolean;
  creditEligible?: boolean;
  reasonCode?: MemberStatusReasonCode;
}

export interface LookupMembersQuery {
  code?: string;
  q?: string;
  includeInactive?: boolean;
  limit?: number;
}

// ============================================================================
// Kandidat V2-WP-034 (selaras kontrak domain V2-WP-032/033)
// Status: SEBAGIAN — BIZ-12..16 & VAL-02 masih PENDING; jangan aktifkan ke toko.
// ============================================================================

export type AllocationEntryKind = "TOP_UP" | "CHECKOUT_DEBIT" | "ADJUSTMENT";

export interface TopUpAllocationInput {
  topUpKey: string;
  memberId: number;
  periodKey: string;
  amountRp: number;
  fundingSource: string;
  approvalRef: string;
}

export interface AllocationEntryDto {
  id: number;
  entryKey: string;
  memberId: number;
  periodKey: string;
  kind: AllocationEntryKind;
  deltaRp: number;
  fundingSource: string | null;
  approvalRef: string | null;
  saleId: number | null;
  attemptKey: string | null;
  actorId: number;
  createdAtMs: number;
  balanceAfterRp: number;
  duplicate: boolean;
}

export interface AllocationBalanceDto {
  memberId: number;
  periodKey: string;
  topUpTotalRp: number;
  debitTotalRp: number;
  adjustmentTotalRp: number;
  balanceRp: number;
  /** Selalu false: alokasi tercatat terpisah dari piutang. */
  receivableCreated: false;
}

export interface CommitAllocationCheckoutInput {
  attemptKey: string;
  shiftId: number;
  memberId: number;
  periodKey: string;
  items: Array<{ productId: number; quantity: number }>;
  allocationAmountRp: number;
  cashReceivedRp?: number;
  approvedTotalRp: number;
  approvedUnitPrices?: Array<{ productId: number; unitPriceRp: number }>;
}

export interface CommitAllocationCheckoutResultDto {
  saleId: number;
  saleNo: string;
  attemptKey: string;
  requestHash: string;
  status: "COMMITTED";
  totalRp: number;
  committedAtMs: number;
  memberId: number;
  periodKey: string;
  allocationDebitedRp: number;
  allocationBalanceAfterRp: number;
  cashRemainderRp: number;
  cashReceivedRp: number;
  changeRp: number;
  /** Selalu false: debit alokasi tidak membuat piutang otomatis. */
  receivableCreated: false;
  duplicate: boolean;
}

export type ReceivableEntryKind =
  | "CREDIT_SALE"
  | "REPAYMENT"
  | "SALARY_DEDUCTION_SETTLEMENT";

export type ReceivablePaymentChannel = "CASH" | "SALARY_DEDUCTION" | "BANK_PROOF_MANUAL";

export interface ConfigureCreditPolicyInput {
  memberId: number;
  creditLimitRp: number;
  dueDays?: number | null;
  active?: boolean;
}

export interface CreditPolicyDto {
  memberId: number;
  creditLimitRp: number;
  dueDays: number | null;
  active: boolean;
  updatedBy: number;
  updatedAtMs: number;
}

export interface CommitCreditCheckoutInput {
  attemptKey: string;
  shiftId: number;
  memberId: number;
  periodKey: string;
  items: Array<{ productId: number; quantity: number }>;
  creditAmountRp: number;
  cashReceivedRp?: number;
  approvedTotalRp: number;
  approvedUnitPrices?: Array<{ productId: number; unitPriceRp: number }>;
}

export interface CommitCreditCheckoutResultDto {
  saleId: number;
  saleNo: string;
  attemptKey: string;
  requestHash: string;
  status: "COMMITTED";
  totalRp: number;
  committedAtMs: number;
  memberId: number;
  periodKey: string;
  creditChargedRp: number;
  receivableBalanceAfterRp: number;
  dueAtMs: number | null;
  cashRemainderRp: number;
  cashReceivedRp: number;
  changeRp: number;
  /** Selalu 0: penjualan kredit tidak menjadi kas masuk. */
  cashInflowFromCreditRp: 0;
  duplicate: boolean;
}

export interface RepayReceivableInput {
  repaymentKey: string;
  memberId: number;
  periodKey: string;
  amountRp: number;
  paymentChannel: "CASH" | "BANK_PROOF_MANUAL";
  shiftId?: number;
  evidenceRef?: string;
}

export interface SettleSalaryDeductionInput {
  settlementKey: string;
  memberId: number;
  periodKey: string;
  amountRp: number;
  documentRef: string;
  settlementProofConfirmed: boolean;
}

export interface ReceivableEntryResultDto {
  id: number;
  entryKey: string;
  memberId: number;
  periodKey: string;
  kind: ReceivableEntryKind;
  deltaRp: number;
  paymentChannel: ReceivablePaymentChannel | null;
  evidenceRef: string | null;
  cashMovementId: number | null;
  receivableBalanceAfterRp: number;
  actorId: number;
  createdAtMs: number;
  duplicate: boolean;
}

export interface BillingStatementDto {
  memberId: number;
  periodKey: string;
  creditTotalRp: number;
  repaymentTotalRp: number;
  salaryDeductionTotalRp: number;
  cashRepaidRp: number;
  outstandingRp: number;
}

export interface MemberTransactionHistoryDto {
  memberId: number;
  sales: Array<{
    saleId: number;
    saleNo: string;
    attemptKey: string;
    totalRp: number;
    committedAtMs: number;
    fundingType: "ALLOCATION" | "CREDIT";
  }>;
  allocations: Array<{
    id: number;
    periodKey: string;
    kind: AllocationEntryKind;
    deltaRp: number;
    createdAtMs: number;
  }>;
  receivables: Array<{
    id: number;
    periodKey: string;
    kind: ReceivableEntryKind;
    deltaRp: number;
    paymentChannel: ReceivablePaymentChannel | null;
    cashMovementId: number | null;
    createdAtMs: number;
  }>;
}

export interface MemberBillingSummaryFilter {
  memberId?: number;
  periodKey?: string;
  onlyOutstanding?: boolean;
}

export interface MemberBillingSummaryRow {
  memberId: number;
  memberCode: string;
  fullName: string;
  memberGroup: string;
  periodKey: string;
  creditTotalRp: number;
  repaymentTotalRp: number;
  salaryDeductionTotalRp: number;
  cashRepaidRp: number;
  outstandingRp: number;
}

/** Bukti pendanaan member (NEG-02): membedakan alokasi, piutang kredit, dan pelunasan kas. */
export type MemberFundingProofKind =
  | "ALLOCATION"
  | "CREDIT"
  | "REPAYMENT_CASH"
  | "REPAYMENT_BANK"
  | "SALARY_DEDUCTION";

export interface MemberFundingProofDto {
  kind: MemberFundingProofKind;
  memberId: number;
  memberCode: string;
  memberFullName: string;
  periodKey: string;
  referenceKey: string;
  saleId?: number;
  allocationDebitedRp?: number;
  creditChargedRp?: number;
  cashRemainderRp?: number;
  cashReceivedRp?: number;
  changeRp?: number;
  allocationBalanceAfterRp?: number;
  receivableBalanceAfterRp?: number;
  amountRp?: number;
  evidenceRef?: string | null;
}

export interface DesktopSalesHistoryFilter extends DailyReportFilter {
  limit?: number;
  cursorCommittedAtMs?: number;
  cursorSaleId?: number;
}

export interface DesktopSalesHistoryRow {
  saleId: number;
  saleNo: string;
  committedAtMs: number;
  shiftId: number;
  cashierUsername: string | null;
  totalRp: number;
  payments: Array<{ method: string; amountRp: number }>;
}

export interface DesktopSalesHistoryDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  items: DesktopSalesHistoryRow[];
  hasMore: boolean;
  nextCursor: { committedAtMs: number; saleId: number } | null;
}

export interface ProfitMarginProductRow {
  productId: number;
  sku: string;
  name: string;
  unitsSold: number;
  revenueRp: number;
  knownCostUnits: number;
  missingCostUnits: number;
  knownCostRevenueRp: number;
  knownCostRp: number | null;
  grossProfitOnKnownCostRp: number | null;
  marginPctOnKnownCost: number | null;
}

export interface ProfitMarginDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  totalRevenueRp: number;
  knownCostRevenueRp: number;
  knownCostRp: number | null;
  grossProfitOnKnownCostRp: number | null;
  marginPctOnKnownCost: number | null;
  missingCostItemCount: number;
  costCoveragePct: number | null;
  products: ProfitMarginProductRow[];
}

export interface SupplierPurchaseRow {
  supplierId: number;
  supplierName: string;
  receiptCount: number;
  totalUnits: number;
  pricedItemCount: number;
  unpricedItemCount: number;
  totalKnownPurchaseRp: number;
  coveragePct: number;
}

export interface SupplierPurchasesDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  totalKnownPurchaseRp: number;
  suppliers: SupplierPurchaseRow[];
}

export interface TopProductRow {
  productId: number;
  sku: string;
  name: string;
  totalUnits: number;
  totalRevenueRp: number;
  saleCount: number;
}

export interface TopProductsDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  sortBy: "UNITS" | "REVENUE";
  products: TopProductRow[];
}

export interface MembershipAllocationRow {
  memberId: number;
  memberCode: string;
  fullName: string;
  memberGroup: string;
  periodKey: string;
  topUpTotalRp: number;
  debitTotalRp: number;
  adjustmentTotalRp: number;
  balanceRp: number;
}

export interface MembershipAllocationDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  periodKey: string | null;
  totalTopUpRp: number;
  totalDebitRp: number;
  totalBalanceRp: number;
  rows: MembershipAllocationRow[];
}

export interface ReceivableSummaryRow {
  memberId: number;
  memberCode: string;
  fullName: string;
  memberGroup: string;
  periodKey: string;
  creditAddedRp: number;
  cashRepaidRp: number;
  nonCashRepaidRp: number;
  outstandingRp: number;
}

export interface ReceivablesDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  periodKey: string | null;
  totalCreditAddedRp: number;
  totalCashRepaidRp: number;
  totalNonCashRepaidRp: number;
  totalOutstandingRp: number;
  rows: ReceivableSummaryRow[];
}

export interface OperationalFinanceDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  physicalCash: {
    cashSalesRp: number;
    cashReceivableRepaidRp: number;
    operationalCashInRp: number;
    operationalCashOutRp: number;
    supplierCashOutRp: number;
    netPhysicalCashFlowRp: number;
  };
  nonCash: {
    qrisManualRp: number;
    allocationUsedRp: number;
    creditChargedRp: number;
    bankRepaidRp: number;
    salaryDeductionRp: number;
  };
}

export interface ShiftDepositRow {
  shiftId: number;
  cashierUsername: string | null;
  openedAtMs: number;
  closedAtMs: number | null;
  openingCashRp: number;
  savedCashTotalRp: number | null;
  savedQrisTotalRp: number | null;
  declaredCashRp: number | null;
  varianceRp: number | null;
  varianceNote: string | null;
  operationalCashInRp: number;
  operationalCashOutRp: number;
  supplierCashOutRp: number;
}

export interface ShiftDepositsDataset {
  candidateStatus: "CANDIDATE_PENDING_BIZ";
  pendingBiz: string[];
  startMs: number;
  endMs: number;
  shifts: ShiftDepositRow[];
}
