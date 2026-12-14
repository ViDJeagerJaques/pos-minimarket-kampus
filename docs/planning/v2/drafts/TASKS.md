# TASKS — SAM Mart POS V2

> **Draf paket `B-10` — bukan dokumen aktif.** Berkas ini disusun dari parsing langsung [`TASKS.md`](../../../product/TASKS.md) `v0.4.0` dan draf prasyarat `B-01`–`B-09` pada `master` `01b3e0a`. Dokumen aktif tetap `docs/product/TASKS.md` `v0.4.0` sampai koordinator menyetujui integrasi. **Tidak ada edit ke tracker eksternal `HAHAHA`, tidak ada persetujuan coding untuk `V2-WP-054`–`056`, dan finalisasi ID baru/DAG/alokasi menjadi tugas `C-01`–`C-03`.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Work Package Backlog & Task Governance — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.5.0-DRAFT` — kandidat pengganti [`TASKS.md`](../../../product/TASKS.md) `v0.4.0` |
| Status | `DRAFT` — menunggu review koordinator & konsolidasi Batch C (`C-01`–`C-03`) |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) |
| Paket | `B-10` — Master Prompt Library v2.0; prasyarat `B-01`–`B-09` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/TASKS.md` |
| Lokasi target | `docs/product/TASKS.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-10-tasks`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) (`B-01`), [`REQUIREMENTS.md`](REQUIREMENTS.md) (`B-02`), [`FEATURES.md`](FEATURES.md) (`B-03`), [`DECISIONS.md`](DECISIONS.md) (`B-04`), [`PRD.md`](PRD.md) (`B-05`), [`DATABASE.md`](DATABASE.md) (`B-06`), [`ARCHITECTURE.md`](ARCHITECTURE.md) (`B-07`), [`AUTHORIZATION.md`](AUTHORIZATION.md) (`B-08`), [`ROADMAP.md`](ROADMAP.md) (`B-09`) |

## 2. Backlog Model

Model backlog memisahkan **7 artefak berbeda** (tidak boleh dicampur atau membuat 1 task per `INV`):
1. **Work Package (`V2-WP-001`..`V2-WP-052` + kandidat `V2-WP-053`..`056`):** Unit pengiriman ber-gate dan ber-PR.
2. **Subtask (`V2-TASK-001`..`V2-TASK-200`):** Rincian langkah historis di dalam WP (`v0.4.0` §4–§5).
3. **Requirement / Capability (`FR-*`, `NFR-*`, `BR-*`, `CT-*`, `DM-*`, `INV-*`):** Spesifikasi kebutuhan (`B-02`/`B-05`).
4. **Gap (`GAP-001..107`, `GAP-V2-001..016`):** Celah/defect hasil audit A-03.
5. **Decision (`DEC-*`, `VAL-*`, `BIZ-*`, `DR-V2-*`):** Persetujuan aturan bisnis/arsitektur.
6. **Test & Release Gate (`AUTH-*`, `AC-B02-*`, `M-DEMO`, `M-PROD-GO`, `M-COMM`):** Bukti verifikasi.
7. **Planning Batches (`Batch A`, `B-01..13`, `C-01..05`, `D-01..05`, `Batch H`):** Paket dokumentasi/tata kelola perencanaan, **terpisah** dari backlog implementasi `V2-WP-*`.

## 3. Historical WP/Subtask Inventory

Parsing langsung `docs/product/TASKS.md` `v0.4.0` (`2153` baris) memverifikasi:
- **`52` Work Package repo:** `V2-WP-001` s/d `V2-WP-052` (terhubung ke `V2-WPP-001`..`052`).
- **`200` Subtask historis:** `V2-TASK-001` s/d `V2-TASK-200` (`v0.4.0` §4–§5).
- **`41` Task MVP historis:** `TASK-001` s/d `TASK-041` (`v0.4.0` §7).
- **Status WP Historis yang Dipertahankan Jujur (`PROGRESS.md`):**
  - `V2-WP-001`: Dilaporkan selesai melalui PR #60 (`d9db43b` / `b05cae6`); laporan `.md` terpisah di `docs/laporan/` belum tersedia.
  - `V2-WP-002`: Observasi & konsolidasi dilakukan; laporan formal `docs/laporan/V2-WP-002.md` & validasi bisnis pengelola masih menunggu review.
  - `V2-WP-003`: Terakhir dilaporkan dalam `REVIEW`; menunggu verifikasi kelengkapan laporan formal & uji fisik/sandbox.
  - WP lain (`V2-WP-004`..`052`): Status eksekusi di `master` belum diverifikasi terpisah (`NOT STARTED` / `UNKNOWN` bila belum ada bukti laporan di `docs/laporan/`).

