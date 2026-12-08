# DECISION REGISTER & SCOPE RECONCILIATION — SAM Mart POS V2

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Document Stage | Batch A — Prompt A-04: Decision Register & Scope Reconciliation |
| Version | `0.1.1` (Final Minor Revision dari `0.1.0`) |
| Status | `DRAFT — CONSOLIDATED DECISION REGISTER, PENDING COORDINATOR AND BUSINESS APPROVAL` |
| Date | 2026-12-08 |
| Consolidator / Team | AI Technical Architect & Product Analyst / Koordinator: David (FE: Syafroni, BE: Rahmat, QA/Doc: Naazmi) |
| Repository Baseline SHA | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`master` == `origin/master`) |
| Input Batch A Deliverables | `OBSERVATION-RESULTS.md` (`v0.1.1`), `FEATURE-INVENTORY.md` (`v0.1.0`), `GAP-ANALYSIS.md` (`v0.2.0`) |
| Output Location | `C:\Users\USER\.gemini\antigravity\brain\f74dc03d-1077-4281-a99b-c863bc7b4777\DECISION-REGISTER.md` |
| Target Gates | Demo Sandbox: 14 Desember 2026 \| Go-Live Produksi: Januari 2027 (bersyarat) \| Target Langganan Software: Rp0 |

## 2. Executive Summary

Dokumen ini mengkonsolidasikan seluruh keluaran **Batch A** (`OBSERVATION-RESULTS.md` v0.1.1, `FEATURE-INVENTORY.md` v0.1.0, dan `GAP-ANALYSIS.md` v0.2.0) beserta dokumen baseline repository pada commit `09d990f56f157328da40327a3cff90b8c2cf4bc2` menjadi **sumber keputusan tunggal** bagi perancangan teknis (**Batch B**), penyusunan backlog (**Batch C**), dan verifikasi final (**Batch D**).

- **Baseline Terjaga Penuh:** `114 OBS`, `86 F`, `44 NOT`, `30 ADD`, `27 U`, `112 requirement existing`, `103 Feature ID`, `24 DEMO`, `25 BIZ`, `201 Inventory ID` (20 domain), `107 GAP historis`, `16 GAP-V2 baru`, `23 DEC` + `9 VAL`, `30 C-A02` / `30 OD-A02`, `52 WP TASKS.md` + `4 WP kandidat` (`V2-WP-053..056`), `8 REV-A02`, dan `9 REV-A03`.
- **Register Keputusan Baru (`DR-V2-001`..`DR-V2-030`):** Mencakup **30** keputusan kunci arsitektur, bisnis, keamanan, `SYSTEM_ADMIN`, Developer Control Center, reliabilitas, keuangan, dan migrasi (`HISTORICAL ACCEPTED`: 3, `COORDINATOR APPROVED FOR PLANNING`: 1, `RECOMMENDED`: 6, `PENDING TECHNICAL REVIEW`: 3, `PENDING BUSINESS APPROVAL`: 13, `BLOCKED`: 4).
- **Rekonsiliasi Prioritas & Target Rilis (201 INV):** Prioritas kandidat (`P0=118`, `P1=65`, `P2=16`, `P3=2`) dan disposisi rilis (`DEMO REQUIRED=12`, `DEMO OPTIONAL=6`, `PRODUCTION DAY-ONE REQUIRED=81`, `PRODUCTION CONDITIONAL=66`, `POST-LAUNCH=3`, `COMMERCIAL=10`, `FUTURE=18`, `PENDING DECISION=5`).
- **Keputusan Kesiapan Rilis:** **Demo Ready = `CONDITIONAL`**, **Production Ready = `FAIL`**, **Commercial Ready = `FAIL`**. Dokumen A-04 **tidak** memberikan persetujuan go-live.

## 3. Source Inventory

| Sumber | Lokasi | Versi / SHA | Status Verifikasi |
| --- | --- | --- | --- |
| Hasil Observasi Terkonsolidasi | `audit-input/OBSERVATION-RESULTS.md` | `v0.1.1` | Terverifikasi & diparse penuh |
| Inventaris Kemampuan | `audit-input/FEATURE-INVENTORY.md` | `v0.1.0` | Terverifikasi & diparse penuh |
| Audit & Gap Analysis V2 | `C:\...\GAP-ANALYSIS.md` | `v0.2.0` | Terverifikasi penuh (201 INV, 509/509 tes terisolasi) |
| Keputusan Historis Utama | `docs/product/DECISIONS.md` | `v0.2.3` | Dibaca penuh (23 `DEC`, 9 `VAL`) |
| Revisi Keputusan | `docs/product/DECISIONS_v0.2.1_REVISI.md` | `v0.2.1` | Dibaca penuh & direkonsiliasi |
| Work Packages | `docs/product/TASKS.md` | `v0.4.0` | Diparse 52 WP |
| Gap Historis | `docs/research/GAP-ANALYSIS.md` | `v0.1.1` (`a30b184f...`) | Diparse penuh 107 GAP |
| Dokumen Baseline Repo Lainnya | `PRD.md` (`v0.4.0`), `REQUIREMENTS.md`, `FEATURES.md`, `ROADMAP.md`, `PROJECT-CONTEXT.md`, `OBSERVATION-CHECKLIST.md`, `HANDOVER.md`, `DATABASE.md`, `ARCHITECTURE.md`, `AUTHORIZATION.md`, `AGENTS.md`, `README.md`, `CONTEXT.md` (`v0.1.0`) | Commit `09d990f56f157328da40327a3cff90b8c2cf4bc2` | Read-only pada SHA konsisten |

## 4. Decision Governance

### 4.1 Klasifikasi Status Keputusan

| Status | Makna Tata Kelola |
| --- | --- |
| `HISTORICAL ACCEPTED` | Keputusan baseline (`DEC-001..008`, sebagian `DEC-016`/`023`) yang telah disepakati sebelumnya dan dipertahankan |
| `COORDINATOR APPROVED FOR PLANNING` | Arah perencanaan koordinator (`TECH STACK`, UI, portal kandidat) yang diizinkan untuk desain teknis, bukan izin produksi |
| `RECOMMENDED` | Usulan teknis/arsitektural dari tim audit/AI berdasarkan bukti kode; wajib ditinjau koordinator/pemilik teknis |
| `PENDING BUSINESS APPROVAL` | Memerlukan keputusan resmi pengelola SAM Mart UMRI (SOP, akuntansi, pajak, kredit, hardware) |
| `PENDING TECHNICAL REVIEW` | Memerlukan tinjauan arsitektur/keamanan detail pada Batch B oleh David, Rahmat, Syafroni, & Naazmi |
| `BLOCKED` | Terhenti oleh risiko kritis, ketiadaan sampel RitelTeam (`VAL-03`), atau belum adanya validasi lapangan (`VAL-*`) |
| `DEFERRED ACTIVATION` | Dipertahankan dalam inventaris produk tetapi ditunda aktivasinya ke pasca-go-live atau fase komersial |
| `REJECTED WITH RATIONALE` | Opsi ditolak beserta alasan keamanan/integritas (mis. backdoor `SYSTEM_ADMIN`, migrasi Express, tulis online `CT-04`) |
| `SUPERSEDED WITH TRACEABILITY` | Digantikan oleh keputusan lebih baru dengan mempertahankan jejak historis (mis. `DEC-022` Chrome -> Desktop `.exe`) |

**Aturan Mutlak:** Rekomendasi AI pada dokumen ini **bukan** persetujuan manusia. Integritas transaksi, keamanan akses, dan keberlangsungan operasional selalu mendahului penambahan fitur.

## 5. Historical Decision Preservation

### 5.1 Rekonsiliasi 23 Keputusan Historis (`DEC-001`..`DEC-023`)

| ID | Judul Keputusan (`DECISIONS.md` v0.2.3) | Kategori | Status Historis | Kondisi Bukti Kode A-03 & Disposisi A-04 |
| --- | --- | --- | --- | --- |
| DEC-001 | Satu aplikasi dan dua role awal | Produk | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-002 | Satu PC kasir untuk MVP | Produk | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-003 | Local-first dan transaksi offline | Arsitektur | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-004 | SQLite sebagai database operasional lokal | Arsitektur | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-005 | Target distribusi desktop Windows | Arsitektur | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-006 | Gangguan sesi atau aplikasi mempertahankan shift | Aturan bisnis | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-007 | Penjualan dan mutasi stok konsisten | Aturan bisnis | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-008 | Satu repositori dan target biaya perangkat lunak Rp0 | Operasional | ACCEPTED | `HISTORICAL ACCEPTED` — Dipertahankan; terverifikasi pada kode/sandbox (kecuali uji fisik PC target & `DEC-001` butuh perluasan ke 4 role V2). |
| DEC-009 | Modul Kasir dan Admin/Inventaris | Produk | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-010 | Stack frontend dan backend lokal | Arsitektur | PROPOSED | `SUPERSEDED/RECONCILED` via `DR-V2-001` — Kode aktual memakai `node:http` bukan Express; pertahankan `node:http`. |
| DEC-011 | Electron sebagai kandidat desktop wrapper | Arsitektur | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-012 | Satu shift aktif dan tutup eksplisit | Aturan bisnis | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-013 | Identitas checkout, pemulihan, dan cetak pascacommit | Arsitektur | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-014 | Kontrol backend dan izin per operasi | Keamanan | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-015 | Backup lokal dan uji restore | Operasional | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-016 | Metode pembayaran dan prosedur setoran | Aturan bisnis | ACCEPTED (pilihan QRIS manual); SOP PENDING | `ACCEPTED (pilihan QRIS manual); SOP PENDING` — Pilihan `QRIS_MANUAL` & penundaan QRIS otomatis terverifikasi di kode; SOP & EDC/Transfer masih `PENDING BUSINESS APPROVAL` (`DR-V2-017`). |
| DEC-017 | Retur, void, refund, dan member kredit | Produk | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-018 | Kebijakan stok, penerimaan dan filter laporan | Aturan bisnis | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-019 | Supervisor, akses lintas perangkat, dan kiosk | Keamanan | PENDING | `PENDING` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-020 | Supabase sebagai kandidat cloud fase lanjutan | Arsitektur | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-021 | Pilot dan perpindahan dari sistem lama | Operasional | PROPOSED | `PROPOSED` -> direkonsiliasi ke register `DR-V2-*` & `BIZ-*` terkait. |
| DEC-022 | Chrome sebagai pengalaman pengguna yang dituju | Arsitektur | SUPERSEDED | `SUPERSEDED WITH TRACEABILITY` — Digantikan desktop Windows `.exe` (`DEC-005`/`DEC-011`). |
| DEC-023 | Pembayaran digital dan e-wallet | Produk | ACCEPTED (QRIS otomatis ditunda); lainnya PENDING | `ACCEPTED (QRIS otomatis ditunda); lainnya PENDING` — Pilihan `QRIS_MANUAL` & penundaan QRIS otomatis terverifikasi di kode; SOP & EDC/Transfer masih `PENDING BUSINESS APPROVAL` (`DR-V2-017`). |

### 5.2 Rekonsiliasi 9 Item Validasi Terbuka (`VAL-01`..`VAL-09`)

| VAL ID | Pertanyaan Validasi Sumber | Pemilik | Tingkat Historis | Status A-04 |
| --- | --- | --- | --- | --- |
| VAL-01 | QRIS atas nama merchant siapa dan notifikasi apa yang benar-benar diterima? | Pengelola/kasir | BLOCKER | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-02 | Ada transaksi member/kredit/retur yang wajib ditangani pada hari pertama? | Pengelola | BLOCKER | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-03 | Bisa ekspor data master produk, barcode, harga, dan stok dari sistem lama? | Pengelola + David | BLOCKER | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-04 | Spesifikasi Windows, scanner, printer dan hasil uji installer? | Rahmat, Syafroni, Naazmi | BLOCKER | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-05 | SOP shift, modal, setoran, selisih, pembayaran QRIS pending? | Pengelola + David | BLOCKER | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-06 | Metode backup, retensi, media eksternal, dan restore berhasil? | Rahmat + Naazmi | BLOCKER | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-07 | Apakah dashboard perlu laporan supplier/departemen untuk cutover? | Pengelola | BLOCKER untuk scope | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-08 | Kapan tepatnya langganan habis dan adakah masa perpanjangan? | Pengelola | BLOCKER untuk cutover | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |
| VAL-09 | QRIS otomatis / cloud / member fase berikutnya? | Pengelola + tim | NONBLOCKING bila ditunda | `PENDING BUSINESS APPROVAL` / `BLOCKED` (lihat `BIZ-*` & `DR-V2-*`) |

## 6. Baseline Discrepancy Register

Memverifikasi jumlah artefak lintas dokumen sekaligus mencatat setiap selisih secara transparan:

| ID Selisih | Dokumen Sumber vs Aktual | Detail Ketidaksesuaian | Disposisi Penanganan |
| --- | --- | --- | --- |
| `DISC-01` (`REV-A03-01`) | `DECISIONS.md` (`v0.2.3`) vs `GAP-ANALYSIS.md` v0.2.0 §5 (`v0.1.0`) | `docs/product/DECISIONS.md` memiliki header versi `0.2.3` (11 Nov 2026), sementara `DECISIONS_v0.2.1_REVISI.md` berversi `0.2.1` dan `AGENTS.md` merujuk `v0.1.0`. | Gunakan `DECISIONS.md` `v0.2.3` sebagai acuan utama; catat arsip `0.2.1`. |
| `DISC-02` (`REV-A03-07`) | `DEC-010` / `AGENTS.md` (Express) vs `app.ts` (`node:http`) | Kode HTTP aktual memakai `node:http` `createServer`, bukan Express. | Disposisi `DR-V2-001`: pertahankan `node:http`, perbarui docs Batch B. |
| `DISC-03` | `DATABASE.md` / `backup/service.ts` (11 tabel) vs Migrasi `0001..0004` (21 tabel) | `REQUIRED_BACKUP_TABLES` hanya memverifikasi eksplisit 11 nama tabel, sementara DB aktual punya 21 tabel (+ 1 view). | Pastikan verifikasi & backup mencakup integritas penuh 21+ tabel pada Batch B. |
| `DISC-04` (`REV-A02-08`) | `TASKS.md` (52 WP) vs Tracker Spreadsheet (56 WP) | `V2-WP-053..056` dilaporkan di tracker koordinator, belum ada di `TASKS.md` `v0.4.0`. | Pertahankan selisih 52 vs 56 untuk konsolidasi Batch C. |
| `DISC-05` (`REV-A03-05`) | `GAP-ANALYSIS.md` v0.2.0: 40 baris QG vs sebutan 41 | Tabel QG §36 berisi 40 baris terperiksa (`39 PASS, 1 PARTIAL`); sebutan 41 berasal dari daftar prompt awal sebelum penggabungan 2 butir setara. | Catat 40 butir QG A-03 & 18 butir QG A-04 secara eksak. |
| `DISC-06` (`REV-A03-02/09`) | `GAP-V2-016` menggabungkan DOM-07 & DOM-14 | Multi-outlet (`FUTURE`, Low) dan Pareto (`PRODUCTION CONDITIONAL`, Medium) berada di satu ID gap. | Pertahankan `GAP-V2-016` dengan sub-disposisi `016A` & `016B`. |
| `DISC-07` | UI Kasir (`CashierPage`) vs Backend (`checkout/service.ts`) | Dropdown promo DEMO, diskon baris, & poin `localStorage` aktif di UI tetapi diabaikan backend (`GAP-V2-001`). | Wajib dimitigasi sebelum Demo (`DR-V2-004`). |
| `DISC-08` (`REV-A04-01`) | `PRD.md` aktual (`v0.4.0`) vs kutipan `v0.2.0` di `AGENTS.md` / `DECISIONS.md` | Metadata `docs/product/PRD.md` pada commit `09d990f5...` berversi `0.4.0` (2026-12-03, baseline `v0.3.1`), sedangkan `AGENTS.md` & `DECISIONS.md` masih merujuk `PRD v0.2.0`. | Gunakan `PRD.md` `v0.4.0` sebagai baseline aktual; sinkronkan rujukan di Batch B (`B-05`). |

## 7. Approved Planning Directions

| Prinsip / Arah | Klasifikasi Tata Kelola | Batasan Operasional |
| --- | --- | --- |
| Electron, React, Vite, TypeScript, Node.js, SQLite | `HISTORICAL ACCEPTED` (`DEC-004/005`) & `COORDINATOR APPROVED FOR PLANNING` | Backend HTTP menggunakan `node:http` (`DR-V2-001`), bukan Express |
| SQLite lokal sebagai sumber kebenaran & offline-first | `HISTORICAL ACCEPTED` (`DEC-003`, `DEC-004`) | Gangguan internet/portal eksternal tidak boleh menghambat kasir |
| Aplikasi existing dipertahankan (bukan greenfield) | `COORDINATOR APPROVED FOR PLANNING` | 19 `IMPLEMENTED VERIFIED` & fondasi ledger/checkout dipertahankan (`PRESERVE`) |
| 1 PC kasir baseline, 2 shift/hari, tanpa LAN/distributed DB | `HISTORICAL ACCEPTED` (`DEC-002`) & `COORDINATOR APPROVED FOR PLANNING` | Pola akses Admin & Kru Stok menunggu konfirmasi `BIZ-24` |
| Sandbox terisolasi (`id.kampus.pos.sandbox`) | `COORDINATOR APPROVED FOR PLANNING` | Lulus 8/8 tes sandbox; tidak boleh menyentuh mode `REAL` |
| Seluruh fitur observasi masuk inventaris & aktivasi bertahap | `COORDINATOR APPROVED FOR PLANNING` | Scope final Go-Live ditetapkan oleh pengelola pada `VAL-*`/`BIZ-*` |
| Google Sheets + Looker Studio (bisnis) & Apps Script + Telegram (teknis) | `COORDINATOR APPROVED FOR PLANNING` | Masih `NOT IMPLEMENTED` / `UNKNOWN` kuota; bukan dependensi kasir |
| Target biaya langganan software Rp0 | `HISTORICAL ACCEPTED` (`DEC-008`) & `COORDINATOR APPROVED FOR PLANNING` | Tidak mencakup biaya hardware/UPS/code signing/tenaga; ToS gratis harus diaudit |
| Laporan transaksi read-only & koreksi harus berjejak | `COORDINATOR APPROVED FOR PLANNING` | Koreksi wajib melalui modul/approval resmi, tidak edit/hapus transaksi committed |
| UI hijau-putih, modern minimalist enterprise, Inter lokal | `COORDINATOR APPROVED FOR PLANNING` | Tidak boleh merusak kejelasan kontras, shortcut keyboard, & status transaksi |

## 8. Architecture Decision Register

| Komponen Arsitektur | Kondisi Aktual (`09d990f5...`) | Keputusan Kandidat (`DR-V2-*`) | Status |
| --- | --- | --- | --- |
| Backend HTTP (`app.ts`) | `node:http` native (loopback `127.0.0.1`, body limit `64 KiB`, `Origin` check) | Pertahankan `node:http`; **tolak migrasi wajib ke Express** (`DR-V2-001`) | `RECOMMENDED` |
| Electron (`main.cjs`, `preload.cjs`) | `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true` | Pertahankan + tambah CSP ketat & **IPC close guard** (`DR-V2-002`, `DR-V2-006`) | `BLOCKED` (close guard) |
| SQLite (`db.ts`, `0001..0004`) | `WAL`, `FULL`, `foreign_keys=ON`, `busy_timeout=5000`, `BEGIN IMMEDIATE`, `STRICT` | Pertahankan + cek ruang disk periodik saat operasi (`DR-V2-003`) | `HISTORICAL ACCEPTED` |
| Idempotency & Recovery | `attemptKey`, `receiptKey`, `closeKey`, `adjustmentKey` | Pertahankan + persistensi draft pra-prepare & receiving key lintas restart (`DR-V2-025`) | `RECOMMENDED` |
| Data Directory & Sandbox | `AppData`/`LocalAppData` terpisah dari biner; Sandbox `PosMinimarketKampus-SANDBOX` | Pertahankan pemisahan mutlak + tambah audit NTFS ACL Windows (`DR-V2-020`) | `HISTORICAL ACCEPTED` |
| Backup, Restore, Update & Migration | `VACUUM INTO` + SHA-256 + `createPreMigrationBackup`; installer unsigned | Tambah backup terjadwal/eksternal, restore wizard, guard shift saat update (`DR-V2-023/024`) | `PENDING TECHNICAL REVIEW` |
| Online Monitoring & Multi-Outlet | `sheetsSync.ts` demo (head-of-line block); tidak ada multi-outlet | Pisahkan dead-letter sync (`DR-V2-030`); pertahankan single-station & tunda multi-outlet (`DR-V2-028`) | `RECOMMENDED` |

## 9. Business Rule Decision Register

Rekonsiliasi penuh seluruh **25 `BIZ-01..25`** beserta aspek aturan bisnis wajib (§11), memisahkan persetujuan yang memblokir **Produksi Hari-1** dari persetujuan yang wajib sebelum **Aktivasi Fitur Terkait** (tanpa menghapus `BIZ` atau menunda kebutuhan operasional tanpa persetujuan pengelola):

