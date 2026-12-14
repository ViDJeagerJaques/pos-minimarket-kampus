# FEATURES — SAM Mart POS V2

> **Draf paket `B-03` — bukan dokumen aktif.** Berkas ini disusun dari sumber aktual pada `master` `01b3e0a` dan belum direview. Dokumen aktif tetap [`FEATURES.md`](../../../product/FEATURES.md) v0.1.1 sampai koordinator menyetujui integrasi. Draf ini bukan bukti implementasi, bukan hasil pengujian, bukan matriks izin, dan bukan persetujuan aturan bisnis.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Features — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.0-DRAFT` — kandidat pengganti `FEATURES.md` v0.1.1 |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi produksi |
| Last Updated | 2026-12-14 |
| Document Owner | Project Coordinator (David) |
| Paket | `B-03` — Master Prompt Library v2.0; prasyarat `B-02` |
| Disusun oleh | AI agent (sesi Opencode) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/FEATURES.md` |
| Lokasi target | `docs/product/FEATURES.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-03-features`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | Draf B-01 [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) `0.2.0-DRAFT` dan draf B-02 [`REQUIREMENTS.md`](REQUIREMENTS.md) `0.2.0-DRAFT`, keduanya sudah direview koordinator |
| Crosswalk `FEAT-*` | Placeholder B-02 kini diisi pada §12; tidak ada ID `FEAT` yang diganti atau didaur ulang |
| Status pengerjaan paket | Lihat [Quality Gate](#16-quality-gate) dan laporan [`B-03.md`](../../../laporan/B-03.md) |

Tautan pada draf ini relatif terhadap lokasi draf. Saat integrasi ke `docs/product/`, seluruh tautan wajib di-dasar ulang oleh koordinator. Label `HISTORICAL`, `VERIFIED-B03`, `CANDIDATE`, `PENDING`, dan `NOT RUN` serta lima dimensi status mengikuti [draf B-01 §1.1–1.2](PROJECT-CONTEXT.md#12-lima-dimensi-status-yang-tidak-boleh-dicampur) dan [draf B-02 §3](REQUIREMENTS.md#3-requirement-status-model).

## 2. Feature Model and Status

### 2.1 Model konsep

Draf ini membedakan lima hal yang sering tercampur pada dokumentasi lama:

| Konsep | Definisi | Contoh | Bukan |
| --- | --- | --- | --- |
| Kebutuhan (`FR`/`NFR`/`BR`/`DM`/`CT`) | Pernyataan apa yang harus dipenuhi, dari B-02. | `FR-025` checkout tunai valid. | Tidak sama dengan satu layar atau satu tombol. |
| Capability | Kemampuan pengguna yang stabil, diwakili ID `FEAT-*`. | `FEAT-CS-01` checkout melalui barcode. | Bukan bukti kode atau izin. |
| Screen / menu | Tempat capability diakses; target navigasi, bukan bukti RBAC. | Kasir — Keranjang. | Bukan matriks permission. |
| SOP / aturan bisnis | Aturan pengelola yang masih `PENDING` (`BIZ-*`, `VAL-*`, `U-*`). | Limit kredit, setoran, retur. | Bukan fitur yang boleh diaktifkan tanpa keputusan. |
| Test case | Bukti verifikasi, bukan fitur. | `AC-B02-01..15`, alur `POS-*` PRD. | Bukan alasan gap ditutup. |

### 2.2 Dimensi status yang tidak dicampur

| Dimensi | Sumber | Nilai | Catatan |
| --- | --- | --- | --- |
| Status implementasi A-03 | Audit per `INV` pada `GAP-ANALYSIS.md` §11 dan `DECISION-REGISTER.md` §20 | `IMPLEMENTED VERIFIED`, `PARTIAL`, `NOT IMPLEMENTED CONFIRMED`, `CONFLICT`, `PLANNED`, `UNKNOWN`, `NOT APPLICABLE` | Snapshot historis pada SHA `09d990f`; bukan hasil B-03. |
| Tingkat verifikasi | Kolom `Verification` A-03 §11 | `RUNTIME VERIFIED`, `STATIC VERIFIED`, `not run`, `blocked`, `N/A` | Berbeda dari status implementasi. |
| Status teknis kartu v0.1.1 | `FEATURES.md` v0.1.1 §5 | `CODE-UI`, `PARTIAL-EVIDENCE`, `UNVERIFIED` | Bukti pada snapshot `a30b184f`; 16/3/84 dari 103 kartu. Tidak menggantikan A-03. |
| Arah fitur | `FEATURES.md` v0.1.1 §3–§4 | `Existing` 18, `Enhancement` 28, `New feature` 53, `Deferred` 4 | Dipertahankan; tidak mengubah prioritas sumber. |
| Persetujuan / kesiapan | `FEATURES.md` v0.1.1 kartu; B-02 §3 | `B`/`K`/`P`/`U`; `READY`/`CONDITIONAL`/`BLOCKED`/`DEFERRED` | B/K bukan persetujuan SOP pengelola. |
| Prioritas dan target rilis | `DECISION-REGISTER.md` §20–§21 | `P0` 118, `P1` 65, `P2` 16, `P3` 2; delapan disposisi rilis | Kandidat A-04, bukan 118 task baru. |
| Readiness dan status pengerjaan | B-01 §1.2 | `READY`/`CONDITIONAL`/`BLOCKED`/`DEFERRED` vs `NOT STARTED`..`DONE` | Dimensi terpisah; agent hanya mengajukan `REVIEW`. |

Kata "aktual" pada draf ini selalu berarti snapshot A-03/A-04 pada SHA historis. Kata "kandidat" berarti usulan perencanaan yang belum disetujui pengelola. Tidak ada klaim bebas bug: 509/509 tes dan typecheck lulus adalah bukti historis A-03 pada `09d990f`, bukan hasil paket ini.

### 2.3 Disposisi B-03 atas 103 ID lama

| Disposisi | Makna | Dasar |
| --- | --- | --- |
| `PRESERVE` | ID dan makna dipertahankan; kartu lama tetap berlaku. | Arah `Existing` pada kartu v0.1.1. |
| `CLARIFY` | ID dipertahankan; cakupan/aktor/AC perlu dipertajam. | Arah `Enhancement` atau status A-03 `PARTIAL`/`CONFLICT`. |
| `EXTEND` | Kemampuan baru yang dibangun di atas fondasi lama. | Arah `New feature` dengan `INV` yang sudah terpetakan ke requirement lama B-02. |
| `BARU-KANDIDAT` | ID baru tetap `FEAT-*` lama bila sudah ada; tidak menomori ulang. | Arah `New feature` untuk `INV` yang dipetakan ke requirement baru B-02. |
| `DEFER` | Ditunda; histori dipertahankan dan tidak dihapus. | Arah `Deferred` atau disposisi rilis `FUTURE`/`COMMERCIAL`/`PENDING DECISION`. |

Tidak ada ID `FEAT` yang diganti, digabung, atau dihapus karena perubahan nama menu. `INV-DOM20-003` komprehensif tetap `COMMERCIAL`; diagnostik dasar adalah subset kandidat produksi dan tidak diberi ID `INV` baru tanpa keputusan (B-01 temuan 3, B-02 §15.1).

## 3. Legacy Feature Register

Seluruh 103 `FEAT` dari `FEATURES.md` v0.1.1 §5 dan A-02 §20 dipertahankan. Kolom `INV` berasal dari A-02 §20. Kolom status aktual dan verifikasi berasal dari audit A-03 per `INV` utama. Kolom arah/prioritas berasal dari kartu v0.1.1 (historis), bukan penilaian baru.

| FEAT | Nama sumber | INV (A-02 §20) | Domain | Arah (v0.1.1) | Status A-03 | Verifikasi | Disposisi B-03 | Catatan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FEAT-DB-01 | Ringkasan penjualan per periode | INV-DOM13-001, INV-DOM13-002 | Laporan | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE | multi-INV |
| FEAT-DB-02 | Jumlah dan rata-rata transaksi | INV-DOM13-001 | Laporan | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-DB-03 | Laba kotor dan margin | INV-DOM13-001, INV-DOM13-015 | Laporan | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND | multi-INV |
| FEAT-DB-04 | Notifikasi perubahan harga beli | INV-DOM03-012 | Harga, diskon & pajak | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND |  |
| FEAT-DB-05 | Peringatan stok minimum | INV-DOM06-004 | Inventaris | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-DB-06 | Peringatan kedaluwarsa | INV-DOM06-006 | Inventaris | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-DB-07 | Rincian dari kartu | INV-DOM13-012 | Laporan | New feature | PARTIAL | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-01 | Daftar dan detail barang | INV-DOM02-001 | Katalog | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-PD-02 | Pencarian nama dan barcode | INV-DOM02-003, INV-DOM02-010 | Katalog | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE | multi-INV |
| FEAT-PD-03 | Kategori barang | INV-DOM02-002 | Katalog | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-PD-04 | Satuan penjualan custom | INV-DOM02-004 | Katalog | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-05 | Harga per satuan | INV-DOM02-003, INV-DOM03-001 | Katalog | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND | multi-INV |
| FEAT-PD-06 | Produk paket | INV-DOM02-006 | Katalog | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-07 | Varian penjualan | INV-DOM02-005 | Katalog | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-08 | Margin dan markup | INV-DOM03-009 | Harga, diskon & pajak | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-09 | Perlakuan pajak | INV-DOM03-004 | Harga, diskon & pajak | New feature | PARTIAL | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-10 | Rekomendasi harga jual | INV-DOM03-011 | Harga, diskon & pajak | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-PD-11 | Persetujuan perubahan harga | INV-DOM03-012 | Harga, diskon & pajak | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-PD-12 | Diskon nominal dan persentase | INV-DOM03-005 | Harga, diskon & pajak | New feature | CONFLICT | RUNTIME VERIFIED | EXTEND |  |
| FEAT-SP-01 | Master supplier | INV-DOM04-001 | Supplier | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-SP-02 | Multi-supplier produk | INV-DOM04-002 | Supplier | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-SP-03 | Riwayat harga beli | INV-DOM04-003 | Supplier | Enhancement | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | CLARIFY |  |
| FEAT-SP-04 | Perbandingan penawaran supplier | INV-DOM04-003 | Supplier | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-SP-05 | Penerimaan melalui barcode | INV-DOM05-002, INV-DOM15-001 | Pengadaan | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SP-06 | Kuantitas dan harga pembelian | INV-DOM05-002, INV-DOM05-004 | Pengadaan | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SP-07 | Batch dan kedaluwarsa | INV-DOM06-006 | Inventaris | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-SP-08 | Faktur pembelian | INV-DOM05-003 | Pengadaan | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND |  |
| FEAT-SP-09 | Faktur pajak | INV-DOM05-003 | Pengadaan | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND |  |
| FEAT-SP-10 | Lampiran faktur | INV-DOM05-003 | Pengadaan | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND |  |
| FEAT-SP-11 | Riwayat penerimaan | INV-DOM05-009 | Pengadaan | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-SP-12 | Persetujuan penerimaan | INV-DOM01-007, INV-DOM05-002 | Identitas & akses | Enhancement | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | CLARIFY | multi-INV |
| FEAT-IV-01 | Saldo persediaan | INV-DOM06-001 | Inventaris | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-IV-02 | Konversi satuan | INV-DOM02-004 | Katalog | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-IV-03 | Stock opname | INV-DOM06-007, INV-DOM06-009 | Inventaris | Enhancement | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | CLARIFY | multi-INV |
| FEAT-IV-04 | Koreksi stok | INV-DOM06-003 | Inventaris | Enhancement | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-IV-05 | Mutasi masuk dan keluar | INV-DOM06-002 | Inventaris | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-IV-06 | Identitas petugas mutasi | INV-DOM06-002, INV-DOM06-003 | Inventaris | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-IV-07 | Alasan perubahan | INV-DOM06-003 | Inventaris | Enhancement | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-IV-08 | Pemantauan kedaluwarsa | INV-DOM06-006 | Inventaris | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-CS-01 | Checkout melalui barcode | INV-DOM08-002 | Kasir & checkout | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-CS-02 | Pemilihan satuan dan varian | INV-DOM08-003 | Kasir & checkout | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-CS-03 | Diskon per barang | INV-DOM03-005 | Harga, diskon & pajak | Enhancement | CONFLICT | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-CS-04 | Tunai | INV-DOM08-007 | Kasir & checkout | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-CS-05 | QRIS manual | INV-DOM08-008 | Kasir & checkout | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-CS-06 | Pencatatan kartu melalui EDC | INV-DOM08-010 | Kasir & checkout | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-CS-07 | Split payment tunai dan QRIS | INV-DOM08-013 | Kasir & checkout | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-CS-08 | Kredit member | INV-DOM08-011, INV-DOM10-004 | Kasir & checkout | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-CS-09 | Alokasi member | INV-DOM08-011, INV-DOM10-007 | Kasir & checkout | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-CS-10 | Struk identitas SAM Mart | INV-DOM08-018, INV-DOM15-006 | Kasir & checkout | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-CS-11 | Riwayat dan cetak ulang | INV-DOM08-018 | Kasir & checkout | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-CS-12 | Pemulihan checkout | INV-DOM08-016 | Kasir & checkout | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-CS-13 | Retur void refund | INV-DOM09-001, INV-DOM09-002, INV-DOM09 | Retur & koreksi | Deferred | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | DEFER | multi-INV; histori dipertahankan |
| FEAT-MB-01 | Master member | INV-DOM10-001 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-02 | Identifikasi member | INV-DOM10-001 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-03 | Pengelompokan member | INV-DOM10-002 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-04 | Alokasi belanja bulanan | INV-DOM10-007 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-05 | Sisa alokasi | INV-DOM10-007 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-06 | Penambahan alokasi | INV-DOM10-007 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-07 | Piutang kredit | INV-DOM10-004 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-08 | Pelunasan dan cicilan | INV-DOM10-005 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-09 | Riwayat transaksi member | INV-DOM10-006 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-MB-10 | Batas kredit dan jatuh tempo | INV-DOM10-003, INV-DOM11-004 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-MB-11 | Rekap tagihan | INV-DOM10-006, INV-DOM13-007 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-MB-12 | Potongan gaji | INV-DOM10-005 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-FN-01 | Kas masuk dan keluar | INV-DOM11-001 | Keuangan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-FN-02 | Pembayaran supplier dari kas | INV-DOM11-002 | Keuangan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-FN-03 | Persetujuan pengeluaran | INV-DOM01-007, INV-DOM11-001 | Identitas & akses | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-FN-04 | Hubungan pembayaran dan faktur | INV-DOM11-002, INV-DOM11-005 | Keuangan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-FN-05 | Modal awal shift | INV-DOM12-001 | Shift & setoran | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-FN-06 | Rekap metode pembayaran | INV-DOM11-006, INV-DOM12-002 | Keuangan | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-FN-07 | Selisih kas | INV-DOM12-002, INV-DOM12-003 | Shift & setoran | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-FN-08 | Setoran akhir shift | INV-DOM12-002, INV-DOM12-003 | Shift & setoran | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-FN-09 | Struk tutup shift | INV-DOM12-004 | Shift & setoran | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-RP-01 | Laporan penjualan | INV-DOM13-002 | Laporan | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-RP-02 | Keuntungan dan margin | INV-DOM13-015 | Laporan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-RP-03 | Pembelian per supplier | INV-DOM13-004 | Laporan | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-RP-04 | Persediaan dan mutasi | INV-DOM06-002, INV-DOM13-011 | Inventaris | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-RP-05 | Produk terlaris | INV-DOM13-003 | Laporan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-RP-06 | Laporan membership | INV-DOM10-006, INV-DOM13-017 | Membership | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-RP-07 | Piutang dan pelunasan | INV-DOM13-007 | Laporan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-RP-08 | Keuangan operasional | INV-DOM13-016 | Laporan | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | BARU-KANDIDAT |  |
| FEAT-RP-09 | Setoran kasir | INV-DOM13-008 | Laporan | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-RP-10 | Ekspor Excel lokal | INV-DOM17-003 | Monitoring online | Existing | CONFLICT | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-RP-11 | Sinkronisasi Google Sheets | INV-DOM17-001, INV-DOM17-002 | Monitoring online | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SE-01 | Akun dan hak akses | INV-DOM01-004, INV-DOM01-005 | Identitas & akses | Enhancement | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SE-02 | Identitas toko | INV-DOM15-006 | Perangkat & UX | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-SE-03 | Logo dan tagline struk | INV-DOM15-006 | Perangkat & UX | Enhancement | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | CLARIFY |  |
| FEAT-SE-04 | Konfigurasi printer | INV-DOM15-002 | Perangkat & UX | New feature | PARTIAL | RUNTIME VERIFIED | EXTEND |  |
| FEAT-SE-05 | Integrasi online | INV-DOM17-002, INV-DOM17-006 | Monitoring online | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SE-06 | Audit aktivitas | INV-DOM01-008, INV-DOM20-002 | Identitas & akses | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SE-07 | Backup lokal | INV-DOM16-007 | Keandalan | Existing | PARTIAL | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-SE-08 | Restore | INV-DOM16-009, INV-DOM16-010 | Keandalan | Enhancement | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | CLARIFY | multi-INV |
| FEAT-SE-09 | Isolasi sandbox | INV-DOM18-008 | Migrasi | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE |  |
| FEAT-SE-10 | Login dan ganti sandi | INV-DOM01-001, INV-DOM01-002 | Identitas & akses | Existing | IMPLEMENTED VERIFIED | RUNTIME VERIFIED | PRESERVE | multi-INV |
| FEAT-ON-01 | Dashboard Manajer | INV-DOM01-011, INV-DOM17-004 | Identitas & akses | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-ON-02 | Executive dashboard Owner | INV-DOM01-011, INV-DOM17-004 | Identitas & akses | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND | multi-INV |
| FEAT-ON-03 | Grafik dan persentase performa | INV-DOM17-004 | Monitoring online | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-ON-04 | Perbandingan antarperiode | INV-DOM17-004 | Monitoring online | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-ON-05 | Target penjualan | INV-DOM17-004 | Monitoring online | New feature | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | EXTEND |  |
| FEAT-ON-06 | Waktu sinkronisasi terakhir | INV-DOM17-005 | Monitoring online | Enhancement | PARTIAL | RUNTIME VERIFIED | CLARIFY |  |
| FEAT-ON-07 | Telegram Bot | INV-DOM17-008 | Monitoring online | Deferred | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | DEFER | histori dipertahankan |
| FEAT-ON-08 | Backup terenkripsi Google Drive | INV-DOM16-008 | Keandalan | Deferred | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | DEFER | histori dipertahankan |
| FEAT-ON-09 | Custom dashboard Apps Script | INV-DOM17-011 | Monitoring online | Deferred | NOT IMPLEMENTED CONFIRMED | STATIC VERIFIED | DEFER | histori dipertahankan |

Ringkasan: 103 FEAT (Existing 18, Enhancement 28, New feature 53, Deferred 4) dipertahankan tanpa penggantian ID. Status teknis kartu v0.1.1 (CODE-UI 16, PARTIAL-EVIDENCE 3, UNVERIFIED 84) adalah snapshot `a30b184f` dan tidak menggantikan status A-03 pada `09d990f`.

## 4. 20 Domain Feature Catalog

Katalog dikelompokkan menurut 20 domain sumber `INV-DOM01`..`INV-DOM20`, bukan sepuluh modul UI lama. Domain ditentukan dari `INV` pertama pada crosswalk A-02 §20; bila satu `FEAT` memiliki beberapa `INV`, domain lain tercantum pada §12. Setiap baris memuat aktor/UI target, alur gagal kandidat, acceptance criteria awal dari kartu v0.1.1, serta pemisahan status aktual (A-03) dan target (A-04/B-02). Alur gagal berasal dari kolom pertanyaan/aturan pending kartu atau, bila kosong, dari state matrix §6; semuanya berstatus kandidat dan bukan bukti pengujian.

#### DOM-01 — Identitas & akses

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-SP-12 | Konfirmasi UI tidak dianggap persetujuan SOP. | Admin Kru Stok — Penerimaan / Review. | SOP pemeriksaan, selisih dan peran kasir?; Batch, supplier ganda, retur penerimaan?; Matriks hak akses dan kasir membantu penerimaan? | Konfirmasi UI tidak dianggap persetujuan SOP; hanya pihak berizin dapat commit. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-FN-03 | Pengeluaran tanpa izin ditolak. | Admin Kasir — Keuangan / Review. | Otoritas, bukti, pembayaran parsial?; Matriks hak akses dan kasir membantu penerimaan?; Modal, selisih, approval, faktur?; Kasir bantu stok, admin takeover, profil online? | Pengeluaran tanpa izin ditolak; pelaku dan persetujuan dapat ditelusuri. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-SE-01 | Role baru hanya setelah matriks izin disahkan. | Admin Kasir Kru Stok — Pengaturan / Akun. | Matriks hak akses dan kasir membantu penerimaan?; Identifier teknis, perangkat, approval?; SOP reset sandi dan akun awal?; Kasir bantu stok, admin takeover, profil online? | Role baru hanya setelah matriks izin disahkan; backend menolak akses langsung terlarang. | PARTIAL (`INV-DOM01-004` VERIFIED; `INV-DOM01-005` `CONFLICT`) | DEMO REQUIRED / P0 |
| FEAT-SE-06 | Aksi kritis mencatat pelaku dan waktu. | Admin — Pengaturan / Audit. | Retensi, akses laporan, kebijakan akun?; Matriks hak akses dan kasir membantu penerimaan?; Kebijakan stok negatif dan izin Kru Stok?; Apakah perlu approval tambahan? | Aksi kritis mencatat pelaku dan waktu; tampilan audit khusus perlu izin. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SE-10 | Akun aktif dapat login lokal. | Admin Kasir Kru Stok — Profil / Keamanan. | SOP reset sandi dan akun awal?; Retensi, akses laporan, kebijakan akun? | Akun aktif dapat login lokal; ganti sandi milik sendiri dan sesi aman. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |
| FEAT-ON-01 | Profil rinci read-only hanya menampilkan data yang berwenang. | Manajer — Dashboard. | Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya? | Profil rinci read-only hanya menampilkan data yang berwenang. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-ON-02 | Profil ringkas read-only dengan akses terpisah dari Manajer. | Owner — Dashboard. | Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya? | Profil ringkas read-only dengan akses terpisah dari Manajer. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |

#### DOM-02 — Katalog

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-PD-01 | Daftar dan detail konsisten dengan katalog lokal dan status aktif. | Admin Kru Stok — Barang / Daftar. | Definisi departemen dan kategori?; Apakah scan juga digunakan di gudang? | Daftar dan detail konsisten dengan katalog lokal dan status aktif. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |
| FEAT-PD-02 | Barcode termasuk nol awal tetap utuh. | Admin Kru Stok Kasir — Barang / Pencarian. | Apakah scan juga digunakan di gudang?; Kolom informasi apa yang dibutuhkan?; Barcode tiap unit/varian? | Barcode termasuk nol awal tetap utuh; hasil tidak ambigu. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-PD-03 | Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas. | Admin — Barang / Kategori. | Definisi departemen dan kategori? | Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-PD-04 | Produk tanpa satuan tambahan tetap dapat dijual. | Admin — Barang / Satuan. | Satuan yang diperlukan?; Berapa PCS per dus/paket? | Produk tanpa satuan tambahan tetap dapat dijual. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-PD-05 | Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan. | Admin — Barang / Satuan. | Barcode unik atau pilihan manual?; Barcode tiap unit/varian? | Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-PD-06 | Kode paket unik dan komposisi yang disahkan menentukan mutasi stok. | Admin — Barang / Paket. | Paket gabungan atau kemasan?; Komponen atau stok paket mandiri?; Komposisi dan biaya layanan? | Kode paket unik dan komposisi yang disahkan menentukan mutasi stok. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-PD-07 | Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan. | Admin — Barang / Varian. | Dampak bahan/biaya tambahan pada stok?; Komposisi dan biaya layanan? | Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-IV-02 | Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan. | Admin Kru Stok Kasir — Inventaris / Konversi. | Rasio, pecahan dan pembulatan?; Berapa PCS per dus/paket? | Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-03 — Harga, diskon & pajak

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-DB-04 | Harga beli berubah memicu pengingat tanpa mengubah harga jual. | Admin — Dashboard / Perhatian. | Ambang, penerima dan waktu pengingat?; Apakah perlu approval tambahan? | Harga beli berubah memicu pengingat tanpa mengubah harga jual. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-PD-08 | Markup terhadap biaya dibedakan dari margin terhadap harga jual. | Admin — Barang / Harga. | Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan? | Markup terhadap biaya dibedakan dari margin terhadap harga jual. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-PD-09 | Tidak menggunakan tarif ilustratif sebagai default produksi. | Admin — Barang / Harga. | Metode biaya dan pajak?; Status perpajakan dan perlakuan faktur? | Tidak menggunakan tarif ilustratif sebagai default produksi; parameter tervalidasi. | PARTIAL | PRODUCTION CONDITIONAL / P0 |
| FEAT-PD-10 | Simulasi tidak mengubah harga sebelum disetujui. | Admin — Barang / Harga. | Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur? | Simulasi tidak mengubah harga sebelum disetujui. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-PD-11 | Perubahan harga melalui tindakan berizin. | Admin — Barang / Review harga. | Ambang, penerima dan waktu pengingat?; Apakah perlu approval tambahan?; Target persentase, pembulatan? | Perubahan harga melalui tindakan berizin; histori penjualan tidak berubah. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-PD-12 | Jenis dan batas diskon yang sah ditolak bila melampaui izin. | Admin Kasir — Barang / Kebijakan diskon. | Siapa memberi diskon dan batasnya?; Kumulasi diskon dan pembulatan?; Batas nominal/persen, approval? | Jenis dan batas diskon yang sah ditolak bila melampaui izin. | CONFLICT | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-CS-03 | Diskon nominal/persen sesuai izin dan total diverifikasi backend. | Kasir — Transaksi / Keranjang. | Siapa memberi diskon dan batasnya?; Kumulasi diskon dan pembulatan?; Batas nominal/persen, approval? | Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan. | CONFLICT | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-04 — Supplier

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-SP-01 | Supplier dapat dirujuk pada penerimaan dan produk. | Admin — Supplier / Master. | Identitas PT/supplier dan SKU pemasok?; SOP pemeriksaan, selisih dan peran kasir?; Definisi departemen dan kategori? | Supplier dapat dirujuk pada penerimaan dan produk. | PARTIAL | DEMO OPTIONAL / P1 |
| FEAT-SP-02 | Produk identik tidak diduplikasi karena pemasok berbeda. | Admin — Supplier / Relasi barang. | Identitas PT/supplier dan SKU pemasok?; Batch, supplier ganda, retur penerimaan? | Produk identik tidak diduplikasi karena pemasok berbeda; relasi tervalidasi. | PARTIAL | DEMO OPTIONAL / P1 |
| FEAT-SP-03 | Harga beli per item dapat ditelusuri ke pemasok dan waktu. | Admin Kru Stok — Supplier / Riwayat harga. | Harga termasuk pajak/ongkir? | Harga beli per item dapat ditelusuri ke pemasok dan waktu. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-SP-04 | Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan. | Admin — Supplier / Perbandingan. | Harga termasuk pajak/ongkir?; Weighted average atau metode lain? | Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |

#### DOM-05 — Pengadaan

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-SP-05 | Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi. | Admin Kru Stok — Penerimaan / Input. | SOP pemeriksaan, selisih dan peran kasir?; Apakah scan juga digunakan di gudang?; Batch, supplier ganda, retur penerimaan? | Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SP-06 | Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait. | Admin Kru Stok — Penerimaan / Draft. | SOP pemeriksaan, selisih dan peran kasir?; Harga termasuk pajak/ongkir?; Skenario pemulihan tiap metode baru? | Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SP-08 | Metadata faktur pembelian terpisah dari faktur pajak. | Admin Kru Stok — Penerimaan / Faktur. | Format, nomor, akses, retensi?; Siapa input dan lihat? | Metadata faktur pembelian terpisah dari faktur pajak. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SP-09 | Akses sesuai izin penerimaan, bukan menu kasir. | Admin Kru Stok — Penerimaan / Faktur pajak. | Format, nomor, akses, retensi?; Status perpajakan dan perlakuan faktur?; Siapa input dan lihat? | Akses sesuai izin penerimaan, bukan menu kasir; perlakuan pajak tervalidasi. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SP-10 | Foto/PDF valid dapat dibuka oleh pengguna berizin. | Admin Kru Stok — Penerimaan / Lampiran. | Ukuran, penyimpanan, retensi?; Retensi, akses laporan, kebijakan akun? | Foto/PDF valid dapat dibuka oleh pengguna berizin; file invalid ditolak. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SP-11 | Riwayat mereferensikan penerimaan tersimpan dan pelaku. | Admin Kru Stok — Penerimaan / Riwayat. | SOP pemeriksaan, selisih dan peran kasir?; Harga termasuk pajak/ongkir? | Riwayat mereferensikan penerimaan tersimpan dan pelaku. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-06 — Inventaris

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-DB-05 | Status menipis mengikuti ambang yang disahkan. | Admin Kru Stok — Dashboard / Perhatian. | Indikator final dan periode?; Filter dan akses Kru Stok? | Status menipis mengikuti ambang yang disahkan; fixture 5 bukan kebijakan. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-DB-06 | Peringatkan batch yang mendekati kedaluwarsa sesuai ambang sah. | Admin Kru Stok — Dashboard / Perhatian. | Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan? | Batch mendekati tanggal kedaluwarsa muncul menurut ambang tervalidasi. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-SP-07 | Tanggal dan identitas batch tersimpan sesuai SOP. | Admin Kru Stok — Penerimaan / Batch. | Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan? | Tanggal dan identitas batch tersimpan sesuai SOP; barang tanpa batch ditangani sesuai aturan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-IV-01 | Saldo cocok dengan mutasi pada data uji. | Admin Kru Stok — Inventaris / Saldo. | Filter dan akses Kru Stok?; Definisi departemen dan kategori? | Saldo cocok dengan mutasi pada data uji. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |
| FEAT-IV-03 | Sesi hitung dan hasil fisik tersimpan. | Admin Kru Stok — Inventaris / Opname. | Jadwal, pembekuan stok, transaksi berjalan?; Siapa menyetujui dan menangani selisih?; Stok berjalan, stok negatif? | Sesi hitung dan hasil fisik tersimpan; selisih belum mengubah stok sebelum persetujuan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-IV-04 | Sebelum, sesudah, alasan, waktu dan pelaku tercatat. | Admin Kru Stok — Inventaris / Koreksi. | Kebijakan stok negatif dan izin Kru Stok?; Stok berjalan, stok negatif?; Skenario pemulihan tiap metode baru? | Sebelum, sesudah, alasan, waktu dan pelaku tercatat; batal tidak mengubah saldo. | IMPLEMENTED VERIFIED | DEMO OPTIONAL / P0 |
| FEAT-IV-05 | Mutasi dapat ditelusuri menurut sumber dan kuantitas. | Admin Kru Stok — Inventaris / Mutasi. | Filter dan akses Kru Stok?; Skenario pemulihan tiap metode baru? | Mutasi dapat ditelusuri menurut sumber dan kuantitas. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-IV-06 | Identitas berasal dari sesi backend, bukan input bebas. | Admin Kru Stok — Inventaris / Mutasi. | Filter dan akses Kru Stok?; Kebijakan stok negatif dan izin Kru Stok?; Retensi, akses laporan, kebijakan akun? | Identitas berasal dari sesi backend, bukan input bebas. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-IV-07 | Alasan wajib untuk koreksi. | Admin Kru Stok — Inventaris / Koreksi. | Kebijakan stok negatif dan izin Kru Stok?; Stok berjalan, stok negatif? | Alasan wajib untuk koreksi; riwayat tidak hilang. | IMPLEMENTED VERIFIED | DEMO OPTIONAL / P0 |
| FEAT-IV-08 | Daftar batch dapat difilter berdasarkan tanggal yang disahkan. | Admin Kru Stok — Inventaris / Kedaluwarsa. | Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan? | Daftar batch dapat difilter berdasarkan tanggal yang disahkan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-RP-04 | Saldo dan mutasi dapat direkonsiliasi per produk. | Admin — Laporan / Persediaan. | Filter dan akses Kru Stok?; Kebijakan stok negatif dan izin Kru Stok? | Saldo dan mutasi dapat direkonsiliasi per produk. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-07 — Multi-outlet

Tidak ada `FEAT` historis yang menjadikan domain ini sebagai domain utama; cakupan tetap terbaca pada §12, §14, dan disposisi A-04 pada §11.

#### DOM-08 — Kasir & checkout

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-CS-01 | Scan valid menambah barang. | Kasir — Transaksi / Keranjang. | Apakah scan juga digunakan di gudang?; SOP uang kembalian dan stok?; QRIS merchant punya konektivitas terpisah?; Skenario pemulihan tiap metode baru? | Scan valid menambah barang; commit hanya pada shift aktif dan stok valid. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |
| FEAT-CS-02 | Pilihan satuan/varian menghasilkan harga dan stok yang tepat. | Kasir — Transaksi / Keranjang. | Satuan yang diperlukan?; Barcode unik atau pilihan manual?; Dampak bahan/biaya tambahan pada stok?; Komposisi dan biaya layanan? | Pilihan satuan/varian menghasilkan harga dan stok yang tepat. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-CS-04 | Uang kurang ditolak, kembalian benar, commit tidak ganda. | Kasir — Transaksi / Bayar. | SOP uang kembalian dan stok?; Override dan pergantian kasir? | Uang kurang ditolak, kembalian benar, commit tidak ganda. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |
| FEAT-CS-05 | Kasir memeriksa sukses dan nominal merchant. | Kasir — Transaksi / Bayar. | Bukti merchant dan kegagalan jaringan?; Bukti merchant/EDC dan biaya? | Kasir memeriksa sukses dan nominal merchant; tidak ada kembalian QRIS. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |
| FEAT-CS-06 | Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis. | Kasir — Transaksi / Bayar. | Bukti, jenis kartu, biaya dan rekonsiliasi?; Bukti merchant/EDC dan biaya? | Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-CS-07 | Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS. | Kasir — Transaksi / Bayar. | Kembalian, pembatalan sebagian dan pemulihan?; Kembalian dan kegagalan sebagian?; Skenario pemulihan tiap metode baru? | Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS; total tepat dan tidak ganda. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-CS-08 | Penjualan kredit menghasilkan piutang, bukan kas masuk. | Kasir — Transaksi / Bayar. | Jatuh tempo, limit dan otorisasi?; Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian? | Penjualan kredit menghasilkan piutang, bukan kas masuk. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-CS-09 | Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang. | Kasir — Transaksi / Bayar. | Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan? | Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-CS-10 | Logo dan tagline tervalidasi. | Kasir — Transaksi / Struk. | Aset resmi, ukuran dan format?; Izin cetak ulang dan model printer? | Logo dan tagline tervalidasi; struk tetap terbaca pada printer asli. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-CS-11 | Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru. | Kasir — Riwayat / Struk. | Izin cetak ulang dan model printer?; Matriks hak akses dan kasir membantu penerimaan? | Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-CS-12 | Retry identik mengembalikan hasil awal. | Kasir — Transaksi / Status. | Prosedur insiden pembayaran berhasil tetapi commit gagal?; Skenario pemulihan tiap metode baru? | Retry identik mengembalikan hasil awal; status tidak pasti tidak memicu bayar ulang. | IMPLEMENTED VERIFIED | DEMO OPTIONAL / P0 |

#### DOM-09 — Retur & koreksi

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-CS-13 | SOP dan otorisasi disahkan sebelum pengembangan. | Admin Kasir — Belum ditetapkan. | Wajib rilis atau ditunda?; Perlu rilis awal? | SOP dan otorisasi disahkan sebelum pengembangan; histori tidak dihapus. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |

#### DOM-10 — Membership

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-MB-01 | Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. | Admin — Member / Master. | Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian? | Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-MB-02 | Metode identifikasi sah menemukan member tepat tanpa kebocoran data. | Admin Kasir — Member / Cari. | Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian? | Metode identifikasi sah menemukan member tepat tanpa kebocoran data. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-MB-03 | Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. | Admin — Member / Kelompok. | Dosen/karyawan, identifikasi dan limit? | Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-MB-04 | Alokasi periode tercatat terpisah dari piutang. | Admin — Member / Alokasi. | Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan? | Alokasi periode tercatat terpisah dari piutang. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-MB-05 | Sisa alokasi sesuai ledger. | Admin Kasir — Member / Saldo. | Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan? | Sisa alokasi sesuai ledger; reset/carry-over mengikuti kebijakan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-MB-06 | Penambahan berizin tercatat dengan bukti dan periode. | Admin — Member / Alokasi. | Sumber, besaran, waktu dan jenis alokasi?; Alokasi dapat ditambah siapa dan kapan? | Penambahan berizin tercatat dengan bukti dan periode. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-MB-07 | Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi. | Admin — Member / Piutang. | Jatuh tempo, limit dan otorisasi?; Limit, jatuh tempo, pengecualian? | Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-MB-08 | Pembayaran sah mengurangi piutang tepat satu kali. | Admin Kasir — Member / Pelunasan. | Cicilan, kanal, alokasi ke tagihan?; Tanggal 23/25, otoritas dan bukti? | Pembayaran sah mengurangi piutang tepat satu kali; cicilan sesuai SOP. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-MB-09 | Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. | Admin Kasir — Member / Riwayat. | Dosen/karyawan, identifikasi dan limit?; Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Sumber, besaran, waktu dan jenis alokasi? | Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-MB-10 | Transaksi melampaui limit sah ditolak. | Admin — Member / Kebijakan. | Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian? | Transaksi melampaui limit sah ditolak; tanggal tidak dikarang. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-MB-11 | Rekap cocok dengan saldo piutang per member dan periode. | Admin — Member / Tagihan. | Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Limit, jatuh tempo, pengecualian? | Rekap cocok dengan saldo piutang per member dan periode. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-MB-12 | Hanya bukti terkonfirmasi mengurangi piutang. | Admin — Member / Pelunasan. | Penagihan 23/penggajian 25 benar? siapa verifikasi?; Tanggal 23/25, otoritas dan bukti? | Hanya bukti terkonfirmasi mengurangi piutang; tanggal 23/25 bukan trigger. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-RP-06 | Ringkasan alokasi sesuai ledger dan akses. | Admin — Laporan / Member. | Dosen/karyawan, identifikasi dan limit?; Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata? | Ringkasan alokasi sesuai ledger dan akses. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |

#### DOM-11 — Keuangan

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-FN-01 | Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi. | Admin Kasir — Keuangan / Buku kas. | Otoritas, bukti, pembayaran parsial?; Format asli, modal, selisih, metode rilis?; Modal, selisih, approval, faktur? | Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-FN-02 | Pembayaran supplier bukan penjualan negatif. | Admin Kasir — Keuangan / Kas keluar. | Otoritas, bukti, pembayaran parsial?; Modal, selisih, approval, faktur? | Pembayaran supplier bukan penjualan negatif; tercatat sekali. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-FN-04 | Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah. | Admin — Keuangan / Supplier. | Otoritas, bukti, pembayaran parsial?; Format, nomor, akses, retensi?; Siapa input dan lihat? | Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-FN-06 | Tunai, QRIS dan metode tambahan dalam scope tidak tercampur. | Admin Kasir — Shift / Rekap. | Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Modal, selisih, approval, faktur? | Tunai, QRIS dan metode tambahan dalam scope tidak tercampur. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-12 — Shift & setoran

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-FN-05 | Modal awal tersimpan pada shift. | Kasir — Shift / Buka. | Modal awal dan alih shift?; Override dan pergantian kasir? | Modal awal tersimpan pada shift; nilai kosong/nol sesuai SOP. | IMPLEMENTED VERIFIED | PENDING DECISION / P0 |
| FEAT-FN-07 | Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah. | Admin Kasir — Shift / Hitung kas. | Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Modal, selisih, approval, faktur? | Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah. | PARTIAL | PENDING DECISION / P0 |
| FEAT-FN-08 | Tutup eksplisit, ringkasan tersimpan. | Kasir — Shift / Tutup. | Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Override dan pergantian kasir?; Modal, selisih, approval, faktur? | Tutup eksplisit, ringkasan tersimpan; retry tidak menutup dua kali. | PARTIAL | PENDING DECISION / P0 |
| FEAT-FN-09 | Format mengikuti contoh asli dan mereferensikan shift tersimpan. | Kasir — Shift / Cetak setoran. | Rumus setoran dan format fisik?; Format asli, modal, selisih, metode rilis? | Format mengikuti contoh asli dan mereferensikan shift tersimpan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-13 — Laporan

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-DB-01 | Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan. | Admin — Dashboard / Ringkasan. | Indikator final dan periode?; Filter supplier/departemen diperlukan? | Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-DB-02 | Ukur jumlah dan nilai rata-rata transaksi pada periode yang sama. | Admin — Dashboard / Ringkasan. | Indikator final dan periode?; Filter supplier/departemen diperlukan? | Jumlah cocok dengan transaksi; rata-rata memakai denominator yang disahkan, kosong bila nol. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-DB-03 | Tampilkan laba kotor dan margin aktual berdasarkan HPP tervalidasi, bukan simulasi harga. | Admin — Dashboard / Profitabilitas. | Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur? | Nilai hanya tampil setelah HPP dan formula margin disahkan; rekonsiliasi ke laporan. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-DB-07 | Klik kartu membawa filter terkait ke rincian yang diizinkan. | Admin Kru Stok — Dashboard / Kartu. | Kartu dan platform mana?; Matriks hak akses dan kasir membantu penerimaan? | Klik kartu membawa filter terkait ke rincian yang diizinkan. | PARTIAL | PRODUCTION CONDITIONAL / P1 |
| FEAT-RP-01 | Filter tanggal/shift cocok dengan transaksi lokal. | Admin — Laporan / Penjualan. | Filter supplier/departemen diperlukan?; Indikator final dan periode? | Filter tanggal/shift cocok dengan transaksi lokal. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-RP-02 | Sajikan laporan laba kotor dan margin aktual yang dapat direkonsiliasi. | Admin — Laporan / Profitabilitas. | Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur? | Laba kotor menggunakan HPP tervalidasi, bukan harga supplier termurah. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-RP-03 | Agregasi per supplier cocok dengan penerimaan yang disahkan. | Admin — Laporan / Pembelian. | Harga termasuk pajak/ongkir?; SOP pemeriksaan, selisih dan peran kasir? | Agregasi per supplier cocok dengan penerimaan yang disahkan. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-RP-05 | Peringkat berdasarkan metrik dan periode yang disahkan. | Admin — Laporan / Penjualan. | Filter supplier/departemen diperlukan?; Indikator final dan periode? | Peringkat berdasarkan metrik dan periode yang disahkan; jumlah/omzet dibedakan. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-RP-07 | Saldo awal, penambahan dan pelunasan dapat direkonsiliasi. | Admin — Laporan / Piutang. | Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Penagihan 23/penggajian 25 benar? siapa verifikasi? | Saldo awal, penambahan dan pelunasan dapat direkonsiliasi. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P0 |
| FEAT-RP-08 | Kas fisik, nonkas dan pengeluaran disajikan terpisah. | Admin — Laporan / Keuangan. | Otoritas, bukti, pembayaran parsial?; Format asli, modal, selisih, metode rilis?; Modal, selisih, approval, faktur? | Kas fisik, nonkas dan pengeluaran disajikan terpisah. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-RP-09 | Rekap per shift cocok dengan ringkasan tersimpan. | Admin — Laporan / Setoran. | Rumus setoran dan format fisik?; Format asli, modal, selisih, metode rilis? | Rekap per shift cocok dengan ringkasan tersimpan. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-14 — Analitik

Tidak ada `FEAT` historis yang menjadikan domain ini sebagai domain utama; cakupan tetap terbaca pada §12, §14, dan disposisi A-04 pada §11.

#### DOM-15 — Perangkat & UX

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-SE-02 | Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama. | Admin — Pengaturan / Identitas. | Aset resmi, ukuran dan format? | Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SE-03 | Aset lokal resmi dan tagline disetujui. | Admin — Pengaturan / Struk. | Aset resmi, ukuran dan format? | Aset lokal resmi dan tagline disetujui; uji hasil cetak. | NOT IMPLEMENTED CONFIRMED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SE-04 | Printer tujuan dapat dipilih/diuji sesuai desain. | Admin — Pengaturan / Perangkat. | Izin cetak ulang dan model printer?; Model, driver dan spesifikasi?; Spesifikasi dan ambang waktu? | Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan sale. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |

#### DOM-16 — Keandalan

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-SE-07 | Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas. | Admin — Pengaturan / Cadangan. | Jadwal, media, RPO/RTO? | Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas. | PARTIAL | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-SE-08 | Restore test terisolasi. | Admin — Pengaturan / Pemulihan. | Jadwal, media, RPO/RTO?; Waktu henti dan penanggung jawab? | Restore test terisolasi; cadangan rusak tidak menimpa database aktif. | IMPLEMENTED VERIFIED | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-ON-08 | Simpan cadangan tambahan terenkripsi di Drive untuk pemulihan yang teruji. | Admin — Pengaturan / Cadangan online. | Jadwal, media, RPO/RTO?; Retensi, akses laporan, kebijakan akun?; Batas pemakaian aktual? | Enkripsi, akses, kuota dan restore diuji; bukan pengganti backup lokal. | NOT IMPLEMENTED CONFIRMED | COMMERCIAL / P1 |

#### DOM-17 — Monitoring online

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-RP-10 | Workbook sesuai filter. | Admin — Laporan / Ekspor. | Filter supplier/departemen diperlukan?; QRIS merchant punya konektivitas terpisah? | Workbook sesuai filter; kegagalan tulis tidak mengubah transaksi; uji file terkunci. | CONFLICT | PRODUCTION DAY-ONE REQUIRED / P0 |
| FEAT-RP-11 | Antrean gagal dapat dipulihkan tanpa duplikasi. | Admin — Laporan / Sinkronisasi. | Dataset, frekuensi, kuota, histori?; SLA, frekuensi dan rekonsiliasi?; Prosedur deployment dan akun tujuan? | Antrean gagal dapat dipulihkan tanpa duplikasi; data lokal tetap otoritatif. | PARTIAL | PRODUCTION CONDITIONAL / P0 |
| FEAT-SE-05 | Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi. | Admin — Pengaturan / Integrasi. | Dataset, frekuensi, kuota, histori?; SLA, frekuensi dan rekonsiliasi?; Prosedur deployment dan akun tujuan? | Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi. | PARTIAL | PRODUCTION CONDITIONAL / P1 |
| FEAT-ON-03 | Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu. | Manajer Owner — Dashboard / Performa. | Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat? | Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-ON-04 | Periode pembanding konsisten dan data belum sinkron ditandai. | Manajer Owner — Performa. | Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Filter supplier/departemen diperlukan? | Periode pembanding konsisten dan data belum sinkron ditandai. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-ON-05 | Target hanya ditampilkan dari sumber yang disahkan. | Manajer Owner — Performa / Target. | Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat? | Target hanya ditampilkan dari sumber yang disahkan; tidak ada remote write. | NOT IMPLEMENTED CONFIRMED | PRODUCTION CONDITIONAL / P1 |
| FEAT-ON-06 | Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard. | Manajer Owner Admin — Dashboard / Status data. | SLA, frekuensi dan rekonsiliasi?; Dataset, frekuensi, kuota, histori? | Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard. | PARTIAL | PRODUCTION CONDITIONAL / P1 |
| FEAT-ON-07 | Kirim notifikasi operasional terpilih ke penerima Telegram berizin tanpa menghambat POS lokal. | Manajer Owner — Notifikasi eksternal. | Retensi, akses laporan, kebijakan akun?; SLA, frekuensi dan rekonsiliasi?; Batas pemakaian aktual? | Notifikasi hanya data yang diizinkan; tidak menghambat transaksi lokal. | NOT IMPLEMENTED CONFIRMED | COMMERCIAL / P2 |
| FEAT-ON-09 | Evaluasi alternatif dashboard read-only ketika Looker Studio tidak mencukupi. | Manajer Owner — Alternatif monitoring. | Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?; Batas pemakaian aktual? | Hanya dipilih jika Looker Studio tidak memenuhi kebutuhan dan review biaya/keamanan lulus. | NOT IMPLEMENTED CONFIRMED | FUTURE / P3 |

#### DOM-18 — Migrasi

| FEAT | Kapabilitas | Aktor / UI target | Alur gagal (kandidat) | AC awal (sumber) | Aktual A-03 | Target A-04 |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-SE-09 | Data dan konfigurasi sandbox tidak menyentuh produksi. | Admin Kasir Kru Stok — Pengaturan / Lingkungan. | Prosedur deployment dan akun tujuan? | Data dan konfigurasi sandbox tidak menyentuh produksi; tidak ada toggle yang melewati guard. | IMPLEMENTED VERIFIED | DEMO REQUIRED / P0 |

#### DOM-19 — Performa & kualitas

Tidak ada `FEAT` historis yang menjadikan domain ini sebagai domain utama; cakupan tetap terbaca pada §12, §14, dan disposisi A-04 pada §11.

#### DOM-20 — Administrasi sistem

Tidak ada `FEAT` historis yang menjadikan domain ini sebagai domain utama; cakupan tetap terbaca pada §12, §14, dan disposisi A-04 pada §11.

## 5. Actor and Navigation Map

### 5.1 Role aktual versus target

| Role | Sumber | Status | Batasan |
| --- | --- | --- | --- |
| `ADMIN` | Skema `users` dan backend aktual (`AUD-004`, `AUD-005`) | `IMPLEMENTED VERIFIED` (historis) | `CHECK role IN ('ADMIN','CASHIER')`; `STOCK_CREW` ditolak skema. |
| `CASHIER` | Skema `users` dan backend aktual (`AUD-005`, `AUD-006`) | `IMPLEMENTED VERIFIED` (historis) | Ownership shift/attempt/cetak ditegakkan; `ADMIN` masih dapat membaca attempt kasir (CF-05). |
| `STOCK_CREW` | Perencanaan `BIZ-21/24`, `FEAT-SE-01` | `NOT IMPLEMENTED CONFIRMED` / target | Menunggu keputusan topologi dan migrasi skema; tidak boleh diberi hak uang/stok tanpa izin. |
| `SYSTEM_ADMIN` | `ADD-017/022`, `AUD-010`, `GAP-V2-005` | `NOT IMPLEMENTED CONFIRMED` / target | Akun teknis terpisah, bukan superuser; tidak ada backdoor atau password universal. |
| Manajer (online) | `FEAT-ON-01`, `FR-048`, `CT-04` | `NOT IMPLEMENTED CONFIRMED` / target | Read-only, tidak ada remote write. |
| Owner (online) | `FEAT-ON-02`, `FR-048`, `CT-04` | `NOT IMPLEMENTED CONFIRMED` / target | Ringkasan read-only. |

Satu PC kasir dan dua shift berurutan tetap baseline. Topologi Admin/Kru Stok belum disahkan; tidak ada asumsi LAN atau multi-PC sync.

### 5.2 Navigasi kandidat per actor

Navigasi di bawah adalah target perencanaan. **Keberadaan menu bukan bukti RBAC.** Penolakan wajib dilakukan backend berdasarkan sesi, role, izin per operasi, dan ownership objek; lihat `B-08` dan B-02 `FR-042`, `BR-18`, `NFR-03`. Migrasi izin ke `B-08` menjadi pekerjaan paket terkait; draf ini tidak mengesahkan permission.

| Actor | Menu kandidat (target) | Batasan | Status role | Rujukan |
| --- | --- | --- | --- | --- |
| Admin (`ADMIN`) | Dashboard; Barang; Supplier; Inventaris; Member; Keuangan; Laporan; Pengaturan | Tidak membuka checkout kasir; audit dan backup berizin | Aktual, `IMPLEMENTED VERIFIED` (hist.) | `AUD-004/005`; `FEATURES.md` §6.2 |
| Kasir (`CASHIER`) | Transaksi; Riwayat; Member (terbatas); Operasional (pending); Shift | Tidak mengubah master harga/HPP; ganti sandi adalah aksi utilitas | Aktual, `IMPLEMENTED VERIFIED` (hist.) | `AUD-005/006`; `FEATURES.md` §6.3 |
| Kru Stok (`STOCK_CREW`) | Dashboard; Barang; Penerimaan; Inventaris | Tidak menyalin semua izin Admin; harga, approval, dan koreksi final tertahan | Target, `NOT IMPLEMENTED CONFIRMED` | `BIZ-21/24`; `FEATURES.md` §6.4 |
| Teknis (`SYSTEM_ADMIN`) | Control Center lokal; diagnostik; maintenance terpisah | Bukan superuser; tanpa backdoor/password universal; tidak mengubah uang/stok | Target, `NOT IMPLEMENTED CONFIRMED` | `ADD-017/022`; `GAP-V2-005` |
| Manajer (online) | Dashboard read-only; Keuangan read-only; waktu sync | Tanpa remote write dan tanpa akses DB langsung | Target, `NOT IMPLEMENTED CONFIRMED` | `FEAT-ON-01`; `CT-04` |
| Owner (online) | Ringkasan eksekutif read-only | Tanpa remote write | Target, `NOT IMPLEMENTED CONFIRMED` | `FEAT-ON-02`; `CT-04` |
| Backend lokal | Sesi, izin per operasi, ownership objek | Menolak akses langsung lintas role meski menu disembunyikan | Aktual untuk `ADMIN`/`CASHIER` (hist.) | `FR-042`; `BR-18`; `NFR-03`; `B-08` |

## 6. Interaction States

Matriks berikut dipakai oleh seluruh capability. Status `pending` khususnya dipakai untuk pembayaran eksternal yang belum terkonfirmasi: transaksi tidak dianggap lunas sebelum bukti eksternal direkonsiliasi (`AC-B02-01`). Status `committed` dan `recovery` tidak boleh dianggap sama dengan "cetak berhasil".

| State | Pemicu | Perilaku data | Feedback pengguna | Contoh FEAT | Rujukan |
| --- | --- | --- | --- | --- | --- |
| disabled | Role/izin tidak memenuhi, SOP belum sah, atau gate tertutup | Tidak ada mutasi; aksi tidak dikirim ke backend | Tombol nonaktif + alasan singkat | FEAT-FN-03, FEAT-CS-13 | FR-042; BR-18 |
| empty | Belum ada transaksi/barang hasil filter | Tidak ada data rekaan; agregasi nol ditampilkan jujur | Pesan kosong + petunjuk langkah berikutnya | FEAT-DB-01, FEAT-PD-01 | AC-B02-01 |
| loading | Operasi > 2 detik (ekspor/impor/sync) | Draft tidak berubah sampai selesai; pembatalan aman | Progres jujur + opsi batal | FEAT-RP-10, FEAT-RP-11 | NFR-10; ADD-020 |
| error | Validasi gagal, disk penuh, atau tulis gagal | Commit ditolak utuh; tidak ada setengah data | Pesan spesifik, bukan stack trace | FEAT-CS-04..07, FEAT-SE-07 | NFR-12; AC-B02-05 |
| offline | Internet terputus sebelum aplikasi dibuka | Login, shift, checkout, stok, struk lokal tetap jalan | Indikator lokal; tidak memblokir kasir | FEAT-CS-01..04, FEAT-IV-01 | NFR-01 |
| pending | QRIS/EDC belum terkonfirmasi eksternal | Transaksi tidak lunas; retry ditahan sampai bukti eksternal | Status menunggu + pelaku/waktu verifikasi | FEAT-CS-05/06 | AC-B02-01; BR-11 |
| committed | Commit SQLite berhasil | Sale, pembayaran, mutasi, dan struk konsisten | Nomor struk ditampilkan; cetak ulang tersedia | FEAT-CS-04/10/11 | AC-B02-02/06 |
| recovery | Crash/restart sebelum atau sesudah commit | Sebelum commit rollback; sesudah commit hasil asli dipulihkan | Tanya status tersimpan & bukti fisik sebelum retry | FEAT-CS-12, FEAT-SE-08 | AC-B02-02/05 |
| conflict | Harga berubah atau retry kunci sama berisi payload berbeda | Perubahan harga ditolak hingga persetujuan total baru; retry kunci sama dengan payload berbeda ditolak tanpa membuat transaksi tambahan sambil **mempertahankan transaksi asli yang sudah commit beserta hasilnya** | Persetujuan total baru / penjelasan konflik | FEAT-PD-05/11, FEAT-CS-01 | AC-B02-03; GAP-V2-001 |

## 7. Financial and Stock Capabilities

### 7.1 Master produk, unit, barcode, varian, dan bundle

Capability inti: `FEAT-PD-01..07`, `FEAT-IV-02`, `FEAT-SP-02`. Satuan dasar, rasio, dan pembulatan menunggu `BIZ-01..03`; barcode Leading Zero diperlakukan sebagai teks (B-02 `DM-02`). Konversi multi-satuan harus memakai rasio yang disahkan dan mengurangi stok dasar secara tepat (`AC-B02-08`). Paket dan varian adalah dua konsep berbeda; keduanya tidak boleh dijadikan alasan mengganti ID `FEAT`.

### 7.2 Supplier, PO, penerimaan, faktur, tempo, dan konsinyasi

Capability inti: `FEAT-SP-01..12`, `FEAT-FN-02/04`, `FEAT-IV-05/06`. Penerimaan valid menghasilkan tepat satu mutasi; draft batal tidak mengubah stok (`AC-B02-07`). Faktur pembelian dan faktur pajak adalah metadata terpisah (`BR-09`). Tempo/kredit supplier dan konsinyasi menunggu `BIZ-09/10`, `DR-V2-014`, dan keputusan pengelola; tunai dan tempo harus terpisah. `V2-WP-055` tetap ditahan.

### 7.3 Harga grosir, promo, pajak, HPP, dan audit harga

Capability inti: `FEAT-PD-05/08..12`, `FEAT-CS-03`, `FEAT-DB-04`, `FEAT-RP-02`. HPP aktual berbeda dari penawaran termurah; metode costing belum dipilih (kandidat Weighted Average, `CANDIDATE`). Markup dan margin memakai penyebut berbeda. Total tampilan kasir harus sama dengan total `prepare`/`commit` backend dan jumlah pembayaran — regresi wajib untuk mitigasi `GAP-V2-001` (`AC-B02-04`, `REV-A04-08`). Promo/poin dengan skema diskon ganda berpotensi konflik; tidak boleh diaktifkan sebelum aturan kombinasi disahkan (`BIZ-07`).

### 7.4 Stok ledger, opname, rak, expiry, transfer, dan retur

Capability inti: `FEAT-IV-01..08`, `FEAT-SP-07`, `FEAT-DB-05/06`, `FEAT-RP-04`. Saldo persediaan adalah agregasi mutasi sah dari fixture; koreksi bersifat append-only dengan alasan, pelaku, dan watermark (`AC-B02-10`). Selisih opname tidak otomatis menjadi koreksi (`BR-10`). Transfer antar-outlet (`DOM-07`) dan retur berbasis transaksi asli (`FEAT-CS-13`, `VAL-02`) menunggu keputusan; histori tidak dihapus.

### 7.5 Checkout, pembayaran, split, pending, kredit, dan struk

Capability inti: `FEAT-CS-01..12`, `FEAT-MB-01..12`. Retry identik mengembalikan hasil asli sebelum dan sesudah restart; payload berbeda pada kunci sama ditolak (`AC-B02-02`). Harga yang berubah antara keranjang dan commit meminta persetujuan total baru (`AC-B02-03`). `split payment` awal hanya tunai + QRIS; `split bill` bukan hal yang sama dan tidak termasuk scope awal. Pembayaran eksternal ambigu ditahan sebagai `pending` (`AC-B02-01`). Kredit member, piutang, alokasi, dan pelunasan memerlukan `BIZ-12..16`. Cetak ulang mempertahankan nomor struk asli dan tidak menggandakan sale (`AC-B02-06`).

### 7.6 Kas, shift, settlement, laporan, rekonsiliasi, dan ekspor

Capability inti: `FEAT-FN-01..09`, `FEAT-RP-01..11`, `FEAT-ON-06`. Ringkasan penutupan cocok dengan transaksi shift dan retry penutupan tidak menggandakan (`AC-B02-11`). Setoran memisahkan kas fisik dan nonkas (`BR-17`, `VAL-05`). Ekspor Excel lokal memiliki risiko race `GAP-083`; tetap terbuka. Sinkronisasi Sheets tidak boleh menghambat checkout; error permanen masuk dead-letter (`AC-B02-14`).

## 8. Hardware and UX

| Aspek | Capability / ID | Kebutuhan | Status dan batas | Gate |
| --- | --- | --- | --- | --- |
| Printer lokal dan test print | `FEAT-SE-04`, `INV-DOM15-002` | Konfigurasi, test print, cetak ulang dari transaksi tersimpan. | Kompatibilitas **tidak dinyatakan** sebelum uji pada PC tujuan; `DM-05` `BLOCKED`. | UAT perangkat (Naazmi) |
| Scanner barcode | `FEAT-PD-02`, `FEAT-SP-05`, `INV-DOM15-001` | Input scan di katalog, penerimaan, opname, checkout. | `ADD-002` `APPROVED FOR PLANNING`; bukan bukti scanner terpasang. | UAT perangkat |
| Cash drawer | `INV-DOM15-005`, `DM-05` | Kas masuk/keluar dan setoran. | Tidak diuji pada PC tujuan pada sesi ini. | UAT perangkat |
| Shortcut keyboard | `FR-106`, `INV-DOM15-007`, `ADD-011` | Percepat operasi kasir; cek tabrakan shortcut. | `PARTIAL` di A-03; usulan `U-27`. | Review UX + uji |
| Indikator progres | `ADD-020`, `INV-DOM15-008`, `INV-DOM19-002` | Operasi > 2 detik menampilkan progres jujur dan dapat dibatalkan (NFR-10). | Kandidat; bukan bukti responsivitas terukur. | Review UX + uji |
| Aksesibilitas | Prinsip UI/UX `FEATURES.md` v0.1.1 §8 | Kontras, fokus input, label; desain hijau-putih/Inter dipertahankan (NFR-08). | Tidak ada audit aksesibilitas baru. | Review desain |
| Identitas dan template struk | `FEAT-CS-10`, `FEAT-SE-02/03`, `ADD-013` | Logo/tagline lokal yang disahkan; format struk setoran menunggu contoh. | `GAP-V2-013` identitas toko hardcoded tetap terbuka. | Persetujuan pengelola |

## 9. Recovery and Maintenance

| Kemampuan | ID / sumber | Status A-03 | Target dan gate | Catatan |
| --- | --- | --- | --- | --- |
| AutoSave draft keranjang, penerimaan, dan PO | `FR-087`, `ADD-001`, `INV-DOM08-017/16`, `INV-DOM16-001/003` | `IMPLEMENTED VERIFIED:1`, `PARTIAL:4` (hist. ADD-001) | Kandidat produksi hari-1; draft tidak boleh memicu pembayaran ganda. | `DR-V2-025` |
| Resume/checkout recovery | `FEAT-CS-12`, `FR-033`, `POS-04.01–02` | `PARTIAL` (hist.) | Retry identik mengembalikan hasil asli lintas restart. | `AC-B02-02` |
| Pemulihan akun darurat | `FR-077`, `INV-DOM01-003`, `ADD-026` | `NOT IMPLEMENTED CONFIRMED` | **Wajib sebelum produksi** (keputusan koordinator 2026-12-13, B-01 §11.5); tanpa backdoor. | `DR-V2-020` |
| Restore operasional terotorisasi | `FR-107`, `INV-DOM16-010`, `ADD-025` | `NOT IMPLEMENTED CONFIRMED` | **Wajib sebelum produksi**; cadangan rusak ditolak, tidak menimpa data utama. | `DR-V2-024`, `VAL-06` |
| Close guard | `FR-109`, `INV-DOM20-012` | `NOT IMPLEMENTED CONFIRMED` | Konfirmasi terarah saat attempt `PREPARED`, penerimaan aktif, atau shift terbuka. | `GAP-V2-004`, `DR-V2-006` |
| Backup lokal dan cadangan di luar PC | `FEAT-SE-07/08`, `FR-074` (DEFER), `INV-DOM16-008` | `PARTIAL` / historis | Minimum salinan di luar PC kasir belum diputuskan; `INV-DOM16-008` tetap `COMMERCIAL`. | B-01 temuan 2 |
| Update tanpa kehilangan data, rollback | `ADD-008/016/027`, `INV-DOM16-011`, `INV-DOM20-008` | `PARTIAL` (hist.) | Kandidat produksi hari-1; uji pada salinan development. | `DR-V2-023` |
| Diagnostik lokal dasar | `INV-DOM20-003` subset, `ADD-010/021`, `FR-108` | `IMPLEMENTED VERIFIED:1`, `PARTIAL:1` (hist.) | Subset dasar kandidat produksi; support bundle komprehensif tetap `COMMERCIAL`. | `DR-V2-019/020` |
| BCP/DRP, RPO/RTO, teknisi cadangan | `FR-110`, `NFR-13`, `ADD-024/025/029/030` | `NOT IMPLEMENTED CONFIRMED` | **Wajib sebelum produksi**; angka RPO/RTO `PENDING` ditetapkan pengelola. | `DR-V2-024` |

### 9.1 Pemetaan 30 ADD (`ADD-001`–`ADD-030`)

Seluruh 30 `ADD` dari `A-02` §22 dan `A-04` §16 dipetakan eksplisit di bawah ini dengan status perencanaan `APPROVED FOR PLANNING` dan persetujuan bisnis tetap `PENDING` hingga disahkan pengelola.

| ADD ID | Kemampuan | INV Terkait | DR-V2 & Target Rilis A-04 | Status |
| --- | --- | --- | --- | --- |
| `ADD-001` | AutoSave dan Automatic Crash Recovery | `INV-DOM08-016`, `INV-DOM08-017`, `INV-DOM16-001`, `INV-DOM16-002`, `INV-DOM16-003` | `DR-V2-025` / `DEMO OPTIONAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-002` | Barcode scanner lintas modul | `INV-DOM02-003`, `INV-DOM05-002`, `INV-DOM06-007`, `INV-DOM15-001` | `DR-V2-009`, `DR-V2-026` / `PRODUCTION CONDITIONAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-003` | Perhitungan pajak, harga dan faktur otomatis | `INV-DOM03-001`, `INV-DOM03-004`, `INV-DOM05-004`, `INV-DOM08-006` | `DR-V2-010`, `DR-V2-011` / `PRODUCTION CONDITIONAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-004` | Laporan admin komprehensif | `INV-DOM13-001`..`011`, `INV-DOM13-015`..`017` | `DR-V2-030` / `PRODUCTION CONDITIONAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-005` | Rekonsiliasi antarlaporan | `INV-DOM11-006`, `INV-DOM13-014` | `DR-V2-030` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-006` | Scalability dan performance | `INV-DOM19-001`, `INV-DOM19-002`, `INV-DOM19-004` | `DR-V2-008` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-007` | Impor data massal | `INV-DOM18-004`, `INV-DOM18-005` | `DR-V2-029` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-008` | Pembaruan aplikasi tanpa kehilangan data | `INV-DOM16-011`, `INV-DOM20-008` | `DR-V2-023` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-009` | Pusat notifikasi operasional | `INV-DOM03-012`, `INV-DOM06-004`, `INV-DOM06-006`, `INV-DOM11-004`, `INV-DOM17-008`, `INV-DOM20-014` | `DR-V2-030` / `COMMERCIAL`, `POST-LAUNCH`, `PRODUCTION CONDITIONAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-010` | Diagnostik kesehatan sistem | `INV-DOM16-004`, `INV-DOM20-001` | `DR-V2-019`, `DR-V2-020` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-011` | Shortcut keyboard | `INV-DOM15-007` | `DR-V2-009`, `DR-V2-026` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-012` | Pengaturan identitas dan kebijakan toko | `INV-DOM03-013`, `INV-DOM06-005`, `INV-DOM15-006`, `INV-DOM20-004` | `DR-V2-009`, `DR-V2-026` / `PENDING DECISION`, `POST-LAUNCH`, `PRODUCTION CONDITIONAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-013` | Pengaturan isi dan template struk | `INV-DOM15-006` | `DR-V2-009`, `DR-V2-026` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-014` | Konfigurasi printer dan test print | `INV-DOM15-002` | `DR-V2-009`, `DR-V2-026` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-015` | Pengujian keandalan jangka panjang | `INV-DOM19-004`..`009` | `DR-V2-015` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-016` | Rollback dan pemulihan setelah pembaruan | `INV-DOM16-011`, `INV-DOM20-008` | `DR-V2-023` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-017` | System Administrator atau Super Admin | `INV-DOM01-010` | `DR-V2-019`, `DR-V2-020` / `PRODUCTION CONDITIONAL` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-018` | System Control Center lokal | `INV-DOM20-001` | `DR-V2-019`, `DR-V2-020` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-019` | Feature flags | `INV-DOM20-004` | `DR-V2-019`, `DR-V2-020` / `POST-LAUNCH` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-020` | Indikator progres proses berat | `INV-DOM15-008`, `INV-DOM19-002` | `DR-V2-008` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-021` | Support bundle dan diagnostik | `INV-DOM20-001`, `INV-DOM20-003` | `DR-V2-020` / `PRODUCTION CONDITIONAL` (diagnostik minimal), `COMMERCIAL` (lengkap) | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-022` | Akses pemeliharaan aman | `INV-DOM01-010`, `INV-DOM20-009` | `DR-V2-019`, `DR-V2-020` / `COMMERCIAL`, `PRODUCTION CONDITIONAL` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-023` | Zero-Cost Developer Control Center | `INV-DOM01-012`, `INV-DOM17-010`, `INV-DOM20-005`..`007`, `INV-DOM20-011` | `DR-V2-022` / `COMMERCIAL` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-024` | Business Continuity Plan | `INV-DOM16-012`, `INV-DOM20-010` | `DR-V2-024` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-025` | Disaster Recovery Plan | `INV-DOM16-010`, `INV-DOM16-012` | `DR-V2-024` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-026` | Emergency Account Recovery | `INV-DOM01-003` | `DR-V2-019`, `DR-V2-020` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-027` | Pilot dan rollback operasional | `INV-DOM16-011`, `INV-DOM18-007`, `INV-DOM19-009` | `DR-V2-029` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-028` | Monitoring pascarilis | `INV-DOM20-007`, `INV-DOM20-010` | `DR-V2-024` / `COMMERCIAL`, `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-029` | SOP pemeliharaan dan dukungan teknis | `INV-DOM20-010` | `DR-V2-024` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |
| `ADD-030` | Serah terima tanggung jawab pemeliharaan | `INV-DOM16-012`, `INV-DOM20-010` | `DR-V2-024` / `PRODUCTION DAY-ONE REQUIRED` | `APPROVED FOR PLANNING` / Bisnis `PENDING` |

## 10. Online Profiles and DCC

| Aspek | ID / sumber | Status | Batasan |
| --- | --- | --- | --- |
| Dashboard Manajer | `FEAT-ON-01`, `FR-048`, `INV-DOM01-011` | `NOT IMPLEMENTED CONFIRMED` | Read-only; akses dan grant belum diaudit. |
| Dashboard Owner | `FEAT-ON-02`, `FR-048`, `INV-DOM17-004` | `NOT IMPLEMENTED CONFIRMED` | Ringkasan read-only; tidak ada remote write. |
| Grafik, perbandingan, target | `FEAT-ON-03..05`, `FR-070..072` | `NOT IMPLEMENTED CONFIRMED` | Persentase harus memakai penyebut jelas; data belum sinkron ditandai. |
| Waktu sinkronisasi terakhir | `FEAT-ON-06`, `NFR-04`, `INV-DOM17-005` | `NOT IMPLEMENTED CONFIRMED` | Gangguan cloud tidak menghambat checkout. |
| Telegram Bot / notifikasi operasional | `FEAT-ON-07`, `FR-073`, `INV-DOM17-008` | `NOT IMPLEMENTED CONFIRMED` | Hanya bila disetujui; token tidak disimpan di repo. |
| Backup terenkripsi Google Drive | `FEAT-ON-08`, `FR-074` (DEFER), `INV-DOM16-008` | `NOT IMPLEMENTED CONFIRMED` | `COMMERCIAL`, bukan syarat produksi; verifikasi ToS/kuota. |
| Custom dashboard Apps Script | `FEAT-ON-09`, `FR-075`, `INV-DOM17-011` | `NOT IMPLEMENTED CONFIRMED` | Dievaluasi hanya bila Looker Studio tidak memenuhi. |
| Developer Control Center | `ADD-023`, `INV-DOM01-012/20-005..007`, `GAP-V2-006` | `NOT IMPLEMENTED CONFIRMED` | `COMMERCIAL`; autentikasi portal teknis terpisah, tenant terpisah, token dapat dicabut. |
| Telemetri teknis minimal | `CT-06`, `DR-V2-022`, B-01 §12.4 | Kandidat | Hanya `installation_id`, versi, `last_seen`, status backup/disk/DB/sync/error/printer. Dilarang mengirim DB SQLite, kredensial, PII member, atau detail transaksi. |

## 11. Activation and Release Matrix

Disposisi rilis diambil per `INV` utama dari `DECISION-REGISTER.md` §21; prioritas dari §20; status aktual dari A-03 §11. Gate aktivasi adalah prasyarat perencanaan, bukan persetujuan bisnis. Bila satu `FEAT` memiliki beberapa `INV` dengan disposisi berbeda, baris memakai `INV` pertama dan catatan `multi-INV` mengarah ke §12.

| FEAT | Prioritas A-04 | Disposisi rilis A-04 | Status A-03 | Gate aktivasi | Catatan |
| --- | --- | --- | --- | --- | --- |
| FEAT-DB-01 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-DB-02 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-DB-03 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-DB-04 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-DB-05 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-DB-06 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-DB-07 | P1 | PRODUCTION CONDITIONAL | PARTIAL | Persetujuan aturan bisnis terkait |  |
| FEAT-PD-01 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis |  |
| FEAT-PD-02 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-PD-03 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-PD-04 | P0 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-PD-05 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-PD-06 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-PD-07 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-PD-08 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-PD-09 | P0 | PRODUCTION CONDITIONAL | PARTIAL | Persetujuan aturan bisnis terkait |  |
| FEAT-PD-10 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-PD-11 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-PD-12 | P1 | PRODUCTION DAY-ONE REQUIRED | CONFLICT | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SP-01 | P1 | DEMO OPTIONAL | PARTIAL | Demo sandboxes + validasi koordinator |  |
| FEAT-SP-02 | P1 | DEMO OPTIONAL | PARTIAL | Demo sandboxes + validasi koordinator |  |
| FEAT-SP-03 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-SP-04 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-SP-05 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-SP-06 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-SP-07 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-SP-08 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SP-09 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SP-10 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SP-11 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SP-12 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-IV-01 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis |  |
| FEAT-IV-02 | P0 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-IV-03 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-IV-04 | P0 | DEMO OPTIONAL | IMPLEMENTED VERIFIED | Demo sandboxes + validasi koordinator |  |
| FEAT-IV-05 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-IV-06 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-IV-07 | P0 | DEMO OPTIONAL | IMPLEMENTED VERIFIED | Demo sandboxes + validasi koordinator |  |
| FEAT-IV-08 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-CS-01 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis |  |
| FEAT-CS-02 | P0 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-CS-03 | P1 | PRODUCTION DAY-ONE REQUIRED | CONFLICT | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-CS-04 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis |  |
| FEAT-CS-05 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis |  |
| FEAT-CS-06 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-CS-07 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-CS-08 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-CS-09 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-CS-10 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-CS-11 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-CS-12 | P0 | DEMO OPTIONAL | IMPLEMENTED VERIFIED | Demo sandboxes + validasi koordinator |  |
| FEAT-CS-13 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; deferred (histori); belum ada implementasi |
| FEAT-MB-01 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-02 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-03 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-04 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-05 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-06 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-07 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-08 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-09 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-MB-10 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-MB-11 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-MB-12 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-FN-01 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-FN-02 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-FN-03 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-FN-04 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-FN-05 | P0 | PENDING DECISION | IMPLEMENTED VERIFIED | Keputusan pengelola |  |
| FEAT-FN-06 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-FN-07 | P0 | PENDING DECISION | PARTIAL | Keputusan pengelola | multi-INV |
| FEAT-FN-08 | P0 | PENDING DECISION | PARTIAL | Keputusan pengelola | multi-INV |
| FEAT-FN-09 | P1 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-RP-01 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-RP-02 | P1 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-RP-03 | P1 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-RP-04 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-RP-05 | P1 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-RP-06 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-RP-07 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-RP-08 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-RP-09 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-RP-10 | P0 | PRODUCTION DAY-ONE REQUIRED | CONFLICT | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-RP-11 | P0 | PRODUCTION CONDITIONAL | PARTIAL | Persetujuan aturan bisnis terkait | multi-INV |
| FEAT-SE-01 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis | multi-INV |
| FEAT-SE-02 | P1 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-SE-03 | P1 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | Bukti remediasi gap + persetujuan hari-1 | belum ada implementasi |
| FEAT-SE-04 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SE-05 | P1 | PRODUCTION CONDITIONAL | PARTIAL | Persetujuan aturan bisnis terkait | multi-INV |
| FEAT-SE-06 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-SE-07 | P0 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | Bukti remediasi gap + persetujuan hari-1 |  |
| FEAT-SE-08 | P0 | PRODUCTION DAY-ONE REQUIRED | IMPLEMENTED VERIFIED | Bukti remediasi gap + persetujuan hari-1 | multi-INV |
| FEAT-SE-09 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis |  |
| FEAT-SE-10 | P0 | DEMO REQUIRED | IMPLEMENTED VERIFIED | Demo sandbox CONDITIONAL; data sintetis | multi-INV |
| FEAT-ON-01 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-ON-02 | P0 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | multi-INV; belum ada implementasi |
| FEAT-ON-03 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-ON-04 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-ON-05 | P1 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | Persetujuan aturan bisnis terkait | belum ada implementasi |
| FEAT-ON-06 | P1 | PRODUCTION CONDITIONAL | PARTIAL | Persetujuan aturan bisnis terkait |  |
| FEAT-ON-07 | P2 | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | Gate komersial (ToS/kuota/biaya) | deferred (histori); belum ada implementasi |
| FEAT-ON-08 | P1 | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | Gate komersial (ToS/kuota/biaya) | deferred (histori); belum ada implementasi |
| FEAT-ON-09 | P3 | FUTURE | NOT IMPLEMENTED CONFIRMED | Tidak diaktifkan pada rilis ini | deferred (histori); belum ada implementasi |

## 12. Feature–Requirement–INV Crosswalk

Tabel pada bagian ini mengisi placeholder yang ditinggalkan B-02 §10.1. Arah tiga lapis: `FEAT` → `INV` (A-02 §20) → requirement B-02 (draf §11, hasil pembalikan matriks A-02 §19 ditambah pemetaan B-02). Status `A-02 §19`, `B-02: perluasan`, `B-02: ID baru`, dan `Non-requirement` mengikuti label B-02 §11 persis; tidak ada label baru yang mengubah makna historis. Tiga `INV` migrasi juga memuat `DM-06` sebagaimana dicatat B-02 §11.

| FEAT | INV (A-02 §20) | Requirement B-02 | Status pemetaan | Catatan |
| --- | --- | --- | --- | --- |
| FEAT-DB-01 | INV-DOM13-001, INV-DOM13-002 | FR-045, FR-051, FR-049 | A-02 §19 | multi-INV |
| FEAT-DB-02 | INV-DOM13-001 | FR-045, FR-051 | A-02 §19 |  |
| FEAT-DB-03 | INV-DOM13-001, INV-DOM13-015 | FR-045, FR-051, FR-052 | A-02 §19 | multi-INV |
| FEAT-DB-04 | INV-DOM03-012 | FR-009, FR-010, BR-05 | A-02 §19 |  |
| FEAT-DB-05 | INV-DOM06-004 | FR-088 | B-02: ID baru | memuat ID baru B-02 |
| FEAT-DB-06 | INV-DOM06-006 | FR-016, FR-053 | A-02 §19 |  |
| FEAT-DB-07 | INV-DOM13-012 | FR-046 | A-02 §19 |  |
| FEAT-PD-01 | INV-DOM02-001 | FR-001 | A-02 §19 |  |
| FEAT-PD-02 | INV-DOM02-003, INV-DOM02-010 | FR-004, BR-02, FR-023 | A-02 §19 | multi-INV |
| FEAT-PD-03 | INV-DOM02-002 | FR-001 | A-02 §19 |  |
| FEAT-PD-04 | INV-DOM02-004 | FR-002, FR-003, BR-01, BR-03 | A-02 §19 |  |
| FEAT-PD-05 | INV-DOM02-003, INV-DOM03-001 | FR-004, BR-02 | A-02 §19 | multi-INV |
| FEAT-PD-06 | INV-DOM02-006 | FR-005, FR-006, BR-03 | A-02 §19 |  |
| FEAT-PD-07 | INV-DOM02-005 | FR-007, BR-03 | A-02 §19 |  |
| FEAT-PD-08 | INV-DOM03-009 | FR-008, BR-05 | A-02 §19 |  |
| FEAT-PD-09 | INV-DOM03-004 | FR-008, BR-06 | A-02 §19 |  |
| FEAT-PD-10 | INV-DOM03-011 | FR-008 | A-02 §19 |  |
| FEAT-PD-11 | INV-DOM03-012 | FR-009, FR-010, BR-05 | A-02 §19 |  |
| FEAT-PD-12 | INV-DOM03-005 | FR-011, FR-012, BR-07 | A-02 §19 |  |
| FEAT-SP-01 | INV-DOM04-001 | FR-013 | A-02 §19 |  |
| FEAT-SP-02 | INV-DOM04-002 | FR-013 | A-02 §19 |  |
| FEAT-SP-03 | INV-DOM04-003 | FR-015, FR-054, BR-04 | A-02 §19 |  |
| FEAT-SP-04 | INV-DOM04-003 | FR-015, FR-054, BR-04 | A-02 §19 |  |
| FEAT-SP-05 | INV-DOM05-002, INV-DOM15-001 | FR-014, FR-055, BR-08, NFR-02, DM-05 | A-02 §19 | multi-INV |
| FEAT-SP-06 | INV-DOM05-002, INV-DOM05-004 | FR-014, FR-055, BR-08, NFR-02, FR-085 | A-02 §19 + B-02: ID baru | multi-INV; memuat ID baru B-02 |
| FEAT-SP-07 | INV-DOM06-006 | FR-016, FR-053 | A-02 §19 |  |
| FEAT-SP-08 | INV-DOM05-003 | FR-017, FR-018, BR-09 | A-02 §19 |  |
| FEAT-SP-09 | INV-DOM05-003 | FR-017, FR-018, BR-09 | A-02 §19 |  |
| FEAT-SP-10 | INV-DOM05-003 | FR-017, FR-018, BR-09 | A-02 §19 |  |
| FEAT-SP-11 | INV-DOM05-009 | FR-062 | B-02: perluasan |  |
| FEAT-SP-12 | INV-DOM01-007, INV-DOM05-002 | BR-18, FR-014, FR-055, BR-08, NFR-02 | A-02 §19 | multi-INV |
| FEAT-IV-01 | INV-DOM06-001 | FR-003, FR-019, NFR-02 | A-02 §19 |  |
| FEAT-IV-02 | INV-DOM02-004 | FR-002, FR-003, BR-01, BR-03 | A-02 §19 |  |
| FEAT-IV-03 | INV-DOM06-007, INV-DOM06-009 | FR-020, FR-021, BR-10 | A-02 §19 | multi-INV |
| FEAT-IV-04 | INV-DOM06-003 | FR-022, BR-10 | A-02 §19 |  |
| FEAT-IV-05 | INV-DOM06-002 | FR-019 | A-02 §19 |  |
| FEAT-IV-06 | INV-DOM06-002, INV-DOM06-003 | FR-019, FR-022, BR-10 | A-02 §19 | multi-INV |
| FEAT-IV-07 | INV-DOM06-003 | FR-022, BR-10 | A-02 §19 |  |
| FEAT-IV-08 | INV-DOM06-006 | FR-016, FR-053 | A-02 §19 |  |
| FEAT-CS-01 | INV-DOM08-002 | FR-023, FR-024 | A-02 §19 |  |
| FEAT-CS-02 | INV-DOM08-003 | FR-003 | B-02: perluasan |  |
| FEAT-CS-03 | INV-DOM03-005 | FR-011, FR-012, BR-07 | A-02 §19 |  |
| FEAT-CS-04 | INV-DOM08-007 | FR-025 | A-02 §19 |  |
| FEAT-CS-05 | INV-DOM08-008 | FR-026, BR-11 | A-02 §19 |  |
| FEAT-CS-06 | INV-DOM08-010 | FR-027, BR-11 | A-02 §19 |  |
| FEAT-CS-07 | INV-DOM08-013 | FR-028, BR-12 | A-02 §19 |  |
| FEAT-CS-08 | INV-DOM08-011, INV-DOM10-004 | FR-035, BR-15 | A-02 §19 | multi-INV |
| FEAT-CS-09 | INV-DOM08-011, INV-DOM10-007 | FR-035, FR-038, FR-039, BR-15 | A-02 §19 | multi-INV |
| FEAT-CS-10 | INV-DOM08-018, INV-DOM15-006 | FR-030, FR-029, FR-067 | A-02 §19 | multi-INV |
| FEAT-CS-11 | INV-DOM08-018 | FR-030 | A-02 §19 |  |
| FEAT-CS-12 | INV-DOM08-016 | FR-033 | A-02 §19 |  |
| FEAT-CS-13 | INV-DOM09-001, INV-DOM09-002, INV-DOM09-005 | FR-050, BR-19, FR-092 | A-02 §19 + B-02: ID baru | multi-INV; memuat ID baru B-02 |
| FEAT-MB-01 | INV-DOM10-001 | FR-034 | A-02 §19 |  |
| FEAT-MB-02 | INV-DOM10-001 | FR-034 | A-02 §19 |  |
| FEAT-MB-03 | INV-DOM10-002 | FR-056 | A-02 §19 |  |
| FEAT-MB-04 | INV-DOM10-007 | FR-038, FR-039, BR-15 | A-02 §19 |  |
| FEAT-MB-05 | INV-DOM10-007 | FR-038, FR-039, BR-15 | A-02 §19 |  |
| FEAT-MB-06 | INV-DOM10-007 | FR-038, FR-039, BR-15 | A-02 §19 |  |
| FEAT-MB-07 | INV-DOM10-004 | FR-035, BR-15 | A-02 §19 |  |
| FEAT-MB-08 | INV-DOM10-005 | FR-036, FR-037, BR-16 | A-02 §19 |  |
| FEAT-MB-09 | INV-DOM10-006 | FR-057, FR-058 | A-02 §19 |  |
| FEAT-MB-10 | INV-DOM10-003, INV-DOM11-004 | FR-034, BR-14, FR-058 | A-02 §19 + B-02: perluasan | multi-INV |
| FEAT-MB-11 | INV-DOM10-006, INV-DOM13-007 | FR-057, FR-058, FR-065 | A-02 §19 | multi-INV |
| FEAT-MB-12 | INV-DOM10-005 | FR-036, FR-037, BR-16 | A-02 §19 |  |
| FEAT-FN-01 | INV-DOM11-001 | FR-059 | A-02 §19 |  |
| FEAT-FN-02 | INV-DOM11-002 | FR-040, BR-17 | A-02 §19 |  |
| FEAT-FN-03 | INV-DOM01-007, INV-DOM11-001 | BR-18, FR-059 | A-02 §19 | multi-INV |
| FEAT-FN-04 | INV-DOM11-002, INV-DOM11-005 | FR-040, BR-17, FR-036 | A-02 §19 + B-02: perluasan | multi-INV |
| FEAT-FN-05 | INV-DOM12-001 | FR-031, FR-060, BR-13, CT-01 | A-02 §19 |  |
| FEAT-FN-06 | INV-DOM11-006, INV-DOM12-002 | FR-095, FR-032, FR-041, FR-061, BR-17 | B-02: ID baru + A-02 §19 | multi-INV; memuat ID baru B-02 |
| FEAT-FN-07 | INV-DOM12-002, INV-DOM12-003 | FR-032, FR-041, FR-061, BR-17, BR-13 | A-02 §19 | multi-INV |
| FEAT-FN-08 | INV-DOM12-002, INV-DOM12-003 | FR-032, FR-041, FR-061, BR-17, BR-13 | A-02 §19 | multi-INV |
| FEAT-FN-09 | INV-DOM12-004 | FR-041 | A-02 §19 |  |
| FEAT-RP-01 | INV-DOM13-002 | FR-049 | A-02 §19 |  |
| FEAT-RP-02 | INV-DOM13-015 | FR-052 | A-02 §19 |  |
| FEAT-RP-03 | INV-DOM13-004 | FR-062 | A-02 §19 |  |
| FEAT-RP-04 | INV-DOM06-002, INV-DOM13-011 | FR-019, FR-103 | A-02 §19 + B-02: ID baru | multi-INV; memuat ID baru B-02 |
| FEAT-RP-05 | INV-DOM13-003 | FR-063 | A-02 §19 |  |
| FEAT-RP-06 | INV-DOM10-006, INV-DOM13-017 | FR-057, FR-058, FR-064 | A-02 §19 | multi-INV |
| FEAT-RP-07 | INV-DOM13-007 | FR-058, FR-065 | A-02 §19 |  |
| FEAT-RP-08 | INV-DOM13-016 | FR-105 | B-02: ID baru | memuat ID baru B-02 |
| FEAT-RP-09 | INV-DOM13-008 | FR-100 | B-02: ID baru | memuat ID baru B-02 |
| FEAT-RP-10 | INV-DOM17-003 | FR-066 | A-02 §19 |  |
| FEAT-RP-11 | INV-DOM17-001, INV-DOM17-002 | NFR-01, NFR-04, FR-047 | A-02 §19 | multi-INV |
| FEAT-SE-01 | INV-DOM01-004, INV-DOM01-005 | FR-044, FR-042, FR-043, BR-18, NFR-03, CT-02 | A-02 §19 | multi-INV |
| FEAT-SE-02 | INV-DOM15-006 | FR-029, FR-067 | A-02 §19 |  |
| FEAT-SE-03 | INV-DOM15-006 | FR-029, FR-067 | A-02 §19 |  |
| FEAT-SE-04 | INV-DOM15-002 | FR-068, DM-05 | A-02 §19 |  |
| FEAT-SE-05 | INV-DOM17-002, INV-DOM17-006 | FR-047, CT-04 | A-02 §19 | multi-INV |
| FEAT-SE-06 | INV-DOM01-008, INV-DOM20-002 | FR-069, NFR-03 | A-02 §19 | multi-INV |
| FEAT-SE-07 | INV-DOM16-007 | NFR-06 | A-02 §19 |  |
| FEAT-SE-08 | INV-DOM16-009, INV-DOM16-010 | NFR-06, DM-04, FR-107 | A-02 §19 + B-02: ID baru | multi-INV; memuat ID baru B-02 |
| FEAT-SE-09 | INV-DOM18-008 | NFR-05 | A-02 §19 |  |
| FEAT-SE-10 | INV-DOM01-001, INV-DOM01-002 | FR-044, NFR-03, FR-076 | A-02 §19 + B-02: ID baru | multi-INV; memuat ID baru B-02 |
| FEAT-ON-01 | INV-DOM01-011, INV-DOM17-004 | FR-048, CT-04, FR-047, FR-070, FR-071, FR-072 | A-02 §19 | multi-INV |
| FEAT-ON-02 | INV-DOM01-011, INV-DOM17-004 | FR-048, CT-04, FR-047, FR-070, FR-071, FR-072 | A-02 §19 | multi-INV |
| FEAT-ON-03 | INV-DOM17-004 | FR-047, FR-048, FR-070, FR-071, FR-072 | A-02 §19 |  |
| FEAT-ON-04 | INV-DOM17-004 | FR-047, FR-048, FR-070, FR-071, FR-072 | A-02 §19 |  |
| FEAT-ON-05 | INV-DOM17-004 | FR-047, FR-048, FR-070, FR-071, FR-072 | A-02 §19 |  |
| FEAT-ON-06 | INV-DOM17-005 | NFR-04 | A-02 §19 |  |
| FEAT-ON-07 | INV-DOM17-008 | FR-073 | A-02 §19 |  |
| FEAT-ON-08 | INV-DOM16-008 | FR-074 | A-02 §19 |  |
| FEAT-ON-09 | INV-DOM17-011 | FR-075 | A-02 §19 |  |

### 12.1 Cakupan seluruh 201 INV

Tabel di bawah memastikan tidak ada `INV` yang menjadi orphan tanpa disposisi. `INV` tanpa `FEAT` historis tetap tercantum dengan disposisi A-04 dan requirement B-02; ini bukan klaim bahwa capability sudah ada di kode.

| INV | FEAT historis | Requirement B-02 | Status pemetaan | Disposisi rilis A-04 | Status A-03 | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM01-001 | FEAT-SE-10 | FR-044, NFR-03 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM01-002 | FEAT-SE-10 | FR-076 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM01-003 | — | FR-077 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM01-004 | FEAT-SE-01 | FR-044 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM01-005 | FEAT-SE-01 | FR-042, FR-043, BR-18, NFR-03, CT-02 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | CONFLICT |  |
| INV-DOM01-006 | — | FR-042, BR-18 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM01-007 | FEAT-SP-12, FEAT-FN-03 | BR-18 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM01-008 | FEAT-SE-06 | FR-069, NFR-03 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM01-009 | — | NFR-03 | B-02: perluasan | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM01-010 | — | FR-078 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM01-011 | FEAT-ON-01, FEAT-ON-02 | FR-048, CT-04 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM01-012 | — | — | Non-requirement — kandidat komers | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM02-001 | FEAT-PD-01 | FR-001 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM02-002 | FEAT-PD-03 | FR-001 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM02-003 | FEAT-PD-02, FEAT-PD-05 | FR-004, BR-02 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM02-004 | FEAT-PD-04, FEAT-IV-02 | FR-002, FR-003, BR-01, BR-03 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM02-005 | FEAT-PD-07 | FR-007, BR-03 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM02-006 | FEAT-PD-06 | FR-005, FR-006, BR-03 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM02-007 | — | — | Non-requirement — fase FUTURE | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM02-008 | — | FR-079 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM02-009 | — | FR-080 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM02-010 | FEAT-PD-02 | FR-023 | A-02 §19 | DEMO OPTIONAL | PARTIAL |  |
| INV-DOM02-011 | — | — | Non-requirement — fase pasca-rilis | POST-LAUNCH | PARTIAL | tanpa FEAT historis |
| INV-DOM02-012 | — | — | Non-requirement — fase FUTURE (GA | FUTURE | PARTIAL | tanpa FEAT historis |
| INV-DOM03-001 | FEAT-PD-05 | FR-004 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM03-002 | — | FR-081 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM03-003 | — | FR-082 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM03-004 | FEAT-PD-09 | FR-008, BR-06 | A-02 §19 | PRODUCTION CONDITIONAL | PARTIAL |  |
| INV-DOM03-005 | FEAT-PD-12, FEAT-CS-03 | FR-011, FR-012, BR-07 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | CONFLICT | multi-FEAT |
| INV-DOM03-006 | — | FR-083 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM03-007 | — | FR-079 | B-02: ID baru | PRODUCTION CONDITIONAL | CONFLICT | tanpa FEAT historis |
| INV-DOM03-008 | — | — | Non-requirement — fase FUTURE (DR | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM03-009 | FEAT-PD-08 | FR-008, BR-05 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM03-010 | — | BR-04 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM03-011 | FEAT-PD-10 | FR-008 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM03-012 | FEAT-DB-04, FEAT-PD-11 | FR-009, FR-010, BR-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM03-013 | — | BR-21 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM03-014 | — | BR-07 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM04-001 | FEAT-SP-01 | FR-013 | A-02 §19 | DEMO OPTIONAL | PARTIAL |  |
| INV-DOM04-002 | FEAT-SP-02 | FR-013 | A-02 §19 | DEMO OPTIONAL | PARTIAL |  |
| INV-DOM04-003 | FEAT-SP-03, FEAT-SP-04 | FR-015, FR-054, BR-04 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM04-004 | — | FR-062 | B-02: perluasan | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM05-001 | — | FR-084 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM05-002 | FEAT-SP-05, FEAT-SP-06, FEAT-SP-12 | FR-014, FR-055, BR-08, NFR-02 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM05-003 | FEAT-SP-08, FEAT-SP-09, FEAT-SP-10 | FR-017, FR-018, BR-09 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM05-004 | FEAT-SP-06 | FR-085 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM05-005 | — | FR-085 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM05-006 | — | FR-086 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM05-007 | — | — | Non-requirement — fase FUTURE; V2 | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM05-008 | — | FR-087 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM05-009 | FEAT-SP-11 | FR-062 | B-02: perluasan | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM06-001 | FEAT-IV-01 | FR-003, FR-019, NFR-02 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM06-002 | FEAT-IV-05, FEAT-IV-06, FEAT-RP-04 | FR-019 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM06-003 | FEAT-IV-04, FEAT-IV-06, FEAT-IV-07 | FR-022, BR-10 | A-02 §19 | DEMO OPTIONAL | IMPLEMENTED VERIFIED | multi-FEAT |
| INV-DOM06-004 | FEAT-DB-05 | FR-088 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM06-005 | — | BR-20 | B-02: ID baru | PENDING DECISION | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM06-006 | FEAT-DB-06, FEAT-SP-07, FEAT-IV-08 | FR-016, FR-053 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM06-007 | FEAT-IV-03 | FR-020 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM06-008 | — | FR-020 | B-02: perluasan | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM06-009 | FEAT-IV-03 | FR-021, BR-10 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM06-010 | — | FR-089 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM06-011 | — | — | Non-requirement — orphan: belum a | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM07-001 | — | — | Non-requirement — fase FUTURE (DO | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM07-002 | — | — | Non-requirement — fase FUTURE (DO | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM07-003 | — | — | Non-requirement — fase FUTURE (DO | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM07-004 | — | — | Non-requirement — fase FUTURE (DO | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM07-005 | — | — | Non-requirement — fase FUTURE (DO | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM07-006 | — | CT-02 | A-02 §19 | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM08-001 | — | FR-031 | B-02: perluasan | DEMO REQUIRED | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM08-002 | FEAT-CS-01 | FR-023, FR-024 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM08-003 | FEAT-CS-02 | FR-003 | B-02: perluasan | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM08-004 | — | FR-025 | B-02: perluasan | DEMO REQUIRED | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM08-005 | — | FR-034 | B-02: perluasan | PRODUCTION CONDITIONAL | CONFLICT | tanpa FEAT historis |
| INV-DOM08-006 | — | FR-025 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | CONFLICT | tanpa FEAT historis |
| INV-DOM08-007 | FEAT-CS-04 | FR-025 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM08-008 | FEAT-CS-05 | FR-026, BR-11 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM08-009 | — | FR-090 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM08-010 | FEAT-CS-06 | FR-027, BR-11 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM08-011 | FEAT-CS-08, FEAT-CS-09 | FR-035 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM08-012 | — | FR-091 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM08-013 | FEAT-CS-07 | FR-028, BR-12 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM08-014 | — | FR-026, FR-027, BR-11 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM08-015 | — | NFR-02 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM08-016 | FEAT-CS-12 | FR-033 | A-02 §19 | DEMO OPTIONAL | IMPLEMENTED VERIFIED |  |
| INV-DOM08-017 | — | FR-087 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM08-018 | FEAT-CS-10, FEAT-CS-11 | FR-030 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM09-001 | FEAT-CS-13 | FR-050, BR-19 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM09-002 | FEAT-CS-13 | FR-092 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM09-003 | — | FR-093 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM09-004 | — | BR-19 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM09-005 | FEAT-CS-13 | FR-050, BR-19 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM10-001 | FEAT-MB-01, FEAT-MB-02 | FR-034 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM10-002 | FEAT-MB-03 | FR-056 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM10-003 | FEAT-MB-10 | FR-034, BR-14 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM10-004 | FEAT-CS-08, FEAT-MB-07 | FR-035, BR-15 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM10-005 | FEAT-MB-08, FEAT-MB-12 | FR-036, FR-037, BR-16 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM10-006 | FEAT-MB-09, FEAT-MB-11, FEAT-RP-06 | FR-057, FR-058 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM10-007 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, | FR-038, FR-039, BR-15 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM10-008 | — | — | Non-requirement — DEFERRED ACTIVA | FUTURE | CONFLICT | tanpa FEAT historis |
| INV-DOM11-001 | FEAT-FN-01, FEAT-FN-03 | FR-059 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM11-002 | FEAT-FN-02, FEAT-FN-04 | FR-040, BR-17 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM11-003 | — | FR-094 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM11-004 | FEAT-MB-10 | FR-058 | B-02: perluasan | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM11-005 | FEAT-FN-04 | FR-036 | B-02: perluasan | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM11-006 | FEAT-FN-06 | FR-095 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM11-007 | — | FR-095 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM11-008 | — | — | Non-requirement — fase FUTURE; ko | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM11-009 | — | FR-096 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM12-001 | FEAT-FN-05 | FR-031, FR-060, BR-13, CT-01 | A-02 §19 | PENDING DECISION | IMPLEMENTED VERIFIED |  |
| INV-DOM12-002 | FEAT-FN-06, FEAT-FN-07, FEAT-FN-08 | FR-032, FR-041, FR-061, BR-17 | A-02 §19 | PENDING DECISION | PARTIAL | multi-FEAT |
| INV-DOM12-003 | FEAT-FN-07, FEAT-FN-08 | FR-032, BR-13 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM12-004 | FEAT-FN-09 | FR-041 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM12-005 | — | FR-031, BR-13 | A-02 §19 | DEMO OPTIONAL | PARTIAL | tanpa FEAT historis |
| INV-DOM12-006 | — | FR-097 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM13-001 | FEAT-DB-01, FEAT-DB-02, FEAT-DB-03 | FR-045, FR-051 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM13-002 | FEAT-DB-01, FEAT-RP-01 | FR-049 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | multi-FEAT |
| INV-DOM13-003 | FEAT-RP-05 | FR-063 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM13-004 | FEAT-RP-03 | FR-062 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM13-005 | — | FR-098 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM13-006 | — | FR-099 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM13-007 | FEAT-MB-11, FEAT-RP-07 | FR-058, FR-065 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM13-008 | FEAT-RP-09 | FR-100 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM13-009 | — | FR-101 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM13-010 | — | FR-102 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM13-011 | FEAT-RP-04 | FR-103 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM13-012 | FEAT-DB-07 | FR-046 | A-02 §19 | PRODUCTION CONDITIONAL | PARTIAL |  |
| INV-DOM13-013 | — | FR-066 | B-02: perluasan | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM13-014 | — | FR-104 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM13-015 | FEAT-DB-03, FEAT-RP-02 | FR-052 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM13-016 | FEAT-RP-08 | FR-105 | B-02: ID baru | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM13-017 | FEAT-RP-06 | FR-064 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM14-001 | — | — | Non-requirement — PENDING DECISIO | PENDING DECISION | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM14-002 | — | — | Non-requirement — PENDING DECISIO | PENDING DECISION | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM14-003 | — | — | Non-requirement — fase FUTURE | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM14-004 | — | — | Non-requirement — fase FUTURE | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM14-005 | — | — | Non-requirement — fase FUTURE | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM15-001 | FEAT-SP-05 | DM-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM15-002 | FEAT-SE-04 | FR-068, DM-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM15-003 | — | FR-030 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM15-004 | — | — | Non-requirement — fase FUTURE (GA | FUTURE | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM15-005 | — | DM-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM15-006 | FEAT-CS-10, FEAT-SE-02, FEAT-SE-03 | FR-029, FR-067 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM15-007 | — | FR-106 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM15-008 | — | NFR-10 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM15-009 | — | NFR-02 | B-02: perluasan | PRODUCTION DAY-ONE REQUIRED | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM15-010 | — | NFR-08 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM16-001 | — | FR-087 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM16-002 | — | NFR-11 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM16-003 | — | FR-087 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM16-004 | — | NFR-02 | B-02: perluasan | PRODUCTION DAY-ONE REQUIRED | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM16-005 | — | NFR-01, NFR-02, CT-01 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED | tanpa FEAT historis |
| INV-DOM16-006 | — | NFR-12 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM16-007 | FEAT-SE-07 | NFR-06 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM16-008 | FEAT-ON-08 | FR-074 | A-02 §19 | COMMERCIAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM16-009 | FEAT-SE-08 | NFR-06, DM-04 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM16-010 | FEAT-SE-08 | FR-107 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM16-011 | — | NFR-07 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM16-012 | — | NFR-13 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM17-001 | FEAT-RP-11 | NFR-01, NFR-04 | A-02 §19 | PRODUCTION CONDITIONAL | PARTIAL |  |
| INV-DOM17-002 | FEAT-RP-11, FEAT-SE-05 | FR-047 | A-02 §19 | PRODUCTION CONDITIONAL | PARTIAL | multi-FEAT |
| INV-DOM17-003 | FEAT-RP-10 | FR-066 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | CONFLICT |  |
| INV-DOM17-004 | FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, | FR-047, FR-048, FR-070, FR-071, FR-072 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED | multi-FEAT |
| INV-DOM17-005 | FEAT-ON-06 | NFR-04 | A-02 §19 | PRODUCTION CONDITIONAL | PARTIAL |  |
| INV-DOM17-006 | FEAT-SE-05 | CT-04 | A-02 §19 | PRODUCTION CONDITIONAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM17-007 | — | NFR-04 | B-02: perluasan | PRODUCTION CONDITIONAL | PARTIAL | tanpa FEAT historis |
| INV-DOM17-008 | FEAT-ON-07 | FR-073 | A-02 §19 | COMMERCIAL | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM17-009 | — | CT-03 | A-02 §19 | PRODUCTION CONDITIONAL | UNKNOWN | tanpa FEAT historis |
| INV-DOM17-010 | — | — | Non-requirement — kandidat komers | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM17-011 | FEAT-ON-09 | FR-075 | A-02 §19 | FUTURE | NOT IMPLEMENTED CONFIRMED |  |
| INV-DOM17-012 | — | CT-04 | A-02 §19 | FUTURE | NOT APPLICABLE | tanpa FEAT historis |
| INV-DOM18-001 | — | DM-01 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM18-002 | — | DM-02, DM-06 | A-02 §19 + B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM18-003 | — | DM-02, DM-03 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM18-004 | — | DM-02, DM-06 | A-02 §19 + B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM18-005 | — | DM-03, DM-06 | A-02 §19 + B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM18-006 | — | DM-04 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM18-007 | — | DM-04, CT-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM18-008 | FEAT-SE-09 | NFR-05 | A-02 §19 | DEMO REQUIRED | IMPLEMENTED VERIFIED |  |
| INV-DOM19-001 | — | NFR-07 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-002 | — | NFR-10 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-003 | — | NFR-14 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-004 | — | NFR-09 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-005 | — | NFR-07, DM-05, CT-02 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PLANNED | tanpa FEAT historis |
| INV-DOM19-006 | — | NFR-14 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-007 | — | NFR-14 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-008 | — | NFR-14 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM19-009 | — | CT-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PLANNED | tanpa FEAT historis |
| INV-DOM20-001 | — | FR-108 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM20-002 | FEAT-SE-06 | FR-069 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL |  |
| INV-DOM20-003 | — | NFR-03 | A-02 §19 | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM20-004 | — | — | Non-requirement — fase pasca-rilis | POST-LAUNCH | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM20-005 | — | — | Non-requirement — kandidat komers | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM20-006 | — | — | Non-requirement — kandidat komers | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM20-007 | — | — | Non-requirement — kandidat komers | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM20-008 | — | NFR-07 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM20-009 | — | — | Non-requirement — prosedur berizi | COMMERCIAL | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |
| INV-DOM20-010 | — | FR-110 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM20-011 | — | CT-03 | A-02 §19 | COMMERCIAL | UNKNOWN | tanpa FEAT historis |
| INV-DOM20-012 | — | FR-109 | B-02: ID baru | PRODUCTION DAY-ONE REQUIRED | CONFLICT | tanpa FEAT historis |
| INV-DOM20-013 | — | CT-05 | A-02 §19 | PRODUCTION DAY-ONE REQUIRED | PARTIAL | tanpa FEAT historis |
| INV-DOM20-014 | — | — | Non-requirement — fase pasca-rilis | POST-LAUNCH | NOT IMPLEMENTED CONFIRMED | tanpa FEAT historis |

Ringkasan: 201 INV tercakup; 111 di antaranya tidak memiliki FEAT historis dan tetap berdisposisi A-04. Tidak ada orphan tanpa penjelasan.

## 13. GAP and Decision Mapping

Gap tetap terbuka sampai ada bukti remediasi; revisi dokumentasi tidak menutup gap dan tidak menyetujui aturan bisnis. `GAP-V2-001` (harga UI/backend), `GAP-V2-004` (shutdown), `GAP-V2-012` (BCP/DRP), dan `GAP-083` (race ekspor Excel) dipertahankan terbuka. Baris di bawah menggabungkan gap historis A-03, gap V2, dan keputusan `DR-V2`/`BIZ` yang disebut pada kartu fitur v0.1.1 serta register A-04.

| ID | Dampak ke FEAT | Status | Rujukan |
| --- | --- | --- | --- |
| GAP-V2-001 | FEAT-PD-05/08..12, FEAT-CS-03 | Konflik harga UI/backend; regresi wajib | DR-V2-004; AC-B02-04 |
| GAP-V2-004 | FEAT-SE-07/08 | Penutupan aplikasi tanpa close guard; kritis | FR-109; DR-V2-006 |
| GAP-V2-012 | FEAT-SE-07/08, ADD-024/025 | BCP/DRP, restore, teknisi cadangan; blokir produksi | DR-V2-024; NFR-13 |
| GAP-083 | FEAT-RP-10 | Race TOCTOU ekspor Excel; terbuka | DR-V2-007 |
| GAP-V2-005 | FEAT-SE-01, ADD-017/022 | SYSTEM_ADMIN dan recovery belum ada | DR-V2-019/020 |
| GAP-V2-006 | ADD-023 | Autentikasi Developer Portal terpisah | COMMERCIAL |
| GAP-V2-011 | FEAT-RP-11, FEAT-ON-06 | Error permanen menyumbat antrean Sheets | DR-V2-030; AC-B02-14 |
| GAP-V2-013 | FEAT-SE-02/03 | Identitas toko hardcoded; label stiker fase lanjutan | B-02 §13 |
| GAP-V2-014 | FEAT-CS-12, ADD-001 | Draft keranjang hanya di memori React | DR-V2-025 |
| GAP-V2-015 | FEAT-CS-13 | Rate limiter login reset saat restart | NFR-03 |
| GAP-V2-016A/B | FEAT-RP-05, DOM-14 | Pareto vs multi-outlet dipisahkan | REV-A03-02 |

## 14. Deferred Features

Fitur `Deferred` dari kartu v0.1.1 dipertahankan dengan histori dan alasannya; tidak dihapus karena digabung atau ditunda. `INV` berdisposisi `FUTURE`, `COMMERCIAL`, atau `PENDING DECISION` yang tidak memiliki `FEAT` khusus juga dicantumkan sebagai cakupan tanpa fitur, agar tidak menjadi orphan tanpa disposisi.

| FEAT / ID | Alasan penundaan | Disposisi A-04 | Syarat aktivasi | Histori |
| --- | --- | --- | --- | --- |
| FEAT-CS-13 | Kartu v0.1.1 menandai Deferred | PRODUCTION CONDITIONAL | Persetujuan aturan bisnis terkait | ID dan nama sumber dipertahankan; tidak dihapus |
| FEAT-FN-05 | Disposisi rilis A-04 menunda aktivasi | PENDING DECISION | Keputusan pengelola | ID dan nama sumber dipertahankan; tidak dihapus |
| FEAT-FN-07 | Disposisi rilis A-04 menunda aktivasi | PENDING DECISION | Keputusan pengelola | ID dan nama sumber dipertahankan; tidak dihapus |
| FEAT-FN-08 | Disposisi rilis A-04 menunda aktivasi | PENDING DECISION | Keputusan pengelola | ID dan nama sumber dipertahankan; tidak dihapus |
| FEAT-ON-07 | Kartu v0.1.1 menandai Deferred | COMMERCIAL | Gate komersial (ToS/kuota/biaya) | ID dan nama sumber dipertahankan; tidak dihapus |
| FEAT-ON-08 | Kartu v0.1.1 menandai Deferred | COMMERCIAL | Gate komersial (ToS/kuota/biaya) | ID dan nama sumber dipertahankan; tidak dihapus |
| FEAT-ON-09 | Kartu v0.1.1 menandai Deferred | FUTURE | Tidak diaktifkan pada rilis ini | ID dan nama sumber dipertahankan; tidak dihapus |

Cakupan tanpa FEAT khusus (tetap berdisposisi): INV-DOM01-012, INV-DOM02-007, INV-DOM02-012, INV-DOM03-008, INV-DOM05-007, INV-DOM06-005, INV-DOM07-001, INV-DOM07-002, INV-DOM07-003, INV-DOM07-004, INV-DOM07-005, INV-DOM07-006, INV-DOM10-008, INV-DOM11-008, INV-DOM14-001, INV-DOM14-002, INV-DOM14-003, INV-DOM14-004, INV-DOM14-005, INV-DOM15-004, INV-DOM17-010, INV-DOM17-012, INV-DOM20-003, INV-DOM20-005, INV-DOM20-006, INV-DOM20-007, INV-DOM20-009, INV-DOM20-011. Tidak dijadikan orphan; lihat B-02 §11 dan §14.

## 15. Open Questions

Pertanyaan berikut berasal dari kolom "Aturan bisnis / pertanyaan pending" pada 103 kartu v0.1.1 dan register B-02 §15. Seluruhnya `PENDING VALIDATION`; draf ini tidak menjawabnya dan tidak menganggap rekomendasi sebagai keputusan.

| ID | Pertanyaan (sumber) | FEAT sumber | Pemilik usulan | Status |
| --- | --- | --- | --- | --- |
| Q-B03-01 | Alokasi dapat ditambah siapa dan kapan? | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB | Koordinator | PENDING VALIDATION |
| Q-B03-02 | Ambang, penerima dan waktu pengingat? | FEAT-DB-04, FEAT-PD-11 | Koordinator | PENDING VALIDATION |
| Q-B03-03 | Apakah dibutuhkan pada fase berikutnya? | FEAT-ON-01, FEAT-ON-02, FEAT-ON-09 | Koordinator | PENDING VALIDATION |
| Q-B03-04 | Apakah perlu approval tambahan? | FEAT-DB-04, FEAT-PD-11, FEAT-SE-06 | Koordinator | PENDING VALIDATION |
| Q-B03-05 | Apakah scan juga digunakan di gudang? | FEAT-PD-01, FEAT-PD-02, FEAT-SP-05, FEAT-CS | Koordinator | PENDING VALIDATION |
| Q-B03-06 | Aset resmi, ukuran dan format? | FEAT-CS-10, FEAT-SE-02, FEAT-SE-03 | Koordinator | PENDING VALIDATION |
| Q-B03-07 | Barang wajib batch dan metode pengeluaran? | FEAT-DB-06, FEAT-SP-07, FEAT-IV-08 | Koordinator | PENDING VALIDATION |
| Q-B03-08 | Barcode tiap unit/varian? | FEAT-PD-02, FEAT-PD-05 | Koordinator | PENDING VALIDATION |
| Q-B03-09 | Barcode unik atau pilihan manual? | FEAT-PD-05, FEAT-CS-02 | Koordinator | PENDING VALIDATION |
| Q-B03-10 | Batas nominal/persen, approval? | FEAT-PD-12, FEAT-CS-03 | Koordinator | PENDING VALIDATION |
| Q-B03-11 | Batas pemakaian aktual? | FEAT-ON-07, FEAT-ON-08, FEAT-ON-09 | Koordinator | PENDING VALIDATION |
| Q-B03-12 | Batch, supplier ganda, retur penerimaan? | FEAT-DB-06, FEAT-SP-02, FEAT-SP-05, FEAT-SP | Pengelola | PENDING VALIDATION |
| Q-B03-13 | Berapa PCS per dus/paket? | FEAT-PD-04, FEAT-IV-02 | Koordinator | PENDING VALIDATION |
| Q-B03-14 | Bukti merchant dan kegagalan jaringan? | FEAT-CS-05 | Koordinator | PENDING VALIDATION |
| Q-B03-15 | Bukti merchant/EDC dan biaya? | FEAT-CS-05, FEAT-CS-06 | Pengelola | PENDING VALIDATION |
| Q-B03-16 | Bukti, jenis kartu, biaya dan rekonsiliasi? | FEAT-CS-06 | Pengelola | PENDING VALIDATION |
| Q-B03-17 | Carry-over, reset, prorata? | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-RP | Koordinator | PENDING VALIDATION |
| Q-B03-18 | Cicilan, kanal, alokasi ke tagihan? | FEAT-MB-08, FEAT-MB-09, FEAT-MB-11, FEAT-RP | Koordinator | PENDING VALIDATION |
| Q-B03-19 | Dampak bahan/biaya tambahan pada stok? | FEAT-PD-07, FEAT-CS-02 | Pengelola | PENDING VALIDATION |
| Q-B03-20 | Dataset, frekuensi, kuota, histori? | FEAT-RP-11, FEAT-SE-05, FEAT-ON-01, FEAT-ON | Koordinator | PENDING VALIDATION |
| Q-B03-21 | Definisi departemen dan kategori? | FEAT-PD-01, FEAT-PD-03, FEAT-SP-01, FEAT-IV | Koordinator | PENDING VALIDATION |
| Q-B03-22 | Detail keuangan dan data pribadi yang boleh terlihat? | FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON | Koordinator | PENDING VALIDATION |
| Q-B03-23 | Dosen/karyawan, identifikasi dan limit? | FEAT-CS-08, FEAT-MB-01, FEAT-MB-02, FEAT-MB | Koordinator | PENDING VALIDATION |
| Q-B03-24 | Filter dan akses Kru Stok? | FEAT-DB-05, FEAT-IV-01, FEAT-IV-05, FEAT-IV | Koordinator | PENDING VALIDATION |
| Q-B03-25 | Filter supplier/departemen diperlukan? | FEAT-DB-01, FEAT-DB-02, FEAT-RP-01, FEAT-RP | Koordinator | PENDING VALIDATION |
| Q-B03-26 | Format asli, modal, selisih, metode rilis? | FEAT-FN-01, FEAT-FN-06, FEAT-FN-07, FEAT-FN | Koordinator | PENDING VALIDATION |
| Q-B03-27 | Format, nomor, akses, retensi? | FEAT-SP-08, FEAT-SP-09, FEAT-FN-04 | Koordinator | PENDING VALIDATION |
| Q-B03-28 | Harga termasuk pajak/ongkir? | FEAT-SP-03, FEAT-SP-04, FEAT-SP-06, FEAT-SP | Pengelola | PENDING VALIDATION |
| Q-B03-29 | Identifier teknis, perangkat, approval? | FEAT-SE-01 | Koordinator | PENDING VALIDATION |
| Q-B03-30 | Identitas PT/supplier dan SKU pemasok? | FEAT-SP-01, FEAT-SP-02 | Koordinator | PENDING VALIDATION |
| Q-B03-31 | Indikator final dan periode? | FEAT-DB-01, FEAT-DB-02, FEAT-DB-05, FEAT-RP | Koordinator | PENDING VALIDATION |
| Q-B03-32 | Izin cetak ulang dan model printer? | FEAT-CS-10, FEAT-CS-11, FEAT-SE-04 | Koordinator | PENDING VALIDATION |
| Q-B03-33 | Jadwal, media, RPO/RTO? | FEAT-SE-07, FEAT-SE-08, FEAT-ON-08 | Koordinator | PENDING VALIDATION |
| Q-B03-34 | Jadwal, pembekuan stok, transaksi berjalan? | FEAT-IV-03 | Koordinator | PENDING VALIDATION |
| Q-B03-35 | Jatuh tempo, limit dan otorisasi? | FEAT-CS-08, FEAT-MB-07, FEAT-MB-09, FEAT-MB | Koordinator | PENDING VALIDATION |
| Q-B03-36 | Kartu dan platform mana? | FEAT-DB-07 | Koordinator | PENDING VALIDATION |
| Q-B03-37 | Kasir bantu stok, admin takeover, profil online? | FEAT-FN-03, FEAT-SE-01 | Koordinator | PENDING VALIDATION |
| Q-B03-38 | Kebijakan stok negatif dan izin Kru Stok? | FEAT-IV-04, FEAT-IV-06, FEAT-IV-07, FEAT-RP | Koordinator | PENDING VALIDATION |
| Q-B03-39 | Kembalian dan kegagalan sebagian? | FEAT-CS-07 | Koordinator | PENDING VALIDATION |
| Q-B03-40 | Kembalian, pembatalan sebagian dan pemulihan? | FEAT-CS-07 | Koordinator | PENDING VALIDATION |
| Q-B03-41 | Kolom informasi apa yang dibutuhkan? | FEAT-PD-02 | Koordinator | PENDING VALIDATION |
| Q-B03-42 | Komponen atau stok paket mandiri? | FEAT-PD-06 | Koordinator | PENDING VALIDATION |
| Q-B03-43 | Komposisi dan biaya layanan? | FEAT-PD-06, FEAT-PD-07, FEAT-CS-02 | Pengelola | PENDING VALIDATION |
| Q-B03-44 | Kumulasi diskon dan pembulatan? | FEAT-PD-12, FEAT-CS-03 | Koordinator | PENDING VALIDATION |
| Q-B03-45 | Limit, jatuh tempo, pengecualian? | FEAT-CS-08, FEAT-MB-01, FEAT-MB-02, FEAT-MB | Koordinator | PENDING VALIDATION |
| Q-B03-46 | Matriks hak akses dan kasir membantu penerimaan? | FEAT-DB-07, FEAT-SP-12, FEAT-CS-11, FEAT-FN | Koordinator | PENDING VALIDATION |
| Q-B03-47 | Metode biaya dan pajak? | FEAT-DB-03, FEAT-PD-08, FEAT-PD-09, FEAT-PD | Pengelola | PENDING VALIDATION |
| Q-B03-48 | Modal awal dan alih shift? | FEAT-FN-05 | Koordinator | PENDING VALIDATION |
| Q-B03-49 | Modal, selisih, approval, faktur? | FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN | Koordinator | PENDING VALIDATION |
| Q-B03-50 | Model, driver dan spesifikasi? | FEAT-SE-04 | Koordinator | PENDING VALIDATION |
| Q-B03-51 | Otoritas, bukti, pembayaran parsial? | FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN | Koordinator | PENDING VALIDATION |
| Q-B03-52 | Override dan pergantian kasir? | FEAT-CS-04, FEAT-FN-05, FEAT-FN-08 | Koordinator | PENDING VALIDATION |
| Q-B03-53 | Paket gabungan atau kemasan? | FEAT-PD-06 | Koordinator | PENDING VALIDATION |
| Q-B03-54 | Penagihan 23/penggajian 25 benar? siapa verifikasi? | FEAT-MB-12, FEAT-RP-07 | Koordinator | PENDING VALIDATION |
| Q-B03-55 | Perlu rilis awal? | FEAT-CS-13 | Koordinator | PENDING VALIDATION |
| Q-B03-56 | Prosedur deployment dan akun tujuan? | FEAT-RP-11, FEAT-SE-05, FEAT-SE-09 | Koordinator | PENDING VALIDATION |
| Q-B03-57 | Prosedur insiden pembayaran berhasil tetapi commit gagal? | FEAT-CS-12 | Koordinator | PENDING VALIDATION |
| Q-B03-58 | QRIS merchant punya konektivitas terpisah? | FEAT-CS-01, FEAT-RP-10 | Koordinator | PENDING VALIDATION |
| Q-B03-59 | Rasio, pecahan dan pembulatan? | FEAT-IV-02 | Koordinator | PENDING VALIDATION |
| Q-B03-60 | Retensi, akses laporan, kebijakan akun? | FEAT-SP-10, FEAT-IV-06, FEAT-SE-06, FEAT-SE | Koordinator | PENDING VALIDATION |
| Q-B03-61 | Rumus setoran dan format fisik? | FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN | Pengelola | PENDING VALIDATION |
| Q-B03-62 | Satuan yang diperlukan? | FEAT-PD-04, FEAT-CS-02 | Koordinator | PENDING VALIDATION |
| Q-B03-63 | Siapa input dan lihat? | FEAT-SP-08, FEAT-SP-09, FEAT-FN-04 | Koordinator | PENDING VALIDATION |
| Q-B03-64 | Siapa memberi diskon dan batasnya? | FEAT-PD-12, FEAT-CS-03 | Koordinator | PENDING VALIDATION |
| Q-B03-65 | Siapa menyetujui dan menangani selisih? | FEAT-IV-03 | Koordinator | PENDING VALIDATION |
| Q-B03-66 | Skenario pemulihan tiap metode baru? | FEAT-SP-06, FEAT-IV-04, FEAT-IV-05, FEAT-CS | Koordinator | PENDING VALIDATION |
| Q-B03-67 | SLA, frekuensi dan rekonsiliasi? | FEAT-RP-11, FEAT-SE-05, FEAT-ON-06, FEAT-ON | Koordinator | PENDING VALIDATION |
| Q-B03-68 | SOP pemeriksaan, selisih dan peran kasir? | FEAT-SP-01, FEAT-SP-05, FEAT-SP-06, FEAT-SP | Koordinator | PENDING VALIDATION |
| Q-B03-69 | SOP reset sandi dan akun awal? | FEAT-SE-01, FEAT-SE-10 | Koordinator | PENDING VALIDATION |
| Q-B03-70 | SOP uang kembalian dan stok? | FEAT-CS-01, FEAT-CS-04 | Koordinator | PENDING VALIDATION |
| Q-B03-71 | Spesifikasi dan ambang waktu? | FEAT-SE-04 | Koordinator | PENDING VALIDATION |
| Q-B03-72 | Status perpajakan dan perlakuan faktur? | FEAT-DB-03, FEAT-PD-09, FEAT-PD-10, FEAT-SP | Pengelola | PENDING VALIDATION |
| Q-B03-73 | Stok berjalan, stok negatif? | FEAT-IV-03, FEAT-IV-04, FEAT-IV-07 | Koordinator | PENDING VALIDATION |
| Q-B03-74 | Sumber, besaran, waktu dan jenis alokasi? | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB | Koordinator | PENDING VALIDATION |
| Q-B03-75 | Tanggal 23/25, otoritas dan bukti? | FEAT-MB-08, FEAT-MB-12 | Koordinator | PENDING VALIDATION |
| Q-B03-76 | Target persentase, pembulatan? | FEAT-DB-03, FEAT-PD-08, FEAT-PD-10, FEAT-PD | Koordinator | PENDING VALIDATION |
| Q-B03-77 | Ukuran, penyimpanan, retensi? | FEAT-SP-10 | Koordinator | PENDING VALIDATION |
| Q-B03-78 | Wajib rilis atau ditunda? | FEAT-CS-13 | Koordinator | PENDING VALIDATION |
| Q-B03-79 | Waktu henti dan penanggung jawab? | FEAT-SE-08 | Koordinator | PENDING VALIDATION |
| Q-B03-80 | Weighted average atau metode lain? | FEAT-DB-03, FEAT-PD-08, FEAT-PD-10, FEAT-SP | Koordinator | PENDING VALIDATION |

## 16. Quality Gate

### 16.1 Acceptance criteria paket B-03

| ID | Kriteria | Expected | Actual / evidence | Status |
| --- | --- | --- | --- | --- |
| B-03-AC-01 | 103 FEAT dan 201 INV terlacak tanpa penggantian ID diam-diam. | 103 baris register; 103 crosswalk; 201 INV di §12. | §3/§11/§12 masing-masing 103 baris dengan urutan identik; §12.1 201 INV, 0 hilang; 103 `FEAT` sumber = 103 draf = 103 kartu v0.1.1. | PASS |
| B-03-AC-02 | Seluruh feature memiliki aktor, alur gagal, AC dan status aktual/kandidat terpisah. | Kolom lengkap di §4. | §4: 103 baris berisi aktor/UI (103/103 field kartu), alur gagal kandidat, AC awal sumber, status A-03, dan target A-04; state matrix §6 sembilan state. | PASS |
| B-03-AC-03 | Menu tidak dianggap bukti RBAC; role aktual dan target berbeda. | §5 memisahkan keduanya dan merujuk B-08. | §5.1 memisahkan `ADMIN`/`CASHIER` aktual (`AUD-004/005`) dari `STOCK_CREW`, `SYSTEM_ADMIN`, dan profil online target; §5.2 tujuh actor; catatan eksplisit "menu bukan bukti RBAC". | PASS |
| B-03-AC-04 | Promo/poin konflik, pending payment dan recovery ditandai. | §6 `pending`, §7.3 promo, §9 recovery. | State `pending` dan `conflict` di §6; promo/`BIZ-07` di §7.3 dan §13; sembilan baris recovery §9 termasuk FR-077/107/109 wajib produksi. | PASS |
| B-03-AC-05 | ADD, hardware, Pareto, maintenance dan fitur deferred tetap tercakup. | §8, §9, §11, §14. | 30 `ADD` unik (`ADD-001`..`ADD-030`) dari A-02 §22 / A-04 §16 terpetakan eksplisit pada tabel §9.1; tujuh baris §14 (4 `FEAT` Deferred + 3 berdisposisi menunda); `DOM-14` kandidat di §4; tujuh aspek hardware di §8. | PASS |
| B-03-AC-06 | Crosswalk ke B-02 dan A-04 valid serta tidak ada orphan tanpa disposisi. | §12 103 baris; §11 103 baris; §14 orphan. | §12 memakai `INV` A-02 §20 + requirement B-02 §11 + disposisi A-04 §21; §12.1 seluruh 201 INV berdisposisi, termasuk 111 baris tanpa `FEAT` primer pada tabel 1:1 §12.1 (dibanding 73 pada pemetaan multi-`INV` A-02 §20). | PASS |

Status di atas adalah penilaian mandiri agent berdasarkan verifikasi aktual dan menunggu review koordinator. Gate dokumen ini bukan gate produksi.

### 16.2 Pemeriksaan dokumen

| ID | Pemeriksaan | Metode | Hasil aktual | Status |
| --- | --- | --- | --- | --- |
| QG-01 | Struktur 17 bagian berurutan | `node b03-verify.mjs` (struktur) | 17 heading `##` berurutan sesuai struktur minimum B-03; 15 heading `###`, 20 heading `####` (20 domain). | PASS |
| QG-02 | Tabel Markdown valid | `node b03-verify.mjs` (tabel) | 36 tabel; 0 baris dengan jumlah kolom tidak cocok; 0 tabel kosong; seluruh baris berakhir pipe; 0 baris identik berurutan. | PASS |
| QG-03 | Tautan dan anchor | `node b03-verify.mjs` (tautan) | Tujuh tautan lokal valid (termasuk ke laporan `B-03.md` dan dua anchor antardokumen); 0 tautan eksternal. | PASS |
| QG-04 | ID unik dan ketertelusuran | `node b03-verify.mjs` (ID) | 523 ID unik dari 24 namespace, seluruhnya ditemukan di sumber. `Q-B03-01..80` dan `B-03-AC-01..06` unik di kolom pertama. | PASS |
| QG-05 | Hitungan register kunci | `node b03-verify.mjs` (hitungan) | §3 103, §4 20 domain/103 FEAT, §5.2 7 actor, §6 9 state, §11 103, §12 103, §12.1 201 INV, §15 80 pertanyaan, §16.1 6 AC. | PASS |
| QG-06 | Integritas FEAT dan INV | `node b03-verify.mjs` (crosswalk) | 103 `FEAT` A-02 §20 = 103 draf = 103 kartu v0.1.1; 201 INV sumber = 201 muncul di draf; 111 `INV` tanpa `FEAT` primer di §12.1 tetap berdisposisi (73 pada pemetaan multi-`INV` A-02 §20); urutan FEAT §3/§11/§12 identik. | PASS |
| QG-07 | Penanda sisa dan gaya | `node b03-verify.mjs` (marker) | 0 placeholder hasil generator tersisa; 0 kata berulang berdekatan. | PASS |
| QG-08 | Data sensitif | `node b03-verify.mjs` (sensitif) | 0 pola kunci privat, token, email, telepon, atau kredensial. | PASS |
| QG-09 | Baseline dan kebersihan working tree | `git rev-parse HEAD`, `git rev-parse origin/master`, `git status --short`, `git diff --stat` | HEAD `01b3e0a` = `origin/master` lokal; 0 berkas terlacak berubah; perubahan hanya draf dan laporan B-03 pada branch `docs/b-03-features`. | PASS |
| QG-10 | Kecukupan bukti prasyarat | `node b03-verify.mjs` (AC paket) | Enam `B-03-AC` berisi hasil aktual dan dinilai `PASS`; prasyarat B-01/B-02 direview; tidak ada AC yang dibiarkan `NOT RUN`. | PASS |

### 16.3 Yang tidak dijalankan

- Tidak ada build, test suite, benchmark, atau audit kode baru; bukti 509/509 dan typecheck tetap historis A-03 pada SHA `09d990f`.
- Tidak ada uji printer, scanner, cash drawer, atau PC tujuan; klaim kompatibilitas hardware ditahan.
- Tidak ada uji UAT, pilot, cutover, atau persetujuan pengelola.
- `docs/product/FEATURES.md` v0.1.1 dibaca penuh sebagai sumber kartu; tidak diubah.
- Spreadsheet HAHAHA, foto observasi asli, dan notulen tidak diperiksa.

## 17. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-03 | Katalog awal pascademo: 103 kartu `FEAT`, 10 modul, klasifikasi E/H/N/D, navigasi, dan ketertelusuran requirement. | DRAFT (`HISTORICAL`, dokumen aktif) |
| 0.1.1 | 2026-12-03 | Revisi terkoordinasi: rekonsiliasi requirement, readiness, bukti, dan referensi antardokumen. | DRAFT (dokumen aktif) |
| 0.2.0-DRAFT | 2026-12-14 | Draf paket B-03: 103 `FEAT` dipertahankan, katalog 20 domain, crosswalk `FEAT`→`INV`→requirement B-02, matriks aktivasi A-04, state matrix, cakupan ADD/hardware/recovery/online, gap dan keputusan, fitur deferred, dan quality gate. | DRAFT — menunggu review koordinator |
| 0.2.1-DRAFT | 2026-12-14 | Perbaikan terarah `B-03-AC-05`: menambahkan subbagian §9.1 yang memetakan seluruh 30 `ADD` unik (`ADD-001`..`ADD-030`) secara eksplisit beserta `INV`, `DR-V2`, target rilis A-04, dan status. | DRAFT — menunggu review koordinator |