## 4. Work Package Disposition Register

Seluruh **52 WP repo (`V2-WP-001`..`V2-WP-052`)** dan **4 kandidat tracker (`V2-WP-053`..`V2-WP-056`)** diberi disposisi eksplisit tanpa menghapus ID lama:

| WP ID | Judul Ringkas | Fase | Kategori | Disposisi | Readiness | PIC / Reviewer | Dependensi & Blocker Utama |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `V2-WP-001` | Rekonsiliasi baseline dokumen & tracker | `PH-00` | `noncoding` | `PRESERVE` | `READY` | David / Naazmi | Dilaporkan selesai PR #60; perlu laporan `docs/laporan/` |
| `V2-WP-002` | Persiapan & pelaksanaan validasi lapangan | `PH-00` | `noncoding` | `VERIFY` | `CONDITIONAL` | David / Naazmi | Menunggu laporan formal & jawaban `VAL-01..09`, `BIZ-01..25` |
| `V2-WP-003` | Audit HEAD, regresi sandbox & startup offline | `PH-01` | `mixed` | `VERIFY` | `CONDITIONAL` | Naazmi / Rahmat | Dilaporkan `REVIEW`; verifikasi bukti & `task-033` |
| `V2-WP-004` | Regresi keamanan lokal & audit aktivitas | `PH-01` | `coding` | `VERIFY` / `EXTEND` | `CONDITIONAL` | Rahmat / Naazmi | `V2-WP-003`; cakup `CF-05`, `CF-13`, `NFR-03` |
| `V2-WP-005` | Regresi backup, restore & pemulihan operasional | `PH-01` | `mixed` | `EXTEND` | `CONDITIONAL` | Naazmi / Rahmat | `V2-WP-007`; perluas `11 -> 21+` tabel & wajib `FR-107` (§11.5) |
| `V2-WP-006` | Reproduksi & remediasi publikasi Excel lokal | `PH-01` | `coding` | `FIX` | `CONDITIONAL` | Rahmat / Naazmi | Tutup TOCTOU `GAP-083` (`DR-V2-007`) |
| `V2-WP-007` | Audit & stabilisasi antrean Sheets existing | `PH-01` | `coding` | `FIX` / `EXTEND` | `CONDITIONAL` | Rahmat / Naazmi | `sync_outbox` + dead-letter (`DR-V2-030`, `GAP-V2-011`) |
| `V2-WP-008` | Regresi katalog, supplier & ledger existing | `PH-03` | `coding` | `PRESERVE` / `TEST` | `READY` | Naazmi / Rahmat | Independen aman jika ditugaskan eksplisit |
| `V2-WP-009` | Regresi alur kasir existing & fokus scanner | `PH-01` | `coding` | `PRESERVE` / `FIX` | `READY` | Naazmi / Syafroni | Tambah regression test mitigasi `GAP-V2-001` (`DR-V2-004`) |
| `V2-WP-010` | Review scope rilis & keputusan arsitektur | `PH-02` | `noncoding` | `DECIDE` | `CONDITIONAL` | David / Naazmi | `V2-WP-001..003`; ikat hasil Batch B (`B-01..B-13`) |
| `V2-WP-011` | Kontrak katalog, biaya, supplier, stok & migrasi | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | David / Rahmat | `V2-WP-002`; terikat `BIZ-01..11`, `A-B04-41` |
| `V2-WP-012` | Kontrak checkout, alokasi, piutang & keuangan | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | David / Rahmat | `V2-WP-002`, `011`; terikat `DR-V2-005` (`LIMIT 1`), `BIZ-12..17`, `25` |
| `V2-WP-013` | Kontrak RBAC, ownership & approval | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | David / Rahmat | `V2-WP-002`, `004`; terikat `BIZ-21/22/24`, `SYSTEM_ADMIN` |
| `V2-WP-014` | Kontrak dataset & akses monitoring | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | Rahmat / David | `V2-WP-002`, `007`; `CT-04` read-only mutlak |
| `V2-WP-015` | Migrasi role & guard backend | `PH-02` | `coding` | `IMPLEMENT` / `EXTEND` | `BLOCKED` | Rahmat / David | `V2-WP-011`, `013`, `BIZ-21/24` (4 role desktop) |
| `V2-WP-016` | Navigasi role, akun & workspace Kru Stok | `PH-02` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-015`, `BIZ-21/24` |
| `V2-WP-017` | Domain multi-satuan, barcode, paket & varian | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-011`, `BIZ-01..03` |
| `V2-WP-018` | Admin barang: satuan, barcode, paket & varian | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-017`, `BIZ-01..03` |
| `V2-WP-019` | Domain HPP, pajak, harga, approval & diskon | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-011`, `023`, `BIZ-04..07`, `GAP-V2-001` |
| `V2-WP-020` | Admin harga, rekomendasi & diskon | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-019`, `BIZ-04..07` |
| `V2-WP-021` | Supplier: penawaran & histori harga backend | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-008`, `011`, `017`, `023` |
| `V2-WP-022` | Admin supplier: penawaran, histori & notifikasi | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-011`, `021` |
| `V2-WP-023` | Domain penerimaan & faktur pembelian | `PH-04` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-008`, `011`, `BIZ-08`, `BIZ-10` |
| `V2-WP-024` | Admin/Kru Stok: penerimaan & faktur | `PH-04` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-023`, `BIZ-08`, `FR-087` |
| `V2-WP-025` | Domain batch, expiry & stock opname | `PH-04` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-008`, `011`, `023`, `BIZ-11` |
| `V2-WP-026` | Admin/Kru Stok: batch, opname & expiry | `PH-04` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-011`, `025`, `BIZ-11` |
| `V2-WP-027` | Checkout backend: satuan, diskon, EDC & split | `PH-05` | `coding` | `FIX` / `EXTEND` | `BLOCKED` | Rahmat / David | `V2-WP-009`, `012`, `017`, `019`, hapus `LIMIT 1` (`DR-V2-005`), `BIZ-25` |
| `V2-WP-028` | Kasir: keranjang multi-satuan & metode bayar | `PH-05` | `coding` | `FIX` / `EXTEND` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-027`, `GAP-V2-001`, `FR-087` |
| `V2-WP-029` | Identitas toko, struk & riwayat | `PH-05` | `coding` | `EXTEND` | `CONDITIONAL` | Syafroni / Rahmat | `V2-WP-012`, `013`, `GAP-V2-013`, `VAL-04` |
| `V2-WP-030` | Domain master member & identifikasi | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-012`, `VAL-02`, `BIZ-12` |
| `V2-WP-031` | Admin/Kasir: master & lookup member | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-030`, `VAL-02` |
| `V2-WP-032` | Domain alokasi bulanan & checkout | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-009`, `012`, `030`, `BIZ-13/14/16` |
| `V2-WP-033` | Domain kredit, piutang, pelunasan & tagihan | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-009`, `012`, `030`, `032`, `BIZ-12/15/16` |
| `V2-WP-034` | Admin/Kasir: alokasi, kredit, pelunasan & tagihan | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-032`, `033`, `VAL-02` |
| `V2-WP-035` | Domain kas masuk/keluar, supplier payment | `PH-07` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | `V2-WP-012`, `023`, `BIZ-09` |
| `V2-WP-036` | Admin/Kasir: operasional kas & approval | `PH-07` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-035`, `BIZ-09` |
| `V2-WP-037` | Domain modal, rekap, selisih, setoran & closing | `PH-07` | `coding` | `EXTEND` | `BLOCKED` | Rahmat / David | `V2-WP-009`, `012`, `035`, `BIZ-17`, `VAL-05` |
| `V2-WP-038` | Kasir: shift, rekonsiliasi & struk setoran | `PH-07` | `coding` | `EXTEND` | `BLOCKED` | Syafroni / Naazmi | `V2-WP-037`, `BIZ-17` |
| `V2-WP-039` | Regresi dashboard & laporan existing | `PH-08` | `coding` | `PRESERVE` / `TEST` | `READY` | Naazmi / Syafroni | Independen aman jika ditugaskan eksplisit |
| `V2-WP-040` | Dataset laporan desktop lintas domain | `PH-08` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Rahmat / David | `010..012`, `019`, `023`, `032..035`, `037`, `039`, `GAP-V2-002` |
| `V2-WP-041` | Dashboard & laporan desktop Admin | `PH-08` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | `010`, `011`, `039`, `040` |
| `V2-WP-042` | Sinkronisasi dataset Google Sheets & status lokal | `PH-08` | `coding` | `EXTEND` | `CONDITIONAL` | Rahmat / David | `V2-WP-007`, `014` |
| `V2-WP-043` | Konfigurasi Looker Studio Manajer & Owner | `PH-08` | `noncoding` | `IMPLEMENT` / `OPERATE` | `BLOCKED` | Naazmi / Rahmat | `V2-WP-014`, `042`, `CT-04` |
| `V2-WP-044` | Evaluasi integrasi opsional Telegram & Drive | `PH-08` | `noncoding` | `DEFER` | `DEFERRED` | David / Rahmat | `FR-073`, `FR-074` (`POST-LAUNCH`/`COMMERCIAL`) |
| `V2-WP-045` | Konfigurasi printer & uji perangkat toko/installer | `PH-09` | `mixed` | `TEST` / `OPERATE` | `BLOCKED` | Naazmi / Syafroni | `002`, `003`, `011`, `VAL-04`, `BIZ-20` |
| `V2-WP-046` | Staging, mapping & rekonsiliasi migrasi RitelTeam | `PH-09` | `mixed` | `IMPLEMENT` | `BLOCKED` | David / Rahmat | `002`, `011`, `VAL-03`, `BIZ-18` |
| `V2-WP-047` | Rehearsal migrasi & rollback | `PH-09` | `mixed` | `TEST` / `OPERATE` | `BLOCKED` | Rahmat / Naazmi | `005`, `046`, `BIZ-19` |
| `V2-WP-048` | Regresi kandidat rilis & UAT teknis | `PH-09` | `mixed` | `TEST` | `BLOCKED` | Naazmi / Rahmat | `003..006`, `008..010`, `039`, `045`, `047` |
| `V2-WP-049` | Pelatihan operator, UAT pengelola & GO/NO-GO | `PH-09` | `noncoding` | `OPERATE` | `BLOCKED` | David / Naazmi | `005`, `045`, `047`, `048`, `051`, `BIZ-23` |
| `V2-WP-050` | Evaluasi retur, void, refund & dashboard custom | `PH-10` | `noncoding` | `DEFER` | `DEFERRED` | David / Rahmat | `FR-050`, `VAL-02`, `BR-19` |
| `V2-WP-051` | Runbook dukungan & triage pascarilis | `PH-10` | `noncoding` | `DOCUMENT` / `OPERATE` | `READY` | Naazmi / David | Independen aman; wajib selaras §11.5 (`FR-110`) |
| `V2-WP-052` | Evaluasi penggunaan & optimasi pascarilis | `PH-10` | `noncoding` | `DEFER` | `DEFERRED` | David / Naazmi | `V2-WP-049`, `051` |
| `V2-WP-053` | Pengamanan penutupan aplikasi (Close Guard) | `PH-01` | `coding` | `FIX` | `CONDITIONAL` | Syafroni & Rahmat / David | Kandidat tracker; `GAP-V2-004`, `DR-V2-006`, `FR-109` (wajib Hari-1) |
| `V2-WP-054` | Evaluasi konsinyasi | `PH-04` | `noncoding` | `DECIDE` / `DEFER` | `BLOCKED` | David / Pengelola | Kandidat tracker; **BELUM disetujui coding** (`DR-V2-014`) |
| `V2-WP-055` | Evaluasi pembelian tempo & utang supplier | `PH-04` | `noncoding` | `DECIDE` / `DEFER` | `BLOCKED` | David / Pengelola | Kandidat tracker; **BELUM disetujui coding** (`DR-V2-014`) |
| `V2-WP-056` | Evaluasi akses tulis Manajer | `PH-08` | `noncoding` | `DECIDE` / `DEFER` | `BLOCKED` | David / Pengelola | Kandidat tracker; **DITAHAN (`CT-04`, `DR-V2-021`)** |