| BIZ ID | Topik & Cakupan | Opsi Tersedia | Rekomendasi & Alasan | Risiko Utama | Pemilik | Konsekuensi Jika Belum Diputuskan | Tingkat Blokir Persetujuan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BIZ-01 | **Konversi stok PCS, dus dan paket** (FR-002, FR-003, BR-01 / F03,F26,F72) | Satuan dasar integer terkecil (PCS) + tabel konversi kemasan (DUS/pak) / Produk terpisah per satuan | **Bangun tabel unit & rasio kemasan integer (DR-V2-009)** — Mencegah selisih stok saat beli DUS dan jual PCS (1 DUS = 24 PCS / 40 PCS) | Salah potong stok & kekacauan migrasi RitelTeam | Pengelola SAM Mart UMRI | Migrasi & checkout multi-satuan terblokir (V2-WP-017) | `BLOKIR PRODUKSI HARI-1` |
| BIZ-02 | **Barcode setiap satuan atau varian** (FR-004, BR-02 / F16,F60,F72) | Barcode unik per unit/kemasan pada product_barcodes / Satu barcode per produk saja | **Dukung barcode menunjuk ke (product_id, unit_id) dengan penjagaan leading zero** — Mempercepat scan kasir untuk penjualan pak/dus langsung | Kasir salah pilih satuan atau harus konversi manual | Pengelola SAM Mart UMRI | Scan dus/pak di kasir tidak dapat dibedakan | `BLOKIR PRODUKSI HARI-1` |
| BIZ-03 | **Produk paket vs varian penjualan** (FR-005, FR-006, FR-007, BR-03 / F19,F10) | Aktifkan varian & bundle komponen sejak awal / Tunda varian/bundle ke post-launch | **Tunda bundle/varian kompleks kecuali teridentifikasi wajib di RitelTeam** — Menjaga integritas pengurangan stok komponen tetap sederhana di V2 awal | Risiko selisih stok komponen bila paket dirakit ad-hoc | Pengelola SAM Mart UMRI | Produk paket tidak otomatis memotong stok komponen | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-04 | **Formula HPP** (FR-008, FR-016, BR-04 / F14,F18) | Weighted Average Cost / FIFO / Last Purchase Cost | **Kandidat Weighted Average Cost dengan evaluasi representasi fixed-point (mis. skala 100) di Batch B (DR-V2-010)** — Stabil terhadap fluktuasi harga beli; perlu evaluasi presisi pecahan, konversi, pembulatan U-06 & batas safe integer | HPP, laba kotor, dan valuasi aset stok tidak konsisten | Pengelola SAM Mart UMRI | Laporan laba kotor & margin (DOM-13) terblokir | `BLOKIR PRODUKSI HARI-1` |
| BIZ-05 | **Formula markup dan margin** (FR-008, BR-05 / F18) | Rumus standar: Margin = (Jual-HPP)/Jual, Markup = (Jual-HPP)/HPP / Rumus kustom toko | **Gunakan definisi penyebut berbeda yang standar + aturan pembulatan resmi (U-06)** — Menghindari kesalahan penetapan harga (contoh: biaya Rp2.905, jual Rp3.500 -> margin 17%, markup 20,48%) | Rekomendasi harga salah atau rugi tersembunyi | Pengelola SAM Mart UMRI | Kalkulator rekomendasi harga tidak dapat disahkan | `BLOKIR PRODUKSI HARI-1` |
| BIZ-06 | **PPN** (FR-008, BR-06 / F04,F09) | PPN per produk (included/excluded/non-pajak) / Non-PKP (tanpa PPN kasir) | **Hapus simulasi DEMO di ReceiptPanel; ikuti status pajak resmi UMRI (DR-V2-011)** — Menghindari pencatatan pajak fiktif tanpa dasar hukum | Kesalahan faktur & kewajiban perpajakan | Pengelola SAM Mart UMRI | Logika pajak pada harga & faktur beli tertahan | `BLOKIR PRODUKSI HARI-1` |
| BIZ-07 | **Kewenangan diskon** (FR-011, FR-012, BR-07 / F22,F24,F81) | Diskon item/transaksi berotorisasi & batas % / Tanpa diskon manual di kasir | **Sahkan aturan otorisasi diskon & hapus promo DEMO lokal dari kasir (GAP-V2-001)** — Mengatasi konflik aktif antara UI kasir dan tagihan backend | Selisih harga kasir vs DB atau penyalahgunaan diskon | Pengelola SAM Mart UMRI | GAP-V2-001 tetap terbuka untuk Produksi | `BLOKIR PRODUKSI HARI-1` |
| BIZ-08 | **Prosedur penerimaan** (FR-014, BR-08 / F02,F04,F71) | Penerimaan wajib PO / Terima tanpa PO diizinkan dengan supplier & biaya beli | **Izinkan penerimaan langsung berfaktur (supplier_id + unit_cost_rp); PO opsional/bertahap** — Sesuai alur toko kecil yang sering menerima kiriman langsung dari sales | Stok masuk tanpa biaya beli/jejak supplier yang valid | Pengelola SAM Mart UMRI | Desain receiving V2 (V2-WP-023) terblokir | `BLOKIR PRODUKSI HARI-1` |
| BIZ-09 | **Persetujuan pembayaran supplier dari kasir** (FR-040, BR-17 / F67,F76) | Boleh bayar supplier dari laci kasir (dengan approval & bukti) / Dilarang dari laci kasir | **Wajibkan bukti & pengurangan eksplisit pada rumus setoran shift bila diizinkan** — Mendukung akuntabilitas agar saldo kas fisik laci selalu cocok saat tutup shift | Selisih kas akhir shift tidak terlacak penyebabnya | Pengelola SAM Mart UMRI | Rumus setoran & modul kas keluar (V2-WP-035) tertahan | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-10 | **Faktur pembelian dan faktur pajak** (FR-017, FR-018, BR-09 / F02,F70,F83) | Simpan nomor faktur, tanggal faktur, jatuh tempo, faktur pajak & status tempo / Metadata sederhana | **Wajibkan metadata faktur terstruktur agar cocok dengan audit pembukuan** — Mendukung rekonsiliasi pembelian dan utang supplier (V2-WP-055) | Faktur ganda/terlewat dan tidak cocok dengan arsip kertas | Pengelola SAM Mart UMRI | Modul pembelian & laporan faktur tertahan | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-11 | **Stock opname** (FR-020, FR-021, BR-10 / F39,F44–46) | Opname per rak dengan freeze transaksi item / Opname tanpa freeze (penyesuaian selisih) | **Gunakan sesi opname terstruktur + approval selisih; cegah hapus ledger** — Menghormati C-A02-04 agar 'reset stok' tidak menghapus riwayat audit | Selisih hitung karena transaksi berjalan saat dihitung | Pengelola SAM Mart UMRI | Modul stock opname (V2-WP-025) belum dapat dikunci | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-12 | **Batas kredit member** (FR-034, FR-035, BR-14 / F57,F63,F69) | Aktifkan kredit member berbatas limit & persetujuan / Tunai/QRIS saja di awal | **Jika wajib VAL-02, bangun master member + limit + ledger piutang terpisah** — Mencegah piutang tak tertagih tanpa batas kredit | Kebocoran piutang atau penolakan transaksi kredit kampus | Pengelola SAM Mart UMRI | V2-WP-030..034 terblokir | `BLOKIR AKTIVASI FITUR TERKAIT (Hari-1 jika VAL-02 Ya)` |
| BIZ-13 | **Alokasi belanja bulanan** (FR-038, BR-15 / NOT-010) | Alokasi bulanan aktif untuk pegawai/dosen UMRI / Tidak digunakan | **Terapkan sebagai ledger saldo alokasi terpisah bila disahkan pengelola** — Memenuhi kebutuhan khusus minimarket kampus (alokasi bulanan) | Saldo kredit dan alokasi tercampur | Pengelola SAM Mart UMRI | V2-WP-032 terblokir | `BLOKIR AKTIVASI FITUR TERKAIT (Hari-1 jika VAL-02 Ya)` |
| BIZ-14 | **Sisa alokasi pergantian bulan** (FR-039, BR-15 / NOT-010) | Sisa alokasi hangus akhir bulan (reset) / Carry-over ke bulan berikutnya | **Ikuti kebijakan resmi kepegawaian/keuangan UMRI (tidak boleh diasumsikan)** — Aturan akuntansi internal kampus menentukan hak saldo pegawai | Sengketa sisa saldo alokasi di pergantian bulan | Pengelola SAM Mart UMRI | Job/aturan tutup bulan alokasi tidak dapat dibuat | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-15 | **Pelunasan piutang dan potongan gaji** (FR-036, FR-037, BR-16 / F64,F57) | Pelunasan tunai/transfer di kasir atau admin + bukti potongan gaji / Tunai saja | **Catat sumber pelunasan eksplisit agar pelunasan tunai masuk setoran kasir** — Sesuai Skenario 3 Finansial (piutang tunai Rp95.000 menambah kas laci) | Uang pelunasan tidak cocok dengan setoran kasir/rekening | Pengelola SAM Mart UMRI | V2-WP-033/037 terblokir | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-16 | **Pemisahan alokasi dan piutang** (FR-035, FR-038, BR-15 / F57,F64) | Pisahkan mutlak tabel/ledger alokasi bulanan vs piutang kredit / Gabung satu saldo | **Wajib dipisah mutlak sesuai BR-15 & C-A02-13** — Alokasi adalah hak belanja, piutang adalah kewajiban bayar | Kerusakan laporan keuangan & hak member | Pengelola SAM Mart UMRI & David | Kontrak data member V2 tidak sah | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-17 | **Laporan dan struk setoran akhir shift** (FR-032, FR-041, BR-13, BR-17 / F67,F76) | Modal awal wajib/opsional + struk cetak setoran + approval selisih != 0 / Tanpa struk setoran | **Wajibkan cetak/arsip ringkasan setoran & pisahkan kas vs nontunai + approval selisih** — Meningkatkan akuntabilitas serah terima 2 shift per hari | Sengketa selisih kas antara kasir shift 1, shift 2, & admin | Pengelola SAM Mart UMRI | V2-WP-037/038 terblokir | `BLOKIR PRODUKSI HARI-1` |
| BIZ-18 | **Ekspor Ritelteam POS** (DM-01 / OBS1-012) | Ekspor CSV/XLS/DB resmi dari RitelTeam / Input ulang manual | **Dapatkan sampel ekspor resmi RitelTeam secepatnya (VAL-03)** — 50.000 SKU tidak mungkin diinput manual sebelum cutover | Gagal atau tertundanya cutover Januari 2027 (RSK-28) | Pengelola + David | V2-WP-046 migrasi data terblokir total | `BLOKIR PRODUKSI HARI-1` |
| BIZ-19 | **Migrasi data** (DM-02, DM-03, DM-04 / NOT OBSERVED) | Dry-run + rekonsiliasi 100% saldo awal/stok/piutang/utang + rollback / Cutover langsung | **Wajib dry-run & migration rehearsal penuh sebelum pemutusan RitelTeam** — Memverifikasi akurasi saldo awal pembukuan sebelum cutover dilakukan | Selisih stok dan saldo keuangan sejak hari pertama | Pengelola, David, Rahmat, Naazmi | V2-WP-047 & GO/NO-GO terblokir | `BLOKIR PRODUKSI HARI-1` |
| BIZ-20 | **Printer, scanner, cash drawer dan PC** (DM-05 / F38,F68) | Inventarisasi model PC, OS, scanner USB HID, printer ESC/POS 58/80mm, cash drawer & UPS / Tanpa uji fisik | **Lengkapi daftar model & uji langsung di hardware toko (VAL-04)** — Printer thermal & cash drawer butuh perintah driver/ESC-POS spesifik | Kasir tidak bisa cetak struk atau laci tidak terbuka saat hari-H | Pengelola, Naazmi, Rahmat, Syafroni | V2-WP-045 & Production Ready FAIL | `BLOKIR PRODUKSI HARI-1` |
| BIZ-21 | **Hak akses setiap pengguna** (FR-042, FR-043, FR-048, NFR-03, CT-02, BR-18 / F34–36) | 4 role desktop (SYSTEM_ADMIN, ADMIN, CASHIER, STOCK_CREW) & 2 online read-only / 2 role saja | **Sahkan matriks wewenang per role (termasuk siapa boleh reset sandi & koreksi stok)** — Menghilangkan konflik skema role IN ('ADMIN','CASHIER') (INV-DOM01-005) | Eskalasi hak akses atau hambatan operasional kru gudang | Pengelola SAM Mart UMRI & David | V2-WP-013, 015, 016 terblokir | `BLOKIR PRODUKSI HARI-1` |
| BIZ-22 | **Persetujuan jarak jauh** (CT-04 / NOT OBSERVED) | Manajer & Owner read-only mutlak (CT-04) / Izinkan approval/write jarak jauh (WP-056) | **Pertahankan read-only (CT-04); tahan V2-WP-056** — Menjaga integritas offline-first dan mencegah remote write tidak aman | Risiko keamanan & konflik data sinkronisasi | Pengelola SAM Mart UMRI & David | Status V2-WP-056 & akses portal online | `BLOKIR AKTIVASI FITUR TERKAIT` |
| BIZ-23 | **Tanggal go-live resmi** (DM-04, CT-05 / NOT OBSERVED) | Go-live paralel/terkendali setelah seluruh Production Gate PASS / Go-live tanggal tetap meski FAIL | **Go-live bersyarat mutlak pada kelulusan gate (tidak memaksakan tanggal jika kritis gagal)** — Melindungi operasi toko beromzet besar dari kegagalan sistem | Kehilangan data/uang/kepercayaan pengelola (RSK-26) | Pengelola SAM Mart UMRI & David | V2-WP-049 & keputusan final Batch D | `BLOKIR PRODUKSI HARI-1` |
| BIZ-24 | **Topologi perangkat desktop** (CT-02 / F68) | 1 PC kasir (Admin/Kru Stok bergantian di PC sama atau PC terpisah tanpa LAN sync DB) / Multi-PC LAN | **Konfirmasi pola kerja fisik Admin & Kru Stok; pertahankan 1 DB lokal tanpa LAN** — Sesuai DEC-002 dan mencegah asumsi distributed DB yang belum didukung | Ketidaksesuaian alur operasional fisik di toko | Pengelola SAM Mart UMRI | V2-WP-016 & alur kerja gudang/admin | `BLOKIR PRODUKSI HARI-1` |
| BIZ-25 | **Pembayaran kartu melalui EDC** (FR-027, BR-11 / F32,F33,F59) | EDC/Transfer manual berkonfirmasi nomor referensi + rekonsiliasi / Integrasi API bank otomatis | **Gunakan pencatatan manual terverifikasi dengan referensi/approval EDC (selaras QRIS manual)** — API bank real-time butuh biaya/kontrak & koneksi stabil; menyalahi offline-first Rp0 | Gagal bayar kartu/transfer atau salah rekap shift | Pengelola SAM Mart UMRI | V2-WP-027/028 untuk EDC & Transfer tertahan | `BLOKIR AKTIVASI FITUR TERKAIT` |

*Catatan Topik Tambahan (§11):* **Retur jual/beli & refund** ditangani di `DR-V2-015` (`DEC-017`/`VAL-02`); **Split payment vs Split bill** dipisah di `DR-V2-017` (Split payment menjadi kandidat kondisional pasca-refaktor `GAP-V2-003`, sedangkan Split bill dijadikan kandidat terpisah *post-launch* sesuai `C-A02-14`); **Pareto & Last Pareto** serta **Pembulatan/Open Price/Stok Negatif/Harga Bawah HPP** tercakup pada `DR-V2-010..013`, `DR-V2-027`.

## 10. Security and Authorization Decisions

- **Model Role & Akses (`DR-V2-019`):** Pertahankan baseline 2 role (`ADMIN`, `CASHIER`) untuk Demo, dan rencanakan migrasi skema untuk **4 role desktop** (`SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`) + **2 profil online read-only** (`Manajer`, `Owner`) + **Developer Portal** autentikasi terpisah (`PENDING BUSINESS APPROVAL` `BIZ-21/24` & `AUTHORIZATION.md`).
- **Penegakan Backend & Ownership:** Setiap endpoint wajib deny-by-default di `http/app.ts`; tinjau batas akses `ADMIN` pada `GET /checkouts/:attemptKey` (`CF-05`) dan batasi `localStorage` agar tidak pernah menyimpan token sesi maupun saldo/poin bisnis (`GAP-V2-001`).
- **Keamanan Berkas & Lingkungan (`DR-V2-007`, `DR-V2-020`):** Tutup race condition TOCTOU `excelSync.ts` (`GAP-083`), wajibkan audit Windows NTFS ACL direktori data produksi, dan jalankan `npm audit` sebelum rilis produksi. Akses tulis jarak jauh Manajer (`V2-WP-056`) **ditolak / ditahan** sesuai `CT-04`.

## 11. System Administrator Decisions

- **Definisi Peran `SYSTEM_ADMIN` (`DR-V2-020`):** Akun pemeliharaan teknis lokal yang terpisah dari akun bisnis `ADMIN`/`CASHIER`/`STOCK_CREW` — **bukan** superuser bebas.
- **Larangan Keras (Mandatory Guardrails):** Dilarang keras membuat password universal, akun tersembunyi, *hardcoded credential*, *backdoor login*, akses remote otomatis tanpa persetujuan, hak mengubah saldo uang/stok langsung, maupun penghapusan riwayat transaksi/`audit_log`. Setiap tindakan teknis wajib tercatat audit dan kredensialnya dapat dicabut.
- **Pembagian Tahap Rilis (Kandidat — `PENDING TECHNICAL REVIEW`):**
  - **Kandidat Sebelum Produksi (`PRODUCTION CONDITIONAL`):** Pemulihan akun admin darurat berotorisasi pemilik (`INV-DOM01-003`), System Health Dashboard lokal minimal (status DB, disk space, umur backup, antrean sync, versi), **diagnostik minimal / Support Bundle dasar teredaksi** (`INV-DOM20-003` — bebas password/token/PII), serta prosedur restore operasional terotorisasi & teknisi cadangan.
  - **Kandidat Komersial (`COMMERCIAL`):** **Support Bundle komprehensif** untuk dukungan multi-pelanggan/DCC, pusat feature flags dinamis lengkap (`ADD-019`), manajemen konfigurasi teknis jarak jauh terpusat, dan audit sesi remote support terintegrasi. Seluruh item tetap berstatus **kandidat** sampai disetujui pada Batch B/C.

## 12. Developer Control Center Decisions

- **Arsitektur Kandidat (`DR-V2-022`):** `Electron -> Google Apps Script receiver/Web App -> Google Sheets teknis -> Developer Portal & Telegram Bot`, distribusi update via **GitHub**, dan remote support via **Windows Quick Assist** berbasis persetujuan sesi per sesi (opt-in).
- **Prinsip Pembatasan Data:** Telemetri hanya boleh mengirim `installation_id`, versi aplikasi, `last_seen`, status backup/disk/DB/sync/error count/printer — **dilarang** mengirim berkas SQLite, kredensial, PII member, atau detail transaksi penjualan. Harus memiliki token perangkat per instalasi yang dapat dicabut, pemisahan tenant, dan tidak pernah menghambat transaksi kasir offline.
- **Ketentuan Biaya & Kelayakan Rp0:** Target Rp0 hanya berlaku untuk pengembangan & layanan tier gratis dalam batas kuota wajar dan **tidak boleh diklaim terjamin selamanya**. Kuota Apps Script/Sheets, ToS komersial Google/GitHub, serta biaya sertifikat *code signing* Windows wajib diverifikasi sebelum gerbang **Commercial Ready**.

## 13. Reliability and Recovery Decisions

1. **Proteksi Penutupan & Draft (`DR-V2-006`, `DR-V2-025`):** Implementasikan `before-quit` close guard di Electron + graceful shutdown backend, AutoSave keranjang pra-prepare per `user+shift`, dan persistensi `receiptKey` lintas restart.
2. **Penyimpanan & DB (`DR-V2-003`):** Pertahankan SQLite WAL + `FULL` + `BEGIN IMMEDIATE`; tambahkan pemantauan ruang disk berkala saat sesi kasir berjalan (bukan hanya startup/backup) serta panduan recovery startup jika DB korup.
3. **Backup, Restore & BCP/DRP (`DR-V2-024`):** Tetapkan jadwal backup otomatis (minimal saat penutupan shift), salinan ke media eksternal terenkripsi, wizard restore operasional terkontrol, penyusunan dokumen BCP/DRP/RPO/RTO, pelatihan petugas teknis cadangan, dan wajib lulus uji fisik (mati listrik, disk penuh, restore drill) sebelum Produksi.

## 14. Financial Integrity Decisions

1. **Eliminasi Konflik Harga Kasir (`DR-V2-004` / `GAP-V2-001`):** Untuk Demo 14 Des 2026, matikan/sembunyikan simulasi promo DEMO, diskon baris lokal, dan input poin `localStorage` jika belum terhubung ke backend; untuk Produksi, seluruh diskon, promo, pajak, dan poin wajib dihitung & divalidasi di backend sebagai integer eksak.
2. **Perluasan Pembayaran 1:N (`DR-V2-005` / `GAP-V2-003`):** Refaktor seluruh query `LIMIT 1`/`MIN(id)` di `checkout`, `print`, dan `reports` sebelum mengaktifkan Split Payment atau metode EDC/Transfer/Kredit.
3. **Presisi Biaya & Pembulatan (`DR-V2-010`, `DR-V2-011`):** Tetapkan **kandidat** representasi fixed-point (misalnya skala 100) — *bukan keputusan final* — yang wajib dievaluasi pada Batch B terhadap presisi harga satuan pecahan, HPP, konversi kemasan, aturan pembulatan resmi (`U-06`), serta batas *safe integer* JavaScript (`Number.MAX_SAFE_INTEGER`) dan SQLite `INTEGER` (hindari float `Math.round` tanpa aturan baku).
4. **Pemisahan Saldo Keuangan (`DR-V2-016`, `DR-V2-018`):** Saldo alokasi bulanan, piutang kredit member, kas laci penjualan, penerimaan piutang tunai, pembayaran supplier, dan utang/konsinyasi harus memiliki ledger terpisah dan direkonsiliasi dalam shift settlement.

