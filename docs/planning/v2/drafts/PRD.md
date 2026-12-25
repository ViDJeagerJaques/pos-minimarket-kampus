# PRD — SAM Mart POS V2

> **Draf paket `B-05` — bukan dokumen aktif.** Berkas ini disusun dari sumber aktual pada `master` `01b3e0a` dan draf prasyarat `B-01`–`B-04` yang telah direview koordinator. Dokumen aktif tetap [`PRD.md`](../../../product/PRD.md) `v0.4.0` sampai koordinator menyetujui integrasi. Draf ini tidak mengesahkan aturan bisnis, tidak menutup gap, dan bukan otorisasi go-live produksi.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Product Requirements Document (PRD) — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.5.0-DRAFT` — kandidat pengganti [`PRD.md`](../../../product/PRD.md) `v0.4.0` |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi produksi |
| Last Updated | 2026-12-14 |
| Document Owner | Project Coordinator (David) |
| Paket | `B-05` — Master Prompt Library v2.0; prasyarat `B-01`–`B-04` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/PRD.md` |
| Lokasi target | `docs/product/PRD.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-05-prd`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | Draf [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) (`B-01`), [`REQUIREMENTS.md`](REQUIREMENTS.md) (`B-02`), [`FEATURES.md`](FEATURES.md) (`B-03`), dan [`DECISIONS.md`](DECISIONS.md) (`B-04`) |
| Resolusi konflik versi PRD | Menyelesaikan `CF-B04-01` / `REV-A04-01`: `DECISIONS.md` `v0.2.3` §13/§15 merujuk `PRD v0.3.1` dan `v0.2.0`, sedangkan checkout aktual memakai `PRD v0.4.0` (`2026-12-03`). Draf ini melanjutkan dari `v0.4.0` sebagai `0.5.0-DRAFT` dengan jejak histori utuh di §22 dan §24. |