## 5. Candidate Extensions and New Work

Item berikut belum tercakup penuh oleh 52 WP lama dan diusulkan untuk konsolidasi/penomoran unik pada **`C-01`** (belum diberi ID final sebelum cek keunikan koordinator):
1. **`CAND-WP-PERF-50K` (`GAP-V2-002`, `NFR-09`, `DR-V2-008`):** FTS5/prefix index, *keyset pagination* >100 transaksi, & benchmark sintetis 100k SKU / 5M baris.
2. **`CAND-WP-SYSADMIN-REC` (`GAP-V2-005`, `FR-077`, `FR-108`, `ADD-010/017/018/026`, §11.5):** `SYSTEM_ADMIN` (dipegang tim pengembang, diajukan ke pengelola via `BIZ-21`), Control Center lokal, & `emergency_recovery_tokens` wajib Hari-1.
3. **`CAND-WP-BCP-DRP` (`GAP-V2-012`, `FR-107`, `FR-110`, `NFR-13`, `ADD-024/025/029/030`, §11.5):** Restore operasional berotorisasi, SOP BCP/DRP, drill restore, & teknisi cadangan wajib Hari-1.
4. **`CAND-WP-DCC` (`GAP-V2-006`, `ADD-021/023`, `DR-V2-022`):** Developer Control Center Rp0, Support Bundle penuh (`INV-DOM20-003`), & updater (`COMMERCIAL`).

