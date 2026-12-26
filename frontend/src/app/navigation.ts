import type { Role } from "../api/types";

/**
 * Menu per role sesuai DESIGN_SYSTEM §5.1. Menyembunyikan menu hanya membantu
 * navigasi; backend tetap wajib menolak akses langsung (DEC-014, AUTHORIZATION §1).
 */
export type PageId =
  | "cashier"
  | "history"
  | "shift"
  | "members"
  | "promo"
  | "dashboard"
  | "products"
  | "product-list"
  | "categories"
  | "pricing"
  | "suppliers"
  | "receiving"
  | "stock-adjustment"
  | "opname-batch"
  | "inventory"
  | "reports"
  | "accounts"
  | "sync"
  | "printer"
  | "password"
  | "backup";

export type NavGroup = "Utama" | "Barang & Persediaan" | "Member & Promo" | "Pelaporan" | "Sistem";

export interface NavItem {
  id: PageId;
  label: string;
  group?: NavGroup;
}

export const NAV_BY_ROLE: Record<Role, readonly NavItem[]> = {
  CASHIER: [
    { id: "cashier", label: "Kasir" },
    { id: "history", label: "Riwayat/Struk" },
    { id: "shift", label: "Shift" },
    { id: "members", label: "Member", group: "Member & Promo" },
    { id: "promo", label: "Promo Diskon", group: "Member & Promo" },
    { id: "printer", label: "Printer", group: "Sistem" },
    { id: "password", label: "Ganti Sandi" },
  ],
  /**
   * SK target: ADMIN 8, CASHIER 5, STOCK_CREW 4 (AUTHORIZATION §5).
   * Menu CASHIER untuk Member/Operasional masih tertahan scope dan tidak ditambahkan;
   * 4 entri yang tersedia memakai PageId existing. Menu bukan otorisasi — backend tetap menolak.
   */
  STOCK_CREW: [
    { id: "dashboard", label: "Dashboard", group: "Utama" },
    { id: "products", label: "Barang/Stok", group: "Barang & Persediaan" },
    { id: "receiving", label: "Penerimaan", group: "Barang & Persediaan" },
    { id: "inventory", label: "Inventaris", group: "Barang & Persediaan" },
    { id: "password", label: "Ganti Sandi", group: "Sistem" },
  ],
  ADMIN: [
    { id: "dashboard", label: "Dashboard", group: "Utama" },
    { id: "products", label: "Barang/Stok", group: "Barang & Persediaan" },
    { id: "product-list", label: "Daftar Barang", group: "Barang & Persediaan" },
    { id: "categories", label: "Kategori", group: "Barang & Persediaan" },
    { id: "pricing", label: "Harga & Pajak", group: "Barang & Persediaan" },
    { id: "suppliers", label: "Supplier", group: "Barang & Persediaan" },
    { id: "receiving", label: "Penerimaan", group: "Barang & Persediaan" },
    { id: "stock-adjustment", label: "Koreksi Stok", group: "Barang & Persediaan" },
    { id: "opname-batch", label: "Opname & Batch", group: "Barang & Persediaan" },
    { id: "reports", label: "Laporan", group: "Pelaporan" },
    { id: "members", label: "Member", group: "Member & Promo" },
    { id: "promo", label: "Promo Diskon", group: "Member & Promo" },
    { id: "accounts", label: "Akun", group: "Sistem" },
    { id: "sync", label: "Sinkronisasi", group: "Sistem" },
    { id: "printer", label: "Printer", group: "Sistem" },
    { id: "backup", label: "Cadangan Data", group: "Sistem" },
  ],
};

export function defaultPage(role: Role): PageId {
  return role === "CASHIER" ? "cashier" : "dashboard";
}

export function isPageAllowed(role: Role, page: PageId): boolean {
  return NAV_BY_ROLE[role].some((item) => item.id === page);
}

