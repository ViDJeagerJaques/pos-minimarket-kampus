export type Role = "ADMIN" | "CASHIER";

/**
 * Identitas aktor diambil dari sesi backend (TASK-009), bukan dari body request.
 * `API_CONTRACT.md` §1 dan `AUTHORIZATION.md` §4.1 melarang mempercayai actor
 * atau role yang dikirim klien.
 */
export type Actor = {
  userId: number;
  role: Role;
};

export type CategoryDto = {
  id: number;
  name: string;
};

export type SupplierDto = {
  id: number;
  name: string;
};

export type ProductDto = {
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
};

export type CreateCategoryInput = {
  name: string;
};

export type CreateSupplierInput = {
  name: string;
};

export type CreateProductInput = {
  categoryId: number;
  sku: string;
  name: string;
  priceRp: number;
  barcodes?: string[];
  supplierIds?: number[];
};

export type UpdateProductInput = {
  name?: string;
  categoryId?: number;
  priceRp?: number;
  active?: boolean;
};

export type LookupOptions = {
  query?: string;
  barcode?: string;
  /** Hanya ADMIN. CASHIER yang meminta ini ditolak 403. */
  includeInactive?: boolean;
  limit?: number;
  offset?: number;
};

export type SaleIdentityKind = "BASE" | "UNIT" | "VARIANT" | "PACKAGE";
export type SaleIdentityRatioStatus = "UNVERIFIED" | "APPROVED";

/**
 * Identitas jual kandidat (V2-WP-017). Default selalu nonaktif dan rasio
 * `UNVERIFIED`; belum boleh dipakai jalur toko sebelum BIZ-01..03 disahkan.
 */
export type SaleIdentityDto = {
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
};

export type CreateSaleIdentityInput = {
  productId: number;
  kind: SaleIdentityKind;
  code: string;
  label: string;
  baseNum?: number;
  baseDen?: number;
};

export type IdentityPriceDto = {
  id: number;
  identityId: number;
  priceRp: number;
  effectiveAtMs: number;
  changedBy: number;
  reason: string;
};

export type AddIdentityPriceInput = {
  priceRp: number;
  effectiveAtMs?: number;
  reason: string;
};

export type PackageComponentInput = {
  componentProductId: number;
  qtyBase: number;
};

export type PackageComponentDto = {
  componentProductId: number;
  qtyBase: number;
};

export type PackageCompositionDto = {
  packageIdentityId: number;
  version: number;
  components: PackageComponentDto[];
};

export type PackageCompositionApprovalDto = {
  packageIdentityId: number;
  compositionVersion: number;
  baseNum: number;
  baseDen: number;
  roundingPolicy: "EXACT";
  approvedBy: number;
  approvedAtMs: number;
};

export type SaleIdentityLookupDto = SaleIdentityDto & {
  priceRp: number | null;
  priceEffectiveAtMs: number | null;
};