## 6. Task Contract Schema

Setiap WP yang akan dieksekusi wajib memiliki 16 field kontrak: (1) ID/Judul/Tujuan, (2) Scope & Out-of-Scope, (3) File/Modul Terdampak, (4) Source ID (`FR`/`INV`/`GAP`/`DR-V2`/`BIZ`), (5) Readiness, (6) Status Kerja, (7) Prioritas, (8) Target Rilis, (9) Dependensi, (10) PIC & Reviewer, (11) Estimasi Jam (`CANDIDATE`), (12) Acceptance Criteria, (13) Pengujian Wajib, (14) Bukti Pekerjaan, (15) Blocker, (16) Handover.

## 7. Domain Workstreams

Urutan wajib per irisan domain: **`Contract (B-06/07/08) → DB/Backend → Frontend → Integration → QA/Regression`**. Frontend **dilarang** dikerjakan untuk kontrak API yang belum direview dan **dilarang** menampilkan fitur simulasi UI yang tidak didukung backend (`GAP-V2-001`).

## 8. Dependency and Readiness Rules

- **Pemisahan Dependensi (`REV-A02-07`):** Bedakan dependensi konseptual (mis. HPP butuh harga beli) dari dependensi implementasi (mis. *split payment* butuh refaktor `LIMIT 1` pada `V2-WP-027`). Siklus dipecah via *contract staging*; **DAG final disusun di `C-02`**.
- **Readiness (`READY`/`CONDITIONAL`/`BLOCKED`/`DEFERRED`)** tidak boleh dicampur dengan status kerja (`NOT STARTED`..`DONE`).