## 15. Reporting and Analytics Decisions

- **Operasional Desktop (`DR-V2-030`, `DR-V2-008`):** Hapus pemotongan `LIMIT 101` di `getDailyReport` dengan paginasi penuh + agregasi shift SQL langsung, optimalkan `getStockReport` agar tidak memblokir UI, tambahkan laporan pembelian & ekspor Excel (`OBS1-012..014`, `OBS2-010`), viewer `audit_log`, dan cek rekonsiliasi lintas laporan.
- **Analitik Lanjutan (`DR-V2-027`):** `GAP-V2-016A` (Pareto & Last Pareto) ditargetkan setelah HPP & formula RitelTeam (`U-16`) dikonfirmasi pengelola, dengan uji performa `<3 detik` pada dataset besar; ABC, dead stock, dan draft PO otomatis ditempatkan di `POST-LAUNCH` / `FUTURE`.
- **Monitoring Online (`DR-V2-021`):** Stabilkan antrean outbox `sheetsSync.ts` dengan *dead-letter queue* + rotasi log + `lastSuccessSyncAt`; Looker Studio disiapkan untuk profil `Manajer` & `Owner` berstatus read-only.

## 16. ADD-001–030 Reconciliation

Pemetaan seluruh **30 kebutuhan tambahan (`ADD-001`..`ADD-030`)** terhadap hasil audit A-03 dan target A-04:

| ADD ID | Kebutuhan Sumber | Inventory ID | Gap Terkait | Keputusan (`DEC`/`DR-V2`) | Planning & Impl A-03 | Persetujuan Bisnis | Prioritas / Rilis | Dampak Batch B & WP Kandidat |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ADD-001 | AutoSave dan Automatic Crash Recovery | INV-DOM08-016, INV-DOM08-017, INV-DOM16-001, INV-DOM16-002, INV-DOM16-003 | GAP-030, GAP-034, GAP-051, GAP-106, GAP-V2-004, GAP-V2-009, GAP-V2-014 | DR-V2-025 | APPROVED FOR PLANNING / IMPLEMENTED VERIFIED:1, PARTIAL:4 | `PENDING BUSINESS APPROVAL` | P0 / DEMO OPTIONAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-003, V2-WP-009, V2-WP-012 |
| ADD-002 | Barcode scanner lintas modul | INV-DOM02-003, INV-DOM05-002, INV-DOM06-007, INV-DOM15-001 | GAP-009, GAP-012, GAP-024, GAP-025, GAP-031, GAP-034, GAP-040, GAP-105 | DR-V2-009, DR-V2-026 | APPROVED FOR PLANNING / PARTIAL:3, NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P0, P1 / PRODUCTION CONDITIONAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-008, V2-WP-009, V2-WP-011, V2-WP-017, V2-WP-018, V2-WP-023, V2-WP-024, V2-WP-025, V2-WP-026, V2-WP-045, V2-WP-048, V2-WP-049 |
| ADD-003 | Perhitungan pajak, harga dan faktur otomatis | INV-DOM03-001, INV-DOM03-004, INV-DOM05-004, INV-DOM08-006 | GAP-012, GAP-015, GAP-016, GAP-022, GAP-025, GAP-042, GAP-V2-001, GAP-V2-009 | DR-V2-010, DR-V2-011 | APPROVED FOR PLANNING / PARTIAL:2, NOT IMPLEMENTED CONFIRMED:1, CONFLICT:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION CONDITIONAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-011, V2-WP-017, V2-WP-018, V2-WP-019, V2-WP-020, V2-WP-023, V2-WP-024 |
| ADD-004 | Laporan admin komprehensif | INV-DOM13-001, INV-DOM13-002, INV-DOM13-003, INV-DOM13-004, INV-DOM13-005, INV-DOM13-006, INV-DOM13-007, INV-DOM13-008, INV-DOM13-009, INV-DOM13-010, INV-DOM13-011, INV-DOM13-015, INV-DOM13-016, INV-DOM13-017 | GAP-001, GAP-002, GAP-003, GAP-004, GAP-005, GAP-006, GAP-018, GAP-034, GAP-052, GAP-063, GAP-066, GAP-070, GAP-074, GAP-075, GAP-076, GAP-077, GAP-078, GAP-079, GAP-080, GAP-081, GAP-082, GAP-V2-002, GAP-V2-003, GAP-V2-009, GAP-V2-010 | DR-V2-030 | APPROVED FOR PLANNING / PARTIAL:5, NOT IMPLEMENTED CONFIRMED:9 | `PENDING BUSINESS APPROVAL` | P0, P1 / PRODUCTION CONDITIONAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-008, V2-WP-033, V2-WP-034, V2-WP-039, V2-WP-040, V2-WP-041 |
| ADD-005 | Rekonsiliasi antarlaporan | INV-DOM11-006, INV-DOM13-014 | GAP-070, GAP-074, GAP-V2-003 | DR-V2-030 | APPROVED FOR PLANNING / PARTIAL:2 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-037, V2-WP-038, V2-WP-040 |
| ADD-006 | Scalability dan performance | INV-DOM19-001, INV-DOM19-002, INV-DOM19-004 | GAP-008, GAP-009, GAP-107, GAP-V2-002, GAP-V2-012 | DR-V2-008 | APPROVED FOR PLANNING / PARTIAL:3 | `PENDING BUSINESS APPROVAL` | P0, P1 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-048, V2-WP-049, V2-WP-051, V2-WP-052 |
| ADD-007 | Impor data massal | INV-DOM18-004, INV-DOM18-005 | GAP-104 | DR-V2-029 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:2 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-046 |
| ADD-008 | Pembaruan aplikasi tanpa kehilangan data | INV-DOM16-011, INV-DOM20-008 | GAP-106, GAP-V2-007 | DR-V2-023 | APPROVED FOR PLANNING / PARTIAL:2 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-048, V2-WP-049, V2-WP-051 |
| ADD-009 | Pusat notifikasi operasional | INV-DOM03-012, INV-DOM06-004, INV-DOM06-006, INV-DOM11-004, INV-DOM17-008, INV-DOM20-014 | GAP-004, GAP-005, GAP-006, GAP-018, GAP-026, GAP-039, GAP-059, GAP-080, GAP-101 | DR-V2-030 | APPROVED FOR PLANNING / PARTIAL:2, NOT IMPLEMENTED CONFIRMED:4 | `PENDING BUSINESS APPROVAL` | P0, P1, P2 / COMMERCIAL, POST-LAUNCH, PRODUCTION CONDITIONAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-008, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-022, V2-WP-025, V2-WP-026, V2-WP-033, V2-WP-034, V2-WP-044, V2-WP-055 |
| ADD-010 | Diagnostik kesehatan sistem | INV-DOM16-004, INV-DOM20-001 | GAP-091, GAP-106, GAP-V2-005 | DR-V2-019, DR-V2-020 | APPROVED FOR PLANNING / IMPLEMENTED VERIFIED:1, PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P0, P1 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-011 | Shortcut keyboard | INV-DOM15-007 | GAP-V2-014 | DR-V2-009, DR-V2-026 | APPROVED FOR PLANNING / PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P1 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-012 | Pengaturan identitas dan kebijakan toko | INV-DOM03-013, INV-DOM06-005, INV-DOM15-006, INV-DOM20-004 | GAP-015, GAP-032, GAP-049, GAP-086, GAP-087, GAP-V2-005 | DR-V2-009, DR-V2-026 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:3, IMPLEMENTED VERIFIED:1 | `PENDING BUSINESS APPROVAL` | P0, P1 / PENDING DECISION, POST-LAUNCH, PRODUCTION CONDITIONAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-029, V2-WP-045 |
| ADD-013 | Pengaturan isi dan template struk | INV-DOM15-006 | GAP-049, GAP-086, GAP-087 | DR-V2-009, DR-V2-026 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P1 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-029, V2-WP-045 |
| ADD-014 | Konfigurasi printer dan test print | INV-DOM15-002 | GAP-049, GAP-088, GAP-105 | DR-V2-009, DR-V2-026 | APPROVED FOR PLANNING / PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-002, V2-WP-045, V2-WP-049 |
| ADD-015 | Pengujian keandalan jangka panjang | INV-DOM19-004, INV-DOM19-005, INV-DOM19-006, INV-DOM19-007, INV-DOM19-008, INV-DOM19-009 | GAP-085, GAP-104, GAP-105, GAP-106, GAP-107, GAP-V2-001, GAP-V2-002, GAP-V2-003, GAP-V2-007, GAP-V2-012, GAP-V2-015 | DR-V2-015 | APPROVED FOR PLANNING / PARTIAL:4, PLANNED:2 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-001, V2-WP-002, V2-WP-004, V2-WP-010, V2-WP-045, V2-WP-048, V2-WP-049, V2-WP-051 |
| ADD-016 | Rollback dan pemulihan setelah pembaruan | INV-DOM16-011, INV-DOM20-008 | GAP-106, GAP-V2-007 | DR-V2-023 | APPROVED FOR PLANNING / PARTIAL:2 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-048, V2-WP-049, V2-WP-051 |
| ADD-017 | System Administrator atau Super Admin | INV-DOM01-010 | GAP-V2-005 | DR-V2-019, DR-V2-020 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION CONDITIONAL | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-018 | System Control Center lokal | INV-DOM20-001 | GAP-V2-005 | DR-V2-019, DR-V2-020 | APPROVED FOR PLANNING / PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P1 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-019 | Feature flags | INV-DOM20-004 | GAP-V2-005 | DR-V2-019, DR-V2-020 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P0 / POST-LAUNCH | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-020 | Indikator progres proses berat | INV-DOM15-008, INV-DOM19-002 | GAP-V2-002 | DR-V2-008 | APPROVED FOR PLANNING / PARTIAL:2 | `PENDING BUSINESS APPROVAL` | P1 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-021 | Support bundle dan diagnostik | INV-DOM20-001, INV-DOM20-003 | GAP-V2-005 | DR-V2-020 | APPROVED FOR PLANNING / PARTIAL:1, NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P0, P1 / PRODUCTION CONDITIONAL (diagnostik minimal) / COMMERCIAL (lengkap) | PRD, ARCH/AUTH/DEPLOY \| V2-WP-048 |
| ADD-022 | Akses pemeliharaan aman | INV-DOM01-010, INV-DOM20-009 | GAP-V2-005, GAP-V2-006 | DR-V2-019, DR-V2-020 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:2 | `PENDING BUSINESS APPROVAL` | P0 / COMMERCIAL, PRODUCTION CONDITIONAL | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-023 | Zero-Cost Developer Control Center | INV-DOM01-012, INV-DOM17-010, INV-DOM20-005, INV-DOM20-006, INV-DOM20-007, INV-DOM20-011 | GAP-V2-006, GAP-V2-012 | DR-V2-022 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:5, UNKNOWN:1 | `PENDING BUSINESS APPROVAL` | P0, P1 / COMMERCIAL | PRD, ARCH/AUTH/DEPLOY \| V2-WP-001, V2-WP-010, V2-WP-051 |
| ADD-024 | Business Continuity Plan | INV-DOM16-012, INV-DOM20-010 | GAP-106, GAP-V2-012 | DR-V2-024 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1, PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-051, V2-WP-052 |
| ADD-025 | Disaster Recovery Plan | INV-DOM16-010, INV-DOM16-012 | GAP-092, GAP-106, GAP-V2-005, GAP-V2-012 | DR-V2-024 | APPROVED FOR PLANNING / PARTIAL:1, NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-005, V2-WP-047, V2-WP-051 |
| ADD-026 | Emergency Account Recovery | INV-DOM01-003 | GAP-V2-005 | DR-V2-019, DR-V2-020 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| WP Baru Batch C |
| ADD-027 | Pilot dan rollback operasional | INV-DOM16-011, INV-DOM18-007, INV-DOM19-009 | GAP-104, GAP-106, GAP-107, GAP-V2-007 | DR-V2-029 | APPROVED FOR PLANNING / PARTIAL:2, PLANNED:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-047, V2-WP-048, V2-WP-049, V2-WP-051 |
| ADD-028 | Monitoring pascarilis | INV-DOM20-007, INV-DOM20-010 | GAP-106, GAP-V2-006, GAP-V2-012 | DR-V2-024 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1, PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P0, P1 / COMMERCIAL, PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-051, V2-WP-052 |
| ADD-029 | SOP pemeliharaan dan dukungan teknis | INV-DOM20-010 | GAP-106, GAP-V2-012 | DR-V2-024 | APPROVED FOR PLANNING / PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-051, V2-WP-052 |
| ADD-030 | Serah terima tanggung jawab pemeliharaan | INV-DOM16-012, INV-DOM20-010 | GAP-106, GAP-V2-012 | DR-V2-024 | APPROVED FOR PLANNING / NOT IMPLEMENTED CONFIRMED:1, PARTIAL:1 | `PENDING BUSINESS APPROVAL` | P0 / PRODUCTION DAY-ONE REQUIRED | PRD, ARCH/AUTH/DEPLOY \| V2-WP-051, V2-WP-052 |

## 17. Historical GAP and New GAP Disposition

### 17.1 Rekonsiliasi Ringkas 107 Gap Historis (`GAP-001`..`GAP-107`)

Seluruh **107 ID gap historis** dari `docs/research/GAP-ANALYSIS.md` `v0.1.1` dipertahankan utuh (tidak dihapus maupun diganti maknanya):
- **Preserved / Baseline Terverifikasi (`GAP-008`, `009`, `032`, `035`, `040`, `043`, `051`, `069`, `091..094`, dll.):** Inti fungsionalitas V1 dipertahankan (`PRESERVE`) dan diperluas untuk skala/perluasan V2 (`EXTEND`).
- **Konflik Aktif (`GAP-019`, `042`, `083`, `085`):** Membutuhkan perbaikan terprioritas melalui `DR-V2-004` (diskon/promo kasir), `DR-V2-007` (`excelSync` race), dan `DR-V2-019` (RBAC/role skema).
- **Belum Tersedia / Menunggu Pengesahan Bisnis (`GAP-001..007`, `010..018`, `020..031`, `033..039`, `041`, `044..050`, `052..068`, `070..082`, `084`, `086..090`, `095..107`):** Diikat langsung ke keputusan `DR-V2-009..030`, `BIZ-01..25`, dan `VAL-01..09` sebelum coding pada Batch C.

### 17.2 Disposisi 16 Gap Baru (`GAP-V2-001`..`GAP-V2-016`)

| Gap ID | Severity | Status Audit | Disposisi A-04 & Keputusan Pengikat | Target Gate |
| --- | --- | --- | --- | --- |
| GAP-V2-001 | **Critical** | Open | **MASALAH KRITIS TERBUKA (BLOCKED):** Wajib ditangani per §6 (`DR-V2-004`, `DR-V2-006`, `DR-V2-024`); tetap terbuka sampai remediasi & pengujian lulus. | DEMO (mitigasi UI) & PRODUCTION (rekonsiliasi penuh) |
| GAP-V2-002 | **High** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-008, V2-WP-011, V2-WP-040); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION |
| GAP-V2-003 | **High** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-012, V2-WP-027, V2-WP-037, V2-WP-040); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION |
| GAP-V2-004 | **Critical** | Open | **MASALAH KRITIS TERBUKA (BLOCKED):** Wajib ditangani per §6 (`DR-V2-004`, `DR-V2-006`, `DR-V2-024`); tetap terbuka sampai remediasi & pengujian lulus. | PRODUCTION |
| GAP-V2-005 | **High** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-013, V2-WP-015, perlu WP baru di Batch C untuk Control Center/Recovery); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION (Emergency Recovery & Health dasar) & COMMERCIAL (paket lengkap) |
| GAP-V2-006 | **Medium** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (Perlu WP baru pada fase komersial di Batch C); menunggu kontrak Batch B / pengesahan `BIZ`. | COMMERCIAL |
| GAP-V2-007 | **High** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-045, V2-WP-047); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION (instalasi & rollback manual teruji) & COMMERCIAL (updater otomatis) |
| GAP-V2-008 | **Medium** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-011, V2-WP-017, V2-WP-021, V2-WP-022); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION |
| GAP-V2-009 | **High** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-011, V2-WP-023, V2-WP-024, V2-WP-040, V2-WP-054, V2-WP-055); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION (harga beli, faktur dasar, laporan pembelian) / Evaluasi V2-WP-054/055 |
| GAP-V2-010 | **Medium** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-004, V2-WP-039, V2-WP-040, V2-WP-041); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION |
| GAP-V2-011 | **High** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-007, V2-WP-042); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION (jika Sheets monitoring diaktifkan) / DEMO stabilitas |
| GAP-V2-012 | **Critical** | Pending | **MASALAH KRITIS TERBUKA (BLOCKED):** Wajib ditangani per §6 (`DR-V2-004`, `DR-V2-006`, `DR-V2-024`); tetap terbuka sampai remediasi & pengujian lulus. | PRODUCTION & COMMERCIAL |
| GAP-V2-013 | **Low** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-018, V2-WP-029, V2-WP-041); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION (identitas toko) / COMMERCIAL (printer label lanjutan) |
| GAP-V2-014 | **Medium** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-028, V2-WP-009); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION |
| GAP-V2-015 | **Medium** | Open | Terkonsolidasi ke `DR-V2-*` & kandidat WP (V2-WP-004, V2-WP-013, V2-WP-045); menunggu kontrak Batch B / pengesahan `BIZ`. | PRODUCTION |
| GAP-V2-016 | **Low (DOM-07 Future) / Medium (DOM-14 Pareto)** | Pending | **Pertahankan ID (REV-A03-02/09):** Pecah sub-disposisi -> `GAP-V2-016A` (DOM-14 Pareto: `PRODUCTION CONDITIONAL` / `POST-LAUNCH`, Medium, `DR-V2-027`) dan `GAP-V2-016B` (DOM-07 Multi-Outlet: `FUTURE`, Low, `DR-V2-028`). | PRODUCTION (keputusan Pareto) / COMMERCIAL-FUTURE (DOM-07 & Replenishment penuh) |

## 18. A-02 and A-03 Review Disposition

### 18.1 Disposisi Temuan Review A-02 (`REV-A02-01`..`REV-A02-08`)

| Review ID | Topik A-02 | Status Pasca A-03 | Tindak Lanjut A-04 |
| --- | --- | --- | --- |
| `REV-A02-01` | 118 kandidat P0 | Direkonsiliasi A-03 (`19` verified, `46` partial, `4` conflict, `47` new, `2` planned/other) | Dipetakan menjadi 7 kategori P0 pada Bab 20 (`P0=118`). |
| `REV-A02-02` | 153 target produksi | Direkonsiliasi A-03 (`76` belum dibangun) | Dipilah ketat menjadi `PRODUCTION DAY-ONE REQUIRED (81)` vs `PRODUCTION CONDITIONAL (66)` pada Bab 21. |
| `REV-A02-03` | 6 OBS belum terpetakan | Direkonsiliasi ke INV & `GAP-V2-008/009` di A-03 §29 | Diikat ke `DR-V2-029` & `DR-V2-030` tanpa mengubah A-02. |
| `REV-A02-04` | 130 `UNKNOWN` | Ditekan menjadi hanya `2` `UNKNOWN` eksternal | Status audit aktual menjadi dasar pengelompokan prioritas & rilis Bab 20-21. |
| `REV-A02-05` | 4 dokumen baca parsial | Dibaca penuh pada A-03 | Versi dokumen `DECISIONS.md` `v0.2.3` dicatat pada `DISC-01`. |
| `REV-A02-06` | Aktor terlalu umum | Dipisah 4 role desktop + 2 profil online + Dev Portal | Diatur pada Bab 10, 11, 12 & `DR-V2-019..022`. |
| `REV-A02-07` | Dependensi konseptual/siklik | Dependensi implementasi ditelusuri di A-03 | Rantai blokir (`cost_rp -> HPP -> Laba -> Pareto`, `LIMIT 1 -> Split`) diurutkan ke Batch B/C. |
| `REV-A02-08` | Perbedaan 52 vs 56 WP | `V2-WP-053..056` diaudit di A-03 §30.2 | Dipertahankan terpisah untuk konsolidasi final Batch C (Bab 22). |

### 18.2 Disposisi Temuan Review A-03 (`REV-A03-01`..`REV-A03-09`)

