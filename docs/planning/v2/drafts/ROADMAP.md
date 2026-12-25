# ROADMAP — SAM Mart POS V2

> **Draf paket `B-09` — bukan dokumen aktif.** Berkas ini disusun dari prasyarat `B-01`–`B-08` dan [`ROADMAP.md`](../../../product/ROADMAP.md) `v0.1.1` pada `master` `01b3e0a`. Dokumen aktif tetap `docs/product/ROADMAP.md` `v0.1.1` sampai koordinator menyetujui integrasi. **Tanggal target di bawah ini adalah kandidat perencanaan, bukan komitmen jadwal tetap atau persetujuan go-live.** Penjadwalan DAG final dan alokasi beban kerja menjadi tugas `C-02` dan `C-03`.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Product & Engineering Roadmap — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.0-DRAFT` — kandidat pengganti [`ROADMAP.md`](../../../product/ROADMAP.md) `v0.1.1` |
| Status | `DRAFT` — menunggu review koordinator; bukan persetujuan go-live |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & Naazmi (QA/Dokumentasi) |
| Paket | `B-09` — Master Prompt Library v2.0; prasyarat `B-01`–`B-08` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/ROADMAP.md` |
| Lokasi target | `docs/product/ROADMAP.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-09-roadmap`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) (`B-01`), [`REQUIREMENTS.md`](REQUIREMENTS.md) (`B-02`), [`FEATURES.md`](FEATURES.md) (`B-03`), [`DECISIONS.md`](DECISIONS.md) (`B-04`), [`PRD.md`](PRD.md) (`B-05`), [`DATABASE.md`](DATABASE.md) (`B-06`), [`ARCHITECTURE.md`](ARCHITECTURE.md) (`B-07`), [`AUTHORIZATION.md`](AUTHORIZATION.md) (`B-08`) |

## 2. Historical Roadmap

Seluruh jadwal berikut berstatus **`HISTORICAL`** dan **tidak** berlaku sebagai jadwal aktif atau klaim penyelesaian:
- **Roadmap MVP November 2026 (`PRD v0.3.1` / `TASKS v0.2.1`):** Target 14 hari menuju 25 November 2026 untuk dua role (`ADMIN`/`CASHIER`) dan tunai/QRIS manual telah lampau.
- **Checkpoint `PR #59` (28 Nov 2026) & `v0.1.1` (3–6 Des / 7–13 Des 2026):** Demonstrasi sandbox terbatas dan rencana observasi 7 Desember 2026 adalah catatan historis; `509/509` tes terisolasi adalah bukti audit A-03 pada SHA `09d990f`, bukan bukti kesiapan produksi.
- **Target Demo Sandbox 14 Desember 2026:** Berstatus **`CONDITIONAL`** (mensyaratkan mitigasi `GAP-V2-001` & *smoke test* installer sandbox) dan merupakan gerbang demo sandbox, bukan persetujuan produksi.

## 3. Active Planning Assumptions

1. **Integritas di Atas Tanggal (`CT-05`, `BIZ-23`):** Urutan fase ditentukan oleh integritas uang, stok, keamanan, dan pemulihan produksi (§11.5); tanggal target tidak boleh mengalahkan gerbang QA/keamanan.
2. **Pemulihan Wajib Sebelum Produksi (§11.5):** `FR-077` (emergency account recovery), `FR-107` (authorized operational restore), `FR-110` (teknisi cadangan & SOP), dan `NFR-13` (BCP/DRP) wajib siap sebelum produksi.
3. **Topologi & Stack Aktual:** Satu PC kasir baseline (`CT-01`, `CT-02`), `Electron + React/Vite/TS + node:http + SQLite` (`DR-V2-001`–`003`), tanpa LAN/distributed DB.
4. **Target Biaya Rp0 (`CT-03`):** Hanya target langganan dalam batas kuota gratis; ToS komersial & biaya *code signing* belum terverifikasi (`UNKNOWN`).

## 4. Release Tracks

