import { describe, expect, it } from "vitest";
import { defaultPage, isPageAllowed, NAV_BY_ROLE } from "./navigation";

describe("V2-WP-016 navigasi role-specific", () => {
  it("ADMIN memiliki entri Member, Promo Diskon, Harga & Pajak, Supplier, dan Opname & Batch; CASHIER hanya Member dan Promo Diskon", () => {
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "members")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "promo")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "pricing")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "categories")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "suppliers")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "opname-batch")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "sync")).toBe(true);
    expect(NAV_BY_ROLE.ADMIN.some((item) => item.id === "printer")).toBe(true);
    expect(NAV_BY_ROLE.CASHIER.map((item) => item.id)).toEqual([
      "cashier",
      "history",
      "shift",
      "members",
      "promo",
      "printer",
      "password",
    ]);
  });

  it("STOCK_CREW hanya Dashboard, Barang, Penerimaan, Inventaris, dan Ganti Sandi (5)", () => {
    expect(NAV_BY_ROLE.STOCK_CREW.map((item) => item.label)).toEqual([
      "Dashboard",
      "Barang/Stok",
      "Penerimaan",
      "Inventaris",
      "Ganti Sandi",
    ]);
    expect(NAV_BY_ROLE.STOCK_CREW).toHaveLength(5);
    expect(defaultPage("STOCK_CREW")).toBe("dashboard");
    for (const page of ["dashboard", "products", "receiving", "inventory", "password"] as const) {
      expect(isPageAllowed("STOCK_CREW", page)).toBe(true);
    }
    // Menu bukan otorisasi: halaman admin/kasir tetap ditolak di guard UI.
    for (const page of ["accounts", "backup", "reports", "stock-adjustment", "cashier", "shift"] as const) {
      expect(isPageAllowed("STOCK_CREW", page)).toBe(false);
    }
  });
});