## 9. Priority and Release Mapping

Pemetaan 52 WP + 4 kandidat ke `201 INV` (`P0=118`, `P1=65`, `P2=16`, `P3=2`) dan 4 track rilis (`M-DEMO`, `M-PROD-GO`, `POST-LAUNCH`, `COMMERCIAL`/`FUTURE`) mengikuti [`ROADMAP.md`](ROADMAP.md) §5 & §8 tanpa memecah `1 INV = 1 WP`.

## 10. Team and Review Boundaries

- **David:** Koordinasi, DB, skema, review integrasi, sinkronisasi `B-01..13` & `C-01..05`.
- **Syafroni:** Frontend kasir/admin, close guard UI, AutoSave, shortcut.
- **Rahmat:** Backend `node:http`, SQLite/migrasi, checkout, RBAC, backup/sync.
- **Naazmi:** QA, uji fisik hardware, test plan keandalan, laporan & dokumentasi.
- **Sikap Koordinator (`BIZ-21`):** Role `SYSTEM_ADMIN` dipegang tim pengembang dan **diajukan ke pengelola untuk disahkan (`BIZ-21`)** sebelum migrasi role aktif.
- **Aturan Kerja Paralel (`AGENTS.md` §16.F):** Tidak menimpa laporan/status anggota lain; tidak mengubah `master` langsung.

## 11. Definition of Ready

Sebuah WP berstatus `READY` hanya jika: (1) PIC & reviewer jelas, (2) scope & out-of-scope direview, (3) prasyarat & kontrak API/DB/RBAC tersedia, (4) keputusan `BIZ`/`VAL` terkait sudah sah (atau secara eksplisit hanya mengerjakan fixture independen yang mudah dibalik), (5) lingkungan sandbox/DB development terisolasi siap, dan (6) AC & uji minimum tertulis.

## 12. Definition of Done

Sebuah WP berstatus `DONE` hanya jika: (1) seluruh AC terpenuhi, (2) uji unit/integrasi/negatif lulus tanpa assertion yang dilonggarkan, (3) **laporan task (`docs/laporan/V2-WP-XXX.md`) & kandidat checkpoint `PROGRESS.md` diperbarui jujur** (`AGENTS.md` §10 & §16), (4) review silang oleh reviewer/koordinator lulus, (5) PR di-merge (untuk coding), dan (6) tracker `HAHAHA` direkonsiliasi melalui mekanisme review.

## 13. Status Transitions

| Status Kerja | Makna & Transisi | Aktor Penetap |
| --- | --- | --- |
| `NOT STARTED` | Belum mulai dikerjakan | Koordinator / Backlog |
| `IN PROGRESS` | Sedang dikerjakan pada branch aktif | PIC / AI Agent |
| `PARTIAL` | Sebagian selesai / tertahan di tengah sesi | PIC / AI Agent |
| `BLOCKED` | Terhenti oleh blocker teknis/kontrak/`BIZ` | PIC / AI Agent |
| `REVIEW` | Pekerjaan & uji relevan selesai; **batas tertinggi yang diajukan agent** | PIC / AI Agent |
| `CHANGES REQUESTED` | Reviewer meminta perbaikan | Reviewer / Koordinator |
| `DONE` | Diterima reviewer & seluruh DoD terpenuhi | Reviewer / Koordinator |
| `DEFERRED` | Ditunda eksplisit sesuai keputusan scope | Koordinator / Pengelola |

