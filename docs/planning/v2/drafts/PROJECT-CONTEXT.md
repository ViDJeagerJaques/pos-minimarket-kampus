# PROJECT-CONTEXT — SAM Mart POS V2

> **Draf paket `B-01` — bukan dokumen aktif.** Berkas ini disusun dari sumber aktual pada `master` `01b3e0a` dan belum direview. Dokumen aktif tetap [`PROJECT-CONTEXT.md`](../../../../PROJECT-CONTEXT.md) v0.1.1 sampai koordinator menyetujui integrasi. Draf ini bukan spesifikasi implementasi, matriks hak akses, hasil audit baru, maupun persetujuan go-live.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Project Context — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.0-DRAFT` — kandidat pengganti `PROJECT-CONTEXT.md` v0.1.1 |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi produksi |
| Last Updated | 2026-12-12 |
| Document Owner | Project Coordinator (David) |
| Paket | `B-01` — Master Prompt Library v2.0; prasyarat `A-04` (diterima bersyarat untuk perencanaan) |
| Disusun oleh | AI agent (sesi ZCode) atas penugasan pengguna 2026-12-12; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/PROJECT-CONTEXT.md` |
| Lokasi target | Root repository `PROJECT-CONTEXT.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Snapshot dokumen 3 Desember | `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` |
| Status pengerjaan paket | Lihat [Quality Gate](#18-quality-gate) dan laporan [`B-01.md`](../../../laporan/B-01.md) |

Tautan pada draf ini bersifat relatif terhadap lokasi draf. Saat integrasi ke root, seluruh tautan wajib di-dasar ulang oleh koordinator.

### 1.1 Klasifikasi isi

| Label | Makna |
| --- | --- |
| `HISTORICAL` | Fakta, keputusan, atau target masa lalu. Tetap tercatat beserta tanggal atau SHA dan tidak otomatis menjadi target aktif. |
| `VERIFIED-B01` | Diverifikasi langsung pada sesi B-01 memakai `git` atau parser terhadap sumber di HEAD `01b3e0a`. Bukan pengujian aplikasi. |
| `REPORTED` | Laporan koordinator, narasumber, atau dokumen sumber yang belum diverifikasi ulang. |
| `CANDIDATE` | Kandidat perencanaan (prioritas, target rilis, angka, jadwal, kriteria) yang belum disahkan. Setara `PROPOSED` pada dokumen sumber. |
| `PENDING` | Menunggu keputusan pengelola, review teknis, atau bukti. |
| `NOT RUN` | Pengujian atau verifikasi belum dijalankan. |

### 1.2 Lima dimensi status yang tidak boleh dicampur

| Dimensi | Nilai yang dipakai | Sumber |
| --- | --- | --- |
| Status implementasi (snapshot A-03) | `IMPLEMENTED VERIFIED`, `IMPLEMENTED REPORTED`, `PARTIAL`, `NOT IMPLEMENTED CONFIRMED`, `CONFLICT`, `PLANNED`, `UNKNOWN`, `NOT APPLICABLE` | A-03 §7, §10.1 |
| Tingkat verifikasi | `RUNTIME VERIFIED`, `STATIC VERIFIED`, `NOT RUN`, `BLOCKED`, `NOT APPLICABLE` | A-03 §7 |
| Persetujuan keputusan | `ACCEPTED`, `PROPOSED`, `PENDING`, `SUPERSEDED`, `REJECTED` (untuk `DEC-*`); `HISTORICAL ACCEPTED`, `COORDINATOR APPROVED FOR PLANNING`, `RECOMMENDED`, `PENDING BUSINESS APPROVAL`, `PENDING TECHNICAL REVIEW`, `BLOCKED` (untuk `DR-V2-*`) | DECISIONS v0.2.3 §2; A-04 §4.1 |
| Readiness paket kerja | `READY`, `CONDITIONAL`, `BLOCKED`, `DEFERRED` | TASKS v0.4.0 §2 |
| Status pengerjaan | `NOT STARTED`, `IN PROGRESS`, `PARTIAL`, `BLOCKED`, `REVIEW`, `CHANGES REQUESTED`, `DONE`, `DEFERRED` | AGENTS.md §16.E |

Kelulusan tes, persetujuan koordinator, readiness `READY`, dan keberadaan kode tidak saling menggantikan. Tidak satu pun di antaranya berarti persetujuan bisnis pengelola.

### 1.3 Singkatan sumber

| Singkatan | Dokumen | Versi |
| --- | --- | --- |
| A-01 | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | 0.1.1 |
| A-02 | [`FEATURE-INVENTORY.md`](../baseline/FEATURE-INVENTORY.md) | 0.1.0 |
| A-03 | [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) | 0.2.0 |
| A-04 | [`DECISION-REGISTER.md`](../baseline/DECISION-REGISTER.md) | 0.1.1 |
| PC v0.1.1 | [`PROJECT-CONTEXT.md`](../../../../PROJECT-CONTEXT.md) (dokumen aktif yang akan digantikan) | 0.1.1 |
| CTX v0.1.0 | [`CONTEXT.md`](../../../../CONTEXT.md) | 0.1.0 |

Rincian versi, cakupan baca, dan keterbatasan tiap sumber ada pada [Lampiran B](#lampiran-b-source-register).

## 2. Executive Summary

- **Apa proyek ini.** SAM Mart POS adalah peningkatan atas aplikasi kasir dan inventaris desktop Windows yang sudah ada, bukan pembangunan ulang. Targetnya satu PC kasir dengan dua shift berurutan, offline-first, SQLite lokal, dan target langganan perangkat lunak Rp0 dalam batas layanan gratis (DEC-002, DEC-003, DEC-004, DEC-008).
- **Kondisi kode (`HISTORICAL`, audit A-03 pada SHA `09d990f`).** Dari 201 kemampuan kanonis: 19 `IMPLEMENTED VERIFIED`, 67 `PARTIAL`, 102 `NOT IMPLEMENTED CONFIRMED`, 8 `CONFLICT`, 2 `PLANNED`, 2 `UNKNOWN`, 1 `NOT APPLICABLE`. Suite terisolasi 509/509 lulus (8 desktop, 218 backend, 283 frontend). Angka ini bukan hasil uji baru dan bukan bukti siap produksi (A-03 §10.1, §23).
- **Empat masalah yang tetap terbuka.** `GAP-V2-001` (harga UI kasir vs backend), `GAP-V2-004` (penutupan aplikasi tanpa pengaman), `GAP-V2-012` (BCP/DRP, backup eksternal, teknisi cadangan), dan `GAP-083` (race condition ekspor Excel) belum ditutup sampai ada bukti remediasi (A-04 §17.2).
- **Konteks bisnis belum disahkan.** Seluruh 25 `BIZ-01..25`, 9 `VAL-01..09`, dan 27 `U-01..27` berstatus `PENDING VALIDATION`. Omzet sekitar Rp900 juta hanya laporan koordinator tanpa periode dan dokumen pembukuan (A-02 §2; A-04 §28.2).
- **Arah V2 (`CANDIDATE`).** Cakupan perencanaan meliputi 20 domain dengan 201 `INV`, 30 `ADD-001..030`, 103 `FEAT`, dan 24 `DEMO`. Arah perencanaan: empat role desktop (`SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`) dan dua profil online read-only (Manajer, Owner). Role aktual di kode tetap `ADMIN` dan `CASHIER`.
- **Batas rilis (`HISTORICAL` pada audit).** Demo Ready `CONDITIONAL` (target 14 Desember 2026), Production Ready `FAIL` (target Januari 2027 bersyarat), Commercial Ready `FAIL`. Disposisi 201 `INV` (12 demo wajib, 6 opsional, 81 kandidat hari pertama, 66 kondisional, 3 pasca-rilis, 10 komersial, 18 masa depan, 5 belum diputuskan) adalah kandidat, bukan 81 task baru atau scope final.
- **Perubahan utama terhadap PC v0.1.1.** Backend aktual adalah `node:http`, bukan Express. Arah tiga role desktop menjadi empat role sebagai arah perencanaan. Observasi RitelTeam tanggal 4 dan 7 Desember 2026 dilaporkan telah dilakukan. Sepuluh modul target dipetakan ke 20 domain. Status implementasi per kemampuan kini tersedia. Crosswalk lengkap ada di [Lampiran A](#lampiran-a-crosswalk-terhadap-project-contextmd-v011).
- **Batas dokumen.** Dokumen ini merangkum dan menghubungkan sumber. Dokumen ini tidak menutup gap, tidak menyetujui aturan bisnis, tidak mengubah status paket kerja, dan tidak mengubah dokumen lain.

## 3. Project Background and Timeline

### 3.1 Latar belakang

SAM Mart UMRI dilaporkan menggunakan RitelTeam POS dengan langganan yang dilaporkan berakhir pada Desember 2026; tanggal pastinya belum dikonfirmasi (`REPORTED`; CTX v0.1.0 §2; `VAL-08`). PRD v0.4.0 §2 mencatat sistem lama dilaporkan digunakan melalui browser dan membutuhkan internet (`REPORTED`). Tim mengembangkan alternatif mandiri untuk mengurangi ketergantungan langganan, menyesuaikan alur kerja dengan kebutuhan toko, dan mempertahankan kendali data (`REPORTED`; PC v0.1.1 §4).

Kebutuhan berkembang dalam tiga gelombang: (1) kebutuhan awal dari notulen (satu aplikasi, dua role, kasir dan inventaris); (2) hasil demo 28 November 2026 yang membuka 24 kebutuhan tambahan (`DEMO-01..24`); (3) hasil observasi RitelTeam 4 dan 7 Desember 2026 yang menghasilkan 86 temuan (`F`), 44 notulensi (`NOT`), dan 30 kebutuhan tambahan (`ADD`). Gelombang kedua dan ketiga adalah laporan dan ringkasan, bukan pengesahan SOP (A-01 §2, §21).

### 3.2 Tiga lapis konteks yang harus dibedakan

| Lapis | Isi | Status |
| --- | --- | --- |
| A. Konteks awal MVP (November 2026) | Satu aplikasi, dua role (`ADMIN`, `CASHIER`), satu PC kasir, tunai dan QRIS manual, offline-first, rencana rilis 14 hari dengan target cutover 25 November 2026. | `HISTORICAL`. Sebagian keputusan tetap `ACCEPTED` (DEC-001..008, DEC-016, sebagian DEC-023); jadwal sudah terlewat dan bukan jadwal aktif. |
| B. Kondisi aktual audit (SHA `09d990f`) | Status implementasi 201 `INV`, 509/509 tes terisolasi, 16 `GAP-V2` baru, dan tiga gap kritis. | `HISTORICAL` pada SHA audit. Tidak ada audit ulang pada HEAD `01b3e0a`. |
| C. Rencana V2 (Batch A sampai D) | 20 domain, 30 `ADD`, 30 `DR-V2-*`, empat role desktop, dua profil online, gate Demo, Produksi, dan Komersial. | `CANDIDATE` dan `PENDING`. Bukan izin operasional pengelola. |

### 3.3 Timeline

| Tanggal | Peristiwa | Sumber | Status |
| --- | --- | --- | --- |
| Awal November 2026 | Identifikasi kebutuhan pengganti aplikasi lama, pembentukan tim, penyusunan MVP, PRD, arsitektur, database, otorisasi, dan tugas. | PC v0.1.1 §5 | `REPORTED` |
| 9 November 2026 | Diskusi rancangan: satu aplikasi, dua role, target desktop, shift tidak otomatis tertutup. | CTX v0.1.0 §15.1 | `TEAM_DECISION` pada dokumen sumber |
| 11 November 2026 | Koordinator memilih QRIS manual (DEC-016). Rencana 14 hari dengan target 25 November 2026. | DECISIONS v0.2.3 §11, §13 | `HISTORICAL`. Target cutover terlewat; QRIS manual `ACCEPTED` sebagai keputusan tim, SOP `PENDING`. |
| Pertengahan–akhir November 2026 | Pengembangan Electron, React, Node.js, SQLite, modul Admin dan Kasir, spreadsheet, backup/restore, redesign, dan isolasi sandbox. | PC v0.1.1 §5 | `REPORTED`; didukung PR #59, bukan bukti uji ulang. |
| 25 November 2026 | Catatan implementasi sandbox dan redesign. Persetujuan visual Admin, Kasir, dan Login. | DECISIONS v0.2.3 §16 | Isolasi dan distribusi sandbox tetap `PROPOSED`. |
| 28 November 2026 | Demo kepada pengelola dilaporkan berjalan lancar; muncul 24 kebutuhan tambahan. | PC v0.1.1 §5; PRD v0.4.0 §2; A-02 §23 | `REPORTED`. Notulen dan persetujuan pengelola belum diperiksa. |
| 30 November 2026 (03:44:55 UTC) | PR #59 digabung (`a30b184`). PR mencatat 507/507 dan membatasi kesiapan pada demo. | `git log`; PC v0.1.1 §5 | Merge `VERIFIED-B01`; hasil tes `HISTORICAL`. Eksperimen LAN tidak dilanjutkan (`REPORTED`). |
| 1–4 Desember 2026 | Pembahasan kebutuhan tambahan, tiga role desktop, monitoring online, Looker Studio. Dokumen draft disusul pada 3–4 Desember, termasuk PC v0.1.1. | PC v0.1.1 §5, §16; PRD v0.4.0 §1; HANDOVER §13 | Arah koordinator pada tingkat perencanaan. |
| 3–5 Desember 2026 | PR #60 (`d9db43b`, V2-WP-001) dan PR #61 (`09d990f`, template laporan non-coding) digabung. | `git log` | `VERIFIED-B01`. Laporan formal `V2-WP-001` belum tersedia di `docs/laporan/` (PROGRESS.md §7). |
| 4 Desember 2026 | Observasi tahap pertama RitelTeam: 14 foto dan catatan identitas member. | A-01 §6 | `REPORTED`. Foto asli tidak diverifikasi (`U-01`, `U-26`). |
| 7 Desember 2026 | Observasi tahap kedua: 99 ID penerimaan. | A-01 §6 | `REPORTED`. Pada 3 Desember observasi ini masih rencana (ROADMAP v0.1.1 §9; PRD v0.4.0 §13). |
| 8 Desember 2026 | Konsolidasi Batch A (A-01 sampai A-04) di luar repo. Audit A-03 pada SHA `09d990f`. Batch H (H-01 sampai H-08). PR #62 (`487839e`, 13:35:28 UTC) dan PR #63 (`01b3e0a`) digabung. | `git log`; A-04 §31; BATCH-H.md | Merge `VERIFIED-B01`. Isi Batch A `DRAFT`, diterima bersyarat untuk perencanaan. |
| 12 Desember 2026 | Draf B-01 disusun pada HEAD `01b3e0a`. | Laporan B-01 | `IN PROGRESS` |
| 14 Desember 2026 | Target demo sandbox. | A-04 §23; A-03 §31.1 | `CANDIDATE`. Demo Ready `CONDITIONAL` pada audit. |
| Desember 2026 | Akhir langganan sistem lama dilaporkan. | CTX v0.1.0 §2 | `REPORTED`. Tanggal pasti `PENDING` (`VAL-08`). |
| Januari 2027 | Target go-live bersyarat. | A-04 §23; ROADMAP v0.1.1 §9 | `CANDIDATE`. Production Ready `FAIL` pada audit. Tanggal resmi ditentukan pengelola (`BIZ-23`). |

Waktu commit di atas mengikuti `git log` mesin kerja (UTC+7) dan bertepatan dengan 03:44:55 UTC (PR #59) serta 13:35:28 UTC (PR #62) yang dicatat pada sumber.

### 3.4 Pergeseran baseline (`U-25`)

| SHA | Peran | Dampak |
| --- | --- | --- |
| `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` | Snapshot merge PR #59; dirujuk PC v0.1.1, PRD v0.4.0, ROADMAP v0.1.1, HANDOVER, dan TASKS v0.4.0. | Status implementasi pada dokumen 3 Desember bersifat historis. |
| `09d990f56f157328da40327a3cff90b8c2cf4bc2` | Baseline audit A-01 sampai A-04. | Semua angka A-03 terikat pada SHA ini. |
| `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` | HEAD saat B-01 disusun. | Beda dua commit dokumentasi dari SHA audit. |

`git diff --stat 09d990f..01b3e0a` menunjukkan 37 berkas berubah (+9.609 baris, −4 baris): AGENTS.md, PROGRESS.md, HANDOVER.md, laporan, template, dan `docs/planning/v2/`. Tidak ada berkas di `backend/`, `frontend/`, `desktop/`, `shared/`, atau `scripts/` yang berubah (`VERIFIED-B01`). Karena itu temuan A-03 tetap menggambarkan kode pada HEAD, tetapi tetap sebagai snapshot historis, bukan hasil audit ulang.

### 3.5 Keputusan historis (`DEC-001..023`)

Keputusan berikut adalah keputusan tim pada dokumen v0.2.3 (`HISTORICAL`). Status `ACCEPTED` berlaku sebatas cakupan entrinya dan tidak berarti persetujuan pengelola. Kolom disposisi berasal dari A-04 §5.1 dan §19.1.

| ID | Keputusan | Status historis | Disposisi A-04 |
| --- | --- | --- | --- |
| DEC-001 | Satu aplikasi dan dua role awal | `ACCEPTED` | Dipertahankan. Perluasan ke empat role adalah arah V2. |
| DEC-002 | Satu PC kasir untuk MVP | `ACCEPTED` | Dipertahankan (DR-V2-028). |
| DEC-003 | Local-first dan transaksi offline | `ACCEPTED` | Dipertahankan (DR-V2-002). |
| DEC-004 | SQLite sebagai database operasional lokal | `ACCEPTED` | Dipertahankan (DR-V2-003). |
| DEC-005 | Target distribusi desktop Windows | `ACCEPTED` | Dipertahankan (DR-V2-002). |
| DEC-006 | Gangguan sesi atau aplikasi mempertahankan shift | `ACCEPTED` | Dipertahankan. |
| DEC-007 | Penjualan dan mutasi stok konsisten | `ACCEPTED` | Dipertahankan (DR-V2-003). |
| DEC-008 | Satu repositori dan target biaya perangkat lunak Rp0 | `ACCEPTED` | Dipertahankan. |
| DEC-009 | Modul Kasir dan Admin/Inventaris | `PROPOSED` | Rekonsiliasi generik; belum ada `DR-V2` spesifik. |
| DEC-010 | Stack frontend dan backend lokal | `PROPOSED` | Direkonsiliasi melalui DR-V2-001: kode aktual memakai `node:http`. |
| DEC-011 | Electron sebagai kandidat desktop wrapper | `PROPOSED` | Direkonsiliasi melalui DR-V2-002. |
| DEC-012 | Satu shift aktif dan tutup eksplisit | `PROPOSED` | Direkonsiliasi melalui DR-V2-018. |
| DEC-013 | Identitas checkout, pemulihan, dan cetak pascacommit | `PROPOSED` | Rekonsiliasi generik ke register `DR-V2` dan `BIZ`. |
| DEC-014 | Kontrol backend dan izin per operasi | `PROPOSED` | Rekonsiliasi generik; belum ada `DR-V2` spesifik. |
| DEC-015 | Backup lokal dan uji restore | `PROPOSED` | Direkonsiliasi melalui DR-V2-024. |
| DEC-016 | Metode pembayaran dan prosedur setoran | `ACCEPTED` (pilihan QRIS manual); SOP `PENDING` | Pilihan QRIS manual terverifikasi di kode. SOP dan EDC menunggu persetujuan (DR-V2-017). |
| DEC-017 | Retur, void, refund, dan member kredit | `PROPOSED` | Direkonsiliasi melalui DR-V2-015 dan DR-V2-016. |
| DEC-018 | Kebijakan stok, penerimaan, dan filter laporan | `PROPOSED` | Direkonsiliasi melalui DR-V2-013. |
| DEC-019 | Supervisor, akses lintas perangkat, dan kiosk | `PENDING` | Rekonsiliasi generik; belum ada `DR-V2` spesifik. |
| DEC-020 | Supabase sebagai kandidat cloud fase lanjutan | `PROPOSED` | Belum direkonsiliasi dengan arah Sheets dan Looker Studio (`CF-02`). |
| DEC-021 | Pilot dan perpindahan dari sistem lama | `PROPOSED` | Direkonsiliasi melalui DR-V2-029. |
| DEC-022 | Chrome sebagai pengalaman pengguna yang dituju | `SUPERSEDED` | Digantikan desktop Windows (DEC-005, DEC-011). |
| DEC-023 | Pembayaran digital dan e-wallet | `ACCEPTED` (QRIS otomatis ditunda); lainnya `PENDING` | Penundaan QRIS otomatis terverifikasi di kode. SOP menunggu persetujuan (DR-V2-017). |

### 3.6 Arah koordinator dan posisinya sekarang

Arah berikut disepakati koordinator pada tingkat perencanaan (PC v0.1.1 §16). Kolom terakhir menunjukkan posisi pada sumber aktual.

| Arah | Status 3 Desember 2026 | Posisi pada sumber aktual |
| --- | --- | --- |
| Tiga role desktop: Admin, Kasir, Kru Stok | `CONFIRMED` tingkat koordinator | Historis. Arah perencanaan menjadi empat role dengan tambahan `SYSTEM_ADMIN` (`CH-A02-02`; DR-V2-019). Persetujuan pengelola `PENDING` (`BIZ-21`, `BIZ-24`). |
| Dua profil online read-only: Manajer dan Owner | `CONFIRMED` tingkat koordinator | Dipertahankan (`CT-04`; DR-V2-021). Akses tulis ditolak. |
| Looker Studio sebagai monitoring awal | `CONFIRMED` tingkat koordinator | Kandidat perencanaan. PoC belum terverifikasi. DEC-020 belum direkonsiliasi. |
| Penghentian eksperimen LAN | `CONFIRMED` tingkat koordinator | Dipertahankan (DEC-002; DR-V2-028). |
| Target biaya layanan perangkat lunak Rp0 | `CONFIRMED` tingkat koordinator | Dipertahankan (DEC-008). ToS dan kuota `UNKNOWN`. |
| Penggunaan kembali desain existing | `CONFIRMED` tingkat koordinator | Dipertahankan (prinsip bukan greenfield). |
| Apps Script custom dashboard | `DEFERRED` | Tetap `DEFERRED ACTIVATION` (`INV-DOM17-011`). |
| Telegram Bot dan Drive backup terenkripsi | `PROPOSED` | Tetap `PROPOSED` (`INV-DOM17-008`, `INV-DOM16-008`); evaluasi kelayakan dibuka pada `V2-WP-044` (25 Des 2026) untuk produk umum tanpa implementasi/aktivasi (`BIZ-21` tetap `PENDING`). |
| Persetujuan jarak jauh | `DEFERRED` | Tetap ditahan (`CT-04`; `V2-WP-056`). |
| Observasi 7 Desember dan go-live Januari | `PROPOSED` | Observasi dilaporkan pada 4 dan 7 Desember. Go-live Januari tetap target bersyarat. |

## 4. Problem Statement

### 4.1 Masalah bisnis

1. **Ketergantungan pada sistem berlangganan.** Langganan dilaporkan berakhir Desember 2026 tanpa tanggal pasti dan tanpa kepastian perpanjangan (`VAL-08`). Tidak ada prosedur resmi untuk masa transisi.
2. **Ketergantungan internet sistem lama.** Sistem lama dilaporkan berbasis browser dan membutuhkan internet (`REPORTED`; PRD v0.4.0 §2). Kasir kampus membutuhkan jalur lokal.
3. **Cakupan aplikasi lama melampaui MVP.** Observasi melaporkan pembelian tempo, retur berbasis faktur, multi-satuan, histori harga, kredit member, opname, kartu stok, Pareto, dan rekonsiliasi kas (A-01 §2). Kebutuhan yang wajib pada hari pertama belum dipisahkan dari yang boleh diaktifkan belakangan.
4. **Kendali data dan keberlanjutan.** Tim ingin mempertahankan kendali data, biaya langganan Rp0, dan kemampuan memelihara aplikasi sendiri (PC v0.1.1 §4, §8).

### 4.2 Masalah teknis menuju produksi

| Masalah | Bukti (`HISTORICAL`, A-03) | Dampak |
| --- | --- | --- |
| Selisih harga antarmuka kasir dan backend | `GAP-V2-001`: promo demo, diskon baris, dan poin di `localStorage` diabaikan backend checkout. | Kasir dan pembeli bisa melihat total yang berbeda dari yang tersimpan. |
| Penutupan aplikasi memutus proses kritis | `GAP-V2-004`: `before-quit` langsung mematikan backend tanpa pengaman. | Transaksi, penerimaan, penutupan shift, atau sinkronisasi bisa terpotong. |
| Kesiapan kontinuitas belum ada | `GAP-V2-012`: belum ada BCP/DRP, backup eksternal terjadwal, restore operasional, dan teknisi cadangan. | Kehilangan data atau berhentinya operasi saat PC, daya, atau orang tidak tersedia. |
| Race condition ekspor Excel | `GAP-083`: pemeriksaan kepemilikan berkas terpisah dari penggantian nama. | Berkas spreadsheet lain bisa tertimpa. |
| Asumsi satu pembayaran per transaksi | `GAP-V2-003`: query `LIMIT 1` dan `MIN(id)`. | Pembayaran kedua hilang dari struk dan laporan bila split payment diaktifkan. |
| Skalabilitas katalog dan laporan | `GAP-V2-002`: katalog dimuat seluruhnya, laporan dibatasi 100 transaksi. | Antarmuka lambat dan ringkasan terpotong pada katalog besar. |

### 4.3 Batas rumusan masalah

- Jumlah omzet, volume transaksi, jumlah SKU, dan jumlah pelanggan tidak diverifikasi. Kapasitas 50.000 produk adalah target operasional kandidat (A-03 §22).
- Tidak ada KPI, survei, atau baseline kepuasan pengguna yang terukur. Indikator pada §5 adalah kandidat.
- Kebutuhan hari pertama (misalnya retur dan kredit member) belum diputuskan pengelola (`VAL-02`).

## 5. Goals and Non-goals

### 5.1 Tujuan

| ID | Tujuan | Sumber |
| --- | --- | --- |
| G-01 | Menjaga ketergantungan biaya langganan aplikasi kasir tetap Rp0 dalam batas layanan gratis. | DEC-008; PC v0.1.1 §8 |
| G-02 | Menyediakan alur kerja sesuai kebutuhan SAM Mart dengan transaksi lokal tetap berjalan saat internet terputus. | DEC-003; PRD v0.4.0 §2 |
| G-03 | Menjaga akurasi penjualan, pembayaran, persediaan, dan riwayat perubahan. | DEC-007; AGENTS.md §7 |
| G-04 | Mendukung pengelolaan barang, supplier, penerimaan, membership, piutang, dan keuangan operasional sesuai aturan yang disetujui. | PC v0.1.1 §8 |
| G-05 | Menyediakan monitoring online read-only yang terpisah dari jalur transaksi lokal. | PC v0.1.1 §12; `CT-04` |
| G-06 | Menyiapkan migrasi, pemulihan data, dokumentasi, dan pengujian untuk serah terima yang bertanggung jawab. | PC v0.1.1 §8 |

### 5.2 Indikator keberhasilan (`CANDIDATE`)

Indikator berikut diambil dari PRD v0.4.0 §2 dan PC v0.1.1 §22 sebagai kandidat. Tidak ada yang sudah tercapai atau disahkan.

- Tidak ada duplikasi penjualan, mutasi yatim, atau selisih rekonsiliasi pada fixture.
- Semua kriteria penerimaan scope wajib lulus dan direview.
- Tidak ada risiko kritis yang belum ditangani pada gate rilis.
- Backup, restore, dan installer pada PC tujuan terbukti.
- Operator menerima alur melalui UAT; pengelola memberi persetujuan go-live tertulis.
- Latensi checkout dan startup diukur pada PC nyata sebelum ditetapkan sebagai target. Tidak ada angka SLO yang ditetapkan.

### 5.3 Non-goals untuk fase awal

Non-goal berarti tidak dikerjakan pada fase awal, bukan dihapus dari inventaris. Sebagian tetap tercatat dengan label `POST-LAUNCH`, `COMMERCIAL`, atau `FUTURE`.

| Non-goal | Dasar | Posisi |
| --- | --- | --- |
| LAN, database terdistribusi, dan sinkronisasi multi-PC | DEC-002; DR-V2-028 | Ditolak untuk fase ini. |
| Akses tulis atau persetujuan jarak jauh, termasuk akses tulis Manajer | `CT-04`; BIZ-22; DR-V2-021 | `V2-WP-056` ditahan. |
| Integrasi API bank, QRIS otomatis, dan e-wallet | DEC-016, DEC-023 | Ditunda; menunggu validasi terpisah. |
| Membuka backend atau SQLite langsung ke internet | PC v0.1.1 §12; PRD v0.4.0 §4 | Di luar cakupan. |
| Dashboard kustom (Apps Script) selama Looker Studio mencukupi | FR-075; PC v0.1.1 §12 | `DEFERRED`. |
| Multi-outlet dan transfer stok antar-outlet | DOM-07; DR-V2-028 | `FUTURE`. |
| Backdoor, password universal, akun tersembunyi, dan hak teknis mengubah uang atau stok | A-04 §11 | Ditolak. |
| Akuntansi buku besar, split bill, dan remote execution | A-02 §3 | Split bill kandidat pasca-rilis; lainnya tidak termasuk. |
| Penggantian sistem lama hanya karena tanggal | BIZ-23; ROADMAP v0.1.1 §14 | Go-live berbasis gate. |

## 6. Stakeholder and Decision Authority

### 6.1 Peta pemangku kepentingan

| Pihak | Peran | Kepentingan utama | Batas |
| --- | --- | --- | --- |
| Pengelola SAM Mart UMRI | Pengambil keputusan bisnis | SOP toko, scope hari pertama, aturan uang, stok, pajak, kredit, perangkat, cutover, dan persetujuan go-live. | Persetujuan harus tertulis. Belum ada yang tercatat (A-04 §28.1). |
| Kasir | Aktor sistem (`CASHIER`) | Scan dan bayar cepat, shift sendiri, struk. | Tidak boleh mengelola master atau memberi persetujuan (PRD v0.4.0 §3). |
| Admin | Aktor sistem (`ADMIN`) | Master data, pengaturan, laporan, audit. | Tidak otomatis boleh checkout atau mengambil alih shift. |
| Kru stok | Aktor sistem (`STOCK_CREW`, usulan) | Penerimaan dan pekerjaan inventaris yang diizinkan. | Role belum aktif; ditolak sampai disahkan (PRD v0.4.0 §3). |
| Manajer | Profil online read-only | Data rinci sesuai grant. | Bukan role desktop; tidak ada akses tulis (`CT-04`). |
| Owner | Profil online read-only | Ringkasan agregat. | Bukan role desktop; tidak ada akses tulis. |
| Teknisi pemeliharaan | Aktor sistem (`SYSTEM_ADMIN`, kandidat) | Pemeliharaan teknis lokal, health, backup. | Bukan superuser; wajib audit; kredensial dapat dicabut (A-04 §11). |
| Pengembang tim (David, Syafroni, Rahmat, Naazmi) | Pelaksana dan reviewer teknis | Perubahan kode, dokumen, dan bukti uji. | Tidak menetapkan SOP sendiri (HANDOVER §2). |
| Supplier dan principal | Pihak eksternal | Faktur, tempo, retur pembelian, konsinyasi. | Bukan pengguna sistem. |
| Member | Subjek data | Identitas, kredit, alokasi, histori belanja. | Data pribadi wajib disamarkan (`F31`). |

### 6.2 Aktor sistem versus pengambil keputusan

- **Aktor sistem** adalah `ADMIN`, `CASHIER`, `STOCK_CREW` (usulan), `SYSTEM_ADMIN` (kandidat), serta profil Manajer dan Owner. Aktor adalah kandidat, bukan izin (A-02 §9).
- **Pengambil keputusan** adalah Pengelola (aturan bisnis dan go-live) dan koordinator beserta pemilik komponen (arah perencanaan, arsitektur, skema, dan review integrasi).
- Review teknis bukan pengesahan bisnis. Persetujuan koordinator pada arah perencanaan tidak menggantikan persetujuan pengelola (A-04 §4.1; PC v0.1.1 §16).

### 6.3 Matriks kewenangan pengesahan

| Pihak | Kewenangan | Register yang harus disahkan |
| --- | --- | --- |
| Pengelola SAM Mart UMRI | Aturan bisnis, SOP, hardware, cutover RitelTeam, dan persetujuan go-live. | `BIZ-01..25`, `VAL-01..08`, `DR-V2-009..019`, `DR-V2-021`, `DR-V2-024`, `DR-V2-026..029` |
| David (koordinator) | Sinkronisasi scope, arsitektur, skema database, dan review integrasi. | `DR-V2-001..030`, `REV-A02` dan `REV-A03`, rekonsiliasi 52 vs 56 WP |
| Rahmat (backend dan integrasi) | Kontrak backend, SQLite dan migrasi, checkout, keamanan, backup dan sinkronisasi. | `DR-V2-001`, `003`, `005..008`, `020`, `022..025`, `030` |
| Syafroni (frontend dan UI/UX) | UI kasir dan admin, pengaman penutupan, AutoSave, shortcut. | `DR-V2-004`, `006`, `008`, `017`, `025`, `026` |
| Naazmi (QA dan dokumentasi) | Verifikasi perangkat fisik, rencana uji keandalan, UAT, pilot, dan dokumentasi SOP. | `VAL-04`, `VAL-06`, 25 skenario keandalan, berita acara UAT dan pilot |

Sumber: A-04 §24. Tabel ini menggambarkan kewenangan yang diusulkan pada dokumen draf; belum ada tanda tangan tercatat.

## 7. AS-IS / TO-BE

### 7.1 AS-IS: RitelTeam POS (berbasis bukti)

**Dasar bukti.** 114 ID bukti (15 `OBS1`, 99 `OBS2`), 86 temuan (`F01..F86`), dan 44 notulensi (`NOT-001..044`). Foto asli, metadata, hash, narasumber, dan bukti runtime tidak tersedia (A-01 §21). Jumlah foto unik tidak ditetapkan. `OBS2-063` adalah referensi eksternal, bukan bukti fungsi aplikasi (A-01 §2). Semua isi bagian ini `REPORTED` dan `PENDING VALIDATION`.

**Ciri sistem lama yang dilaporkan.**

| Ciri | Bukti | Catatan |
| --- | --- | --- |
| Berbasis browser dan membutuhkan internet | PRD v0.4.0 §2 | Laporan; belum diperiksa. |
| Dua shift per hari; akun masing-masing | `NOT-013`, `NOT-014` | Sumber kebutuhan dua shift. |
| Pembelian dengan PO, faktur, tempo, diskon supplier, dan PPN | `NOT-015`, `NOT-018`, `F02`, `F04`, `F70`, `F71` | Makna jumlah faktur dan kode faktur belum jelas (`U-04`). |
| Multi-satuan (dus dan renteng) dan konversi | `NOT-002`, `F03`, `F26`, `F72` | Rasio per produk (contoh 1 dus = 24 PCS atau 40 PCS). |
| Kredit member, alokasi, dan pelunasan piutang | `NOT-003`, `NOT-004`, `NOT-010`, `F57`, `F63`, `F64` | Batas kredit dan kebijakan belum diketahui (`U-13`). |
| Kategori pembayaran card, QRIS, dan tunai terpisah | `NOT-008`, `NOT-009`, `F32`, `F33`, `F59` | Bukti eksternal dan rekonsiliasi belum jelas (`U-12`). |
| Stock opname per rak dengan pembatasan transaksi | `NOT-041`, `NOT-042`, `F39`, `F44..F46` | Prosedur aktual belum divalidasi (`U-10`). |
| Laporan harian, bulanan, per supplier dan departemen, Pareto | `F41`, `F42`, `F43`, `F51`, `F74`, `F78`, `F79` | Formula Pareto tidak diketahui (`U-16`). |
| AutoSave dan menu recovery | `NOT-044`, `F39`, `F49`, `F50` | Laporan, bukan hasil uji crash (`U-19`). |
| Mutasi antar-outlet tersedia tetapi belum aktif | `NOT-024`, `F06`, `F40`, `F85` | Jangan mengasumsikan jaringan (`U-11`). |
| Identitas perangkat pada antarmuka | `F68`, `OBS2-068`, `OBS2-084` | Bukan bukti jumlah PC. |
| Keterbatasan input keyboard dan anomali NaN | `NOT-016`, `F80` | Penyebab NaN tidak diketahui (`U-17`). |

### 7.2 Ringkasan modul hasil observasi (A-01 §10)

| Modul | Temuan terkait | Ringkasan |
| --- | --- | --- |
| DB — Dashboard | `MAPPING PENDING` | `NOT OBSERVED` sebagai sistem tersendiri. |
| PD — Barang dan harga | 23 `F` (F03, F05, F08..F11, F13, F15, F16, F18..F27, F60, F61, F72, F84) | Multi-satuan, departemen, histori harga, grosir, varian, paket, promo periode, label harga. |
| SP — Supplier dan pembelian | 15 `F` (F02, F04, F07, F17, F28, F41, F70, F71, F78..F83, F86) | Tempo, konsinyasi, PO, faktur, retur pembelian. |
| IV — Inventaris | 13 `F` (F01, F06, F14, F39, F40, F44..F50, F85) | Kartu stok, opname, recovery, mutasi. |
| CS — Kasir | 10 `F` (F32, F33, F52, F53, F59, F62, F65, F66, F68, F75) | Metode bayar, shift, retur terpisah, tunai dan kembalian. |
| MB — Membership | 11 `F` (F29..F31, F54..F57, F63, F64, F69, F73) | Kelompok member, harga khusus, piutang, privasi. |
| FN — Keuangan | 2 `F` (F67, F76) | Setoran dengan arus kas negatif, rekonsiliasi setoran. |
| RP — Laporan | 6 `F` (F12, F42, F43, F51, F58, F74) | Aktivitas produk, Pareto, penjualan harian dan bulanan. |
| SE — Pengaturan dan akses | 6 `F` (F34..F38, F77) | Sandi, izin menu, akun, navigasi, printer dan struk. |
| ON — Monitoring online | `MAPPING PENDING` | `NOT OBSERVED` sebagai sistem tersendiri. |

### 7.3 Alur proses AS-IS dan TO-BE kandidat

Alur AS-IS adalah rekonstruksi dari ringkasan, bukan walkthrough transaksi aktual yang diuji (A-01 §11). TO-BE adalah kandidat perencanaan yang terikat pada keputusan yang belum disahkan.

| Alur | AS-IS (REPORTED) | TO-BE kandidat | Kondisi kode A-03 (`HISTORICAL`) | Keputusan pengikat |
| --- | --- | --- | --- | --- |
| Pembelian | Supplier atau PO, lalu faktur dengan tempo, satuan, diskon, dan PPN. | DOM-04, DOM-05, DOM-03: penerimaan dengan supplier, harga beli, faktur, dan laporan pembelian. | Penerimaan dasar ada (`PARTIAL`). Belum ada foreign key supplier, harga beli, faktur, tempo, dan konsinyasi (`GAP-V2-009`). | BIZ-08, BIZ-09, BIZ-10; DR-V2-014; `U-09` |
| Retur pembelian | Cari faktur asli; penggantian barang atau kompensasi. | DOM-09: retur berbasis faktur dengan persetujuan. | `NOT IMPLEMENTED CONFIRMED`. | `VAL-02`; DR-V2-015; `U-15` |
| Penjualan | Member bila relevan, scan atau cari, kuantitas atau diskon, pembayaran, struk. | DOM-08 dengan DOM-02, DOM-03, DOM-06. | Tunai dan QRIS manual terverifikasi. Multi-satuan, diskon terotorisasi, EDC, transfer, dan split belum ada. Konflik promo dan poin di UI (`GAP-V2-001`). | BIZ-01, BIZ-02, BIZ-07, BIZ-12..BIZ-17, BIZ-25; DR-V2-004, DR-V2-005, DR-V2-009, DR-V2-012, DR-V2-017 |
| Retur penjualan | Cari transaksi asli, retur, lalu stok dan laporan diperbarui. | DOM-09: retur dengan referensi transaksi asli dan persetujuan. | Void draft ada. Retur pasca-commit belum ada. | `VAL-02`; DR-V2-015 |
| Opname | Pembatasan transaksi, hitung per rak, lalu resume dan selisih. | DOM-06: sesi opname terstruktur dengan persetujuan selisih. | Koreksi stok per item ada. Sesi opname belum ada. | BIZ-11; DR-V2-013; `U-10` |
| Piutang dan alokasi | Identifikasi member, kredit, pembayaran, saldo akhir. | DOM-10 dan DOM-11: ledger piutang dan alokasi yang terpisah. | `NOT IMPLEMENTED CONFIRMED`. Hanya ada input poin `localStorage` yang bermasalah. | `VAL-02`; BIZ-12..BIZ-16; DR-V2-016; `U-13` |
| Shift dan setoran | Rekap shift per metode, retur, pelunasan piutang, dan selisih. | DOM-12 dan DOM-11: setoran, approval selisih, kas keluar. | Buka dan tutup shift, rekap tunai dan QRIS, catatan selisih ada. Struk setoran, approval selisih, dan kas keluar belum ada (DR-V2-018). | BIZ-09, BIZ-17, BIZ-25; `VAL-05`; DR-V2-018; `U-14` |
| Laporan | Harian, bulanan, per supplier dan departemen, Pareto. | DOM-13, DOM-14, DOM-17. | Laporan dasar dan ekspor ada. Laporan pembelian, laba kotor, dan Pareto belum ada. Laporan dibatasi 100 transaksi (`GAP-V2-010`). | BIZ-04, BIZ-18; `VAL-07`; DR-V2-027, DR-V2-030; `U-16` |
| Mutasi antar-outlet | Tersedia, dilaporkan belum aktif. | DOM-07 (`FUTURE`). | `NOT IMPLEMENTED CONFIRMED`. | DR-V2-028; `U-11` |
| Monitoring online | `NOT OBSERVED`. | DOM-17: SQLite ke Google Sheets ke Looker Studio; Telegram kandidat. | Outbox Sheets demo ada. Looker Studio dan Telegram belum ada di repo. | BIZ-22; DR-V2-021; `CT-04`; `U-21` |
| Pemulihan | AutoSave dan menu recovery dilaporkan. | DOM-16: draft, commit, cetak, dan sinkronisasi dipulihkan per keadaan. | Commit atomik dan pemulihan pasca-commit terverifikasi. Draft pra-prepare hanya di memori. Penutupan tanpa pengaman (`GAP-V2-004`). | DR-V2-006, DR-V2-025; ADD-001; `U-19` |

### 7.4 Contoh perhitungan dari observasi

Contoh berikut adalah ilustrasi aritmetika dari ringkasan, bukan formula RitelTeam secara umum (A-01 §12).

| Topik | Contoh | Yang belum ditetapkan |
| --- | --- | --- |
| Markup dan margin | Biaya Rp2.905, jual Rp3.500, selisih Rp595: markup 20,48% terhadap biaya, margin 17% terhadap harga jual. | Definisi resmi dan pembulatan (`BIZ-05`, `U-06`). |
| Konversi kemasan | 1 dus = 24 PCS atau 40 PCS tergantung produk. | Rasio per produk dan aturan pembulatan (`BIZ-01`). |
| Rekonsiliasi setoran | Tunai Rp822.000 + card Rp3.026.200 + kredit Rp354.500 = Rp4.202.700; tunai + pelunasan piutang tunai Rp95.000 = Rp917.000. | Bukan total kas laci. Modal, retur, kas keluar, dan selisih belum dihitung (`BIZ-17`). |

## 8. Operating Topology

### 8.1 Baseline operasional

- **Satu PC kasir** adalah keputusan tim yang diterima untuk MVP (DEC-002). Ini bukan bukti jumlah PC aktual di toko (A-01 §13; `F68`).
- **Dua shift berurutan per hari** bersumber dari notulen (`NOT-013`). Ini bukan dua komputer kasir (CTX v0.1.0 §5).
- **Satu shift aktif** pada satu waktu; penutupan hanya lewat aksi eksplisit pemilik shift (DEC-012 `PROPOSED`; AGENTS.md §7).
- **Logout, tutup jendela, restart, dan listrik mati** tidak menutup shift yang sudah tersimpan (DEC-006 `ACCEPTED`).
- **Tanpa LAN, database terdistribusi, atau sinkronisasi multi-PC.**

### 8.2 Role aktual dan role target

| Dimensi | Aktual di kode (A-03) | Target perencanaan (A-04) | Status |
| --- | --- | --- | --- |
| Role desktop | `ADMIN`, `CASHIER` (pembatasan `CHECK` pada `users.role`). | `SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`. | `PENDING BUSINESS APPROVAL` (BIZ-21, BIZ-24; DR-V2-019). |
| Profil online | Tidak ada. | Manajer (data rinci) dan Owner (ringkasan), read-only. | `PENDING BUSINESS APPROVAL` (DR-V2-021). |
| Portal teknis | Tidak ada. | Developer Portal dengan autentikasi terpisah. | `COMMERCIAL` (DR-V2-022). |
| Metode pembayaran | `CASH`, `QRIS_MANUAL`. | Transfer, EDC, kredit, alokasi, split payment sebagai kandidat. | `PENDING BUSINESS APPROVAL` (BIZ-25, DR-V2-017). |

Arah "tiga role desktop" pada PC v0.1.1 tetap historis. Empat role adalah arah perencanaan, bukan hak akses final (A-02 §6, `CH-A02-02`).

### 8.3 Pertanyaan topologi (bukan keputusan)

Pola kerja Admin dan Kru Stok belum dikonfirmasi (`BIZ-24`). Tiga skenario berikut disajikan sebagai pertanyaan untuk pengelola.

| Skenario | Deskripsi | Konsekuensi bila dipilih | Status |
| --- | --- | --- | --- |
| S-1 Bergantian di PC kasir | Admin atau Kru Stok login pada PC kasir yang sama di luar antrean pembeli. | Tidak butuh sinkronisasi. Butuh alur pergantian role yang cepat dan kejelasan siapa menutup shift. Satu shift aktif tetap berlaku. | `PENDING` (BIZ-24) |
| S-2 Perangkat terpisah tanpa sinkronisasi database | Pekerjaan admin atau stok dilakukan pada PC lain tanpa salinan data yang tersinkron. | Tidak didukung desain satu database lokal. Muncul risiko dua sumber data. A-04 mencantumkan skenario ini sebagai bagian dari opsi pertama tetapi tidak menjelaskan caranya. | `PENDING`; perlu klarifikasi pengelola |
| S-3 LAN atau multi-PC | Sinkronisasi antar-PC atau antar-outlet. | Ditolak untuk fase ini (DEC-002; DR-V2-028). Membutuhkan arsitektur sinkronisasi yang sah. | Ditolak untuk fase ini |

Pertanyaan lanjutan untuk pengelola: apakah PC kasir dipakai khusus kasir; kapan Admin dan Kru Stok bekerja (saat shift kasir aktif atau tidak); siapa yang membuka dan menutup shift; dan apakah pekerjaan stok boleh dilakukan di luar jam operasional.

### 8.4 Batas aplikasi offline dan monitoring online

| Lapisan | Lokasi | Ketergantungan internet | Sumber |
| --- | --- | --- | --- |
| Antarmuka (Electron, React) | PC kasir | Tidak ada. | A-03 §8 |
| Backend HTTP lokal (`node:http`, `127.0.0.1`) | PC kasir | Tidak ada. | A-03 §8 |
| Database SQLite (AppData atau LocalAppData) | PC kasir | Tidak ada. | A-03 §12 |
| Cetak struk | Printer lokal | Tidak ada. Baru adapter virtual; printer fisik `NOT RUN`. | A-03 §15 |
| Pembayaran QRIS manual dan EDC | Aplikasi merchant atau perangkat EDC | Ya, di luar aplikasi. Aplikasi POS tidak terhubung ke bank. | DEC-016; BIZ-25 |
| Sinkronisasi Google Sheets | Outbox lokal, dikirim saat online | Ya, tetapi tidak pernah menggagalkan transaksi lokal. | A-03 §17 |
| Looker Studio, Telegram, Developer Portal | Layanan eksternal | Ya. Belum ada di repo. | A-03 §17, §19 |
| Pembaruan aplikasi dan remote support | GitHub dan Windows Quick Assist | Ya. Kandidat; belum dibangun. | DR-V2-022, DR-V2-023 |

### 8.5 Perangkat fisik dan kegagalan yang harus diantisipasi

Perangkat berikut belum teramati dan belum diuji: model PC, versi Windows, scanner USB HID, printer thermal ESC/POS 58 mm atau 80 mm, cash drawer, UPS, dan koneksi EDC (A-01 §13; A-03 §15, §34.1).

| Kegagalan | Perilaku yang diharapkan | Kondisi A-03 (`HISTORICAL`) |
| --- | --- | --- |
| Internet putus | Transaksi lokal tetap jalan; antrean dikirim ulang setelah pulih. | Unit lulus; PC fisik `NOT RUN`. |
| EDC atau merchant tidak tersedia | Pembayaran nontunai tidak boleh dianggap lunas tanpa bukti eksternal. | Hanya QRIS manual dengan verifikasi manual. SOP EDC `PENDING` (BIZ-25). |
| Listrik mati saat transaksi | Transaksi tersimpan tidak ganda; draft dan commit dibedakan. | Pemulihan pasca-commit terverifikasi. Draft pra-prepare hilang. Uji fisik `NOT RUN`. |
| Printer gagal setelah commit | Penjualan tetap tersimpan; cetak ulang dengan nomor sama. | Handler ada; printer fisik `NOT RUN`. |
| Disk penuh | Commit tidak lengkap ditolak. | Ruang disk diperiksa saat buka database dan backup saja. |
| PC rusak atau hilang | Restore dari salinan eksternal oleh petugas berwenang. | Belum ada prosedur dan teknisi cadangan (`GAP-V2-012`). |
| Kasir menutup aplikasi saat transaksi berjalan | Operasi kritis ditahan atau dikonfirmasi. | Belum ada pengaman (`GAP-V2-004`). |

## 9. Product Scope and Domain Overview

### 9.1 Hubungan antarjenis artefak

Pemetaan antarjenis artefak tidak satu-ke-satu. Satu kemampuan bisa melayani beberapa kebutuhan; satu keputusan bisa mengikat beberapa kemampuan. ID lama tidak dihapus ketika digabung atau ditunda (A-02 §5, §6).

| Jenis artefak | Jumlah | Peran | Sumber |
| --- | --- | --- | --- |
| Kebutuhan (requirement) | 112: `FR` 75, `NFR` 8, `BR` 19, `DM` 5, `CT` 5 | Pernyataan kebutuhan dan aturan. | A-02 §6 |
| Kemampuan kanonis | 201 `INV` pada 20 domain | Outcome unik dengan satu ID dan pengujian. | A-02 §7, §9 |
| Feature | 103 `FEAT` | Rincian fungsi pada dokumen fitur. | A-02 §6 |
| Kebutuhan tambahan | 30 `ADD-001..030` | Usulan dari observasi dan laporan koordinator. | A-01 §17 |
| Aturan bisnis | 25 `BIZ-01..25` | Pertanyaan pengelola; seluruhnya `PENDING VALIDATION`. | A-01 §19; A-04 §9 |
| Ketidakpastian lapangan | 27 `U-01..27` | Hal yang belum diketahui dari observasi. | A-01 §20 |
| Keputusan historis | 23 `DEC`, 9 `VAL` | Register keputusan tim dan item validasi. | DECISIONS v0.2.3 |
| Keputusan kandidat V2 | 30 `DR-V2-*` | Disposisi kandidat A-04; bukan persetujuan final. | A-04 §19.1 |
| Gap | 107 `GAP` historis; 16 `GAP-V2` (dengan sub-disposisi 016A dan 016B) | Kesenjangan. Tidak ditutup oleh revisi dokumen. | A-04 §17 |
| Paket kerja | 52 `V2-WP` di TASKS.md; 4 kandidat tracker | Unit pekerjaan. Readiness terpisah dari status pengerjaan. | TASKS v0.4.0; A-04 §22 |
| SOP | Belum ada yang disahkan | Prosedur operasional berwenang. | `PENDING` |

### 9.2 Ringkasan 20 domain

Angka kolom status adalah snapshot A-03 pada SHA `09d990f` (`HISTORICAL`): terverifikasi, sebagian, konflik, belum ada. Domain adalah pengelompokan analitis, bukan tambahan menu (A-02 §3).

| Domain | Nama | INV | Terverifikasi / sebagian / konflik / belum ada | Cakupan ringkas |
| --- | --- | ---: | --- | --- |
| DOM-01 | Identity, Authentication & Authorization | 12 | 2 / 4 / 1 / 5 | Login dan sesi lokal, sandi, siklus hidup akun, RBAC granular, ownership, approval, audit aksi sensitif, `SYSTEM_ADMIN`, pemulihan akun darurat, profil online read-only. |
| DOM-02 | Product Catalog & Master Data | 12 | 1 / 5 / 0 / 6 | Master produk, kategori dan departemen, barcode per satuan, multi-satuan, varian, bundle, master diskon, lokasi rak, pencarian, label harga. |
| DOM-03 | Pricing, Discount, Promotion & Tax | 14 | 0 / 3 / 2 / 9 | Harga beli dan jual, grosir, harga kelompok member, pajak, diskon, promo, open price, markup dan margin, HPP, rekomendasi harga, audit perubahan harga. |
| DOM-04 | Supplier Management | 4 | 0 / 2 / 0 / 2 | Master supplier dan principal, relasi multi-supplier, histori harga dan transaksi supplier. |
| DOM-05 | Procurement & Purchasing | 9 | 0 / 4 / 0 / 5 | PO, penerimaan, faktur pembelian, tunai dan tempo, konsinyasi, draft penerimaan, histori pembelian. |
| DOM-06 | Inventory & Stock Management | 11 | 3 / 2 / 0 / 6 | Ledger dan kartu stok, koreksi stok, kebijakan stok negatif, batch dan kedaluwarsa, sesi opname, valuasi persediaan. |
| DOM-07 | Multi-Outlet & Stock Transfer | 6 | 0 / 0 / 0 / 6 | Master outlet, mutasi antar-outlet, copy master. Seluruhnya `DEFERRED ACTIVATION` dan `FUTURE`. |
| DOM-08 | Cashier & Checkout | 18 | 7 / 3 / 2 / 6 | Workspace kasir, lookup, keranjang, kalkulasi checkout, tunai, QRIS manual, transfer, EDC, split payment, commit atomik dan idempotensi, AutoSave, struk. |
| DOM-09 | Return, Refund & Transaction Correction | 5 | 0 / 1 / 0 / 4 | Retur penjualan, retur pembelian, approval retur, void draft dan reversal. |
| DOM-10 | Membership, Credit & Loyalty | 8 | 0 / 0 / 1 / 7 | Master member, kelompok, kelayakan kredit, ledger piutang, pelunasan, alokasi bulanan, loyalty point. |
| DOM-11 | Financial Operations | 9 | 0 / 1 / 0 / 8 | Kas masuk dan keluar, pembayaran supplier, utang dan aging, rekonsiliasi per metode, rekonsiliasi pajak, koreksi keuangan. |
| DOM-12 | Shift & Cash Settlement | 6 | 1 / 3 / 0 / 2 | Pembukaan shift dan modal, ringkasan metode dan setoran, penutupan dan approval selisih, cetak setoran, recovery shift. |
| DOM-13 | Operational Reports | 17 | 0 / 8 / 0 / 9 | Dashboard admin, laporan penjualan, pembelian, tempo, retur, piutang, setoran, valuasi, laba kotor, ekspor, rekonsiliasi lintas laporan. |
| DOM-14 | Analytics & Replenishment | 5 | 0 / 0 / 0 / 5 | Pareto, Last Pareto, ABC dan aging, rekomendasi replenishment, draft PO. |
| DOM-15 | Hardware, Printing & User Experience | 10 | 1 / 6 / 0 / 3 | Scanner, konfigurasi printer, cetak pasca-commit, printer label, cash drawer, identitas toko dan template struk, shortcut, progres, aksesibilitas. |
| DOM-16 | Reliability, Backup & Recovery | 12 | 3 / 7 / 0 / 2 | AutoSave, crash recovery, integritas database, atomicity, disk penuh, backup lokal dan eksternal, verifikasi dan restore, rollback versi, BCP dan DRP. |
| DOM-17 | Online Monitoring & Integrations | 12 | 0 / 4 / 1 / 5 (1 `UNKNOWN`, 1 `NOT APPLICABLE`) | Outbox tahan lama, Google Sheets, Excel lokal, Looker Studio, kesegaran data, isolasi akses monitoring, Telegram, kuota dan biaya. |
| DOM-18 | Migration & Data Management | 8 | 1 / 2 / 0 / 5 | Ekspor resmi RitelTeam, mapping master dan saldo, validasi dan dry-run, impor massal, rehearsal, cutover dan rollback, isolasi sandbox. |
| DOM-19 | Performance, Scalability & Quality | 9 | 0 / 7 / 0 / 0 (2 `PLANNED`) | Kapasitas dan paginasi, pekerjaan berat, suite otomatis, stress dan soak, fault dan perangkat, regresi keamanan, rekonsiliasi keuangan, UAT dan pilot. |
| DOM-20 | System Administration, Maintenance & Commercial Readiness | 14 | 0 / 5 / 1 / 7 (1 `UNKNOWN`) | Control Center dan health, log dan rotasi, support bundle, feature flags, registrasi instalasi, heartbeat, Developer Control Center, distribusi dan update, remote support, pengaman penutupan aplikasi. |
| **Total** | **20 domain** | **201** | **19 / 67 / 8 / 102** (2 `PLANNED`, 2 `UNKNOWN`, 1 `NOT APPLICABLE`) | |

Sumber: A-02 §7 dan §9; A-03 §10.2. Jumlah per domain diverifikasi ulang dengan parser pada sesi B-01 (`VERIFIED-B01`).

### 9.3 Ringkasan 30 kebutuhan tambahan

Seluruh `ADD` berstatus `APPROVED FOR PLANNING` untuk perencanaan dan `PENDING BUSINESS APPROVAL` untuk persetujuan bisnis (A-04 §16). Kolom rilis adalah kandidat A-04.

| ADD | Kebutuhan | Domain terkait | Keputusan | Rilis kandidat |
| --- | --- | --- | --- | --- |
| ADD-001 | AutoSave dan Automatic Crash Recovery | DOM-08, DOM-16 | DR-V2-025 | Demo opsional; produksi hari pertama |
| ADD-002 | Barcode scanner lintas modul | DOM-02, DOM-05, DOM-06, DOM-15 | DR-V2-009, DR-V2-026 | Produksi kondisional dan hari pertama |
| ADD-003 | Perhitungan pajak, harga, dan faktur otomatis | DOM-03, DOM-05, DOM-08 | DR-V2-010, DR-V2-011 | Produksi kondisional dan hari pertama |
| ADD-004 | Laporan admin komprehensif | DOM-13 | DR-V2-030 | Produksi kondisional dan hari pertama |
| ADD-005 | Rekonsiliasi antarlaporan | DOM-11, DOM-13 | DR-V2-030 | Produksi hari pertama |
| ADD-006 | Scalability dan performance | DOM-19 | DR-V2-008 | Produksi hari pertama |
| ADD-007 | Impor data massal | DOM-18 | DR-V2-029 | Produksi hari pertama |
| ADD-008 | Pembaruan aplikasi tanpa kehilangan data | DOM-16, DOM-20 | DR-V2-023 | Produksi hari pertama |
| ADD-009 | Pusat notifikasi operasional | DOM-03, DOM-06, DOM-11, DOM-17, DOM-20 | DR-V2-030 | Campuran: komersial, pasca-rilis, kondisional, hari pertama |
| ADD-010 | Diagnostik kesehatan sistem | DOM-16, DOM-20 | DR-V2-019, DR-V2-020 | Produksi hari pertama |
| ADD-011 | Shortcut keyboard | DOM-15 | DR-V2-009, DR-V2-026 | Produksi hari pertama |
| ADD-012 | Pengaturan identitas dan kebijakan toko | DOM-03, DOM-06, DOM-15, DOM-20 | DR-V2-009, DR-V2-026 | Campuran: belum diputuskan, pasca-rilis, kondisional, hari pertama |
| ADD-013 | Pengaturan isi dan template struk | DOM-15 | DR-V2-009, DR-V2-026 | Produksi hari pertama |
| ADD-014 | Konfigurasi printer dan test print | DOM-15 | DR-V2-009, DR-V2-026 | Produksi hari pertama |
| ADD-015 | Pengujian keandalan jangka panjang | DOM-19 | DR-V2-015 | Produksi hari pertama |
| ADD-016 | Rollback dan pemulihan setelah pembaruan | DOM-16, DOM-20 | DR-V2-023 | Produksi hari pertama |
| ADD-017 | System Administrator atau Super Admin | DOM-01 | DR-V2-019, DR-V2-020 | Produksi kondisional |
| ADD-018 | System Control Center lokal | DOM-20 | DR-V2-019, DR-V2-020 | Produksi hari pertama |
| ADD-019 | Feature flags | DOM-20 | DR-V2-019, DR-V2-020 | Pasca-rilis |
| ADD-020 | Indikator progres proses berat | DOM-15, DOM-19 | DR-V2-008 | Produksi hari pertama |
| ADD-021 | Support bundle dan diagnostik | DOM-20 | DR-V2-020 | Diagnostik minimal: produksi kondisional. Lengkap: komersial. |
| ADD-022 | Akses pemeliharaan aman | DOM-01, DOM-20 | DR-V2-019, DR-V2-020 | Komersial dan produksi kondisional |
| ADD-023 | Zero-Cost Developer Control Center | DOM-01, DOM-17, DOM-20 | DR-V2-022 | Komersial |
| ADD-024 | Business Continuity Plan | DOM-16, DOM-20 | DR-V2-024 | Produksi hari pertama |
| ADD-025 | Disaster Recovery Plan | DOM-16 | DR-V2-024 | Produksi hari pertama |
| ADD-026 | Emergency Account Recovery | DOM-01 | DR-V2-019, DR-V2-020 | Produksi hari pertama |
| ADD-027 | Pilot dan rollback operasional | DOM-16, DOM-18, DOM-19 | DR-V2-029 | Produksi hari pertama |
| ADD-028 | Monitoring pascarilis | DOM-20 | DR-V2-024 | Komersial dan produksi hari pertama |
| ADD-029 | SOP pemeliharaan dan dukungan teknis | DOM-20 | DR-V2-024 | Produksi hari pertama |
| ADD-030 | Serah terima tanggung jawab pemeliharaan | DOM-16, DOM-20 | DR-V2-024 | Produksi hari pertama |

### 9.4 Disposisi target rilis (kandidat A-04)

| Disposisi | INV | Makna | Contoh |
| --- | ---: | --- | --- |
| `DEMO REQUIRED` | 12 | Wajib tersedia pada demo sandbox. | Login dan sesi lokal, master produk, ledger, workspace kasir, tunai, QRIS manual, commit atomik, isolasi sandbox. |
| `DEMO OPTIONAL` | 6 | Boleh ditampilkan bila stabil. | Pencarian katalog, master supplier, koreksi stok, recovery checkout, recovery shift. |
| `PRODUCTION DAY-ONE REQUIRED` | 81 | Kandidat wajib pada hari pertama. Perlu persetujuan pengelola. | Termasuk multi-satuan, HPP, restore operasional, BCP dan DRP, pemulihan akun darurat. |
| `PRODUCTION CONDITIONAL` | 66 | Aktif bila fitur atau aturan terkait disahkan. | Termasuk `SYSTEM_ADMIN`, transfer bank, EDC, split payment. |
| `POST-LAUNCH` | 3 | Setelah go-live. | Histori siklus produk, feature flags, notifikasi operasional lokal. |
| `COMMERCIAL` | 10 | Untuk gerbang komersial. | Registrasi instalasi, heartbeat, Developer Control Center, support bundle, backup eksternal terenkripsi. |
| `FUTURE` | 18 | Belum dijanjikan. | Seluruh DOM-07 (multi-outlet). |
| `PENDING DECISION` | 5 | Belum mempunyai disposisi. | Kebijakan stok negatif, pembukaan shift dan modal, ringkasan setoran, Pareto. |
| **Total** | **201** | | |

Sumber: A-04 §21. Jumlah per disposisi diverifikasi ulang dengan parser pada sesi B-01 (`VERIFIED-B01`).

**Batas interpretasi.**

- Angka 81 adalah kandidat, bukan 81 task baru atau scope final. Angka 118 `P0` juga kandidat prioritas, bukan daftar pekerjaan.
- "153 kemampuan produksi" adalah jumlah `INV` bertarget fase `PRODUCTION` pada A-02 (81 + 66 + 3 + 3). Angka ini bukan pengesahan.
- Kemampuan yang ditampilkan pada demo dan tetap dibutuhkan produksi tidak boleh hilang dari scope.
- Fitur operasional hari pertama tidak boleh ditunda tanpa solusi pengganti yang disetujui pengelola (A-01 §2; A-02 §18).

**Temuan untuk paket lanjutan.** Dua kemampuan inti shift yang sudah ada di kode, yaitu `INV-DOM12-001` (pembukaan shift, modal, kepemilikan) dan `INV-DOM12-002` (ringkasan metode, kas fisik, setoran, selisih), berdisposisi `PENDING DECISION` bersama `INV-DOM06-005` (kebijakan stok kosong dan negatif). Ketiganya masih bertarget fase `PRODUCTION`. Disposisinya perlu diputuskan sebelum scope produksi dikunci, karena terikat pada `BIZ-17`, `VAL-05`, `DEC-018`, dan `U-14`.

### 9.5 Crosswalk sepuluh modul target ke 20 domain

Pemetaan berikut adalah interpretasi analitis B-01 (usulan) dan perlu dikonfirmasi pada B-03. Sepuluh modul berasal dari PC v0.1.1 §9.

| Modul (PC v0.1.1) | Domain terkait | Catatan |
| --- | --- | --- |
| Dashboard | DOM-13, DOM-14, DOM-17 | Dashboard admin ada di DOM-13; analitik di DOM-14; monitoring online di DOM-17. |
| Manajemen Barang | DOM-02, DOM-03 | Katalog dan master data; harga, diskon, dan pajak. |
| Supplier dan Penerimaan | DOM-04, DOM-05 | |
| Inventaris | DOM-06, DOM-07 | Transfer antar-outlet terpisah di DOM-07. |
| Kasir dan Pembayaran | DOM-08, DOM-12, DOM-09 | Checkout; shift dan setoran; retur dan koreksi. |
| Membership | DOM-10 | |
| Keuangan Operasional | DOM-11 | |
| Laporan | DOM-13, DOM-14 | |
| Pengaturan dan Keamanan | DOM-01, DOM-16, DOM-18, DOM-19, DOM-20 | Akun dan izin; keandalan; migrasi; kualitas; administrasi sistem. |
| Monitoring Online | DOM-17, DOM-20 | Integrasi online; Developer Control Center komersial. |

### 9.6 Kedudukan 24 kebutuhan demo

`DEMO-01..24` adalah kebutuhan yang muncul pada demo 28 November 2026 menurut laporan koordinator. Keduapuluh empat butir itu bukan acceptance test dan bukan daftar wajib demo sandbox (A-02 §23). Contohnya: penjualan berjenjang PCS, dus, dan paket (`DEMO-01`), pembayaran kredit member dan EDC (`DEMO-17`), split payment (`DEMO-19`), dan dashboard pengelola (`DEMO-24`). Sebagian besar belum ada di kode pada snapshot A-03.

## 10. Current Technical Baseline

### 10.1 Batas

Seluruh isi bagian ini adalah snapshot audit A-03 pada SHA `09d990f` (`HISTORICAL`). Tidak ada perubahan kode antara SHA tersebut dan HEAD `01b3e0a` (§3.4), tetapi tidak ada audit ulang. Angka 197 berkas adalah jumlah berkas kode, konfigurasi, dan tes yang teridentifikasi, bukan jumlah yang dibaca baris per baris (A-03 §8; `REV-A03-04`).

### 10.2 Stack aktual

| Komponen | Kondisi aktual (A-03) | Catatan |
| --- | --- | --- |
| Desktop | Electron (`main.cjs`, `preload.cjs`, `sandbox-env.cjs`): `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`. | Belum ada CSP ketat eksplisit. Penutupan tanpa pengaman (`GAP-V2-004`). |
| Frontend | React, Vite, TypeScript; navigasi berbasis role `ADMIN` dan `CASHIER`. | Halaman kasir, produk, penerimaan, shift, stok, struk, dashboard, laporan, akun, backup, login. |
| Backend | Node.js dengan `node:http` bawaan pada `127.0.0.1`; batas body 64 KiB; validasi header `Origin`. | Bukan Express. `DEC-010` masih mencatat usulan Express (`DISC-02`; `DR-V2-001`). |
| Database | `better-sqlite3`; 4 berkas migrasi (`0001..0004`); 21 tabel dan 1 view. | `WAL`, `synchronous FULL`, `foreign_keys ON`, `busy_timeout 5000`, `BEGIN IMMEDIATE`, tabel `STRICT`. |
| Autentikasi | `scrypt` dengan salt; token sesi acak, hanya digest HMAC yang disimpan. | Bootstrap admin hanya saat belum ada pengguna. Rate limiter tersimpan di memori proses. |
| Pembayaran | `CASH` dan `QRIS_MANUAL` saja (pembatasan `CHECK`). | Transfer, EDC, kredit, alokasi, dan split ditolak skema. |
| Pencetakan | Cetak setelah commit; cetak ulang dengan nomor sama. | Baru `VirtualPrinterAdapter`. Belum ada ESC/POS fisik, cash drawer, atau test print. |
| Integrasi online | Outbox Google Sheets demo (dataset Penjualan); ekspor Excel lokal. | Looker Studio, Telegram, dan Apps Script kustom belum ada di repo. |
| Sandbox | `App ID` `id.kampus.pos.sandbox`; direktori data terpisah di `%LOCALAPPDATA%\PosMinimarketKampus-SANDBOX`. | 8/8 tes sandbox lulus. Instalasi NSIS pada VM bersih `NOT RUN`. |
| Installer | NSIS per-user; folder program dan data terpisah. | `signExecutable: false`, `--publish never`. Tidak ada auto-updater. |

Sumber: A-03 §8, §12, §14, §15, §17, §20, §21.

### 10.3 Fondasi yang wajib dipertahankan

A-03 menegaskan prinsip tidak membangun ulang dari nol (A-03 §9). Komponen berbasis berstatus `IMPLEMENTED VERIFIED` pada snapshot audit.

- Koneksi SQLite yang aman dan migrasi dengan checksum SHA-256 serta backup pra-migrasi.
- Siklus checkout `prepare`, `commit`, `getStatus` dengan `requestHash` kanonis dan idempotensi (`attemptKey`, `receiptKey`, `closeKey`, `adjustmentKey`).
- Ledger persediaan append-only dengan satu referensi sumber dan watermark saat koreksi stok.
- Pemisahan tabel shift dari sesi login, satu shift aktif, dan atomicity tutup shift terhadap checkout.
- Hashing `scrypt`, pencabutan sesi, dan pencegahan admin terakhir dinonaktifkan.
- Snapshot backup `VACUUM INTO` dengan verifikasi integritas dan hash.
- Isolasi sandbox dan kueri SQL terparameterisasi.

### 10.4 Distribusi status dan bukti uji

| Dimensi | Angka (`HISTORICAL`) |
| --- | --- |
| Status implementasi 201 `INV` | 19 terverifikasi, 67 sebagian, 102 belum ada, 8 konflik, 2 direncanakan, 2 tidak diketahui, 1 tidak berlaku. |
| Tingkat verifikasi | 77 `RUNTIME VERIFIED`, 118 `STATIC VERIFIED`, 5 `NOT RUN`, 1 `NOT APPLICABLE`. |
| Suite terisolasi | 509/509 lulus: 8 desktop, 218 backend, 283 frontend. Typecheck backend dan frontend lulus. |
| Belum dijalankan pada audit | Packaged E2E (`task-018`), benchmark di atas 1.000 SKU (`task-031`), pemeriksaan installer (`task-033`), perangkat fisik, mati listrik, soak, `npm audit`, ACL Windows, UAT, pilot. |

Sumber: A-03 §7, §10.1, §23, §34. Hasil 509/509 hanya mencakup tes unit, HTTP, UI, dan sandbox-env terisolasi. Hasil ini tidak membuktikan ketahanan mati listrik fisik atau kesiapan produksi (`REV-A03-06`).

### 10.5 Gap baru dan posisinya

| Gap | Severity | Inti | Gate | Status |
| --- | --- | --- | --- | --- |
| GAP-V2-001 | Critical | Promo demo, diskon baris, dan poin `localStorage` di UI kasir diabaikan backend. | Demo (mitigasi UI) dan produksi (rekonsiliasi penuh) | Terbuka. Wajib dibuktikan dengan regression test (`REV-A04-08`). |
| GAP-V2-004 | Critical | `before-quit` langsung mematikan backend. | Produksi | Terbuka. Terkait `V2-WP-053`. |
| GAP-V2-012 | Critical | Belum ada BCP, DRP, backup eksternal, teknisi cadangan, dan restore operasional teruji. | Produksi dan komersial | Tertunda. |
| GAP-083 | Conflict (historis) | Race condition TOCTOU pada ekspor Excel. | Demo dan produksi | Terbuka. Terkait `DR-V2-007` dan `V2-WP-006`. |
| GAP-V2-002 | High | Skalabilitas katalog dan laporan pada 50.000 produk. | Produksi | Terbuka. Benchmark `NOT RUN`. |
| GAP-V2-003 | High | Asumsi satu pembayaran per transaksi (`LIMIT 1`). | Produksi | Terbuka. |
| GAP-V2-005 | High | `SYSTEM_ADMIN`, Control Center, support bundle, dan pemulihan akun darurat belum ada. | Produksi (dasar) dan komersial (lengkap) | Terbuka. |
| GAP-V2-007 | High | Installer tidak ditandatangani; rollback manual. | Produksi (manual teruji) dan komersial (updater) | Terbuka. |
| GAP-V2-011 | High | Error permanen menyumbat antrean Sheets; log tidak dirotasi. | Produksi bila Sheets diaktifkan; stabilitas demo | Terbuka. |

Gap lain: `GAP-V2-006` (registrasi instalasi dan Developer Control Center), `GAP-V2-008` (kategori dan supplier), `009` (harga beli dan faktur), `010` (viewer audit dan paginasi), `013` (identitas toko), `014` (AutoSave dan shortcut), `015` (keamanan akses), `016A` (Pareto, Medium), `016B` (multi-outlet, Low). Sumber: A-03 §26; A-04 §17.2. Seluruh status `Open` atau `Pending` adalah status pada audit, bukan status saat ini.

### 10.6 Hal yang belum ada dan tidak boleh disebut existing

Harga beli dan HPP, konversi multi-satuan, retur pasca-commit dan retur pembelian, member, piutang, dan alokasi, role `STOCK_CREW` dan `SYSTEM_ADMIN`, transfer, EDC dan split payment, sesi stock opname, laporan pembelian dan laba kotor, Pareto, printer ESC/POS dan cash drawer, Looker Studio dan Telegram, auto-updater dan code signing, BCP dan DRP, importer RitelTeam (A-03 §2, §26). Fitur simulasi di UI yang tidak didukung backend (promo demo, simulasi pajak, poin lokal) tidak boleh ditampilkan sebagai fitur (`DR-V2-004`, `DR-V2-011`).

## 11. Release Boundaries

### 11.1 Tiga gerbang kesiapan

| Gerbang | Definisi kandidat | Target | Status pada audit | Pengesah |
| --- | --- | --- | --- | --- |
| Demo Ready | Demonstrasi sandbox terisolasi dengan fixture anonim, alur terpilih, isolasi data, dan hasil tes versi kandidat. | 14 Desember 2026 | `CONDITIONAL` | Belum ditetapkan eksplisit pada sumber. Usulan: koordinator atas bukti verifikasi QA. |
| Production Ready | Scope hari pertama disahkan; transaksi offline, saldo dan migrasi, perangkat, pemulihan, backup dan restore, UAT, pilot, rollback, dan persetujuan terbukti. | Januari 2027 bersyarat | `FAIL` | Pengelola SAM Mart UMRI (persetujuan tertulis go-live). |
| Commercial Ready | Distribusi dan update, pelanggan atau instalasi terisolasi, akses teknis aman, dukungan cadangan, ketentuan, kuota, dan biaya terpenuhi. | Belum ditetapkan | `FAIL` | Belum ditetapkan. |

Sumber definisi: A-02 §18. Sumber status: A-03 §31; A-04 §23. Ketiga gerbang tidak saling menggantikan: demo tidak membuktikan kesiapan produksi atau komersial.

### 11.2 Kriteria GO, CONDITIONAL, dan NO-GO

| Gerbang | GO | CONDITIONAL | NO-GO |
| --- | --- | --- | --- |
| Demo | Isolasi sandbox lulus; 509 tes terisolasi lulus; `GAP-V2-001` dimitigasi di UI; `task-033` dan smoke test `.exe` sandbox lulus. | Hanya alur demo terkurati tanpa promo dan poin lokal serta tanpa konflik Excel. | Membocorkan mode `REAL` atau menampilkan selisih UI dan database. |
| Produksi | `GAP-V2-001`, `004`, `012` tertutup; `BIZ-01..25` dan `VAL-01..08` sah; migrasi RitelTeam 100% cocok; perangkat fisik, mati listrik, benchmark 50.000 SKU, drill backup dan restore, UAT, dan pilot lulus; persetujuan tertulis pengelola. | Hanya bila item non-hari-pertama ditunda dengan persetujuan tertulis dan mitigasi pengelola. | Ada risiko kehilangan uang atau stok; belum ada BCP, DRP, atau backup eksternal; belum diuji pada perangkat toko. |
| Komersial | `SYSTEM_ADMIN`, Control Center, dan support bundle; registrasi, heartbeat, dan isolasi tenant; installer bertanda tangan, auto-updater, dan rollback teruji; teknisi cadangan; ToS dan kuota Rp0 sah. | Pilot multi-toko terkontrol dengan kontrak dukungan eksplisit. | Akses pemeliharaan berisiko backdoor; tidak ada rollback aman; melanggar ToS layanan gratis. |

Sumber: A-04 §23. Untuk Demo, syarat `task-033` dan smoke test `.exe` sandbox berstatus `NOT RUN` pada audit (A-03 §31.1).

### 11.3 Tanggal dan statusnya

| Tanggal | Makna | Status |
| --- | --- | --- |
| 25 November 2026 | Target cutover rencana 14 hari. | `HISTORICAL`. Terlewat; bukan jadwal aktif. |
| November 2026 | Target cutover pada dokumen lama. | `HISTORICAL`. |
| 3–31 Desember 2026 | Jadwal fase pada ROADMAP v0.1.1 §9. | `HISTORICAL` sebagai rencana 3 Desember; perlu penyesuaian pada B-09. |
| 14 Desember 2026 | Target demo sandbox. | `CANDIDATE`. |
| Januari 2027 | Target go-live bersyarat. | `CANDIDATE`. Tanggal resmi ditentukan pengelola (`BIZ-23`). |

Tanggal yang sudah lewat atau berubah diberi status historis. Tanggal tidak boleh dikejar dengan menurunkan risiko (A-04 §23; ROADMAP v0.1.1 §14).

### 11.4 Cutover, migrasi, dan fallback

**Prasyarat GO menurut DECISIONS v0.2.3 §11** (berlaku sebagai prinsip; angka tes merujuk pada bukti terbaru saat gate):

1. Pengelola menyetujui scope dan SOP pembayaran serta shift; tidak ada fitur harian wajib yang hilang.
2. Produk, barcode, harga, dan stok awal tersedia dan direkonsiliasi.
3. Checkout tunai dan QRIS terverifikasi end-to-end tanpa transaksi ganda.
4. Shift, selisih kas, login, dan otorisasi diuji.
5. Scanner dan printer diuji pada PC tujuan; restart, mati listrik, dan offline diuji.
6. Backup dipulihkan pada lingkungan terpisah; salinan ada di media lain; operator mengetahui prosedurnya.
7. Installer dapat dijalankan ulang; SOP pemulihan dan rollback tersedia; UAT selesai tanpa bug kritis terbuka.

**Risiko cutover.**

| Risiko | ID terkait | Mitigasi kandidat | Pemilik |
| --- | --- | --- | --- |
| Ekspor RitelTeam tidak tersedia atau tidak lengkap | `VAL-03`, `BIZ-18`, `RSK-23` | Dapatkan sampel ekspor resmi dan izin data. Input ulang manual atas 50.000 SKU dinilai tidak realistis pada A-04. | Pengelola dan David |
| Saldo awal salah | `BIZ-19`, `DR-V2-029` | Dry-run, deduplikasi, rekonsiliasi 100% jumlah dan nilai, rehearsal, dan rollback. | Pengelola, David, Rahmat, Naazmi |
| Pembaruan atau migrasi gagal | `RSK-22`, `GAP-V2-007`, `DR-V2-023` | Backup pra-migrasi; rollback biner dipasangkan dengan snapshot database; uji pada VM bersih; guard saat shift aktif. | David, Rahmat, Naazmi |
| Go-live sebelum siap | `RSK-26`, `BIZ-23` | Keputusan GO atau NO-GO berbasis gate. | Pengelola dan David |
| Bergantung pada sistem lama saat transisi | `RSK-28`, `VAL-08` | Konfirmasi tanggal akhir langganan dan opsi perpanjangan. | Pengelola |
| Perangkat toko tidak kompatibel | `VAL-04`, `BIZ-20`, `RSK-18` | Inventaris model dan uji fisik; UPS. | Pengelola, Naazmi, Rahmat, Syafroni |
| PC rusak atau hilang setelah go-live | `RSK-15`, `RSK-16`, `RSK-17`, `GAP-V2-012` | Backup eksternal terenkripsi terjadwal, drill restore, teknisi cadangan. | Rahmat dan Naazmi |

**Prosedur fallback bila produksi ditunda atau gagal** (DECISIONS v0.2.3 §11; ROADMAP v0.1.1 §14):

- **NO-GO sebelum cutover.** Tetap gunakan sistem lama bila masih memungkinkan. Minta perpanjangan atau opsi cadangan resmi. Jangan menyatakan aplikasi baru siap produksi.
- **Kegagalan kritis setelah GO.** Hentikan transaksi baru secara terkendali, simpan bukti dan perubahan sejak cutover, kembali ke sistem atau opsi resmi setelah rekonsiliasi. Jangan melakukan restore buta yang menghapus penjualan baru.
- **Sambil menunggu.** Demo sandbox dapat dilanjutkan dengan label demo. Demo tidak mengubah status gerbang.
- **Belum tersedia.** Prosedur kasir manual saat listrik atau PC mati, teknisi cadangan, dan restore operasional masih `PENDING` sebagai bagian dari BCP dan DRP (`GAP-V2-012`, `DR-V2-024`).

### 11.5 Minimum pemulihan untuk produksi (residual A-04)

A-04 tidak konsisten menyebut kapan kemampuan kontinuitas wajib. Bab 11 A-04 menempatkan pemulihan akun darurat, restore operasional, dan teknisi cadangan sebagai "kandidat `PRODUCTION CONDITIONAL`". Register barisnya di Bab 16 dan Bab 21 menempatkan sebagian sebagai `PRODUCTION DAY-ONE REQUIRED`.

| Kemampuan | ID | Disposisi register A-04 | Keterangan |
| --- | --- | --- | --- |
| Pemulihan akun darurat | `INV-DOM01-003`, `ADD-026` | Produksi hari pertama | `DR-V2-020`: wajib ada sebelum produksi. |
| Restore operasional terotorisasi | `INV-DOM16-010` | Produksi hari pertama | Bagian dari `GAP-V2-012` (Critical). |
| BCP, DRP, RPO, dan RTO | `INV-DOM16-012`, `ADD-024`, `ADD-025` | Produksi hari pertama | `GAP-V2-012` adalah blokir kritis produksi. |
| Pemeliharaan, dukungan, dan serah terima | `INV-DOM20-010`, `ADD-029`, `ADD-030` | Produksi hari pertama | Memuat teknisi cadangan. |
| Role `SYSTEM_ADMIN` | `INV-DOM01-010`, `ADD-017` | Produksi kondisional | Pemisahan teknis dan bisnis. |
| Control Center dan health lokal | `INV-DOM20-001`, `ADD-010`, `ADD-018` | Produksi hari pertama | Memuat health dasar. |
| Diagnostik minimal dan support bundle dasar | Subset `INV-DOM20-003`, `ADD-021` | `INV-DOM20-003` seluruhnya komersial | Diagnostik minimal tidak memiliki ID `INV` sendiri. |
| Salinan backup di luar PC kasir | `INV-DOM16-007`, `INV-DOM16-008` | Jadwal dan retensi lokal: hari pertama. Backup eksternal terenkripsi: komersial. | Kriteria NO-GO A-03 §31.2 dan DR-V2-024 menyebut salinan eksternal sebagai syarat produksi. |
| Support bundle komprehensif | `INV-DOM20-003` | Komersial | Tetap komersial. |

**Keputusan koordinator, 13 Desember 2026: selesai.** Ikuti register A-04. Pemulihan produksi wajib siap sebelum produksi dengan disposisi `PRODUCTION DAY-ONE REQUIRED`, bukan kondisional sebagaimana Bab 11 A-04. Yang dimaksud adalah pemulihan akun admin darurat (`INV-DOM01-003`, `ADD-026`), restore operasional (`INV-DOM16-010`), dan teknisi cadangan (`INV-DOM20-010`, `ADD-029`, `ADD-030`). Sumber: instruksi koordinator yang disampaikan pengguna pada 2026-12-13. Dampak: rumusan Bab 11 A-04 perlu diselaraskan pada B-04.

**Di luar keputusan tersebut.** `SYSTEM_ADMIN` dan diagnostik minimal masih kandidat kondisional. Support bundle komprehensif tetap komersial. "Diagnostik minimal" perlu dibuat eksplisit pada B-02 dan B-03. Bentuk minimum salinan di luar PC kasir untuk produksi belum ditetapkan, karena `INV-DOM16-008` berdisposisi komersial sedangkan kriteria NO-GO menyebut salinan eksternal. Pemilik tindak lanjut: David, Rahmat, dan Naazmi.

## 12. Cost and External Dependencies

### 12.1 Target Rp0

- Target biaya langganan perangkat lunak Rp0 adalah keputusan tim yang diterima (DEC-008) dan arah perencanaan koordinator.
- Target ini berlaku dalam batas kuota dan ketentuan layanan gratis. Rp0 bukan biaya total nol dan tidak dijamin selamanya (A-04 §7, §12).
- Kelayakan kuota dan ToS untuk pemakaian komersial berstatus `UNKNOWN` (`INV-DOM17-009`, `INV-DOM20-011`).

### 12.2 Biaya yang tidak termasuk

Perangkat (PC, scanner, printer, cash drawer, UPS), internet, listrik, media backup, sertifikat code signing, tenaga pemeliharaan dan dukungan, perpanjangan langganan sistem lama, biaya merchant atau EDC, dan pelatihan operator (CTX v0.1.0 §2; ROADMAP v0.1.1 §3; A-04 §12).

### 12.3 Dependensi eksternal kandidat

| Layanan | Fungsi | Kondisi pada A-03 | Verifikasi yang diperlukan | ID terkait |
| --- | --- | --- | --- | --- |
| Google Sheets (bisnis) | Dataset laporan untuk Looker Studio. | Outbox demo ada; error permanen menyumbat antrean. | Kuota, ToS, dead-letter, kesegaran data. | `INV-DOM17-002`, `GAP-V2-011`, `DR-V2-030` |
| Looker Studio | Dashboard read-only Manajer dan Owner. | Tidak ada konfigurasi; PoC dilaporkan, belum terverifikasi. | Bukti PoC, hak akses, cakupan data. | `DR-V2-021`, `INV-DOM17-004` |
| Google Apps Script | Menerima outbox. | Receiver demo untuk dataset Penjualan. | Stabilitas antrean dan rotasi log. | `GAP-V2-011` |
| Telegram Bot | Notifikasi teknis dan operasional. | Tidak ada. | Kegagalan kanal tidak boleh menghambat checkout. | `INV-DOM17-008` |
| GitHub Releases | Distribusi pembaruan. | `--publish never`; installer tidak ditandatangani. | Integritas paket, rollback, biaya signing. | `GAP-V2-007`, `DR-V2-023` |
| Windows Quick Assist | Remote support berpersetujuan. | Tidak ada. | Persetujuan per sesi, pencabutan, audit. | `DR-V2-022` |
| Google Drive | Backup terenkripsi tambahan. | Tidak ada. | Restore teruji; bukan pengganti backup lokal. | `FR-074`, `INV-DOM16-008` |
| Supabase | Kandidat cloud fase lanjutan pada arah lama. | Tidak dipakai. | Rekonsiliasi arah terhadap Sheets dan Looker Studio. | DEC-020, `CF-02` |
| Merchant QRIS dan EDC | Verifikasi pembayaran manual. | Di luar aplikasi. | Identitas merchant, notifikasi, SOP. | `VAL-01`, `BIZ-25` |

Aplikasi kasir offline tidak bergantung pada layanan di atas. Gangguan layanan tidak boleh menghambat checkout atau penutupan shift (AGENTS.md §9; A-04 §7).

### 12.4 Data yang boleh keluar

- **Data laporan yang disetujui** dari SQLite ke Google Sheets (FR-047).
- **Telemetri teknis minimal** bila Developer Control Center dibangun: `installation_id`, versi aplikasi, `last_seen`, status backup, disk, database, sinkronisasi, jumlah error, dan printer.
- **Pengecualian Backup Terenkripsi (`FR-074`, status `DEFERRED` / menunggu persetujuan):** Apabila disetujui sebagai lapisan tambahan (§12.3), jalur backup ke Google Drive hanya mengizinkan **arsip cadangan SQLite lengkap (`VACUUM INTO`) yang terenkripsi penuh** — yang secara inheren mencakup seluruh tabel skema operasional termasuk data member dan detail transaksi penjualan — dengan kunci enkripsi terpisah di luar cadangan maupun repository, tanpa pernah membuka isi mentahnya ke telemetri atau pihak tak berizin.
- **Dilarang keluar (pada telemetri DCC, log, laporan eksternal, maupun ekspor tak berizin lainnya):** berkas SQLite mentah/telemetri, kredensial, token, PII member, dan detail transaksi penjualan (`A-04 §12`, `CT-06`).
- Token perangkat per instalasi harus dapat dicabut; tenant dipisah; monitoring tidak pernah menghambat transaksi offline.
- Catatan identitas member dari observasi wajib disamarkan sebelum disimpan atau dibagikan (`F31`; A-01 §14).

### 12.5 Risiko ketergantungan

| Risiko | ID | Respons |
| --- | --- | --- |
| Layanan gratis berubah kuota atau ToS | `RSK-27`, `C-A02-17` | Audit ToS dan kuota sebelum gerbang komersial; jangan mengklaim gratis selamanya. |
| Teknisi tunggal | `RSK-24`, `GAP-V2-012` | Latih teknisi cadangan; dokumentasikan runbook; serah terima pemeliharaan (`ADD-029`, `ADD-030`). |
| Langganan sistem lama dan masa transisi | `RSK-28`, `VAL-08` | Konfirmasi tanggal akhir dan opsi perpanjangan; siapkan fallback (§11.4). |

## 13. Team and Governance

### 13.1 Tim dan batas kewenangan

| Anggota | Tanggung jawab utama | Batas review | Paket sebagai PIC utama |
| --- | --- | --- | ---: |
| David | Koordinasi, analisis kebutuhan, database, review integrasi. | Meminta keputusan pengelola; tidak menyetujui SOP sendiri. | 11 |
| Syafroni | Frontend, komponen, navigasi, UI dan UX kasir serta admin. | Kontrak backend harus sudah direview. | 13 |
| Rahmat | Backend, Electron, integrasi, migrasi bersama David. | Review integritas dan keamanan. | 19 |
| Naazmi | QA, fixture, dokumentasi, bukti uji, pengujian perangkat. | Tidak menandai lulus tanpa tes. | 9 |

Sumber: AGENTS.md §4; HANDOVER §2; TASKS v0.4.0 §9. Setiap perubahan skema, kontrak API, izin, atau aturan transaksi wajib melibatkan pemilik komponen terdampak.

### 13.2 Kapasitas

Estimasi warisan 52 paket adalah 498 sampai 846 jam dan belum terkalibrasi. Asumsi ROADMAP: 12 jam per anggota per minggu selama 4 minggu, 134,4 jam efektif setelah cadangan 30%. Backlog penuh tidak boleh dijanjikan selesai pada Januari 2027 (TASKS v0.4.0 §9; `REPORTED`, belum dikalibrasi).

### 13.3 Status paket kerja

Status pengerjaan harus bersumber dari tracker atau repo dan tidak ditebak. Spreadsheet HAHAHA tidak diperiksa pada sesi ini.

| Kelompok | Sumber | Kondisi yang tercatat |
| --- | --- | --- |
| Readiness 52 paket di TASKS v0.4.0 | TASKS §3 (dihitung ulang dengan parser) | `READY` 5, `CONDITIONAL` 13, `BLOCKED` 31, `DEFERRED` 3. Readiness bukan status pengerjaan. |
| 4 kandidat tracker (`V2-WP-053..056`) | A-04 §22; A-02 §4 | Dilaporkan koordinator; spreadsheet tidak diperiksa. `V2-WP-054` dan `055` belum disetujui coding; `V2-WP-056` ditahan (`CT-04`). |
| `V2-WP-001` | PROGRESS.md §7; `git log` | Dilaporkan selesai melalui PR #60. Laporan formal belum ada di `docs/laporan/`. |
| `V2-WP-002` | PROGRESS.md §8; A-01 §1 | Observasi dilaporkan; A-01 mencantumkan `V2-WP-002` sebagai paketnya. Laporan formal dan validasi bisnis masih perlu ditinjau. |
| `V2-WP-003` | PROGRESS.md §8 | Terakhir dilaporkan `REVIEW`. Laporan formal belum ada di `docs/laporan/`. |
| Batch A (A-01 sampai A-04) | README planning v2 §4 | Diterima bersyarat untuk perencanaan. Dokumen berstatus `DRAFT`. |
| Batch H (H-01 sampai H-08) | PROGRESS.md §5; BATCH-H.md | `DONE` melalui PR #62 dan PR #63. |
| Batch B (B-01 sampai B-13) | README planning v2 §4 | `0/13` sebelum sesi ini. `B-01` `IN PROGRESS` pada sesi ini. |
| Batch C dan Batch D | README planning v2 §4 | Belum dimulai. |

### 13.4 Tata kelola

1. **Arah perencanaan** disetujui koordinator. Persetujuan ini mengizinkan desain teknis, bukan produksi (`COORDINATOR APPROVED FOR PLANNING`).
2. **Aturan bisnis, SOP, perpajakan, kredit, retur, settlement, hari pertama, dan cutover** disahkan pengelola.
3. **Perubahan scope, uang, stok, aturan shift, izin, kontrak API, skema, arsitektur, distribusi, atau keselamatan data** wajib direview koordinator dan pemilik terdampak (AGENTS.md §14).
4. **Setiap target performa, retensi, presisi, RPO atau RTO, jadwal, biaya, dan limit yang belum disahkan** berlabel `CANDIDATE` atau `PENDING` beserta metode validasinya.
5. **Agent** hanya mengusulkan `REVIEW`. `DONE` memerlukan penerimaan manusia dan pemenuhan Definition of Done (AGENTS.md §16.E).
6. **Pengujian** memakai sandbox terisolasi dan data sintetis. Database toko dan data pelanggan nyata tidak boleh dibuka atau diubah (AGENTS.md §13).
7. **Commit, push, PR, dan merge** hanya atas instruksi eksplisit (AGENTS.md §11).

## 14. Constraints and Assumptions

### 14.1 Batasan

| ID | Batasan | Sumber |
| --- | --- | --- |
| C-01 | Tim terdiri dari empat orang. Kapasitas pengembangan, pengujian, dan dukungan harus realistis. | PC v0.1.1 §15 |
| C-02 | Satu PC kasir adalah baseline. Pola kerja Admin dan Kru Stok belum dikonfirmasi (`BIZ-24`). | DEC-002; DR-V2-028 |
| C-03 | Rp0 hanya berlaku untuk langganan perangkat lunak dalam kuota dan ketentuan layanan gratis. | DEC-008; A-04 §12 |
| C-04 | Operasional tidak boleh bergantung pada koneksi internet atau layanan cloud. | DEC-003; AGENTS.md §9 |
| C-05 | Aplikasi existing dipertahankan. Tidak ada pembangunan ulang dan tidak ada migrasi ke Express tanpa persetujuan. | A-04 §7; DR-V2-001 |
| C-06 | Spesifikasi PC, kompatibilitas periferal, format ekspor sistem lama, dan SOP belum tervalidasi (`VAL-03`, `VAL-04`). | PC v0.1.1 §15 |
| C-07 | Januari 2027 adalah target bersyarat, bukan tenggat yang dijamin. | PC v0.1.1 §15; BIZ-23 |
| C-08 | Pengujian memakai sandbox terisolasi dan data sintetis. Database toko dan data pelanggan tidak boleh dipakai. | AGENTS.md §9, §13 |
| C-09 | Skema saat ini membatasi role pada `ADMIN` dan `CASHIER` serta metode bayar pada `CASH` dan `QRIS_MANUAL`. Perubahan butuh migrasi. | A-03 §12 |
| C-10 | Bukti observasi berupa ringkasan. Foto asli, narasumber, dan crosswalk belum diverifikasi. | A-01 §21; `U-01`, `U-26` |
| C-11 | Installer tidak ditandatangani dan tidak ada auto-updater. | A-03 §20 |
| C-12 | Sebagian besar keputusan bisnis menunggu pengelola (`BIZ-01..25`, `VAL-01..09`). | A-04 §28.1 |

### 14.2 Register asumsi kerja

Asumsi adalah hal yang dipakai untuk bekerja sementara, bukan fakta. Setiap asumsi wajib divalidasi sebelum menjadi dasar keputusan.

| ID | Asumsi kerja | Dasar | Dampak bila salah | Validasi | ID terkait |
| --- | --- | --- | --- | --- | --- |
| ASM-B01-01 | Kode aplikasi tidak berubah antara SHA audit `09d990f` dan HEAD `01b3e0a`. | `git diff` (`VERIFIED-B01`) | Temuan A-03 perlu diaudit ulang. | Ulangi pemeriksaan pada HEAD baru. | `U-25` |
| ASM-B01-02 | Satu PC kasir dan dua shift berurutan adalah baseline operasional. | DEC-002; `NOT-013` | Desain topologi dan shift berubah. | `BIZ-24`. | `F68`, `U-20` |
| ASM-B01-03 | Observasi 4 dan 7 Desember 2026 telah dilakukan sesuai laporan koordinator. | A-01 §6 (`REPORTED`) | Dasar temuan dan kebutuhan tambahan melemah. | Konfirmasi manifest foto dan izin. | `U-01`, `U-03`, `U-26` |
| ASM-B01-04 | Langganan sistem lama berakhir sekitar Desember 2026. | CTX v0.1.0 §2 (`REPORTED`) | Jadwal cutover dan fallback berubah. | `VAL-08`. | `RSK-28` |
| ASM-B01-05 | Kebutuhan `DEMO-01..24` mencerminkan kebutuhan pengelola. | Laporan demo 28 November (`REPORTED`) | Scope demo dan produksi perlu ditinjau. | Notulen demo dan konfirmasi pengelola. | `VAL-02`, `VAL-07` |
| ASM-B01-06 | Pengelola tersedia untuk memvalidasi `BIZ` dan `VAL` sebelum gate produksi. | Asumsi perencanaan | Gate produksi tertunda. | Jadwalkan sesi validasi dengan David dan Naazmi. | `BIZ-01..25`, `VAL-01..09` |
| ASM-B01-07 | Target demo 14 Desember 2026 dan go-live Januari 2027 masih berlaku sebagai target bersyarat. | A-04 §23 (`CANDIDATE`) | Roadmap dan komunikasi perlu diubah. | `BIZ-23`, `U-23`. | `RSK-26` |
| ASM-B01-08 | Role aktual tetap `ADMIN` dan `CASHIER` sampai migrasi role disahkan. | A-03 §12, §18 (`HISTORICAL`) | Izin dan navigasi berubah. | `BIZ-21`; DR-V2-019. | `CF-01` |
| ASM-B01-09 | Layanan gratis Google dan GitHub dapat dipakai dalam batas kuota tertentu. | A-03 §19 (`UNKNOWN`) | Biaya berlaku atau layanan dibatasi. | Audit ToS dan kuota. | `INV-DOM17-009`, `INV-DOM20-011`, `RSK-27` |
| ASM-B01-10 | PC toko memenuhi kebutuhan Electron dan periferal. | Belum diuji (`NOT RUN`) | Installer, printer, atau scanner tidak berfungsi. | `VAL-04`. | `BIZ-20`, `RSK-18` |
| ASM-B01-11 | Ekspor resmi RitelTeam tersedia untuk migrasi. | Belum diperoleh | Migrasi dan cutover tertunda. | `VAL-03`. | `BIZ-18`, `RSK-23` |
| ASM-B01-12 | Tracker memuat empat paket kandidat (`V2-WP-053..056`) di luar 52 paket TASKS.md. | Laporan koordinator; spreadsheet tidak diperiksa | Konsolidasi backlog berubah. | `C-05` dengan preview baca. | `DISC-04`, `C-A02-21` |

### 14.3 Kriteria perubahan scope

Perubahan scope wajib melalui review dan tidak boleh dilakukan diam-diam. Pemicu yang mengharuskan analisis dampak dan persetujuan:

1. Pengelola menambah atau mengurangi kebutuhan hari pertama.
2. Hasil validasi `BIZ`, `VAL`, atau `U` mengubah aturan uang, stok, shift, atau izin.
3. Bukti uji gagal: perangkat fisik, benchmark, migrasi, atau drill restore.
4. `BIZ-24` menjawab topologi ke arah lebih dari satu PC.
5. Ketentuan layanan, kuota, atau biaya layanan gratis berubah.
6. Kapasitas tim tidak mencukupi untuk scope yang disetujui.

Prosedur: catat usulan beserta ID pada register keputusan, analisis dampak terhadap scope, uang, stok, shift, izin, kontrak API, skema, dan jadwal, lalu review koordinator dan pemilik komponen. Perubahan aturan bisnis membutuhkan persetujuan pengelola. PRD tidak diperbarui tanpa review (AGENTS.md §12, §14).

### 14.4 Prinsip UI/UX, keamanan, dan pengembangan yang tetap berlaku

Prinsip berikut dipindahkan dari PC v0.1.1 §13 dan §14 karena masih relevan.

**UI/UX.** Pertahankan redesign existing: modern minimalist enterprise, hijau-putih, tipografi Inter, tabel bersih, navigasi sederhana, indikator status konsisten, dan penggunaan kembali komponen. Utamakan kecepatan dan kemudahan kerja kasir. Sesuaikan navigasi dengan role tanpa mengandalkan penyembunyian menu sebagai kontrol keamanan. Jangan melakukan redesign menyeluruh tanpa kebutuhan fungsional. Perubahan font hanya setelah review dan uji (`CF-12`).

**Keamanan dan pengembangan.**

- Isolasi sandbox dari operasional pada identitas aplikasi, database, konfigurasi, dan tujuan sinkronisasi.
- Validasi autentikasi, izin, dan kepemilikan objek di backend dengan prinsip deny by default dan least privilege.
- Catat pelaku, waktu, dan alasan perubahan penting. Jangan mengedit atau menghapus histori transaksi secara langsung.
- Jangan menyimpan kredensial pada repository, log, frontend, atau installer.
- Uji backup dan restore, termasuk penolakan backup rusak. Uji migrasi pada salinan data.
- Gunakan PR kecil dan fokus yang dipetakan ke requirement, keputusan, dan kriteria penerimaan.
- Fitur baru dinyatakan selesai setelah bukti uji dan review tersedia.

## 15. Risks and Open Questions

### 15.1 Register risiko

Sumber: A-03 §27 (`HISTORICAL`). Kolom bukti mengikuti klasifikasi A-03.

| ID | Risiko | Klasifikasi bukti | Severity |
| --- | --- | --- | --- |
| RSK-01 | Transaksi ganda | Didukung bukti audit; dimitigasi sebagian | Critical |
| RSK-02 | Pembayaran ambigu | Dimitigasi sebagian | High |
| RSK-03 | Stok tidak konsisten | Dimitigasi sebagian | Critical |
| RSK-04 | Salah konversi satuan | Perlu keputusan pengelola | Critical |
| RSK-05 | Salah pembulatan | Didukung bukti audit | High |
| RSK-06 | HPP tidak konsisten | Didukung bukti audit | High |
| RSK-07 | Kesalahan pajak | Didukung bukti audit | Medium |
| RSK-08 | Retur berlebih | Perlu keputusan pengelola | High |
| RSK-09 | Piutang tidak sesuai | Perlu keputusan pengelola | Critical |
| RSK-10 | Utang tidak sesuai | Perlu keputusan pengelola | High |
| RSK-11 | Selisih kas | Didukung bukti audit; dimitigasi sebagian | Critical |
| RSK-12 | Akses tanpa izin | Dimitigasi sebagian | Critical |
| RSK-13 | Eskalasi hak akses | Didukung bukti audit | Critical |
| RSK-14 | Kebocoran data member | Teoritis | High |
| RSK-15 | Database rusak | Dimitigasi sebagian | Critical |
| RSK-16 | Backup tidak dapat digunakan | Dimitigasi sebagian | Critical |
| RSK-17 | Kehilangan perangkat | Perlu keputusan pengelola | Critical |
| RSK-18 | Gangguan listrik | Uji fisik `NOT RUN` | Critical |
| RSK-19 | Printer gagal | Dimitigasi sebagian | Medium |
| RSK-20 | Sinkronisasi ganda | Dimitigasi sebagian | Medium |
| RSK-21 | Kuota eksternal | Belum terverifikasi | Medium |
| RSK-22 | Pembaruan gagal | Didukung bukti audit | High |
| RSK-23 | Migrasi gagal | RitelTeam `NOT RUN` | Critical |
| RSK-24 | Ketergantungan satu pengembang | Didukung bukti audit | High |
| RSK-25 | Tim tidak memiliki prosedur pemulihan | Didukung bukti audit | High |
| RSK-26 | Go-live sebelum siap | Didukung bukti audit | Critical |
| RSK-27 | Ketergantungan layanan gratis | `PENDING VALIDATION` | Medium |
| RSK-28 | Ketergantungan sistem lama saat cutover | Perlu keputusan pengelola | Critical |

Risiko konteks yang perlu ditambahkan pada paket lanjutan (usulan B-01): observasi yang salah dipahami karena foto asli belum diverifikasi (`U-01`); dan tekanan jadwal terhadap kapasitas tim (`C-A02-20`).

### 15.2 Register pertanyaan pengelola (`BIZ-01..25`)

Seluruh `BIZ` berstatus `PENDING VALIDATION` (A-01 §19). Kolom tingkat blokir dan pemilik berasal dari A-04 §9. Kolom bukti adalah usulan B-01 yang diturunkan dari rekomendasi dan kolom validasi A-04.

| BIZ | Topik | Tingkat blokir | Pemilik | Bukti yang diperlukan (usulan) | Tautan |
| --- | --- | --- | --- | --- | --- |
| BIZ-01 | Konversi stok PCS, dus, dan paket | Memblokir produksi hari pertama | Pengelola | Daftar satuan dan rasio per produk; aturan pembulatan; contoh faktur. | `F03`, `F26`, `F72`; DR-V2-009; `VAL-03` |
| BIZ-02 | Barcode setiap satuan atau varian | Memblokir produksi hari pertama | Pengelola | Keputusan barcode per produk dan satuan; contoh label toko. | `F16`, `F60`, `F72`; DR-V2-009 |
| BIZ-03 | Produk paket vs varian penjualan | Memblokir aktivasi fitur | Pengelola | Konfirmasi pemakaian harian paket dan varian serta pemotongan stok komponen. | `F19`, `F10`; DR-V2-012 |
| BIZ-04 | Formula HPP | Memblokir produksi hari pertama | Pengelola | Persetujuan tertulis metode HPP; evaluasi representasi fixed-point di Batch B. | `U-06`; DR-V2-010 |
| BIZ-05 | Formula markup dan margin | Memblokir produksi hari pertama | Pengelola | Definisi resmi toko dan aturan pembulatan. | `F18`; DR-V2-010 |
| BIZ-06 | PPN | Memblokir produksi hari pertama | Pengelola | Bukti status perpajakan dan perlakuan pajak per produk. | `U-07`; `F04`, `F09`; DR-V2-011 |
| BIZ-07 | Kewenangan diskon | Memblokir produksi hari pertama | Pengelola | Aturan otorisasi diskon per role dan batasnya. | `F22`, `F24`, `F81`; DR-V2-004 |
| BIZ-08 | Prosedur penerimaan | Memblokir produksi hari pertama | Pengelola | SOP penerimaan dengan atau tanpa PO, selisih, dan petugas. | `F02`, `F04`, `F71`; DR-V2-014 |
| BIZ-09 | Pembayaran supplier dari kasir | Memblokir aktivasi fitur | Pengelola | Keputusan boleh atau tidak; bukti dan persetujuan bila diizinkan. | `F67`, `F76`; DR-V2-018 |
| BIZ-10 | Faktur pembelian dan faktur pajak | Memblokir aktivasi fitur | Pengelola | Contoh faktur dan aturan akses serta retensi. | `U-04`; DR-V2-014 |
| BIZ-11 | Stock opname | Memblokir aktivasi fitur | Pengelola | SOP opname: jadwal, pembatasan transaksi, petugas, persetujuan selisih. | `U-10`; DR-V2-013 |
| BIZ-12 | Batas kredit member | Memblokir aktivasi fitur; hari pertama bila `VAL-02` ya | Pengelola | Jawaban `VAL-02`; kebijakan limit dan persetujuan kredit. | `U-13`; DR-V2-016 |
| BIZ-13 | Alokasi belanja bulanan | Memblokir aktivasi fitur; hari pertama bila `VAL-02` ya | Pengelola | Kebijakan alokasi: sumber, besaran, dan penerima. | `NOT-010`; DR-V2-016 |
| BIZ-14 | Sisa alokasi pergantian bulan | Memblokir aktivasi fitur | Pengelola | Kebijakan resmi carry-over atau reset. | `U-13`; DR-V2-016 |
| BIZ-15 | Pelunasan piutang dan potongan gaji | Memblokir aktivasi fitur | Pengelola | SOP pelunasan, bukti potongan gaji, dan rekonsiliasi. | `F64`, `F57`; DR-V2-016 |
| BIZ-16 | Pemisahan alokasi dan piutang | Memblokir aktivasi fitur | Pengelola dan David | Konfirmasi definisi dua saldo yang terpisah. | DR-V2-016; `C-A02-13` |
| BIZ-17 | Laporan dan struk setoran akhir shift | Memblokir produksi hari pertama | Pengelola | SOP modal awal, format struk setoran, dan persetujuan selisih. | `U-14`; DR-V2-018; `VAL-05` |
| BIZ-18 | Ekspor RitelTeam POS | Memblokir produksi hari pertama | Pengelola dan David | Sampel ekspor resmi dan izin penggunaan data. | `U-22`; DR-V2-029; `VAL-03` |
| BIZ-19 | Migrasi data | Memblokir produksi hari pertama | Pengelola, David, Rahmat, Naazmi | Berita acara dry-run dan rehearsal; rekonsiliasi 100% saldo. | DR-V2-029 |
| BIZ-20 | Printer, scanner, cash drawer, dan PC | Memblokir produksi hari pertama | Pengelola, Naazmi, Rahmat, Syafroni | Inventaris model perangkat; berita acara uji fisik. | `U-18`; DR-V2-026; `VAL-04` |
| BIZ-21 | Hak akses setiap pengguna | Memblokir produksi hari pertama | Pengelola dan David | Matriks kewenangan per role yang disahkan. | `U-20`; DR-V2-019 |
| BIZ-22 | Persetujuan jarak jauh | Memblokir aktivasi fitur | Pengelola dan David | Keputusan read-only; status `V2-WP-056`. | `CT-04`; DR-V2-021 |
| BIZ-23 | Tanggal go-live resmi | Memblokir produksi hari pertama | Pengelola dan David | Persetujuan tertulis setelah gate; tanggal akhir langganan. | `U-23`; `VAL-08` |
| BIZ-24 | Topologi perangkat desktop | Memblokir produksi hari pertama | Pengelola | Konfirmasi pola kerja fisik Admin dan Kru Stok (§8.3). | `F68`; DR-V2-028; `C-A02-27` |
| BIZ-25 | Pembayaran kartu melalui EDC | Memblokir aktivasi fitur | Pengelola | SOP verifikasi EDC dan transfer, bukti, dan rekonsiliasi. | `U-12`; DR-V2-017; `VAL-01` |

### 15.3 Item validasi (`VAL-01..09`)

Sumber: DECISIONS v0.2.3 §12; A-04 §5.2. Seluruh item berstatus `PENDING BUSINESS APPROVAL` atau `BLOCKED` pada A-04.

| VAL | Pertanyaan | Pemilik jawaban | Prioritas historis | Bukti yang diperlukan (usulan) |
| --- | --- | --- | --- | --- |
| VAL-01 | QRIS atas nama merchant siapa dan notifikasi apa yang diterima? | Pengelola dan kasir | Blocker | Dokumen merchant; contoh notifikasi; SOP verifikasi. |
| VAL-02 | Ada transaksi member, kredit, atau retur yang wajib pada hari pertama? | Pengelola | Blocker | Daftar jenis transaksi hari pertama yang ditandatangani. |
| VAL-03 | Data master dan stok dapat diekspor dari sistem lama? | Pengelola dan David | Blocker | Sampel ekspor resmi beserta formatnya. |
| VAL-04 | Spesifikasi Windows, scanner, printer, dan hasil uji installer? | Rahmat, Syafroni, Naazmi | Blocker | Inventaris perangkat; berita acara uji di PC tujuan. |
| VAL-05 | SOP shift, modal, setoran, selisih, dan QRIS pending? | Pengelola dan David | Blocker | SOP shift dan setoran yang disahkan. |
| VAL-06 | Metode backup, retensi, media eksternal, dan restore berhasil? | Rahmat dan Naazmi | Blocker | Prosedur backup; berita acara drill restore. |
| VAL-07 | Apakah dashboard perlu laporan supplier dan departemen untuk cutover? | Pengelola | Blocker untuk scope | Daftar laporan wajib saat cutover. |
| VAL-08 | Kapan langganan habis dan adakah masa perpanjangan? | Pengelola | Blocker untuk cutover | Kontrak atau keterangan tertulis dari penyedia lama. |
| VAL-09 | QRIS otomatis, cloud, dan member untuk fase berikutnya? | Pengelola dan tim | Nonblocking bila ditunda | Keputusan fase; tidak menghalangi bila ditunda. |

### 15.4 Ketidakpastian lapangan (`U-01..27`)

Sumber: A-01 §20. Kolom pemilik validasi adalah usulan B-01 yang mengikuti tindak lanjut A-01 §22.

| U | Topik | Ketidakpastian | Pemilik validasi (usulan) | Tautan |
| --- | --- | --- | --- | --- |
| U-01 | Asli bukti dan crosswalk | Foto dan pasangan `F`–`OBS` belum diverifikasi. | Naazmi dan David | `U-02`, `U-26` |
| U-02 | Duplikasi | Tiga pasangan atau grup serupa; jumlah unik belum diketahui. | Naazmi dan David | `C-A02-26` |
| U-03 | Jenis bukti tahap kedua | 99 foto dilaporkan; `OBS2-063` referensi eksternal. | Naazmi dan David | `U-01` |
| U-04 | Faktur | Makna jumlah faktur dan kode faktur belum jelas. | Pengelola | `BIZ-10` |
| U-05 | Kode | Pembentukan kode outlet dan klien belum jelas. | Pengelola | `INV-DOM18-002` |
| U-06 | Harga | HPP, markup, margin, presisi, dan pembulatan belum final. | Pengelola | `BIZ-04`, `BIZ-05`; DR-V2-010 |
| U-07 | Pajak | Status, tarif, faktur, dan dasar pajak belum disahkan. | Pengelola | `BIZ-06`; DR-V2-011 |
| U-08 | Diskon | Kewenangan, kombinasi promo, grosir, dan open price. | Pengelola | `BIZ-07`; DR-V2-012 |
| U-09 | Konsinyasi dan tempo | Pengakuan kewajiban, jatuh tempo, retur, dan kompensasi. | Pengelola | DR-V2-014; `V2-WP-054`, `V2-WP-055` |
| U-10 | Opname | Reset, pembatasan transaksi, cutoff, dan persetujuan. | Pengelola | `BIZ-11`; DR-V2-013 |
| U-11 | Mutasi | Multi-outlet direncanakan tetapi belum aktif. | Pengelola | DR-V2-028 |
| U-12 | Card | Kategori transfer, QRIS, EDC, dan rekonsiliasinya. | Pengelola dan kasir | `BIZ-25`; DR-V2-017 |
| U-13 | Member | Limit kredit, alokasi, carry-over, pelunasan, privasi. | Pengelola | `BIZ-12`..`BIZ-16`; DR-V2-016 |
| U-14 | Setoran | Formula, arus negatif, poin yang belum dipakai, kas keluar. | Pengelola dan David | `BIZ-17`; DR-V2-018 |
| U-15 | Retur | Batas, otorisasi, dan referensi transaksi asli. | Pengelola | DR-V2-015 |
| U-16 | Pareto | Formula dan algoritme rekomendasi tidak diketahui. | Pengelola | DR-V2-027; `C-A02-29` |
| U-17 | NaN | Penyebab teknis tidak diketahui. | Rahmat | `F80`; A-01 §12.6 |
| U-18 | Hardware | Model, driver, dan kompatibilitas belum diuji. | Naazmi, Rahmat, Syafroni | `VAL-04`; DR-V2-026 |
| U-19 | Pemulihan | AutoSave tidak membuktikan ketahanan seluruh keadaan. | Rahmat dan Syafroni | DR-V2-006, DR-V2-025 |
| U-20 | Akses teknis | Empat role target vs dua role aktual; remote support belum diizinkan. | Pengelola dan David | `BIZ-21`, `BIZ-24` |
| U-21 | Integrasi | Kuota, biaya, privasi, last sync, dan akses online. | Rahmat dan David | `INV-DOM17-009`; DR-V2-022 |
| U-22 | Migrasi | Format ekspor, saldo awal, masa langganan, dan izin data. | Pengelola dan David | `VAL-03`, `VAL-08` |
| U-23 | Scope dan jadwal | Demo dan go-live bersyarat; aktivasi bertahap belum ditetapkan. | Pengelola dan David | `BIZ-23` |
| U-24 | Benchmark | Target kapasitas belum diuji. | Rahmat, Syafroni, Naazmi | `GAP-V2-002` |
| U-25 | Snapshot | SHA berbeda dari baseline dokumen 3 Desember. | Rahmat | §3.4 (diperbarui B-01) |
| U-26 | Izin dan metode lapangan | Durasi, narasumber, izin foto, dan prosedur belum tercatat. | Naazmi dan David | `U-01` |
| U-27 | Shortcut dan struk | Daftar shortcut, isi wajib struk, printer, dan template. | Syafroni dan pengelola | DR-V2-026 |

### 15.5 Konflik sumber

| ID | Lokasi | Versi A | Versi B | Pemilik keputusan | Ditangani di |
| --- | --- | --- | --- | --- | --- |
| `DISC-02`, `CF-04`, `C-A02-23` | DEC-010; CTX v0.1.0 §6; PC v0.1.1 §7 | Express sebagai usulan dan baseline desain | `node:http` aktual | David dan Rahmat | Draf ini §10.2; B-04; B-07 |
| `DISC-08`, `REV-A04-01` | DECISIONS v0.2.3 §1 dan §15 | PRD v0.2.0 dirujuk | PRD aktual v0.4.0 | David | AGENTS.md sudah diperbarui pada Batch H. DECISIONS.md menunggu B-04 dan B-05. |
| `CF-01`, `CH-A02-02` | DEC-001, DEC-019, skema `users.role` | Dua role aktual; tiga role pada dokumen 3 Desember | Empat role sebagai arah perencanaan | Pengelola dan David | Draf ini §8.2; B-08 |
| `CF-02` | DEC-020 | Supabase `PROPOSED` | Sheets dan Looker Studio sebagai arah | David | Draf ini §12.3; B-04; B-07 |
| `CF-09` | Target cutover | 25 November 2026 | Januari 2027 bersyarat | David dan pengelola | Draf ini §11.3; B-09 |
| `DISC-03` | DATABASE.md dan backup vs migrasi | 11 tabel diverifikasi; 18 tabel | 21 tabel dan 1 view | Rahmat dan David | B-06 |
| `DISC-04`, `REV-A02-08`, `C-A02-21` | TASKS.md vs tracker | 52 paket | 56 paket | David | Draf ini §13.3; B-10; Batch C |
| `DISC-05`, `REV-A03-05` | Quality gate A-03 | 40 butir (39 lulus, 1 parsial) | Sebutan 41 butir | Koordinator | Dicatat; tidak memengaruhi konteks |
| `DISC-06`, `REV-A03-02`, `REV-A03-09` | `GAP-V2-016` | Satu ID campuran | `016A` Pareto (Medium) dan `016B` multi-outlet (Low) | David | Draf ini §10.5; B-12 |
| `DISC-07` | UI kasir vs backend | Promo dan poin di UI | Backend menagih bruto | Syafroni dan Rahmat | Draf ini §10.5; B-05 |
| Temuan B-01 | HANDOVER.md §2 | "Tiga role desktop target" | Empat role sebagai arah perencanaan | David | B-13 |
| Temuan B-01 | A-04 §11 vs §16 dan §21 | Kontinuitas "kondisional" | Hari pertama wajib | David, Rahmat, Naazmi | Draf ini §11.5; B-04 |
| Temuan B-01 | A-04 §21 (`INV-DOM16-008`) vs A-03 §31.2 dan DR-V2-024 | Backup eksternal terenkripsi komersial | Salinan eksternal sebagai syarat produksi | David, Rahmat, Naazmi | Draf ini §11.5; B-04; B-09 |
| Temuan B-01 | A-04 kolom sumber `DR-V2-*` | `DEC-009`, `DEC-014`, `DEC-019`, `DEC-020` hanya punya rekonsiliasi generik | Tidak ada `DR-V2` spesifik | David | B-04 |
| Temuan B-01 | A-04 DR-V2-024 vs §28.2 | "Rp900 juta per periode" | "Sekitar Rp900 juta tanpa periode" | David | Draf ini §4.3; angka diperlakukan sebagai laporan |
| Temuan B-01 | PROGRESS.md §3 vs HEAD | Baseline `487839e` | HEAD `01b3e0a` | Koordinator | Draf ini §3.4; laporan B-01 |

### 15.6 Register review dan penerusannya

| Kelompok | Topik | Sikap B-01 | Diteruskan ke |
| --- | --- | --- | --- |
| `REV-A02-01`, `REV-A02-02` | 118 kandidat `P0`; 153 target produksi | Diperlakukan sebagai kandidat, bukan task atau pengesahan (§9.4). | B-02, B-10; Batch C |
| `REV-A02-03` | 6 `OBS` belum terpetakan | Dirujuk sebagai `OBS1-012`, `013`, `014`, `OBS2-010`, `015`, `079` (A-02 §26). | B-02 |
| `REV-A02-04` | 130 `UNKNOWN` | Tinggal 2 `UNKNOWN` eksternal (kuota dan ToS). | B-02; B-13 |
| `REV-A02-05` | Pembacaan sumber parsial | Cakupan baca B-01 dicatat di Lampiran B. | — |
| `REV-A02-06` | Aktor terlalu luas | Aktor sistem dan pengambil keputusan dipisah (§6). | B-02; B-08 |
| `REV-A02-07` | Dependensi konseptual dan siklik | Rantai blokir dirujuk, bukan diurutkan di sini. | B-06, B-07; Batch C |
| `REV-A02-08` | 52 vs 56 paket | Dipertahankan sebagai selisih (§13.3). | B-10; Batch C |
| `REV-A03-01` | Versi DECISIONS.md | Acuan utama v0.2.3; arsip 0.2.1 dicatat. | B-04 |
| `REV-A03-02`, `REV-A03-09` | `GAP-V2-016` | Sub-disposisi `016A` dan `016B` dipakai (§10.5). | B-12 |
| `REV-A03-03` | Pemetaan test case runtime | Setiap `INV` runtime terverifikasi wajib menaut berkas uji. | B-10; B-13 |
| `REV-A03-04` | 197 berkas | Ditegaskan sebagai jumlah teridentifikasi (§10.1). | — |
| `REV-A03-05` | 40 vs 41 gate | Dicatat sebagai konflik pelaporan. | — |
| `REV-A03-06` | Klaim keandalan | 509/509 dibatasi pada tes terisolasi (§10.4). | — |
| `REV-A03-07` | `node:http` | Backend aktual dinyatakan sesuai kode (§10.2). | B-04; B-07 |
| `REV-A03-08` | Prioritas kandidat | Dilabeli kandidat (§9.4). | B-02; B-09 |
| `REV-A04-01` | Versi PRD | Acuan v0.4.0. | B-05 |
| `REV-A04-02` | Escape pipe pada tabel | Tabel draf ini diperiksa dengan skrip. | §18 |
| `REV-A04-03` | Support bundle | Dasar dan komprehensif dipisah (§11.5). | B-02; B-03; B-13 |
| `REV-A04-04` | Rujukan close guard | Rujukan ke `DR-V2-006` dipakai. | B-07 |
| `REV-A04-05` | Fixed-point skala 100 | Dilabeli kandidat; evaluasi di Batch B. | B-06 |
| `REV-A04-06` | Blokir hari pertama vs aktivasi | Kolom tingkat blokir dipakai (§15.2). | B-02; B-05 |
| `REV-A04-07` | Matriks 13 paket Batch B | Dipenuhi pada §16.2. | B-02..B-13 |
| `REV-A04-08` | Klaim bebas risiko | Mitigasi harga wajib regression test (§10.5). | B-05; B-13 |

## 16. Document Impact

### 16.1 Hubungan antardokumen

| Dokumen | Peran | Hubungan dengan dokumen ini |
| --- | --- | --- |
| `PROJECT-CONTEXT.md` | Konteks utama proyek. | Dokumen ini (draf). Merangkum dan menghubungkan; bukan spesifikasi. |
| `REQUIREMENTS.md` | Kebutuhan pengguna dan hasil demo. | Detail kebutuhan, `ADD`, `BIZ`, dan `U` dikunci di sana (B-02). |
| `FEATURES.md` | Fitur, menu, dan standar UI/UX. | Status fitur per `INV` dikunci di sana (B-03). |
| `DECISIONS.md` | Register keputusan. | Status keputusan dan `DR-V2` dikunci di sana (B-04). |
| `PRD.md` | Spesifikasi produk dan kriteria penerimaan. | Perilaku dan scope rilis dikunci di sana (B-05). |
| `DATABASE.md`, `ARCHITECTURE.md`, `AUTHORIZATION.md` | Rancangan teknis. | Detail skema, komponen, dan izin ada di sana (B-06, B-07, B-08). |
| `ROADMAP.md`, `TASKS.md` | Tahapan dan paket kerja. | Fase, jadwal, dan status paket ada di sana (B-09, B-10). |
| `OBSERVATION-CHECKLIST.md`, `GAP-ANALYSIS.md` | Validasi lapangan dan kesenjangan. | Daftar periksa dan gap ada di sana (B-11, B-12). |
| `HANDOVER.md` | Serah terima pengetahuan. | B-13. |
| `CONTEXT.md` | Notulen dan konteks awal. | Historis; tetap sumber kebutuhan awal. |
| Baseline Batch A (A-01 sampai A-04) | Bukti observasi, inventaris, audit, dan disposisi keputusan. | Sumber utama dokumen ini. Tetap `DRAFT`. |
| `AGENTS.md`, `PROGRESS.md`, `docs/laporan/` | Tata kelola kerja agent, checkpoint, dan bukti. | Prosedur; bukan sumber konteks bisnis. |

### 16.2 Matriks dampak ke paket B-02 sampai B-13

Matriks ini hanya memetakan dampak. Tidak ada dokumen lain yang diubah oleh B-01.

| Paket | Target | Konteks dari B-01 yang wajib dibawa | ID terkait |
| --- | --- | --- | --- |
| B-02 | `REQUIREMENTS.md` | Seluruh 30 `ADD`, 25 `BIZ`, 27 `U`, dan 9 `VAL` dengan pemisahan blokir hari pertama vs aktivasi fitur. Enam `OBS` hasil rekonsiliasi. Definisi gerbang (§11.1). "Diagnostik minimal" perlu dibuat eksplisit karena tidak memiliki ID `INV` sendiri (§11.5). Prioritas dan rilis berlabel kandidat. | `REV-A02-01..03`; `REV-A04-03`, `REV-A04-06` |
| B-03 | `FEATURES.md` | Status kode A-03 per `INV` (19, 67, 8, 102, 2, 2, 1). Fitur simulasi UI yang tidak didukung backend dihilangkan. `DEMO-01..24` adalah laporan, bukan kriteria penerimaan. Crosswalk 10 modul ke 20 domain dikonfirmasi (§9.5). | `GAP-V2-001`; `CH-A02-02` |
| B-04 | `DECISIONS.md` | `DR-V2-001..030` sebagai disposisi kandidat. Pembaruan `DEC-010` ke `node:http`. Arsip `DECISIONS_v0.2.1_REVISI.md` dicatat. `DEC-020` direkonsiliasi dengan arah Sheets dan Looker Studio. `DEC-009`, `DEC-014`, `DEC-019`, `DEC-020` perlu `DR-V2` spesifik (§15.5). Minimum pemulihan diselaraskan (§11.5). Rujukan PRD v0.2.0 diperbarui. | `DISC-01`, `DISC-02`, `DISC-08`; `CF-02` |
| B-05 | `PRD.md` | Versi naik dari v0.4.0. Cakupan hari pertama vs kondisional, pasca-rilis, dan komersial dikunci setelah pengelola memutuskan. Aturan mitigasi `GAP-V2-001` dan regression test. Pernyataan "observasi 7 Desember masih rencana" pada §2 dan §13 menjadi historis. Disposisi `INV-DOM12-001`, `INV-DOM12-002`, dan `INV-DOM06-005` yang belum diputuskan (§9.4). | `REV-A04-06`, `REV-A04-08`; `DISC-07` |
| B-06 | `DATABASE.md` | Jumlah tabel 21 dan 1 view. Migrasi `users.role`, unit dan konversi, `unit_cost_rp`, `cost_snapshot_rp`, dan `payments` 1:N. Fixed-point skala 100 tetap kandidat. Penerimaan tanpa foreign key supplier. | `DISC-03`; `REV-A04-05`; `DR-V2-003`, `DR-V2-010` |
| B-07 | `ARCHITECTURE.md` | Arsitektur `node:http`. Pengaman penutupan aplikasi. Kontrak split payment. Skala 50.000 produk. Isolasi Developer Control Center dan data yang boleh keluar (§12.4). Topologi satu PC dan skenario `BIZ-24` (§8.3). | `DR-V2-001`, `DR-V2-005`, `DR-V2-006`, `DR-V2-008`, `DR-V2-022`, `DR-V2-028` |
| B-08 | `AUTHORIZATION.md` | Matriks empat role desktop. Batas `SYSTEM_ADMIN` tanpa backdoor. Ownership `CF-05`. Penahanan akses tulis Manajer. Pemisahan dataset Manajer dan Owner. Aktor sistem vs pengambil keputusan (§6.2). | `DR-V2-019`, `DR-V2-020`, `DR-V2-021`; `CT-04`; `CF-01`, `CF-05`, `CF-13` |
| B-09 | `ROADMAP.md` | Pemisahan fase demo, hari pertama, pasca-rilis, komersial, dan masa depan. Tanggal historis vs target (§11.3). Jadwal 3–31 Desember pada v0.1.1 perlu ditinjau. Prosedur fallback bila produksi ditunda (§11.4). Kapasitas (§13.2). | `CF-09`; `REV-A03-08` |
| B-10 | `TASKS.md` | Pemetaan 52 paket dan 4 kandidat sebagai input konsolidasi. Gap baru sebagai temuan. Status pengerjaan bersumber dari tracker atau repo (§13.3). Tautan test case untuk `INV` runtime terverifikasi. | `DISC-04`; `REV-A03-03`; `C-A02-21` |
| B-11 | `OBSERVATION-CHECKLIST.md` | Item `VAL-01..09`, sampel ekspor RitelTeam, dan inventaris perangkat. Observasi 4 dan 7 Desember sudah dilaporkan sehingga status pada daftar periksa perlu ditandai. Pertanyaan `U-01..05` dan `U-26` tentang bukti dan izin. | `VAL-03`, `VAL-04`; `U-01`, `U-26` |
| B-12 | `GAP-ANALYSIS.md` | Baseline v0.2.0 dengan 107 `GAP` dan 16 `GAP-V2` beserta `016A` dan `016B`. Tiga gap kritis dan `GAP-083` tetap terbuka sampai bukti remediasi. Beda SHA audit dan HEAD dicatat, tanpa audit ulang. | `GAP-V2-001`, `004`, `012`; `GAP-083`; `REV-A03-02` |
| B-13 | `HANDOVER.md` | Teknisi cadangan dan prosedur darurat pemulihan akun (§11.5). Prasyarat transisi operasional (§11.4). Frasa "Tiga role desktop target" pada §2 diperbarui. Catatan metode verifikasi manifest pada working tree CRLF (laporan B-01). | `DR-V2-020`, `DR-V2-024`; `REV-A03-03` |

### 16.3 Dokumen pendukung yang terdampak lanjut

Sesuai A-04 §25.2, perubahan di Batch B berdampak lanjut ke `API_CONTRACT.md`, `BACKUP_RECOVERY.md`, `DEPLOYMENT.md`, `PERFORMANCE.md`, `TEST_PLAN.md`, dan `AGENTS.md`. Dampak itu ditangani oleh paket yang bersangkutan, bukan oleh B-01.

## 17. Glossary

| Istilah | Definisi | Catatan pada proyek ini |
| --- | --- | --- |
| HPP | Harga pokok penjualan: biaya per unit barang yang dijual, dipakai untuk menghitung laba kotor. | Metode belum dipilih (`BIZ-04`). Kandidat: Weighted Average Cost (DR-V2-010). |
| Markup | Persentase keuntungan terhadap biaya: (harga jual − HPP) dibagi HPP. | Definisi resmi menunggu `BIZ-05`. Contoh: Rp2.905 ke Rp3.500 menghasilkan markup 20,48%. |
| Margin | Persentase keuntungan terhadap harga jual: (harga jual − HPP) dibagi harga jual. | Contoh yang sama menghasilkan margin 17%. |
| Split payment | Satu transaksi dibayar dengan dua metode atau lebih. | Kandidat. Belum ada di kode (`GAP-V2-003`; DR-V2-017). Contoh: Rp25.000 = tunai Rp10.000 + QRIS Rp15.000 (FR-028). |
| Split bill | Satu transaksi dibagi menjadi beberapa tagihan atau pembayar. | Kandidat pasca-rilis (`C-A02-14`; DR-V2-017). |
| Alokasi | Hak belanja bulanan, misalnya untuk pegawai atau dosen kampus. | Berbeda dari piutang (`BIZ-13`, `BIZ-16`). Kebijakan `PENDING`. |
| Piutang | Saldo yang harus dibayar member atas pembelian kredit. Bukan penerimaan kas. | `FR-035`; `BIZ-12`. |
| Stok opname | Penghitungan fisik persediaan, dilanjutkan penyesuaian selisih dengan persetujuan. | `BIZ-11`; DR-V2-013. |
| Mutasi | Perubahan stok yang tercatat pada ledger (masuk, keluar, koreksi). Istilah ini juga dipakai untuk perpindahan barang antar-outlet. | Ledger: DOM-06. Antar-outlet: DOM-07 (`FUTURE`). |
| Konsinyasi | Barang dari supplier yang pembayarannya diselesaikan setelah terjual atau dikembalikan. | Belum ditetapkan (`U-09`; DR-V2-014; `V2-WP-054`). |
| BCP | Business Continuity Plan: rencana agar operasi toko tetap berjalan saat terjadi gangguan. | Belum ada (`GAP-V2-012`; ADD-024). |
| DRP | Disaster Recovery Plan: rencana memulihkan data dan sistem setelah bencana. Termasuk RPO (batas kehilangan data) dan RTO (batas lama pemulihan). | Belum ada; target RPO dan RTO belum ditetapkan (ADD-025). |
| DCC | Developer Control Center: pusat kendali teknis kandidat untuk pengembang (registrasi instalasi, heartbeat, notifikasi), terpisah dari data bisnis. | Kandidat komersial (DR-V2-022; ADD-023). |
| Ledger | Catatan mutasi yang hanya ditambah dan tidak diedit atau dihapus. | Fondasi existing (A-03 §9). |
| Sandbox | Lingkungan terisolasi dengan identitas aplikasi, direktori data, dan konfigurasi sendiri untuk demo dan pengujian. | `id.kampus.pos.sandbox`. |
| Idempotensi | Sifat permintaan yang diulang memberi hasil sama dengan satu kali eksekusi. | `attemptKey`, `receiptKey`, `closeKey`, `adjustmentKey`. |
| QRIS manual | Kasir memeriksa keberhasilan dan nominal pada aplikasi merchant resmi, lalu mencatatnya di POS tanpa integrasi bank. | DEC-016; SOP `PENDING` (`VAL-01`). |
| EDC | Electronic Data Capture: mesin pembayaran kartu. | Pencatatan manual kandidat (`BIZ-25`). |
| ESC/POS | Protokol perintah cetak untuk printer thermal. | Belum ada driver; uji fisik `NOT RUN`. |
| PPN dan PKP | Pajak Pertambahan Nilai dan Pengusaha Kena Pajak. | Status SAM Mart belum disahkan (`BIZ-06`). |
| Pareto | Analisis prioritas produk berdasarkan metrik tertentu. | Formula RitelTeam tidak diketahui (`U-16`). |
| Cutover | Perpindahan resmi dari sistem lama ke sistem baru. | Prasyarat dan fallback: §11.4. |
| UAT | User Acceptance Testing: pengujian penerimaan oleh pengguna dan pengelola. | `NOT RUN`. |
| Read-only | Profil yang hanya dapat membaca data tanpa mengubah. | Manajer dan Owner (`CT-04`). |

## 18. Quality Gate

### 18.1 Acceptance criteria paket B-01

| ID | Kriteria | Expected | Actual / evidence | Status |
| --- | --- | --- | --- | --- |
| B-01-AC-01 | Konteks historis dan target V2 tidak tercampur. | Setiap fakta, keputusan, dan target dapat dibedakan antara historis, kandidat, dan pending. | §1.1 label isi; §1.2 lima dimensi status; §3.2 tiga lapis konteks; §3.3 kolom status pada timeline; §3.5 keputusan historis; §3.6 arah baru; §10.1 batas snapshot; §11.3 tanggal historis. | PASS |
| B-01-AC-02 | Omzet hanya sebagai laporan belum diverifikasi; tidak ada KPI buatan. | Tidak ada omzet, KPI, atau target yang dinyatakan sebagai fakta. | §2 dan §4.3 menyebut omzet hanya sebagai laporan koordinator tanpa periode. Indikator §5.2 berlabel kandidat. Angka performa tidak ditetapkan. Konflik redaksi "per periode" dicatat di §15.5. | PASS |
| B-01-AC-03 | Seluruh 20 domain dan 30 ADD dirujuk; scope aktivasi tidak dikunci tanpa pengelola. | 20 domain dan 30 `ADD` tercakup; disposisi berlabel kandidat. | §9.2 (20 baris, total 201 `INV`) dan §9.3 (30 baris). Hitungan diverifikasi ulang dengan parser. §9.4 menyatakan 81 kandidat bukan task dan 153 bukan pengesahan. | PASS |
| B-01-AC-04 | Topologi, role aktual/target, backend aktual, biaya, dan gate sesuai sumber. | Setiap butir sesuai sumber dan dicantumkan sumbernya. | Topologi §8.1 dan §8.3; role §8.2; backend §10.2; biaya §12.1 dan §12.2; gate §11.1 dan §11.2. | PASS |
| B-01-AC-05 | Setiap pertanyaan pengelola memiliki owner dan bukti yang diperlukan. | 25 `BIZ`, 9 `VAL`, dan 27 `U` memiliki pemilik dan bukti atau tindakan validasi. | §15.2, §15.3, §15.4. Kolom "bukti yang diperlukan" dan "pemilik validasi" berlabel usulan B-01. | PASS |
| B-01-AC-06 | Perubahan konteks dipetakan ke dokumen B berikutnya. | Kedua belas paket B-02..B-13 memuat dampak dan ID terkait. | §16.2; register review §15.6; crosswalk v0.1.1 di Lampiran A. | PASS |

Status di atas adalah penilaian mandiri agent dan menunggu review koordinator.

### 18.2 Pemeriksaan dokumen

| ID | Pemeriksaan | Metode | Hasil aktual | Status |
| --- | --- | --- | --- | --- |
| QG-01 | Struktur 19 bagian wajib dan 2 lampiran, berurutan. | Skrip Node: urutan heading `## `. | 21 heading `## ` pada urutan yang diharapkan dan 69 sub-bagian `### `. | PASS |
| QG-02 | Tabel Markdown valid. | Skrip: hitung baris pemisah tabel, lalu jumlah kolom per baris dengan penanganan pipe yang di-escape. | 55 tabel; seluruh baris memiliki jumlah kolom yang sama dengan kepala tabelnya; tidak ada tabel kosong. | PASS |
| QG-03 | Tautan dan anchor valid. | Skrip: resolusi path relatif dari lokasi draf dan pencocokan slug heading. | 11 tautan: 8 mengarah ke berkas yang ada dan 3 anchor ditemukan. | PASS |
| QG-04 | ID unik dan tertelusur ke sumber. | Skrip: ekstraksi ID bentuk lengkap pada 24 namespace dan pembandingan dengan korpus sumber. Notasi singkat dan rentang tidak terhitung. | 386 ID unik, seluruhnya ditemukan di sumber. Rincian metode dan selisih angka: laporan `B-01.md`. ID milik B-01 unik: `C` 12, `G` 6, `ASM-B01` 12, `B-01-AC` 6. | PASS |
| QG-05 | Hitungan register sesuai baseline. | `grep` dan `awk` pada register sumber. | `INV` 201 pada 20 domain; `FEAT` 103; `DEMO` 24; `BIZ` 25; `ADD` 30; `OBS` 114; `F` 86; `NOT` 44; `U` 27; `VAL` 9; `DR-V2` 30; `C-A02` 30; `OD-A02` 30; `GAP` 107; `GAP-V2` 18 ID (16 kanonis dengan sub-disposisi 016A dan 016B); `DEC` 23; `REV` 25. Prioritas P0 118 (19 + 46 + 14 + 4 + 28 + 7), P1 65, P2 16, P3 2. Disposisi 12, 6, 81, 66, 3, 10, 18, 5. | PASS |
| QG-06 | Diff terhadap baseline. | `git diff --stat 09d990f..01b3e0a`; crosswalk v0.1.1. | 37 berkas berubah (+9.609 baris, −4 baris), seluruhnya dokumentasi dan perencanaan; 0 berkas kode. Crosswalk memetakan 24 bagian v0.1.1. | PASS |
| QG-07 | Tidak ada data sensitif. | Skrip: pola kunci privat, token, JWT, email, telepon, URL dengan kredensial, penetapan sandi, dan ID spreadsheet. | 0 temuan. | PASS |
| QG-08 | Tidak ada berkas terlacak yang berubah. | `git status --short`; `git diff --stat`. | Hanya draf ini dan laporan `B-01.md` yang baru. Empat item untracked pengguna yang sudah ada dipertahankan. | PASS |
| QG-09 | Integritas library perencanaan. | Verifikasi `MANIFEST.sha256` dengan normalisasi LF. | 29/29 cocok setelah carriage return pada baris manifest diabaikan. Perintah README §6 yang dijalankan apa adanya menghasilkan 0/29 pada working tree CRLF (temuan pada laporan B-01). | PASS |