| Review ID | Temuan Review A-03 | Disposisi & Penanganan Resmi pada A-04 |
| --- | --- | --- |
| `REV-A03-01` | Perbedaan versi `DECISIONS.md` antara A-02 (`v0.1.0`) dan A-03 (`v0.2.3` / `v0.2.1`) | Diverifikasi langsung pada file: `docs/product/DECISIONS.md` berversi `0.2.3`, sedangkan `DECISIONS_v0.2.1_REVISI.md` berversi `0.2.1`. Keduanya diacu eksplisit di Bab 3 & `DISC-01`. |
| `REV-A03-02` | `GAP-V2-016` menggabungkan Pareto dan multi-outlet | `GAP-V2-016` tidak dihapus/didaur ulang; dipecah menjadi sub-disposisi `GAP-V2-016A` (DOM-14 Pareto -> `DR-V2-027`) dan `GAP-V2-016B` (DOM-07 Multi-Outlet -> `DR-V2-028`). |
| `REV-A03-03` | Pemetaan test case terhadap status `RUNTIME VERIFIED` perlu diperkuat | Diakui sebagai penyempurnaan ketertelusuran; pada Batch B/C setiap INV `RUNTIME VERIFIED` wajib menautkan nama berkas/kasus uji spesifik pada `TEST_PLAN.md`. |
| `REV-A03-04` | Bedakan jumlah file teridentifikasi (197) dan file yang diperiksa mendalam | Ditegaskan pada Bab 3 & Bab 28: 197 berkas adalah total repositori kode/konfig/tes, bukan berarti setiap file pendukung dibaca baris per baris. |
| `REV-A03-05` | Perbedaan penyebutan 40 dan 41 quality gate | Dijelaskan pada `DISC-05`: tabel QG A-03 berisi 40 butir aktual (`39 PASS, 1 PARTIAL`); QG A-04 berisi tepat 18 butir pada Bab 29. |
| `REV-A03-06` | Batasi klaim keandalan sesuai bukti aktual | Ditegaskan: `509/509 PASS` hanya uji unit/HTTP/UI/sandbox-env terisolasi, tidak membuktikan tahan mati listrik fisik atau siap produksi. |
| `REV-A03-07` | Backend aktual menggunakan `node:http`, bukan Express | Ditetapkan dalam `DR-V2-001`: pertahankan `node:http`, jangan memaksakan migrasi ke Express. |
| `REV-A03-08` | Kandidat prioritas produksi belum final | Seluruh 201 INV direkonsiliasi ulang dengan 7 kelas P0 (Bab 20) dan 8 kelas target rilis (Bab 21) berstatus kandidat sampai disahkan pengelola. |
| `REV-A03-09` | Severity campuran pada `GAP-V2-016` | Dipisahkan resmi lewat sub-disposisi: `GAP-V2-016A` (Analitik Pareto) = `Medium`, `GAP-V2-016B` (Multi-Outlet) = `Low`. |

### 18.3 Disposisi Revisi A-04 (`REV-A04-01`..`REV-A04-08`)

| Revision ID | Temuan Review Koordinator pada v0.1.0 | Perbaikan & Rekonsiliasi pada v0.1.1 |
| --- | --- | --- |
| `REV-A04-01` | Verifikasi metadata `PRD.md` (`v0.2.0` vs `v0.4.0`) | Diverifikasi langsung pada `docs/product/PRD.md` SHA `09d990f5...`: Document Control aktual berversi `0.4.0` (2026-12-03, baseline `v0.3.1`); diperbarui pada Bab 3 dan dicatat sebagai `DISC-08` terhadap kutipan historis `v0.2.0` di `AGENTS.md`/`DECISIONS.md`. |
| `REV-A04-02` | Tabel Markdown memiliki pipe `\|` tidak ter-escape di dalam sel | Seluruh sel tabel pada Bab 9 (`BIZ-01..25`) dan tabel lainnya dibersihkan dengan `md_esc` & pemisah ` / `; diverifikasi 0 baris tabel bermasalah. |
| `REV-A04-03` | Inkonsistensi Support Bundle pada Bab 11, 16, dan 21 | Diselaraskan: diagnostik minimal / Support Bundle dasar teredaksi diposisikan sebagai kandidat `PRODUCTION CONDITIONAL`, sedangkan Support Bundle komprehensif untuk `COMMERCIAL`; status tetap kandidat hingga disetujui. |
| `REV-A04-04` | Referensi close guard pada `DR-V2-002` menyebut `DR-V2-019` | Dikoreksi menjadi `DR-V2-006`; seluruh referensi silang `DR-V2-001..030` diaudit konsistensinya. |
| `REV-A04-05` | Fixed-point skala 100 tidak boleh dianggap keputusan final | Diubah menjadi **kandidat** pada `DR-V2-010`, `BIZ-04`, & Bab 14, wajib dievaluasi terhadap presisi pecahan, HPP, konversi kemasan, pembulatan `U-06`, serta batas *safe integer* JS/SQLite di Batch B. |
| `REV-A04-06` | Pemisahan blokir `BIZ` Hari-1 vs blokir aktivasi fitur | Ditambahkan kolom `Tingkat Blokir Persetujuan` pada Bab 9 (`BLOKIR PRODUKSI HARI-1` vs `BLOKIR AKTIVASI FITUR TERKAIT`) tanpa menghapus `BIZ` atau menunda fitur sepihak. |
| `REV-A04-07` | Matriks dampak 13 paket Batch B (`B-01..B-13`) belum lengkap | Bab 25 diperluas mencakup tepat 13 paket `B-01..B-13` ditambah sub-bab `25.2 Ripple Impact Dokumen Pendukung`. |
| `REV-A04-08` | Hilangkan klaim bebas risiko / jaminan tanpa bukti | Klaim "bebas risiko" & "menjamin" dihapus dari `DR-V2-004`, `010`, `018`, `BIZ-09`, `BIZ-19`; mitigasi `GAP-V2-001` ditegaskan wajib dibuktikan via *regression test*. |

## 19. Open Question Register

### 19.1 Register Keputusan Utama (`DR-V2-001`..`DR-V2-030`)