## 14. Evidence and Report Workflow

- **Coding (`V2-WP-*`):** Wajib memakai [`TASK-REPORT.md`](../../../templates/TASK-REPORT.md) di `docs/laporan/V2-WP-XXX.md`.
- **Non-coding (`B-*`, `C-*`, `D-*`, observasi):** Memakai [`NON-CODING-REPORT.md`](../../../templates/NON-CODING-REPORT.md) di `docs/laporan/<PAKET-ID>.md`.
- **Kejujuran Uji:** Tes yang belum dijalankan wajib ditulis `NOT RUN`; bukti historis `509/509` diberi tanggal & SHA `09d990f`; seluruh pengujian hanya memakai data sintetis. Tracker `HAHAHA` tidak diubah pada paket ini (`C-05`).

## 15. Gap/INV Crosswalk

| Gap / ADD | Topik Kritis | WP Terkait (Existing / Kandidat) | Gate Rilis |
| --- | --- | --- | --- |
| `GAP-V2-001` | Selisih harga promo/poin UI vs backend | `V2-WP-009`, `019`, `027`, `028` (`DR-V2-004`) | `M-DEMO` & `M-PROD-GO` |
| `GAP-V2-002` | Skalabilitas `50.000` SKU & paginasi >100 | `V2-WP-008`, `040`, `CAND-WP-PERF-50K` (`DR-V2-008`) | `M-PROD-MIG` |
| `GAP-V2-003` | `LIMIT 1` pada `payments` | `V2-WP-012`, `027` (`DR-V2-005`) | `M-PROD-CORE` |
| `GAP-V2-004` | Close guard & graceful shutdown | `V2-WP-053` (`DR-V2-006`) | `M-PROD-CORE` |
| `GAP-V2-005`, `ADD-017/026` | `SYSTEM_ADMIN`, Control Center, & recovery darurat §11.5 | `V2-WP-013`, `015`, `CAND-WP-SYSADMIN-REC` (`DR-V2-019/020`) | `M-PROD-CORE` (recovery) / `CONDITIONAL` (`SYSTEM_ADMIN`) |
| `GAP-V2-006`, `ADD-023` | Developer Control Center Rp0 | `CAND-WP-DCC` (`DR-V2-022`) | `M-COMM` |
| `GAP-V2-011`, `DR-V2-030` | Antrean `sheetsSync.ts` tersumbat & rotasi log/ack | `V2-WP-007` | `M-PROD-CORE` / `M-DEMO` |
| `GAP-V2-012`, `ADD-024/025/029/030` | BCP, DRP, restore operasional, teknisi cadangan §11.5 | `V2-WP-005`, `049`, `051`, `CAND-WP-BCP-DRP` (`DR-V2-024`) | `M-PROD-GO` |
| `GAP-V2-015`, `CF-05` | Kontrol akses lokal, rate limiter persisten, NTFS ACL, `npm audit` | `V2-WP-013`, `015` | `M-PROD-CORE` |
| `GAP-V2-017` | Perluasan `REQUIRED_BACKUP_TABLES` (11 → seluruh tabel V2) & restore | `V2-WP-005`, `CAND-WP-BCP-DRP` | `M-PROD-CORE` |
| `GAP-083` | Excel TOCTOU `excelSync.ts` | `V2-WP-006` (`DR-V2-007`) | `M-DEMO` & `M-PROD-GO` |
| `ADD-001..030` | Seluruh 30 `ADD` A-02/A-04 | Terpetakan eksplisit pada `FEATURES.md` §9.1 & WP di §4/§5 | Sesuai `A-04` §16 |

## 16. Candidate Backlog

Pekerjaan yang siap dieksekusi **hanya bila ditugaskan eksplisit oleh koordinator** sebelum pengesahan penuh `BIZ-*`:
- **Independen `READY`:** `V2-WP-008` (regresi katalog/ledger), `V2-WP-009` (regresi kasir/scanner + regression test `GAP-V2-001`), `V2-WP-039` (regresi laporan existing), `V2-WP-051` (runbook dukungan awal).
- **Perbaikan Teknis Terisolasi (menunggu penugasan):** `V2-WP-006` (Excel TOCTOU), `V2-WP-053` (close guard).
- **Konsolidasi Final:** `C-01` (rekonsiliasi `52+4+kandidat` & cek ID unik), `C-02` (DAG final), `C-03` (alokasi tim), `C-04` (register prompt AI), `C-05` (*read-only preview* & sinkronisasi `HAHAHA`).