### 18.3 Yang tidak dijalankan

- Tidak ada pengujian aplikasi, eksekusi test suite, atau audit kode baru. Bukti 509/509 adalah bukti historis A-03.
- Spreadsheet HAHAHA (tracker) tidak dibaca. Status pengerjaan paket di luar repo tidak diverifikasi.
- Foto observasi asli, notulen rapat, dan dokumen pembukuan toko tidak diperiksa.
- `DECISIONS_v0.2.1_REVISI.md`, `docs/research/GAP-ANALYSIS.md` v0.1.1, serta dokumen arsitektur, keamanan, dan operasi tidak dibaca langsung; isinya dirujuk melalui A-03 dan A-04.

## 19. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-03 | Draft konteks SAM Mart POS berdasarkan arahan koordinator dan pemeriksaan dokumentasi existing. | DRAFT (`HISTORICAL`) |
| 0.1.1 | 2026-12-03 | Klarifikasi topologi perangkat dan tingkat keputusan; catatan prototype Looker Studio dan target EDC; referensi dikunci ke snapshot commit; gate penerimaan berdasarkan scope rilis. | DRAFT (dokumen aktif) |
| 0.2.0-DRAFT | 2026-12-12 | Draf paket B-01: rekonsiliasi konteks dengan Batch A dan kondisi aktual pada HEAD `01b3e0a`. Struktur 19 bagian, crosswalk dari v0.1.1, register asumsi, risiko, dan pertanyaan pengelola, matriks dampak ke B-02..B-13, glosarium, dan quality gate. | DRAFT — menunggu review koordinator |