Tautan pada draf ini relatif terhadap `docs/planning/v2/drafts/`. Saat integrasi ke `docs/product/`, seluruh tautan wajib di-dasar ulang oleh koordinator. Lima dimensi status (implementasi A-03, verifikasi, persetujuan keputusan, readiness, dan status pengerjaan) dipisahkan tegas mengikuti [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md#12-lima-dimensi-status-yang-tidak-boleh-dicampur).

## 2. Executive Summary

SAM Mart POS V2 adalah peningkatan terstruktur atas aplikasi kasir dan inventaris existing SAM Mart Universitas Muhammadiyah Riau untuk menggantikan sistem lama RitelTeam secara terkendali dengan target biaya langganan perangkat lunak **Rp0** (dalam batas kuota layanan gratis; bukan biaya perangkat keras/operasional nol). Konteks omzet sekitar Rp900 juta yang dilaporkan koordinator belum diverifikasi melalui dokumen keuangan dan digunakan sebagai konteks pentingnya integritas transaksi dan keberlangsungan operasional, bukan dasar *sizing* database.

Fondasi teknis terverifikasi pada audit A-03 (`09d990f`) adalah **Electron Windows + React/Vite/TypeScript + backend lokal `node:http` (`backend/src/http/app.ts`) + SQLite lokal (`WAL`, `FULL`, `foreign_keys=ON`, `BEGIN IMMEDIATE`)** yang berjalan *offline-first* pada satu PC kasir baseline dengan dua shift berurutan. Tidak ada migrasi ke Express atau arsitektur *distributed database* / LAN tanpa persetujuan resmi.

Berdasarkan audit A-03 dan konsolidasi A-04 (`v0.1.1`):
- **Kesiapan Rilis Saat Ini:** Demo Sandbox (target historis 14 Desember 2026) **`CONDITIONAL`**, Production Ready (target bersyarat Januari 2027) **`FAIL`**, dan Commercial Ready **`FAIL`**.
- **Tiga Masalah Kritis Terbuka:** `GAP-V2-001` (selisih harga UI promo/poin `CashierPage` vs backend), `GAP-V2-004` (penutupan paksa `backend.kill()` pada `desktop/main.cjs` tanpa *close guard*), dan `GAP-V2-012` (belum memadainya BCP/DRP, backup eksternal, dan restore operasional), ditambah `GAP-083` (*race condition* publikasi Excel lokal).
- **Keputusan Koordinator 2026-12-13 (§11.5):** Pemulihan akun admin darurat (`FR-077`/`INV-DOM01-003`/`ADD-026`), restore operasional (`FR-107`/`INV-DOM16-010`), dan teknisi cadangan (`FR-110`/`INV-DOM20-010`/`ADD-029`/`030`) **wajib siap sebelum produksi** (`PRODUCTION DAY-ONE REQUIRED`).

## 3. Stakeholders and Objectives

| Pemangku Kepentingan | Peran & Kebutuhan | Batas Kewenangan |
| --- | --- | --- |
| Pengelola SAM Mart UMRI | Pemilik bisnis; menyetujui SOP, pajak, HPP, kredit, retur, settlement, hardware, cutover, dan GO-LIVE | Menandatangani `BIZ-01..25`, `VAL-01..08`, dan berita acara UAT/pilot |
| Kasir (`CASHIER`) | Scan cepat, checkout tunai/nontunai berizin, cetak/cetak ulang struk, buka/tutup shift sendiri | Tidak boleh CRUD master, koreksi stok, atau menembus kontrol backend |
| Admin (`ADMIN`) | Master barang/harga/supplier, laporan operasional, kelola akun, audit, pengaturan toko | Tidak otomatis boleh override shift kasir atau akses tanpa batas |
| Kru Stok (`STOCK_CREW`, target) | Penerimaan barang, stock opname, pemantauan stok/expiry sesuai izin | Role baru belum aktif di skema (`CHECK role IN ('ADMIN','CASHIER')`) |
| System Admin (`SYSTEM_ADMIN`, target) | Kesehatan sistem lokal, diagnostik minimal, backup/restore, pemulihan akun darurat, update | Bukan superuser; dilarang backdoor, password universal, atau ubah uang/stok |
| Manajer & Owner (online) | Dashboard analitik & monitoring bisnis dari Google Sheets / Looker Studio | **Read-only mutlak** (`CT-04`); `V2-WP-056` ditahan |
| Tim Pengembang (David, Syafroni, Rahmat, Naazmi) | Koordinasi/DB/review, Frontend/UI-UX, Backend/integrasi, QA/dokumentasi | Review & bukti teknis; tidak menetapkan SOP bisnis sendiri |

**Indikator Keberhasilan (`CANDIDATE` / `PENDING` sampai validasi lapangan):**
1. Nol duplikasi penjualan, mutasi yatim, atau selisih rekonsiliasi pada uji terisolasi, *power-off*, dan UAT.
2. Kinerja katalog 50.000 SKU (`NFR-09`, `CANDIDATE`): lookup barcode `< 100 ms`, cari nama `< 300 ms`, halaman `< 500 ms`, Pareto `< 3 detik` (belum diuji / `NOT RUN`).
3. Seluruh transaksi kasir tetap berjalan 100% saat internet mati (`NFR-01`) dan tidak bergantung pada portal/cloud (`DR-V2-022`).

## 4. Current Baseline

Ringkasan kondisi terverifikasi pada commit audit `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`master` saat ini `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` hanya menambah dokumentasi/workflow Batch H):
- **A-01 (Observasi):** 114 OBS, 86 temuan `F`, 44 `NOT`, 30 `ADD`, 27 `U`.
- **A-02 (Inventaris):** 20 domain, 201 `INV`, 112 requirement lama, 103 `FEAT`, 24 `DEMO`, 25 `BIZ`.
- **A-03 (Audit Teknis):** 19 `IMPLEMENTED VERIFIED`, 67 `PARTIAL`, 102 `NOT IMPLEMENTED CONFIRMED`, 8 `CONFLICT`, 2 `PLANNED`, 2 `UNKNOWN`, 1 `NOT APPLICABLE`. Pengujian terisolasi historis A-03: **509/509 PASS** (8 desktop sandbox, 218 backend, 283 frontend + typecheck PASS) — **bukan** hasil pengujian baru paket ini dan **bukan** bukti siap produksi.
- **Perbedaan Stack Aktual vs Dokumen Lama (`REV-A03-07`):** Backend aktual memakai native `node:http` (`backend/src/http/app.ts`), bukan Express (`DEC-010` masih `PROPOSED`). `DR-V2-001` merekomendasikan mempertahankan `node:http`.
- **PRD Aktif (`docs/product/PRD.md` `v0.4.0`):** Dipertahankan tanpa ditimpa; 112 requirement lama diperluas di `B-02` menjadi 157 requirement (`FR-001..110`, `NFR-01..14`, `CT-01..06`, `BR-01..21`, `DM-01..06`).

## 5. Scope and Non-goals

Distribusi target rilis kandidat A-04 §21 atas **201 `INV`** (bukan 118 task baru atau scope final tanpa pengesahan pengelola):

| Target Rilis Kandidat A-04 | Jumlah `INV` | Makna Operasional |
| --- | --- | --- |
| `DEMO REQUIRED` | 12 | Alur inti sandbox terkurasi (login, katalog, checkout tunai/QRIS, shift, struk, backup) |
| `DEMO OPTIONAL` | 6 | Kemampuan pendukung demo jika mitigasi siap (tanpa simulasi harga menyesatkan) |
| `PRODUCTION DAY-ONE REQUIRED` | 81 | Kandidat wajib hari pertama produksi UMRI (termasuk mitigasi `GAP-V2-001`, close guard, pemulihan produksi) |
| `PRODUCTION CONDITIONAL` | 66 | Wajib hanya jika fitur/SOP terkait disahkan pengelola (`VAL-01..08`, `BIZ-*`) |
| `POST-LAUNCH` | 3 | Fitur pascarilis (`FR-050` retur jika ditunda, `FR-073` Telegram, `FR-074` Drive, `FR-075` custom app, feature flags) |
| `COMMERCIAL` | 10 | Kesiapan komersial multi-toko (DCC Rp0, support bundle komprehensif, code signing, backup eksternal terenkripsi) |
| `FUTURE` | 18 | Multi-outlet & transfer antar cabang (`DOM-07`), loyalty penuh, integrasi e-wallet otomatis |
| `PENDING DECISION` | 5 | Menunggu keputusan eksplisit sebelum diklasifikasikan |

**Non-Goals (Dilarang pada Baseline V2 Awal):**
- Tidak ada LAN, database terdistribusi, atau sinkronisasi *real-time* antar-PC kasir (`CT-02`, `DR-V2-028`).
- Tidak ada akses tulis/approval jarak jauh dari dashboard Manajer atau Owner (`CT-04`, `V2-WP-056` ditahan).
- Tidak ada integrasi API bank/QRIS otomatis pada baseline (`DEC-023`).
- Tidak ada *backdoor*, *password universal*, penghapusan transaksi final, atau penetapan tarif pajak/HPP/limit kredit tanpa pengesahan tertulis pengelola.

## 6. Actor Model

Matriks aktor berikut memisahkan akun teknis, akun bisnis lokal, profil online, dan portal pengembang; **penyembunyian menu UI bukan bukti RBAC** — seluruh pemeriksaan izin dan kepemilikan objek wajib ditegakkan di backend (kontrak final pada `B-08` [`AUTHORIZATION.md`](../../../security/AUTHORIZATION.md)).

| Aktor / Profil | Kategori | Status Skema Saat Ini | Hak Operasi Utama (Target) | Batasan Mutlak |
| --- | --- | --- | --- | --- |
| `CASHIER` | Bisnis Lokal | Aktif (`users.role`) | Login lokal, buka/tutup shift sendiri, scan/checkout, cetak/reprint struk, kas masuk/keluar berizin | Tidak boleh CRUD master/harga, ubah shift orang lain, atau akses API admin |
| `ADMIN` | Bisnis Lokal | Aktif (`users.role`) | CRUD produk/harga/supplier, penerimaan, koreksi stok berizin, laporan, kelola akun bisnis, audit log | Tidak otomatis boleh override shift aktif kasir (`CF-05`) |
| `STOCK_CREW` | Bisnis Lokal | Belum aktif (`CHECK` DB menolak) | Dashboard stok, barang (tanpa harga beli bila dibatasi), penerimaan, stock opname, expiry | Menunggu migrasi skema & `BIZ-21`/`24` |
| `SYSTEM_ADMIN` | Teknis Lokal | Belum ada (`GAP-V2-005`) | Kesehatan sistem, diagnostik minimal, backup/restore terotorisasi, recovery akun darurat, update/rollback | Bukan superuser; dilarang backdoor, ubah uang/stok, atau hapus histori |
| `Manajer` | Online Read-Only | Belum ada | Looker Studio / Sheets rincian operasional sesuai grant | Read-only mutlak (`CT-04`); tidak ada akses tulis |
| `Owner` | Online Read-Only | Belum ada | Looker Studio / Sheets ringkasan performa & agregat | Read-only mutlak (`CT-04`); tidak ada data mentah sensitif |
| `Developer Portal` | Teknis Eksternal | Belum ada (`COMMERCIAL`) | Registrasi instalasi, heartbeat, status kesehatan minimal (`CT-06`) | Autentikasi terpisah; dilarang terima DB SQLite, PII, atau transaksi |

## 7. Product Modules

Seluruh 20 domain (`DOM-01`–`DOM-20`) dan 30 `ADD-001`–`ADD-030` terpetakan ke modul produk berikut beserta status audit A-03 dan gate rilisnya:

| Modul | Domain (`INV`) | Requirement (`FR`/`NFR`/`DM`) | `ADD` Terkait | Status Dominan A-03 | Target Rilis Kandidat |
| --- | --- | --- | --- | --- | --- |
| Auth, RBAC & Akun | `DOM-01` (`001..012`) | `FR-042..044`, `FR-076..078`, `NFR-03` | `ADD-017`, `022`, `026` | `PARTIAL` / `NOT IMPLEMENTED` | Day-One (auth, RBAC, recovery akun) / Conditional (`SYSTEM_ADMIN`) |
| Master Barang & Barcode | `DOM-02` (`001..012`) | `FR-001..007`, `FR-023..024`, `FR-080` | `ADD-002`, `012` | `IMPLEMENTED VERIFIED` / `PARTIAL` | Demo & Day-One (dasar) / Conditional (multi-satuan, paket, varian) |
| Harga, Diskon, Pajak & HPP | `DOM-03` (`001..013`) | `FR-008..012`, `FR-079`, `FR-081..083` | `ADD-003`, `009` | `CONFLICT` (`GAP-V2-001`) / `NOT IMPLEMENTED` | Day-One (mitigasi `GAP-V2-001`) / Conditional (HPP, PPN, grosir) |
| Supplier & Pembelian | `DOM-04` (`001..005`), `DOM-05` (`001..009`) | `FR-013..018`, `FR-054..055`, `FR-084..086` | `ADD-002`, `003` | `PARTIAL` / `NOT IMPLEMENTED` | Day-One (penerimaan berfaktur) / Conditional (PO, tempo, konsinyasi) |
| Inventaris & Opname | `DOM-06` (`001..011`) | `FR-016`, `FR-019..022`, `FR-053`, `FR-088..089` | `ADD-009`, `012` | `IMPLEMENTED VERIFIED` / `NOT IMPLEMENTED` | Day-One (ledger, koreksi, stok min) / Conditional (opname, batch/expiry) |
| Multi-Outlet | `DOM-07` (`001..006`) | — | — | `PLANNED` / `NOT IMPLEMENTED` | `FUTURE` (`DR-V2-028`) |
| Kasir & Checkout | `DOM-08` (`001..018`) | `FR-025..030`, `FR-033`, `FR-087`, `FR-090..091` | `ADD-001`, `011`, `013`, `014` | `PARTIAL` / `CONFLICT` | Demo & Day-One (tunai, QRIS manual, struk) / Conditional (EDC, split) |
| Retur & Koreksi | `DOM-09` (`001..006`) | `FR-050`, `FR-092..093` | — | `NOT IMPLEMENTED CONFIRMED` | `DEFERRED` / `PRODUCTION CONDITIONAL` (sesuai `VAL-02`) |
| Member, Kredit & Loyalty | `DOM-10` (`001..009`) | `FR-034..039`, `FR-056..058`, `FR-064..065` | — | `NOT IMPLEMENTED CONFIRMED` | `PRODUCTION CONDITIONAL` (kredit/alokasi via `VAL-02`) / `FUTURE` (loyalty) |
| Keuangan & Shift | `DOM-11` (`001..009`), `DOM-12` (`001..008`) | `FR-031..032`, `FR-040..041`, `FR-059..061`, `FR-094..097` | `ADD-005`, `009` | `PARTIAL` / `NOT IMPLEMENTED` | Day-One (buka/tutup shift, setoran, rekonsiliasi) / Conditional (kas keluar, utang) |
| Laporan & Analitik | `DOM-13` (`001..017`), `DOM-14` (`001..005`) | `FR-045..046`, `FR-049`, `FR-051..052`, `FR-062..063`, `FR-098..105` | `ADD-004`, `005` | `PARTIAL` / `NOT IMPLEMENTED` | Day-One (laporan inti, setoran, rekonsiliasi) / Post-Launch (Pareto lanjutan) |
| Hardware, UX & Keandalan | `DOM-15` (`001..009`), `DOM-16` (`001..012`), `DOM-19` (`001..009`) | `FR-066..069`, `FR-106..109`, `NFR-01..14` | `ADD-001`, `006`, `008`, `011..016`, `020`, `024..025`, `027` | `PARTIAL` / `CONFLICT` | Day-One (close guard, backup/restore, 50k SKU, uji hardware) |
| Integrasi, Migrasi & Admin | `DOM-17` (`001..012`), `DOM-18` (`001..008`), `DOM-20` (`001..014`) | `FR-047..048`, `FR-070..075`, `FR-110`, `DM-01..06`, `CT-01..06` | `ADD-007`, `010`, `018`, `019`, `021`, `023`, `028..030` | `PARTIAL` / `NOT IMPLEMENTED` | Day-One (migrasi RitelTeam, Sheets sync, SOP support) / Commercial (DCC, bundle lengkap) |

## 8. Business Rules and Pending Policies

Seluruh **21 Business Rules (`BR-01..21`)**, **6 Constraints (`CT-01..06`)**, **25 Kebutuhan Bisnis (`BIZ-01..25`)**, **9 Validasi (`VAL-01..09`)**, dan **27 Ketidakpastian (`U-01..27`)** dipertahankan dari [`REQUIREMENTS.md`](REQUIREMENTS.md) §7–§9 dan [`DECISIONS.md`](DECISIONS.md) §4 & §7 dengan status **`PENDING VALIDATION`** (kecuali aturan arsitektur `CT-01` yang `ACCEPTED` terbatas). **Tidak ada aturan yang di-*hardcode* menjadi SOP final:**
- **Blokir Produksi Hari-1 (`BIZ` wajib dijawab sebelum GO):** `BIZ-01` (konversi satuan), `BIZ-02` (barcode per kemasan), `BIZ-04` (formula HPP), `BIZ-05` (markup vs margin), `BIZ-06` (status PPN), `BIZ-07` (kewenangan diskon & mitigasi `GAP-V2-001`), `BIZ-08` (prosedur penerimaan), `BIZ-17` (format struk setoran & modal awal), `BIZ-18` (ekspor RitelTeam/`VAL-03`), `BIZ-19` (dry-run migrasi), `BIZ-20` (inventaris & uji hardware/`VAL-04`), `BIZ-21` (matriks hak akses 4 role), `BIZ-23` (tanggal go-live resmi), `BIZ-24` (topologi PC Admin/Kru Stok).
- **Blokir Aktivasi Fitur Terkait (fitur tidak diaktifkan sebelum disahkan):** `BIZ-03` (paket/varian), `BIZ-09` (kas keluar supplier dari laci), `BIZ-10` (metadata faktur/tempo/konsinyasi), `BIZ-11` (opname per rak & *freeze*), `BIZ-12..16` (kredit member, limit, alokasi bulanan terpisah mutlak dari piutang, carry-over/reset, potongan gaji berbasis bukti bukan tanggal kalender), `BIZ-22` (persetujuan jarak jauh — tetap ditahan oleh `CT-04`), `BIZ-25` (EDC/transfer manual & split payment).
- **Mitigasi Wajib Sandbox & Produksi (`GAP-V2-001`):** Promo/poin simulasi UI pada `CashierPage` yang belum didukung backend **wajib dinonaktifkan/disembunyikan** sebelum demo sandbox, dan dibuktikan dengan *regression test* (`UI total == backend quote == commit == receipt`).

## 9. Critical User Flows

Setiap alur kritis di bawah ini mempertahankan ID historis `FLOW-01..14` dari `PRD.md` `v0.4.0` dan menambahkan `FLOW-15..16` untuk menutup kebutuhan pemulihan produksi (§11.5) dan *close guard* (`DR-V2-006`). Seluruh skenario memakai pola **Normal / Alternatif / Failure / Recovery / Acceptance (Given–When–Then)**.

### `FLOW-01` — Login, Sesi & Shift (`FR-031`, `FR-042`, `FR-044`, `BR-13`, `BR-18`, `NFR-03`)
- **Normal:** Kasir login lokal (hash diverifikasi backend); membuka shift eksplisit (`modal awal` sesuai SOP); *owner* shift terikat ke akun login; logout hanya mencabut sesi, bukan menutup shift.
- **Alternatif:** Kasir yang sama login ulang setelah restart/logout dan melanjutkan shift aktif yang sama.
- **Failure & Recovery:** Kredensial salah/akun nonaktif ditolak pesan generik (rate limiter persisten lintas restart pada target V2); kasir kedua ditolak membuka shift baru jika sudah ada shift aktif; jika seluruh admin terkunci, gunakan `FLOW-16`.
- **Acceptance (`POS-01.01–04`, `POS-05.01–02`):** *Given* shift kasir A aktif, *when* aplikasi restart dan A login kembali, *then* ID shift tetap sama; akun B ditolak untuk transaksi/penutupan shift A dan tidak ada shift kedua di DB.

### `FLOW-02` — Katalog, Satuan, Harga & Stok (`FR-001..010`, `FR-025`, `BR-01..05`)
- **Normal:** Scan barcode (`string` teks menjaga *leading zero*) atau cari manual → resolve `(product_id, unit_id)` → backend hitung harga & konversi stok exact ke satuan dasar integer (`PCS`) → simpan `quote snapshot`.
- **Alternatif:** Produk satuan tunggal tetap berjalan tanpa rasio tambahan; perubahan harga jual oleh Admin hanya berlaku pada transaksi berikutnya.
- **Failure & Recovery:** Barcode ambigu/qty invalid/stok tidak cukup (`BR-20`) ditolak tanpa mutasi; jika harga berubah antara keranjang dan commit, backend menolak harga *stale* dan meminta konfirmasi total baru (`POS-03.03`).
- **Acceptance (`AC-B02-03`, `AC-B02-08`):** *Given* quote lama dibuat sebelum Admin mengubah harga, *when* kasir menekan commit, *then* sistem menolak commit harga lama dan tidak menulis penjualan sebelum total baru disetujui.

### `FLOW-03` — Checkout Tunai & Idempotensi (`FR-025`, `FR-033`, `NFR-01`, `NFR-02`)
- **Normal:** Siapkan `checkout_attempt` lokal (`PREPARED`) → validasi shift, keranjang, harga, stok → `BEGIN IMMEDIATE` simpan `sales`, `sale_items` (dengan snapshot harga/biaya), `payments`, `inventory_movements` dalam satu transaksi atomik → cetak struk (`FLOW-06`).
- **Alternatif:** Uang pas, kembalian dihitung backend, atau pembatalan *draft* sebelum commit tanpa mutasi stok/penjualan.
- **Failure & Recovery:** Uang kurang ditolak; jika crash/koneksi loopback putus sebelum respons kembali, frontend tidak membuat `attempt_key` baru melainkan melakukan *lookup* status attempt tersimpan.
- **Acceptance (`POS-03.02–08`, `POS-04.01–02`, `AC-B02-02`):** *Given* total Rp25.000 dan bayar Rp30.000, *when* commit berhasil lalu permintaan identik dikirim ulang setelah restart/shift tutup, *then* hanya ada 1 sale, 1 set mutasi, kembalian Rp5.000, dan retry mengembalikan struk asli.

### `FLOW-04` — Pembayaran Nontunai & Pembayaran Eksternal Ambigu (`FR-026`, `FR-027`, `FR-090`, `BR-11`)
- **Normal:** Simpan `attempt` sebelum pembayaran → kasir verifikasi sukses, nominal, dan nomor referensi pada perangkat/merchant resmi (QRIS manual / EDC / Transfer) → backend mencatat verifikator & waktu verifikasi → commit lokal.
- **Alternatif:** Pelanggan beralih ke tunai sebelum pembayaran eksternal dieksekusi.
- **Failure & Recovery (Ambigu):** Jika pembayaran eksternal diklaim sukses tetapi respons/commit lokal hilang atau status QRIS/EDC belum jelas, sistem **wajib melakukan *lookup* `checkout_attempt` tersimpan lebih dulu** sebelum mengklasifikasikan respons hilang: apabila `sales` dan mutasi stok sudah *commit*, kembalikan hasil tersimpan tersebut; apabila belum *commit*, tahan attempt sebagai **`pending`/`unknown`** sampai bukti merchant/struk EDC diperiksa (dilarang *auto-retry* debit atau *auto-commit* tanpa bukti, `AC-B02-01`).
- **Acceptance (`POS-03.09`, `AC-B02-01`):** *Given* respons checkout QRIS/EDC hilang atau berstatus `pending`/`unknown`, *when* aplikasi restart atau lookup ulang dilakukan, *then* jika sale & mutasi stok sudah *commit* sistem mengembalikan hasil tersimpan, dan jika belum *commit* transaksi tetap belum lunas tanpa pemotongan stok hingga bukti merchant diverifikasi dengan pelaku & waktu tercatat.

### `FLOW-05` — Split Payment vs Split Bill (`FR-028`, `FR-091`, `BR-12`, `DR-V2-005`)
- **Pemisahan Konsep (`C-A02-14`):** **Split Payment** adalah satu transaksi penjualan (`1 sale`) yang dibayar dengan lebih dari satu metode pembayaran (`N payments`, mis. Tunai + QRIS); **Split Bill** adalah pemecahan satu keranjang menjadi beberapa transaksi terpisah (`N sales`, kandidat opsional terpisah).
- **Normal (`Split Payment`):** Backend wajib sudah merefaktor query `LIMIT 1` (`GAP-V2-003`/`DR-V2-005`) menjadi agregasi `1:N`. Siapkan alokasi mis. Tunai Rp10.000 + QRIS Rp15.000 (`sum == total`). Verifikasi porsi nontunai sukses → commit seluruh `payments` dan mutasi dalam 1 transaksi atomik.
- **Failure & Recovery:** Jika QRIS gagal/pending setelah tunai disiapkan, tidak ada commit final; kasir membatalkan/mengubah porsi sebelum commit atau menahan `pending` sesuai `FLOW-04`.
- **Acceptance (`FR-028`, `BR-12`):** *Given* total Rp25.000 dibayar Tunai Rp10.000 + QRIS Rp15.000, *when* commit berhasil, *then* total `payments` pada struk dan laporan shift = Rp25.000 (Rp10.000 tunai, Rp15.000 QRIS) tanpa ada pembayaran yang hilang oleh `LIMIT 1`.

### `FLOW-06` — Struk, Printer Gagal & Cetak Ulang (`FR-029`, `FR-030`, `FR-068`, `POS-04.03`)
- **Normal:** Pencetakan hanya dipicu **setelah** commit SQLite berhasil; isi struk memakai snapshot transaksi dan identitas toko resmi (`FR-067`).
- **Alternatif:** Cetak ulang struk dari riwayat transaksi tersimpan dengan nomor struk yang sama dan penanda salinan (*reprint*).
- **Failure & Recovery:** Jika printer offline/kertas habis setelah commit, transaksi penjualan **tetap sah dan tidak di-rollback**; UI menampilkan status gagal cetak dan tombol cetak ulang (`AC-B02-06`).
- **Acceptance (`POS-04.03`, `AC-B02-06`):** *Given* commit sale `#S-001` berhasil lalu printer terputus, *when* printer disambungkan kembali dan kasir memilih cetak ulang, *then* jumlah sale tetap 1 dengan nomor `#S-001` dan stok tidak berkurang lagi.

### `FLOW-07` — Penerimaan Barang, Faktur & Tempo/Konsinyasi (`FR-013..018`, `FR-084..086`, `BR-08..09`)
- **Normal:** Pilih supplier valid (`supplier_id`), scan/cari item, input qty & harga beli satuan (`unit_cost_rp`), metadata faktur pembelian/pajak terpisah (`FR-017`), simpan dengan `receiptKey` idempoten → commit `goods_receipts`, `receipt_items`, `inventory_movements`, dan pengingat jika harga beli berubah (`FR-009`).
- **Alternatif:** Draft penerimaan tersimpan lokal (`AutoSave`, `FR-087`) dan dapat dibatalkan sebelum commit tanpa mutasi. PO (`FR-084`), pembelian tempo (`V2-WP-055`), dan konsinyasi (`V2-WP-054`) **ditahan** sampai `DR-V2-014` & `BIZ-08..10` disahkan.
- **Failure & Recovery:** Retry dengan `receiptKey` sama mengembalikan receipt asli tanpa mutasi ganda (`POS-07.02`, `AC-B02-07`); pembayaran kas keluar dari laci tidak otomatis dibuat tanpa otorisasi `FLOW-11`.
- **Acceptance (`AC-B02-07`):** *Given* draft penerimaan 10 PCS item X, *when* commit dikirim 2 kali dengan `receiptKey` sama, *then* hanya tercatat 1 receipt dan 1 mutasi `+10`.

### `FLOW-08` — Stock Opname & Koreksi Stok (`FR-019..022`, `FR-053`, `BR-10`, `BR-20`)
- **Normal:** Hitung fisik per rak (`FR-020`) dibanding saldo snapshot → hitung selisih tanpa langsung mengubah saldo → pengajuan & persetujuan Admin berizin (`FR-021`) → recheck versi saldo lalu tulis koreksi *append-only* ke `inventory_movements` dengan `before/after`, alasan, pelaku, dan waktu (`FR-022`).
- **Alternatif:** Selisih `0` menutup sesi opname tanpa mutasi.
- **Failure & Recovery:** Jika ada penjualan/penerimaan saat opname (bila tanpa *freeze*), sistem menandai selisih waktu snapshot dan mewajibkan *rebase*/review sebelum apply; pembatalan tidak mengubah ledger (`AC-B02-10`).
- **Acceptance (`AC-B02-10`):** *Given* saldo sistem 10 dan hasil hitung 8, *when* Admin menyetujui koreksi, *then* ledger mencatat `-2` sekali (saldo 8) dan histori lama tetap utuh.

### `FLOW-09` — Member, Kredit & Alokasi Bulanan (`FR-034..039`, `FR-056..057`, `BR-14..15`)
- **Pemisahan Mutlak (`BIZ-16`, `C-A02-13`):** Ledger **piutang kredit** dan ledger **alokasi belanja bulanan** dipisahkan mutlak.
- **Normal:** Identifikasi member layak (`VAL-02`) → pilih metode disahkan (Kredit atau Alokasi) → validasi limit kredit atau saldo alokasi di dalam transaksi write → commit sale, stok, dan debit ledger yang sesuai.
- **Failure & Recovery:** Limit/saldo tidak cukup ditolak; pergantian bulan tidak melakukan *reset*/*carry-over* otomatis sebelum kebijakan `BIZ-14` disahkan.
- **Acceptance (`FR-035`, `FR-038`):** *Given* member memiliki alokasi Rp100.000 dan kredit Rp50.000, *when* checkout kredit Rp30.000 berhasil, *then* piutang menjadi Rp80.000, saldo alokasi tetap Rp100.000, dan kas fisik shift tidak bertambah.

### `FLOW-10` — Pelunasan Piutang & Potongan Gaji (`FR-036`, `FR-037`, `FR-058`, `FR-065`, `BR-16`)
- **Normal:** Petugas berizin mencatat pelunasan penuh/cicilan berdasarkan **bukti pembayaran sah** (tunai/transfer/daftar potongan gaji terkonfirmasi) → commit idempoten menurunkan piutang dan mencatat kas masuk shift hanya jika diterima tunai di laci.
- **Failure & Recovery:** Tanggal kalender (mis. tanggal 23/25) tidak pernah melunasi piutang otomatis; duplikasi referensi bukti/overpayment ditolak atau masuk review SOP.
- **Acceptance (`FR-036`, `FR-037`):** *Given* piutang Rp100.000 dan bukti cicilan tunai Rp40.000, *when* commit berhasil, *then* sisa piutang Rp60.000, penerimaan tunai shift bertambah Rp40.000, dan pengulangan bukti yang sama ditolak.

### `FLOW-11` — Kas Operasional & Penutupan Shift (`FR-032`, `FR-040..041`, `FR-059..061`, `BR-13`, `BR-17`)
- **Normal:** Kas keluar supplier berreferensi faktur & berizin dicatat di ledger kas operasional (bukan penjualan negatif). Saat tutup shift: serialisasi dengan checkout (`POS-06.02`), hitung expected cash vs actual cash fisik, pisahkan metode nonkas, simpan snapshot penutupan, cetak struk setoran (`FR-041`).
- **Alternatif:** Selisih kas wajar/kurang dicatat beserta alasan dan alur approval (`BIZ-17`).
- **Failure & Recovery:** Gagal simpan penutupan tidak menutup shift (`POS-06.03`); retry penutupan identik mengembalikan hasil penutupan asli; checkout setelah shift ditutup ditolak (`AC-B02-11`).
- **Acceptance (`POS-06.01–03`, `AC-B02-11`):** *Given* shift aktif dengan penjualan tunai, nontunai, dan kas keluar sah, *when* penutupan shift berhasil lalu di-retry, *then* snapshot memisahkan setiap metode dan kas keluar, dan retry mengembalikan 1 hasil penutupan yang sama.

### `FLOW-12` — Backup, Restore & Migrasi Data (`NFR-06`, `DM-01..06`, `FR-107`, `POS-09.01–10.03`)
- **Normal:** Snapshot SQLite konsisten (`VACUUM INTO`) + verifikasi integritas & checksum SHA-256 → uji restore pada salinan terpisah; migrasi RitelTeam melalui pratinjau, *dry-run*, log penolakan per baris, dan rekonsiliasi 100% (`DM-06`).
- **Failure & Recovery:** Backup rusak ditolak (*fail-closed*) dan **tidak pernah menimpa database operasional** (`AC-B02-12`); mismatch migrasi menghentikan cutover.
- **Acceptance (`POS-09.01–02`, `AC-B02-12`, `AC-B02-13`):** *Given* berkas backup korup, *when* restore dijalankan, *then* sistem menolak restore dan database operasional tetap utuh 100%.

### `FLOW-13` — Sinkronisasi Offline-First & Monitoring Online (`FR-047..048`, `FR-066`, `FR-070..072`, `NFR-04`, `CT-04`)
- **Normal:** Transaksi lokal selalu commit terlebih dahulu ke SQLite → antrean asinkron mengirim agregat terizin ke Apps Script/Sheets → *acknowledgement* memperbarui `lastSuccessSyncAt`; Looker Studio membaca sesuai profil read-only Manajer/Owner. Ekspor Excel lokal memakai penulisan atomik aman (`GAP-083`/`DR-V2-007`).
- **Failure & Recovery:** Internet mati/kuota habis/endpoint error tidak menghambat checkout atau tutup shift; error permanen masuk *dead-letter* agar tidak menyumbat antrean (`DR-V2-030`, `AC-B02-14`).
- **Acceptance (`AC-B02-14`):** *Given* jaringan terputus, *when* kasir melakukan checkout dan tutup shift, *then* seluruh transaksi lokal berhasil; saat jaringan pulih, data terkirim sekali tanpa duplikasi.

### `FLOW-14` — Retur Penjualan/Pembelian, Void & Refund (`FR-050`, `FR-092..093`, `BR-19`, `DEC-017`)
- **Status:** `DEFERRED` sampai `VAL-02`, `BR-19`, & `DR-V2-015` disahkan tertulis (evaluasi `V2-WP-050` 26 Desember 2026 selesai tanpa implementasi/aktivasi untuk produk umum).
- **Normal (Desain Target):** Void hanya sebelum commit; retur pasca-commit wajib merujuk nomor struk/faktur asli, memvalidasi batas kuantitas/nilai sisa, memerlukan otorisasi Admin, dan menulis transaksi pembalik + mutasi ledger + penyesuaian kas/piutang/utang tanpa menghapus histori asli (`AC-B02-09`).
- **Failure & Acceptance:** Tanpa SOP disahkan, endpoint retur/refund tetap nonaktif dan ditolak oleh backend; setelah disahkan, retur melebihi qty transaksi asli ditolak.

### `FLOW-15` — Close Guard, Graceful Shutdown & AutoSave (`FR-087`, `FR-109`, `GAP-V2-004`, `DR-V2-006`, `DR-V2-025`)
- **Normal:** Penutupan jendela Electron memeriksa state aktif (`PREPARED` checkout attempt, draft penerimaan/opname aktif, shift terbuka, atau proses sync/backup berjalan) → menampilkan konfirmasi terarah; saat disetujui menutup, `main.cjs` mengirim sinyal *graceful shutdown* ke backend `node:http` agar transaksi/SQLite/outbox selesai bersih sebelum keluar.
- **Failure & Recovery:** Jika aplikasi mati mendadak (listrik padam), `AutoSave` memulihkan draft pra-prepare per user/shift (`FR-087`) dan `checkout_attempt` memulihkan status transaksi (`FLOW-03`) tanpa memicu pembayaran ganda (`AC-B02-15`).
- **Acceptance (`AC-B02-15`):** *Given* attempt `PREPARED` atau shift aktif, *when* pengguna menekan tombol tutup jendela, *then* aplikasi menahan penutupan dengan dialog konfirmasi dan tidak memanggil `backend.kill()` paksa sebelum proses aktif aman.

### `FLOW-16` — Pemulihan Akun Darurat & Restore Operasional (`FR-077`, `FR-107`, `FR-110`, §11.5)
- **Normal:** Bila seluruh akun Admin terkunci, pemulihan akun darurat dijalankan melalui prosedur terotorisasi lokal (token/kode pemulihan sekali pakai atau prosedur teknisi cadangan berizin yang tercatat di `audit_log` — **bukan** backdoor atau password universal). Restore operasional memverifikasi hash & integritas cadangan sebelum mengganti DB dengan backup pengaman otomatis atas DB sebelum ditimpa.
- **Failure & Recovery:** Upaya recovery tanpa otorisasi ditolak dan dicatat; cadangan rusak ditolak (`FLOW-12`).
- **Acceptance (`B-05-AC-05`):** *Given* seluruh akun Admin terkunci pada simulasi terisolasi, *when* prosedur pemulihan darurat dijalankan, *then* akses Admin pulih tanpa password hardcoded/backdoor dan kejadian tercatat di `audit_log`.

## 10. State and Recovery Model

| State / Kejadian | Kondisi Data Lokal | Perilaku Wajib Sistem |
| --- | --- | --- |
| `DRAFT` (keranjang / penerimaan / opname) | Tersimpan per user/shift via `AutoSave` lokal (`FR-087`) | Dipulihkan setelah reload/crash; **tidak** mengurangi stok dan **tidak** memicu pembayaran |
| `PREPARED` (checkout attempt dibuat) | `checkout_attempts` tercatat sebelum bayar | Close guard menahan penutupan (`FLOW-15`); retry identik memakai `attempt_key` sama |
| `PENDING / UNKNOWN` (pembayaran eksternal ambigu) | Bukti eksternal belum pasti | Tahan transaksi; dilarang *auto-retry* debit atau *auto-commit*; wajib cek bukti merchant + status lokal |
| `COMMITTING -> COMMITTED` | `BEGIN IMMEDIATE` atomik selesai di SQLite | Histori immutable; printer gagal tidak rollback; cetak ulang memakai snapshot asli |
| Disk penuh / gagal tulis (`NFR-12`) | Ruang penyimpanan di bawah ambang | Pemantauan ruang disk berkala selama shift; transaksi gagal tulis rollback utuh dengan pesan jelas |

## 11. Financial Examples

> **Peringatan (`REV-A04-05`, `B-05-AC-07`):** Seluruh angka di bawah ini adalah **contoh ilustratif sintetis dari baseline audit**, **bukan** tarif pajak, margin, atau SOP resmi SAM Mart UMRI. Representasi uang internal **fixed-point skala 100** berstatus **`CANDIDATE`** (belum final; harus dievaluasi terhadap presisi harga satuan pecahan, HPP, konversi, pembulatan, dan batas *safe integer* pada `B-06`).

1. **HPP, Markup & Margin (`BIZ-04/05`):** Biaya beli Rp2.905, harga jual Rp3.500 → laba kotor Rp595; **Markup** atas biaya = `595 / 2.905 ≈ 20,48%`; **Margin** atas harga jual = `595 / 3.500 = 17,00%`. Keduanya wajib dipisahkan jelas pada UI dan laporan.
2. **Konversi Kemasan (`BIZ-01`):** Produk A (`1 DUS = 24 PCS`) dan Produk B (`1 DUS = 40 PCS`); penjualan `2 PCS` Produk A mengurangi saldo stok dasar `-2 PCS`, sedangkan penerimaan `1 DUS` Produk B menambah saldo stok dasar `+40 PCS` tanpa pecahan stok mengambang.
3. **Setoran Shift & Pelunasan Piutang (`BIZ-15/17`):** Penjualan tunai Rp822.000 + Card/EDC Rp3.026.200 + Kredit Rp354.500 = **Total Penjualan Rp4.202.700**. Ditambah pelunasan piutang tunai Rp95.000 → **Total Penerimaan Tunai = Rp917.000** (`822.000 + 95.000`), sementara penjualan kredit dan Card tidak dihitung sebagai uang tunai laci.
4. **Split Payment (`FR-028`):** Tagihan Rp25.000 dibayar Tunai Rp10.000 + QRIS Rp15.000 → tercatat sebagai 1 transaksi penjualan Rp25.000 dengan 2 baris `payments` (`10.000` + `15.000`).

## 12. Hardware and UX

- **Scanner Barcode (`FR-023`, `FR-055`, `ADD-002`):** Mendukung input USB HID, penjagaan *leading zero* sebagai teks, penguncian fokus pada kolom scan kasir, fallback pencarian manual, dan pencegahan submit ganda (`NFR-02`). Kompatibilitas perangkat toko tetap `NOT RUN` sampai `VAL-04` / `DM-05` diuji fisik.
- **Printer & Struk (`FR-029`, `FR-030`, `FR-068`, `ADD-013/014`):** Pemilihan printer thermal lokal, ukuran kertas, *test print*, pratinjau, logo & identitas toko terkonfigurasi (`FR-067`), serta pemicu laci kas (*cash drawer*) hanya setelah commit sah.
- **UX, Shortcut & Tema (`FR-106`, `NFR-08`, `NFR-10`, `ADD-011/020`):** Tema hijau-putih enterprise (`#267349` baseline, `Segoe UI` aktual / `Inter` lokal kandidat pascareview), shortcut keyboard bebas tabrakan browser/OS (`U-27`), status *loading/empty/error* jelas, dan indikator progres jujur + tombol batal aman untuk operasi > 2 detik.

## 13. Nonfunctional Requirements

Ringkasan `NFR-01..14` dari [`REQUIREMENTS.md`](REQUIREMENTS.md) §6 (seluruh angka target berstatus **`CANDIDATE`** / **`PENDING`** dan menunggu uji nyata):

| ID | Kebutuhan | Target / Kriteria Ukur (`CANDIDATE` bila belum disahkan) | Status A-03 / Gate |
| --- | --- | --- | --- |
| `NFR-01` | Offline-first | Login, checkout, stok, struk berjalan tanpa internet | `READY` (baseline) |
| `NFR-02` | Atomisitas, idempotensi, integritas DB & cegah double-input | Rollback utuh sebelum commit; retry aman | `READY` (perlu ekstensi) |
| `NFR-03` | Least privilege, audit, rahasia aman, rate limiter persisten | Akses lintas role ditolak backend; limiter bertahan lintas restart | `BLOCKED` (`BIZ-21`) |
| `NFR-04` | Ketahanan sinkronisasi & rekonsiliasi ack | Outage tidak ganggu kasir; `lastSuccessSyncAt` terlihat | `CONDITIONAL` |
| `NFR-05` | Isolasi sandbox & produksi | Identitas, path userData, DB, sync terpisah mutlak | `READY` (`PASS` A-03) |
| `NFR-06` | Backup konsisten & uji restore terisolasi | Cadangan valid pulih; rusak ditolak tanpa timpa DB aktif | `READY` (restore op. belum) |
| `NFR-07` | Installer & update menjaga data pada PC tujuan | Uji instal/update/rollback di Windows target | `BLOCKED` (`VAL-04`) |
| `NFR-08` | Desain hijau-putih existing | Tanpa redesign massal tanpa alasan | `CONDITIONAL` |
| `NFR-09` | Skalabilitas 50.000 SKU (`CANDIDATE`) | Barcode `<100ms`, cari `<300ms`, halaman `<500ms`, Pareto `<3s` (uji 100k SKU / 5M baris: `NOT RUN`) | `CANDIDATE` (`GAP-V2-002`) |
| `NFR-10` | Responsivitas UI proses berat (`CANDIDATE`) | Operasi > 2 detik tampilkan progres & batal aman | `CANDIDATE` |
| `NFR-11` | Ketahanan crash & gangguan daya | Uji putus daya sebelum/sesudah commit & recovery | `CANDIDATE` (`NOT RUN`) |
| `NFR-12` | Penanganan disk penuh & gagal tulis | Pantau disk berkala saat shift; gagal tulis ditolak utuh | `CANDIDATE` |
| `NFR-13` | BCP/DRP, RPO/RTO & teknisi cadangan | Dokumen BCP/DRP, RPO/RTO (`PENDING`), drill restore, teknisi cadangan **wajib sebelum produksi** | `CANDIDATE` (`GAP-V2-012`) |
| `NFR-14` | Verifikasi pra-rilis menyeluruh | Suite otomatis, keamanan, rekonsiliasi, migrasi, UAT, pilot lulus | `CANDIDATE` (`NOT RUN`) |

## 14. Security and Privacy

- **Autentikasi & Sesi (`FR-044`, `NFR-03`):** Login lokal dengan *password hashing*, pesan gagal login generik, pembatasan percobaan login (*rate limiter*) persisten di DB, dan pencabutan sesi saat logout.
- **Otorisasi Backend (`FR-042`, `CF-05`):** Seluruh endpoint memeriksa sesi, role, izin per operasi, dan kepemilikan objek (`shift`, `checkout_attempt`). `SYSTEM_ADMIN` tidak boleh menjadi backdoor atau mengubah uang/stok.
- **Keamanan Electron & Loopback (`DR-V2-002`):** Mempertahankan `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webSecurity: true`, binding `127.0.0.1`, validasi `Origin`, serta memperketat CSP.
- **Privasi & Minimisasi Data (`CT-06`, `DR-V2-022`):** Data member (PI/kredit/gaji) hanya tampil sesuai izin. Telemetri teknis ke DCC (komersial) dibatasi pada `installation_id`, versi, `last_seen`, dan status ringkas; **dilarang** mengirim DB SQLite, password/token, PII member, atau detail transaksi.

## 15. Migration and Cutover

1. **Ekspor & Mapping (`DM-01..03`, `VAL-03`, `BIZ-18`):** Memperoleh sampel ekspor resmi RitelTeam; memetakan master produk, multi-satuan, barcode (`leading zero` sebagai teks), supplier, harga jual, HPP/biaya awal (`unknown` tidak disulap menjadi `0`), stok awal, serta piutang/utang jika masuk scope.
2. **Dry-Run & Rekonsiliasi (`DM-06`, `AC-B02-13`):** Setiap impor wajib memiliki pratinjau, *dry-run*, log penolakan per baris, rekonsiliasi jumlah & nilai 100%, serta mekanisme rollback sebelum penerapan ke DB operasional.
3. **UAT, Pilot & Stop Criteria (`DM-04..05`, `CT-05`, `BIZ-19/23`):** Uji fisik pada perangkat toko (`VAL-04`), pelatihan operator, UAT tertulis pengelola, dan pilot paralel terkontrol. **Fallback jika Januari 2027 belum siap:** tunda *cutover* (`NO-GO`), perpanjang penggunaan sistem lama (`VAL-08`), dan jangan memaksakan rilis dengan defect kritis terbuka.

## 16. Integration and Monitoring

- **Jalur Bisnis (`FR-047..048`, `FR-070..072`):** `SQLite -> outbox asinkron -> Apps Script receiver -> Google Sheets -> Looker Studio` dengan pemisahan sumber data & hak akses Manajer (rincian) dan Owner (agregat) secara *read-only* (`CT-04`). Menangani antrean macet lewat *dead-letter* (`DR-V2-030`) dan menampilkan indikator kesegaran (`lastSuccessSyncAt`).
- **Ekspor Excel Lokal (`FR-066`, `GAP-083`):** Wajib memperbaiki *race condition* TOCTOU (`DR-V2-007`) melalui penulisan atomik aman sebelum diaktifkan pada produksi.
- **Integrasi Opsional & DCC (`FR-073..075`, `ADD-023`):** Telegram Bot, backup terenkripsi Google Drive, dan custom Apps Script dashboard berstatus `DEFERRED` / opsional. Developer Control Center (`DR-V2-022`) berstatus **`COMMERCIAL`**, terpisah total dari jalur transaksi offline kasir, serta wajib verifikasi ToS/kuota Rp0 sebelum aktivasi.

## 17. Support and Continuity

Sesuai keputusan koordinator 2026-12-13 (`PROJECT-CONTEXT.md` §11.5) dan resolusi `REV-A04-03`:
1. **Wajib Siap Sebelum Produksi (`PRODUCTION DAY-ONE REQUIRED`):**
   - Pemulihan akun admin darurat tanpa backdoor (`FR-077` / `INV-DOM01-003` / `ADD-026`).
   - Restore operasional terotorisasi yang menolak cadangan korup (`FR-107` / `INV-DOM16-010`).
   - Prosedur pemeliharaan, serah terima, dan ketersediaan teknisi cadangan (`FR-110` / `INV-DOM20-010` / `ADD-029/030`).
   - Dokumen BCP & DRP teruji beserta drill restore (`NFR-13` / `ADD-024/025` / `GAP-V2-012`), dengan nilai RPO/RTO ditetapkan pengelola (`PENDING`).
2. **Subset Lokal vs Komersial:** Diagnostik kesehatan sistem lokal dasar (`FR-108` / `INV-DOM20-001` / subset `INV-DOM20-003` / `ADD-010/018`) dan update/rollback aman (`DR-V2-023`) menjadi kandidat kesiapan produksi, sedangkan *Support Bundle* komprehensif teredaksi (`INV-DOM20-003` penuh) dan DCC (`ADD-023`) tetap berstatus **`COMMERCIAL`**.

## 18. Acceptance Criteria

1. **AC Alur Historis (`POS-01.01..POS-10.03`):** Seluruh 35 alur `POS-*` dari `PRD.md` `v0.4.0` §11 dipertahankan sebagai kontrak dasar.
2. **AC Kandidat V2 (`AC-B02-01..15`):** Seluruh 15 skenario terukur dari [`REQUIREMENTS.md`](REQUIREMENTS.md) §10.2 (pembayaran ambigu, retry lintas restart, perubahan harga, regresi `GAP-V2-001`, crash/power-off, reprint, receiving, konversi satuan, retur, integritas ledger, settlement shift, backup/restore, migrasi dry-run, sinkronisasi tahan gangguan, dan *close guard*) diadopsi ke dalam `FLOW-01..16` dan berstatus `NOT RUN` pada paket ini.
3. **AC Paket B-05:** Lihat `B-05-AC-01..08` pada §23.1.

## 19. Requirements Traceability

### 19.1 Ringkasan Matriks Requirement (157 Requirement dari B-02)

| Kelompok Requirement | Jumlah | Sumber / `INV` Terwakili | Alur PRD (`FLOW`) & `POS` | Pemilik Utama |
| --- | --- | --- | --- | --- |
| `FR-001..075` (Legacy PRD `v0.4.0`) | 75 | `DOM-01..20`, `DEMO-01..24`, `BIZ-01..25` | `FLOW-01..14`, `POS-01.01..10.03` | David, Syafroni, Rahmat, Naazmi |
| `FR-076..110` (Tambahan B-02) | 35 | `INV` & `ADD-001..030` belum terwakili | `FLOW-01..16` (termasuk `FLOW-15/16`) | David, Syafroni, Rahmat, Naazmi |
| `NFR-01..14` (8 lama + 6 baru) | 14 | `DEC-003..014`, `ADD-006/015/024/025` | Lintas seluruh `FLOW-01..16` | Rahmat, Naazmi, Syafroni |
| `CT-01..06` (5 lama + 1 baru) | 6 | `DEC-002..008`, `BIZ-21..24`, `DR-V2-022` | Arsitektur, isolasi online & privasi | David, Pengelola |
| `BR-01..21` (19 lama + 2 baru) | 21 | `BIZ-01..25`, `DEC-006/012/016/017/018` | `FLOW-01..14` (seluruhnya `PENDING`) | Pengelola SAM Mart UMRI |
| `DM-01..06` (5 lama + 1 baru) | 6 | `BIZ-18..20`, `VAL-03/04`, `ADD-007/027` | `FLOW-12`, §15 Migrasi & Cutover | David, Rahmat, Naazmi |
| **Total Requirement** | **157** | **201 `INV` + 30 `ADD` terwakili** | **16 `FLOW` + 35 `POS` + 15 `AC-B02`** | **Semua domain tercakup** |

## 20. Release Readiness

Penilaian tiga gerbang rilis berdasarkan audit A-03 (`09d990f`) dan konsolidasi A-04 (`v0.1.1`) — **dokumen PRD ini tidak mengubah status gerbang atau memberi persetujuan go-live**:

| Gerbang Rilis | Status Saat Ini | Syarat Penutupan (`GO`) | Pemilik Keputusan |
| --- | --- | --- | --- |
| **Demo Ready** (target historis 14 Des 2026) | **`CONDITIONAL`** | Isolasi sandbox `PASS`, 509 tes terisolasi historis, mitigasi UI `GAP-V2-001` + *regression test*, smoke test installer sandbox (`task-033` `NOT RUN`) | Koordinator (David), Syafroni, Naazmi |
| **Production Ready** (target bersyarat Jan 2027) | **`FAIL`** | `GAP-V2-001/004/012` & `GAP-083` tertutup; `BIZ-01..25` & `VAL-01..08` sah; migrasi RitelTeam 100% cocok; uji hardware fisik, power-off, benchmark 50k SKU, pemulihan akun & restore drill, UAT, pilot `PASS`; tanda tangan tertulis Pengelola | Pengelola SAM Mart UMRI + Tim |
| **Commercial Ready** | **`FAIL`** | `SYSTEM_ADMIN` + Control Center + Support Bundle komprehensif; DCC Rp0 terisolasi; code signing + auto-updater + rollback teruji; verifikasi ToS/kuota Rp0; teknisi cadangan | Koordinator & Tim Pengembang |

## 21. Open Questions

Seluruh pertanyaan terbuka berikut berstatus **`PENDING`** dan tidak dijawab secara sepihak dalam PRD ini:
- **Validasi Lapangan (`VAL-01..09`):** Bukti merchant QRIS (`VAL-01`), kewajiban retur/kredit hari-1 (`VAL-02`), sampel ekspor RitelTeam (`VAL-03`), inventaris & uji PC/scanner/printer/drawer (`VAL-04`), SOP shift/setoran (`VAL-05`), metode backup/restore eksternal (`VAL-06`), kebutuhan laporan supplier/departemen (`VAL-07`), tanggal habis langganan sistem lama (`VAL-08`), serta fitur fase lanjut (`VAL-09`).
- **Aturan Bisnis (`BIZ-01..25`) & Ketidakpastian (`U-01..27`):** Seluruh daftar pertanyaan `A-B04-01..43` pada [`DECISIONS.md`](DECISIONS.md) §12, termasuk RPO/RTO (`A-B04-39`), topologi PC Admin/Kru Stok (`A-B04-40`), evaluasi presisi *fixed-point* skala 100 (`A-B04-41`), dan minimum salinan backup eksternal produksi (`A-B04-42`).

## 22. Change Register

| Perubahan dari `PRD.md` `v0.4.0` | Alasan & Sumber | Dampak Dokumen Terkait |
| --- | --- | --- |
| Resolusi konflik versi PRD (`CF-B04-01` / `REV-A04-01`) | `DECISIONS.md` `v0.2.3` merujuk `v0.3.1`, sedangkan checkout aktual adalah `v0.4.0` | `DECISIONS.md` (`B-04`), `PRD.md` (`0.5.0-DRAFT`) |
| Penambahan `FR-076..110`, `NFR-09..14`, `BR-20..21`, `CT-06`, `DM-06` | Sinkronisasi dengan `B-02` (`REQUIREMENTS.md`) mencakup 201 `INV` & 30 `ADD` | `REQUIREMENTS.md`, `TASKS.md` (`B-10`) |
| Penambahan `FLOW-15` (Close Guard/AutoSave) & `FLOW-16` (Emergency Recovery/Restore) | `GAP-V2-004`, `DR-V2-006/025`, dan keputusan koordinator §11.5 | `ARCHITECTURE.md`, `AUTHORIZATION.md`, `BACKUP_RECOVERY.md` |
| Klarifikasi stack aktual `node:http` & status `3` gap kritis + `GAP-083` | `REV-A03-07`, `A-03` (`09d990f`), `A-04` (`v0.1.1`) | `ARCHITECTURE.md` (`B-07`), `TEST_PLAN.md` |
| Pemisahan 3 gerbang rilis (Demo/Production/Commercial) & pelabelan `CANDIDATE` | `REV-A04-05/06/08`, `A-04` §23 | `ROADMAP.md` (`B-09`), `HANDOVER.md` (`B-13`) |

### 22.1 Disposisi Isi PRD Aktif `v0.4.0` (§1–§15)

Tabel berikut memastikan integrasi ke `docs/product/PRD.md` tidak menghilangkan detail `v0.4.0` secara diam-diam. Setiap bagian `v0.4.0` diberi status **Dipertahankan** (dirujuk/dipertahankan pada dokumen terkait atau tetap disalin utuh saat integrasi), **Diganti draf ini** (diperluas dan digantikan oleh bagian padanan pada `0.5.0-DRAFT`), atau **Dibuang** (tidak ada bagian yang dibuang diam-diam; hanya klaim historis usang `507/507` dan tanggal lampau yang ditandai historis).

| Bagian `PRD.md` `v0.4.0` | Isi Utama `v0.4.0` | Disposisi | Lokasi Padanan / Sumber | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.4.0`, baseline `a30b184`, pemisahan dimensi | **Diganti draf ini** | Draf ini §1 | Versi diperbarui ke `0.5.0-DRAFT`, baseline `01b3e0a`/`09d990f`, resolusi `CF-B04-01`. |
| §2 Product overview and objectives | Konteks UMRI, tujuan bisnis/pengguna, indikator sukses | **Diganti draf ini** | Draf ini §2–§3 | Diperbarui dengan temuan A-01–A-04, `node:http`, dan indikator `CANDIDATE`/`PENDING`. |
| §3 Stakeholders and roles | 7 aktor (`Pengelola`, `ADMIN`, `CASHIER`, `STOCK_CREW`, `Manajer`, `Owner`, Tim) | **Diganti draf ini** | Draf ini §3 & §6 | Diperluas dengan `SYSTEM_ADMIN`, `Developer Portal`, dan batas non-superuser. |
| §4 Scope and release scope | Baseline wajib, batasan 1 PC/no-LAN, gate `PH-00..10` | **Diganti draf ini** | Draf ini §5 & §20 | Diselaraskan dengan disposisi 201 `INV` A-04 dan pemisahan 3 gerbang rilis. |
| §5 Functional requirements register | 75 baris `FR-001..075` | **Dipertahankan** (dirujuk & diperluas) | Draf ini §7, §19; [`REQUIREMENTS.md`](REQUIREMENTS.md) §4–§5 | `FR-001..075` dipertahankan kanonis dan diperluas dengan `FR-076..110` di B-02; saat integrasi rujuk silang ke `REQUIREMENTS.md` agar tidak duplikat/hilang. |
| §6 Spesifikasi fungsi per fitur | 103 kartu fitur `FEAT-*` (trigger, input, `AC-FEAT-*`) | **Dipertahankan** (dialihkan ke katalog fitur) | [`FEATURES.md`](FEATURES.md) §3–§4 & §12 | Detail 103 kartu `FEAT-*` dikelola terpusat di B-03 `FEATURES.md` agar tidak terjadi dua sumber kebenaran; tidak dibuang saat integrasi. |
| §7 Critical user flows and acceptance criteria | `FLOW-01..14` (Given–When–Then) | **Diganti draf ini** | Draf ini §9 (`FLOW-01..16`) | Seluruh `FLOW-01..14` diperbarui (split payment vs split bill, pembayaran ambigu, `GAP-V2-001`) + ditambah `FLOW-15/16`. |
| §8 Business rules and constraints | `CT-01..05` dan `BR-01..19` | **Diganti draf ini** | Draf ini §8; [`REQUIREMENTS.md`](REQUIREMENTS.md) §7 & §9 | Seluruh `CT-01..05` & `BR-01..19` dipertahankan + ditambah `CT-06` dan `BR-20..21`, tetap `PENDING VALIDATION`. |
| §9 Non-functional, security and data migration requirements | `NFR-01..08`, `DM-01..05` | **Diganti draf ini** | Draf ini §13–§15 | Dipertahankan + diperluas menjadi `NFR-01..14` dan `DM-01..06`. |
| §10 Online integration | Pipeline SQLite→Sheets→Looker, profil Manajer/Owner | **Diganti draf ini** | Draf ini §16 | Diperluas dengan dead-letter `DR-V2-030`, `GAP-083` Excel race, dan isolasi DCC `COMMERCIAL`. |
| §11 Legacy POS crosswalk and change register | 35 `POS-01.01..10.03` + 7 `POS-PND-01..07` | **Dipertahankan** | Draf ini §18 & [`REQUIREMENTS.md`](REQUIREMENTS.md) §10.1 | Seluruh 35 ID `POS-*` & 7 `POS-PND-*` dipertahankan; saat integrasi ke `docs/product/PRD.md`, tabel rinci 42 baris ini wajib tetap disertakan sebagai lampiran/subbagian §18. |
| §12 Requirements Traceability Matrix | RTM 112 requirement + tabel `DEMO-01..24` + `BIZ-01..25` | **Dipertahankan** (dirujuk & diperluas) | Draf ini §19; [`REQUIREMENTS.md`](REQUIREMENTS.md) §11–§12 | Rincian per-ID (157 req + `DEMO-01..24` + `BIZ-01..25`) dipertahankan pada B-02 `REQUIREMENTS.md` dan dirangkum pada draf ini §19 tanpa menghapus ID lama. |
| §13 Release readiness and open questions | Readiness + konflik `CF-01..14` | **Diganti draf ini** | Draf ini §20–§21; [`DECISIONS.md`](DECISIONS.md) §13 | Angka historis `507/507` (PR #59) diganti catatan historis `509/509` (A-03); `CF-01..14` direkonsiliasi ke `CF-B04-01..10` & `DR-V2-001..030`. |
| §14 References | SHA-256 baseline `v0.1.1` & permalink commit `a30b184` | **Dipertahankan** | Draf ini §1 & §4 | Permalink commit `a30b184` tetap dipertahankan dalam jejak histori dokumen aktif saat integrasi. |
| §15 Revision History | Riwayat `0.2.0`, `0.3.1`, `0.4.0` | **Dipertahankan** (ditambah `0.5.0-DRAFT`) | Draf ini §24 | Seluruh baris riwayat lama dipertahankan utuh di §24. |

*(Ringkasan disposisi: 6 bagian **Dipertahankan** [termasuk rujukan silang ke `REQUIREMENTS.md`/`FEATURES.md` & lampiran wajib saat integrasi], 9 bagian **Diganti draf ini** dengan perluasan V2, dan **0 bagian Dibuang**.)*

## 23. Quality Gate

### 23.1 Acceptance Criteria Paket `B-05`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-05-AC-01` | Setiap modul dan 30 `ADD` memiliki disposisi dan hubungan requirement/`INV`. | §7 memetakan seluruh 20 domain & 30 `ADD`; §19 memetakan 157 requirement. | §7 memetakan 20 domain (`DOM-01..20`) + `ADD-001..030`; §19 merangkum 157 requirement (`FR-001..110`, `NFR-01..14`, `CT-01..06`, `BR-01..21`, `DM-01..06`). | PASS |
| `B-05-AC-02` | Setiap alur uang/stok kritis memiliki normal/alternatif/gagal/recovery dan AC terukur. | `FLOW-01..16` lengkap dengan GWT. | §9 memuat `FLOW-01..16`, masing-masing dengan alur normal, alternatif, failure, recovery, dan skenario Given–When–Then. | PASS |
| `B-05-AC-03` | Pembayaran eksternal ambigu tidak menyebabkan pembayaran ganda atau auto commit. | `FLOW-04` menahan status `pending`/`unknown`. | `FLOW-04` & §10 melarang *auto-retry* debit dan *auto-commit*, mewajibkan pemeriksaan bukti merchant & `AC-B02-01`. | PASS |
| `B-05-AC-04` | Retur/refund mempertahankan histori dan ledger; split bill berbeda dari split payment. | `FLOW-05` & `FLOW-14` terpisah. | `FLOW-05` memisahkan *split payment* (`1 sale : N payments`) dari *split bill*; `FLOW-14` melarang penghapusan histori asli. | PASS |
| `B-05-AC-05` | Minimum emergency recovery/BCP/DRP dipertahankan; DCC bukan dependensi transaksi. | §16, §17, `FLOW-16` sesuai §11.5. | §17 & `FLOW-16` mewajibkan `FR-077`, `FR-107`, `FR-110`, `NFR-13` sebelum produksi; §16 mengisolasi DCC (`COMMERCIAL`) dari kasir offline. | PASS |
| `B-05-AC-06` | PRD membedakan existing, planned, conditional, future dan approval pending. | §4, §5, §7, §8 memisahkan kelima dimensi. | §5 memisahkan 201 `INV` ke 8 disposisi rilis; §7 memisahkan status A-03 vs target; §8 menjaga `BIZ`/`BR` tetap `PENDING`. | PASS |
| `B-05-AC-07` | Tidak ada tarif pajak, limit kredit, formula HPP atau SOP yang dikarang. | §8 & §11 melabeli contoh sebagai ilustratif/`CANDIDATE`. | §8 menahan seluruh kebijakan `PENDING`; §11 melabeli seluruh angka sebagai contoh sintetis & skala 100 sebagai `CANDIDATE`. | PASS |
| `B-05-AC-08` | Tiga release gate dengan bukti nyata atau `NOT RUN`; tidak mengesahkan go-live. | §20 memuat Demo/Production/Commercial + catatan `NOT RUN`. | §20 mencatat Demo `CONDITIONAL`, Production `FAIL`, Commercial `FAIL`, dan tidak mengesahkan go-live. | PASS |

### 23.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 24 bagian berurutan | Pemeriksaan heading `##` | 24 heading `##` berurutan sesuai struktur wajib B-05 | PASS |
| `QG-02` | Tabel Markdown valid | Pemeriksaan jumlah kolom per baris | Seluruh tabel memiliki jumlah kolom konsisten; tanpa pipe tak ter-escape | PASS |
| `QG-03` | Tautan relatif valid | Pemeriksaan keberadaan berkas target | Tautan ke `PROJECT-CONTEXT.md`, `REQUIREMENTS.md`, `FEATURES.md`, `DECISIONS.md`, dan `../../../product/PRD.md` valid | PASS |
| `QG-04` | Tidak menimpa `docs/product/PRD.md` | `git status --short` & `git diff` | `docs/product/PRD.md` `v0.4.0` utuh 0 perubahan | PASS |
| `QG-05` | Data sensitif & uji aplikasi | Inspeksi teks & scope | 0 secret/PII; uji runtime/perangkat tetap `NOT RUN` (bukti 509/509 dilabeli historis `09d990f`) | PASS |

## 24. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.2.0` | Historis | Draf awal yang dirujuk `PRD` `v0.3.1` & `DECISIONS` `v0.2.3`. | `HISTORICAL` |
| `0.3.1` | 2026-11-11 | Baseline 14 hari/25 November bersyarat; tunai & QRIS manual; member/retur/cloud ditunda. | `HISTORICAL` |
| `0.4.0` | 2026-12-03 | Perluasan pascademo (112 requirement, 103 fitur, `FLOW-01..14`); dokumen aktif saat ini di `docs/product/PRD.md`. | `DRAFT` (dokumen aktif) |
| `0.5.0-DRAFT` | 2026-12-14 | Draf paket `B-05`: resolusi konflik versi `CF-B04-01`, rekonsiliasi 157 requirement/`201 INV`/`30 ADD`, penambahan `FLOW-15/16`, pemisahan 3 gerbang rilis, dan penetapan pemulihan produksi wajib (§11.5). | `DRAFT` — menunggu review koordinator |
| `0.5.1-DRAFT` | 2026-12-14 | Penambahan subbagian §22.1 tabel disposisi 15 bagian `PRD.md` aktif `v0.4.0` (`Dipertahankan` / `Diganti draf ini` / `Dibuang` beserta alasan) agar integrasi tidak menghilangkan detail diam-diam. | `DRAFT` — menunggu review koordinator |
| `0.5.1-DRAFT+WP050` | 2026-12-26 | Catatan evaluasi `V2-WP-050` untuk produk umum (`FLOW-14` retur/void/refund & `FR-075` custom dashboard Apps Script): studi selesai tanpa kode/aktivasi; `VAL-02`, `BR-19`, `BIZ-21`, `BIZ-22` tetap `PENDING`. | `SEBAGIAN` — fitur tetap nonaktif |
| `0.5.1-DRAFT+WP054` | 2026-12-26 | Catatan evaluasi `V2-WP-054` untuk produk umum (konsinyasi `FLOW-07`, `DR-V2-014`, `BIZ-10`, `U-09`, dampak HPP/stok): studi selesai tanpa kode/migrasi; kebijakan konsinyasi tetap `PENDING`. | `SEBAGIAN` — fitur tetap nonaktif |
| `0.5.1-DRAFT+WP055` | 2026-12-26 | Catatan evaluasi `V2-WP-055` untuk produk umum (pembelian tempo & utang supplier `FLOW-07`, `U-09`, `BIZ-09`, `GAP-V2-009`): studi selesai tanpa kode/migrasi; aturan tempo & pelunasan tetap `PENDING`. | `SEBAGIAN` — fitur tetap nonaktif |
