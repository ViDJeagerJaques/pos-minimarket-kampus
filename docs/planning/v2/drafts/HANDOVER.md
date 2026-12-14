# HANDOVER — SAM Mart POS V2

> **Draf paket `B-13` (paket terakhir Batch B) — bukan dokumen aktif.** Berkas ini disusun dari [`HANDOVER.md`](../../../HANDOVER.md) `v0.1.1` (beserta Addendum Batch H), [`AGENTS.md`](../../../../AGENTS.md), [`PROGRESS.md`](../../../../PROGRESS.md), manifest paket aktual, serta draf `B-01`–`B-12` pada `master` `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc`. Dokumen aktif `docs/HANDOVER.md` tetap dipertahankan sampai review dan instruksi integrasi koordinator. **Fakta baru dari koordinator (14 Des 2026) dicatat terpisah dari pengesahan tertulis pengelola.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Operational & Agent Handover Runbook — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.0-DRAFT` — kandidat pembaruan [`HANDOVER.md`](../../../HANDOVER.md) `v0.1.1` |
| Status | `DRAFT` — menunggu review koordinator |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & seluruh tim (`Syafroni`, `Rahmat`, `Naazmi`) |
| Paket | `B-13` — Master Prompt Library v2.0; prasyarat `B-01`–`B-12` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/HANDOVER.md` |
| Lokasi target | `docs/HANDOVER.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-13-handover`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (8 Desember 2026) |
| Prasyarat | `B-01`–`B-12` (`docs/planning/v2/drafts/`) & `A-01`–`A-04` (`docs/planning/v2/baseline/`) |

## 2. Quick Start