## Lampiran A: Crosswalk terhadap PROJECT-CONTEXT.md v0.1.1

Tidak ada isi v0.1.1 yang dibuang. Setiap bagian lama dipetakan ke lokasi baru beserta perlakuannya.

| Bagian v0.1.1 | Lokasi pada draf | Perlakuan |
| --- | --- | --- |
| 1. Document Control | §1 | Diperbarui: versi draf, baseline HEAD, label isi, lima dimensi status. |
| 2. Purpose | Catatan pembuka; §16.1 | Dipertahankan sebagai batas dokumen. |
| 3. Project Overview | §2; §3.1 | Dipertahankan. Nama aplikasi, tagline, repositori, tim, dan model operasional tidak berubah. |
| 4. Business Background | §3.1; §4.1 | Dipertahankan. |
| 5. Project History | §3.3; §3.4 | Diperbarui: kejadian Desember ditambahkan; observasi 7 Desember menjadi 4 dan 7 Desember dengan status dilaporkan; target diberi status historis. |
| 6. Team and Responsibilities | §6; §13.1 | Dipertahankan; batas review dan jumlah paket ditambahkan. |
| 7. Current System Baseline | §10 | Diperbarui: backend aktual `node:http`; role aktual; perangkat; status implementasi per `INV`. |
| 8. Development Objectives | §5.1 | Dipertahankan. |
| 9. Project Scope (10 modul) | §9.5 | Dipetakan ke 20 domain. |
| 10. User Roles and Platforms | §6; §8.2 | Diperbarui: tiga role menjadi empat role sebagai arah perencanaan. |
| 11. Technical Direction | §5.3; §8.4; §10 | Prinsip dipertahankan. Rujukan Supabase dan mekanisme backend mengikuti kondisi aktual. |
| 12. Online Monitoring Strategy | §8.4; §12.3; §12.4 | Dipertahankan: satu arah, kandidat, dan larangan. |
| 13. UI/UX Principles | §14.4 | Dipindahkan. |
| 14. Security and Development Principles | §13.4; §14.4 | Dipindahkan. |
| 15. Constraints | §14.1 | Dipertahankan dan diberi ID. |
| 16. Confirmed Decisions | §3.5; §3.6 | Diperbarui dengan disposisi A-04. |
| 17. Proposed Decisions and Assumptions | §3.6; §14.2 | Diperbarui. Asumsi diberi ID dan pemilik validasi. |
| 18. Pending Business Requirements | §15.2 | Dipertahankan; ditambah tingkat blokir, bukti, dan tautan. |
| 19. Project Roadmap Overview | §11; §13.3 | Fase PH-00..PH-10 tidak berubah. Rincian tetap di ROADMAP. |
| 20. Documentation Ecosystem | §16.1 | Dipertahankan. |
| 21. Risks and Dependencies | §11.4; §12.5; §15.1 | Diperluas dengan register risiko A-03. |
| 22. Success Criteria | §5.2 | Dipertahankan sebagai kandidat. |
| 23. References | Lampiran B | Diperbarui dengan SHA dan cakupan baca. |
| 24. Revision History | §19 | Digabung. |