| Jalur Rilis | Fokus Utama | Status Saat Ini | Pemilik Gate |
| --- | --- | --- | --- |
| **Track 1 — Demo Sandbox** | Alur terkurasi mode `DEMO` + mitigasi UI `GAP-V2-001` + *smoke test* `.exe` sandbox | `CONDITIONAL` | David, Syafroni, Naazmi |
| **Track 2 — Production Day-One** | Operasi umum hari-1 (`25 Des 2026`), akses pemulihan minimum `SYSTEM_ADMIN` (`FR-077`, `PERM-094`) & emergency recovery, `GAP-V2-001/004/012` & `GAP-083` tertutup penuh, migrasi 100% (`VAL-03`), uji hardware fisik (`VAL-04`), regresi `V2-WP-048` (`654/654 PASS` di sandbox `3f0f66f`), UAT (`REL-24`), pilot | `FAIL` (`REL-24` ditahan sampai `BIZ`, `VAL-03/04`, & UAT lulus) | Tim + Pengelola |
| **Track 3 — Post-Launch** | Fitur opsional pascarilis (mis. `FR-050` retur jika ditunda `VAL-02`, `FR-073` Telegram, `FR-074` Drive, `FR-075` custom app, `ADD-019` feature flags) | `DEFERRED` | Pengelola + David |
| **Track 4 — Commercial & Future** | Support Bundle komprehensif (`INV-DOM20-003`), DCC Rp0 (`ADD-023`), code signing/auto-updater, tenant isolation, multi-outlet (`DOM-07`/`GAP-V2-016B`), Pareto lanjutan (`GAP-V2-016A`) | `FAIL` / `FUTURE` | Koordinator + Tim |

## 5. Scope and Priority Matrix

Distribusi **201 `INV`** berdasarkan `DECISION-REGISTER.md` §20–§21 (bukan jumlah task coding baru; kemampuan demo yang tetap dipakai hari pertama tetap wajib lolos gate produksi):

| Dimensi | Kategori & Jumlah (`201 INV`) | Perlakuan Roadmap |
| --- | --- | --- |
| **Prioritas A-04 (§20)** | `P0`: `118`, `P1`: `65`, `P2`: `16`, `P3`: `2` | `P0` dipilah menjadi: *Preserve* (sudah verified), *Fix* (`GAP-V2-001/004/012`, `GAP-083`), *Extend* (`LIMIT 1`, backup, paginasi), *New* (recovery, close guard), dan *Awaiting Business/Conditional* (`BIZ-*`). |
| **Target Rilis A-04 (§21)** | `DEMO REQUIRED`: `12`, `DEMO OPTIONAL`: `6`, `PRODUCTION DAY-ONE REQUIRED`: `81`, `PRODUCTION CONDITIONAL`: `66`, `POST-LAUNCH`: `3`, `COMMERCIAL`: `10`, `FUTURE`: `18`, `PENDING DECISION`: `5` | `12 + 6` demo sandbox tidak terpisah dari produksi (fitur kasir/katalog/shift/backup pada demo tetap menjadi fondasi Track 2); `66` kondisional hanya masuk Track 2 jika `VAL-01..08` & `BIZ-*` disahkan pengelola. |

## 6. Phase Map

Urutan fase mempertahankan ID kanonis `PH-00`–`PH-10` dari `ROADMAP.md` `v0.1.1` §5 dan disusun menurut ketergantungan integritas:

| Fase | Nama Fase | Fokus V2 & Penambahan B-01–B-08 | Status Readiness |
| --- | --- | --- | --- |
| `PH-00` | Persiapan & Analisis Kebutuhan | Batch B (`B-01..B-13`), Batch C (`C-01..C-05`), pengesahan `VAL-01..09` & `BIZ-01..25` | `CONDITIONAL` (dokumen berjalan; bisnis `PENDING`) |
| `PH-01` | Stabilisasi Existing & Defect Containment | Mitigasi `GAP-V2-001` + *regression test*, `GAP-V2-004` close guard (`V2-WP-053`), `GAP-083` Excel TOCTOU, regresi `V2-WP-008/009/039`, sandbox | `READY` (independen/regresi) / `CONDITIONAL` |
| `PH-02` | Perancangan Sistem & Kontrak | Kontrak DB (`B-06`), API/IPC (`B-07`), RBAC 4 role (`B-08`), migrasi `users.role` & `payments` 1:N (`LIMIT 1`) | `CONDITIONAL` (`BIZ-21/24` & `A-B04-41`) |
| `PH-03` | Master Data, Satuan & Harga | Multi-satuan (`BIZ-01/02`), HPP/PPN/markup (`BIZ-04..06`), diskon berotorisasi (`BIZ-07`), indeks 50k SKU (`GAP-V2-002`) | `BLOCKED` (`BIZ-01..07`) |
| `PH-04` | Supplier, Pembelian & Inventaris | Penerimaan berfaktur (`FR-014/017`), opname (`BIZ-11`), batch/expiry (`FR-016`), ledger komponen (`V2-WP-054/055` ditahan) | `BLOCKED` (`BIZ-08..11`) |
| `PH-05` | Kasir, Pembayaran & Perangkat | Checkout 1:N (`DR-V2-005`), QRIS/EDC/split (`BIZ-25`), pembayaran ambigu, `AutoSave`, printer/scanner (`VAL-04`) | `BLOCKED` (`BIZ-20/25`, `VAL-01/04`) |
| `PH-06` | Membership, Kredit & Alokasi | Master member, ledger kredit vs alokasi terpisah (`BIZ-12..16`), pelunasan berbasis bukti (`VAL-02`) | `BLOCKED` (`VAL-02`, `BIZ-12..16`) |
| `PH-07` | Keuangan, Setoran & Pemulihan Wajib | Kas keluar berizin (`BIZ-09`), shift closing & struk setoran (`BIZ-17`), pemulihan akun darurat (`FR-077`) & restore operasional (`FR-107`) | `BLOCKED` (`BIZ-09/17`, `VAL-05/06`) |
| `PH-08` | Laporan, Dashboard & Sync | Laporan lintas domain, `sync_outbox` dead-letter (`DR-V2-030`), Looker read-only (`CT-04`, tahan `V2-WP-056`), System Health lokal (`FR-108`) | `CONDITIONAL` (`V2-WP-042/043`) |
| `PH-09` | Migrasi, UAT, Pilot & Cutover | Ekspor RitelTeam (`VAL-03`), dry-run & rekonsiliasi 100%, uji fisik hardware, BCP/DRP (`GAP-V2-012`), UAT, pilot, GO/NO-GO | `BLOCKED` (`VAL-03/04/08`, `BIZ-18..20/23`) |
| `PH-10` | Pemeliharaan, Komersial & Future | Runbook support (`V2-WP-051`), DCC Rp0 (`ADD-023`), Support Bundle lengkap (`INV-DOM20-003`), updater/code signing, Pareto (`GAP-V2-016A`), multi-outlet (`GAP-V2-016B`) | `DEFERRED` / `COMMERCIAL` |

## 7. Milestone Entry/Exit Criteria

Mempertahankan gate fase **`G00`..`G10`** dari `ROADMAP.md` `v0.1.1` §6 dan memetakannya ke 6 milestone rilis:

| Milestone | Gate Terkait | Entry Criteria | Exit Criteria (Terukur) | Pemilik Gate |
| --- | --- | --- | --- | --- |
| `M-DEMO` (Demo Sandbox) | `G01` | Build sandbox `id.kampus.pos.sandbox` | Isolasi sandbox `PASS`, mitigasi UI `GAP-V2-001` + *regression test* `PASS`, *smoke test* `.exe` sandbox `PASS`, 0 data produksi | David, Syafroni, Naazmi |
| `M-PROD-DOC` (Dokumen & Keputusan) | `G00`, `G02` | Batch B (`B-01..B-13`) & Batch C (`C-01..C-05`) selesai | Seluruh `BIZ` hari-1 & `VAL-01..08` ditandatangani pengelola; kontrak DB/API/RBAC direview | David & Pengelola UMRI |
| `M-PROD-CORE` (Stabilitas & Fitur Hari-1) | `G03`–`G08` | `M-PROD-DOC` lulus | `GAP-V2-001/004/012` & `GAP-083` tertutup; `LIMIT 1` dihapus; `FR-077/107/108/110` siap; regresi & keamanan `AUTH-*` `PASS` | Rahmat, Syafroni, Naazmi |
| `M-PROD-MIG` (Migrasi & Hardware) | `G09` (pra-UAT) | `VAL-03` & `VAL-04` tersedia | Dry-run RitelTeam 100% cocok (jumlah, stok, piutang/utang); benchmark `50k` SKU (`NFR-09`) & uji scanner/printer/power-off `PASS` | David, Rahmat, Naazmi |
| `M-PROD-GO` (Go-Live Bersyarat) | `G09` (final) | `M-PROD-CORE` + `M-PROD-MIG` lulus | BCP/DRP + drill restore + teknisi cadangan siap; UAT & pilot paralel `PASS`; tanda tangan tertulis `GO` pengelola/pemilik produk umum (**`V2-WP-049`: keputusan sementara `NO-GO` sampai `BIZ-23`, `VAL-03/04`, & pelatihan operator lulus**) | Pemilik Produk + Tim |
| `M-COMM` (Commercial & Future) | `G10` | `M-PROD-GO` berjalan stabil | DCC Rp0 (`CT-06`) & ToS/code signing terverifikasi; Support Bundle penuh, updater/rollback teruji; modul `POST-LAUNCH`/`FUTURE` | Koordinator & Tim |

## 8. Work Package Crosswalk