## 17. Open Decisions

Seluruh `BIZ-01..25`, `VAL-01..09`, `A-B04-35..43` (termasuk `BIZ-21` pengesahan `SYSTEM_ADMIN` yang dipegang tim pengembang), serta evaluasi `V2-WP-054`, `V2-WP-055`, dan `V2-WP-056` tetap **`PENDING`** (`V2-WP-054..056` belum disetujui coding).

## 18. Change Register

### 18.1 Disposisi Isi `TASKS.md` Aktif `v0.4.0` (§1–§14)

| Bagian `TASKS.md` `v0.4.0` | Isi Utama `v0.4.0` | Disposisi | Padanan di Draf `0.5.0-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.4.0` | **Diganti draf ini** | §1 Document Control | Versi diperbarui ke `0.5.0-DRAFT`, baseline `01b3e0a`/`09d990f`. |
| §2 Prinsip dan kondisi existing | Prinsip backlog & batasan | **Diganti draf ini** | §2 & §7 | Diperluas dengan pemisahan Batch B–D/H dan aturan `Contract -> DB/BE -> FE -> QA`. |
| §3 Backlog utama | Tabel ringkasan 52 `V2-WP-001..052` | **Diganti draf ini** | §4 & §5 | Seluruh 52 WP dipertahankan + ditambah `V2-WP-053..056` & 4 kandidat baru Batch C. |
| §4 Spesifikasi paket dan subtask | Rincian 52 WP & `V2-TASK-001..200` | **Dipertahankan** (wajib digabung sebelum ganti file aktif) | §3 & §6 | **Panduan integrasi wajib:** sebelum mengganti `docs/product/TASKS.md` `v0.4.0`, backlog rinci `52` kartu WP & crosswalk penuh `200` subtask (`V2-TASK-001..200`) **wajib digabungkan** ke draf/target (rentang ID saja tidak mempertahankan detail kartu maupun pemetaan subtask). |
| §5 Pemetaan seluruh 200 task V2 legacy | Tabel crosswalk `V2-TASK-001..200` | **Dipertahankan** (wajib digabung sebelum ganti file aktif) | §3 Historical WP/Subtask Inventory | Seluruh `200` subtask historis beserta pemetaan detailnya wajib digabung dan dipertahankan utuh saat integrasi ke `docs/product/TASKS.md`. |
| §6 Dependency graph dan perubahan edge | Grafik dependensi WP | **Dipertahankan** (dialihkan ke C-02) | §8 Dependency and Readiness Rules | DAG final menjadi pekerjaan `C-02` (`DEPENDENCY-AND-PRIORITY.md`). |
| §7 Legacy 41 task MVP | Crosswalk `TASK-001..041` | **Dipertahankan** | §3 Historical WP/Subtask Inventory | Seluruh 41 ID MVP historis dipertahankan saat integrasi. |
| §8 Traceability dan validasi cakupan | Crosswalk FR/FEAT/BIZ/GAP | **Diganti draf ini** | §15 Gap/INV Crosswalk | Diperbarui dengan `GAP-V2-001..016`, `GAP-083`, `ADD-001..030`, & §11.5. |
| §9 Kapasitas, PIC dan pelaksanaan | Pembagian PIC & estimasi | **Diganti draf ini** | §10 & §16 | Diselaraskan dengan sikap koordinator `SYSTEM_ADMIN` & alokasi final di `C-03`. |
| §10 Definition of Ready / Done dan gate produksi | Kriteria DoR/DoD | **Diganti draf ini** | §11, §12, §13 | Diperbarui dengan aturan laporan `docs/laporan/` & `PROGRESS.md` (`AGENTS.md` §16). |
| §11 Tracker dan prompt V2 | Aturan tracker `HAHAHA` & prompt | **Dipertahankan** (dialihkan ke C-04/C-05) | §14 & §16 | Register prompt & sync tracker ditangani di `C-04` & `C-05`. |
| §12 Konflik dan keputusan terbuka | Daftar konflik awal | **Diganti draf ini** | §17 Open Decisions | Diselaraskan dengan `DECISIONS.md` (`B-04`), `V2-WP-054..056`, & `BIZ-21`. |
| §13 References dan batas audit | Rujukan sumber v0.4.0 | **Dipertahankan** | §1 & §3 | Jejak sumber historis tetap dipertahankan saat integrasi. |
| §14 Revision History | Riwayat `0.1.0`–`0.4.0` | **Dipertahankan** (ditambah `0.5.0-DRAFT`) | §20 Revision History | Seluruh baris riwayat lama dipertahankan utuh di §20. |