## Lampiran B: Source Register

Tanggal akses seluruh sumber: 2026-12-12. SHA-256 dihitung pada representasi LF kanonik dan sama dengan nilai pada `MANIFEST.sha256` (diverifikasi 29/29). Blob Git diambil dari `git ls-tree HEAD`.

| Sumber | Lokasi | Versi | Hash | Cakupan baca | Keterbatasan |
| --- | --- | --- | --- | --- | --- |
| A-01 | `docs/planning/v2/baseline/OBSERVATION-RESULTS.md` | 0.1.1 | SHA-256 `4bce7ec3a747ba21a9ab595ee3a0aa3f4087094643894fa1892ae04a8f5f2f62` | Penuh: §1–6, §10–16, §20–22. Diparse: §8 (ID dan judul `F`), §9 (`NOT`), §19 (kolom status). | §7, §17, §18 tidak dibaca baris per baris. Foto asli tidak tersedia. |
| A-02 | `docs/planning/v2/baseline/FEATURE-INVENTORY.md` | 0.1.0 | SHA-256 `1b8088c0bba8f5fc87d3b0bcb4e1d13a0326ab07b6b9d61f373df6485488981f` | Penuh: §1–8, §10–18, §26. Diparse: §7, §9 (nama kemampuan per domain), §23 (baris `DEMO`). | §19–22, §24–25, §27–30 tidak dibaca penuh. |
| A-03 | `docs/planning/v2/baseline/GAP-ANALYSIS.md` | 0.2.0 | SHA-256 `ee49dcf7f860306d98c03a7295b8ce7fc67b19b2925580209603b578669ea8c5` | Penuh: §2, §4–10, §12–23, §31–34. Diparse: §26.1 (kolom terpilih), §27. | §11, §24–25, §26.2, §28–30, §35–38 tidak dibaca penuh. |
| A-04 | `docs/planning/v2/baseline/DECISION-REGISTER.md` | 0.1.1 | SHA-256 `881fef2243b0de892d89cdef879be63fd9a943af58a13cb802f080e8fef85661` | Penuh: §1–19, §22–31. Diparse: §20–21 (hitungan per kategori dan per disposisi; baris terpilih). | Baris rincian §20–21 tidak dibaca satu per satu. |
| PRD | `docs/product/PRD.md` | 0.4.0 | Blob `0b1e027f8d18` | Penuh: §1–5, §13. | §6–12 tidak dibaca. |
| DECISIONS | `docs/product/DECISIONS.md` | 0.2.3 | Blob `4731d02d67e0` | Penuh: §1–3, §10–16. | §4–9 tidak dibaca penuh. Arsip `DECISIONS_v0.2.1_REVISI.md` tidak dibaca. |
| ROADMAP | `docs/product/ROADMAP.md` | 0.1.1 | Blob `92998f42aa4c` | Penuh: §1–4, §9, §14–15, §17. | §5–8, §10–13 tidak dibaca penuh. |
| HANDOVER | `docs/HANDOVER.md` | 0.1.1 | Blob `89c57786ba75` | Penuh: §1–3, §8–10, §13–14. | §4–7, §11–12 tidak dibaca. |
| TASKS | `docs/product/TASKS.md` | 0.4.0 | Blob `4cf966af3cf5` | Penuh: §1–2, §9–10, §12. Diparse: hitungan kartu `V2-WP` dan readiness pada §3. | §3 (selain kolom readiness), §4–8, §11, §13–14 tidak dibaca. |
| PC v0.1.1 | `PROJECT-CONTEXT.md` | 0.1.1 | Blob `0399229e7b38` | Penuh (377 baris). | — |
| CTX v0.1.0 | `CONTEXT.md` | 0.1.0 | Blob `35824d98c90f` | Penuh (292 baris). | Notulen dan PDF rancangan awal tidak tersedia di repo. |
| README | `README.md` | — | Blob `99f96ba4ad43` | Penuh (143 baris). | Masih memakai konteks MVP. |
| AGENTS | `AGENTS.md` | HEAD `01b3e0a` | Blob `93317598ca2c` | Penuh (disediakan pada konteks sesi). | — |
| PROGRESS | `PROGRESS.md` | 0.4.0 | Blob `cb96b3e3e307` | Penuh (177 baris). | Baseline yang tercantum masih `487839e`. |
| Planning v2 | `docs/planning/v2/README.md`, `MASTER-RESUME-PROMPT.md`, `prompts/B-01.md` | v2.0 | Terverifikasi melalui `MANIFEST.sha256` | Penuh. `prompts/B-01.md` dibandingkan dengan prompt tempelan pengguna: identik. | — |
| Laporan dan template | `docs/laporan/README.md`, `docs/laporan/BATCH-H.md`, `docs/templates/NON-CODING-REPORT.md` | — | — | Penuh. | — |
| Git | `git status`, `git log`, `git diff`, `git ls-tree` | HEAD `01b3e0a` | — | Dijalankan pada sesi B-01. | Fetch jauh tidak dijalankan; `origin/master` adalah nilai lokal. |

**`MISSING SOURCE`: tidak ada.** Sumber yang tersedia namun tidak diperiksa: spreadsheet HAHAHA, foto observasi asli, notulen rapat, `LAPORAN RANCANGAN AWAL.pdf`, `docs/research/GAP-ANALYSIS.md` v0.1.1, `docs/research/OBSERVATION-CHECKLIST.md`, dan dokumen arsitektur, keamanan, serta operasi.
