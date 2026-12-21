import type { ExpiryStatus } from "../api/types";

/** Ambang DEMO untuk label "menipis"; ambang resmi menunggu DEC-018/TASK-003. */
export const DEMO_LOW_STOCK_THRESHOLD = 5;

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <span className="badge badge--danger">Stok habis</span>;
  }
  if (stock <= DEMO_LOW_STOCK_THRESHOLD) {
    return <span className="badge badge--warning">Stok menipis</span>;
  }
  return <span className="badge badge--ok">Stok aman</span>;
}

/**
 * Badge status kedaluwarsa batch (kandidat V2-WP-026 / NEG-02).
 * Hanya menampilkan status; tidak pernah memicu mutasi atau penghapusan stok.
 */
export function ExpiryBadge({
  status,
  daysUntilExpiry,
}: {
  status: ExpiryStatus;
  daysUntilExpiry?: number | null;
}) {
  if (status === "EXPIRED") {
    const suffix =
      typeof daysUntilExpiry === "number" && daysUntilExpiry < 0
        ? ` (${Math.abs(daysUntilExpiry)} hari lalu)`
        : "";
    return <span className="badge badge--danger">Kedaluwarsa{suffix}</span>;
  }
  if (status === "EXPIRING_SOON") {
    const suffix = typeof daysUntilExpiry === "number" ? ` (${daysUntilExpiry} hari lagi)` : "";
    return <span className="badge badge--warning">Mendekati kedaluwarsa{suffix}</span>;
  }
  if (status === "OK") {
    const suffix = typeof daysUntilExpiry === "number" ? ` (${daysUntilExpiry} hari lagi)` : "";
    return <span className="badge badge--ok">Batch aman{suffix}</span>;
  }
  return <span className="badge">Tanpa kedaluwarsa</span>;
}