Alur orientasi wajib bagi agent baru maupun anggota tim tanpa bergantung riwayat percakapan sebelumnya:
1. Baca [`AGENTS.md`](../../../../AGENTS.md) (§1–§16: aturan keselamatan uang/stok, Git, status, & checkpoint).
2. Baca [`PROGRESS.md`](../../../../PROGRESS.md) (catatan: `PROGRESS.md` di `master` masih mencatat `0.4.0` / `487839e` sebelum PR #63 `01b3e0a`; periksa `git log -n 3` & `git status --short`).
3. Identifikasi Task/WP/Paket yang ditugaskan dari [`TASKS.md`](TASKS.md) / [`TASKS.md`](../../../product/TASKS.md) & [`docs/planning/v2/README.md`](../README.md).
4. Baca sumber & laporan terkait di [`docs/laporan/`](../../../laporan/README.md) serta dokumen baseline `A-01`–`A-04`.
5. Jalankan hanya pekerjaan dalam scope; simpan checkpoint & laporan ke `docs/laporan/<ID>.md` sebelum mengakhiri sesi.

### 2.1 Disposisi Isi `docs/HANDOVER.md` Aktif `v0.1.1` (§1–§14)

| Bagian `v0.1.1` | Isi Utama `v0.1.1` | Disposisi | Padanan di Draf `0.2.0-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.1.1` (`a30b184`) | **Diganti draf ini** | §1 Document Control | Diperbarui ke `0.2.0-DRAFT` (`01b3e0a` / `09d990f`). |
| §2 Quick start dan kondisi proyek | Kondisi 4 Des (`PR #59`, `507/507`) | **Diganti draf ini** | §2 & §3 | Diperbarui ke kondisi `01b3e0a`, `509/509` (`09d990f`), & info 14 Des 2026. |
| §3 Urutan baca dan sumber kebenaran | Daftar baca awal | **Diganti draf ini** | §4 Source-of-Truth and Reading Order | Ditambah baseline `A-01..04`, draf `B-01..13`, & manifest SHA-256. |
| §4 Environment setup dan command | Perintah setup & uji | **Diganti draf ini** | §5 & §8 | Diselaraskan dengan `package.json` aktual (`backend`, `frontend`, `desktop`). |
| §5 Workflow development, Git dan tracker | Aturan Git 4 anggota | **Dipertahankan** (diperluas) | §6 Git and Team Workflow | Ditambah resolusi konflik `PROGRESS.md` sesuai `AGENTS.md` §16.F. |
| §6 Reusable AI prompt templates | Template prompt reusable | **Dipertahankan** | §19 Prompt Library and Resume | Prompt reusable dipertahankan + ditautkan ke `docs/planning/v2/prompts/`. |
| §7 Standard agent report, eskalasi dan QA | Format laporan & eskalasi | **Dipertahankan** (diperluas) | §17 & §18 | Diselaraskan dengan `TASK-REPORT.md`, `NON-CODING-REPORT.md`, & `B-01..13`. |
| §8 Migration, release dan support | Catatan rilis awal | **Diganti draf ini** | §9, §10, §11, §14, §15, §16 | Dipecah menjadi runbook rinci (installer, backup, update, DCC, BCP, migrasi). |
| §9 Post-observation update process | Proses pasca-observasi | **Dipertahankan** (historis) | §16 & §19 | Dilestarikan sebagai jejak proses menuju Batch `B` & `D-04`. |
| §10 Known blockers and next actions | Blocker awal | **Diganti draf ini** | §20 & §21 | Diperbarui dengan `GAP-V2-001/004/012`, `GAP-083`, & fakta 14 Des 2026. |
| §11 Cross-document validation (`12` dokumen) | Checklist 12 dokumen awal | **Dipertahankan** (historis) | §4 & §23 | Diperluas menjadi validasi `13` paket `B-01..B-13` & `QG-01..04`. |
| §12 References | Daftar tautan awal | **Dipertahankan** | §4 Source-of-Truth | Diperbarui ke path aktual repository. |
| §13 Revision History | Riwayat `0.1.0`–`0.1.1` | **Dipertahankan** | §24 Revision History | Seluruh baris lama dilestarikan di §24. |
| §14 Addendum Batch H | Memori persisten & V2 | **Dipertahankan** (diintegrasikan) | §2, §4, §18, §19 | Terintegrasi penuh ke alur orientasi, checkpoint, & library `v2.0`. |

*(Ringkasan disposisi `v0.1.1`: `8` bagian **Dipertahankan**, `6` bagian **Diganti draf ini**, `0` bagian **Dibuang**.)*

## 3. Current Baseline

- **Repository & Kode:** `master` berada pada `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`Batch H DONE` via PR #62 & PR #63). Dibanding SHA audit `A-03` (`09d990f`), terdapat **`0` perubahan kode aplikasi** (`backend/`, `frontend/`, `electron/`).
- **Status Perencanaan:** Batch A (`4/4` diterima untuk perencanaan); Batch B (`B-01`..`B-12` selesai draf & direview; `B-13` draf saat ini menunggu review); Batch C (`0/5`); Batch D (`0/5`).
- **Status Audit & Rilis (`09d990f`):** `Demo: CONDITIONAL`, `Production: FAIL`, `Commercial: FAIL`. Uji terisolasi historis `509/509 PASS` bukan bukti kesiapan produksi.

### 3.1 Fakta Baru Koordinator (14 Desember 2026) — Status Laporan vs Pengesahan

Catatan berikut dilaporkan koordinator (`David`) pada `2026-12-14` dan **wajib dibedakan dari pengesahan tertulis pengelola UMRI** (belum ada berita acara/dokumen resmi yang ditandatangani):

| Topik | Informasi yang Dilaporkan (`David`, 14 Des 2026) | Status Verifikasi & Pengesahan | Dampak Perencanaan & Gate |
| --- | --- | --- | --- |
| Akhir langganan RitelTeam | Langganan aplikasi lama habis **31 Desember 2026** dan pengelola tidak mau memperpanjang (tekanan go-live akhir Desember, bukan Januari 2027). | **`REPORTED`** — belum ada bukti tanggal kontrak tertulis (`VAL-08`). | Risiko jadwal sangat tinggi; **dilarang** menurunkan gate keselamatan uang/stok/pemulihan (`§11.5`). |
| `SYSTEM_ADMIN` | Dipegang tim pengembang; menurut `David` (14 Des 2026) pengelola setuju secara lisan. | **Persetujuan lisan yang dilaporkan `David`** — **belum ada pengesahan tertulis / belum keputusan resmi toko** (`BIZ-21`). | Wajib diformalkan tertulis + audit trail & *least-privilege* sebelum produksi (§13). |
| Kredit member Hari-1 | Kredit member dipakai sejak hari pertama go-live. | **`REPORTED`** — menunggu SOP tertulis batas/cicilan/potongan gaji (`VAL-02`, `BIZ-12..16`). | Memengaruhi cakupan `M-PROD-CORE` jika disahkan pengelola. |
| Pembelian supplier tempo & hutang | Ada pembelian tunai dan hutang/tempo; `David` meminta peringatan jatuh tempo bayar barang di dashboard admin. | **`REPORTED`** — kebutuhan baru/ekspansi dari koordinator (`U-09`, `WP-055`). | Wajib triase di Batch C tanpa mengorbankan integritas inti. |
| Verifikasi QRIS BRI | Kasir diberi HP khusus untuk mengecek bukti masuk QRIS BRI. | **`REPORTED`** — menunggu SOP tertulis bukti referensi & rekonsiliasi (`VAL-01`, `BIZ-25`). | Dicatat pada SOP kasir & penanganan pembayaran ambigu (§12). |
| Pajak 11% & margin | Toko dikenai pajak `11%`; margin disimulasikan. | **`REPORTED`** — menunggu konfirmasi PKP/PPN & rumus HPP resmi (`BIZ-04..06`, `U-06/07`). | Belum boleh di-hardcode sampai disahkan tertulis. |
| Kas keluar supplier | Pembayaran supplier diambil dari laci kasir. | **`REPORTED`** — menunggu form bukti & batas otorisasi (`BIZ-09`, `VAL-05`). | Wajib tercatat di mutasi kas & rekap tutup shift. |
| Backup Google Drive & Monitoring | Backup ke Drive boleh asal otomatis (kasir tidak membuka/kirim manual); monitoring mengirim ringkasan & sinyal hidup ke Google Sheets via Apps Script, grafik di Looker Studio, peringatan error Telegram; tim hanya melihat (`read-only`), jualan tetap *full offline*. | **`REPORTED`** — selaras dengan prinsip offline-first & `CT-04`, menunggu uji teknis & validasi `ToS Rp0`. | Internet hanya bonus; tidak boleh menghambat checkout/shift (§10 & §14). |

## 4. Source-of-Truth and Reading Order

1. **Aturan & Checkpoint:** [`AGENTS.md`](../../../../AGENTS.md) → [`PROGRESS.md`](../../../../PROGRESS.md).
2. **Baseline Konsolidasi (`A-01`..`A-04`):** [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) (`v0.1.1`), [`FEATURE-INVENTORY.md`](../baseline/FEATURE-INVENTORY.md) (`v0.1.0`), [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) (`v0.2.0`), [`DECISION-REGISTER.md`](../baseline/DECISION-REGISTER.md) (`v0.1.1`).
3. **Draf Paket Batch B (`B-01`..`B-13`) di `docs/planning/v2/drafts/`:** [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md), [`REQUIREMENTS.md`](REQUIREMENTS.md), [`FEATURES.md`](FEATURES.md), [`DECISIONS.md`](DECISIONS.md), [`PRD.md`](PRD.md), [`DATABASE.md`](DATABASE.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`AUTHORIZATION.md`](AUTHORIZATION.md), [`ROADMAP.md`](ROADMAP.md), [`TASKS.md`](TASKS.md), [`OBSERVATION-CHECKLIST.md`](OBSERVATION-CHECKLIST.md), [`GAP-ANALYSIS.md`](GAP-ANALYSIS.md), dan `HANDOVER.md` (draf ini). *(Dokumen aktif tetap di `docs/product/`, `docs/architecture/`, `docs/security/`, `docs/research/` sampai integrasi disetujui.)*
4. **Indeks & Validasi Integritas:** [`docs/planning/v2/README.md`](../README.md), [`MANIFEST.sha256`](../MANIFEST.sha256) (representasi Git), dan [`MANIFEST.archive.sha256`](../MANIFEST.archive.sha256) (arsip asli).

## 5. Environment Setup

Berdasarkan manifest aktual `backend/package.json`, `frontend/package.json`, dan `desktop/package.json` (audit `09d990f` berjalan pada Windows dengan Node `v24.18.0`, npm `11.16.0`):

| Komponen | Perintah Aktual (dari `package.json`) | Status Verifikasi | Catatan |
| --- | --- | --- | --- |
| Backend Typecheck | `npm --prefix backend run typecheck` | **TESTED (`09d990f` PASS)** | `tsc --noEmit -p tsconfig.json` |
| Backend Sandbox Test | `npm --prefix backend run sandbox:test` | **TESTED (`09d990f` `218/218 PASS`)** | Menjalankan `scripts/sandbox-run.mjs` + `node --test` |
| Frontend Typecheck | `npm --prefix frontend run typecheck` | **TESTED (`09d990f` PASS)** | `tsc --noEmit -p tsconfig.json` |
| Frontend Test | `npm --prefix frontend run test` | **TESTED (`09d990f` `283/283 PASS`)** | `vitest run` (`jsdom`, `25` file) |
| Desktop Sandbox Env | `npm --prefix desktop run test:sandbox-env` | **TESTED (`09d990f` `8/8 PASS`)** | `node --test sandbox-env.test.cjs` |
| Backend DB & Start Sandbox | `npm --prefix backend run sandbox:db:migrate`, `sandbox:db:seed:demo`, `sandbox:start` | `GUIDANCE / NOT RUN` di `B-13` | Wajib memakai wrapper `sandbox:` untuk data sintetis |
| Frontend Dev & Build | `npm --prefix frontend run dev`, `npm --prefix frontend run build` | `GUIDANCE / NOT RUN` di `B-13` | `build` menjalankan `typecheck && vite build` |
| Desktop Build Sandbox | `npm --prefix desktop run build:sandbox` | `GUIDANCE / NOT RUN` di `B-13` | NSIS x64 `--publish never --config builder-sandbox.json` |

## 6. Git and Team Workflow

- **4 Pemilik (`AGENTS.md` §4):** `David` (koordinasi, DB, review integrasi), `Syafroni` (frontend/UX), `Rahmat` (backend, `node:http`, Electron, SQLite), `Naazmi` (QA, dokumentasi, uji perangkat).
- **Aturan Wajib:** Selalu mulai di terminal foreground dengan `git status --short`, `git switch master`, `git pull --ff-only origin master`, lalu `git switch -c <branch-tugas>`. Dilarang `git reset --hard`, `git clean`, `push --force`, `git add .`, atau mengubah `master` langsung.
- **Konflik `PROGRESS.md`:** Pertahankan checkpoint anggota lain; koordinator merekonsiliasi ke `master` melalui PR review.

## 7. Architecture and Contracts

- **Stack Aktual:** Electron Windows + React/Vite/TypeScript + backend lokal **native `node:http`** (`backend/src/http/app.ts`, `DR-V2-001` — bukan Express) + SQLite lokal *offline-first*.
- **Role & Batas Akses:** Aktual `ADMIN`/`CASHIER`; target `SYSTEM_ADMIN`/`ADMIN`/`CASHIER`/`STOCK_CREW` + Manajer/Owner online `read-only` (`CT-04`). `SYSTEM_ADMIN` tidak memiliki hak mengubah uang/stok atau backdoor. Lihat [`ARCHITECTURE.md`](ARCHITECTURE.md), [`DATABASE.md`](DATABASE.md), [`AUTHORIZATION.md`](AUTHORIZATION.md), dan [`PRD.md`](PRD.md).

## 8. Sandbox and Test Instructions

- **Isolasi Sandbox:** `App ID = id.kampus.pos.sandbox`; root data terpisah di `%LOCALAPPDATA%\PosMinimarketKampus-SANDBOX`. Flag `POS_SANDBOX` memblokir tegas `mode: REAL` dan direktori produksi.
- **Data Uji:** Hanya data sintetis; dilarang menyentuh DB toko nyata atau menyimpan PII/foto/token ke Git.
- **Batas Bukti:** Hasil `509/509 PASS` berasal dari commit `09d990f` (8 Des 2026); `task-018_offline_slice_e2e.mjs`, `task-031_catalog_bench.mjs` (`50k`/`100k`), `task-033_installer_check.mjs`, & `REL-01..25` masih **`NOT RUN`**.

## 9. Installer and Hardware

- **Checklist Deployment:** Verifikasi versi & hash SHA-256 installer NSIS, status tanda tangan digital (saat ini `signExecutable: false`), prasyarat OS Windows & sisa disk, model/driver scanner USB HID + printer thermal ESC/POS + cash drawer + HP kasir cek QRIS BRI (`VAL-04`), smoke-test offline penuh, dan backup pra-instalasi. **Dilarang** deployment produksi tanpa pengawasan & tanpa uji perangkat fisik.

## 10. Backup / Restore Runbook

- **Mekanisme Lokal & Usulan Otomatis (`REPORTED`):** `VACUUM INTO` + verifikasi manifest SHA-256 + `restoreBackupToTestCopy` berjalan lokal pada subset tabel (`GAP-V2-017` perlu perluasan ke seluruh tabel V2). Sesuai laporan koordinator 14 Des 2026 (`REPORTED`, **belum terverifikasi di kode maupun uji**), salinan backup terenkripsi ke Google Drive direncanakan berjalan otomatis oleh aplikasi tanpa interaksi manual kasir.
- **Syarat Wajib Produksi (§11.5):** Target `RPO`/`RTO` masih `CANDIDATE` (`VAL-06`). Drill *restore operasional* ke lingkungan terisolasi, verifikasi `PRAGMA integrity_check` & rekonsiliasi saldo/shift/outbox, serta persetujuan pengelola **wajib lulus sebelum go-live**.

## 11. Update and Rollback

- **Alur Aman (`GAP-V2-007`):** Verifikasi checksum/tanda tangan paket rilis → cek kompatibilitas skema → blokir pembaruan bila shift kasir masih terbuka (`DR-V2-006`) → buat backup pra-migrasi (`createPreMigrationBackup`) → jalankan update.
- **Rollback:** Penurunan versi biner wajib dipasangkan dengan pemulihan snapshot DB pra-migrasi (karena skema SQLite baru tidak kompatibel mundur), **hanya apabila belum ada transaksi produksi setelah snapshot pra-migrasi**. Jika transaksi produksi sudah terjadi setelah snapshot, lakukan **rekonsiliasi terkontrol** sesuai [`DATABASE.md`](DATABASE.md) §14.5 dan amankan DB terbaru beserta bukti transaksi sebelum rollback, serta uji di VM bersih (`REL-18`, `REL-19` `NOT RUN`).

## 12. Incident Triage

| Insiden | Tindakan Cepat & Bukti Wajib | Kondisi Berhenti (*Stop Condition*) |
| --- | --- | --- |
| Selisih harga UI/backend (`GAP-V2-001`) | Cek total tersimpan di DB & struk; matikan fitur simulasi jika perlu. | Hentikan transaksi promo/diskon tak terdukung hingga backend & UI sinkron. |
| Pembayaran QRIS/EDC/Transfer ambigu | Kasir cek HP QRIS BRI / bukti fisik merchant & nomor referensi; cek status transaksi lokal. | Jangan tekan bayar ulang sebelum memastikan status tersimpan. |
| Crash / tutup paksa (`GAP-V2-004`) | Buka ulang aplikasi; cek status shift aktif, attemptKey, & `PRAGMA integrity_check`. | Jika DB tidak konsisten, hentikan kasir & jalankan langkah restore operasional pada [`BACKUP_RECOVERY.md`](../../../security/BACKUP_RECOVERY.md) §6 (dengan batas: **prosedur belum disahkan & belum tervalidasi untuk produksi**, lihat §10). |
| Printer / scanner putus | Gunakan input SKU/barcode manual; simpan transaksi tersimpan & cetak ulang dengan nomor struk sama. | Jangan membuat transaksi ganda untuk mencetak ulang struk. |
| Disk penuh / DB korup / terkunci | Cek sisa disk Windows; amankan salinan DB; jalankan `integrity_check`. | Stop transaksi; eskalasi ke `Rahmat` / `David` untuk restore dari backup terverifikasi. |
| Sync backlog / Excel race (`GAP-083`) | Transaksi kasir tetap offline lokal; catat antrean gagal & log error. | Jangan menghapus antrean outbox manual sebelum rekonsiliasi. |
| Terkunci akun / gagal update | Gunakan prosedur recovery darurat (§13) atau rollback biner + snapshot DB (§11). | Jangan memakai kredensial tak tercatat atau mengubah DB manual tanpa audit. |

## 13. Emergency Account Recovery

- **Kesiapan Wajib Produksi (§11.5):** Mekanisme *emergency account recovery* (`INV-DOM01-003`, `ADD-026`) apabila seluruh akun `ADMIN` terkunci **wajib siap sebelum produksi**. *Batas saat ini (`FR-077` belum terimplementasi):* prosedur langkah-demi-langkah operator dan *stop condition* resminya masih **menunggu implementasi & pengesahan** (`INCOMPLETE` — akan dilengkapi setelah kontrak `FR-077` selesai).
- **Tata Kelola `SYSTEM_ADMIN`:** Hak teknis dipegang tim pengembang dengan prinsip *least-privilege*, pencatatan `audit_log` append-only, mekanisme pencabutan akses lokal, dan **tanpa password universal atau backdoor**. Persetujuan `SYSTEM_ADMIN` saat ini berstatus **persetujuan lisan yang dilaporkan `David` (14 Des 2026)** dan **tetap memerlukan pengesahan tertulis pengelola (`BIZ-21`)**.

## 14. System Maintenance and DCC

- **Arsitektur Monitoring Jarak Jauh (info 14 Des 2026):** Aplikasi kasir mengirim ringkasan agregat & *heartbeat* (sinyal hidup) ke Google Sheets melalui Apps Script, visualisasi di Looker Studio, dan peringatan error ke Telegram.
- **Batasan Keamanan & Offline:** Tim hanya melihat (`read-only`), dilarang mengubah data uang/stok dari jauh (`CT-04`), tidak mengirim PII/secret, menandai status *stale* bila offline lama, dan **jualan kasir tetap 100% offline** (internet hanya bonus). Verifikasi `ToS` & kuota gratis `Rp0` tetap `PENDING VALIDATION`.

## 15. BCP / DRP

- **Status (`GAP-V2-012` — `OPEN`):** Dokumen BCP/DRP formal belum disahkan.
- **Komponen Wajib Sebelum Produksi (§11.5):** SOP pencatatan manual sementara bila PC/listrik mati, penunjukan **petugas cadangan lokal** oleh pengelola bila pengembang utama berhalangan, daftar kontak eskalasi (`[PLACEHOLDER — menunggu nomor resmi pengelola & tim]`), serta drill pemulihan & pengarsipan bukti insiden.

## 16. Migration and Cutover

- **Tekanan Jadwal 31 Des 2026 (info 14 Des 2026):** `David` melaporkan langganan RitelTeam berakhir **31 Desember 2026** tanpa perpanjangan. Meski demikian, cutover **tetap dilarang** melompati:
  1. Sampel ekspor RitelTeam & kamus kolom (`VAL-03`).
  2. *Dry run* migrasi + rekonsiliasi `100%` jumlah SKU, barcode, stok awal, & piutang member Hari-1 (`REL-20`).
  3. UAT tertulis (`REL-24`) & pilot paralel (`REL-25`) + rencana *fallback* operasional jika target tidak terpenuhi.

## 17. Roles and Escalation

| Aktor | Tanggung Jawab Handover | Akses Dibutuhkan | Bukti & Keputusan Terbuka |
| --- | --- | --- | --- |
| **David** (Koordinator) | Koordinasi, skema DB, review PR/integrasi, fasilitasi pengesahan UMRI | Repo Git, review PR, koordinasi pengelola | Pengesahan tertulis `BIZ-01..25`, `SYSTEM_ADMIN` (`BIZ-21`), BCP/DRP |
| **Syafroni** (Frontend) | UI kasir/admin, mitigasi tampilan `GAP-V2-001`, shortcut & laporan UI | Branch frontend, sandbox test | Regression test UI/harga, kesesuaian kontrak API |
| **Rahmat** (Backend/Electron) | `node:http`, transaksi SQLite, close guard `GAP-V2-004`, backup/drive, DCC | Branch backend/desktop, sandbox | Pricing engine backend, backup/restore penuh, `GAP-083` |
| **Naazmi** (QA/Dokumentasi) | Uji perangkat fisik, UAT, pilot, `docs/laporan/`, verifikasi `REL-01..25` | Sandbox, perangkat uji toko, checklist `B-11` | Berita acara uji hardware (`VAL-04`), restore drill, UAT |
| **Pengelola UMRI** | Pengesahan tertulis SOP uang/stok/pajak/kredit/retur, petugas cadangan, cutover | Review laporan UAT & pilot | Pengesahan tertulis seluruh `14 BIZ + 8 VAL` Hari-1 & `BIZ-21` |
| **Petugas Cadangan** | Pelaksana lokal prosedur darurat & restore bila pengembang berhalangan | Panduan runbook & akses fisik terotorisasi | Penunjukan resmi & partisipasi drill restore (§11.5) |

## 18. Task Reporting and Agent Checkpoints

- Gunakan [`TASK-REPORT.md`](../../../templates/TASK-REPORT.md) untuk tugas *coding* dan [`NON-CODING-REPORT.md`](../../../templates/NON-CODING-REPORT.md) untuk *non-coding*, disimpan di `docs/laporan/<ID>.md`.
- Gunakan status baku (`NOT STARTED`, `IN PROGRESS`, `PARTIAL`, `BLOCKED`, `REVIEW`, `CHANGES REQUESTED`, `DONE`, `DEFERRED`); agent hanya mengajukan `REVIEW`, sedangkan `DONE` oleh reviewer setelah DoD terpenuhi. Perbarui kandidat `PROGRESS.md` di branch kerja masing-masing.

## 19. Prompt Library and Resume

- **Library v2.0 (`docs/planning/v2/prompts/`):**
  - **Batch B (selesai draf `13/13` menunggu integrasi):** `B-01`..`B-13`.
  - **Batch C (berikutnya setelah Batch B direview):** `C-01` (`WP Consolidation`), `C-02` (`Dependency & Critical Path`), `C-03` (`Sprint & Ownership Plan`), `C-04` (`Demo Readiness Pack`), `C-05` (`Production Gate Pack`).
  - **Batch D (validasi & rilis):** `D-01`..`D-05`.
- **Protokol Resume & Pelestarian `Template 01`:** Jika sesi terputus, baca checkpoint `PROGRESS.md` + `docs/laporan/<paket>.md` terakhir, verifikasi `git status --short`, lanjutkan hanya bagian yang belum `PASS` tanpa mengarang sumber yang hilang (`MISSING SOURCE`). Sebelum mengganti [`HANDOVER.md`](../../../HANDOVER.md) aktif, **pertahankan `Template 01 — Audit repository`** (dan `Template 02`–`06` dari [`HANDOVER.md`](../../../HANDOVER.md) §6 `v0.1.1`) pada lokasi yang dipertahankan (mis. `docs/planning/v2/prompts/TEMPLATES-LEGACY.md` atau lampiran §6 yang dipertahankan saat integrasi) dan tautkan dari bagian ini.

## 20. Known Blockers

Blocker kritis yang masih terbuka: **`GAP-V2-001`** (harga UI/backend), **`GAP-V2-004`** (close guard & shutdown), **`GAP-V2-012`** (BCP/DRP & pemulihan §11.5), **`GAP-083`** (Excel sync race), **`GAP-V2-002`/`003`** (skala 50k SKU & `LIMIT 101`), uji fisik perangkat (`VAL-04`), sampel & batas kontrak RitelTeam **31 Des 2026** (`VAL-03`/`VAL-08`), `REL-01..25`, serta pengesahan tertulis pengelola UMRI atas `14 BIZ + 8 VAL` & `SYSTEM_ADMIN` (`BIZ-21`).

## 21. Release Gates

| Gate | Status Saat Ini | Syarat Lulus Minimum |
| --- | --- | --- |
| `M-DEMO` (Demo Sandbox) | **`CONDITIONAL`** | Mitigasi `GAP-V2-001` + regression test, isolasi sandbox terjaga (`8/8 PASS`). |
| `M-PROD-CORE` / `M-PROD-MIG` / `M-PROD-DOC` / `M-PROD-GO` | **`FAIL`** | Tutup `GAP-V2-001/002/003/004/005/011/012/015/017` & `GAP-083`; siap pemulihan §11.5; pengesahan tertulis pengelola; migrasi, hardware, UAT, & pilot lulus. |
| `M-COMM` (Commercial) | **`FAIL`** | Seluruh syarat produksi + `GAP-V2-007` (signing & updater), `GAP-V2-006` (`ToS Rp0` & Support Bundle komprehensif), & `GAP-V2-016B`. |

## 22. Handover Acceptance

Skenario penerimaan serah terima:
1. **Uji Orientasi Agent Baru:** Sesi baru tanpa riwayat chat membaca `AGENTS.md` → `PROGRESS.md` → `TASKS.md` → `docs/laporan/` dan berhasil mengidentifikasi branch, baseline SHA, blocker, dan paket berikutnya tanpa mengeksekusi tugas di luar instruksi. *(Catatan: orientasi `H-08` pada `Batch H` tercatat historis di `BATCH-H.md`; tidak diklaim dijalankan ulang pada `B-13`.)*
2. **Uji Operasional Toko (`NOT RUN`):** Simulasi serah terima antar-shift, drill restore backup ke lingkungan terisolasi, & verifikasi petugas cadangan lokal sebelum produksi.

## 23. Quality Gate

### 23.1 Acceptance Criteria Paket `B-13`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-13-AC-01` | New agent can locate actual sources, assigned task & checkpoint without old chat. | §2, §4, §18, & §19 memberi jalur orientasi lengkap & terverifikasi. | Urutan baca, lokasi baseline/draf/laporan, & resume protokol tercatat eksplisit. | PASS |
| `B-13-AC-02` | Commands derived from manifests & marked tested/not tested honestly. | §5 mencantumkan skrip persis dari `package.json` + pemisahan `TESTED` vs `GUIDANCE / NOT RUN`. | Semua perintah berasal langsung dari 3 `package.json` & ditandai jujur. | PASS |
| `B-13-AC-03` | Recovery, incident, backup, update, migration & support include evidence & stop conditions. | §9–§16 mencantumkan langkah, bukti wajib, & *stop condition*. | §9–§16 memiliki *stop condition* untuk insiden/backup/update/migrasi, namun langkah operator & *stop condition* resmi *emergency account recovery* (`FR-077`) di §13 masih menunggu implementasi/pengesahan. | PARTIAL (INCOMPLETE — §13 pending `FR-077`) |
| `B-13-AC-04` | No production secret, unsafe remote access or universal recovery credential. | §7, §8, §13, & §14 melarang secret/backdoor/remote write. | `SYSTEM_ADMIN` & remote read-only dibatasi tanpa backdoor atau password universal. | PASS |
| `B-13-AC-05` | Minimum continuity & alternate technician remain required for production gate. | §10, §13, §15, & §21 mewajibkan §11.5 sebelum produksi. | Emergency recovery, drill restore, & petugas cadangan wajib di `M-PROD-GO`. | PASS |
| `B-13-AC-06` | Historical results not portrayed as current test; missing hardware/SOP evidence explicit. | §3, §3.1, §8, & §22 menandai `509/509` (`09d990f`) historis & info 14 Des belum disahkan tertulis. | Fakta `David` 14 Des 2026 dibedakan tegas dari pengesahan tertulis pengelola. | PASS |
| `B-13-AC-07` | Report/PROGRESS/tracker workflow consistent with `AGENTS` and Batch H. | §18 & §6 selaras dengan `AGENTS.md` §16. | Aturan laporan, status `REVIEW`/`DONE`, & konflik `PROGRESS.md` selaras. | PASS |
| `B-13-AC-08` | Reusable prompts preserved and linked to current library. | §2.1 & §19 melestarikan prompt reusable & menautkan library `v2.0`. | Prompt reusable `v0.1.1` §6 dipertahankan & dihubungkan ke `docs/planning/v2/prompts/`. | PASS |

### 23.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `24` bagian berurutan | Skrip PowerShell | `24` heading `##` berurutan sesuai struktur minimum `B-13` | PASS |
| `QG-02` | Tabel Markdown & disposisi `v0.1.1` | Skrip PowerShell | `0` mismatch kolom tabel; `14` baris disposisi §1–§14 `v0.1.1` di §2.1 | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah (`docs/HANDOVER.md` `v0.1.1` utuh) | PASS |
| `QG-04` | Data sensitif & uji fiktif | Inspeksi teks & scope | `0` secret/PII; tidak ada klaim tes baru | PASS |

## 24. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | 2026-12-03 | Panduan handover awal & prompt reusable. | `HISTORICAL` |
| `0.1.1` | 2026-12-04 | Revisi terkoordinasi & addendum Batch H (`docs/HANDOVER.md` aktif saat ini). | `DRAFT` (dokumen aktif) |
| `0.2.0-DRAFT` | 2026-12-14 | Draf paket `B-13` (akhir Batch B): pembaruan runbook operasional/agent pada `01b3e0a`, pencatatan fakta `David` 14 Des 2026 terpisah dari pengesahan tertulis pengelola, pemulihan §11.5 wajib sebelum produksi, disposisi `v0.1.1` §2.1 (`14` baris), & `B-13-AC-01..08`. | `DRAFT` — menunggu review koordinator |