Roadmap ini mempertahankan **52 WP repository (`V2-WP-001`..`V2-WP-052`)** di `TASKS.md`, **4 kandidat tracker (`V2-WP-053`..`V2-WP-056`)**, serta **41 ID task historis (`TASK-001`..`TASK-041`)** dari `ROADMAP.md` `v0.1.1` §12:
- **Kelompok WP Repo (`V2-WP-001`..`052`):** `V2-WP-001`..`005` (konsolidasi, observasi, regresi inti/backup — `001` dilaporkan selesai PR #60, `002`/`003` review), `V2-WP-006`..`009` (Excel race, Sheets queue, regresi katalog/kasir), `V2-WP-010`..`014` (kontrak V2), `V2-WP-015`..`016` (RBAC/Kru Stok), `V2-WP-017`..`026` (katalog, harga, supplier, receiving, opname), `V2-WP-027`..`029` (checkout, split, struk), `V2-WP-030`..`038` (member, alokasi, piutang, kas, shift), `V2-WP-039`..`044` (laporan, Sheets, Looker, opsional), `V2-WP-045`..`052` (hardware, migrasi, UAT, pilot, pascarilis).
- **Kandidat Tracker (`V2-WP-053`..`056`):** `V2-WP-053` (*close guard* `GAP-V2-004` direkomendasikan masuk Track 2 Hari-1); `V2-WP-054` (konsinyasi) & `V2-WP-055` (tempo/utang) ditahan sampai `BIZ-10`/`DR-V2-014`; `V2-WP-056` (akses tulis Manajer) **ditahan (`CT-04`)**.
- **Pekerjaan Independen Aman (hanya jika ditugaskan eksplisit):** Regresi & audit non-blocking (`V2-WP-008`, `V2-WP-009`, `V2-WP-039`, penyusunan runbook `V2-WP-051`). Konsolidasi WP baru (`GAP-V2-002`, `GAP-V2-005`, `GAP-V2-012`, `FR-077`) dan DAG final ditangani di **`C-01` & `C-02`**.

## 9. Decision and Validation Timeline

| Kelompok Keputusan / Validasi | Pemilik | Gate Target | Eskalasi Jika Terlambat |
| --- | --- | --- | --- |
| `VAL-01`, `VAL-02`, `VAL-05`, `BIZ-01`, `BIZ-02`, `BIZ-04`, `BIZ-05`, `BIZ-06`, `BIZ-07`, `BIZ-08`, `BIZ-17`, `BIZ-21`, `BIZ-24` | Pengelola UMRI + David | Sebelum `M-PROD-CORE` (`PH-02/03`) | Tahan coding modul terdampak; jalankan hanya irisan independen |
| `VAL-03` (`BIZ-18`), `VAL-04` (`BIZ-20`), `VAL-06`, `VAL-07`, `VAL-08` | Pengelola, David, Naazmi, Rahmat | Sebelum `M-PROD-MIG` (`PH-09`) | **Blokir cutover (`NO-GO`)**; aktifkan Plan B (§13) |
| `BIZ-03`, `BIZ-09`, `BIZ-10`, `BIZ-11`, `BIZ-12..16`, `BIZ-25` | Pengelola SAM Mart UMRI | Sebelum aktivasi fitur terkait | Fitur tetap nonaktif (`CONDITIONAL`/`DEFERRED`) pada Track 2 |
| `A-B04-35..43` (`RPO/RTO`, skala `100`, backup eksternal, `WP-054..056`) | David, Pengelola, Rahmat | Sebelum `M-PROD-CORE` / Batch C | Gunakan baseline konservatif (`PENDING` = `DENY`) |

## 10. Candidate Critical Path

Jalur kritis kandidat menuju `M-PROD-GO` (final DAG di `C-02`):
1. Pengesahan `VAL-03` (ekspor RitelTeam) + `VAL-04` (hardware toko) + `BIZ-01/04/06/07/08/17/21/24`.
2. Penutupan 3 gap kritis & 1 konflik: `GAP-V2-001` (harga UI/backend) + `GAP-V2-004` (*close guard* `V2-WP-053`) + `GAP-083` (Excel TOCTOU) + refaktor `LIMIT 1` (`DR-V2-005`) + indeks `50k` SKU (`GAP-V2-002`).
3. Implementasi pemulihan wajib §11.5 (`FR-077`, `FR-107`, `FR-110`, `NFR-13` / `GAP-V2-012`).
4. Dry-run & rekonsiliasi migrasi 100% (`DM-01..06`) → Uji fisik hardware & power-off → UAT & Pilot → Keputusan `GO`/`NO-GO`.

## 11. Team Capacity Assumptions

- Tim terdiri atas 4 mahasiswa (David, Syafroni, Rahmat, Naazmi). **Kapasitas jam kerja aktual belum diukur** (`CANDIDATE` ilustrasi historis `v0.1.1` §10: mis. 10–15 jam/minggu dengan cadangan 30% untuk review, QA, dan koordinasi).
- AI coding agent **tidak** dihitung sebagai pengganti kapasitas review silang, uji perangkat fisik, maupun persetujuan manusia. Alokasi beban kerja final per orang dikonsolidasikan pada **`C-03` (`TEAM-ALLOCATION.md`)**.

## 12. Schedule and Buffers

- Penjadwalan memakai irisan kecil ber-gate (bukan big-bang merge), dengan **buffer minimal 30%** untuk review silang, perbaikan regresi, dan QA fisik.
- **Aturan Geser:** Jika sebuah gate gagal atau keputusan `BIZ`/`VAL` terlambat, jadwal irisan terdampak digeser atau fitur non-hari-1 ditunda dengan persetujuan pengelola — **dilarang** menghapus pengujian atau menurunkan standar keamanan demi mengejar tanggal.

## 13. Cutover/Fallback Options

Jika seluruh gate `M-PROD-GO` **belum lulus** menjelang target bersyarat Januari 2027:
1. **Plan B1 — Tunda Cutover (`NO-GO` Terkendali):** Pertahankan RitelTeam dan konfirmasi opsi perpanjangan langganan (`VAL-08`, `DEC-021`).
2. **Plan B2 — Staged Rollout Terbatas (Hanya Dengan Persetujuan Tertulis Pengelola):** Aktifkan hanya scope inti yang 100% lulus (`login`, `katalog`, `checkout tunai/QRIS manual`, `penerimaan dasar`, `shift`, `backup/restore`) sambil menunda modul kondisional (`kredit/alokasi`, `opname lanjutan`, `tempo/konsinyasi`). Apabila `M-PROD-GO` belum lulus, **pemeriksaan migrasi, hardware fisik, UAT, pilot, dan kontinuitas (§11.5) tetap wajib lulus sebelum rollout produksi apa pun**, meskipun fitur opsional ditunda.
3. **Rollback Pasca-Cutover:** Bila gagal kritis setelah cutover, hentikan transaksi baru, amankan DB & bukti transaksi baru untuk rekonsiliasi, dan kembali ke sistem resmi sesuai SOP pengelola (dilarang restore buta yang menghapus transaksi berjalan).

## 14. Commercial and Future Roadmap

Item berikut tetap dipertahankan dalam roadmap tanpa aktivasi prematur:
- **Track 3 (`POST-LAUNCH`):** `FR-050`/`092`/`093` (retur jika tidak masuk hari-1 via `VAL-02`), `FR-073` (Telegram), `FR-074` (Drive terenkripsi), `FR-075` (custom Apps Script), `ADD-019` (`feature_flags`), dan Split Bill terpisah (`C-A02-14`).
- **Track 4 (`COMMERCIAL` & `FUTURE`):** `SYSTEM_ADMIN` + Support Bundle komprehensif (`INV-DOM20-003`), Developer Control Center Rp0 (`ADD-023`, `DR-V2-022`), *code signing* & auto-updater (`DR-V2-023`), isolasi multi-tenant, Pareto & Last Pareto lanjutan (`DR-V2-027`, `GAP-V2-016A`), serta Multi-Outlet & transfer stok (`DOM-07`, `DR-V2-028`, `GAP-V2-016B`).

## 15. Risk Register

| Risk ID | Risiko / Pemicu | Dampak | Mitigasi & Pemilik |
| --- | --- | --- | --- |
| `RSK-RM-01` | `GAP-V2-001` (selisih harga UI/BE) tidak ditutup sebelum demo/produksi | Tagihan kasir tidak cocok dengan SQLite | Nonaktifkan promo/poin UI + regression test wajib (David, Syafroni, Rahmat) |
| `RSK-RM-02` | `VAL-03` (ekspor RitelTeam) atau `VAL-08` terlambat | Migrasi `50.000` SKU gagal sebelum langganan lama habis | Minta sampel resmi segera; siapkan Plan B `NO-GO` (Pengelola, David) |
| `RSK-RM-03` | `VAL-04` (hardware fisik) & power-off gagal atau belum diuji | Printer/scanner/drawer macet saat operasional | Inventaris model & berita acara uji fisik wajib sebelum `M-PROD-GO` (Naazmi, Rahmat) |
| `RSK-RM-04` | `GAP-V2-004` & `GAP-V2-012` belum siap sebelum produksi | Data korup saat shutdown atau tak bisa pulih saat PC rusak | Wajibkan `V2-WP-053` + `FR-077/107/110` + `NFR-13` sebelum produksi (David, Rahmat, Naazmi) |
| `RSK-RM-05` | Kapasitas 4 mahasiswa tidak mencukupi seluruh 103 fitur | Kualitas turun / keterlambatan | Batasi WIP, pilah `Day-One` vs `Conditional`, alokasi realistis di `C-03` (David) |
| `RSK-RM-06` | Perubahan ToS / kuota layanan gratis Rp0 atau biaya *code signing* | DCC atau distribusi komersial terhambat | Verifikasi ToS & biaya sebelum `M-COMM`; kasir offline tidak bergantung cloud (David, Rahmat) |

## 16. Change Control

Setiap perubahan scope, fase, atau target tanggal wajib melalui review koordinator (dan persetujuan tertulis pengelola bila menyentuh SOP/hari-1/cutover), lalu disinkronkan ke [`DECISIONS.md`](DECISIONS.md), `TASKS.md` (`B-10`), [`PROGRESS.md`](../../../../PROGRESS.md), dan tracker eksternal `HAHAHA` pada tahap `C-05` (*read-only preview* lebih dulu).

### 16.1 Disposisi Isi `ROADMAP.md` Aktif `v0.1.1` (§1–§17)

| Bagian `ROADMAP.md` `v0.1.1` | Isi Utama `v0.1.1` | Disposisi | Padanan di Draf `0.2.0-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.1.1`, baseline `a30b184` | **Diganti draf ini** | §1 Document Control | Versi diperbarui ke `0.2.0-DRAFT`, baseline `01b3e0a`/`09d990f`. |
| §2 Purpose and Scope | Tujuan & lingkup roadmap awal | **Diganti draf ini** | §3 & §4 | Diperluas dengan 4 jalur rilis (Demo, Production, Post-Launch, Commercial/Future). |
| §3 Roadmap Principles | Prinsip integritas & prioritas | **Diganti draf ini** | §3 Active Planning Assumptions | Ditambah keputusan koordinator §11.5 & batas Rp0. |
| §4 Current Position | Snapshot PR #59 & daftar temuan awal | **Diganti draf ini** | §2 Historical Roadmap | Status PR #59 & jadwal November ditandai historis; snapshot terbaru memakai A-03/A-04. |
| §5 Development Phases | 11 fase `PH-00`–`PH-10` | **Diganti draf ini** | §6 Phase Map | Seluruh `PH-00`–`PH-10` dipertahankan dan diselaraskan dengan temuan B-01–B-08. |
| §6 Phase Entry and Exit Criteria | Gate `G00`–`G10` | **Diganti draf ini** | §7 Milestone Entry/Exit Criteria | `G00`–`G10` dipertahankan & dipetakan ke 6 milestone rilis. |
| §7 Dependency Graph | Diagram alir fase `PH-00`–`PH-10` | **Dipertahankan** (dialihkan ke C-02) | §10 Candidate Critical Path | Alur fase dasar dipertahankan; DAG formal tingkat WP diserahkan ke `C-02`. |
| §8 Parallel Workstreams | 4 stream & aturan decision ticket | **Diganti draf ini** | §8 & §12 | Diperbarui dengan aturan branch paralel `AGENTS.md` §16.F & WP independen. |
| §9 Timeline and Milestones | Rentang tanggal 3 Des 2026–Jan 2027 | **Diganti draf ini** | §2 & §9 | Rentang Desember lampau ditandai historis; diganti timeline keputusan/validasi kandidat. |
| §10 Team Capacity and Responsibilities | 4 anggota & ilustrasi 10–15 jam/minggu | **Diganti draf ini** | §11 Team Capacity Assumptions | Dipertahankan sebagai ilustrasi non-komitmen; alokasi final ke `C-03`. |
| §11 Git and Release Strategy | Strategi branch, PR, sandbox | **Dipertahankan** | §16 & `AGENTS.md` §11/§16 | Aturan Git/PR/sandbox dipertahankan bersama tata kelola Batch H di `AGENTS.md`. |
| §12 Development Tracker Strategy | Struktur `HAHAHA` (`ROADMAP & TASK V2`, `PROMPT AI V2`) & 41 `TASK-*` | **Dipertahankan** | §8 & §16 | Pemetaan `41` `TASK-*` & skema kolom `HAHAHA` dipertahankan untuk eksekusi `C-05`. |
| §13 Risks and Contingency Plans | 12 risiko & Skenario A/B/C | **Diganti draf ini** | §13 & §15 | Diperbarui dengan risiko audit A-03/A-04 & opsi fallback Plan B1/B2. |
| §14 Go-live Strategy | 7 langkah go-live & rollback pasca-cutover | **Dipertahankan** | §7 & §13 | 7 langkah go-live & larangan restore buta dipertahankan utuh saat integrasi. |
| §15 Deferred Work | Daftar fitur ditunda | **Diganti draf ini** | §14 Commercial and Future Roadmap | Dipisah tegas antara `POST-LAUNCH`, `COMMERCIAL`, dan `FUTURE`. |
| §16 References | Metadata sumber & link `HAHAHA` | **Dipertahankan** | §1 & §16 | Rujukan historis & link tracker dipertahankan saat integrasi. |
| §17 Revision History | Riwayat `0.1.0` & `0.1.1` | **Dipertahankan** (ditambah `0.2.0-DRAFT`) | §18 Revision History | Seluruh baris riwayat lama dipertahankan utuh di §18. |

*(Ringkasan disposisi `v0.1.1`: `6` bagian **Dipertahankan**, `11` bagian **Diganti draf ini**, dan `0` bagian **Dibuang**.)*

## 17. Quality Gate

### 17.1 Acceptance Criteria Paket `B-09`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-09-AC-01` | Historical timeline not mislabeled current. | §2 pisahkan jadwal Nov/Des 2026 sebagai `HISTORICAL`. | §2 memisahkan MVP Nov 2026, `PR #59`, & Demo 14 Des (`CONDITIONAL`) dari rencana aktif. | PASS |
| `B-09-AC-02` | All phases have measurable exit criteria, dependencies and owners. | §6 (`PH-00..10`) & §7 (`G00..10` + 6 milestone). | §6 & §7 memuat dependensi, exit criteria terukur, dan pemilik gate untuk semua fase. | PASS |
| `B-09-AC-03` | Demo is sandbox and not production approval; production remains conditional on evidence. | §4 & §7 memisahkan Track 1 Demo vs Track 2 Production. | §4 & §7 menegaskan Demo (`CONDITIONAL`) bukan izin produksi (`FAIL` sampai bukti lengkap). | PASS |
| `B-09-AC-04` | Critical gaps and migration/hardware/business validation appear before cutover. | §9 & §10 menempatkan `GAP-V2-001/004/012`, `GAP-083`, `VAL-03/04`, `BIZ` sebelum `M-PROD-GO`. | §9 & §10 memblokir `M-PROD-GO` sampai gap kritis, migrasi 100%, uji fisik, & `BIZ` lulus. | PASS |
| `B-09-AC-05` | No invented capacity, deadlines or completed status. | §9, §11, §12 melabeli kapasitas/deadline sebagai `CANDIDATE`/belum diukur. | §11 menyatakan kapasitas belum diukur; §9 tidak mengarang tanggal pengelola; status A-03/WP dijaga. | PASS |
| `B-09-AC-06` | WP and milestone crosswalk preserves old IDs; `C-02`/`C-03` owns final scheduling. | §8 pertahankan 52 WP + 4 kandidat + 41 `TASK-*`; serahkan DAG/alokasi ke `C-02`/`C-03`. | §8 mempertahankan `V2-WP-001..052`, `053..056`, & `TASK-001..041`; §10/§11 merujuk `C-02`/`C-03`. | PASS |
| `B-09-AC-07` | Post-launch/commercial capabilities remain in roadmap without hidden scope reduction. | §4, §5, & §14 mempertahankan `POST-LAUNCH`, `COMMERCIAL`, & `FUTURE`. | §5 (201 `INV`) & §14 mempertahankan DCC, Support Bundle penuh, updater, Pareto, & multi-outlet. | PASS |

### 17.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 18 bagian berurutan | Skrip PowerShell | 18 heading `##` berurutan sesuai struktur wajib B-09 | PASS |
| `QG-02` | Tabel Markdown & disposisi `v0.1.1` | Skrip PowerShell | Seluruh tabel valid (`0` mismatch); `17` baris disposisi §1–§17 `v0.1.1` di §16.1 | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | Tautan lokal valid (`0` broken); `0` file terlacak berubah (`ROADMAP.md` `v0.1.1` utuh) | PASS |
| `QG-04` | Data sensitif & uji aplikasi | Inspeksi teks & scope | 0 secret/PII; tidak ada klaim status selesai baru | PASS |

## 18. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | 2026-12-03 | Draft awal 11 fase (`PH-00`–`PH-10`), gate, dependensi, kapasitas sementara, strategi Git, tracker V2, dan skenario go-live. | `HISTORICAL` |
| `0.1.1` | 2026-12-03 | Revisi terkoordinasi; dokumen aktif saat ini di `docs/product/ROADMAP.md`. | `DRAFT` (dokumen aktif) |
| `0.2.0-DRAFT` | 2026-12-14 | Draf paket `B-09`: pemisahan jadwal historis vs 4 track rilis, matriks 201 `INV` A-04, milestone & §11.5 wajib hari-1, Plan B cutover, disposisi `v0.1.1` §16.1, & quality gate. | `DRAFT` — menunggu review koordinator |
| `0.2.0-DRAFT+WP052` | 2026-12-26 | Catatan kerangka evaluasi pascarilis `V2-WP-052` (`V2-TASK-200`, `ADD-019`, `GAP-V2-016A`) untuk produk umum: disusun tanpa klaim metrik pascarilis (`GO` & `V2-WP-051` belum terpenuhi) dan menjaga analitik komersial terpisah dari Hari-1. | `SEBAGIAN` — fitur nonaktif |
