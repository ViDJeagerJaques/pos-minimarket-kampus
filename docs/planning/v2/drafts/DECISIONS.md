# DECISIONS — SAM Mart POS V2

> **Draf paket `B-04` — bukan dokumen aktif.** Berkas ini disusun dari sumber aktual pada `master` `01b3e0a` dan belum direview. Dokumen aktif tetap [`DECISIONS.md`](../../../product/DECISIONS.md) v0.2.3 sampai koordinator menyetujui integrasi. Draf ini tidak mengesahkan aturan bisnis, tidak menutup gap, dan bukan bukti persetujuan pengelola.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Decisions — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.0-DRAFT` — kandidat pengganti `DECISIONS.md` v0.2.3 |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi produksi |
| Last Updated | 2026-12-14 |
| Document Owner | Project Coordinator (David) |
| Paket | `B-04` — Master Prompt Library v2.0; prasyarat A-04, B-01–B-03 |
| Disusun oleh | AI agent (sesi Opencode) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/DECISIONS.md` |
| Lokasi target | `docs/product/DECISIONS.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-04-decisions`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | Draf B-01 [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md), B-02 [`REQUIREMENTS.md`](REQUIREMENTS.md), dan B-03 [`FEATURES.md`](FEATURES.md), semuanya sudah direview koordinator |
| Arsip yang direkonsiliasi | [`DECISIONS_v0.2.1_REVISI.md`](../../../product/DECISIONS_v0.2.1_REVISI.md) v0.2.1; dokumen aktif v0.2.3 |
| Status pengerjaan paket | Lihat [Quality Gate](#16-quality-gate) dan laporan [`B-04.md`](../../../laporan/B-04.md) |

Tautan pada draf ini relatif terhadap lokasi draf. Saat integrasi ke `docs/product/`, seluruh tautan wajib di-dasar ulang oleh koordinator. Label dan lima dimensi status mengikuti [draf B-01 §1.1–1.2](PROJECT-CONTEXT.md#12-lima-dimensi-status-yang-tidak-boleh-dicampur).

## 2. Governance and Status

### 2.1 Status keputusan

| Status | Makna pada draf ini | Boleh berubah menjadi ACCEPTED hanya jika |
| --- | --- | --- |
| `HISTORICAL ACCEPTED` | Keputusan lama yang dipertahankan dengan jejak; bukan pengesahan SOP baru. | Tidak perlu diubah; tetap dicatat. |
| `ACCEPTED` | Keputusan teknis/koordinator yang sudah dokumenter. | Ada bukti persetujuan tertulis dan cakupan tidak melebihi yang disetujui. |
| `PROPOSED` / `RECOMMENDED` | Arah usulan A-04 atau rekomendasi agent. | Review koordinator, lalu pengelola bila menyentuh aturan bisnis. |
| `PENDING` | Menunggu jawaban manusia; tidak boleh diasumsikan. | Jawaban validasi dari pemiliknya beserta bukti. |
| `SUPERSEDED WITH TRACEABILITY` | Digantikan keputusan baru tanpa menghapus histori. | Keputusan pengganti terdokumentasi dan alasan tercatat. |

Status `DEC-016` dan `DEC-023` adalah **status gabungan**: pilihan teknis QRIS manual/penundaan QRIS otomatis `ACCEPTED`, tetapi SOP dan detail layanan pembayaran eksternal tetap `PENDING`. Draf ini tidak menyederhanakan keduanya menjadi `ACCEPTED` penuh. `DEC-022` tetap `SUPERSEDED` oleh `DEC-005`/`DEC-011` dengan jejak.

### 2.2 Lima dimensi yang tidak dicampur

Dimensi status implementasi A-03 (`IMPLEMENTED VERIFIED`/`PARTIAL`/`NOT IMPLEMENTED CONFIRMED`/`CONFLICT`/`PLANNED`/`UNKNOWN`/`NOT APPLICABLE`), tingkat verifikasi (`RUNTIME VERIFIED`/`STATIC VERIFIED`/`not run`/`blocked`/`N/A`), persetujuan keputusan, readiness pekerjaan (`READY`/`CONDITIONAL`/`BLOCKED`/`DEFERRED`), dan status pengerjaan (`NOT STARTED`..`DONE`) adalah dimensi terpisah. Rekomendasi `RECOMMENDED` tidak sama dengan implementasi selesai; `HISTORICAL ACCEPTED` tidak sama dengan bebas bug; `PENDING` tidak berubah otomatis saat dokumentasi direvisi.

### 2.3 Kewenangan pengesahan

| Pemangku kepentingan | Kewenangan | Register yang ditandatangani |
| --- | --- | --- |
| Pengelola SAM Mart UMRI | Aturan bisnis, SOP toko, hardware, cutover RitelTeam, dan GO-LIVE. | `BIZ-01..25`, `VAL-01..08`, `DR-V2-009..019`, `021`, `024`, `026..029` |
| David (koordinator) | Sinkronisasi scope, arsitektur, skema DB, dan review integrasi. | `DR-V2-001..030`, `REV-A02/A03`, rekonsiliasi 52 vs 56 WP |
| Rahmat (backend/integrasi) | Kontrak backend, SQLite/migrasi, checkout, security, backup/sync. | `DR-V2-001`, `003`, `005..008`, `020`, `022..025`, `030` |
| Syafroni (frontend/UI/UX) | UI kasir/admin, close guard UI, AutoSave, shortcut, aksesibilitas. | `DR-V2-004`, `006`, `008`, `017`, `025`, `026` |
| Naazmi (QA/dokumentasi) | Uji perangkat fisik, test plan keandalan, UAT, pilot, dan SOP. | `VAL-04/06`, 25 skenario keandalan, berita acara UAT/pilot |

Sumber: A-04 §24. Technical review bukan pengesahan bisnis. Tidak ada approval yang dianggap terjadi hanya karena tabel ini ditulis.

## 3. Historical DEC Register

Kartu `DEC-001..023` dipertahankan dari `DECISIONS.md` v0.2.3 §4–§7. Kolom `DR-V2` diambil dari rujukan eksplisit pada A-04 §19.1. Empat keputusan (`DEC-009`, `DEC-014`, `DEC-019`, `DEC-020`) pada A-04 §5.1 hanya memiliki rujukan generik "`DR-V2-*` & `BIZ-*` terkait" tanpa ID spesifik — temuan B-01 §6 dicatat, dan usulan pasangan pada draf ini diberi label kandidat, bukan keputusan.

| DEC | Judul | Kategori | Status | Tanggal | DR-V2 terkait | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| DEC-001 | Satu aplikasi dan dua role awal | Produk | ACCEPTED | 9 November 2026, diskusi ranc | — | perlu dikonfirmasi: Arti gudang dan kemungkinan peran tambahan mela |
| DEC-002 | Satu PC kasir untuk MVP | Produk | ACCEPTED | — | DR-V2-028 | perlu dikonfirmasi: Apakah PC khusus kasir dan apakah admin perlu p |
| DEC-003 | Local-first dan transaksi offline | Arsitektur | ACCEPTED | — | DR-V2-002 | perlu dikonfirmasi: Arti real-time post dan cakupan cloud melalui D |
| DEC-004 | SQLite sebagai database operasional lokal | Arsitektur | ACCEPTED | — | DR-V2-003 | perlu dikonfirmasi: Skema, migrasi dan pengaturan database. |
| DEC-005 | Target distribusi desktop Windows | Arsitektur | ACCEPTED | 9 November 2026, diskusi ranc | DR-V2-002 | perlu dikonfirmasi: Perangkat, cara instalasi dan kandidat wrapper  |
| DEC-006 | Gangguan sesi atau aplikasi mempertahankan  | Aturan bisnis | ACCEPTED | 9 November 2026, diskusi ranc | — | perlu dikonfirmasi: Prosedur bila kasir pemilik shift tidak tersedi |
| DEC-007 | Penjualan dan mutasi stok konsisten | Aturan bisnis | ACCEPTED | — | DR-V2-003 | perlu dikonfirmasi: Detail kontrak retry, skema, dan cara rekonsili |
| DEC-008 | Satu repositori dan target biaya perangkat  | Operasional | ACCEPTED | — | — | perlu dikonfirmasi: Ketersediaan perangkat dan biaya operasional ak |
| DEC-009 | Modul Kasir dan Admin/Inventaris | Produk | PROPOSED | — | DR-V2-028, DR-V2-019 (kandidat) | A-04 §5.1 hanya rujukan generik; belum terikat ID spesifik; perlu dikonfirmasi: Petugas gudang, alur pembelian, dan akses admin. |
| DEC-010 | Stack frontend dan backend lokal | Arsitektur | PROPOSED | — | DR-V2-001 | perlu dikonfirmasi: Versi dependensi, kompatibilitas paket Windows  |
| DEC-011 | Electron sebagai kandidat desktop wrapper | Arsitektur | PROPOSED | — | DR-V2-002 | perlu dikonfirmasi: RAM, prosesor, disk, Windows, scanner, printer  |
| DEC-012 | Satu shift aktif dan tutup eksplisit | Aturan bisnis | PROPOSED | — | DR-V2-018 | perlu dikonfirmasi: SOP serah terima, otorisasi penutupan dan penga |
| DEC-013 | Identitas checkout, pemulihan, dan cetak pa | Arsitektur | PROPOSED | — | — | perlu dikonfirmasi: Persistensi identitas, kontrak status, dan pros |
| DEC-014 | Kontrol backend dan izin per operasi | Keamanan | PROPOSED | — | DR-V2-019 (kandidat) | A-04 §5.1 hanya rujukan generik; belum terikat ID spesifik; perlu dikonfirmasi: Matriks final, akun dengan dua fungsi, akses ad |
| DEC-015 | Backup lokal dan uji restore | Operasional | PROPOSED | — | DR-V2-024 | perlu dikonfirmasi: Interval, retensi, lokasi, penanggung jawab, to |
| DEC-020 | Supabase sebagai kandidat cloud fase lanjut | Arsitektur | PROPOSED | — | DR-V2-030, DR-V2-022 (kandidat) | A-04 §5.1 hanya rujukan generik; belum terikat ID spesifik; perlu dikonfirmasi: Arti real-time post, satu/dua arah, hubungan de |
| DEC-016 | Metode pembayaran dan prosedur setoran | Aturan bisnis | ACCEPTED untuk pilihan teknis QRIS manual pada MVP  | — | DR-V2-017 | status gabungan: teknis ACCEPTED, SOP/detail PENDING; perlu dikonfirmasi: QRIS milik merchant minimarket atau rekening pr |
| DEC-017 | Retur, void, refund, dan member kredit | Produk | PROPOSED (defer untuk MVP, belum disetujui pengelol | — | DR-V2-015 | perlu dikonfirmasi: Apakah ada transaksi kredit/member aktif atau r |
| DEC-018 | Kebijakan stok, penerimaan dan filter lapor | Aturan bisnis | PROPOSED (rancangan minimal untuk cutover) | — | — | perlu dikonfirmasi: Stok awal dan hasil opname, siapa berhak koreks |
| DEC-019 | Supervisor, akses lintas perangkat, dan kio | Keamanan | PENDING | — | DR-V2-019, DR-V2-028 (kandidat) | A-04 §5.1 hanya rujukan generik; belum terikat ID spesifik; perlu dikonfirmasi: Kewenangan, perangkat yang dipakai, penguncian  |
| DEC-021 | Pilot dan perpindahan dari sistem lama | Operasional | PROPOSED (target bisnis 14 hari; cutover belum dise | — | DR-V2-029 | perlu dikonfirmasi: Tanggal berakhir yang tepat, apakah 25 November |
| DEC-023 | Pembayaran digital dan e-wallet | Produk | ACCEPTED untuk menunda integrasi QRIS otomatis pada | — | DR-V2-017 | status gabungan: teknis ACCEPTED, SOP/detail PENDING; perlu dikonfirmasi: Pemilik rekening merchant, penyedia QRIS, bentu |
| DEC-022 | Chrome sebagai pengalaman pengguna yang dit | Arsitektur | SUPERSEDED | — | — | SUPERSEDED oleh DEC-005/DEC-011; perlu dikonfirmasi: Wrapper dan perangkat melalui DEC-011. |

Ringkasan: 23 `DEC` dipertahankan (8 `ACCEPTED`, 10 `PROPOSED`, 1 `PENDING`, 2 status gabungan, 1 `SUPERSEDED`, 1 lain — mengikuti kartu sumber). Empat keputusan dengan rujukan generik diberi pasangan kandidat, bukan keputusan.

## 4. VAL Register

Sembilan `VAL-01..09` berasal dari `DECISIONS.md` v0.2.3 §12. Seluruhnya `PENDING`; `VAL-01` dan `VAL-05` tetap syarat sebelum penggunaan produksi, dan `VAL-07`/`VAL-08` adalah blocker scope/cutover.

| VAL | Pertanyaan | Owner | Blocker | Status | Dampak |
| --- | --- | --- | --- | --- | --- |
| VAL-01 | QRIS atas nama merchant siapa dan notifikasi apa yang benar-benar diterima? | Pengelola/kasir | BLOCKER | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-02 | Ada transaksi member/kredit/retur yang wajib ditangani pada hari pertama? | Pengelola | BLOCKER | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-03 | Bisa ekspor data master produk, barcode, harga, dan stok dari sistem lama? | Pengelola + David | BLOCKER | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-04 | Spesifikasi Windows, scanner, printer dan hasil uji installer? | Rahmat, Syafroni, Naazmi | BLOCKER | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-05 | SOP shift, modal, setoran, selisih, pembayaran QRIS pending? | Pengelola + David | BLOCKER | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-06 | Metode backup, retensi, media eksternal, dan restore berhasil? | Rahmat + Naazmi | BLOCKER | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-07 | Apakah dashboard perlu laporan supplier/departemen untuk cutover? | Pengelola | BLOCKER untuk scope | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-08 | Kapan tepatnya langganan habis dan adakah masa perpanjangan? | Pengelola | BLOCKER untuk cutover | PENDING | Wajib dijawab sebelum gate terkait |
| VAL-09 | QRIS otomatis / cloud / member fase berikutnya? | Pengelola + tim | NONBLOCKING bila ditunda | PENDING | Dapat ditunda dengan koordinasi |

## 5. Revision Reconciliation

`DECISIONS_v0.2.1_REVISI.md` tersedia di repo dan dibaca penuh pada sesi ini; tidak ada `MISSING SOURCE`. Perbedaan yang relevan:

| Aspek | v0.2.1 (arsip) | v0.2.3 (aktif) | Perlakuan draf |
| --- | --- | --- | --- |
| Judul §10 | `Revision Impact and Required Document Updates (11 November 2026)` | `Dampak keputusan terhadap dokumen dan implementasi (11 November 2026)` | Makna historis dipertahankan; tidak dianggap keputusan baru. |
| Pernyataan PRD di §10 | PRD akan diusulkan dibatasi untuk MVP; belum otomatis direvisi. | PRD sudah direvisi dalam baseline product; implementasi dan SOP belum diverifikasi. | Posisi v0.2.3 dipakai, tetapi verifikasi SOP tetap `PENDING`. |
| Catatan revisi §13 | `v0.2.1`; menggantikan draf v0.2.0 untuk review. | `v0.2.3`; sinkron dengan PRD v0.3.1, SCOPE v0.1.1, USER_STORIES v0.1.1, ACCEPTANCE_CRITERIA v0.1.1, TASKS v0.2.1. | Dicatat sebagai riwayat; tidak menimpa arsip. |
| Bagian tambahan | Tidak ada §14/§16. | §14 `Baseline paket product dan perubahan ruang lingkup`; §16 `Batas keputusan yang boleh dianggap final` + catatan sandbox 25 November 2026. | Dipertahankan sebagai batas keputusan. |
| Referensi | §14 references. | §15 references; PRD v0.2.0 disebut draf sumber awal, baseline PRD v0.3.1. | **Konflik versi dicatat** (lihat bawah). |

**Konflik versi PRD.** Dokumen aktif DECISIONS v0.2.3 §13/§15 merujuk PRD v0.3.1 (dan v0.2.0 sebagai draf awal), sedangkan checkout aktual memakai PRD **v0.4.0** — versi yang dipakai B-01, B-02, dan B-03. Draf ini tidak mengubah referensi dokumen aktif; koordinator/B-05 perlu menyelaraskan. Tidak ada klaim bahwa PRD v0.3.1 sudah diverifikasi pada checkout ini.

Seluruh 23 `DEC` dan 9 `VAL` hadir identik di kedua versi; 0 ID yang hilang atau ditambahkan. Selisih hanya pada struktur dan narasi revisi di atas.

## 6. DR-V2 Register

Tiga puluh `DR-V2-001..030` dipertahankan dari A-04 §19.1. Kolom status adalah status kandidat A-04, bukan persetujuan akhir. `RECOMMENDED` berarti arah teknis disetujui untuk perencanaan; `PENDING TECHNICAL REVIEW`/`BLOCKED` tetap demikian sampai bukti review tersedia.

| ID | Judul | Source | Alternatif | Rekomendasi | Rasional | Konsekuensi | Owner | Status | Blocking | Release Impact | Validasi | Dokumen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DR-V2-001 | Pertahankan backend node:http vs migrasi Express | DEC-010, C-A02-23, REV-A03-07 | A: Pertahankan node:http existing; B: Migrasi ke Express. | Pilih Opsi A — pertahankan node:http. | Tidak ada hambatan teknis pada node:http; migrasi ke Express menambah risiko regresi dan dependensi tanpa nilai tambah bagi target Rp0. | Penghapusan beban migrasi framework tidak perlu; waktu tim difokuskan ke integritas fitur. | David & Rahmat | RECOMMENDED | Batch B ARCHITECTURE.md | None (mengamankan jadwal) | Konfirmasi review arsitektur Batch A-04. | ARCHITECTURE.md, DECISIONS.md |
| DR-V2-002 | Arsitektur Electron, Preload & Loopback HTTP 127.0.0.1 | DEC-003, DEC-005, DEC-011 | A: Pertahankan arsitektur loopback + Electron sandboxed; B: Pindah ke IPC langsung tanpa HTTP. | Pilih Opsi A — pertahankan arsitektur loopback + sandbox. | Pemisahan proses HTTP memudahkan pengujian terisolasi (218 tes HTTP) dan menjaga keamanan renderer. | Tetap wajib menambah CSP ketat dan close guard pada main.cjs. | David & Rahmat | HISTORICAL ACCEPTED | DR-V2-006 (close guard) | DEMO & PRODUCTION | Uji packaged Electron E2E pada Windows target. | ARCHITECTURE.md, SANDBOX.md |
| DR-V2-003 | SQLite WAL, Synchronous FULL, FK & Atomicity | DEC-004, DEC-007, INV-DOM16-003..005 | A: Pertahankan SQLite lokal tunggal WAL+FULL; B: Ubah ke client-server DB (PostgreSQL/LAN). | Pilih Opsi A untuk fase single-station UMRI. | Mendukung 100% offline-first, nol biaya lisensi, dan integritas atomik tanpa admin server DB. | Multi-PC/LAN tetap ditolak sampai ada arsitektur sinkronisasi sah (DEC-002). | David & Rahmat | HISTORICAL ACCEPTED | Semua modul transaksi V2 | DEMO & PRODUCTION | Uji soak, power-off fisik, dan benchmark 50k/100k SKU. | DATABASE.md, ARCHITECTURE.md |
| DR-V2-004 | Mitigasi Konflik Promo/Diskon/Poin Frontend vs Backend (GAP-V2-001) | GAP-V2-001, INV-DOM03-005, 03-007, 08-005, 08-006, 10-008 | A (Demo): Sembunyikan/nonaktifkan kontrol promo & poin DEMO; B (Prod): Bangun pricing engine & member backend; C: Biarkan seperti sekarang (DITOLAK). | Opsi A segera sebelum Demo 14 Des 2026; Opsi B setelah BIZ-07/12 disahkan untuk Produksi. | Menghilangkan selisih estimasi kasir vs mutasi SQLite serta membuang penyimpanan poin lokal yang tidak diaudit. | Mengurangi risiko selisih tampilan harga vs tagihan pada demo (wajib dibuktikan melalui regression test); produksi memiliki satu sumber kebenaran harga. | David (Koordinator), Syafroni, Rahmat, Pengelola (BIZ-07) | BLOCKED | Demo Gate 14 Des & Produksi Jan 2027 | CRITICAL BLOCKER | Regression test wajib membuktikan total UI == total backend prepare/commit == payment. | PRD.md, API_CONTRACT.md, CashierPage |
| DR-V2-005 | Penghapusan Asumsi Single-Payment LIMIT 1 / MIN(id) (GAP-V2-003) | GAP-V2-003, INV-DOM08-013, 11-006, 13-002 | A: Refaktor penuh query ke agregasi 1:N sebelum tambah metode nontunai/split; B: Tunda refaktor (risiko bug). | Pilih Opsi A — wajib direfaktor sebelum aktivasi split payment atau metode nontunai ganda. | Mencegah pembayaran kedua hilang dari struk dan laporan harian. | Mengamankan rekonsiliasi Tunai + QRIS/EDC/Kredit. | Rahmat & David | RECOMMENDED | V2-WP-027, V2-WP-037, V2-WP-040 | PRODUCTION | Financial reconciliation test multi-tender selisih Rp0. | DATABASE.md, API_CONTRACT.md |
| DR-V2-006 | Pengamanan Penutupan Aplikasi / Close Guard (GAP-V2-004 / V2-WP-053) | GAP-V2-004, V2-WP-053, INV-DOM20-012 | A: Implementasikan IPC close guard + graceful backend shutdown + persistensi draft; B: Biarkan kill langsung (DITOLAK). | Pilih Opsi A dan masukkan V2-WP-053 ke prioritas Production Day-One. | Mencegah transaksi menggantung atau file Excel/outbox terpotong saat kasir tidak sengaja menutup jendela. | Menutup salah satu dari 3 masalah kritis A-03. | David, Syafroni, Rahmat | COORDINATOR APPROVED FOR PLANNING | V2-WP-053 (Batch C) | PRODUCTION | Uji tutup jendela saat PREPARED, receiving PENDING, dan flush sync. | ARCHITECTURE.md, DEPLOYMENT.md |
| DR-V2-007 | Penyelesaian Race Condition Export Excel (GAP-083) | GAP-083, INV-DOM17-003, C-A02-25 | A: Perbaiki penguncian/tulis atomik aman + tangani file terkunci Excel; B: Nonaktifkan overwrite otomatis ke file eksisting. | Pilih Opsi A (atau Opsi B fallback jika file sedang dibuka Microsoft Excel). | Mencegah file spreadsheet lain tertimpa secara tidak sengaja. | Mengamankan alur ekspor Excel lokal. | Rahmat & Naazmi | RECOMMENDED | V2-WP-006 | DEMO & PRODUCTION | Uji tulis saat target dibuka Excel & uji race condition. | LOCAL_EXCEL_SYNC.md |
| DR-V2-008 | Optimasi Skalabilitas Katalog & Laporan 50.000 SKU (GAP-V2-002) | GAP-V2-002, INV-DOM19-001..004, ADD-006 | A: Server-side filter/FTS5/saldo terindeks + paginasi penuh >100 transaksi + benchmark 100k SKU; B: Biarkan limit 100 (DITOLAK untuk prod). | Pilih Opsi A sebelum migrasi data RitelTeam. | Katalog 50k SKU dan >100 transaksi/hari akan memicu hang UI dan pemotongan ringkasan shift jika tidak dioptimasi. | Memenuhi target <100ms barcode, <300ms nama, <500ms halaman. | Rahmat, Syafroni, Naazmi | RECOMMENDED | V2-WP-008, V2-WP-040 | PRODUCTION | Benchmark dataset sintetis 100k SKU / 200k barcode / 5M baris PASS. | PERFORMANCE.md, API_CONTRACT.md |
| DR-V2-009 | Konversi Satuan & Barcode Per Kemasan (BIZ-01, BIZ-02) | BIZ-01, BIZ-02, INV-DOM02-003, 02-004, GAP-011, 012 | A: Model unit dasar integer terkecil (PCS) + tabel rasio kemasan + barcode per unit; B: Produk terpisah per kemasan (manual). | Rekomendasikan Opsi A jika minimarket menjual eceran & dus/pak dengan stok menyatu. | Mencegah selisih stok saat pembelian dalam DUS dan penjualan dalam PCS (contoh: Produk A 1 DUS = 24 PCS). | Blocker langsung untuk migrasi RitelTeam (VAL-03). | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-011, V2-WP-017, V2-WP-046 | PRODUCTION DAY-ONE | Konfirmasi aturan pembulatan & daftar satuan toko pada BIZ-01/02. | DATABASE.md, PRD.md |
| DR-V2-010 | Metode HPP, Markup/Margin & Harga Satuan Pecahan (BIZ-04, BIZ-05, U-06) | BIZ-04, BIZ-05, U-06, C-A02-06/07/19, INV-DOM03-001, 03-009, 03-010 | A: Weighted Average Cost dengan kandidat fixed-point skala 100 (atau integer skala lain); B: FIFO/Last Cost; C: Tanpa HPP (hanya catat harga beli). | Kandidat Opsi A (Weighted Average + evaluasi representasi fixed-point skala 100 di Batch B) setelah konfirmasi BIZ-04/05. | Mendukung konsistensi laporan laba kotor, valuasi persediaan, dan markup vs margin tanpa floating-point. | Menentukan desain modul pembelian dan laporan laba; representasi final menunggu evaluasi presisi pecahan, konversi unit, pembulatan U-06, & batas safe integer. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-011, V2-WP-019, V2-WP-023 | PRODUCTION CONDITIONAL | Persetujuan tertulis BIZ-04/05, U-06, & evaluasi safe integer/skala Batch B. | DATABASE.md, PRD.md, REQUIREMENTS.md |
| DR-V2-011 | Status Perpajakan / PPN & Aturan Pembulatan (BIZ-06, U-06, U-07) | BIZ-06, U-06, U-07, C-A02-06, INV-DOM03-004, 05-004 | A: Konfigurasi pajak per produk (inclusive/exclusive/bebas pajak) sesuai status PKP; B: Nonaktifkan pajak jika toko Non-PKP. | Hapus simulasi DEMO di UI; implementasikan Opsi A/B sesuai bukti pajak toko. | Menghindari kesalahan hukum/akuntansi dari tarif pajak yang dikarang. | Menentukan perhitungan faktur pembelian & struk. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-019, V2-WP-023 | PRODUCTION CONDITIONAL | Konfirmasi tertulis status PKP & aturan pembulatan BIZ-06. | PRD.md, REQUIREMENTS.md |
| DR-V2-012 | Varian, Bundle, Master Diskon, Open Price & Kebijakan Harga Bawah HPP | BIZ-03, BIZ-07, U-08, INV-DOM02-005..008, 03-002, 03-008, 03-013, 03-014 | A: Aktifkan bertahap sesuai kebutuhan hari pertama UMRI; B: Tunda varian/bundle/open price ke post-launch. | Utamakan diskon terotorisasi (BIZ-07) & harga grosir jika dipakai harian; tunda open price kecuali wajib. | Mencegah pembengkakan kompleksitas pricing priority sebelum inti kasir stabil. | Menjaga jadwal go-live Jan 2027 tetap realistis. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-017..020 | PRODUCTION CONDITIONAL | Konfirmasi BIZ-03, BIZ-07, U-08 dan prioritas aturan harga. | PRD.md, FEATURES.md |
| DR-V2-013 | Kebijakan Stok Negatif & Stock Opname Terstruktur (BIZ-11, DEC-018) | BIZ-11, U-10, C-A02-04, INV-DOM06-005, 06-007..009 | A: Pertahankan blokir stok negatif (izin khusus admin/koreksi cepat); B: Izinkan stok negatif sementara; tambah modul opname per rak. | Rekomendasikan Opsi A (blokir stok negatif) + bangun modul opname bertahap (V2-WP-025/026). | Blokir stok negatif menjaga integritas ledger; reset stok tidak boleh menghapus histori ledger. | Menghindari saldo stok negatif diam-diam akibat kelalaian input receiving. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-025, V2-WP-026 | PRODUCTION CONDITIONAL | Validasi SOP opname BIZ-11 & keputusan DEC-018. | PRD.md, DATABASE.md |
| DR-V2-014 | Pembelian Tempo, Utang Supplier & Konsinyasi (V2-WP-054, V2-WP-055, BIZ-08..10) | V2-WP-054, V2-WP-055, BIZ-08..10, U-09, GAP-V2-009 | A: Wajibkan supplier_id + unit_cost_rp + faktur pada receiving Day-One; evaluasi tempo & konsinyasi berdasarkan kebutuhan nyata UMRI; B: Tunda tempo/konsinyasi ke post-launch. | Tetapkan input supplier & biaya beli Day-One; tahan coding V2-WP-054/055 hingga BIZ/U-09 disahkan. | Mencegah utang/konsinyasi dibangun dengan formula komisi yang salah. | Menentukan cakupan DOM-05 dan DOM-11 pada rilis Januari 2027. | Pengelola SAM Mart UMRI & David | PENDING BUSINESS APPROVAL | V2-WP-023, V2-WP-054, V2-WP-055 | PRODUCTION CONDITIONAL | Konfirmasi tertulis cara kerja tempo & konsinyasi toko (U-09). | PRD.md, DATABASE.md, TASKS.md |
| DR-V2-015 | Retur Penjualan/Pembelian, Refund & Void (DEC-017, DOM-09) | DEC-017, C-A02-03, U-15, VAL-02, INV-DOM09-001..005 | A: Bangun retur terreferensi struk/faktur asli dengan approval (jika wajib hari-1 VAL-02); B: Pertahankan deferred ke V2-WP-050 pasca-rilis. | Evaluasi wajib lewat VAL-02; jika masuk Day-One, wajib memakai reversal ledger berapproval. | Menghindari penumpukan selisih kas/stok apabila retur terjadi di minggu pertama toko. | Mengunci scope V2-WP-050 vs Day-One. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | VAL-02, V2-WP-050 | PRODUCTION CONDITIONAL | Konfirmasi VAL-02 & BR-19 (batas hari, kondisi barang rusak vs layak). | PRD.md, DECISIONS.md, DATABASE.md |
| DR-V2-016 | Membership, Kredit Piutang, Alokasi Bulanan & Loyalty Point (BIZ-12..16) | BIZ-12..16, C-A02-13, VAL-02, INV-DOM10-001..008 | A: Bangun modul master member + pisahkan ledger kredit piutang vs alokasi bulanan (jika wajib VAL-02); B: Tunda loyalty point opsional & nonaktifkan UI poin lokal. | Pisahkan tegas kredit vs alokasi bulanan (BIZ-16); tunda loyalty point sampai SOP sah. | Kredit & alokasi berdampak finansial langsung ke dosen/karyawan/perusahaan; poin lokal rawan manipulasi. | Memblokir V2-WP-030..034 sampai BIZ-12..16 jelas. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | V2-WP-030..034 | PRODUCTION CONDITIONAL | Konfirmasi limit kredit, carry-over alokasi (BIZ-14), & potongan gaji (BIZ-15). | PRD.md, DATABASE.md, AUTHORIZATION.md |
| DR-V2-017 | Metode Pembayaran Nontunai (QRIS, EDC, Transfer), Split Payment & Split Bill | DEC-016, DEC-023, BIZ-25, C-A02-08, C-A02-14, VAL-01 | A: Perluas metode (EDC/Transfer) + Split Payment Tunai+Nontunai (pasca refaktor GAP-V2-003); simpan Split Bill sebagai kandidat terpisah post-launch. | Pertahankan QRIS manual (DEC-016); siapkan EDC/Transfer/Split Payment sesuai BIZ-25; pisahkan Split Bill ke kandidat pasca-rilis. | QRIS otomatis ditunda (DEC-023); integrasi API bank real-time berisiko tinggi dan mahal. | Kasir dapat menangani kombinasi pembayaran tanpa kendala saat go-live. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | VAL-01, BIZ-25, V2-WP-027/028 | PRODUCTION CONDITIONAL | Validasi bukti merchant QRIS (VAL-01) & SOP EDC/Transfer (BIZ-25). | PRD.md, DECISIONS.md, API_CONTRACT.md |
| DR-V2-018 | Kas Operasional, Setoran Shift & Approval Selisih (BIZ-09, BIZ-17, DEC-012) | DEC-012, BIZ-09, BIZ-17, VAL-05, INV-DOM11-001/002, 12-002..004 | A: Tambah cetak struk setoran + histori shift + formula setoran lengkap (kas masuk/keluar/piutang/retur); B: Pertahankan formula sederhana bila kas keluar dilarang di laci kasir. | Rekomendasikan Opsi A dengan kejelasan aturan BIZ-09/17 apakah laci kasir boleh bayar supplier. | Membantu menjaga agar contoh setoran (tunai penjualan + piutang tunai = total kas disetor) dapat direkonsiliasi. | Menutup gap cetak setoran & histori shift untuk audit harian. | Pengelola SAM Mart UMRI | PENDING BUSINESS APPROVAL | VAL-05, V2-WP-035..038 | PRODUCTION DAY-ONE | Konfirmasi format struk setoran & aturan modal/kas keluar (BIZ-17, BIZ-09). | PRD.md, AUTHORIZATION.md |
| DR-V2-019 | Empat Role Desktop (SYSTEM_ADMIN, ADMIN, CASHIER, STOCK_CREW) & Granular RBAC | BIZ-21, BIZ-24, C-A02-02, C-A02-15, INV-DOM01-005, 01-010 | A: Migrasi skema mendukung 4 role desktop + RBAC granular backend deny-by-default; B: Pertahankan 2 role untuk demo saja. | Opsi A wajib untuk Produksi; pastikan SYSTEM_ADMIN dibatasi ke pemeliharaan teknis saja (tanpa ubah uang/stok). | Memisahkan tugas gudang/stok (STOCK_CREW) dan pemeliharaan teknis (SYSTEM_ADMIN) tanpa membobol kontrol bisnis. | Menuntut migrasi aman agar akun ADMIN & CASHIER existing tidak rusak. | Pengelola (BIZ-21/24), David, Rahmat | PENDING BUSINESS APPROVAL | PENDING BUSINESS APPROVAL (CONDITIONAL vs B-01 §11.5 & B-02 FR-078) | PRODUCTION DAY-ONE [Konflik dengan B-01 §11.5 & B-02 FR-078: A-04 menulis PRODUCTION DAY-ONE, sedangkan B-01/B-02 menetapkan SYSTEM_ADMIN CONDITIONAL sampai BIZ-21 disahkan tertulis] | Review permission matrix AUTHORIZATION.md & konfirmasi BIZ-21/24. | AUTHORIZATION.md, DATABASE.md |
| DR-V2-020 | Kontrol Keamanan SYSTEM_ADMIN & Emergency Account Recovery | ADD-017, ADD-022, ADD-026, GAP-V2-005, INV-DOM01-003, 01-010 | A: Control Center lokal + Support Bundle teredaksi + recovery admin darurat berotorisasi (berbasis kunci/persetujuan pemilik lokal, tanpa backdoor/password universal); B: Manual SQL oleh dev (DITOLAK). | Pilih Opsi A — wajib ada mekanisme recovery & Support Bundle dasar sebelum produksi. | Menghilangkan ketergantungan pada satu pengembang (RSK-24) tanpa mengorbankan keamanan akses. | Mengakui keterbatasan akses admin OS lokal dengan mitigasi NTFS ACL. | David, Rahmat, Naazmi | PENDING TECHNICAL REVIEW | Batch B AUTHORIZATION/DEPLOYMENT, GAP-V2-005 | PRODUCTION & COMMERCIAL | Uji simulasi seluruh admin terkunci & audit redaction Support Bundle. | AUTHORIZATION.md, BACKUP_RECOVERY.md |
| DR-V2-021 | Akses Monitoring Online (Manajer/Owner) & Penahanan V2-WP-056 | CT-04, BIZ-22, C-A02-22, V2-WP-056, INV-DOM01-011, 17-004, 17-012 | A: Pertahankan Manajer/Owner read-only mutlak (CT-04), pisahkan dataset Manajer (detail) vs Owner (agregat); B: Buka akses tulis jarak jauh (DITOLAK). | Pilih Opsi A — tahan V2-WP-056 dan wajibkan read-only online. | Akses tulis jarak jauh membuka celah otorisasi, sinkronisasi konflik, dan ketergantungan internet. | Menjaga integritas SQLite lokal sebagai sumber kebenaran tunggal. | Pengelola SAM Mart UMRI & David | PENDING BUSINESS APPROVAL | V2-WP-014, V2-WP-043, V2-WP-056 | PRODUCTION CONDITIONAL | Konfirmasi BIZ-22 & pemisahan hak akses Looker Studio. | AUTHORIZATION.md, GOOGLE_SHEETS_DEMO.md |
| DR-V2-022 | Developer Control Center Rp0, Telemetri Minimal & Remote Support | ADD-023, C-A02-16, C-A02-17, GAP-V2-006, INV-DOM20-005..007, 20-009 | A: Bangun DCC asinkron terpisah (Apps Script/Sheets/Telegram/GitHub + Quick Assist opt-in) setelah verifikasi ToS/kuota; B: Tunda ke gerbang COMMERCIAL. | Pilih Opsi B — bangun pondasi lokal (Health Dashboard + Support Bundle) untuk Produksi UMRI, jadwalkan portal multi-tenant ke Commercial. | Menghindari penundaan go-live UMRI oleh fitur portal komersial sekaligus menjaga target Rp0 tetap realistis. | Payload telemetri dilarang membawa DB/password/PII/transaksi. | David, Rahmat, Naazmi | PENDING TECHNICAL REVIEW | Commercial Ready Gate | COMMERCIAL | Verifikasi batas kuota & ToS komersial Google/GitHub + uji consent/revoke. | ARCHITECTURE.md, DEPLOYMENT.md |
| DR-V2-023 | Pipeline Update, Code Signing, Rollback & Kompatibilitas Migrasi | ADD-008, ADD-016, C-A02-18, GAP-V2-007, INV-DOM16-011, 20-008 | A: Pertahankan NSIS per-user + backup pra-update otomatis + guard shift terbuka + uji rollback VM (Produksi), tambah auto-updater & evaluasi biaya code signing (Komersial). | Terapkan guard shift + snapshot otomatis + uji rollback manual untuk Produksi; evaluasi signing & updater untuk Komersial. | Rollback biner tidak aman jika skema DB berubah tanpa snapshot pra-migrasi. | Menekan risiko korup/gagal operasional saat pembaruan aplikasi. | David, Rahmat, Naazmi | PENDING TECHNICAL REVIEW | V2-WP-045, V2-WP-047, GAP-V2-007 | PRODUCTION & COMMERCIAL | Uji update gagal & rollback v1<-v2 di VM Windows bersih. | DEPLOYMENT.md |
| DR-V2-024 | Backup Otomatis, Media Eksternal, Restore Operasional & BCP/DRP | DEC-015, VAL-06, ADD-024, ADD-025, ADD-030, GAP-V2-012 | A: Jadwal backup otomatis (mis. tutup shift) + salinan eksternal + restore operasional berizin + dokumen BCP/DRP/RPO/RTO + latih teknisi cadangan; B: Manual saja (DITOLAK). | Pilih Opsi A — wajib tuntas sebelum Production Ready. | Satu PC kasir tanpa backup eksternal dan BCP/DRP berisiko kehilangan data operasional Rp900jt/periode saat disk rusak. | Menutup salah satu dari 3 masalah kritis A-03. | Pengelola, Rahmat, Naazmi, David | BLOCKED | VAL-06, V2-WP-005, V2-WP-047, V2-WP-051 | PRODUCTION CRITICAL BLOCKER | Drill restore operasional + simulasi BCP & tanda tangan teknisi cadangan. | BACKUP_RECOVERY.md, DEPLOYMENT.md |
| DR-V2-025 | AutoSave Draft Pra-Prepare & Persistensi Attempt Penerimaan | ADD-001, C-A02-05, GAP-V2-014, INV-DOM05-008, 08-017, 16-001..003 | A: Persistensikan draft keranjang per user/shift & kunci receivingAttempt ke SQLite/localStorage terikat user; B: Biarkan memori React (DITOLAK). | Pilih Opsi A sebelum Produksi. | Melindungi kasir dan admin dari kehilangan pekerjaan saat crash/reload sebelum commit. | Wajib memastikan draft yang dipulihkan tidak otomatis memicu pembayaran eksternal ganda. | Syafroni & Rahmat | RECOMMENDED | V2-WP-024, V2-WP-028 | PRODUCTION | Uji reload/kill proses sebelum commit mengembalikan draft dengan aman. | PRD.md, API_CONTRACT.md |
| DR-V2-026 | Integrasi Hardware Fisik, Identitas Toko Struk & Shortcut Operator | BIZ-20, VAL-04, ADD-011..014, U-18, U-27, INV-DOM15-001..007 | A: Inventarisasi model perangkat toko (VAL-04/BIZ-20), bangun adapter printer struk ESC/POS + pengaturan identitas/template struk + lengkapi shortcut kasir. | Wajib dilaksanakan begitu model scanner/printer/cash drawer/PC toko dikonfirmasi pengelola. | Kompatibilitas hardware tidak pernah boleh diklaim tanpa uji perangkat fisik. | Memblokir Production Ready sampai checklist perangkat lulus. | Naazmi, Syafroni, Rahmat, Pengelola | BLOCKED | VAL-04, V2-WP-029, V2-WP-045 | PRODUCTION DAY-ONE | Berita acara uji fisik scanner, thermal printer 58/80mm, & cash drawer. | DEPLOYMENT.md, PRD.md |
| DR-V2-027 | Analitik Pareto, Last Pareto & Rekomendasi Replenishment | F42, F43, U-16, C-A02-29, GAP-V2-016A, INV-DOM14-001..005 | A: Sediakan laporan Pareto dasar + Last Pareto di Produksi/Post-Launch setelah HPP & historis stabil (jika disahkan pengelola); tunda ROP/Draft PO otomatis ke Post-Launch. | Konfirmasi formula Pareto (U-16) di A-04; jalankan uji performa <3 detik pada dataset besar bila diaktifkan. | Menghindari penetapan rumus RitelTeam dari tebakan observasi. | GAP-V2-016 dipecah disposisinya secara bersih (Analitik vs Multi-Outlet). | Pengelola SAM Mart UMRI & David | PENDING BUSINESS APPROVAL | V2-WP-040/041 atau WP baru pasca-rilis | PRODUCTION CONDITIONAL / POST-LAUNCH | Konfirmasi definisi metrik Pareto & batas waktu eksekusi <3s. | PRD.md, REQUIREMENTS.md, PERFORMANCE.md |
| DR-V2-028 | Modul Multi-Outlet & Topologi Single-PC vs Multi-Role | DEC-002, BIZ-24, C-A02-01, C-A02-27, GAP-V2-016B, INV-DOM07-001..006 | A: Pertahankan 1 DB/1 stasiun PC untuk go-live UMRI (multi-outlet tetap FUTURE); B: Bangun sinkronisasi multi-outlet/LAN sekarang (DITOLAK). | Pilih Opsi A; konfirmasi pola akses fisik Admin & Kru Stok pada BIZ-24 tanpa membuka LAN/distributed DB. | Menjaga stabilitas integritas lokal serta mencegah pembengkakan arsitektur. | Multi-outlet tetap tercatat di roadmap fase FUTURE/COMMERCIAL. | Pengelola & David | HISTORICAL ACCEPTED | BIZ-24 | FUTURE (Multi-Outlet) / PRODUCTION (BIZ-24) | Konfirmasi penggunaan PC oleh Admin/Kru Stok di toko. | ARCHITECTURE.md, DECISIONS.md |
| DR-V2-029 | Migrasi Data RitelTeam, Cutover, Departemen & Saldo Awal | DEC-021, BIZ-18, BIZ-19, VAL-03, VAL-07, VAL-08, OBS2-015, GAP-V2-008 | A: Dapatkan ekspor resmi RitelTeam (VAL-03), bangun importer dry-run + deduplikasi + rekonsiliasi jumlah/nilai + migration rehearsal + rollback sebelum cutover. | Wajibkan VAL-03 & VAL-08 (tanggal habis langganan RitelTeam) sebagai prioritas utama. | Cutover tanpa dry-run & rekonsiliasi 100% berisiko tinggi menimbulkan kekacauan stok dan keuangan hari pertama. | Menentukan kelayakan tanggal go-live Januari 2027. | Pengelola, David, Rahmat, Naazmi | BLOCKED | VAL-03, VAL-07, VAL-08, V2-WP-046, V2-WP-047 | PRODUCTION CRITICAL BLOCKER | Berita acara migration rehearsal & kecocokan 100% saldo stok/piutang/utang. | DEPLOYMENT.md, DATABASE.md |
| DR-V2-030 | Penyelarasan Laporan Pembelian, Audit Viewer & Stabilisasi Outbox Sheets | OBS1-012..014, OBS2-010, REV-A02-03, GAP-V2-009, GAP-V2-010, GAP-V2-011 | A: Tambah laporan pembelian & ekspor Excel, viewer audit_log, paginasi penuh laporan, serta dead-letter queue + rotasi log/ack. | Pilih Opsi A; masukkan stabilisasi outbox/rotasi & paginasi ke paket Produksi. | Menutup seluruh 6 OBS yang belum terpetakan di A-02 sekaligus menghilangkan risiko hang/sumbatan antrean. | Laporan manajerial lengkap dan bebas pemotongan data pada >100 transaksi/hari. | Rahmat & Syafroni | RECOMMENDED | V2-WP-007, V2-WP-040, V2-WP-041, V2-WP-042 | PRODUCTION | Uji >500 transaksi/hari & simulasi dead-letter error permanen pada Sheets sync. | API_CONTRACT.md, GOOGLE_SHEETS_DEMO.md |

## 7. BIZ and Open Decision Crosswalk

### 7.1 BIZ-01..25 — blocker hari-1 versus aktivasi fitur

Kategori `BLOKIR PRODUKSI HARI-1` berarti pengelola harus menjawab sebelum produksi. `BLOKIR AKTIVASI FITUR TERKAIT` berarti fitur tidak diaktifkan sebelum aturan disahkan; tidak serta-merta menghentikan seluruh produksi. Keduanya tetap `PENDING VALIDATION`.

| BIZ | Topik | Opsi | Rekomendasi | Risiko | Owner | Dampak | Gate |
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

### 7.2 U-01..27 — ketidakpastian lapangan

| U | Topik | Kondisi | Status |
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

### 7.3 C-A02-01..30 / OD-A02-01..30 — konflik dan keputusan terbuka A-02

| Konflik / OD | Topik | INV terkait | Disposisi A-04 |
| --- | --- | --- | --- |
| C-A02-01 / OD-A02-01 | Offline-first vs multi-outlet | INV-DOM07-002, INV-DOM07-006 | DR-V2-028 |
| C-A02-02 / OD-A02-02 | RBAC vs permission individual | INV-DOM01-005, INV-DOM01-006 | DR-V2-019 |
| C-A02-03 / OD-A02-03 | Retur historis deferred vs observasi | INV-DOM09-001, INV-DOM09-003, INV-DOM09-004 | DR-V2-015 |
| C-A02-04 / OD-A02-04 | Reset stok vs integritas histori | INV-DOM06-008, INV-DOM06-009 | DR-V2-013 |
| C-A02-05 / OD-A02-05 | AutoSave vs atomisitas | INV-DOM08-015, INV-DOM16-001, INV-DOM16-002 | DR-V2-025 |
| C-A02-06 / OD-A02-06 | PPN dan HPP | INV-DOM03-004, INV-DOM03-010, INV-DOM05-004 | DR-V2-010, DR-V2-011 |
| C-A02-07 / OD-A02-07 | Markup vs margin | INV-DOM03-009, INV-DOM03-011 | DR-V2-010 |
| C-A02-08 / OD-A02-08 | Pembayaran eksternal ambigu | INV-DOM08-013, INV-DOM08-014, INV-DOM11-006 | DR-V2-017 |
| C-A02-09 / OD-A02-09 | Read-only laporan vs koreksi | INV-DOM11-009, INV-DOM13-014 | DR-V2-030 |
| C-A02-10 / OD-A02-10 | Scope produk vs scope rilis | INV-DOM19-009, INV-DOM20-013 | Bab 21 |
| C-A02-11 / OD-A02-11 | Kapasitas Google Sheets | INV-DOM17-002, INV-DOM17-009 | DR-V2-022, DR-V2-030 |
| C-A02-12 / OD-A02-12 | Konsinyasi: kepemilikan dan penyelesaian | INV-DOM05-007, INV-DOM11-008 | DR-V2-014 |
| C-A02-13 / OD-A02-13 | Kredit vs alokasi bulanan | INV-DOM10-004, INV-DOM10-005, INV-DOM10-007 | DR-V2-016 |
| C-A02-14 / OD-A02-14 | Split payment vs split bill | INV-DOM08-013 | DR-V2-017 |
| C-A02-15 / OD-A02-15 | SYSTEM_ADMIN vs Admin bisnis | INV-DOM01-005, INV-DOM01-010, INV-DOM20-001 | DR-V2-019, DR-V2-020 |
| C-A02-16 / OD-A02-16 | Remote support vs privasi | INV-DOM01-012, INV-DOM20-003, INV-DOM20-009 | DR-V2-022 |
| C-A02-17 / OD-A02-17 | Rp0 vs keberlangsungan layanan | INV-DOM17-009, INV-DOM20-011 | DR-V2-022 |
| C-A02-18 / OD-A02-18 | Update vs kompatibilitas SQLite | INV-DOM16-011, INV-DOM20-008 | DR-V2-023 |
| C-A02-19 / OD-A02-19 | Harga satuan pecahan vs integer uang | INV-DOM03-001, INV-DOM05-004 | DR-V2-010 |
| C-A02-20 / OD-A02-20 | Kapasitas tim vs cakupan hari pertama | INV-DOM19-009, INV-DOM20-013 | Bab 20 & 21 |
| C-A02-21 / OD-A02-21 | 52 paket repo vs 56 tracker | INV-DOM05-007, INV-DOM11-003, INV-DOM17-012 | Bab 22 |
| C-A02-22 / OD-A02-22 | Read-only Manajer vs kandidat akses tulis | INV-DOM17-006, INV-DOM17-012 | DR-V2-021 |
| C-A02-23 / OD-A02-23 | Express usulan vs HTTP existing | INV-DOM16-005 | DR-V2-001 |
| C-A02-24 / OD-A02-24 | Snapshot bukti implementasi vs HEAD | INV-DOM18-008, INV-DOM19-003 | Bab 3 & 5 |
| C-A02-25 / OD-A02-25 | Export Excel overwrite race | INV-DOM17-003 | DR-V2-007 |
| C-A02-26 / OD-A02-26 | Observasi ringkasan vs bukti asli | INV-DOM19-009 | Bab 18 (REV-A02-03) |
| C-A02-27 / OD-A02-27 | Topologi vs empat role | INV-DOM01-010, INV-DOM07-006, INV-DOM19-005 | DR-V2-028 |
| C-A02-28 / OD-A02-28 | Faktur dan kode ambigu | INV-DOM05-003, INV-DOM07-001 | DR-V2-014, DR-V2-028 |
| C-A02-29 / OD-A02-29 | Pareto dan NaN | INV-DOM13-005, INV-DOM14-001, INV-DOM14-002 | DR-V2-027 |
| C-A02-30 / OD-A02-30 | Omzet dilaporkan dan kapasitas | INV-DOM19-001, INV-DOM19-004 | DR-V2-008, Bab 28 |

## 8. Architecture Decisions

| Topik | Fakta aktual (A-03, `09d990f`) | Rekomendasi A-04 | Status | Catatan |
| --- | --- | --- | --- | --- |
| Backend HTTP | `node:http` native di `app.ts`, loopback `127.0.0.1`, body limit 64 KiB, `Origin` check; lulus 218 tes. | `DR-V2-001` pertahankan `node:http`; migrasi Express bukan keharusan. | `RECOMMENDED` | Fakta implementasi berbeda dari rekomendasi. Tidak ada approval resmi yang menyatakan migrasi Express "ditolak"; yang ada adalah rekomendasi A-04. |
| Electron + preload | `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webSecurity: true`. | `DR-V2-002` pertahankan loopback + sandbox; `DR-V2-006` close guard. | `HISTORICAL ACCEPTED` / `BLOCKED` (close guard) | Uji packaged Electron pada Windows target masih `NOT RUN`. |
| SQLite | `WAL`, `FULL`, `foreign_keys=ON`, `busy_timeout=5000`, `BEGIN IMMEDIATE`, `STRICT`. | `DR-V2-003` pertahankan + cek ruang disk periodik; `DR-V2-024` backup/restore. | `HISTORICAL ACCEPTED` | Tidak ada klaim bebas bug; 509/509 adalah bukti historis. |
| Peran dan izin | `CHECK role IN ('ADMIN','CASHIER')`; `STOCK_CREW` ditolak skema. | `DR-V2-019`/`020` role teknis terpisah; `BIZ-21/24` menunggu koordinator/pengelola. | `PROPOSED`/`PENDING` | `SYSTEM_ADMIN` bukan superuser; deny by default. |
| Topologi | Satu PC kasir; dua shift dilaporkan. | `DR-V2-028` pertahankan single-station, tunda multi-outlet. | `RECOMMENDED` | `GAP-V2-016A/B` dipisahkan; tidak ada asumsi LAN. |
| Offline-first | Login, checkout, stok, dan struk berjalan lokal. | `DR-V2-022` isolasi DCC; cloud tidak menghalangi kasir. | `RECOMMENDED` | Rp0 adalah target langganan, bukan jaminan; ToS/kuota diverifikasi sebelum aktivasi. |
| IPC dan monitoring | HTTP loopback memisahkan proses; Sheets demo memiliki head-of-line block. | `DR-V2-030` dead-letter sync; `DR-V2-002` pertahankan pemisahan proses. | `RECOMMENDED` | Error permanen tidak boleh menyumbat antrean. |
| Biaya dan dukungan | Installer unsigned; support bundle komprehensif belum ada. | `DR-V2-022` DCC Rp0; diagnostik dasar subset produksi. | `PENDING TECHNICAL REVIEW` | `INV-DOM20-003` komprehensif tetap `COMMERCIAL`. |

## 9. Financial and Operational Decisions

| Topik | Opsi / usulan A-04 | Status | Pemilik keputusan | Dampak jika tertunda |
| --- | --- | --- | --- | --- |
| HPP (`BIZ-04`, `DR-V2-010`) | Kandidat Weighted Average Cost; representasi fixed-point skala 100 **belum final**. | `PENDING` | Pengelola + David | Laba kotor, margin, dan valuasi stok tidak konsisten. |
| Markup vs margin (`BIZ-05`) | Definisi penyebut berbeda; pembulatan menunggu `U-06`. | `PENDING` | Pengelola | Rekomendasi harga salah atau rugi tersembunyi. |
| PPN (`BIZ-06`, `DR-V2-011`) | Simulasi DEMO dihapus dari UI; ikuti status perpajakan resmi. | `PENDING` | Pengelola | Faktur fiktif dan kewajiban perpajakan. |
| Presisi (`U-06`) | Skala 100 kandidat; batas safe integer dan pembulatan belum disahkan. | `PENDING` | Pengelola + Rahmat | Selisih pecahan pada faktur pembelian eksak. |
| Konversi multi-satuan (`BIZ-01/02`, `DR-V2-009`) | Tabel unit & rasio integer; barcode menunjuk `(product_id, unit_id)`, leading zero sebagai teks. | `PENDING` | Pengelola | Migrasi & checkout multi-satuan terblokir. |
| Diskon/promo (`BIZ-07`, `GAP-V2-001`) | Sahkan otorisasi dan batas; hapus promo DEMO lokal; regresi wajib. | `PENDING` | Pengelola + Syafroni + Rahmat | Selisih harga UI/backend tetap terbuka. |
| Faktur supplier (`BIZ-10`) | Metadata faktur terstruktur; tempo/konsinyasi menunggu keputusan. | `PENDING` | Pengelola | Rekonsiliasi pembelian dan utang tertahan. |
| Retur (`BIZ-03`, `DR-V2-015`) | Retur berbasis transaksi asli; histori tidak dihapus; scope terpisah. | `PENDING` | Pengelola | Fitur retur tidak diaktifkan. |
| Kredit dan alokasi (`BIZ-12..16`) | Limit, jatuh tempo, dan pemisahan ledger alokasi/piutang wajib. | `PENDING` | Pengelola | Piutang tak tertagih atau hak member terganggu. |
| Settlement (`BIZ-17`, `DR-V2-018`) | Ringkasan setoran, pemisahan kas/nonkas, approval selisih. | `PENDING` | Pengelola + David | Sengketa selisih antarshift. |

Draf ini tidak menetapkan rumus, tarif, atau batas angka. Semua angka pada tabel di atas adalah kandidat atau contoh historis dan tidak boleh dipakai sebagai SOP.

## 10. Security and Technical Access

| Topik | Status saat ini | Arah / gate | Catatan |
| --- | --- | --- | --- |
| Role desktop | `ADMIN`/`CASHIER` aktual; `STOCK_CREW`/`SYSTEM_ADMIN` target. | `BIZ-21/24`, `DR-V2-019/020`; `B-08` finalisasi izin. | Tidak ada backdoor, password universal, atau hak teknis mengubah uang/stok. |
| Emergency account recovery | `NOT IMPLEMENTED CONFIRMED` (`AUD-003`). | `FR-077`, `ADD-026`; **wajib sebelum produksi** (keputusan koordinator §11.5). | `DR-V2-020` membatasi teknisi; tanpa melemahkan minimum pemulihan. |
| Restore operasional | `NOT IMPLEMENTED CONFIRMED` (`AUD-...`). | `FR-107`, `DR-V2-024`, `VAL-06`; wajib sebelum produksi. | Cadangan rusak ditolak, tidak menimpa data utama. |
| Support dan backup | Diagnostik dasar subset produksi; bundle komprehensif `COMMERCIAL`. | `DR-V2-022/023/024`; `INV-DOM20-003` tetap komersial. | Residual A-04: salinan minimum di luar PC kasir belum diputuskan. |
| Update dan rollback | Installer unsigned; `VACUUM INTO` + SHA-256 tersedia. | `DR-V2-023`; uji pada salinan development. | Tidak ada klaim update aman pada PC tujuan sebelum uji. |
| Telemetri dan privasi | Tidak ada pengiriman DB otomatis yang disetujui. | `CT-06`, `DR-V2-022`: hanya `installation_id`, versi, `last_seen`, status ringkas. | Dilarang mengirim DB SQLite, kredensial, PII member, atau detail transaksi; token dapat dicabut, tenant terpisah. |
| Profil online | Manajer/Owner read-only target; `CT-04` melarang remote write. | `V2-WP-056` adalah **evaluasi**, bukan izin tulis. | Portal teknis autentikasi terpisah. |
| Supervisor | `DEC-019` `PENDING`; tidak ada keputusan pengambilalihan shift. | `DR-V2-019/028` kandidat; menunggu koordinator/pengelola. | Tidak ada supervisor otomatis yang mengubah uang/stok. |

## 11. Release and Continuity Decisions

| Keputusan | Status | Penegasan draf |
| --- | --- | --- |
| Minimum pemulihan produksi | `RECOMMENDED` + keputusan koordinator 2026-12-13. | Pemulihan akun darurat, restore operasional, dan teknisi cadangan **wajib siap sebelum produksi** (`FR-077`, `FR-107`, `FR-110`, `NFR-13`), mengikuti register A-04, bukan kondisional. |
| BCP/DRP dan RPO/RTO | `PENDING` | Angka RPO/RTO belum ditetapkan; ditetapkan pengelola bersama `NFR-13`. Tidak ada angka yang dianggap disahkan. |
| Gate hari-1 | Kandidat A-04: 81 `PRODUCTION DAY-ONE REQUIRED`. | Bukan 81 task baru; kemampuan demo yang tetap dibutuhkan produksi tidak boleh hilang. |
| Gate komersial | `COMMERCIAL` (DCC, backup eksternal terenkripsi, dll.). | Tidak boleh dijadikan syarat produksi tanpa keputusan; diagnostik dasar adalah subset kandidat produksi. |
| Gap terbuka | `GAP-V2-001`, `004`, `012`, `GAP-083`. | Tetap terbuka sampai ada bukti remediasi; revisi dokumen tidak menutupnya. |
| Tanggal rilis | Demo 14 Des 2026 sandbox `CONDITIONAL`; produksi Januari 2027 bersyarat `FAIL`; commercial `FAIL` pada audit. | Semua tanggal lampau/berubah diberi status historis, bukan target otomatis. |
| Baseline WP | 52 WP repo + 4 kandidat tracker (`V2-WP-053..056`). | Dipertahankan; approval coding hanya bila requirement/kontrak/readiness terpenuhi. `V2-WP-054..056` tetap ditahan. |

## 12. Approval Queue

Baris berikut adalah pertanyaan yang harus dijawab manusia. Opsi dan bukti adalah usulan agent; dampak ditulis agar koordinator dapat menilai urgensi. Tidak ada jawaban yang diasumsikan, dan tidak ada `PENDING` yang diubah menjadi `ACCEPTED` oleh draf ini.

| ID | Pertanyaan untuk manusia | Opsi | Bukti yang diperlukan | Owner | Dampak jika tidak dijawab | Status |
| --- | --- | --- | --- | --- | --- | --- |
| A-B04-01 | QRIS atas nama merchant siapa dan notifikasi apa yang benar-benar diterima? (VA | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola/kasir | Gate BLOCKER tidak dapat dibuka | PENDING |
| A-B04-02 | Ada transaksi member/kredit/retur yang wajib ditangani pada hari pertama? (VAL: | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola | Gate BLOCKER tidak dapat dibuka | PENDING |
| A-B04-03 | Bisa ekspor data master produk, barcode, harga, dan stok dari sistem lama? (VAL | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola + David | Gate BLOCKER tidak dapat dibuka | PENDING |
| A-B04-04 | Spesifikasi Windows, scanner, printer dan hasil uji installer? (VAL: BLOCKER) | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Rahmat, Syafroni, Naazmi | Gate BLOCKER tidak dapat dibuka | PENDING |
| A-B04-05 | SOP shift, modal, setoran, selisih, pembayaran QRIS pending? (VAL: BLOCKER) | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola + David | Gate BLOCKER tidak dapat dibuka | PENDING |
| A-B04-06 | Metode backup, retensi, media eksternal, dan restore berhasil? (VAL: BLOCKER) | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Rahmat + Naazmi | Gate BLOCKER tidak dapat dibuka | PENDING |
| A-B04-07 | Apakah dashboard perlu laporan supplier/departemen untuk cutover? (VAL: BLOCKER | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola | Gate BLOCKER untuk scope tidak dapat dibuka | PENDING |
| A-B04-08 | Kapan tepatnya langganan habis dan adakah masa perpanjangan? (VAL: BLOCKER untu | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola | Gate BLOCKER untuk cutover tidak dapat dibuka | PENDING |
| A-B04-09 | QRIS otomatis / cloud / member fase berikutnya? (VAL: NONBLOCKING bila ditunda) | Ya / Tidak + dokumen pendukung | Jawaban tertulis pengelola/tim | Pengelola + tim | Gate NONBLOCKING bila ditunda tidak dapat dibuka | PENDING |
| A-B04-10 | BIZ-01: Konversi stok PCS, dus dan paket (FR-002, FR-003, BR-01 / F03,F26,F72) | Satuan dasar integer terkecil (PCS) + tabel konvers | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; Migrasi & checkout multi-satuan | PENDING |
| A-B04-11 | BIZ-02: Barcode setiap satuan atau varian (FR-004, BR-02 / F16,F60,F72) — pilih | Barcode unik per unit/kemasan pada product_barcodes | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; Scan dus/pak di kasir tidak dap | PENDING |
| A-B04-12 | BIZ-03: Produk paket vs varian penjualan (FR-005, FR-006, FR-007, BR-03 / F19,F | Aktifkan varian & bundle komponen sejak awal / Tund | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; Produk paket tidak otoma | PENDING |
| A-B04-13 | BIZ-04: Formula HPP (FR-008, FR-016, BR-04 / F14,F18) — pilih aturan resmi | Weighted Average Cost / FIFO / Last Purchase Cost | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; Laporan laba kotor & margin (DO | PENDING |
| A-B04-14 | BIZ-05: Formula markup dan margin (FR-008, BR-05 / F18) — pilih aturan resmi | Rumus standar: Margin = (Jual-HPP)/Jual, Markup = ( | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; Kalkulator rekomendasi harga ti | PENDING |
| A-B04-15 | BIZ-06: PPN (FR-008, BR-06 / F04,F09) — pilih aturan resmi | PPN per produk (included/excluded/non-pajak) / Non- | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; Logika pajak pada harga & faktu | PENDING |
| A-B04-16 | BIZ-07: Kewenangan diskon (FR-011, FR-012, BR-07 / F22,F24,F81) — pilih aturan | Diskon item/transaksi berotorisasi & batas % / Tanp | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; GAP-V2-001 tetap terbuka untuk | PENDING |
| A-B04-17 | BIZ-08: Prosedur penerimaan (FR-014, BR-08 / F02,F04,F71) — pilih aturan resmi | Penerimaan wajib PO / Terima tanpa PO diizinkan den | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; Desain receiving V2 (V2-WP-023) | PENDING |
| A-B04-18 | BIZ-09: Persetujuan pembayaran supplier dari kasir (FR-040, BR-17 / F67,F76) — | Boleh bayar supplier dari laci kasir (dengan approv | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; Rumus setoran & modul ka | PENDING |
| A-B04-19 | BIZ-10: Faktur pembelian dan faktur pajak (FR-017, FR-018, BR-09 / F02,F70,F83) | Simpan nomor faktur, tanggal faktur, jatuh tempo, f | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; Modul pembelian & lapora | PENDING |
| A-B04-20 | BIZ-11: Stock opname (FR-020, FR-021, BR-10 / F39,F44–46) — pilih aturan resmi | Opname per rak dengan freeze transaksi item / Opnam | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; Modul stock opname (V2-W | PENDING |
| A-B04-21 | BIZ-12: Batas kredit member (FR-034, FR-035, BR-14 / F57,F63,F69) — pilih atura | Aktifkan kredit member berbatas limit & persetujuan | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT (Hari-1 jika VAL-02 Ya); | PENDING |
| A-B04-22 | BIZ-13: Alokasi belanja bulanan (FR-038, BR-15 / NOT-010) — pilih aturan resmi | Alokasi bulanan aktif untuk pegawai/dosen UMRI / Ti | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT (Hari-1 jika VAL-02 Ya); | PENDING |
| A-B04-23 | BIZ-14: Sisa alokasi pergantian bulan (FR-039, BR-15 / NOT-010) — pilih aturan | Sisa alokasi hangus akhir bulan (reset) / Carry-ove | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; Job/aturan tutup bulan a | PENDING |
| A-B04-24 | BIZ-15: Pelunasan piutang dan potongan gaji (FR-036, FR-037, BR-16 / F64,F57) — | Pelunasan tunai/transfer di kasir atau admin + bukt | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; V2-WP-033/037 terblokir | PENDING |
| A-B04-25 | BIZ-16: Pemisahan alokasi dan piutang (FR-035, FR-038, BR-15 / F57,F64) — pilih | Pisahkan mutlak tabel/ledger alokasi bulanan vs piu | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI & D | BLOKIR AKTIVASI FITUR TERKAIT; Kontrak data member V2 t | PENDING |
| A-B04-26 | BIZ-17: Laporan dan struk setoran akhir shift (FR-032, FR-041, BR-13, BR-17 / F | Modal awal wajib/opsional + struk cetak setoran + a | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; V2-WP-037/038 terblokir | PENDING |
| A-B04-27 | BIZ-18: Ekspor Ritelteam POS (DM-01 / OBS1-012) — pilih aturan resmi | Ekspor CSV/XLS/DB resmi dari RitelTeam / Input ulan | SOP/keputusan tertulis pengelola | Pengelola + David | BLOKIR PRODUKSI HARI-1; V2-WP-046 migrasi data terbloki | PENDING |
| A-B04-28 | BIZ-19: Migrasi data (DM-02, DM-03, DM-04 / NOT OBSERVED) — pilih aturan resmi | Dry-run + rekonsiliasi 100% saldo awal/stok/piutang | SOP/keputusan tertulis pengelola | Pengelola, David, Rahmat, N | BLOKIR PRODUKSI HARI-1; V2-WP-047 & GO/NO-GO terblokir | PENDING |
| A-B04-29 | BIZ-20: Printer, scanner, cash drawer dan PC (DM-05 / F38,F68) — pilih aturan r | Inventarisasi model PC, OS, scanner USB HID, printe | SOP/keputusan tertulis pengelola | Pengelola, Naazmi, Rahmat, | BLOKIR PRODUKSI HARI-1; V2-WP-045 & Production Ready FA | PENDING |
| A-B04-30 | BIZ-21: Hak akses setiap pengguna (FR-042, FR-043, FR-048, NFR-03, CT-02, BR-18 | 4 role desktop (SYSTEM_ADMIN, ADMIN, CASHIER, STOCK | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI & D | BLOKIR PRODUKSI HARI-1; V2-WP-013, 015, 016 terblokir | PENDING (CONDITIONAL — SYSTEM_ADMIN menunggu BIZ-21 per B-01 §11.5 & B-02 FR-078) |
| A-B04-31 | BIZ-22: Persetujuan jarak jauh (CT-04 / NOT OBSERVED) — pilih aturan resmi | Manajer & Owner read-only mutlak (CT-04) / Izinkan | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI & D | BLOKIR AKTIVASI FITUR TERKAIT; Status V2-WP-056 & akses | PENDING |
| A-B04-32 | BIZ-23: Tanggal go-live resmi (DM-04, CT-05 / NOT OBSERVED) — pilih aturan resmi | Go-live paralel/terkendali setelah seluruh Producti | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI & D | BLOKIR PRODUKSI HARI-1; V2-WP-049 & keputusan final Bat | PENDING |
| A-B04-33 | BIZ-24: Topologi perangkat desktop (CT-02 / F68) — pilih aturan resmi | 1 PC kasir (Admin/Kru Stok bergantian di PC sama at | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR PRODUKSI HARI-1; V2-WP-016 & alur kerja gudang/a | PENDING |
| A-B04-34 | BIZ-25: Pembayaran kartu melalui EDC (FR-027, BR-11 / F32,F33,F59) — pilih atur | EDC/Transfer manual berkonfirmasi nomor referensi + | SOP/keputusan tertulis pengelola | Pengelola SAM Mart UMRI | BLOKIR AKTIVASI FITUR TERKAIT; V2-WP-027/028 untuk EDC | PENDING |
| A-B04-35 | Ikatan DR-V2 spesifik untuk DEC-009 | DR-V2-028 / DR-V2-019 | Review koordinator atas A-04 §19.1 | David | Rujukan generik tetap; temuan B-01 §6 belum selesai | PENDING (CONDITIONAL — SYSTEM_ADMIN menunggu BIZ-21 per B-01 §11.5 & B-02 FR-078) |
| A-B04-36 | Ikatan DR-V2 spesifik untuk DEC-014 | DR-V2-019 | Review koordinator atas A-04 §19.1 | David | Rujukan generik tetap; temuan B-01 §6 belum selesai | PENDING (CONDITIONAL — SYSTEM_ADMIN menunggu BIZ-21 per B-01 §11.5 & B-02 FR-078) |
| A-B04-37 | Ikatan DR-V2 spesifik untuk DEC-019 | DR-V2-019 / DR-V2-028 | Review koordinator atas A-04 §19.1 | David | Rujukan generik tetap; temuan B-01 §6 belum selesai | PENDING (CONDITIONAL — SYSTEM_ADMIN menunggu BIZ-21 per B-01 §11.5 & B-02 FR-078) |
| A-B04-38 | Ikatan DR-V2 spesifik untuk DEC-020 | DR-V2-030 / DR-V2-022 | Review koordinator atas A-04 §19.1 | David | Rujukan generik tetap; temuan B-01 §6 belum selesai | PENDING |
| A-B04-39 | Berapa RPO/RTO yang disahkan untuk produksi? | Angka tertentu dari pengelola / tunda produksi | Keputusan pengelola + NFR-13 | Pengelola + David | BCP/DRP tidak dapat diuji; gate produksi tertahan | PENDING |
| A-B04-40 | Apakah topologi Admin/Kru Stok satu PC atau beberapa perangkat? | Satu PC / multi-PC (perlu keputusan baru) | Hasil observasi lapangan + BIZ-24 | Pengelola + David | Desain izin dan navigasi tidak dapat dikunci (CT-02) | PENDING |
| A-B04-41 | Apakah fixed-point skala 100 disahkan untuk HPP dan harga pecahan? | Skala 100 / skala lain / float terkontrol | Evaluasi presisi U-06 | Pengelola + Rahmat | Faktur eksak dan margin tidak konsisten | PENDING |
| A-B04-42 | Apakah minimum salinan backup di luar PC kasir disahkan? | Lokal saja / salinan eksternal minimum / komersial | Keputusan pengelola + DR-V2-024 | Pengelola + David | NO-GO produksi tidak dapat dibuka (B-01 temuan 2) | PENDING |
| A-B04-43 | Apakah V2-WP-054..056 diberi approval coding? | Tahan / aktifkan setelah kontrak & readiness | Requirement, kontrak API, dan readiness terpenu | David | Scope WP berubah tanpa bukti dan otorisasi | PENDING |

## 13. Conflict Matrix

Konflik dicatat dua versi; rekomendasi tidak otomatis menjadi keputusan. Aturan precedence: (1) keputusan pengelola tertulis untuk SOP/uang/stok/cutover; (2) keputusan koordinator tertulis untuk arsitektur/scope/skema; (3) register A-04 sebagai kandidat; (4) rekomendasi agent sebagai usulan terendah.

| ID | Konflik | Versi A | Versi B | Precedence / tindakan | Pemilik |
| --- | --- | --- | --- | --- | --- |
| CF-B04-01 | Versi PRD yang dirujuk DECISIONS | v0.2.3 §13/§15: PRD v0.3.1 baseline, v0.2.0 draf awal | Checkout aktual: PRD v0.4.0 (dipakai B-01–B-03) | Catat konflik; B-05 menyelaraskan. Draf ini tidak mengubah referensi aktif. | David / B-05 |
| CF-B04-02 | Status DEC-016/023 | Status gabungan: pilihan teknis `ACCEPTED`, SOP/detail `PENDING` | Ringkasan A-04 §5.1 menyebut sebagian `ACCEPTED` | Pertahankan status gabungan; jangan menuliskan `ACCEPTED` penuh. | Pengelola |
| CF-B04-03 | DEC-022 | `SUPERSEDED` oleh desktop `.exe` | `DEC-005`/`DEC-011` menjadi arah aktif | `SUPERSEDED WITH TRACEABILITY`; histori tidak dihapus. | David |
| CF-B04-04 | node:http vs Express | Fakta kode: `node:http` aktif | DEC-010 mengusulkan Express | `DR-V2-001` merekomendasikan pertahankan; migrasi bukan keputusan resmi ditolak. | David & Rahmat |
| CF-B04-05 | Diskon UI vs backend | Promo DEMO di `CashierPage` | Tagihan backend sebagai sumber harga | `GAP-V2-001` tetap terbuka; regresi wajib sebelum produksi. | Pengelola + Syafroni + Rahmat |
| CF-B04-06 | Continuity vs komersial | Register A-04: recovery/restore teknisi cadangan hari-1 | Bab 11 A-04 menyebut kondisional | Ikuti register + keputusan koordinator §11.5; jangan melemahkan minimum. | David + pengelola |
| CF-B04-07 | Diagnostik dasar vs DCC komprehensif | `INV-DOM20-003` komersial |subset diagnostik dibutuhkan produksi | Dasar adalah subset kandidat produksi; komprehensif tetap komersial. | David |
| CF-B04-08 | Presisi HPP | Kandidat fixed-point skala 100 | `U-06` belum disahkan | Tetap `CANDIDATE`; evaluasi di B-06. | Pengelola + Rahmat |
| CF-B04-09 | Jumlah WP | 52 WP repo | 56 WP tracker (+4 kandidat) | Rekonsiliasi Batch C; jangan menimpa status anggota. | David |
| CF-B04-10 | DEC-009/014/019/020 | A-04 §5.1: rujukan generik `DR-V2-*` & `BIZ-*` | Tidak ada ID `DR-V2` spesifik pada register | Tandai belum terikat; usulan pasangan adalah kandidat, bukan keputusan. | David |

## 14. Decision Impact

Dampak pada 13 paket Batch B diambil dari A-04 §25.1. Paket lain dan 4 kandidat tracker tetap menjadi baseline; draf ini tidak mengubah status WP.

| Paket | Dokumen target | Perubahan wajib menurut A-04 |
| --- | --- | --- |
| B-01 | PROJECT-CONTEXT.md | Sinkronkan konteks target Demo 14 Des 2026, Go-Live Jan 2027 bersyarat, topologi 1 PC (BIZ-24), & catatan omz |
| B-02 | REQUIREMENTS.md | Masukkan seluruh 30 ADD-001..030, 6 OBS hasil rekonsiliasi, BIZ-01..25 & U-01..27 dengan pemisahan hari-perta |
| B-03 | FEATURES.md | Petakan 201 INV (20 domain), perjelas status kode A-03 (19/67/8/102/2/2/1), dan hilangkan fitur simulasi UI y |
| B-04 | DECISIONS.md | Integrasikan DR-V2-001..030, pembaruan DEC-010 (node:http), serta catatan arsip DECISIONS_v0.2.1_REVISI.md. |
| B-05 | PRD.md (v0.4.0+) | Perbarui versi dari v0.4.0, kunci cakupan PRODUCTION DAY-ONE REQUIRED vs CONDITIONAL/POST-LAUNCH/COMMERCIAL,  |
| B-06 | DATABASE.md | Perbarui jumlah tabel dari 18 ke 21 tabel (+ 1 view), rancangan migrasi V2 (users.role, unit/konversi, unit_c |
| B-07 | ARCHITECTURE.md | Uji tutup jendela saat PREPARED, receiving PENDING, dan flush sync. |
| B-08 | AUTHORIZATION.md | Finalisasi matriks izin 4 role desktop (SYSTEM_ADMIN, ADMIN, CASHIER, STOCK_CREW), ownership CF-05, batas non |
| B-09 | ROADMAP.md | Pisahkan fase Demo 14 Des 2026, Produksi Day-One Jan 2027, Post-Launch, Commercial, & Future (DOM-07). |
| B-10 | TASKS.md | Persiapkan pemetaan baseline 52 WP + 4 kandidat (V2-WP-053..056) dan temuan baru (GAP-V2-002/005/012) sebagai |
| B-11 | OBSERVATION-CHECKLIST.md | Tandai item validasi lapangan VAL-01..09, sampel ekspor RitelTeam, dan inventaris perangkat toko (BIZ-20) unt |
| B-12 | GAP-ANALYSIS.md | Jadikan GAP-ANALYSIS.md v0.2.0 (107 GAP + 16 GAP-V2, sub-disposisi 016A/016B) sebagai rujukan penutupan gap p |
| B-13 | HANDOVER.md | Perbarui status serah terima mencakup SOP teknisi cadangan, prosedur darurat pemulihan akun (INV-DOM01-003),  |

Baseline 52 WP repo dan 4 kandidat tracker (`V2-WP-053..056`) dipertahankan. Draf ini tidak mengubah status WP mana pun.

## 15. Supersession Log

| ID lama | Pengganti / arah | Alasan | Jejak historis | Status |
| --- | --- | --- | --- | --- |
| `DEC-022` (Chrome sebagai pengalaman pengguna) | `DEC-005` (desktop Windows `.exe`) + `DEC-011` (Electron) | Target distribusi berubah dari browser ke desktop. | Kartu `DEC-022` dipertahankan pada §3 dan A-04 §5.1. | `SUPERSEDED WITH TRACEABILITY` |
| `DEC-016` (pembayaran/setoran) | Tidak diganti; sebagian `ACCEPTED`, SOP tetap `PENDING`. | Pilihan teknis QRIS manual disetujui 11 November; SOP pengelola belum. | Status gabungan dipertahankan. | `PARTIAL ACCEPTED` |
| `DEC-023` (pembayaran digital/e-wallet) | Tidak diganti; penundaan QRIS otomatis `ACCEPTED`, layanan lain `PENDING`. | MVP memakai QRIS manual. | Status gabungan dipertahankan. | `PARTIAL ACCEPTED` |
| `DECISIONS_v0.2.1_REVISI.md` | `DECISIONS.md` v0.2.3 (aktif); draf `0.2.0-DRAFT` ini sebagai kandidat berikutnya. | Sinkronisasi basis dokumen product. | Arsip tetap tersedia dan dibaca pada §5. | `HISTORICAL` |
| Empat `DEC` tak terikat | Usulan pasangan `DR-V2` pada §3 (kandidat). | B-01 temuan: rujukan generik tidak cukup. | Tidak ada ID lama yang dihapus. | `PENDING REVIEW` |

## 16. Quality Gate

### 16.1 Acceptance criteria paket B-04

| ID | Kriteria | Expected | Actual / evidence | Status |
| --- | --- | --- | --- | --- |
| B-04-AC-01 | 23 DEC/9 VAL dan 30 DR-V2 memiliki disposisi yang dapat ditelusuri. | Register DEC, VAL, DR-V2 lengkap. | §3 23 baris, §4 9 baris, §6 30 baris; 292 ID unik dari 18 namespace seluruhnya ditemukan di sumber. | PASS |
| B-04-AC-02 | 25 BIZ, 27 U dan 30 C/OD terlacak atau discrepancy jelas. | Tiga crosswalk lengkap. | §7.1 25 baris, §7.2 27 baris, §7.3 30 baris; konflik PRD dan empat DEC tak terikat dicatat eksplisit. | PASS |
| B-04-AC-03 | Tidak ada approval manusia buatan; pending tidak berubah accepted otomatis. | Status gabungan dipertahankan; queue berisi PENDING. | `DEC-016/023` tetap status gabungan; `DEC-022` `SUPERSEDED`; 43 baris §12 seluruhnya `PENDING`; tidak ada tanda tangan rekaan. | PASS |
| B-04-AC-04 | Metadata dan rujukan node:http benar; status DEC-010 direkonsiliasi. | Fakta kode vs rekomendasi dibedakan. | §8 mencatat `node:http` aktif (A-03) terpisah dari `DR-V2-001` `RECOMMENDED`; `DEC-010` tetap `PROPOSED`; tidak ada klaim migrasi Express ditolak resmi. | PASS |
| B-04-AC-05 | Minimum pemulihan dan gate hari-1 tidak dilemahkan. | FR-077/107/110, NFR-13 wajib produksi. | §11 menegaskan keputusan koordinator §11.5; §10 mempertahankan recovery dan teknisi cadangan; gap terbuka tidak ditutup. | PASS |
| B-04-AC-06 | Keputusan blocking memiliki owner, bukti dan pekerjaan terdampak. | Queue dan impact matrix berisi owner/bukti/dampak. | §12: 43 pertanyaan dengan opsi, bukti, owner, dan dampak; §14: 13 paket Batch B dari A-04 §25; owner matrix §2.3 dari A-04 §24. | PASS |

Status di atas adalah penilaian mandiri agent berdasarkan verifikasi aktual dan menunggu review koordinator. Gate dokumen ini bukan gate produksi.

### 16.2 Pemeriksaan dokumen

| ID | Pemeriksaan | Metode | Hasil aktual | Status |
| --- | --- | --- | --- | --- |
| QG-01 | Struktur 17 bagian berurutan | `node b04-verify.mjs` (struktur) | 17 heading `##` berurutan sesuai struktur minimum B-04; 9 heading `###`. | PASS |
| QG-02 | Tabel Markdown valid | `node b04-verify.mjs` (tabel) | 21 tabel; 0 baris dengan jumlah kolom tidak cocok; 0 tabel kosong; seluruh baris berakhir pipe; 0 baris identik berurutan. | PASS |
| QG-03 | Tautan dan anchor | `node b04-verify.mjs` (tautan) | Delapan tautan lokal valid (draft B-01/B-02/B-03, arsip revisi, dokumen aktif, laporan `B-04.md`, dan anchor); 0 tautan eksternal. | PASS |
| QG-04 | ID unik dan ketertelusuran | `node b04-verify.mjs` (ID) | 292 ID unik dari 18 namespace, seluruhnya ditemukan di sumber; `A-B04-01..43` dan `B-04-AC-01..06` unik di kolom pertama. | PASS |
| QG-05 | Hitungan register kunci | `node b04-verify.mjs` (hitungan) | §3 23 DEC, §4 9 VAL, §6 30 DR-V2, §7.1 25 BIZ, §7.2 27 U, §7.3 30 C/OD, §12 43 approval, §14 13 paket, §16.1 6 AC. | PASS |
| QG-06 | Integritas status keputusan | `node b04-verify.mjs` (status) | `DEC-016/023` status gabungan; `DEC-022` `SUPERSEDED WITH TRACEABILITY`; empat DEC tak terikat berlabel kandidat; metadata `node:http` dan `DEC-010` `PROPOSED` benar. | PASS |
| QG-07 | Minimum pemulihan dan continuity | `node b04-verify.mjs` (continuity) | `FR-077`, `FR-107`, `FR-110`, dan `NFR-13` hadir; keputusan koordinator §11.5 tercatat; gap `GAP-V2-001/004/012` dan `GAP-083` tetap terbuka. | PASS |
| QG-08 | Penanda sisa dan gaya | `node b04-verify.mjs` (marker) | 0 placeholder hasil generator tersisa; 0 kata berulang berdekatan. | PASS |
| QG-09 | Data sensitif | `node b04-verify.mjs` (sensitif) | 0 pola kunci privat, token, email, telepon, atau kredensial. | PASS |
| QG-10 | Baseline dan kebersihan working tree | `git rev-parse HEAD`, `git rev-parse origin/master`, `git status --short`, `git diff --stat` | HEAD `01b3e0a` = `origin/master` lokal; 0 berkas terlacak berubah; perubahan hanya draf dan laporan B-04 pada branch `docs/b-04-decisions`. | PASS |

### 16.3 Yang tidak dijalankan

- Tidak ada build, test suite, benchmark, atau audit kode baru; bukti 509/509 dan typecheck tetap historis A-03 pada `09d990f`.
- Tidak ada uji hardware, UAT, pilot, cutover, atau persetujuan pengelola.
- `DECISIONS.md` v0.2.3 dan `DECISIONS_v0.2.1_REVISI.md` dibaca, tidak diubah.
- Spreadsheet HAHAHA, notulen rapat, dan bukti tanda tangan tidak diperiksa; tidak ada approval yang dikarang.

## 17. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0–0.2.3 | 2025-11-09..2026-12-08 | Register keputusan historis, revisi v0.2.1, dan sinkronisasi v0.2.3 dengan baseline product. | DRAFT (`HISTORICAL`, dokumen aktif) |
| 0.2.0-DRAFT | 2026-12-14 | Draf paket B-04: 23 DEC, 9 VAL, 30 DR-V2, 25 BIZ, 27 U, 30 C/OD, rekonsiliasi v0.2.1/v0.2.3, konflik PRD, node:http vs Express, minimum pemulihan, approval queue, dan quality gate. | DRAFT — menunggu review koordinator |
| 0.2.0-DRAFT+WP044 | 2026-12-25 | Catatan evaluasi `V2-WP-044` (`GAP-101` Telegram Bot & `GAP-102` Backup Google Drive terenkripsi) untuk produk umum: studi kelayakan selesai tanpa kode/aktivasi; kebijakan final & `BIZ-21` tetap `PENDING`. | SEBAGIAN — `BIZ-21` pending, fitur nonaktif |
| 0.2.0-DRAFT+WP050 | 2026-12-26 | Catatan evaluasi `V2-WP-050` (`GAP-052` Retur/void/refund & `GAP-103` Custom dashboard Apps Script) untuk produk umum: studi scope lanjutan selesai tanpa kode/aktivasi; `VAL-02`, `BR-19`, `BIZ-21`, `BIZ-22` tetap `PENDING`. | SEBAGIAN — `VAL-02`/`BR-19`/`BIZ-21`/`BIZ-22` pending, fitur nonaktif |
| 0.2.0-DRAFT+WP054 | 2026-12-26 | Catatan evaluasi `V2-WP-054` (konsinyasi `OBS-11`, `DR-V2-014`, `BIZ-10`, `U-09`, overlap `V2-WP-023`/`035`, dampak HPP/stok) untuk produk umum: kajian selesai tanpa kode/migrasi; `BIZ-10`/`U-09` tetap `PENDING`. | SEBAGIAN — `BIZ-10`/`U-09` pending, fitur nonaktif |
| 0.2.0-DRAFT+WP055 | 2026-12-26 | Catatan evaluasi `V2-WP-055` (pembelian tempo & utang supplier `OBS-11`, `U-09`, `BIZ-09`, `BIZ-10`, `GAP-V2-009`, overlap `V2-WP-023`/`035`) untuk produk umum: kajian selesai tanpa kode/migrasi; `U-09`/`BIZ-09`/`BIZ-10` tetap `PENDING`. | SEBAGIAN — `U-09`/`BIZ-09`/`BIZ-10` pending, fitur nonaktif |
| 0.2.0-DRAFT+WP056 | 2026-12-26 | Catatan evaluasi `V2-WP-056` (akses tulis Manajer `OBS-04/09`, `CT-04`, `DR-V2-021`, overlap `V2-WP-015`/`043`) untuk produk umum: kajian selesai tanpa endpoint tulis jarak jauh; `BIZ-21`/`BIZ-22` tetap `PENDING`. | SEBAGIAN — akses tulis ditahan (`CT-04`) |
| 0.2.0-DRAFT+WP060 | 2026-12-26 | Catatan desain & audit `V2-WP-060` (`GAP-V2-006`, `ADD-021/023`, `DR-V2-022/023`, `INV-DOM20-003`) untuk produk umum: spesifikasi DCC Rp0, Support Bundle penuh teredaksi, & safe updater selesai tanpa kode produksi; ToS gratis & `BIZ` tetap `PENDING`. | SEBAGIAN — `M-COMM` / fitur nonaktif |