| Decision ID | Judul | Source | Context | Alternatives | Recommendation | Rationale | Consequence | Decision Owner | Status | Blocking | Release Impact | Validation | Affected Documents |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DR-V2-001 | Pertahankan backend node:http vs migrasi Express | DEC-010, C-A02-23, REV-A03-07 | Backend aktual di app.ts berjalan stabil menggunakan node:http native (lulus 218 tes), sedangkan DEC-010 mengusulkan Express. | A: Pertahankan node:http existing; B: Migrasi ke Express. | Pilih Opsi A — pertahankan node:http. | Tidak ada hambatan teknis pada node:http; migrasi ke Express menambah risiko regresi dan dependensi tanpa nilai tambah bagi target Rp0. | Penghapusan beban migrasi framework tidak perlu; waktu tim difokuskan ke integritas fitur. | David & Rahmat | RECOMMENDED | Batch B ARCHITECTURE.md | None (mengamankan jadwal) | Konfirmasi review arsitektur Batch A-04. | ARCHITECTURE.md, DECISIONS.md |
| DR-V2-002 | Arsitektur Electron, Preload & Loopback HTTP 127.0.0.1 | DEC-003, DEC-005, DEC-011 | main.cjs menjalankan child process backend di 127.0.0.1 dengan contextIsolation=true, sandbox=true, nodeIntegration=false. | A: Pertahankan arsitektur loopback + Electron sandboxed; B: Pindah ke IPC langsung tanpa HTTP. | Pilih Opsi A — pertahankan arsitektur loopback + sandbox. | Pemisahan proses HTTP memudahkan pengujian terisolasi (218 tes HTTP) dan menjaga keamanan renderer. | Tetap wajib menambah CSP ketat dan close guard pada main.cjs. | David & Rahmat | HISTORICAL ACCEPTED | DR-V2-006 (close guard) | DEMO & PRODUCTION | Uji packaged Electron E2E pada Windows target. | ARCHITECTURE.md, SANDBOX.md |
| DR-V2-003 | SQLite WAL, Synchronous FULL, FK & Atomicity | DEC-004, DEC-007, INV-DOM16-003..005 | db.ts menegakkan WAL, FULL, foreign_keys=ON, busy_timeout=5000ms, dan BEGIN IMMEDIATE pada seluruh mutasi. | A: Pertahankan SQLite lokal tunggal WAL+FULL; B: Ubah ke client-server DB (PostgreSQL/LAN). | Pilih Opsi A untuk fase single-station UMRI. | Mendukung 100% offline-first, nol biaya lisensi, dan integritas atomik tanpa admin server DB. | Multi-PC/LAN tetap ditolak sampai ada arsitektur sinkronisasi sah (DEC-002). | David & Rahmat | HISTORICAL ACCEPTED | Semua modul transaksi V2 | DEMO & PRODUCTION | Uji soak, power-off fisik, dan benchmark 50k/100k SKU. | DATABASE.md, ARCHITECTURE.md |
| DR-V2-004 | Mitigasi Konflik Promo/Diskon/Poin Frontend vs Backend (GAP-V2-001) | GAP-V2-001, INV-DOM03-005, 03-007, 08-005, 08-006, 10-008 | CashierPage menyediakan promo DEMO (BUY_2_GET_1, TEBUS_MURAH), diskon baris cart.ts, dan input poin localStorage yang diabaikan backend. | A (Demo): Sembunyikan/nonaktifkan kontrol promo & poin DEMO; B (Prod): Bangun pricing engine & member backend; C: Biarkan seperti sekarang (DITOLAK). | Opsi A segera sebelum Demo 14 Des 2026; Opsi B setelah BIZ-07/12 disahkan untuk Produksi. | Menghilangkan selisih estimasi kasir vs mutasi SQLite serta membuang penyimpanan poin lokal yang tidak diaudit. | Mengurangi risiko selisih tampilan harga vs tagihan pada demo (wajib dibuktikan melalui regression test); produksi memiliki satu sumber kebenaran harga. | David (Koordinator), Syafroni, Rahmat, Pengelola (BIZ-07) | BLOCKED | Demo Gate 14 Des & Produksi Jan 2027 | CRITICAL BLOCKER | Regression test wajib membuktikan total UI == total backend prepare/commit == payment. | PRD.md, API_CONTRACT.md, CashierPage |
| DR-V2-005 | Penghapusan Asumsi Single-Payment LIMIT 1 / MIN(id) (GAP-V2-003) | GAP-V2-003, INV-DOM08-013, 11-006, 13-002 | DDL payments sudah 1:N ke sales, namun service checkout, print, dan reports membaca LIMIT 1 / MIN(id). | A: Refaktor penuh query ke agregasi 1:N sebelum tambah metode nontunai/split; B: Tunda refaktor (risiko bug). | Pilih Opsi A — wajib direfaktor sebelum aktivasi split payment atau metode nontunai ganda. | Mencegah pembayaran kedua hilang dari struk dan laporan harian. | Mengamankan rekonsiliasi Tunai + QRIS/EDC/Kredit. | Rahmat & David | RECOMMENDED | V2-WP-027, V2-WP-037, V2-WP-040 | PRODUCTION | Financial reconciliation test multi-tender selisih Rp0. | DATABASE.md, API_CONTRACT.md |
| DR-V2-006 | Pengamanan Penutupan Aplikasi / Close Guard (GAP-V2-004 / V2-WP-053) | GAP-V2-004, V2-WP-053, INV-DOM20-012 | desktop/main.cjs before-quit langsung memanggil backend.kill() tanpa cek checkout/receiving/shift/sync aktif. | A: Implementasikan IPC close guard + graceful backend shutdown + persistensi draft; B: Biarkan kill langsung (DITOLAK). | Pilih Opsi A dan masukkan V2-WP-053 ke prioritas Production Day-One. | Mencegah transaksi menggantung atau file Excel/outbox terpotong saat kasir tidak sengaja menutup jendela. | Menutup salah satu dari 3 masalah kritis A-03. | David, Syafroni, Rahmat | COORDINATOR APPROVED FOR PLANNING | V2-WP-053 (Batch C) | PRODUCTION | Uji tutup jendela saat PREPARED, receiving PENDING, dan flush sync. | ARCHITECTURE.md, DEPLOYMENT.md |
| DR-V2-007 | Penyelesaian Race Condition Export Excel (GAP-083) | GAP-083, INV-DOM17-003, C-A02-25 | excelSync.ts memeriksa ownsWorkbook() lalu memanggil renameSync secara terpisah (TOCTOU race). | A: Perbaiki penguncian/tulis atomik aman + tangani file terkunci Excel; B: Nonaktifkan overwrite otomatis ke file eksisting. | Pilih Opsi A (atau Opsi B fallback jika file sedang dibuka Microsoft Excel). | Mencegah file spreadsheet lain tertimpa secara tidak sengaja. | Mengamankan alur ekspor Excel lokal. | Rahmat & Naazmi | RECOMMENDED | V2-WP-006 | DEMO & PRODUCTION | Uji tulis saat target dibuka Excel & uji race condition. | LOCAL_EXCEL_SYNC.md |
| DR-V2-008 | Optimasi Skalabilitas Katalog & Laporan 50.000 SKU (GAP-V2-002) | GAP-V2-002, INV-DOM19-001..004, ADD-006 | ProductsPage loop while(true) full catalog, LIKE '%q%', N+1 getDailyReport (LIMIT 101), sinkron reconcileAll getStockReport. | A: Server-side filter/FTS5/saldo terindeks + paginasi penuh >100 transaksi + benchmark 100k SKU; B: Biarkan limit 100 (DITOLAK untuk prod). | Pilih Opsi A sebelum migrasi data RitelTeam. | Katalog 50k SKU dan >100 transaksi/hari akan memicu hang UI dan pemotongan ringkasan shift jika tidak dioptimasi. | Memenuhi target <100ms barcode, <300ms nama, <500ms halaman. | Rahmat, Syafroni, Naazmi | RECOMMENDED | V2-WP-008, V2-WP-040 | PRODUCTION | Benchmark dataset sintetis 100k SKU / 200k barcode / 5M baris PASS. | PERFORMANCE.md, API_CONTRACT.md |
| DR-V2-009 | Konversi Satuan & Barcode Per Kemasan (BIZ-01, BIZ-02) | BIZ-01, BIZ-02, INV-DOM02-003, 02-004, GAP-011, 012 | Skema saat ini hanya mendukung 1 satuan dasar per produk tanpa konversi PCS/DUS/pak. | A: Model unit dasar integer terkecil (PCS) + tabel rasio kemasan + barcode per unit; B: Produk terpisah per kemasan (manual). | Rekomendasikan Opsi A jika minimarket menjual eceran & dus/pak dengan stok menyatu. | Mencegah selisih stok saat pembelian dalam DUS dan penjualan dalam PCS (contoh: Produk A 1 DUS = 24 PCS). | Blocker langsung untuk migrasi RitelTeam (VAL-03). | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-011, V2-WP-017, V2-WP-046 | PRODUCTION DAY-ONE | Konfirmasi aturan pembulatan & daftar satuan toko pada BIZ-01/02. | DATABASE.md, PRD.md |
| DR-V2-010 | Metode HPP, Markup/Margin & Harga Satuan Pecahan (BIZ-04, BIZ-05, U-06) | BIZ-04, BIZ-05, U-06, C-A02-06/07/19, INV-DOM03-001, 03-009, 03-010 | receipt_items belum punya unit_cost_rp; sale_items tidak punya cost_snapshot_rp; belum ada aturan pembulatan. | A: Weighted Average Cost dengan kandidat fixed-point skala 100 (atau integer skala lain); B: FIFO/Last Cost; C: Tanpa HPP (hanya catat harga beli). | Kandidat Opsi A (Weighted Average + evaluasi representasi fixed-point skala 100 di Batch B) setelah konfirmasi BIZ-04/05. | Mendukung konsistensi laporan laba kotor, valuasi persediaan, dan markup vs margin tanpa floating-point. | Menentukan desain modul pembelian dan laporan laba; representasi final menunggu evaluasi presisi pecahan, konversi unit, pembulatan U-06, & batas safe integer. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-011, V2-WP-019, V2-WP-023 | PRODUCTION CONDITIONAL | Persetujuan tertulis BIZ-04/05, U-06, & evaluasi safe integer/skala Batch B. | DATABASE.md, PRD.md, REQUIREMENTS.md |
| DR-V2-011 | Status Perpajakan / PPN & Aturan Pembulatan (BIZ-06, U-06, U-07) | BIZ-06, U-06, U-07, C-A02-06, INV-DOM03-004, 05-004 | ReceiptPanel memiliki teks 'Faktur Pajak (Simulasi DEMO)' 11% Math.round; backend tidak menyimpan pajak. | A: Konfigurasi pajak per produk (inclusive/exclusive/bebas pajak) sesuai status PKP; B: Nonaktifkan pajak jika toko Non-PKP. | Hapus simulasi DEMO di UI; implementasikan Opsi A/B sesuai bukti pajak toko. | Menghindari kesalahan hukum/akuntansi dari tarif pajak yang dikarang. | Menentukan perhitungan faktur pembelian & struk. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-019, V2-WP-023 | PRODUCTION CONDITIONAL | Konfirmasi tertulis status PKP & aturan pembulatan BIZ-06. | PRD.md, REQUIREMENTS.md |
| DR-V2-012 | Varian, Bundle, Master Diskon, Open Price & Kebijakan Harga Bawah HPP | BIZ-03, BIZ-07, U-08, INV-DOM02-005..008, 03-002, 03-008, 03-013, 03-014 | Fitur varian, paket/bundle, grosir bertingkat, open price, dan peringatan jual rugi belum ada di kode. | A: Aktifkan bertahap sesuai kebutuhan hari pertama UMRI; B: Tunda varian/bundle/open price ke post-launch. | Utamakan diskon terotorisasi (BIZ-07) & harga grosir jika dipakai harian; tunda open price kecuali wajib. | Mencegah pembengkakan kompleksitas pricing priority sebelum inti kasir stabil. | Menjaga jadwal go-live Jan 2027 tetap realistis. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-017..020 | PRODUCTION CONDITIONAL | Konfirmasi BIZ-03, BIZ-07, U-08 dan prioritas aturan harga. | PRD.md, FEATURES.md |
| DR-V2-013 | Kebijakan Stok Negatif & Stock Opname Terstruktur (BIZ-11, DEC-018) | BIZ-11, U-10, C-A02-04, INV-DOM06-005, 06-007..009 | Checkout memblokir stok negatif secara atomik; koreksi stok per item ada; sesi opname per rak/pembekuan belum ada. | A: Pertahankan blokir stok negatif (izin khusus admin/koreksi cepat); B: Izinkan stok negatif sementara; tambah modul opname per rak. | Rekomendasikan Opsi A (blokir stok negatif) + bangun modul opname bertahap (V2-WP-025/026). | Blokir stok negatif menjaga integritas ledger; reset stok tidak boleh menghapus histori ledger. | Menghindari saldo stok negatif diam-diam akibat kelalaian input receiving. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-025, V2-WP-026 | PRODUCTION CONDITIONAL | Validasi SOP opname BIZ-11 & keputusan DEC-018. | PRD.md, DATABASE.md |
| DR-V2-014 | Pembelian Tempo, Utang Supplier & Konsinyasi (V2-WP-054, V2-WP-055, BIZ-08..10) | V2-WP-054, V2-WP-055, BIZ-08..10, U-09, GAP-V2-009 | goods_receipts belum punya supplier_id FK, harga beli, jatuh tempo, utang supplier, maupun konsinyasi. | A: Wajibkan supplier_id + unit_cost_rp + faktur pada receiving Day-One; evaluasi tempo & konsinyasi berdasarkan kebutuhan nyata UMRI; B: Tunda tempo/konsinyasi ke post-launch. | Tetapkan input supplier & biaya beli Day-One; tahan coding V2-WP-054/055 hingga BIZ/U-09 disahkan. | Mencegah utang/konsinyasi dibangun dengan formula komisi yang salah. | Menentukan cakupan DOM-05 dan DOM-11 pada rilis Januari 2027. | Pengelola SAM Mart UMRI & David | PENDING BUSINESS APPROVAL | V2-WP-023, V2-WP-054, V2-WP-055 | PRODUCTION CONDITIONAL | Konfirmasi tertulis cara kerja tempo & konsinyasi toko (U-09). | PRD.md, DATABASE.md, TASKS.md |
| DR-V2-015 | Retur Penjualan/Pembelian, Refund & Void (DEC-017, DOM-09) | DEC-017, C-A02-03, U-15, VAL-02, INV-DOM09-001..005 | Void draft pra-commit sudah ada; retur pasca-commit & retur supplier belum dibangun. | A: Bangun retur terreferensi struk/faktur asli dengan approval (jika wajib hari-1 VAL-02); B: Pertahankan deferred ke V2-WP-050 pasca-rilis. | Evaluasi wajib lewat VAL-02; jika masuk Day-One, wajib memakai reversal ledger berapproval. | Menghindari penumpukan selisih kas/stok apabila retur terjadi di minggu pertama toko. | Mengunci scope V2-WP-050 vs Day-One. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | VAL-02, V2-WP-050 | PRODUCTION CONDITIONAL | Konfirmasi VAL-02 & BR-19 (batas hari, kondisi barang rusak vs layak). | PRD.md, DECISIONS.md, DATABASE.md |
| DR-V2-016 | Membership, Kredit Piutang, Alokasi Bulanan & Loyalty Point (BIZ-12..16) | BIZ-12..16, C-A02-13, VAL-02, INV-DOM10-001..008 | Belum ada di DB/backend; hanya ada input poin localStorage bermasalah di CashierPage (GAP-V2-001). | A: Bangun modul master member + pisahkan ledger kredit piutang vs alokasi bulanan (jika wajib VAL-02); B: Tunda loyalty point opsional & nonaktifkan UI poin lokal. | Pisahkan tegas kredit vs alokasi bulanan (BIZ-16); tunda loyalty point sampai SOP sah. | Kredit & alokasi berdampak finansial langsung ke dosen/karyawan/perusahaan; poin lokal rawan manipulasi. | Memblokir V2-WP-030..034 sampai BIZ-12..16 jelas. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-030..034 | PRODUCTION CONDITIONAL | Konfirmasi limit kredit, carry-over alokasi (BIZ-14), & potongan gaji (BIZ-15). | PRD.md, DATABASE.md, AUTHORIZATION.md |
| DR-V2-017 | Metode Pembayaran Nontunai (QRIS, EDC, Transfer), Split Payment & Split Bill | DEC-016, DEC-023, BIZ-25, C-A02-08, C-A02-14, VAL-01 | Hanya CASH & QRIS_MANUAL didukung; Transfer, EDC, Kredit, dan Split Payment ditolak; Split Bill di luar backlog. | A: Perluas metode (EDC/Transfer) + Split Payment Tunai+Nontunai (pasca refaktor GAP-V2-003); simpan Split Bill sebagai kandidat terpisah post-launch. | Pertahankan QRIS manual (DEC-016); siapkan EDC/Transfer/Split Payment sesuai BIZ-25; pisahkan Split Bill ke kandidat pasca-rilis. | QRIS otomatis ditunda (DEC-023); integrasi API bank real-time berisiko tinggi dan mahal. | Kasir dapat menangani kombinasi pembayaran tanpa kendala saat go-live. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | VAL-01, BIZ-25, V2-WP-027/028 | PRODUCTION CONDITIONAL | Validasi bukti merchant QRIS (VAL-01) & SOP EDC/Transfer (BIZ-25). | PRD.md, DECISIONS.md, API_CONTRACT.md |
| DR-V2-018 | Kas Operasional, Setoran Shift & Approval Selisih (BIZ-09, BIZ-17, DEC-012) | DEC-012, BIZ-09, BIZ-17, VAL-05, INV-DOM11-001/002, 12-002..004 | Tutup shift menghitung opening + cash dan varianceNote wajib; belum ada kas keluar, supplier payout, cetak setoran, atau approval selisih. | A: Tambah cetak struk setoran + histori shift + formula setoran lengkap (kas masuk/keluar/piutang/retur); B: Pertahankan formula sederhana bila kas keluar dilarang di laci kasir. | Rekomendasikan Opsi A dengan kejelasan aturan BIZ-09/17 apakah laci kasir boleh bayar supplier. | Membantu menjaga agar contoh setoran (tunai penjualan + piutang tunai = total kas disetor) dapat direkonsiliasi. | Menutup gap cetak setoran & histori shift untuk audit harian. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | VAL-05, V2-WP-035..038 | PRODUCTION DAY-ONE | Konfirmasi format struk setoran & aturan modal/kas keluar (BIZ-17, BIZ-09). | PRD.md, AUTHORIZATION.md |
| DR-V2-019 | Empat Role Desktop (SYSTEM_ADMIN, ADMIN, CASHIER, STOCK_CREW) & Granular RBAC | BIZ-21, BIZ-24, C-A02-02, C-A02-15, INV-DOM01-005, 01-010 | Kode hanya mengizinkan ADMIN & CASHIER (CHECK constraint); STOCK_CREW, SYSTEM_ADMIN, PERM-001..092 belum aktif; ADMIN bisa baca attempt kasir lain (CF-05). | A: Migrasi skema mendukung 4 role desktop + RBAC granular backend deny-by-default; B: Pertahankan 2 role untuk demo saja. | Opsi A wajib untuk Produksi; pastikan SYSTEM_ADMIN dibatasi ke pemeliharaan teknis saja (tanpa ubah uang/stok). | Memisahkan tugas gudang/stok (STOCK_CREW) dan pemeliharaan teknis (SYSTEM_ADMIN) tanpa membobol kontrol bisnis. | Menuntut migrasi aman agar akun ADMIN & CASHIER existing tidak rusak. | Pengelola (BIZ-21/24), David, Rahmat | PENDING BUSINESS APPROVAL | V2-WP-013, V2-WP-015, V2-WP-016 | PRODUCTION DAY-ONE | Review permission matrix AUTHORIZATION.md & konfirmasi BIZ-21/24. | AUTHORIZATION.md, DATABASE.md |
| DR-V2-020 | Kontrol Keamanan SYSTEM_ADMIN & Emergency Account Recovery | ADD-017, ADD-022, ADD-026, GAP-V2-005, INV-DOM01-003, 01-010 | Tidak ada recovery akun darurat bila semua ADMIN terkunci (bootstrap hanya saat user=0); tidak ada System Control Center / Support Bundle. | A: Control Center lokal + Support Bundle teredaksi + recovery admin darurat berotorisasi (berbasis kunci/persetujuan pemilik lokal, tanpa backdoor/password universal); B: Manual SQL oleh dev (DITOLAK). | Pilih Opsi A — wajib ada mekanisme recovery & Support Bundle dasar sebelum produksi. | Menghilangkan ketergantungan pada satu pengembang (RSK-24) tanpa mengorbankan keamanan akses. | Mengakui keterbatasan akses admin OS lokal dengan mitigasi NTFS ACL. | David, Rahmat, Naazmi | PENDING TECHNICAL REVIEW | Batch B AUTHORIZATION/DEPLOYMENT, GAP-V2-005 | PRODUCTION & COMMERCIAL | Uji simulasi seluruh admin terkunci & audit redaction Support Bundle. | AUTHORIZATION.md, BACKUP_RECOVERY.md |
| DR-V2-021 | Akses Monitoring Online (Manajer/Owner) & Penahanan V2-WP-056 | CT-04, BIZ-22, C-A02-22, V2-WP-056, INV-DOM01-011, 17-004, 17-012 | Hanya ada tab Penjualan Apps Script demo; Looker Studio/Telegram belum ada di repo; V2-WP-056 mengevaluasi akses tulis Manajer. | A: Pertahankan Manajer/Owner read-only mutlak (CT-04), pisahkan dataset Manajer (detail) vs Owner (agregat); B: Buka akses tulis jarak jauh (DITOLAK). | Pilih Opsi A — tahan V2-WP-056 dan wajibkan read-only online. | Akses tulis jarak jauh membuka celah otorisasi, sinkronisasi konflik, dan ketergantungan internet. | Menjaga integritas SQLite lokal sebagai sumber kebenaran tunggal. | Pengelola SAM Mart UMRI & David | PENDING BUSINESS APPROVAL | V2-WP-014, V2-WP-043, V2-WP-056 | PRODUCTION CONDITIONAL | Konfirmasi BIZ-22 & pemisahan hak akses Looker Studio. | AUTHORIZATION.md, GOOGLE_SHEETS_DEMO.md |
| DR-V2-022 | Developer Control Center Rp0, Telemetri Minimal & Remote Support | ADD-023, C-A02-16, C-A02-17, GAP-V2-006, INV-DOM20-005..007, 20-009 | Belum ada registrasi instalasi, heartbeat, tenant isolation, portal pengembang, atau kajian ToS gratis Rp0. | A: Bangun DCC asinkron terpisah (Apps Script/Sheets/Telegram/GitHub + Quick Assist opt-in) setelah verifikasi ToS/kuota; B: Tunda ke gerbang COMMERCIAL. | Pilih Opsi B — bangun pondasi lokal (Health Dashboard + Support Bundle) untuk Produksi UMRI, jadwalkan portal multi-tenant ke Commercial. | Menghindari penundaan go-live UMRI oleh fitur portal komersial sekaligus menjaga target Rp0 tetap realistis. | Payload telemetri dilarang membawa DB/password/PII/transaksi. | David, Rahmat, Naazmi | PENDING TECHNICAL REVIEW | Commercial Ready Gate | COMMERCIAL | Verifikasi batas kuota & ToS komersial Google/GitHub + uji consent/revoke. | ARCHITECTURE.md, DEPLOYMENT.md |
| DR-V2-023 | Pipeline Update, Code Signing, Rollback & Kompatibilitas Migrasi | ADD-008, ADD-016, C-A02-18, GAP-V2-007, INV-DOM16-011, 20-008 | desktop/package.json memakai signExecutable: false & --publish never; rollback versi/skema masih manual. | A: Pertahankan NSIS per-user + backup pra-update otomatis + guard shift terbuka + uji rollback VM (Produksi), tambah auto-updater & evaluasi biaya code signing (Komersial). | Terapkan guard shift + snapshot otomatis + uji rollback manual untuk Produksi; evaluasi signing & updater untuk Komersial. | Rollback biner tidak aman jika skema DB berubah tanpa snapshot pra-migrasi. | Menekan risiko korup/gagal operasional saat pembaruan aplikasi. | David, Rahmat, Naazmi | PENDING TECHNICAL REVIEW | V2-WP-045, V2-WP-047, GAP-V2-007 | PRODUCTION & COMMERCIAL | Uji update gagal & rollback v1<-v2 di VM Windows bersih. | DEPLOYMENT.md |
| DR-V2-024 | Backup Otomatis, Media Eksternal, Restore Operasional & BCP/DRP | DEC-015, VAL-06, ADD-024, ADD-025, ADD-030, GAP-V2-012 | VACUUM INTO + verifyBackup + restore test copy lulus, namun belum ada jadwal otomatis, media eksternal terenkripsi, restore operasional UI, BCP/DRP/RPO/RTO, atau teknisi cadangan. | A: Jadwal backup otomatis (mis. tutup shift) + salinan eksternal + restore operasional berizin + dokumen BCP/DRP/RPO/RTO + latih teknisi cadangan; B: Manual saja (DITOLAK). | Pilih Opsi A — wajib tuntas sebelum Production Ready. | Satu PC kasir tanpa backup eksternal dan BCP/DRP berisiko kehilangan data operasional Rp900jt/periode saat disk rusak. | Menutup salah satu dari 3 masalah kritis A-03. | Pengelola, Rahmat, Naazmi, David | BLOCKED | VAL-06, V2-WP-005, V2-WP-047, V2-WP-051 | PRODUCTION CRITICAL BLOCKER | Drill restore operasional + simulasi BCP & tanda tangan teknisi cadangan. | BACKUP_RECOVERY.md, DEPLOYMENT.md |
| DR-V2-025 | AutoSave Draft Pra-Prepare & Persistensi Attempt Penerimaan | ADD-001, C-A02-05, GAP-V2-014, INV-DOM05-008, 08-017, 16-001..003 | Attempt checkout pasca-prepare dipersistenkan, namun keranjang kasir pra-prepare (App.tsx) & receiving attempt (recoveredReceiptRef) hanya di memori React. | A: Persistensikan draft keranjang per user/shift & kunci receivingAttempt ke SQLite/localStorage terikat user; B: Biarkan memori React (DITOLAK). | Pilih Opsi A sebelum Produksi. | Melindungi kasir dan admin dari kehilangan pekerjaan saat crash/reload sebelum commit. | Wajib memastikan draft yang dipulihkan tidak otomatis memicu pembayaran eksternal ganda. | Syafroni & Rahmat | RECOMMENDED | V2-WP-024, V2-WP-028 | PRODUCTION | Uji reload/kill proses sebelum commit mengembalikan draft dengan aman. | PRD.md, API_CONTRACT.md |
| DR-V2-026 | Integrasi Hardware Fisik, Identitas Toko Struk & Shortcut Operator | BIZ-20, VAL-04, ADD-011..014, U-18, U-27, INV-DOM15-001..007 | Baru ada VirtualPrinterAdapter, hardcoded DEMO receipt.ts/priceTags.ts, dan 4 shortcut kasir; belum ada driver ESC/POS atau uji perangkat nyata. | A: Inventarisasi model perangkat toko (VAL-04/BIZ-20), bangun adapter printer struk ESC/POS + pengaturan identitas/template struk + lengkapi shortcut kasir. | Wajib dilaksanakan begitu model scanner/printer/cash drawer/PC toko dikonfirmasi pengelola. | Kompatibilitas hardware tidak pernah boleh diklaim tanpa uji perangkat fisik. | Memblokir Production Ready sampai checklist perangkat lulus. | Naazmi, Syafroni, Rahmat, Pengelola | BLOCKED | VAL-04, V2-WP-029, V2-WP-045 | PRODUCTION DAY-ONE | Berita acara uji fisik scanner, thermal printer 58/80mm, & cash drawer. | DEPLOYMENT.md, PRD.md |
| DR-V2-027 | Analitik Pareto, Last Pareto & Rekomendasi Replenishment | F42, F43, U-16, C-A02-29, GAP-V2-016A, INV-DOM14-001..005 | Belum dibangun di kode; formula Pareto RitelTeam dan definisi klasifikasi belum dikonfirmasi (U-16). | A: Sediakan laporan Pareto dasar + Last Pareto di Produksi/Post-Launch setelah HPP & historis stabil (jika disahkan pengelola); tunda ROP/Draft PO otomatis ke Post-Launch. | Konfirmasi formula Pareto (U-16) di A-04; jalankan uji performa <3 detik pada dataset besar bila diaktifkan. | Menghindari penetapan rumus RitelTeam dari tebakan observasi. | GAP-V2-016 dipecah disposisinya secara bersih (Analitik vs Multi-Outlet). | Pengelola SAM Mart UMRI & David | PENDING BUSINESS APPROVAL | V2-WP-040/041 atau WP baru pasca-rilis | PRODUCTION CONDITIONAL / POST-LAUNCH | Konfirmasi definisi metrik Pareto & batas waktu eksekusi <3s. | PRD.md, REQUIREMENTS.md, PERFORMANCE.md |
| DR-V2-028 | Modul Multi-Outlet & Topologi Single-PC vs Multi-Role | DEC-002, BIZ-24, C-A02-01, C-A02-27, GAP-V2-016B, INV-DOM07-001..006 | Skema tidak punya outlet_id dan tetap satu stasiun SQLite lokal; BIZ-24 menanyakan apakah Admin & Kru Stok memakai PC yang sama atau bergantian. | A: Pertahankan 1 DB/1 stasiun PC untuk go-live UMRI (multi-outlet tetap FUTURE); B: Bangun sinkronisasi multi-outlet/LAN sekarang (DITOLAK). | Pilih Opsi A; konfirmasi pola akses fisik Admin & Kru Stok pada BIZ-24 tanpa membuka LAN/distributed DB. | Menjaga stabilitas integritas lokal serta mencegah pembengkakan arsitektur. | Multi-outlet tetap tercatat di roadmap fase FUTURE/COMMERCIAL. | Pengelola & David | HISTORICAL ACCEPTED | BIZ-24 | FUTURE (Multi-Outlet) / PRODUCTION (BIZ-24) | Konfirmasi penggunaan PC oleh Admin/Kru Stok di toko. | ARCHITECTURE.md, DECISIONS.md |
| DR-V2-029 | Migrasi Data RitelTeam, Cutover, Departemen & Saldo Awal | DEC-021, BIZ-18, BIZ-19, VAL-03, VAL-07, VAL-08, OBS2-015, GAP-V2-008 | Belum ada importer batch, mapping departemen/satuan/barcode/supplier/saldo awal, atau rehearsal migrasi; format ekspor RitelTeam belum diperoleh. | A: Dapatkan ekspor resmi RitelTeam (VAL-03), bangun importer dry-run + deduplikasi + rekonsiliasi jumlah/nilai + migration rehearsal + rollback sebelum cutover. | Wajibkan VAL-03 & VAL-08 (tanggal habis langganan RitelTeam) sebagai prioritas utama. | Cutover tanpa dry-run & rekonsiliasi 100% berisiko tinggi menimbulkan kekacauan stok dan keuangan hari pertama. | Menentukan kelayakan tanggal go-live Januari 2027. | Pengelola, David, Rahmat, Naazmi | BLOCKED | VAL-03, VAL-07, VAL-08, V2-WP-046, V2-WP-047 | PRODUCTION CRITICAL BLOCKER | Berita acara migration rehearsal & kecocokan 100% saldo stok/piutang/utang. | DEPLOYMENT.md, DATABASE.md |
| DR-V2-030 | Penyelarasan Laporan Pembelian, Audit Viewer & Stabilisasi Outbox Sheets | OBS1-012..014, OBS2-010, REV-A02-03, GAP-V2-009, GAP-V2-010, GAP-V2-011 | Belum ada laporan/ekspor Excel pembelian, viewer audit_log, paginasi >100 sale; sheetsSync drainQueue bisa tersumbat error permanen & tanpa rotasi log. | A: Tambah laporan pembelian & ekspor Excel, viewer audit_log, paginasi penuh laporan, serta dead-letter queue + rotasi log/ack. | Pilih Opsi A; masukkan stabilisasi outbox/rotasi & paginasi ke paket Produksi. | Menutup seluruh 6 OBS yang belum terpetakan di A-02 sekaligus menghilangkan risiko hang/sumbatan antrean. | Laporan manajerial lengkap dan bebas pemotongan data pada >100 transaksi/hari. | Rahmat & Syafroni | RECOMMENDED | V2-WP-007, V2-WP-040, V2-WP-041, V2-WP-042 | PRODUCTION | Uji >500 transaksi/hari & simulasi dead-letter error permanen pada Sheets sync. | API_CONTRACT.md, GOOGLE_SHEETS_DEMO.md |

### 19.2 Keterlacakan 30 Konflik & Keputusan Terbuka A-02 (`C-A02-01..30` / `OD-A02-01..30`)

| Konflik & OD A-02 | Topik | Inventory Terkait | Disposisi `DR-V2-*` pada A-04 |
| --- | --- | --- | --- |
| `C-A02-01` / `OD-A02-01` | Offline-first vs multi-outlet | INV-DOM07-002, INV-DOM07-006 | DR-V2-028 |
| `C-A02-02` / `OD-A02-02` | RBAC vs permission individual | INV-DOM01-005, INV-DOM01-006 | DR-V2-019 |
| `C-A02-03` / `OD-A02-03` | Retur historis deferred vs observasi | INV-DOM09-001, INV-DOM09-003, INV-DOM09-004 | DR-V2-015 |
| `C-A02-04` / `OD-A02-04` | Reset stok vs integritas histori | INV-DOM06-008, INV-DOM06-009 | DR-V2-013 |
| `C-A02-05` / `OD-A02-05` | AutoSave vs atomisitas | INV-DOM08-015, INV-DOM16-001, INV-DOM16-002 | DR-V2-025 |
| `C-A02-06` / `OD-A02-06` | PPN dan HPP | INV-DOM03-004, INV-DOM03-010, INV-DOM05-004 | DR-V2-010, DR-V2-011 |
| `C-A02-07` / `OD-A02-07` | Markup vs margin | INV-DOM03-009, INV-DOM03-011 | DR-V2-010 |
| `C-A02-08` / `OD-A02-08` | Pembayaran eksternal ambigu | INV-DOM08-013, INV-DOM08-014, INV-DOM11-006 | DR-V2-017 |
| `C-A02-09` / `OD-A02-09` | Read-only laporan vs koreksi | INV-DOM11-009, INV-DOM13-014 | DR-V2-030 |
| `C-A02-10` / `OD-A02-10` | Scope produk vs scope rilis | INV-DOM19-009, INV-DOM20-013 | Bab 21 |
| `C-A02-11` / `OD-A02-11` | Kapasitas Google Sheets | INV-DOM17-002, INV-DOM17-009 | DR-V2-022, DR-V2-030 |
| `C-A02-12` / `OD-A02-12` | Konsinyasi: kepemilikan dan penyelesaian | INV-DOM05-007, INV-DOM11-008 | DR-V2-014 |
| `C-A02-13` / `OD-A02-13` | Kredit vs alokasi bulanan | INV-DOM10-004, INV-DOM10-005, INV-DOM10-007 | DR-V2-016 |
| `C-A02-14` / `OD-A02-14` | Split payment vs split bill | INV-DOM08-013 | DR-V2-017 |
| `C-A02-15` / `OD-A02-15` | SYSTEM_ADMIN vs Admin bisnis | INV-DOM01-005, INV-DOM01-010, INV-DOM20-001 | DR-V2-019, DR-V2-020 |
| `C-A02-16` / `OD-A02-16` | Remote support vs privasi | INV-DOM01-012, INV-DOM20-003, INV-DOM20-009 | DR-V2-022 |
| `C-A02-17` / `OD-A02-17` | Rp0 vs keberlangsungan layanan | INV-DOM17-009, INV-DOM20-011 | DR-V2-022 |
| `C-A02-18` / `OD-A02-18` | Update vs kompatibilitas SQLite | INV-DOM16-011, INV-DOM20-008 | DR-V2-023 |
| `C-A02-19` / `OD-A02-19` | Harga satuan pecahan vs integer uang | INV-DOM03-001, INV-DOM05-004 | DR-V2-010 |
| `C-A02-20` / `OD-A02-20` | Kapasitas tim vs cakupan hari pertama | INV-DOM19-009, INV-DOM20-013 | Bab 20 & 21 |
| `C-A02-21` / `OD-A02-21` | 52 paket repo vs 56 tracker | INV-DOM05-007, INV-DOM11-003, INV-DOM17-012, INV-DOM20-012 | Bab 22 |
| `C-A02-22` / `OD-A02-22` | Read-only Manajer vs kandidat akses tulis | INV-DOM17-006, INV-DOM17-012 | DR-V2-021 |
| `C-A02-23` / `OD-A02-23` | Express usulan vs HTTP existing | INV-DOM16-005 | DR-V2-001 |
| `C-A02-24` / `OD-A02-24` | Snapshot bukti implementasi vs HEAD | INV-DOM18-008, INV-DOM19-003 | Bab 3 & 5 |
| `C-A02-25` / `OD-A02-25` | Export Excel overwrite race | INV-DOM17-003 | DR-V2-007 |
| `C-A02-26` / `OD-A02-26` | Observasi ringkasan vs bukti asli | INV-DOM19-009 | Bab 18 (`REV-A02-03`) |
| `C-A02-27` / `OD-A02-27` | Topologi vs empat role | INV-DOM01-010, INV-DOM07-006, INV-DOM19-005 | DR-V2-028 |
| `C-A02-28` / `OD-A02-28` | Faktur dan kode ambigu | INV-DOM05-003, INV-DOM07-001 | DR-V2-014, DR-V2-028 |
| `C-A02-29` / `OD-A02-29` | Pareto dan NaN | INV-DOM13-005, INV-DOM14-001, INV-DOM14-002 | DR-V2-027 |
| `C-A02-30` / `OD-A02-30` | Omzet dilaporkan dan kapasitas | INV-DOM19-001, INV-DOM19-004 | DR-V2-008, Bab 28 |

