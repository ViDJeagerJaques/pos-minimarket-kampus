import { Button } from "../components/Button";
import type { PageId } from "../app/navigation";

interface CrewDashboardPageProps {
  onNavigate: (page: PageId) => void;
}

/**
 * Dashboard Kru Stok (WP-016): ringkasan navigasi kerja, tanpa angka keuangan
 * dan tanpa endpoint laporan ADMIN. Bukan redesign dashboard ADMIN.
 */
export function CrewDashboardPage({ onNavigate }: CrewDashboardPageProps) {
  return (
    <section className="panel" aria-labelledby="crew-dashboard-title">
      <h1 id="crew-dashboard-title" className="page-title">Dashboard Kru Stok</h1>
      <p className="muted">
        Ringkasan pekerjaan persediaan. Angka keuangan dan laporan lintas shift tetap
        dibatasi untuk ADMIN oleh backend.
      </p>
      <div className="report-toolbar" aria-label="Aksi inventaris kru stok">
        <Button variant="secondary" onClick={() => onNavigate("products")}>Lihat Barang</Button>
        <Button variant="secondary" onClick={() => onNavigate("receiving")}>Penerimaan</Button>
        <Button variant="secondary" onClick={() => onNavigate("inventory")}>Inventaris</Button>
      </div>
      <p className="muted">
        Menu membantu navigasi; backend tetap menolak akses yang tidak diizinkan.
      </p>
    </section>
  );
}
