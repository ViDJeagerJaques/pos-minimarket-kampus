import { describe, expect, it } from "vitest";
import { defaultPage, isPageAllowed, NAV_BY_ROLE } from "./navigation";

describe("V2-WP-016 navigasi role-specific", () => {
  it("ADMIN memiliki 8 entri dan CASHIER tetap pada PageId existing", () => {
    expect(NAV_BY_ROLE.ADMIN).toHaveLength(8);
    expect(NAV_BY_ROLE.CASHIER.map((item) => item.id)).toEqual([
      "cashier",
      "history",
      "shift",
      "password",
    ]);
  });

  it("STOCK_CREW hanya Dashboard, Barang, Penerimaan, Inventaris (4)", () => {
    expect(NAV_BY_ROLE.STOCK_CREW.map((item) => item.label)).toEqual([
      "Dashboard",
      "Barang/Stok",
      "Penerimaan",
      "Inventaris",
    ]);
    expect(NAV_BY_ROLE.STOCK_CREW).toHaveLength(4);
    expect(defaultPage("STOCK_CREW")).toBe("dashboard");
    for (const page of ["dashboard", "products", "receiving", "inventory"] as const) {
      expect(isPageAllowed("STOCK_CREW", page)).toBe(true);
    }
    // Menu bukan otorisasi: halaman admin/kasir tetap ditolak di guard UI.
    for (const page of ["accounts", "backup", "reports", "stock-adjustment", "cashier", "shift"] as const) {
      expect(isPageAllowed("STOCK_CREW", page)).toBe(false);
    }
  });
});