### 19.3 Keterlacakan 27 Ketidakpastian Lapangan A-01 (`U-01..U-27`)

| U ID | Topik | Ringkasan Ketidakpastian | Status & Pemetaan Keputusan |
| --- | --- | --- | --- |
| U-01 | Asli bukti dan crosswalk | Seluruh foto dan pasangan F–OBS belum diverifikasi. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-02 | Duplikasi | Tiga pasangan/grup serupa; hash dan jumlah unik belum diketahui. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-03 | Jenis bukti tahap kedua | 99 foto dilaporkan, OBS2-063 referensi eksternal; konfirmasi jenis berkas. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-04 | Faktur | NOT-001 dan NOT-039 makna jumlah/edisi faktur belum jelas. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-05 | Kode | NOT-017/030 pembentukan kode outlet/klien belum jelas. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-06 | Harga | HPP, markup, margin, presisi dan pembulatan belum final. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-07 | Pajak | Status perpajakan, tarif, faktur dan dasar pajak belum disahkan. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-08 | Diskon | Kewenangan, kombinasi promo, grosir, harga kelompok dan open price. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-09 | Konsinyasi dan tempo | Pengakuan kewajiban, jatuh tempo, retur dan kompensasi. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-10 | Opname | Reset, pembatasan transaksi, cutoff, petugas dan persetujuan. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-11 | Mutasi | Multi-outlet direncanakan tetapi belum aktif; jangan mengasumsikan jaringan. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-12 | Card | Kategori transfer, QRIS, EDC dan bukti eksternal/rekonsiliasi. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-13 | Member | Limit kredit, alokasi, carry-over, pelunasan, potongan gaji dan privasi. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-14 | Setoran | Formula, arus negatif, poin yang belum digunakan dan kas keluar. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-15 | Retur | Batas dan otorisasi retur/refund/void, referensi transaksi asli. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-16 | Pareto | Formula dan algoritme rekomendasi tidak diketahui. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-17 | NaN | Penyebab teknis tidak diketahui. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-18 | Hardware | Identitas perangkat bukan jumlah PC; model/driver dan kompatibilitas belum diuji. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-19 | Recovery | AutoSave tidak membuktikan durabilitas seluruh state. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-20 | Akses teknis | Empat role target vs tiga role baseline; remote support belum diizinkan. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-21 | Integrasi | Kuota, biaya, privasi, last sync dan akses online belum diverifikasi. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-22 | Migrasi | Format ekspor lengkap, saldo awal, masa langganan dan izin data belum diketahui. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-23 | Scope dan jadwal | Demo 14 Desember dan go-live Januari bersyarat; aktivasi bertahap belum ditetapkan. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-24 | Benchmark | Target kapasitas belum diuji. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-25 | Snapshot | SHA baru dilaporkan berbeda dari baseline dokumen 3 Desember; HEAD tidak diperiksa. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-26 | Izin dan metode lapangan | Durasi, narasumber, izin screenshot dan prosedur aktual belum tercatat. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |
| U-27 | Shortcut/struk | Daftar shortcut, informasi wajib struk, printer dan template perlu persetujuan. | PENDING VALIDATION -> terikat pada register `DR-V2-*` & validasi `VAL-*`/`BIZ-*` |

## 20. Priority Reconciliation — 201 INV

Rekonsiliasi seluruh **201 `INV`** membedakan secara tegas kategori `P0` berdasarkan kesiapan kode & ketergantungan aturan bisnis (§15):

| Kategori Prioritas A-04 | Jumlah INV | Makna Teknis |
| --- | ---: | --- |
| `P0-PRESERVE (Tersedia & Teruji)` | 19 | — |
| `P0-EXTEND (Perluasan Baseline)` | 46 | — |
| `P0-NEW (Kebutuhan Baru Wajib)` | 14 | — |
| `P0-FIX (Konflik / Defect Aktif)` | 4 | — |
| `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | 28 | — |
| `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | 7 | — |
| `SUPPORTING-DEFER (P1/P2/P3)` | 83 | — |
| **Total** | **201** | **Seluruh 201 INV terklasifikasi** |

| Inventory ID | Kemampuan | Prioritas Kandidat | Klasifikasi A-04 | Status Kode A-03 |
| --- | --- | --- | --- | --- |
| INV-DOM01-001 | Login, setup awal dan sesi lokal | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM01-002 | Ganti dan reset password | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM01-003 | Pemulihan akun darurat | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM01-004 | Siklus hidup akun | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM01-005 | RBAC dan izin granular role bisnis desktop | `P0` | `P0-FIX (Konflik / Defect Aktif)` | `CONFLICT` |
| INV-DOM01-006 | Ownership resource | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM01-007 | Approval workflow | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM01-008 | Audit akun dan aksi sensitif | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM01-009 | Pembatasan percobaan login | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM01-010 | SYSTEM_ADMIN dan pemisahan akun teknis | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM01-011 | Profil bisnis online read-only | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM01-012 | Autentikasi Developer Portal independen | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-001 | Master produk dan identitas stabil | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM02-002 | Kategori dan departemen | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM02-003 | Identitas barcode per produk dan satuan | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM02-004 | Multi-satuan dan konversi kemasan | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-005 | Varian produk | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-006 | Bundle dan komposisi paket | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-007 | Jasa atau produk nonstok | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-008 | Master diskon | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-009 | Lokasi rak | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM02-010 | Pencarian dan filter katalog | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM02-011 | Histori siklus produk | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM02-012 | Label harga dan barcode stiker | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM03-001 | Harga beli, jual, satuan dan paket | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM03-002 | Harga grosir bertingkat | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-003 | Harga khusus kelompok member | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-004 | Pajak dan harga inclusive/exclusive | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM03-005 | Diskon item dan transaksi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `CONFLICT` |
| INV-DOM03-006 | Diskon supplier dan faktur | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-007 | Promo berkode, periode dan histori | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `CONFLICT` |
| INV-DOM03-008 | Open price | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-009 | Markup dan margin | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-010 | HPP dan snapshot biaya | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-011 | Rekomendasi harga jual | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-012 | Konfirmasi, notifikasi dan audit perubahan harga | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM03-013 | Kebijakan harga di bawah HPP | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM03-014 | Prioritas aturan harga | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM04-001 | Master supplier dan principal | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM04-002 | Relasi multi-supplier produk | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM04-003 | Histori harga dan supplier terakhir | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM04-004 | Histori transaksi supplier | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM05-001 | Purchase order dan approval | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM05-002 | Penerimaan barang dan referensi PO | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM05-003 | Metadata faktur dan faktur pajak | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM05-004 | Perhitungan faktur pembelian eksak | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM05-005 | Pratinjau dan cetak faktur | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM05-006 | Pembelian tunai dan tempo | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM05-007 | Konsinyasi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM05-008 | Draft dan recovery penerimaan | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM05-009 | Histori pembelian | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM06-001 | Saldo dasar dan inventory ledger | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM06-002 | Kartu stok dan histori mutasi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM06-003 | Koreksi stok dan audit | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM06-004 | Ambang stok minimum dan notifikasi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM06-005 | Kebijakan stok kosong dan negatif | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM06-006 | Batch, kedaluwarsa dan peringatan | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM06-007 | Sesi stock opname per rak | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM06-008 | Pembatasan transaksi saat opname | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM06-009 | Resume, approval dan koreksi opname | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM06-010 | Valuasi persediaan dan histori nilai | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM06-011 | Recovery produk atau departemen | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM07-001 | Master outlet dan namespace identitas | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM07-002 | Pengiriman, penerimaan dan barang dalam perjalanan | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM07-003 | Pembatalan mutasi | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM07-004 | Laporan mutasi antar-outlet | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM07-005 | Copy dan impor master outlet | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM07-006 | Isolasi dan desain konsistensi multi-outlet | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-001 | Workspace kasir dan identitas shift | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-002 | Lookup scan/nama dan fokus kasir | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-003 | Pemilihan satuan saat checkout | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-004 | Keranjang dan perubahan item | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-005 | Pemilihan member pada kasir | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `CONFLICT` |
| INV-DOM08-006 | Kalkulasi dan validasi checkout | `P0` | `P0-FIX (Konflik / Defect Aktif)` | `CONFLICT` |
| INV-DOM08-007 | Pembayaran tunai dan kembalian | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-008 | QRIS manual | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-009 | Transfer bank manual | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-010 | Debit EDC | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-011 | Checkout kredit dan alokasi member | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-012 | Master metode pembayaran nonkas | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-013 | Split payment | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM08-014 | Konfirmasi pembayaran eksternal ambigu | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM08-015 | Nomor transaksi, commit atomik dan idempotensi | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-016 | Recovery checkout committed | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM08-017 | AutoSave dan pemulihan draft keranjang | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM08-018 | Struk transaksi, cetak ulang dan histori | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM09-001 | Retur penjualan berbasis transaksi asli | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM09-002 | Dampak retur penjualan pada pembayaran, piutang dan stok | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM09-003 | Retur pembelian dan kompensasi supplier | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM09-004 | Approval dan rekonsiliasi retur | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM09-005 | Void draft dan reversal committed | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM10-001 | Master, registrasi dan lookup member | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-002 | Kelompok member | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-003 | Kelayakan kredit, batas dan persetujuan | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-004 | Ledger piutang dan saldo member | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-005 | Pelunasan penuh/sebagian dan histori | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-006 | Histori dan laporan member | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-007 | Alokasi bulanan, sisa dan penambahan | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM10-008 | Loyalty point opsional | `P3` | `SUPPORTING-DEFER (P1/P2/P3)` | `CONFLICT` |
| INV-DOM11-001 | Kas masuk dan keluar operasional | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-002 | Pembayaran supplier | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-003 | Utang supplier, pelunasan dan aging | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-004 | Aging piutang dan pengingat jatuh tempo | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-005 | Referensi pembayaran dan laporan penyelesaian | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-006 | Rekonsiliasi pembayaran per metode | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM11-007 | Rekonsiliasi pajak | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-008 | Penyelesaian konsinyasi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM11-009 | Koreksi keuangan berjejak | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM12-001 | Pembukaan shift, modal dan kepemilikan | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM12-002 | Ringkasan metode, kas fisik, setoran dan selisih | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM12-003 | Penutupan shift dan approval selisih | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM12-004 | Cetak setoran dan histori shift | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM12-005 | Recovery shift | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM12-006 | Sinkronisasi saat pergantian shift | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-001 | Dashboard Admin dan indikator ringkas | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM13-002 | Laporan penjualan menurut periode, metode, kasir dan perangkat | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM13-003 | Laporan barang terjual dan produk terlaris | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-004 | Laporan pembelian dan barang dibeli | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM13-005 | Laporan tempo, utang dan konsinyasi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-006 | Laporan retur penjualan dan pembelian | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-007 | Laporan piutang dan pelunasan | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-008 | Laporan setoran kasir | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM13-009 | Laporan aktivitas, harga dan siklus produk | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-010 | Laporan valuasi dan opname | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-011 | Laporan mutasi lokal | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM13-012 | Drill-down ke transaksi sumber | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM13-013 | Ekspor dan cetak laporan read-only | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM13-014 | Rekonsiliasi lintas laporan | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM13-015 | Laporan laba kotor dan margin aktual | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-016 | Laporan keuangan operasional | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM13-017 | Laporan penggunaan dan sisa alokasi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM14-001 | Pareto multi-metrik | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM14-002 | Last Pareto dan histori analisis | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM14-003 | ABC, pergerakan stok dan aging | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM14-004 | Rekomendasi replenishment | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM14-005 | Draft PO dari rekomendasi | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM15-001 | Scanner USB HID dan input manual lintas modul | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM15-002 | Konfigurasi printer, preview dan test print | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM15-003 | Cetak otomatis dan ulang setelah commit | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM15-004 | Dukungan printer label | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM15-005 | Cash drawer | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM15-006 | Identitas toko dan versi template struk | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM15-007 | Shortcut dan navigasi keyboard | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM15-008 | Progress dan state antarmuka | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM15-009 | Pencegahan input ganda | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM15-010 | Aksesibilitas dan preferensi operator | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM16-001 | AutoSave draft lintas modul | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-002 | Crash recovery dan gangguan daya | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-003 | Recovery draft penerimaan, PO, opname, retur dan mutasi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-004 | Database integrity dan foreign-key check | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM16-005 | Atomicity SQLite dan operasi lokal offline | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM16-006 | Disk penuh dan kegagalan tulis | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-007 | Backup lokal, jadwal dan retensi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-008 | Backup eksternal terenkripsi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM16-009 | Verifikasi backup dan restore test | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM16-010 | Restore operasional terotorisasi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-011 | Recovery update dan rollback versi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM16-012 | BCP, DRP, RPO dan RTO | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM17-001 | Durable outbox, retry dan deduplikasi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM17-002 | Google Sheets dataset bisnis | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM17-003 | Excel lokal dan publikasi aman | `P0` | `P0-FIX (Konflik / Defect Aktif)` | `CONFLICT` |
| INV-DOM17-004 | Looker Studio dan dashboard Manajer/Owner | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM17-005 | Kesegaran data dan last successful sync | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM17-006 | Isolasi akses monitoring online | `P0` | `P0-AWAITING-BIZ (Menunggu Aturan Bisnis)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM17-007 | Rekonsiliasi lokal dan hasil sinkronisasi | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM17-008 | Telegram dan notifikasi operasional | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM17-009 | Kuota, biaya dan retensi online | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `UNKNOWN` |
| INV-DOM17-010 | Pemisahan monitoring bisnis dan teknis | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM17-011 | Evaluasi dashboard Apps Script bisnis custom | `P3` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM17-012 | Evaluasi akses tulis Manajer | `P2` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT APPLICABLE` |
| INV-DOM18-001 | Ekspor resmi dan arsip RitelTeam | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM18-002 | Mapping master produk, barcode, unit, supplier, member dan harga | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM18-003 | Mapping persediaan, utang, piutang, saldo dan histori | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM18-004 | Validasi, deduplikasi, preview dan dry run impor | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM18-005 | Impor massal batch | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM18-006 | Rekonsiliasi dan rehearsal migrasi | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM18-007 | Cutover dan rollback migrasi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM18-008 | Isolasi sandbox dan produksi | `P0` | `P0-PRESERVE (Tersedia & Teruji)` | `IMPLEMENTED VERIFIED` |
| INV-DOM19-001 | Kapasitas, lookup, pagination dan optimasi query | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM19-002 | Pekerjaan berat tanpa memblokir UI | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM19-003 | Suite automated, unit, integration, E2E dan regression | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM19-004 | Performance, stress, soak dan endurance testing | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM19-005 | Pengujian fault dan perangkat | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `PLANNED` |
| INV-DOM19-006 | Security regression | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM19-007 | Financial reconciliation testing | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM19-008 | Uji migrasi, backup invalid, update dan rollback | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM19-009 | UAT dan pilot operasional | `P0` | `P0-NEW (Kebutuhan Baru Wajib)` | `PLANNED` |
| INV-DOM20-001 | System Control Center dan health lokal | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `PARTIAL` |
| INV-DOM20-002 | Log teknis, audit dan rotasi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM20-003 | Support bundle dan redaction | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM20-004 | Feature flags dan konfigurasi teknis | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM20-005 | Registrasi instalasi dan isolasi pelanggan | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM20-006 | Heartbeat, last seen dan stale | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM20-007 | Developer Control Center dan notifikasi teknis | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM20-008 | Distribusi, verifikasi update dan migrasi versi | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM20-009 | Remote support atas persetujuan dan audit | `P0` | `P0-CONDITIONAL-FEATURE (Aktif Jika Fitur/Fase Diaktifkan)` | `NOT IMPLEMENTED CONFIRMED` |
| INV-DOM20-010 | Troubleshooting, pemeliharaan, dukungan dan serah terima | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM20-011 | Evaluasi biaya, kuota dan penggunaan komersial | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `UNKNOWN` |
| INV-DOM20-012 | Pengamanan penutupan aplikasi | `P0` | `P0-FIX (Konflik / Defect Aktif)` | `CONFLICT` |
| INV-DOM20-013 | Gate rilis dan konfigurasi installer | `P0` | `P0-EXTEND (Perluasan Baseline)` | `PARTIAL` |
| INV-DOM20-014 | Pusat notifikasi operasional lokal | `P1` | `SUPPORTING-DEFER (P1/P2/P3)` | `NOT IMPLEMENTED CONFIRMED` |

## 21. Release Scope Reconciliation — 201 INV

Pemisahan target rilis kandidat (§16) tanpa penghapusan scope diam-diam:

| Disposisi Target Rilis | Jumlah INV |
| --- | ---: |
| `DEMO REQUIRED` | 12 |
| `DEMO OPTIONAL` | 6 |
| `PRODUCTION DAY-ONE REQUIRED` | 81 |
| `PRODUCTION CONDITIONAL` | 66 |
| `POST-LAUNCH` | 3 |
| `COMMERCIAL` | 10 |
| `FUTURE` | 18 |
| `PENDING DECISION` | 5 |
| **Total** | **201** |