*(Ringkasan disposisi `v0.4.0`: `6` bagian **Dipertahankan**, `8` bagian **Diganti draf ini**, dan `0` bagian **Dibuang**.)*

## 19. Quality Gate

### 19.1 Acceptance Criteria Paket `B-10`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-10-AC-01` | `52` existing WP and `4` candidates accounted for; subtask baseline retained. | §3 & §4 mengenumerasi eksplisit `V2-WP-001..052` + `053..056`, serta `200` `V2-TASK-*` & `41` `TASK-*`. | §4 memuat 56 baris (`52` WP repo + `4` kandidat tracker); §3 mempertahankan `200` `V2-TASK-*` & `41` `TASK-*`. | PASS |
| `B-10-AC-02` | No fabricated completed task, evidence or owner availability. | Status `V2-WP-001..003` jujur sesuai `PROGRESS.md`; tidak ada klaim selesai palsu. | §3 mencatat `V2-WP-001` dilaporkan PR #60, `002` pending laporan/validasi, `003` review historis. | PASS |
| `B-10-AC-03` | Critical gaps, ADD and unresolved business decisions have WP disposition. | §4, §5, §15, §17 memetakan `GAP-V2-001/004/012`, `GAP-083`, `ADD-001..030`, & `BIZ`. | §15 & §4 memetakan semua gap kritis & `30 ADD`; §5 mencakup pemulihan §11.5 & `SYSTEM_ADMIN`. | PASS |
| `B-10-AC-04` | `WP054–056` remain evaluation unless explicit approval exists. | `V2-WP-054`, `055`, `056` berstatus `BLOCKED` / belum disetujui coding. | §4 & §17 menegaskan `V2-WP-054/055` menunggu `BIZ-10`/`DR-V2-014` dan `V2-WP-056` ditahan `CT-04`. | PASS |
| `B-10-AC-05` | Each WP has contract, AC, dependencies, evidence, category and review gate. | §4 & §6 mendefinisikan kategori (`coding`/`noncoding`/`mixed`), readiness, PIC/reviewer, & 16 field kontrak. | §4 memuat 56 baris ringkasan (`V2-WP-001..056`) & §6 mendefinisikan template 16 field kontrak; kontrak rinci `V2-WP-001..052` tetap di `v0.4.0` §4 sedangkan kontrak per-WP `V2-WP-053..056` belum diisi penuh dan menunggu konsolidasi `C-01`. | PARTIAL (PENDING `C-01`) |
| `B-10-AC-06` | Planning batches separated from actual implementation WP; `C-01–03` owns final consolidation. | §2 memisahkan Batch B–D/H dari `V2-WP-*`; §5/§8/§16 menyerahkan finalisasi ke `C-01..03`. | §2 & §16 memisahkan paket perencanaan dari coding WP dan menyerahkan DAG/alokasi ke `C-01..03`. | PASS |
| `B-10-AC-07` | No tracker edits; candidate new IDs not treated as approved. | 0 perubahan `HAHAHA`; kandidat §5 memakai prefix `CAND-WP-*` sementara. | §5 melabeli 4 kandidat sebagai usulan untuk cek keunikan `C-01`; `HAHAHA` tidak diubah. | PASS |

### 19.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 20 bagian berurutan | Skrip PowerShell | 20 heading `##` berurutan sesuai struktur wajib B-10 | PASS |
| `QG-02` | Tabel Markdown & hitungan WP | Skrip PowerShell | Seluruh tabel valid (`0` mismatch); `56` WP di §4 (`52` + `4`); `14` baris disposisi `v0.4.0` di §18.1 | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | Tautan lokal valid (`0` broken); `0` file terlacak berubah (`TASKS.md` `v0.4.0` utuh) | PASS |
| `QG-04` | Data sensitif & uji aplikasi | Inspeksi teks & scope | 0 secret/PII; tidak ada perubahan tracker `HAHAHA` | PASS |

## 20. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0`–`0.3.0` | Historis | Backlog awal & revisi V2. | `HISTORICAL` |
| `0.4.0` | 2026-12-05 | Rekonsiliasi 52 WP & 200 `V2-TASK-*` (PR #60); dokumen aktif saat ini di `docs/product/TASKS.md`. | `DRAFT` (dokumen aktif) |
| `0.5.0-DRAFT` | 2026-12-14 | Draf paket `B-10`: disposisi eksplisit `52` WP + `4` kandidat (`V2-WP-053..056`), 4 kandidat baru (`GAP-V2-002/005/012`/DCC), sikap koordinator `SYSTEM_ADMIN`, pemulihan §11.5, tata kelola DoR/DoD Batch H, disposisi `v0.4.0` §18.1, & quality gate. | `DRAFT` — menunggu review koordinator |