| Inventory ID | Kemampuan | Target A-02 | Disposisi Target Rilis A-04 | Gap / Prasyarat Utama |
| --- | --- | --- | --- | --- |
| INV-DOM01-001 | Login, setup awal dan sesi lokal | `DEMO` | `DEMO REQUIRED` | GAP-094 |
| INV-DOM01-002 | Ganti dan reset password | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-094 |
| INV-DOM01-003 | Pemulihan akun darurat | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-005 |
| INV-DOM01-004 | Siklus hidup akun | `DEMO` | `DEMO REQUIRED` | GAP-085 |
| INV-DOM01-005 | RBAC dan izin granular role bisnis desktop | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-085 |
| INV-DOM01-006 | Ownership resource | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-085 |
| INV-DOM01-007 | Approval workflow | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-031, GAP-067 |
| INV-DOM01-008 | Audit akun dan aksi sensitif | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-090, GAP-V2-010 |
| INV-DOM01-009 | Pembatasan percobaan login | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-094, GAP-V2-015 |
| INV-DOM01-010 | SYSTEM_ADMIN dan pemisahan akun teknis | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-V2-005 |
| INV-DOM01-011 | Profil bisnis online read-only | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-095, GAP-096 |
| INV-DOM01-012 | Autentikasi Developer Portal independen | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-006 |
| INV-DOM02-001 | Master produk dan identitas stabil | `DEMO` | `DEMO REQUIRED` | GAP-008 |
| INV-DOM02-002 | Kategori dan departemen | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-010, GAP-V2-008 |
| INV-DOM02-003 | Identitas barcode per produk dan satuan | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-009, GAP-012 |
| INV-DOM02-004 | Multi-satuan dan konversi kemasan | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-011, GAP-012, GAP-033 |
| INV-DOM02-005 | Varian produk | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-014 |
| INV-DOM02-006 | Bundle dan komposisi paket | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-013 |
| INV-DOM02-007 | Jasa atau produk nonstok | `FUTURE` | `FUTURE` | GAP-008 |
| INV-DOM02-008 | Master diskon | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-019, GAP-V2-001 |
| INV-DOM02-009 | Lokasi rak | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-034 |
| INV-DOM02-010 | Pencarian dan filter katalog | `DEMO` | `DEMO OPTIONAL` | GAP-009, GAP-V2-002 |
| INV-DOM02-011 | Histori siklus produk | `PRODUCTION` | `POST-LAUNCH` | GAP-008, GAP-V2-010 |
| INV-DOM02-012 | Label harga dan barcode stiker | `FUTURE` | `FUTURE` | GAP-V2-002, GAP-V2-013 |
| INV-DOM03-001 | Harga beli, jual, satuan dan paket | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-012, GAP-015, GAP-025 |
| INV-DOM03-002 | Harga grosir bertingkat | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-012 |
| INV-DOM03-003 | Harga khusus kelompok member | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-055 |
| INV-DOM03-004 | Pajak dan harga inclusive/exclusive | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-016 |
| INV-DOM03-005 | Diskon item dan transaksi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-019, GAP-042, GAP-V2-001 |
| INV-DOM03-006 | Diskon supplier dan faktur | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-025, GAP-V2-009 |
| INV-DOM03-007 | Promo berkode, periode dan histori | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-019, GAP-V2-001 |
| INV-DOM03-008 | Open price | `FUTURE` | `FUTURE` | GAP-008 |
| INV-DOM03-009 | Markup dan margin | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-015 |
| INV-DOM03-010 | HPP dan snapshot biaya | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-015, GAP-022 |
| INV-DOM03-011 | Rekomendasi harga jual | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-017 |
| INV-DOM03-012 | Konfirmasi, notifikasi dan audit perubahan harga | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-004, GAP-018 |
| INV-DOM03-013 | Kebijakan harga di bawah HPP | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-015 |
| INV-DOM03-014 | Prioritas aturan harga | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-019 |
| INV-DOM04-001 | Master supplier dan principal | `DEMO` | `DEMO OPTIONAL` | GAP-020, GAP-V2-008 |
| INV-DOM04-002 | Relasi multi-supplier produk | `DEMO` | `DEMO OPTIONAL` | GAP-021 |
| INV-DOM04-003 | Histori harga dan supplier terakhir | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-022, GAP-023 |
| INV-DOM04-004 | Histori transaksi supplier | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-020, GAP-076 |
| INV-DOM05-001 | Purchase order dan approval | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-024 |
| INV-DOM05-002 | Penerimaan barang dan referensi PO | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-024, GAP-025, GAP-031 |
| INV-DOM05-003 | Metadata faktur dan faktur pajak | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-027, GAP-028, GAP-029 |
| INV-DOM05-004 | Perhitungan faktur pembelian eksak | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-022, GAP-025, GAP-V2-009 |
| INV-DOM05-005 | Pratinjau dan cetak faktur | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-030, GAP-V2-009 |
| INV-DOM05-006 | Pembelian tunai dan tempo | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-027, GAP-066 |
| INV-DOM05-007 | Konsinyasi | `FUTURE` | `FUTURE` | GAP-V2-009 |
| INV-DOM05-008 | Draft dan recovery penerimaan | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-030, GAP-031, GAP-V2-009 |
| INV-DOM05-009 | Histori pembelian | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-030, GAP-076, GAP-V2-009 |
| INV-DOM06-001 | Saldo dasar dan inventory ledger | `DEMO` | `DEMO REQUIRED` | GAP-032 |
| INV-DOM06-002 | Kartu stok dan histori mutasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-032, GAP-036 |
| INV-DOM06-003 | Koreksi stok dan audit | `DEMO` | `DEMO OPTIONAL` | GAP-035, GAP-037, GAP-038 |
| INV-DOM06-004 | Ambang stok minimum dan notifikasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-005 |
| INV-DOM06-005 | Kebijakan stok kosong dan negatif | `PRODUCTION` | `PENDING DECISION` | GAP-032 |
| INV-DOM06-006 | Batch, kedaluwarsa dan peringatan | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-006, GAP-026, GAP-039 |
| INV-DOM06-007 | Sesi stock opname per rak | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-034 |
| INV-DOM06-008 | Pembatasan transaksi saat opname | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-034 |
| INV-DOM06-009 | Resume, approval dan koreksi opname | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-034 |
| INV-DOM06-010 | Valuasi persediaan dan histori nilai | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-032, GAP-075 |
| INV-DOM06-011 | Recovery produk atau departemen | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-034, GAP-035 |
| INV-DOM07-001 | Master outlet dan namespace identitas | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM07-002 | Pengiriman, penerimaan dan barang dalam perjalanan | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM07-003 | Pembatalan mutasi | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM07-004 | Laporan mutasi antar-outlet | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM07-005 | Copy dan impor master outlet | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM07-006 | Isolasi dan desain konsistensi multi-outlet | `FUTURE` | `FUTURE` | GAP-105, GAP-V2-016 |
| INV-DOM08-001 | Workspace kasir dan identitas shift | `DEMO` | `DEMO REQUIRED` | GAP-040, GAP-069 |
| INV-DOM08-002 | Lookup scan/nama dan fokus kasir | `DEMO` | `DEMO REQUIRED` | GAP-009, GAP-040, GAP-105 |
| INV-DOM08-003 | Pemilihan satuan saat checkout | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-041 |
| INV-DOM08-004 | Keranjang dan perubahan item | `DEMO` | `DEMO REQUIRED` | GAP-040 |
| INV-DOM08-005 | Pemilihan member pada kasir | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-047, GAP-048, GAP-V2-001 |
| INV-DOM08-006 | Kalkulasi dan validasi checkout | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-042, GAP-V2-001 |
| INV-DOM08-007 | Pembayaran tunai dan kembalian | `DEMO` | `DEMO REQUIRED` | GAP-043 |
| INV-DOM08-008 | QRIS manual | `DEMO` | `DEMO REQUIRED` | GAP-044 |
| INV-DOM08-009 | Transfer bank manual | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-045 |
| INV-DOM08-010 | Debit EDC | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-045 |
| INV-DOM08-011 | Checkout kredit dan alokasi member | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-047, GAP-048 |
| INV-DOM08-012 | Master metode pembayaran nonkas | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-045 |
| INV-DOM08-013 | Split payment | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-046, GAP-V2-003 |
| INV-DOM08-014 | Konfirmasi pembayaran eksternal ambigu | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-044, GAP-045 |
| INV-DOM08-015 | Nomor transaksi, commit atomik dan idempotensi | `DEMO` | `DEMO REQUIRED` | GAP-040, GAP-051 |
| INV-DOM08-016 | Recovery checkout committed | `DEMO` | `DEMO OPTIONAL` | GAP-051 |
| INV-DOM08-017 | AutoSave dan pemulihan draft keranjang | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-051, GAP-V2-014 |
| INV-DOM08-018 | Struk transaksi, cetak ulang dan histori | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-049, GAP-050, GAP-V2-003 |
| INV-DOM09-001 | Retur penjualan berbasis transaksi asli | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-052 |
| INV-DOM09-002 | Dampak retur penjualan pada pembayaran, piutang dan stok | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-052 |
| INV-DOM09-003 | Retur pembelian dan kompensasi supplier | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-052 |
| INV-DOM09-004 | Approval dan rekonsiliasi retur | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-052 |
| INV-DOM09-005 | Void draft dan reversal committed | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-052 |
| INV-DOM10-001 | Master, registrasi dan lookup member | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-053, GAP-054 |
| INV-DOM10-002 | Kelompok member | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-055 |
| INV-DOM10-003 | Kelayakan kredit, batas dan persetujuan | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-062 |
| INV-DOM10-004 | Ledger piutang dan saldo member | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-047, GAP-059 |
| INV-DOM10-005 | Pelunasan penuh/sebagian dan histori | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-060, GAP-064 |
| INV-DOM10-006 | Histori dan laporan member | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-061, GAP-063, GAP-079 |
| INV-DOM10-007 | Alokasi bulanan, sisa dan penambahan | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-048, GAP-056, GAP-057, GAP-058 |
| INV-DOM10-008 | Loyalty point opsional | `FUTURE` | `FUTURE` | GAP-V2-001 |
| INV-DOM11-001 | Kas masuk dan keluar operasional | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-065 |
| INV-DOM11-002 | Pembayaran supplier | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-066, GAP-068 |
| INV-DOM11-003 | Utang supplier, pelunasan dan aging | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-066, GAP-068 |
| INV-DOM11-004 | Aging piutang dan pengingat jatuh tempo | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-059, GAP-080 |
| INV-DOM11-005 | Referensi pembayaran dan laporan penyelesaian | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-067, GAP-068 |
| INV-DOM11-006 | Rekonsiliasi pembayaran per metode | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-070, GAP-V2-003 |
| INV-DOM11-007 | Rekonsiliasi pajak | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-016 |
| INV-DOM11-008 | Penyelesaian konsinyasi | `FUTURE` | `FUTURE` | GAP-V2-009 |
| INV-DOM11-009 | Koreksi keuangan berjejak | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-065 |
| INV-DOM12-001 | Pembukaan shift, modal dan kepemilikan | `PRODUCTION` | `PENDING DECISION` | GAP-069 |
| INV-DOM12-002 | Ringkasan metode, kas fisik, setoran dan selisih | `PRODUCTION` | `PENDING DECISION` | GAP-070, GAP-071, GAP-072 |
| INV-DOM12-003 | Penutupan shift dan approval selisih | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-071, GAP-072 |
| INV-DOM12-004 | Cetak setoran dan histori shift | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-073, GAP-082 |
| INV-DOM12-005 | Recovery shift | `DEMO` | `DEMO OPTIONAL` | GAP-069, GAP-072 |
| INV-DOM12-006 | Sinkronisasi saat pergantian shift | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-084 |
| INV-DOM13-001 | Dashboard Admin dan indikator ringkas | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-001, GAP-002, GAP-003, GAP-004, GAP-005, GAP-006 |
| INV-DOM13-002 | Laporan penjualan menurut periode, metode, kasir dan perangkat | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-070, GAP-074, GAP-V2-003, GAP-V2-010 |
| INV-DOM13-003 | Laporan barang terjual dan produk terlaris | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-078 |
| INV-DOM13-004 | Laporan pembelian dan barang dibeli | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-076, GAP-V2-009 |
| INV-DOM13-005 | Laporan tempo, utang dan konsinyasi | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-066, GAP-V2-009 |
| INV-DOM13-006 | Laporan retur penjualan dan pembelian | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-052 |
| INV-DOM13-007 | Laporan piutang dan pelunasan | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-063, GAP-080 |
| INV-DOM13-008 | Laporan setoran kasir | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-082 |
| INV-DOM13-009 | Laporan aktivitas, harga dan siklus produk | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-018, GAP-077, GAP-V2-010 |
| INV-DOM13-010 | Laporan valuasi dan opname | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-034, GAP-075 |
| INV-DOM13-011 | Laporan mutasi lokal | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-077, GAP-V2-002 |
| INV-DOM13-012 | Drill-down ke transaksi sumber | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-007 |
| INV-DOM13-013 | Ekspor dan cetak laporan read-only | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-083, GAP-V2-013 |
| INV-DOM13-014 | Rekonsiliasi lintas laporan | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-074, GAP-V2-003 |
| INV-DOM13-015 | Laporan laba kotor dan margin aktual | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-003, GAP-075 |
| INV-DOM13-016 | Laporan keuangan operasional | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-081 |
| INV-DOM13-017 | Laporan penggunaan dan sisa alokasi | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-079 |
| INV-DOM14-001 | Pareto multi-metrik | `FUTURE` | `PENDING DECISION` | GAP-078, GAP-V2-016 |
| INV-DOM14-002 | Last Pareto dan histori analisis | `FUTURE` | `PENDING DECISION` | GAP-V2-016 |
| INV-DOM14-003 | ABC, pergerakan stok dan aging | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM14-004 | Rekomendasi replenishment | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM14-005 | Draft PO dari rekomendasi | `FUTURE` | `FUTURE` | GAP-V2-016 |
| INV-DOM15-001 | Scanner USB HID dan input manual lintas modul | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-040, GAP-105 |
| INV-DOM15-002 | Konfigurasi printer, preview dan test print | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-049, GAP-088, GAP-105 |
| INV-DOM15-003 | Cetak otomatis dan ulang setelah commit | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-050 |
| INV-DOM15-004 | Dukungan printer label | `FUTURE` | `FUTURE` | GAP-105, GAP-V2-013 |
| INV-DOM15-005 | Cash drawer | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-105 |
| INV-DOM15-006 | Identitas toko dan versi template struk | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-049, GAP-086, GAP-087 |
| INV-DOM15-007 | Shortcut dan navigasi keyboard | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-014 |
| INV-DOM15-008 | Progress dan state antarmuka | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-002 |
| INV-DOM15-009 | Pencegahan input ganda | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-051 |
| INV-DOM15-010 | Aksesibilitas dan preferensi operator | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-014 |
| INV-DOM16-001 | AutoSave draft lintas modul | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-051, GAP-V2-014 |
| INV-DOM16-002 | Crash recovery dan gangguan daya | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-051, GAP-106, GAP-V2-004 |
| INV-DOM16-003 | Recovery draft penerimaan, PO, opname, retur dan mutasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-030, GAP-034, GAP-V2-009 |
| INV-DOM16-004 | Database integrity dan foreign-key check | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-091, GAP-106 |
| INV-DOM16-005 | Atomicity SQLite dan operasi lokal offline | `DEMO` | `DEMO REQUIRED` | GAP-032, GAP-040, GAP-105 |
| INV-DOM16-006 | Disk penuh dan kegagalan tulis | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-091, GAP-106 |
| INV-DOM16-007 | Backup lokal, jadwal dan retensi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-091, GAP-106 |
| INV-DOM16-008 | Backup eksternal terenkripsi | `COMMERCIAL` | `COMMERCIAL` | GAP-091, GAP-102 |
| INV-DOM16-009 | Verifikasi backup dan restore test | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-091, GAP-092 |
| INV-DOM16-010 | Restore operasional terotorisasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-092, GAP-106, GAP-V2-005 |
| INV-DOM16-011 | Recovery update dan rollback versi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-106, GAP-V2-007 |
| INV-DOM16-012 | BCP, DRP, RPO dan RTO | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-106, GAP-V2-012 |
| INV-DOM17-001 | Durable outbox, retry dan deduplikasi | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-084, GAP-V2-011 |
| INV-DOM17-002 | Google Sheets dataset bisnis | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-084, GAP-089, GAP-V2-011 |
| INV-DOM17-003 | Excel lokal dan publikasi aman | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-083 |
| INV-DOM17-004 | Looker Studio dan dashboard Manajer/Owner | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-095, GAP-096, GAP-097, GAP-098, GAP-099 |
| INV-DOM17-005 | Kesegaran data dan last successful sync | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-100 |
| INV-DOM17-006 | Isolasi akses monitoring online | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-089, GAP-095, GAP-096 |
| INV-DOM17-007 | Rekonsiliasi lokal dan hasil sinkronisasi | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-084, GAP-V2-011 |
| INV-DOM17-008 | Telegram dan notifikasi operasional | `COMMERCIAL` | `COMMERCIAL` | GAP-101 |
| INV-DOM17-009 | Kuota, biaya dan retensi online | `PRODUCTION` | `PRODUCTION CONDITIONAL` | GAP-084, GAP-100, GAP-V2-006 |
| INV-DOM17-010 | Pemisahan monitoring bisnis dan teknis | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-006 |
| INV-DOM17-011 | Evaluasi dashboard Apps Script bisnis custom | `FUTURE` | `FUTURE` | GAP-103 |
| INV-DOM17-012 | Evaluasi akses tulis Manajer | `FUTURE` | `FUTURE` | GAP-095, GAP-V2-012 |
| INV-DOM18-001 | Ekspor resmi dan arsip RitelTeam | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104 |
| INV-DOM18-002 | Mapping master produk, barcode, unit, supplier, member dan harga | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104 |
| INV-DOM18-003 | Mapping persediaan, utang, piutang, saldo dan histori | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104 |
| INV-DOM18-004 | Validasi, deduplikasi, preview dan dry run impor | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104 |
| INV-DOM18-005 | Impor massal batch | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104 |
| INV-DOM18-006 | Rekonsiliasi dan rehearsal migrasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104 |
| INV-DOM18-007 | Cutover dan rollback migrasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104, GAP-106 |
| INV-DOM18-008 | Isolasi sandbox dan produksi | `DEMO` | `DEMO REQUIRED` | GAP-093 |
| INV-DOM19-001 | Kapasitas, lookup, pagination dan optimasi query | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-008, GAP-009, GAP-V2-002 |
| INV-DOM19-002 | Pekerjaan berat tanpa memblokir UI | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-002 |
| INV-DOM19-003 | Suite automated, unit, integration, E2E dan regression | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-107 |
| INV-DOM19-004 | Performance, stress, soak dan endurance testing | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-107, GAP-V2-002, GAP-V2-012 |
| INV-DOM19-005 | Pengujian fault dan perangkat | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-105, GAP-106, GAP-107 |
| INV-DOM19-006 | Security regression | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-085, GAP-V2-015 |
| INV-DOM19-007 | Financial reconciliation testing | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-107, GAP-V2-001, GAP-V2-003 |
| INV-DOM19-008 | Uji migrasi, backup invalid, update dan rollback | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-104, GAP-106, GAP-V2-007 |
| INV-DOM19-009 | UAT dan pilot operasional | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-107 |
| INV-DOM20-001 | System Control Center dan health lokal | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-005 |
| INV-DOM20-002 | Log teknis, audit dan rotasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-090, GAP-V2-010, GAP-V2-011 |
| INV-DOM20-003 | Support bundle dan redaction | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-005 |
| INV-DOM20-004 | Feature flags dan konfigurasi teknis | `PRODUCTION` | `POST-LAUNCH` | GAP-V2-005 |
| INV-DOM20-005 | Registrasi instalasi dan isolasi pelanggan | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-006 |
| INV-DOM20-006 | Heartbeat, last seen dan stale | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-006 |
| INV-DOM20-007 | Developer Control Center dan notifikasi teknis | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-006 |
| INV-DOM20-008 | Distribusi, verifikasi update dan migrasi versi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-007 |
| INV-DOM20-009 | Remote support atas persetujuan dan audit | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-005, GAP-V2-006 |
| INV-DOM20-010 | Troubleshooting, pemeliharaan, dukungan dan serah terima | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-106, GAP-V2-012 |
| INV-DOM20-011 | Evaluasi biaya, kuota dan penggunaan komersial | `COMMERCIAL` | `COMMERCIAL` | GAP-V2-006, GAP-V2-012 |
| INV-DOM20-012 | Pengamanan penutupan aplikasi | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-V2-004 |
| INV-DOM20-013 | Gate rilis dan konfigurasi installer | `PRODUCTION` | `PRODUCTION DAY-ONE REQUIRED` | GAP-107, GAP-V2-012 |
| INV-DOM20-014 | Pusat notifikasi operasional lokal | `PRODUCTION` | `POST-LAUNCH` | GAP-004, GAP-005, GAP-006 |

## 22. Work Package Reconciliation

Mempertahankan **52 WP** dari `TASKS.md` `v0.4.0` dan **4 WP kandidat** tracker (`V2-WP-053..056`). Tidak ada perubahan pada `TASKS.md` maupun spreadsheet pada tahap A-04:

| WP ID | Sumber | Judul | Readiness / PIC | Disposisi A-04 untuk Batch C |
| --- | --- | --- | --- | --- |
| V2-WP-001 | `TASKS.md` | Rekonsiliasi baseline dokumen dan spesifikasi tracker | READY / David / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-002 | `TASKS.md` | Persiapan dan pelaksanaan validasi lapangan | CONDITIONAL / David / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-003 | `TASKS.md` | Audit HEAD, regresi sandbox dan startup offline | CONDITIONAL / Naazmi / Rahmat | `PRESERVE` / `EXTEND` — regresi & perluasan uji target PC/V2 |
| V2-WP-004 | `TASKS.md` | Regresi keamanan lokal dan audit aktivitas | CONDITIONAL / Rahmat / Naazmi | `PRESERVE` / `EXTEND` — regresi & perluasan uji target PC/V2 |
| V2-WP-005 | `TASKS.md` | Regresi backup, restore dan pemulihan operasional | CONDITIONAL / Naazmi / Rahmat | `PRESERVE` / `EXTEND` — regresi & perluasan uji target PC/V2 |
| V2-WP-006 | `TASKS.md` | Reproduksi dan remediasi publikasi Excel lokal | CONDITIONAL / Rahmat / Naazmi | `FIX` — remediasi defect aktif (`GAP-083`, `GAP-V2-011`) |
| V2-WP-007 | `TASKS.md` | Audit dan stabilisasi antrean Sheets existing | CONDITIONAL / Rahmat / Naazmi | `FIX` — remediasi defect aktif (`GAP-083`, `GAP-V2-011`) |
| V2-WP-008 | `TASKS.md` | Regresi katalog, supplier dan ledger existing | READY / Naazmi / Rahmat | `PRESERVE` / `EXTEND` — regresi & perluasan uji target PC/V2 |
| V2-WP-009 | `TASKS.md` | Regresi alur kasir existing dan fokus scanner | READY / Naazmi / Syafroni | `PRESERVE` / `EXTEND` — regresi & perluasan uji target PC/V2 |
| V2-WP-010 | `TASKS.md` | Review scope rilis dan keputusan arsitektur | CONDITIONAL / David / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-011 | `TASKS.md` | Kontrak katalog, biaya, supplier, stok dan migrasi | CONDITIONAL / David / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-012 | `TASKS.md` | Kontrak checkout, alokasi, piutang dan keuangan | CONDITIONAL / David / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-013 | `TASKS.md` | Kontrak RBAC, ownership dan approval | CONDITIONAL / David / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-014 | `TASKS.md` | Kontrak dataset dan akses monitoring | CONDITIONAL / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-015 | `TASKS.md` | Migrasi role dan guard backend | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-016 | `TASKS.md` | Navigasi role, akun dan workspace Kru Stok | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-017 | `TASKS.md` | Domain multi-satuan, barcode, paket dan varian | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-018 | `TASKS.md` | Admin barang: satuan, barcode, paket dan varian | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-019 | `TASKS.md` | Domain HPP, pajak, harga, approval dan diskon | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-020 | `TASKS.md` | Admin harga, rekomendasi dan diskon | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-021 | `TASKS.md` | Supplier: penawaran dan histori harga backend | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-022 | `TASKS.md` | Admin supplier: penawaran, histori dan notifikasi harga | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-023 | `TASKS.md` | Domain penerimaan dan faktur pembelian | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-024 | `TASKS.md` | Admin/Kru Stok: penerimaan dan faktur | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-025 | `TASKS.md` | Domain batch, expiry dan stock opname | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-026 | `TASKS.md` | Admin/Kru Stok: batch, opname dan peringatan expiry | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-027 | `TASKS.md` | Checkout backend: satuan, diskon, EDC dan split | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-028 | `TASKS.md` | Kasir: keranjang multi-satuan dan metode pembayaran | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-029 | `TASKS.md` | Identitas toko, struk dan riwayat | CONDITIONAL / Syafroni / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-030 | `TASKS.md` | Domain master member dan identifikasi | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-031 | `TASKS.md` | Admin/Kasir: master dan lookup member | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-032 | `TASKS.md` | Domain alokasi bulanan dan penggunaan pada checkout | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-033 | `TASKS.md` | Domain kredit, piutang, pelunasan dan tagihan | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-034 | `TASKS.md` | Admin/Kasir: alokasi, kredit, pelunasan dan tagihan | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-035 | `TASKS.md` | Domain kas masuk/keluar, supplier payment dan approval | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-036 | `TASKS.md` | Admin/Kasir: operasional kas dan persetujuan | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-037 | `TASKS.md` | Domain modal, rekap, selisih, setoran dan closing | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-038 | `TASKS.md` | Kasir: shift, rekonsiliasi dan struk setoran | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-039 | `TASKS.md` | Regresi dashboard dan laporan existing | READY / Naazmi / Syafroni | `PRESERVE` / `EXTEND` — regresi & perluasan uji target PC/V2 |
| V2-WP-040 | `TASKS.md` | Dataset laporan desktop lintas domain | BLOCKED / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-041 | `TASKS.md` | Dashboard dan laporan desktop Admin | BLOCKED / Syafroni / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-042 | `TASKS.md` | Sinkronisasi dataset Google Sheets dan status lokal | CONDITIONAL / Rahmat / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-043 | `TASKS.md` | Konfigurasi Looker Studio Manajer dan Owner | BLOCKED / Naazmi / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-044 | `TASKS.md` | Evaluasi integrasi opsional Telegram dan Drive | DEFERRED / David / Rahmat | `DEFERRED ACTIVATION` — pasca-rilis / evaluasi opsional (kecuali retur bila wajib `VAL-02`) |
| V2-WP-045 | `TASKS.md` | Konfigurasi printer dan uji perangkat toko/installer | BLOCKED / Naazmi / Syafroni | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-046 | `TASKS.md` | Staging, mapping dan rekonsiliasi migrasi Ritelteam | BLOCKED / David / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-047 | `TASKS.md` | Rehearsal migrasi dan rollback | BLOCKED / Rahmat / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-048 | `TASKS.md` | Regresi kandidat rilis dan UAT teknis | BLOCKED / Naazmi / Rahmat | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-049 | `TASKS.md` | Pelatihan operator, UAT pengelola dan GO/NO-GO | BLOCKED / David / Naazmi | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-050 | `TASKS.md` | Evaluasi retur, void, refund dan dashboard custom | DEFERRED / David / Rahmat | `DEFERRED ACTIVATION` — pasca-rilis / evaluasi opsional (kecuali retur bila wajib `VAL-02`) |
| V2-WP-051 | `TASKS.md` | Runbook dukungan dan triage pascarilis | READY / Naazmi / David | `COORDINATOR APPROVED FOR PLANNING` — terikat keputusan `DR-V2-*` & `BIZ-*` sebelum coding |
| V2-WP-052 | `TASKS.md` | Evaluasi penggunaan dan optimasi pascarilis | DEFERRED / David / Naazmi | `DEFERRED ACTIVATION` — pasca-rilis / evaluasi opsional (kecuali retur bila wajib `VAL-02`) |
| `V2-WP-053` | Tracker HAHAHA | Pengamanan penutupan aplikasi | Kandidat tambahan | `RECOMMENDED` masuk **Production Day-One** (`DR-V2-006` / `GAP-V2-004`) |
| `V2-WP-054` | Tracker HAHAHA | Evaluasi konsinyasi | Kandidat tambahan | `PENDING BUSINESS APPROVAL` (`DR-V2-014`); **BELUM disetujui coding** |
| `V2-WP-055` | Tracker HAHAHA | Evaluasi pembelian tempo dan utang supplier | Kandidat tambahan | `PENDING BUSINESS APPROVAL` (`DR-V2-014`); **BELUM disetujui coding** |
| `V2-WP-056` | Tracker HAHAHA | Evaluasi akses tulis Manajer | Kandidat tambahan | **DITAHAN (`CT-04`)**; jangan aktifkan akses tulis Manajer (`DR-V2-021`) |

## 23. Release Readiness and Go/No-Go

| Gerbang Rilis | Status Saat Ini | Kriteria `GO` | Kriteria `CONDITIONAL` | Kriteria `NO-GO` |
| --- | --- | --- | --- | --- |
| **Demo Ready** (14 Des 2026) | **`CONDITIONAL`** | Isolasi sandbox `PASS`, 509 tes terisolasi `PASS`, `GAP-V2-001` dimitigasi di UI, `task-033` & smoke test `.exe` sandbox `PASS` | Hanya alur demo terkurasi tanpa promo/poin lokal & tanpa konflik Excel (`GAP-083`) | Membocorkan mode `REAL` atau menampilkan angka selisih UI vs DB saat demo |
| **Production Ready** (Jan 2027) | **`FAIL`** | `GAP-V2-001`, `004`, `012` tertutup; `BIZ-01..25` & `VAL-01..08` sah; migrasi RitelTeam 100% cocok; hardware fisik, power-off, benchmark 50k SKU, backup/restore drill, UAT, & pilot `PASS`; persetujuan tertulis Pengelola | Hanya jika item non-hari-pertama di-defer dengan persetujuan tertulis & mitigasi pengelola | Ada risiko kehilangan uang/stok, belum ada BCP/DRP/backup eksternal, atau belum diuji pada hardware toko |
| **Commercial Ready** | **`FAIL`** | `SYSTEM_ADMIN` + Control Center + Support Bundle; DCC registrasi/heartbeat/isolasi tenant; installer signed + auto-updater + rollback teruji; teknisi cadangan; ToS & kuota Rp0 sah | Terbatas pada pilot multi-toko terkontrol dengan kontrak dukungan eksplisit | Akses pemeliharaan berisiko backdoor, tidak ada mekanisme rollback aman, atau melanggar ToS layanan gratis |

## 24. Decision Owner and Approval Matrix

| Pemangku Kepentingan | Kewenangan Pengesahan | Register yang Harus Ditandatangani |
| --- | --- | --- |
| **Pengelola SAM Mart UMRI** | Pemilik aturan bisnis, SOP toko, hardware, cutover RitelTeam, dan persetujuan **GO-LIVE** | `BIZ-01..25`, `VAL-01..08`, `DR-V2-009..019`, `DR-V2-021`, `DR-V2-024`, `DR-V2-026..029` |
| **David (Koordinator)** | Sinkronisasi scope, arsitektur sistem, skema DB, dan review integrasi | `DR-V2-001..030`, `REV-A02/A03`, rekonsiliasi 52 vs 56 WP |
| **Rahmat (Backend & Integrasi)** | Kontrak backend, SQLite/migrasi, checkout, security, backup/sync | `DR-V2-001`, `003`, `005..008`, `020`, `022..025`, `030` |
| **Syafroni (Frontend & UI/UX)** | Implementasi UI kasir/admin, close guard UI, AutoSave, shortcut, aksesibilitas | `DR-V2-004`, `006`, `008`, `017`, `025`, `026` |
| **Naazmi (QA & Dokumentasi)** | Verifikasi perangkat fisik, test plan keandalan, UAT, pilot, & dokumentasi SOP | Validasi gate `VAL-04/06`, 25 skenario keandalan, berita acara UAT & pilot |

## 25. Batch B Document Impact Matrix

### 25.1 Dampak pada 13 Paket Utama Batch B (`B-01`..`B-13`)

| Paket Batch B | Dokumen Target | Perubahan Wajib Berdasarkan A-04 |
| --- | --- | --- |
| `B-01` | `PROJECT-CONTEXT.md` | Sinkronkan konteks target Demo 14 Des 2026, Go-Live Jan 2027 bersyarat, topologi 1 PC (`BIZ-24`), & catatan omzet belum terverifikasi. |
| `B-02` | `REQUIREMENTS.md` | Masukkan seluruh 30 `ADD-001..030`, 6 `OBS` hasil rekonsiliasi, `BIZ-01..25` & `U-01..27` dengan pemisahan hari-pertama vs aktivasi fitur. |
| `B-03` | `FEATURES.md` | Petakan 201 `INV` (20 domain), perjelas status kode A-03 (`19/67/8/102/2/2/1`), dan hilangkan fitur simulasi UI yang tidak didukung backend. |
| `B-04` | `DECISIONS.md` | Integrasikan `DR-V2-001..030`, pembaruan `DEC-010` (`node:http`), serta catatan arsip `DECISIONS_v0.2.1_REVISI.md`. |
| `B-05` | `PRD.md` (`v0.4.0`+) | Perbarui versi dari `v0.4.0`, kunci cakupan `PRODUCTION DAY-ONE REQUIRED` vs `CONDITIONAL`/`POST-LAUNCH`/`COMMERCIAL`, serta aturan mitigasi `GAP-V2-001`. |
| `B-06` | `DATABASE.md` | Perbarui jumlah tabel dari 18 ke **21 tabel (+ 1 view)**, rancangan migrasi V2 (`users.role`, unit/konversi, `unit_cost_rp`, `cost_snapshot_rp`, `payments` 1:N), serta evaluasi kandidat fixed-point. |
| `B-07` | `ARCHITECTURE.md` | Kunci arsitektur `node:http`, Electron `before-quit` close guard (`DR-V2-006`), kontrak *split payment*, paginasi skala 50k SKU (`DR-V2-008`), serta isolasi DCC Rp0 (`DR-V2-022`). |
| `B-08` | `AUTHORIZATION.md` | Finalisasi matriks izin 4 role desktop (`SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`), ownership `CF-05`, batas non-backdoor `DR-V2-020`, & penahanan akses tulis Manajer `CT-04`. |
| `B-09` | `ROADMAP.md` | Pisahkan fase Demo 14 Des 2026, Produksi Day-One Jan 2027, Post-Launch, Commercial, & Future (`DOM-07`). |
| `B-10` | `TASKS.md` | Persiapkan pemetaan baseline 52 WP + 4 kandidat (`V2-WP-053..056`) dan temuan baru (`GAP-V2-002/005/012`) sebagai input konsolidasi Batch C tanpa coding `WP-054..056`. |
| `B-11` | `OBSERVATION-CHECKLIST.md` | Tandai item validasi lapangan `VAL-01..09`, sampel ekspor RitelTeam, dan inventaris perangkat toko (`BIZ-20`) untuk verifikasi langsung pengelola. |
| `B-12` | `GAP-ANALYSIS.md` | Jadikan `GAP-ANALYSIS.md` `v0.2.0` (`107 GAP` + `16 GAP-V2`, sub-disposisi `016A/016B`) sebagai rujukan penutupan gap pada Batch B/C. |
| `B-13` | `HANDOVER.md` | Perbarui status serah terima mencakup SOP teknisi cadangan, prosedur darurat pemulihan akun (`INV-DOM01-003`), & prasyarat transisi operasional toko. |

### 25.2 Ripple Impact pada Dokumen Pendukung

| Dokumen Pendukung | Dampak Lanjutan (Ripple Impact) |
| --- | --- |
| `API_CONTRACT.md` | Pembaruan endpoint paginasi >100 transaksi (`DR-V2-030`), filter server-side katalog, kontrak 1:N pembayaran (`DR-V2-005`), serta endpoint close/sync & diagnostik minimal. |
| `BACKUP_RECOVERY.md` | Jadwal backup otomatis, media eksternal terenkripsi, wizard restore operasional, BCP/DRP/RPO/RTO (`DR-V2-024`), & verifikasi seluruh 21+ tabel. |
| `DEPLOYMENT.md` | Pengamanan `before-quit`, guard update saat shift aktif, uji rollback v1<-v2, Windows NTFS ACL, serta pemisahan rilis sandbox vs produksi. |
| `PERFORMANCE.md` | Skenario benchmark 100k SKU / 200k barcode / 5M baris, target Pareto `<3s`, & optimasi `listProducts`/`getStockReport`. |
| `TEST_PLAN.md` | Penambahan 25 skenario keandalan jangka panjang (`REL-01..25`), *regression test* `GAP-V2-001`, uji perangkat fisik, & tautan test case eksplisit (`REV-A03-03`). |
| `AGENTS.md` | Penyelarasan rujukan `PRD.md` (`v0.4.0`), `DECISIONS.md` (`v0.2.3`), `node:http` (`DR-V2-001`), serta aturan baru saat migrasi ke 4 role desktop disahkan. |

## 26. Batch C Planning Handover

1. Rekonsiliasi **52 WP `TASKS.md` + `V2-WP-053..056`** (tambah WP terstruktur untuk gap baru seperti `GAP-V2-002` performa 50k SKU, `GAP-V2-005` `SYSTEM_ADMIN`/Recovery, `GAP-V2-012` BCP/DRP).
2. Susun DAG dependensi implementasi tanpa siklus (mis. `cost_rp -> HPP -> Laba/Valuasi -> Pareto`; `refaktor LIMIT 1 -> Split Payment/EDC`).
3. Jangan memasukkan `V2-WP-054..056` ke sprint coding aktif sebelum `PENDING BUSINESS APPROVAL` diselesaikan.

## 27. Batch D Finalization Handover

Batch D hanya boleh menyatakan kesiapan rilis setelah bukti nyata tersedia: (a) seluruh gate `Demo Ready` tertutup sebelum 14 Des 2026 (`task-033` & mitigasi `GAP-V2-001`), dan (b) seluruh gate `Production Ready` (100% rekonsiliasi RitelTeam, uji perangkat fisik, benchmark 50k/100k SKU, restore drill, BCP/DRP, UAT, pilot paralel, & tanda tangan pengelola) lulus tanpa menyembunyikan defect terbuka.

## 28. Limitations

1. **Belum Ada Persetujuan Pengelola Tertulis:** Seluruh `BIZ-01..25`, `VAL-01..08`, dan tanggal go-live resmi berstatus `PENDING BUSINESS APPROVAL` / `BLOCKED`.
2. **Data Finansial Toko Belum Terverifikasi:** Laporan koordinator omzet ~Rp900 juta tidak disertai periode maupun dokumen pembukuan.
3. **Sampel RitelTeam & Perangkat Fisik Tidak Tersedia:** Integrasi hardware fisik dan skema migrasi RitelTeam menunggu `VAL-03` dan `VAL-04`.
4. **Cakupan Pemeriksaan File:** Angka `197` berkas pada A-03 merupakan total file kode/konfigurasi/tes di repo; pemeriksaan difokuskan pada modul operasional inti.
5. **Status Pengujian Terisolasi:** Hasil `509/509 PASS` hanya mencakup tes unit/HTTP/UI/sandbox-env, bukan uji lingkungan Windows produksi penuh.

## 29. Quality Gate

| # | Kriteria Quality Gate A-04 (§21) | Status | Alasan & Bukti |
| --- | --- | --- | --- |
| 1 | Seluruh keputusan historis dipertahankan | `PASS` | 23 DEC (`DEC-001..023`) dan 9 VAL (`VAL-01..09`) dipertahankan lengkap pada Bab 5 & 19. |
| 2 | BIZ-01–25 memperoleh disposisi | `PASS` | Seluruh 25 `BIZ-01..25` direkonsiliasi lengkap pada Bab 9 dengan opsi, rekomendasi, risiko, pemilik, & dampak. |
| 3 | ADD-001–030 memperoleh disposisi | `PASS` | Seluruh 30 `ADD-001..030` dipetakan ke INV, GAP, keputusan, status, prioritas, target rilis, Batch B, & WP pada Bab 16. |
| 4 | 201 INV memperoleh kandidat prioritas dan target rilis | `PASS` | Seluruh 201 `INV` direkonsiliasi pada Bab 20 (7 kategori P0/P1..P3) dan Bab 21 (8 kategori target rilis). |
| 5 | 107 GAP historis dan 16 GAP baru tetap terlacak | `PASS` | Seluruh 107 `GAP-001..107` dan 16 `GAP-V2-001..016` (termasuk sub-disposisi 016A/016B) dilacak pada Bab 17. |
| 6 | 30 konflik dan 30 OD A-02 diperiksa | `PASS` | Seluruh `C-A02-01..30` dan `OD-A02-01..30` dipetakan pada Bab 19.2. |
| 7 | 27 ketidakpastian A-01 diperiksa | `PASS` | Seluruh `U-01..27` direkonsiliasi ke `DR-V2-*` dan tindak lanjut validasi pada Bab 19.3. |
| 8 | REV-A02-01–08 dan REV-A03-01–09 memperoleh disposisi | `PASS` | 8 `REV-A02-*` dan 9 `REV-A03-*` memperoleh disposisi eksplisit pada Bab 18. |
| 9 | Tiga gap kritis tetap menjadi perhatian | `PASS` | `GAP-V2-001`, `GAP-V2-004`, dan `GAP-V2-012` tetap berstatus `BLOCKED` / terbuka sampai remediasi & pengujian selesai (Bab 6 & 17). |
| 10 | Perbedaan 52 dan 56 WP dicatat | `PASS` | 52 WP `TASKS.md` + 4 kandidat spreadsheet (`V2-WP-053..056`) direkonsiliasi pada Bab 22 tanpa mengubah `TASKS.md`. |
| 11 | Tidak ada persetujuan pengelola yang dikarang | `PASS` | Seluruh item yang membutuhkan pengelola berstatus `PENDING BUSINESS APPROVAL` / `BLOCKED`; rekomendasi AI dipisahkan tegas. |
| 12 | Super Admin dan Developer Portal tercakup | `PASS` | `SYSTEM_ADMIN` & batasan tanpa backdoor di Bab 11; DCC Rp0 & telemetri terpisah di Bab 12. |
| 13 | Keamanan dan integritas data dipertahankan | `PASS` | Aturan atomicity, ledger, RBAC backend, non-backdoor, & non-write Manajer `CT-04` ditegakkan pada Bab 10, 11, 14. |
| 14 | Target biaya Rp0 tidak diklaim tanpa batas | `PASS` | Kuota layanan gratis, code signing, dan hardware dicatat memerlukan validasi komersial pada Bab 12 & 23. |
| 15 | Demo, Production dan Commercial Ready dipisahkan | `PASS` | Demo (`CONDITIONAL`), Production (`FAIL`), dan Commercial (`FAIL`) dipisahkan gerbang GO/CONDITIONAL/NO-GO-nya di Bab 23. |
| 16 | Tidak ada pengurangan scope diam-diam | `PASS` | Fitur yang belum masuk rilis awal ditandai eksplisit `POST-LAUNCH`/`COMMERCIAL`/`FUTURE`, bukan dihapus. |
| 17 | Tidak ada perubahan kode atau repository | `PASS` | Zero perubahan pada tracked files, kode, migrasi, `TASKS.md`, maupun spreadsheet. |
| 18 | Seluruh keputusan yang belum disahkan ditandai dengan benar | `PASS` | Setiap item `DR-V2-*`, `BIZ-*`, `U-*` menggunakan status standar Bab 4 tanpa klaim persetujuan fiktif. |

**Ringkasan Quality Gate A-04:** PASS = **18**, PARTIAL = **0**, FAIL = **0**, NOT RUN = **0**.

## 30. References

- `audit-input/OBSERVATION-RESULTS.md` (`v0.1.1`)
- `audit-input/FEATURE-INVENTORY.md` (`v0.1.0`)
- `C:\Users\USER\.gemini\antigravity\brain\f74dc03d-1077-4281-a99b-c863bc7b4777\GAP-ANALYSIS.md` (`v0.2.0`)
- Dokumen baseline repository pada commit `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`docs/product/DECISIONS.md` `v0.2.3`, `DECISIONS_v0.2.1_REVISI.md` `v0.2.1`, `TASKS.md` `v0.4.0`, `PRD.md` `v0.4.0`, `REQUIREMENTS.md`, `FEATURES.md`, `ROADMAP.md`, `PROJECT-CONTEXT.md`, `docs/research/GAP-ANALYSIS.md` `v0.1.1`, `docs/architecture/*`, `docs/security/*`, `AGENTS.md`, `README.md`, `CONTEXT.md`).

## 31. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-08 | Konsolidasi perdana Batch A (`A-04`) pada baseline `09d990f56f157328da40327a3cff90b8c2cf4bc2`: rekonsiliasi 23 `DEC`, 9 `VAL`, 25 `BIZ`, 27 `U`, 30 `C-A02`/`OD-A02`, 30 `ADD`, 107 GAP historis, 16 `GAP-V2-*`, `REV-A02-01..08`, `REV-A03-01..09`, `30 DR-V2-*`, 201 INV prioritas & target rilis, 52+4 WP, dan Release Gate. | DRAFT |
| 0.1.1 | 2026-12-08 | Revisi minor final (`REV-A04-01..08`): verifikasi metadata `PRD.md` (`v0.4.0`), perbaikan escape pipe seluruh tabel Markdown, rekonsiliasi Support Bundle (`PRODUCTION CONDITIONAL` minimal vs `COMMERCIAL` lengkap), koreksi `DR-V2-002` -> `DR-V2-006`, penetapan fixed-point skala 100 sebagai kandidat, pemisahan tingkat blokir `BIZ`, kelengkapan 13 paket Batch B (`B-01..B-13`) + *ripple impact*, serta penghapusan klaim bebas risiko tanpa bukti. | DRAFT — CONSOLIDATED DECISION REGISTER, PENDING COORDINATOR AND BUSINESS APPROVAL |
