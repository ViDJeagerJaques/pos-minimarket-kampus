# FEATURES — SAM Mart POS

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Document | Feature Catalog |
| Project | SAM Mart POS |
| Version | 0.1.1 |
| Status | DRAFT — review internal dan validasi pengelola |
| Last Updated | 2026-12-03 |
| Owner | Project Coordinator |
| Target Location | `docs/product/FEATURES.md` |
| Baseline | PROJECT-CONTEXT.md v0.1.1; REQUIREMENTS.md v0.1.1 |
| Snapshot repository | `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` |

ID FEAT tetap stabil; jangan mendaur ulang ID atau mengganti FR/BR/NFR/DM/CT maupun POS-* existing. Dokumen ini tidak mengesahkan perubahan kode atau cakupan rilis.

## 2. Purpose and Scope

Katalog menerjemahkan register kebutuhan pascademo menjadi fitur, lokasi UI, dan kriteria penerimaan awal. Sepuluh modul merupakan cakupan target, bukan daftar fitur wajib go-live. Satu PC kasir dan dua shift berurutan tetap baseline. Tiga role desktop bukan tiga perangkat; topologi Admin dan Kru Stok belum divalidasi. SQLite lokal tetap sumber utama. Manajer dan Owner hanya profil monitoring online read-only. Tidak ada asumsi LAN, multi-PC sync, API bank otomatis atau akses langsung database dari internet.

Sumber lokal dibaca langsung: PROJECT-CONTEXT.md v0.1.1 dan REQUIREMENTS.md v0.1.1. Dokumen produk, desain, navigasi, komponen dan CSS diperiksa secara baca-saja pada snapshot yang ditetapkan konteks. Tidak dilakukan build, tes runtime, audit backend penuh, observasi Ritelteam, atau pemeriksaan ulang PoC Looker Studio. GLOBAL DOCUMENTATION INSTRUCTIONS tidak tersedia sebagai file terpisah yang dapat diperiksa; ketentuan eksplisit PROMPT 03 dan dokumen sumber digunakan. Notulensi demo berasal dari ringkasan koordinator.

## 3. Feature Classification

| Dimensi | Kode | Arti |
|---|---|---|
| Arah | E / Existing | Pertahankan fungsi dasar yang memiliki bukti kode atau checkpoint historis. |
| Arah | H / Enhancement | Ada fondasi existing; kemampuan target memerlukan perubahan atau validasi tambahan. |
| Arah | N / New feature | Kemampuan target baru atau belum ditemukan pada bagian yang diperiksa; bukan klaim pasti tidak ada di seluruh repo. |
| Arah | D / Deferred | Ditunda; jangan implementasikan tanpa review scope. |
| Implementasi | CODE-UI | Komponen, route atau pemanggilan data source ditemukan; bukan bukti backend lengkap, uji atau siap produksi. |
| Implementasi | PARTIAL-EVIDENCE | Bukti hanya mendukung sebagian target atau laporan historis; sisa kemampuan UNVERIFIED. |
| Implementasi | UNVERIFIED | Belum ada bukti implementasi yang cukup pada pemeriksaan ini. |
| Persetujuan | B/K/P/U | Mengikuti REQUIREMENTS: baseline / arah koordinator / pending validasi / usulan. B dan K tidak sama dengan persetujuan SOP pengelola. |
| Kesiapan | READY / CONDITIONAL / BLOCKED / DEFERRED | Sesuai REQUIREMENTS §6; bukan status tes atau produksi. |

Aktor: A = Admin, K = Kasir, S = Kru Stok, M = Manajer, O = Owner. Aktor dan lokasi UI adalah target, bukan matriks izin. P0 = kandidat core/validasi kritis, P1 = perluasan utama, P2 = lanjutan. Prioritas fitur merupakan penilaian sementara, tidak otomatis mengambil prioritas tertinggi dari dependensi keamanan. G = bukti kode target belum diperiksa atau belum ditemukan; jangan menganggap fitur tidak ada. PR59 = laporan historis PR #59, bukan hasil pengujian ulang.

## 4. Feature Overview

| Modul | ID prefix | Jumlah | Existing | Enhancement | New | Deferred |
|---|---|---:|---:|---:|---:|---:|
| Dashboard | FEAT-DB | 7 | 1 | 2 | 4 | 0 |
| Manajemen Barang | FEAT-PD | 12 | 3 | 1 | 8 | 0 |
| Supplier dan Penerimaan | FEAT-SP | 12 | 2 | 5 | 5 | 0 |
| Inventaris | FEAT-IV | 8 | 1 | 5 | 2 | 0 |
| Kasir dan Pembayaran | FEAT-CS | 13 | 5 | 2 | 5 | 1 |
| Membership | FEAT-MB | 12 | 0 | 0 | 12 | 0 |
| Keuangan Operasional | FEAT-FN | 9 | 1 | 3 | 5 | 0 |
| Laporan | FEAT-RP | 11 | 2 | 4 | 5 | 0 |
| Pengaturan dan Keamanan | FEAT-SE | 10 | 3 | 5 | 2 | 0 |
| Monitoring Online | FEAT-ON | 9 | 0 | 1 | 5 | 3 |

Total 103 fitur. Katalog memasukkan tiga fitur tambahan untuk menjaga baseline dan kebutuhan yang sudah tercatat: pemulihan checkout, retur/void/refund (deferred), serta login/ganti sandi.

## 5. Detailed Feature Catalog

Setiap kartu memuat tujuan terukur pada AC, bukti, status, aktor, lokasi, dependensi dan pertanyaan sumber. Kode persetujuan/kesiapan per requirement dipertahankan; bila ada gap, kriteria baru tetap usulan. Prioritas tidak mengubah register sumber.

### 5.1 Dashboard

#### FEAT-DB-01 — Ringkasan penjualan per periode

- **Tujuan:** Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan.
- **Requirement:** FR-045, FR-049. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Dashboard / Ringkasan.
- **Implementasi:** CODE-UI. Bukti: DashboardPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-045 B/READY; FR-049 B/READY.
- **Dependensi:** FR-019; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Indikator final dan periode?; Filter supplier/departemen diperlukan?
- **Acceptance criteria awal:** Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan.

#### FEAT-DB-02 — Jumlah dan rata-rata transaksi

- **Tujuan:** Ukur jumlah dan nilai rata-rata transaksi pada periode yang sama.
- **Requirement:** FR-045, FR-049, FR-051. Requirement target langsung: FR-051. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Dashboard / Ringkasan.
- **Implementasi:** PARTIAL-EVIDENCE. Bukti: DashboardPage. Bukti hanya untuk fondasi, bukan keseluruhan target.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-045 B/READY; FR-049 B/READY; FR-051 U/CONDITIONAL.
- **Dependensi:** FR-019; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Indikator final dan periode?; Filter supplier/departemen diperlukan?
- **Acceptance criteria awal:** Jumlah cocok dengan transaksi; rata-rata memakai denominator yang disahkan, kosong bila nol.

#### FEAT-DB-03 — Laba kotor dan margin

- **Tujuan:** Tampilkan laba kotor dan margin aktual berdasarkan HPP tervalidasi, bukan simulasi harga.
- **Requirement:** FR-008, BR-04, BR-05, BR-06, FR-052. Requirement target langsung: FR-052. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Dashboard / Profitabilitas.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED; BR-06 P/BLOCKED; FR-052 U/BLOCKED.
- **Dependensi:** BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur?
- **Acceptance criteria awal:** Nilai hanya tampil setelah HPP dan formula margin disahkan; rekonsiliasi ke laporan.

#### FEAT-DB-04 — Notifikasi perubahan harga beli

- **Tujuan:** Harga beli berubah memicu pengingat tanpa mengubah harga jual.
- **Requirement:** FR-009, FR-010. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Dashboard / Perhatian.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-009 P/CONDITIONAL; FR-010 B/READY.
- **Dependensi:** FR-015; BR-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Ambang, penerima dan waktu pengingat?; Apakah perlu approval tambahan?
- **Acceptance criteria awal:** Harga beli berubah memicu pengingat tanpa mengubah harga jual.

#### FEAT-DB-05 — Peringatan stok minimum

- **Tujuan:** Status menipis mengikuti ambang yang disahkan.
- **Requirement:** FR-045, FR-019. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Dashboard / Perhatian.
- **Implementasi:** PARTIAL-EVIDENCE. Bukti: DashboardPage StockBadge. Bukti hanya untuk fondasi, bukan keseluruhan target.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-045 B/READY; FR-019 B/READY.
- **Dependensi:** FR-019; FR-032; NFR-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Indikator final dan periode?; Filter dan akses Kru Stok?
- **Acceptance criteria awal:** Status menipis mengikuti ambang yang disahkan; fixture 5 bukan kebijakan.

#### FEAT-DB-06 — Peringatan kedaluwarsa

- **Tujuan:** Peringatkan batch yang mendekati kedaluwarsa sesuai ambang sah.
- **Requirement:** FR-016, BR-08, FR-053. Requirement target langsung: FR-053. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A S — Dashboard / Perhatian.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P2 (sementara).
- **Persetujuan / kesiapan:** FR-016 U/BLOCKED; BR-08 P/BLOCKED; FR-053 U/BLOCKED.
- **Dependensi:** BR-04; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan?
- **Acceptance criteria awal:** Batch mendekati tanggal kedaluwarsa muncul menurut ambang tervalidasi.

#### FEAT-DB-07 — Rincian dari kartu

- **Tujuan:** Klik kartu membawa filter terkait ke rincian yang diizinkan.
- **Requirement:** FR-046, FR-042. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Dashboard / Kartu.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P2 (sementara).
- **Persetujuan / kesiapan:** FR-046 U/CONDITIONAL; FR-042 B/BLOCKED.
- **Dependensi:** FR-045; FR-048; BR-18; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Kartu dan platform mana?; Matriks hak akses dan kasir membantu penerimaan?
- **Acceptance criteria awal:** Klik kartu membawa filter terkait ke rincian yang diizinkan.

### 5.2 Manajemen Barang

#### FEAT-PD-01 — Daftar dan detail barang

- **Tujuan:** Daftar dan detail konsisten dengan katalog lokal dan status aktif.
- **Requirement:** FR-001, FR-023. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Barang / Daftar.
- **Implementasi:** CODE-UI. Bukti: ProductsPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-001 B/READY; FR-023 B/READY.
- **Dependensi:** NFR-01; FR-001; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Definisi departemen dan kategori?; Apakah scan juga digunakan di gudang?
- **Acceptance criteria awal:** Daftar dan detail konsisten dengan katalog lokal dan status aktif.

#### FEAT-PD-02 — Pencarian nama dan barcode

- **Tujuan:** Barcode termasuk nol awal tetap utuh.
- **Requirement:** FR-023, FR-024, BR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S K — Barang / Pencarian.
- **Implementasi:** CODE-UI. Bukti: ProductsPage CashierPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-023 B/READY; FR-024 P/BLOCKED; BR-02 P/BLOCKED.
- **Dependensi:** FR-001; FR-023; FR-042; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Apakah scan juga digunakan di gudang?; Kolom informasi apa yang dibutuhkan?; Barcode tiap unit/varian?
- **Acceptance criteria awal:** Barcode termasuk nol awal tetap utuh; hasil tidak ambigu.

#### FEAT-PD-03 — Kategori barang

- **Tujuan:** Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas.
- **Requirement:** FR-001. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Kategori.
- **Implementasi:** CODE-UI. Bukti: ProductsPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-001 B/READY.
- **Dependensi:** NFR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Definisi departemen dan kategori?
- **Acceptance criteria awal:** Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas.

#### FEAT-PD-04 — Satuan penjualan custom

- **Tujuan:** Produk tanpa satuan tambahan tetap dapat dijual.
- **Requirement:** FR-002, BR-01. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Satuan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-002 P/BLOCKED; BR-01 P/BLOCKED.
- **Dependensi:** BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Satuan yang diperlukan?; Berapa PCS per dus/paket?
- **Acceptance criteria awal:** Produk tanpa satuan tambahan tetap dapat dijual.

#### FEAT-PD-05 — Harga per satuan

- **Tujuan:** Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan.
- **Requirement:** FR-004, BR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Satuan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-004 P/BLOCKED; BR-02 P/BLOCKED.
- **Dependensi:** FR-002; BR-02; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Barcode unik atau pilihan manual?; Barcode tiap unit/varian?
- **Acceptance criteria awal:** Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan.

#### FEAT-PD-06 — Produk paket

- **Tujuan:** Kode paket unik dan komposisi yang disahkan menentukan mutasi stok.
- **Requirement:** FR-005, FR-006, BR-03. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Paket.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-005 P/BLOCKED; FR-006 P/BLOCKED; BR-03 P/BLOCKED.
- **Dependensi:** BR-03; FR-005; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Paket gabungan atau kemasan?; Komponen atau stok paket mandiri?; Komposisi dan biaya layanan?
- **Acceptance criteria awal:** Kode paket unik dan komposisi yang disahkan menentukan mutasi stok.

#### FEAT-PD-07 — Varian penjualan

- **Tujuan:** Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan.
- **Requirement:** FR-007, BR-03. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Varian.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-007 P/BLOCKED; BR-03 P/BLOCKED.
- **Dependensi:** BR-03; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dampak bahan/biaya tambahan pada stok?; Komposisi dan biaya layanan?
- **Acceptance criteria awal:** Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan.

#### FEAT-PD-08 — Margin dan markup

- **Tujuan:** Markup terhadap biaya dibedakan dari margin terhadap harga jual.
- **Requirement:** FR-008, BR-04, BR-05. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Harga.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED.
- **Dependensi:** BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?
- **Acceptance criteria awal:** Markup terhadap biaya dibedakan dari margin terhadap harga jual.

#### FEAT-PD-09 — Perlakuan pajak

- **Tujuan:** Tidak menggunakan tarif ilustratif sebagai default produksi.
- **Requirement:** FR-008, BR-06. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Harga.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-008 P/BLOCKED; BR-06 P/BLOCKED.
- **Dependensi:** BR-04; BR-05; BR-06; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Metode biaya dan pajak?; Status perpajakan dan perlakuan faktur?
- **Acceptance criteria awal:** Tidak menggunakan tarif ilustratif sebagai default produksi; parameter tervalidasi.

#### FEAT-PD-10 — Rekomendasi harga jual

- **Tujuan:** Simulasi tidak mengubah harga sebelum disetujui.
- **Requirement:** FR-008, BR-04, BR-05, BR-06. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Harga.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED; BR-06 P/BLOCKED.
- **Dependensi:** BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur?
- **Acceptance criteria awal:** Simulasi tidak mengubah harga sebelum disetujui.

#### FEAT-PD-11 — Persetujuan perubahan harga

- **Tujuan:** Perubahan harga melalui tindakan berizin.
- **Requirement:** FR-009, FR-010, BR-05. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Barang / Review harga.
- **Implementasi:** UNVERIFIED. Bukti: ProductsPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Katalog, barcode dan harga per produk.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-009 P/CONDITIONAL; FR-010 B/READY; BR-05 P/BLOCKED.
- **Dependensi:** FR-015; BR-05; BR-04; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Ambang, penerima dan waktu pengingat?; Apakah perlu approval tambahan?; Target persentase, pembulatan?
- **Acceptance criteria awal:** Perubahan harga melalui tindakan berizin; histori penjualan tidak berubah.

#### FEAT-PD-12 — Diskon nominal dan persentase

- **Tujuan:** Jenis dan batas diskon yang sah ditolak bila melampaui izin.
- **Requirement:** FR-011, FR-012, BR-07. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Barang / Kebijakan diskon.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-011 P/BLOCKED; FR-012 P/BLOCKED; BR-07 P/BLOCKED.
- **Dependensi:** BR-07; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Siapa memberi diskon dan batasnya?; Kumulasi diskon dan pembulatan?; Batas nominal/persen, approval?
- **Acceptance criteria awal:** Jenis dan batas diskon yang sah ditolak bila melampaui izin.

### 5.3 Supplier dan Penerimaan

#### FEAT-SP-01 — Master supplier

- **Tujuan:** Supplier dapat dirujuk pada penerimaan dan produk.
- **Requirement:** FR-013, FR-014, FR-001. Requirement target diperjelas: FR-013.
- **Aktor / UI target:** A — Supplier / Master.
- **Implementasi:** CODE-UI. Bukti: ProductsPage. 
- **Arah / prioritas:** Existing / P1 (sementara).
- **Persetujuan / kesiapan:** FR-013 P/CONDITIONAL; FR-014 B/BLOCKED; FR-001 B/READY.
- **Dependensi:** FR-001; BR-08; FR-042; NFR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Identitas PT/supplier dan SKU pemasok?; SOP pemeriksaan, selisih dan peran kasir?; Definisi departemen dan kategori?
- **Acceptance criteria awal:** Supplier dapat dirujuk pada penerimaan dan produk.

#### FEAT-SP-02 — Multi-supplier produk

- **Tujuan:** Produk identik tidak diduplikasi karena pemasok berbeda.
- **Requirement:** FR-013, BR-08. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Supplier / Relasi barang.
- **Implementasi:** UNVERIFIED. Bukti: ProductsPage types.ts. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Katalog, barcode dan harga per produk.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-013 P/CONDITIONAL; BR-08 P/BLOCKED.
- **Dependensi:** FR-001; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Identitas PT/supplier dan SKU pemasok?; Batch, supplier ganda, retur penerimaan?
- **Acceptance criteria awal:** Produk identik tidak diduplikasi karena pemasok berbeda; relasi tervalidasi.

#### FEAT-SP-03 — Riwayat harga beli

- **Tujuan:** Harga beli per item dapat ditelusuri ke pemasok dan waktu.
- **Requirement:** FR-015. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Supplier / Riwayat harga.
- **Implementasi:** UNVERIFIED. Bukti: ReceivingPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Katalog, barcode dan harga per produk.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-015 P/CONDITIONAL.
- **Dependensi:** FR-014; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Harga termasuk pajak/ongkir?
- **Acceptance criteria awal:** Harga beli per item dapat ditelusuri ke pemasok dan waktu.

#### FEAT-SP-04 — Perbandingan penawaran supplier

- **Tujuan:** Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan.
- **Requirement:** FR-015, BR-04, FR-054. Requirement target langsung: FR-054. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Supplier / Perbandingan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-015 P/CONDITIONAL; BR-04 P/BLOCKED; FR-054 U/BLOCKED.
- **Dependensi:** FR-014; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Harga termasuk pajak/ongkir?; Weighted average atau metode lain?
- **Acceptance criteria awal:** Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan.

#### FEAT-SP-05 — Penerimaan melalui barcode

- **Tujuan:** Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi.
- **Requirement:** FR-014, FR-023, BR-08, FR-055. Requirement target langsung: FR-055. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Input.
- **Implementasi:** UNVERIFIED. Bukti: ReceivingPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Master supplier dan penerimaan barang.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-014 B/BLOCKED; FR-023 B/READY; BR-08 P/BLOCKED; FR-055 U/CONDITIONAL.
- **Dependensi:** BR-08; FR-042; FR-001; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SOP pemeriksaan, selisih dan peran kasir?; Apakah scan juga digunakan di gudang?; Batch, supplier ganda, retur penerimaan?
- **Acceptance criteria awal:** Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi.

#### FEAT-SP-06 — Kuantitas dan harga pembelian

- **Tujuan:** Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait.
- **Requirement:** FR-014, FR-015, NFR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Draft.
- **Implementasi:** UNVERIFIED. Bukti: ReceivingPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Master supplier dan penerimaan barang.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-014 B/BLOCKED; FR-015 P/CONDITIONAL; NFR-02 B/READY.
- **Dependensi:** BR-08; FR-042; FR-014; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SOP pemeriksaan, selisih dan peran kasir?; Harga termasuk pajak/ongkir?; Skenario pemulihan tiap metode baru?
- **Acceptance criteria awal:** Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait.

#### FEAT-SP-07 — Batch dan kedaluwarsa

- **Tujuan:** Tanggal dan identitas batch tersimpan sesuai SOP.
- **Requirement:** FR-016, BR-08. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Batch.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P2 (sementara).
- **Persetujuan / kesiapan:** FR-016 U/BLOCKED; BR-08 P/BLOCKED.
- **Dependensi:** BR-04; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan?
- **Acceptance criteria awal:** Tanggal dan identitas batch tersimpan sesuai SOP; barang tanpa batch ditangani sesuai aturan.

#### FEAT-SP-08 — Faktur pembelian

- **Tujuan:** Metadata faktur pembelian terpisah dari faktur pajak.
- **Requirement:** FR-017, BR-09. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Faktur.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-017 P/BLOCKED; BR-09 P/BLOCKED.
- **Dependensi:** FR-014; BR-09; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Format, nomor, akses, retensi?; Siapa input dan lihat?
- **Acceptance criteria awal:** Metadata faktur pembelian terpisah dari faktur pajak.

#### FEAT-SP-09 — Faktur pajak

- **Tujuan:** Akses sesuai izin penerimaan, bukan menu kasir.
- **Requirement:** FR-017, BR-06, BR-09. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Faktur pajak.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-017 P/BLOCKED; BR-06 P/BLOCKED; BR-09 P/BLOCKED.
- **Dependensi:** FR-014; BR-09; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Format, nomor, akses, retensi?; Status perpajakan dan perlakuan faktur?; Siapa input dan lihat?
- **Acceptance criteria awal:** Akses sesuai izin penerimaan, bukan menu kasir; perlakuan pajak tervalidasi.

#### FEAT-SP-10 — Lampiran faktur

- **Tujuan:** Foto/PDF valid dapat dibuka oleh pengguna berizin.
- **Requirement:** FR-018, NFR-03. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Lampiran.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P2 (sementara).
- **Persetujuan / kesiapan:** FR-018 U/BLOCKED; NFR-03 K/BLOCKED.
- **Dependensi:** FR-017; NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Ukuran, penyimpanan, retensi?; Retensi, akses laporan, kebijakan akun?
- **Acceptance criteria awal:** Foto/PDF valid dapat dibuka oleh pengguna berizin; file invalid ditolak.

#### FEAT-SP-11 — Riwayat penerimaan

- **Tujuan:** Riwayat mereferensikan penerimaan tersimpan dan pelaku.
- **Requirement:** FR-014, FR-015. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Riwayat.
- **Implementasi:** CODE-UI. Bukti: ReceivingPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-014 B/BLOCKED; FR-015 P/CONDITIONAL.
- **Dependensi:** BR-08; FR-042; FR-014; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SOP pemeriksaan, selisih dan peran kasir?; Harga termasuk pajak/ongkir?
- **Acceptance criteria awal:** Riwayat mereferensikan penerimaan tersimpan dan pelaku.

#### FEAT-SP-12 — Persetujuan penerimaan

- **Tujuan:** Konfirmasi UI tidak dianggap persetujuan SOP.
- **Requirement:** FR-014, BR-08, FR-042. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Penerimaan / Review.
- **Implementasi:** UNVERIFIED. Bukti: ReceivingPage ConfirmDialog. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Dashboard dasar dan navigasi.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-014 B/BLOCKED; BR-08 P/BLOCKED; FR-042 B/BLOCKED.
- **Dependensi:** BR-08; FR-042; BR-18; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SOP pemeriksaan, selisih dan peran kasir?; Batch, supplier ganda, retur penerimaan?; Matriks hak akses dan kasir membantu penerimaan?
- **Acceptance criteria awal:** Konfirmasi UI tidak dianggap persetujuan SOP; hanya pihak berizin dapat commit.

### 5.4 Inventaris

#### FEAT-IV-01 — Saldo persediaan

- **Tujuan:** Saldo cocok dengan mutasi pada data uji.
- **Requirement:** FR-019, FR-001. Requirement target diperjelas: FR-019.
- **Aktor / UI target:** A S — Inventaris / Saldo.
- **Implementasi:** CODE-UI. Bukti: ProductsPage StockReportPanel. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-019 B/READY; FR-001 B/READY.
- **Dependensi:** NFR-02; NFR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter dan akses Kru Stok?; Definisi departemen dan kategori?
- **Acceptance criteria awal:** Saldo cocok dengan mutasi pada data uji.

#### FEAT-IV-02 — Konversi satuan

- **Tujuan:** Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan.
- **Requirement:** FR-003, BR-01. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S K — Inventaris / Konversi.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-003 P/BLOCKED; BR-01 P/BLOCKED.
- **Dependensi:** FR-002; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Rasio, pecahan dan pembulatan?; Berapa PCS per dus/paket?
- **Acceptance criteria awal:** Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan.

#### FEAT-IV-03 — Stock opname

- **Tujuan:** Sesi hitung dan hasil fisik tersimpan.
- **Requirement:** FR-020, FR-021, BR-10. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Inventaris / Opname.
- **Implementasi:** UNVERIFIED. Bukti: StockAdjustmentPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Ledger stok dan koreksi atomik.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-020 P/BLOCKED; FR-021 P/BLOCKED; BR-10 P/BLOCKED.
- **Dependensi:** BR-10; FR-020; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jadwal, pembekuan stok, transaksi berjalan?; Siapa menyetujui dan menangani selisih?; Stok berjalan, stok negatif?
- **Acceptance criteria awal:** Sesi hitung dan hasil fisik tersimpan; selisih belum mengubah stok sebelum persetujuan.

#### FEAT-IV-04 — Koreksi stok

- **Tujuan:** Sebelum, sesudah, alasan, waktu dan pelaku tercatat.
- **Requirement:** FR-022, BR-10, NFR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Inventaris / Koreksi.
- **Implementasi:** UNVERIFIED. Bukti: StockAdjustmentPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Ledger stok dan koreksi atomik.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-022 B/BLOCKED; BR-10 P/BLOCKED; NFR-02 B/READY.
- **Dependensi:** NFR-02; BR-10; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Kebijakan stok negatif dan izin Kru Stok?; Stok berjalan, stok negatif?; Skenario pemulihan tiap metode baru?
- **Acceptance criteria awal:** Sebelum, sesudah, alasan, waktu dan pelaku tercatat; batal tidak mengubah saldo.

#### FEAT-IV-05 — Mutasi masuk dan keluar

- **Tujuan:** Mutasi dapat ditelusuri menurut sumber dan kuantitas.
- **Requirement:** FR-019, NFR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Inventaris / Mutasi.
- **Implementasi:** UNVERIFIED. Bukti: StockReportPanel ReportsPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Katalog, barcode dan harga per produk.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-019 B/READY; NFR-02 B/READY.
- **Dependensi:** NFR-02; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter dan akses Kru Stok?; Skenario pemulihan tiap metode baru?
- **Acceptance criteria awal:** Mutasi dapat ditelusuri menurut sumber dan kuantitas.

#### FEAT-IV-06 — Identitas petugas mutasi

- **Tujuan:** Identitas berasal dari sesi backend, bukan input bebas.
- **Requirement:** FR-019, FR-022, NFR-03. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Inventaris / Mutasi.
- **Implementasi:** UNVERIFIED. Bukti: StockAdjustmentPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Master supplier dan penerimaan barang.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-019 B/READY; FR-022 B/BLOCKED; NFR-03 K/BLOCKED.
- **Dependensi:** NFR-02; BR-10; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter dan akses Kru Stok?; Kebijakan stok negatif dan izin Kru Stok?; Retensi, akses laporan, kebijakan akun?
- **Acceptance criteria awal:** Identitas berasal dari sesi backend, bukan input bebas.

#### FEAT-IV-07 — Alasan perubahan

- **Tujuan:** Alasan wajib untuk koreksi.
- **Requirement:** FR-022, BR-10. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A S — Inventaris / Koreksi.
- **Implementasi:** PARTIAL-EVIDENCE. Bukti: StockAdjustmentPage. Bukti hanya untuk fondasi, bukan keseluruhan target.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-022 B/BLOCKED; BR-10 P/BLOCKED.
- **Dependensi:** NFR-02; BR-10; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Kebijakan stok negatif dan izin Kru Stok?; Stok berjalan, stok negatif?
- **Acceptance criteria awal:** Alasan wajib untuk koreksi; riwayat tidak hilang.

#### FEAT-IV-08 — Pemantauan kedaluwarsa

- **Tujuan:** Daftar batch dapat difilter berdasarkan tanggal yang disahkan.
- **Requirement:** FR-016, BR-08, FR-053. Requirement target langsung: FR-053. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A S — Inventaris / Kedaluwarsa.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P2 (sementara).
- **Persetujuan / kesiapan:** FR-016 U/BLOCKED; BR-08 P/BLOCKED; FR-053 U/BLOCKED.
- **Dependensi:** BR-04; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan?
- **Acceptance criteria awal:** Daftar batch dapat difilter berdasarkan tanggal yang disahkan.

### 5.5 Kasir dan Pembayaran

#### FEAT-CS-01 — Checkout melalui barcode

- **Tujuan:** Scan valid menambah barang.
- **Requirement:** FR-023, FR-025, NFR-01, NFR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Keranjang.
- **Implementasi:** CODE-UI. Bukti: CashierPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-023 B/READY; FR-025 B/READY; NFR-01 B/READY; NFR-02 B/READY.
- **Dependensi:** FR-001; NFR-01; NFR-02; FR-033; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Apakah scan juga digunakan di gudang?; SOP uang kembalian dan stok?; QRIS merchant punya konektivitas terpisah?; Skenario pemulihan tiap metode baru?
- **Acceptance criteria awal:** Scan valid menambah barang; commit hanya pada shift aktif dan stok valid.

#### FEAT-CS-02 — Pemilihan satuan dan varian

- **Tujuan:** Pilihan satuan/varian menghasilkan harga dan stok yang tepat.
- **Requirement:** FR-002, FR-004, FR-007, BR-03. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Keranjang.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-002 P/BLOCKED; FR-004 P/BLOCKED; FR-007 P/BLOCKED; BR-03 P/BLOCKED.
- **Dependensi:** BR-01; FR-002; BR-02; BR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Satuan yang diperlukan?; Barcode unik atau pilihan manual?; Dampak bahan/biaya tambahan pada stok?; Komposisi dan biaya layanan?
- **Acceptance criteria awal:** Pilihan satuan/varian menghasilkan harga dan stok yang tepat.

#### FEAT-CS-03 — Diskon per barang

- **Tujuan:** Diskon nominal/persen sesuai izin dan total diverifikasi backend.
- **Requirement:** FR-011, FR-012, BR-07. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Keranjang.
- **Implementasi:** UNVERIFIED. Bukti: UI_UX_CASHIER. 
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-011 P/BLOCKED; FR-012 P/BLOCKED; BR-07 P/BLOCKED.
- **Dependensi:** BR-07; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Siapa memberi diskon dan batasnya?; Kumulasi diskon dan pembulatan?; Batas nominal/persen, approval?
- **Acceptance criteria awal:** Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan.

#### FEAT-CS-04 — Tunai

- **Tujuan:** Uang kurang ditolak, kembalian benar, commit tidak ganda.
- **Requirement:** FR-025, BR-13. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Bayar.
- **Implementasi:** CODE-UI. Bukti: CashierPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-025 B/READY; BR-13 B/BLOCKED.
- **Dependensi:** NFR-01; NFR-02; FR-033; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SOP uang kembalian dan stok?; Override dan pergantian kasir?
- **Acceptance criteria awal:** Uang kurang ditolak, kembalian benar, commit tidak ganda.

#### FEAT-CS-05 — QRIS manual

- **Tujuan:** Kasir memeriksa sukses dan nominal merchant.
- **Requirement:** FR-026, BR-11. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Bayar.
- **Implementasi:** CODE-UI. Bukti: CashierPage ReportsPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-026 B/BLOCKED; BR-11 P/BLOCKED.
- **Dependensi:** BR-11; FR-033; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Bukti merchant dan kegagalan jaringan?; Bukti merchant/EDC dan biaya?
- **Acceptance criteria awal:** Kasir memeriksa sukses dan nominal merchant; tidak ada kembalian QRIS.

#### FEAT-CS-06 — Pencatatan kartu melalui EDC

- **Tujuan:** Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis.
- **Requirement:** FR-027, BR-11. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Bayar.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-027 P/BLOCKED; BR-11 P/BLOCKED.
- **Dependensi:** BR-11; FR-033; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Bukti, jenis kartu, biaya dan rekonsiliasi?; Bukti merchant/EDC dan biaya?
- **Acceptance criteria awal:** Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis.

#### FEAT-CS-07 — Split payment tunai dan QRIS

- **Tujuan:** Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS.
- **Requirement:** FR-028, BR-12, NFR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Bayar.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-028 K/BLOCKED; BR-12 K/BLOCKED; NFR-02 B/READY.
- **Dependensi:** FR-025; FR-026; BR-12; BR-11; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Kembalian, pembatalan sebagian dan pemulihan?; Kembalian dan kegagalan sebagian?; Skenario pemulihan tiap metode baru?
- **Acceptance criteria awal:** Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS; total tepat dan tidak ganda.

#### FEAT-CS-08 — Kredit member

- **Tujuan:** Penjualan kredit menghasilkan piutang, bukan kas masuk.
- **Requirement:** FR-035, FR-034, BR-14. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Bayar.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-035 P/BLOCKED; FR-034 P/BLOCKED; BR-14 P/BLOCKED.
- **Dependensi:** FR-034; BR-14; BR-15; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jatuh tempo, limit dan otorisasi?; Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- **Acceptance criteria awal:** Penjualan kredit menghasilkan piutang, bukan kas masuk.

#### FEAT-CS-09 — Alokasi member

- **Tujuan:** Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang.
- **Requirement:** FR-038, FR-039, BR-15. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Bayar.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-038 P/BLOCKED; FR-039 P/BLOCKED; BR-15 P/BLOCKED.
- **Dependensi:** BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan?
- **Acceptance criteria awal:** Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang.

#### FEAT-CS-10 — Struk identitas SAM Mart

- **Tujuan:** Logo dan tagline tervalidasi.
- **Requirement:** FR-029, FR-030. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Struk.
- **Implementasi:** UNVERIFIED. Bukti: ReceiptPage ReceiptPanel. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Ledger stok dan koreksi atomik.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-029 P/BLOCKED; FR-030 B/READY.
- **Dependensi:** FR-030; NFR-02; DM-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Aset resmi, ukuran dan format?; Izin cetak ulang dan model printer?
- **Acceptance criteria awal:** Logo dan tagline tervalidasi; struk tetap terbaca pada printer asli.

#### FEAT-CS-11 — Riwayat dan cetak ulang

- **Tujuan:** Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru.
- **Requirement:** FR-030, FR-042. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Riwayat / Struk.
- **Implementasi:** CODE-UI. Bukti: ReceiptPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-030 B/READY; FR-042 B/BLOCKED.
- **Dependensi:** NFR-02; DM-05; BR-18; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Izin cetak ulang dan model printer?; Matriks hak akses dan kasir membantu penerimaan?
- **Acceptance criteria awal:** Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru.

#### FEAT-CS-12 — Pemulihan checkout

- **Tujuan:** Retry identik mengembalikan hasil awal.
- **Requirement:** FR-033, NFR-02. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Transaksi / Status.
- **Implementasi:** CODE-UI. Bukti: CashierPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-033 B/READY; NFR-02 B/READY.
- **Dependensi:** NFR-02; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Prosedur insiden pembayaran berhasil tetapi commit gagal?; Skenario pemulihan tiap metode baru?
- **Acceptance criteria awal:** Retry identik mengembalikan hasil awal; status tidak pasti tidak memicu bayar ulang.

#### FEAT-CS-13 — Retur void refund

- **Tujuan:** SOP dan otorisasi disahkan sebelum pengembangan.
- **Requirement:** FR-050, BR-19. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Belum ditetapkan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** Deferred / P2 (sementara).
- **Persetujuan / kesiapan:** FR-050 U/DEFERRED; BR-19 U/BLOCKED.
- **Dependensi:** BR-19; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Wajib rilis atau ditunda?; Perlu rilis awal?
- **Acceptance criteria awal:** SOP dan otorisasi disahkan sebelum pengembangan; histori tidak dihapus.

### 5.6 Membership

#### FEAT-MB-01 — Master member

- **Tujuan:** Identitas member unik dan kelayakan dapat diperiksa sesuai SOP.
- **Requirement:** FR-034, BR-14. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Member / Master.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-034 P/BLOCKED; BR-14 P/BLOCKED.
- **Dependensi:** BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- **Acceptance criteria awal:** Identitas member unik dan kelayakan dapat diperiksa sesuai SOP.

#### FEAT-MB-02 — Identifikasi member

- **Tujuan:** Metode identifikasi sah menemukan member tepat tanpa kebocoran data.
- **Requirement:** FR-034, BR-14. Requirement target diperjelas: FR-034.
- **Aktor / UI target:** A K — Member / Cari.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-034 P/BLOCKED; BR-14 P/BLOCKED.
- **Dependensi:** BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- **Acceptance criteria awal:** Metode identifikasi sah menemukan member tepat tanpa kebocoran data.

#### FEAT-MB-03 — Pengelompokan member

- **Tujuan:** Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan.
- **Requirement:** FR-034, FR-056. Requirement target langsung: FR-056. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Member / Kelompok.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-034 P/BLOCKED; FR-056 U/BLOCKED.
- **Dependensi:** BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dosen/karyawan, identifikasi dan limit?
- **Acceptance criteria awal:** Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan.

#### FEAT-MB-04 — Alokasi belanja bulanan

- **Tujuan:** Alokasi periode tercatat terpisah dari piutang.
- **Requirement:** FR-038, FR-039, BR-15. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Member / Alokasi.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-038 P/BLOCKED; FR-039 P/BLOCKED; BR-15 P/BLOCKED.
- **Dependensi:** BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan?
- **Acceptance criteria awal:** Alokasi periode tercatat terpisah dari piutang.

#### FEAT-MB-05 — Sisa alokasi

- **Tujuan:** Sisa alokasi sesuai ledger.
- **Requirement:** FR-038, FR-039, BR-15. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Member / Saldo.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-038 P/BLOCKED; FR-039 P/BLOCKED; BR-15 P/BLOCKED.
- **Dependensi:** BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan?
- **Acceptance criteria awal:** Sisa alokasi sesuai ledger; reset/carry-over mengikuti kebijakan.

#### FEAT-MB-06 — Penambahan alokasi

- **Tujuan:** Penambahan berizin tercatat dengan bukti dan periode.
- **Requirement:** FR-038, BR-15. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Member / Alokasi.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-038 P/BLOCKED; BR-15 P/BLOCKED.
- **Dependensi:** BR-15; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Sumber, besaran, waktu dan jenis alokasi?; Alokasi dapat ditambah siapa dan kapan?
- **Acceptance criteria awal:** Penambahan berizin tercatat dengan bukti dan periode.

#### FEAT-MB-07 — Piutang kredit

- **Tujuan:** Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi.
- **Requirement:** FR-035, BR-14. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Member / Piutang.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-035 P/BLOCKED; BR-14 P/BLOCKED.
- **Dependensi:** FR-034; BR-14; BR-15; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jatuh tempo, limit dan otorisasi?; Limit, jatuh tempo, pengecualian?
- **Acceptance criteria awal:** Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi.

#### FEAT-MB-08 — Pelunasan dan cicilan

- **Tujuan:** Pembayaran sah mengurangi piutang tepat satu kali.
- **Requirement:** FR-036, BR-16. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Member / Pelunasan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-036 P/BLOCKED; BR-16 P/BLOCKED.
- **Dependensi:** FR-035; BR-16; BR-14; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Cicilan, kanal, alokasi ke tagihan?; Tanggal 23/25, otoritas dan bukti?
- **Acceptance criteria awal:** Pembayaran sah mengurangi piutang tepat satu kali; cicilan sesuai SOP.

#### FEAT-MB-09 — Riwayat transaksi member

- **Tujuan:** Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses.
- **Requirement:** FR-034, FR-035, FR-036, FR-038, FR-057. Requirement target langsung: FR-057. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A K — Member / Riwayat.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-034 P/BLOCKED; FR-035 P/BLOCKED; FR-036 P/BLOCKED; FR-038 P/BLOCKED; FR-057 U/BLOCKED.
- **Dependensi:** BR-14; NFR-03; FR-034; BR-15; FR-035; BR-16; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dosen/karyawan, identifikasi dan limit?; Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Sumber, besaran, waktu dan jenis alokasi?
- **Acceptance criteria awal:** Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses.

#### FEAT-MB-10 — Batas kredit dan jatuh tempo

- **Tujuan:** Transaksi melampaui limit sah ditolak.
- **Requirement:** FR-034, BR-14. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Member / Kebijakan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-034 P/BLOCKED; BR-14 P/BLOCKED.
- **Dependensi:** BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- **Acceptance criteria awal:** Transaksi melampaui limit sah ditolak; tanggal tidak dikarang.

#### FEAT-MB-11 — Rekap tagihan

- **Tujuan:** Rekap cocok dengan saldo piutang per member dan periode.
- **Requirement:** FR-035, FR-036, BR-14, FR-058. Requirement target langsung: FR-058. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Member / Tagihan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-035 P/BLOCKED; FR-036 P/BLOCKED; BR-14 P/BLOCKED; FR-058 P/BLOCKED.
- **Dependensi:** FR-034; BR-14; BR-15; FR-035; BR-16; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Limit, jatuh tempo, pengecualian?
- **Acceptance criteria awal:** Rekap cocok dengan saldo piutang per member dan periode.

#### FEAT-MB-12 — Potongan gaji

- **Tujuan:** Hanya bukti terkonfirmasi mengurangi piutang.
- **Requirement:** FR-037, BR-16. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Member / Pelunasan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-037 P/BLOCKED; BR-16 P/BLOCKED.
- **Dependensi:** FR-036; BR-16; BR-14; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Penagihan 23/penggajian 25 benar? siapa verifikasi?; Tanggal 23/25, otoritas dan bukti?
- **Acceptance criteria awal:** Hanya bukti terkonfirmasi mengurangi piutang; tanggal 23/25 bukan trigger.

### 5.7 Keuangan Operasional

#### FEAT-FN-01 — Kas masuk dan keluar

- **Tujuan:** Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi.
- **Requirement:** FR-040, FR-032, BR-17, FR-059. Requirement target langsung: FR-059. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A K — Keuangan / Buku kas.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-040 P/BLOCKED; FR-032 B/BLOCKED; BR-17 P/BLOCKED; FR-059 P/BLOCKED.
- **Dependensi:** FR-014; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Otoritas, bukti, pembayaran parsial?; Format asli, modal, selisih, metode rilis?; Modal, selisih, approval, faktur?
- **Acceptance criteria awal:** Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi.

#### FEAT-FN-02 — Pembayaran supplier dari kas

- **Tujuan:** Pembayaran supplier bukan penjualan negatif.
- **Requirement:** FR-040, BR-17. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Keuangan / Kas keluar.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-040 P/BLOCKED; BR-17 P/BLOCKED.
- **Dependensi:** FR-014; BR-17; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Otoritas, bukti, pembayaran parsial?; Modal, selisih, approval, faktur?
- **Acceptance criteria awal:** Pembayaran supplier bukan penjualan negatif; tercatat sekali.

#### FEAT-FN-03 — Persetujuan pengeluaran

- **Tujuan:** Pengeluaran tanpa izin ditolak.
- **Requirement:** FR-040, FR-042, BR-17, BR-18. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Keuangan / Review.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-040 P/BLOCKED; FR-042 B/BLOCKED; BR-17 P/BLOCKED; BR-18 P/BLOCKED.
- **Dependensi:** FR-014; BR-17; BR-18; NFR-03; CT-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Otoritas, bukti, pembayaran parsial?; Matriks hak akses dan kasir membantu penerimaan?; Modal, selisih, approval, faktur?; Kasir bantu stok, admin takeover, profil online?
- **Acceptance criteria awal:** Pengeluaran tanpa izin ditolak; pelaku dan persetujuan dapat ditelusuri.

#### FEAT-FN-04 — Hubungan pembayaran dan faktur

- **Tujuan:** Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah.
- **Requirement:** FR-040, FR-017, BR-09. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Keuangan / Supplier.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-040 P/BLOCKED; FR-017 P/BLOCKED; BR-09 P/BLOCKED.
- **Dependensi:** FR-014; BR-17; BR-09; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Otoritas, bukti, pembayaran parsial?; Format, nomor, akses, retensi?; Siapa input dan lihat?
- **Acceptance criteria awal:** Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah.

#### FEAT-FN-05 — Modal awal shift

- **Tujuan:** Modal awal tersimpan pada shift.
- **Requirement:** FR-031, BR-13, FR-060. Requirement target langsung: FR-060. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** K — Shift / Buka.
- **Implementasi:** CODE-UI. Bukti: CashierPage ShiftDemoPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-031 B/READY; BR-13 B/BLOCKED; FR-060 P/BLOCKED.
- **Dependensi:** BR-13; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Modal awal dan alih shift?; Override dan pergantian kasir?
- **Acceptance criteria awal:** Modal awal tersimpan pada shift; nilai kosong/nol sesuai SOP.

#### FEAT-FN-06 — Rekap metode pembayaran

- **Tujuan:** Tunai, QRIS dan metode tambahan dalam scope tidak tercampur.
- **Requirement:** FR-032, FR-041, BR-17. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K — Shift / Rekap.
- **Implementasi:** UNVERIFIED. Bukti: ShiftDemoPage ReportsPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Checkout lokal, cart, pembayaran tunai/QRIS.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-032 B/BLOCKED; FR-041 P/BLOCKED; BR-17 P/BLOCKED.
- **Dependensi:** BR-13; BR-17; FR-041; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Modal, selisih, approval, faktur?
- **Acceptance criteria awal:** Tunai, QRIS dan metode tambahan dalam scope tidak tercampur.

#### FEAT-FN-07 — Selisih kas

- **Tujuan:** Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah.
- **Requirement:** FR-032, FR-041, BR-17, FR-061. Requirement target langsung: FR-061. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A K — Shift / Hitung kas.
- **Implementasi:** UNVERIFIED. Bukti: ShiftDemoPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Checkout lokal, cart, pembayaran tunai/QRIS.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-032 B/BLOCKED; FR-041 P/BLOCKED; BR-17 P/BLOCKED; FR-061 P/BLOCKED.
- **Dependensi:** BR-13; BR-17; FR-041; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Modal, selisih, approval, faktur?
- **Acceptance criteria awal:** Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah.

#### FEAT-FN-08 — Setoran akhir shift

- **Tujuan:** Tutup eksplisit, ringkasan tersimpan.
- **Requirement:** FR-032, FR-041, BR-13, BR-17. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** K — Shift / Tutup.
- **Implementasi:** UNVERIFIED. Bukti: ShiftDemoPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Checkout lokal, cart, pembayaran tunai/QRIS.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-032 B/BLOCKED; FR-041 P/BLOCKED; BR-13 B/BLOCKED; BR-17 P/BLOCKED.
- **Dependensi:** BR-13; BR-17; FR-041; FR-032; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Override dan pergantian kasir?; Modal, selisih, approval, faktur?
- **Acceptance criteria awal:** Tutup eksplisit, ringkasan tersimpan; retry tidak menutup dua kali.

#### FEAT-FN-09 — Struk tutup shift

- **Tujuan:** Format mengikuti contoh asli dan mereferensikan shift tersimpan.
- **Requirement:** FR-041, FR-032. Requirement target diperjelas: FR-041.
- **Aktor / UI target:** K — Shift / Cetak setoran.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-041 P/BLOCKED; FR-032 B/BLOCKED.
- **Dependensi:** FR-032; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Rumus setoran dan format fisik?; Format asli, modal, selisih, metode rilis?
- **Acceptance criteria awal:** Format mengikuti contoh asli dan mereferensikan shift tersimpan.

### 5.8 Laporan

#### FEAT-RP-01 — Laporan penjualan

- **Tujuan:** Filter tanggal/shift cocok dengan transaksi lokal.
- **Requirement:** FR-049, FR-045. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Laporan / Penjualan.
- **Implementasi:** CODE-UI. Bukti: ReportsPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-049 B/READY; FR-045 B/READY.
- **Dependensi:** FR-032; FR-019; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter supplier/departemen diperlukan?; Indikator final dan periode?
- **Acceptance criteria awal:** Filter tanggal/shift cocok dengan transaksi lokal.

#### FEAT-RP-02 — Keuntungan dan margin

- **Tujuan:** Sajikan laporan laba kotor dan margin aktual yang dapat direkonsiliasi.
- **Requirement:** FR-008, BR-04, BR-05, BR-06, FR-052. Requirement target langsung: FR-052. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Profitabilitas.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED; BR-06 P/BLOCKED; FR-052 U/BLOCKED.
- **Dependensi:** BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur?
- **Acceptance criteria awal:** Laba kotor menggunakan HPP tervalidasi, bukan harga supplier termurah.

#### FEAT-RP-03 — Pembelian per supplier

- **Tujuan:** Agregasi per supplier cocok dengan penerimaan yang disahkan.
- **Requirement:** FR-015, FR-014, FR-062. Requirement target langsung: FR-062. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Pembelian.
- **Implementasi:** UNVERIFIED. Bukti: ReceivingPage ReportsPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Pembukaan/penutupan shift dan ringkasan.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-015 P/CONDITIONAL; FR-014 B/BLOCKED; FR-062 U/BLOCKED.
- **Dependensi:** FR-014; BR-08; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Harga termasuk pajak/ongkir?; SOP pemeriksaan, selisih dan peran kasir?
- **Acceptance criteria awal:** Agregasi per supplier cocok dengan penerimaan yang disahkan.

#### FEAT-RP-04 — Persediaan dan mutasi

- **Tujuan:** Saldo dan mutasi dapat direkonsiliasi per produk.
- **Requirement:** FR-019, FR-022. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Laporan / Persediaan.
- **Implementasi:** UNVERIFIED. Bukti: ReportsPage StockReportPanel. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Query laporan dasar penjualan/stok/pembayaran.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-019 B/READY; FR-022 B/BLOCKED.
- **Dependensi:** NFR-02; BR-10; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter dan akses Kru Stok?; Kebijakan stok negatif dan izin Kru Stok?
- **Acceptance criteria awal:** Saldo dan mutasi dapat direkonsiliasi per produk.

#### FEAT-RP-05 — Produk terlaris

- **Tujuan:** Peringkat berdasarkan metrik dan periode yang disahkan.
- **Requirement:** FR-049, FR-045, FR-063. Requirement target langsung: FR-063. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Penjualan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-049 B/READY; FR-045 B/READY; FR-063 U/CONDITIONAL.
- **Dependensi:** FR-032; FR-019; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter supplier/departemen diperlukan?; Indikator final dan periode?
- **Acceptance criteria awal:** Peringkat berdasarkan metrik dan periode yang disahkan; jumlah/omzet dibedakan.

#### FEAT-RP-06 — Laporan membership

- **Tujuan:** Ringkasan alokasi sesuai ledger dan akses.
- **Requirement:** FR-034, FR-038, FR-039, FR-064. Requirement target langsung: FR-064. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Member.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-034 P/BLOCKED; FR-038 P/BLOCKED; FR-039 P/BLOCKED; FR-064 U/BLOCKED.
- **Dependensi:** BR-14; NFR-03; BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dosen/karyawan, identifikasi dan limit?; Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?
- **Acceptance criteria awal:** Ringkasan alokasi sesuai ledger dan akses.

#### FEAT-RP-07 — Piutang dan pelunasan

- **Tujuan:** Saldo awal, penambahan dan pelunasan dapat direkonsiliasi.
- **Requirement:** FR-035, FR-036, FR-037, FR-065. Requirement target langsung: FR-065. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Piutang.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-035 P/BLOCKED; FR-036 P/BLOCKED; FR-037 P/BLOCKED; FR-065 U/BLOCKED.
- **Dependensi:** FR-034; BR-14; BR-15; FR-035; BR-16; FR-036; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Penagihan 23/penggajian 25 benar? siapa verifikasi?
- **Acceptance criteria awal:** Saldo awal, penambahan dan pelunasan dapat direkonsiliasi.

#### FEAT-RP-08 — Keuangan operasional

- **Tujuan:** Kas fisik, nonkas dan pengeluaran disajikan terpisah.
- **Requirement:** FR-040, FR-032, BR-17, FR-059. Requirement target langsung: FR-059. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Keuangan.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-040 P/BLOCKED; FR-032 B/BLOCKED; BR-17 P/BLOCKED; FR-059 P/BLOCKED.
- **Dependensi:** FR-014; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Otoritas, bukti, pembayaran parsial?; Format asli, modal, selisih, metode rilis?; Modal, selisih, approval, faktur?
- **Acceptance criteria awal:** Kas fisik, nonkas dan pengeluaran disajikan terpisah.

#### FEAT-RP-09 — Setoran kasir

- **Tujuan:** Rekap per shift cocok dengan ringkasan tersimpan.
- **Requirement:** FR-041, FR-032. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Laporan / Setoran.
- **Implementasi:** UNVERIFIED. Bukti: ShiftDemoPage ReportsPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Query laporan dasar penjualan/stok/pembayaran.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-041 P/BLOCKED; FR-032 B/BLOCKED.
- **Dependensi:** FR-032; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Rumus setoran dan format fisik?; Format asli, modal, selisih, metode rilis?
- **Acceptance criteria awal:** Rekap per shift cocok dengan ringkasan tersimpan.

#### FEAT-RP-10 — Ekspor Excel lokal

- **Tujuan:** Workbook sesuai filter.
- **Requirement:** FR-049, NFR-01, FR-066. Requirement target langsung: FR-066. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Laporan / Ekspor.
- **Implementasi:** UNVERIFIED. Bukti: ReportsPage PR59. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Query laporan dasar penjualan/stok/pembayaran.
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-049 B/READY; NFR-01 B/READY; FR-066 U/CONDITIONAL.
- **Dependensi:** FR-032; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Filter supplier/departemen diperlukan?; QRIS merchant punya konektivitas terpisah?
- **Acceptance criteria awal:** Workbook sesuai filter; kegagalan tulis tidak mengubah transaksi; uji file terkunci.

#### FEAT-RP-11 — Sinkronisasi Google Sheets

- **Tujuan:** Antrean gagal dapat dipulihkan tanpa duplikasi.
- **Requirement:** FR-047, NFR-04, NFR-05. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Laporan / Sinkronisasi.
- **Implementasi:** UNVERIFIED. Bukti: ReportsPage PR59. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Checkout lokal, cart, pembayaran tunai/QRIS.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; NFR-04 K/CONDITIONAL; NFR-05 K/READY.
- **Dependensi:** NFR-04; NFR-05; FR-047; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; SLA, frekuensi dan rekonsiliasi?; Prosedur deployment dan akun tujuan?
- **Acceptance criteria awal:** Antrean gagal dapat dipulihkan tanpa duplikasi; data lokal tetap otoritatif.

### 5.9 Pengaturan dan Keamanan

#### FEAT-SE-01 — Akun dan hak akses

- **Tujuan:** Role baru hanya setelah matriks izin disahkan.
- **Requirement:** FR-042, FR-043, FR-044, BR-18. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K S — Pengaturan / Akun.
- **Implementasi:** UNVERIFIED. Bukti: AccountsPage navigation.ts. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Query laporan dasar penjualan/stok/pembayaran.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** FR-042 B/BLOCKED; FR-043 K/BLOCKED; FR-044 B/READY; BR-18 P/BLOCKED.
- **Dependensi:** BR-18; NFR-03; FR-042; CT-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Matriks hak akses dan kasir membantu penerimaan?; Identifier teknis, perangkat, approval?; SOP reset sandi dan akun awal?; Kasir bantu stok, admin takeover, profil online?
- **Acceptance criteria awal:** Role baru hanya setelah matriks izin disahkan; backend menolak akses langsung terlarang.

#### FEAT-SE-02 — Identitas toko

- **Tujuan:** Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama.
- **Requirement:** FR-029, FR-067. Requirement target langsung: FR-067. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Identitas.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-029 P/BLOCKED; FR-067 U/CONDITIONAL.
- **Dependensi:** FR-030; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Aset resmi, ukuran dan format?
- **Acceptance criteria awal:** Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama.

#### FEAT-SE-03 — Logo dan tagline struk

- **Tujuan:** Aset lokal resmi dan tagline disetujui.
- **Requirement:** FR-029. Requirement target diperjelas: FR-029.
- **Aktor / UI target:** A — Pengaturan / Struk.
- **Implementasi:** UNVERIFIED. Bukti: ReceiptPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Print service virtual dan konfigurasi lokal.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-029 P/BLOCKED.
- **Dependensi:** FR-030; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Aset resmi, ukuran dan format?
- **Acceptance criteria awal:** Aset lokal resmi dan tagline disetujui; uji hasil cetak.

#### FEAT-SE-04 — Konfigurasi printer

- **Tujuan:** Printer tujuan dapat dipilih/diuji sesuai desain.
- **Requirement:** FR-030, DM-05, NFR-07, FR-068. Requirement target langsung: FR-068. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Perangkat.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-030 B/READY; DM-05 B/BLOCKED; NFR-07 B/BLOCKED; FR-068 U/BLOCKED.
- **Dependensi:** NFR-02; DM-05; CT-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Izin cetak ulang dan model printer?; Model, driver dan spesifikasi?; Spesifikasi dan ambang waktu?
- **Acceptance criteria awal:** Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan sale.

#### FEAT-SE-05 — Integrasi online

- **Tujuan:** Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi.
- **Requirement:** FR-047, NFR-04, NFR-05. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Integrasi.
- **Implementasi:** UNVERIFIED. Bukti: ReportsPage PR59. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Print service virtual dan konfigurasi lokal.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; NFR-04 K/CONDITIONAL; NFR-05 K/READY.
- **Dependensi:** NFR-04; NFR-05; FR-047; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; SLA, frekuensi dan rekonsiliasi?; Prosedur deployment dan akun tujuan?
- **Acceptance criteria awal:** Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi.

#### FEAT-SE-06 — Audit aktivitas

- **Tujuan:** Aksi kritis mencatat pelaku dan waktu.
- **Requirement:** NFR-03, FR-042, FR-022, FR-010, FR-069. Requirement target langsung: FR-069. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Audit.
- **Implementasi:** UNVERIFIED. Bukti: StockAdjustmentPage AccountsPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Checkout lokal, cart, pembayaran tunai/QRIS.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** NFR-03 K/BLOCKED; FR-042 B/BLOCKED; FR-022 B/BLOCKED; FR-010 B/READY; FR-069 U/CONDITIONAL.
- **Dependensi:** BR-18; NFR-03; NFR-02; BR-10; BR-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Retensi, akses laporan, kebijakan akun?; Matriks hak akses dan kasir membantu penerimaan?; Kebijakan stok negatif dan izin Kru Stok?; Apakah perlu approval tambahan?
- **Acceptance criteria awal:** Aksi kritis mencatat pelaku dan waktu; tampilan audit khusus perlu izin.

#### FEAT-SE-07 — Backup lokal

- **Tujuan:** Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas.
- **Requirement:** NFR-06. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Cadangan.
- **Implementasi:** CODE-UI. Bukti: BackupPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** NFR-06 B/READY.
- **Dependensi:** DM-04; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jadwal, media, RPO/RTO?
- **Acceptance criteria awal:** Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas.

#### FEAT-SE-08 — Restore

- **Tujuan:** Restore test terisolasi.
- **Requirement:** NFR-06, DM-04. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Pemulihan.
- **Implementasi:** UNVERIFIED. Bukti: BackupPage. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Query laporan dasar penjualan/stok/pembayaran.
- **Arah / prioritas:** Enhancement / P0 (sementara).
- **Persetujuan / kesiapan:** NFR-06 B/READY; DM-04 B/BLOCKED.
- **Dependensi:** DM-04; DM-02; NFR-06; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jadwal, media, RPO/RTO?; Waktu henti dan penanggung jawab?
- **Acceptance criteria awal:** Restore test terisolasi; cadangan rusak tidak menimpa database aktif.

#### FEAT-SE-09 — Isolasi sandbox

- **Tujuan:** Data dan konfigurasi sandbox tidak menyentuh produksi.
- **Requirement:** NFR-05. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K S — Pengaturan / Lingkungan.
- **Implementasi:** UNVERIFIED. Bukti: PR59 AppShell. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Query laporan dasar penjualan/stok/pembayaran.
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** NFR-05 K/READY.
- **Dependensi:** CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Prosedur deployment dan akun tujuan?
- **Acceptance criteria awal:** Data dan konfigurasi sandbox tidak menyentuh produksi; tidak ada toggle yang melewati guard.

#### FEAT-SE-10 — Login dan ganti sandi

- **Tujuan:** Akun aktif dapat login lokal.
- **Requirement:** FR-044, NFR-03. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** A K S — Profil / Keamanan.
- **Implementasi:** CODE-UI. Bukti: App.tsx AccountsPage. 
- **Arah / prioritas:** Existing / P0 (sementara).
- **Persetujuan / kesiapan:** FR-044 B/READY; NFR-03 K/BLOCKED.
- **Dependensi:** NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SOP reset sandi dan akun awal?; Retensi, akses laporan, kebijakan akun?
- **Acceptance criteria awal:** Akun aktif dapat login lokal; ganti sandi milik sendiri dan sesi aman.

### 5.10 Monitoring Online

#### FEAT-ON-01 — Dashboard Manajer

- **Tujuan:** Profil rinci read-only hanya menampilkan data yang berwenang.
- **Requirement:** FR-047, FR-048, CT-04. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** M — Dashboard.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; FR-048 K/BLOCKED; CT-04 K/BLOCKED.
- **Dependensi:** NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-048; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?
- **Acceptance criteria awal:** Profil rinci read-only hanya menampilkan data yang berwenang.

#### FEAT-ON-02 — Executive dashboard Owner

- **Tujuan:** Profil ringkas read-only dengan akses terpisah dari Manajer.
- **Requirement:** FR-047, FR-048, CT-04. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** O — Dashboard.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; FR-048 K/BLOCKED; CT-04 K/BLOCKED.
- **Dependensi:** NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-048; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?
- **Acceptance criteria awal:** Profil ringkas read-only dengan akses terpisah dari Manajer.

#### FEAT-ON-03 — Grafik dan persentase performa

- **Tujuan:** Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu.
- **Requirement:** FR-047, FR-048, FR-070. Requirement target langsung: FR-070. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** M O — Dashboard / Performa.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; FR-048 K/BLOCKED; FR-070 U/BLOCKED.
- **Dependensi:** NFR-04; NFR-05; FR-047; NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?
- **Acceptance criteria awal:** Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu.

#### FEAT-ON-04 — Perbandingan antarperiode

- **Tujuan:** Periode pembanding konsisten dan data belum sinkron ditandai.
- **Requirement:** FR-047, FR-048, FR-049, FR-071. Requirement target langsung: FR-071. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** M O — Performa.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; FR-048 K/BLOCKED; FR-049 B/READY; FR-071 U/BLOCKED.
- **Dependensi:** NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Filter supplier/departemen diperlukan?
- **Acceptance criteria awal:** Periode pembanding konsisten dan data belum sinkron ditandai.

#### FEAT-ON-05 — Target penjualan

- **Tujuan:** Target hanya ditampilkan dari sumber yang disahkan.
- **Requirement:** FR-047, FR-048, FR-072. Requirement target langsung: FR-072. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** M O — Performa / Target.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** New feature / P1 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; FR-048 K/BLOCKED; FR-072 U/BLOCKED.
- **Dependensi:** NFR-04; NFR-05; FR-047; NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?
- **Acceptance criteria awal:** Target hanya ditampilkan dari sumber yang disahkan; tidak ada remote write.

#### FEAT-ON-06 — Waktu sinkronisasi terakhir

- **Tujuan:** Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard.
- **Requirement:** NFR-04, FR-047. Relasi spesifikasi; dependensi tidak membuktikan pemenuhan.
- **Aktor / UI target:** M O A — Dashboard / Status data.
- **Implementasi:** UNVERIFIED. Bukti: ReportsPage PR59. Bukti hanya untuk fondasi, bukan keseluruhan target. Fondasi reusable: Antrean dan status sync Sheets.
- **Arah / prioritas:** Enhancement / P1 (sementara).
- **Persetujuan / kesiapan:** NFR-04 K/CONDITIONAL; FR-047 K/BLOCKED.
- **Dependensi:** FR-047; NFR-04; NFR-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** SLA, frekuensi dan rekonsiliasi?; Dataset, frekuensi, kuota, histori?
- **Acceptance criteria awal:** Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard.

#### FEAT-ON-07 — Telegram Bot

- **Tujuan:** Kirim notifikasi operasional terpilih ke penerima Telegram berizin tanpa menghambat POS lokal.
- **Requirement:** NFR-03, NFR-04, CT-03, FR-073. Requirement target langsung: FR-073. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** M O — Notifikasi eksternal.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** Deferred / P2 (sementara).
- **Persetujuan / kesiapan:** NFR-03 K/BLOCKED; NFR-04 K/CONDITIONAL; CT-03 K/CONDITIONAL; FR-073 U/DEFERRED.
- **Dependensi:** BR-18; FR-047; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Retensi, akses laporan, kebijakan akun?; SLA, frekuensi dan rekonsiliasi?; Batas pemakaian aktual?
- **Acceptance criteria awal:** Notifikasi hanya data yang diizinkan; tidak menghambat transaksi lokal.

#### FEAT-ON-08 — Backup terenkripsi Google Drive

- **Tujuan:** Simpan cadangan tambahan terenkripsi di Drive untuk pemulihan yang teruji.
- **Requirement:** NFR-06, NFR-03, CT-03, FR-074. Requirement target langsung: FR-074. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** A — Pengaturan / Cadangan online.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** Deferred / P2 (sementara).
- **Persetujuan / kesiapan:** NFR-06 B/READY; NFR-03 K/BLOCKED; CT-03 K/CONDITIONAL; FR-074 U/DEFERRED.
- **Dependensi:** DM-04; BR-18; FR-047; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Jadwal, media, RPO/RTO?; Retensi, akses laporan, kebijakan akun?; Batas pemakaian aktual?
- **Acceptance criteria awal:** Enkripsi, akses, kuota dan restore diuji; bukan pengganti backup lokal.

#### FEAT-ON-09 — Custom dashboard Apps Script

- **Tujuan:** Evaluasi alternatif dashboard read-only ketika Looker Studio tidak mencukupi.
- **Requirement:** FR-047, FR-048, CT-04, CT-03, FR-075. Requirement target langsung: FR-075. Referensi lain adalah konteks/dependensi, bukan bukti pemenuhan.
- **Aktor / UI target:** M O — Alternatif monitoring.
- **Implementasi:** UNVERIFIED. Bukti: PROMPT 03 dan requirement terkait; tidak ada bukti kode target yang cukup dari file yang diperiksa. 
- **Arah / prioritas:** Deferred / P2 (sementara).
- **Persetujuan / kesiapan:** FR-047 K/BLOCKED; FR-048 K/BLOCKED; CT-04 K/BLOCKED; CT-03 K/CONDITIONAL; FR-075 U/DEFERRED.
- **Dependensi:** NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-048; NFR-03 dan FR-042 untuk akses data/aksi berizin.
- **Aturan bisnis / pertanyaan pending:** Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?; Batas pemakaian aktual?
- **Acceptance criteria awal:** Hanya dipilih jika Looker Studio tidak memenuhi kebutuhan dan review biaya/keamanan lulus.

## 6. Role-based Navigation

### 6.1 Baseline yang ditemukan

`frontend/src/app/navigation.ts` mendefinisikan 12 PageId dan dua role; `App.tsx` memilih halaman melalui state `page`, bukan bukti penggunaan router URL. Admin memiliki delapan entri existing: Dashboard (`dashboard`), Barang/Stok (`products`), Daftar Barang (`product-list`), Penerimaan (`receiving`), Koreksi Stok (`stock-adjustment`), Laporan (`reports`), Akun (`accounts`), Cadangan Data (`backup`). Kasir memiliki Kasir (`cashier`), Riwayat/Struk (`history`), Shift (`shift`), Ganti Sandi (`password`). `api/types.ts` hanya mendefinisikan ADMIN dan CASHIER. AppShell menggunakan sidebar admin dan navigasi horizontal kasir. Perubahan target berikut memerlukan review navigasi, guard backend, dan migrasi role; jangan mengganti PageId existing secara massal.

### 6.2 Admin — Desktop (8 menu utama)

| Menu | Submenu target | Baseline / catatan |
|---|---|---|
| Dashboard | Ringkasan; perhatian; profitabilitas | dashboard; perlu HPP tervalidasi |
| Barang | Daftar/detail; kategori; satuan; paket/varian; harga; diskon; tag harga | products, product-list; pertahankan fungsi tag harga existing |
| Supplier | Master; relasi; penerimaan; faktur; riwayat dan penawaran | supplier ada pada ProductsPage; receiving; detail tambahan pending |
| Inventaris | Saldo; mutasi; opname; koreksi; kedaluwarsa | products, stock-adjustment; opname lengkap belum terbukti |
| Member | Master; alokasi; piutang; pelunasan; tagihan | baru; SOP pending |
| Keuangan | Buku kas; pembayaran supplier; review; setoran | baru/ekstensi shift, bukan akses checkout admin |
| Laporan | Penjualan; pembelian; stok; profit; member; keuangan; setoran; ekspor dan sinkronisasi | reports; pertahankan lokasi operasi spreadsheet sampai review |
| Pengaturan | Akun; identitas; perangkat; integrasi; audit; backup/restore | accounts, backup; tidak membuka sandbox guard lewat UI |

### 6.3 Kasir — Desktop (5 menu utama)

| Menu | Submenu target | Baseline / catatan |
|---|---|---|
| Transaksi | Scan/cari; keranjang; bayar; struk | cashier; tunai/QRIS baseline |
| Riwayat | Transaksi sendiri; cetak ulang | history |
| Member | Cari/identifikasi; cek alokasi/kelayakan; pelunasan bila berizin | target; bukan akses master atau seluruh piutang |
| Operasional | Usulan bantuan penerimaan; pengajuan kas keluar supplier | pending otorisasi, tidak aktif sampai SOP sah |
| Shift | Buka; ringkasan; hitung; tutup; setoran | shift; modal awal dapat berada di workspace transaksi |

Ganti sandi tetap tersedia pada profil pengguna (aksi utilitas, bukan menu utama keenam). Checkout tidak dipindah ke dashboard. Retur/void/refund tidak diaktifkan oleh menu Riwayat tanpa keputusan tersendiri.

### 6.4 Kru Stok — Desktop (4 menu utama)

| Menu | Submenu target |
|---|---|
| Dashboard | Perhatian persediaan; pekerjaan penerimaan/opname |
| Barang | Pencarian barcode; detail dan satuan yang berizin |
| Penerimaan | Draft; batch; faktur; riwayat; pengajuan review |
| Inventaris | Saldo; mutasi; opname; pengajuan koreksi; kedaluwarsa |

Role teknis STOCK_CREW hanya usulan. Jangan menyalin semua izin ADMIN. Harga jual, persetujuan, pembayaran, dan koreksi final menunggu matriks AUTHORIZATION. Topologi perangkat belum diketahui; semua menu adalah rancangan fungsi, bukan rancangan tiga PC. Gunakan deny by default, ownership, validasi sesi dan izin backend per operasi; uji akses langsung yang ditolak dan data tidak berubah.

## 7. Online Report Structure

| Profil | Kelompok laporan | Isi target |
|---|---|---|
| Manajer | Dashboard | Penjualan dan kondisi operasional, waktu sync |
| Manajer | Keuangan | Kas, metode pembayaran, setoran dan pengeluaran yang disetujui |
| Manajer | Inventaris | Saldo, mutasi, perhatian dan pembelian sesuai akses |
| Manajer | Member | Agregasi alokasi/piutang yang diizinkan; minimisasi data pribadi |
| Manajer | Laporan | Filter periode dan rincian yang berwenang |
| Owner | Dashboard | Ringkasan bisnis dan waktu sync |
| Owner | Performa | Grafik, pembanding periode, target jika sumber disetujui |
| Owner | Ringkasan | Agregasi penjualan, keuangan dan stok yang diizinkan |

Lima kelompok Manajer dan tiga Owner adalah pengelompokan report Looker Studio, bukan kewajiban membangun web app. PoC Sheets → Looker Studio dengan agregasi penjualan dilaporkan berhasil oleh koordinator, tidak diperiksa ulang. Dashboard produksi dan akses belum teruji. Gunakan dataset yang disetujui, akses terbatas per profil, uji akses dengan akun berbeda, jangan mengandalkan filter visual sebagai kontrol akses. Waktu sync terakhir harus berasal dari keberhasilan pengiriman data. Data terlambat diberi keterangan; checkout lokal tidak menunggu sync. Target Rp0 dibatasi kuota layanan; Apps Script custom, Telegram dan Drive backup merupakan opsi lanjutan.

## 8. UI/UX Principles

Modern minimalist enterprise, hijau-putih, desain existing sebagai fondasi. Gunakan token semantik dan komponen existing, hindari redesign menyeluruh. Bukti `main.tsx` mengimpor tokens.css, app.css, admin.css, cashier.css. Palet berikut membedakan referensi prompt dari token aktif; jangan mengganti nilai aktif tanpa review.

| Peran | Referensi PROMPT 03 | Token aktual `tokens.css` |
|---|---|---|
| Primary | #176B43 | `--color-primary: #267349` |
| Accent | #E3F1E7 | `--color-primary-soft: #E8F5EE`; `--color-accent: #F28C28` (fungsi berbeda) |
| Background | #F5F7F6 | `--color-bg: #F7F9F8` |
| Surface | #FFFFFF | `--color-surface: #FFFFFF` |
| Text | #203D2C | `--color-text: #1F2937` |

Token tambahan: hover #1F5E3B, brand #2E8B57, border #D9E2DD, muted #6B7280, warning #B85A00, danger #DC2626, info #2563EB. Font aktual `Segoe UI`, system-ui, sans-serif. Inter adalah arah yang disukai, hanya gunakan jika dibundel lokal dan diuji; fallback sistem tetap berfungsi offline. Body 15 px, tabel 14 px, label 12 px, total 32 px (kasir dapat mengikuti ukuran desain khusus); spasi 4/8/12/16/24 px, radius 6/10/14 px, kontrol utama minimal 44 px, fokus terlihat. Admin CSS memakai sidebar 244 px, target 1366×768 hanya fallback desain; ukur perangkat sebenarnya. Jangan menyamakan target responsif dengan kewajiban aplikasi mobile.

- Admin/Kru Stok: satu aksi utama per layar, filter ringkas, pagination konsisten (ukuran halaman mengikuti data dan review; usulan 25/50), kolom nominal rata kanan, angka tabular, label status selain warna. Loading, kosong, error, disabled, dan retry harus jelas.
- Kasir: pertahankan workspace 65:35 sebagai referensi desain, fokus barcode setelah shift aktif dan setelah checkout, total serta bayar terlihat, tidak menambah langkah untuk transaksi sederhana. Perubahan harga minta konfirmasi ulang; QRIS manual dan EDC hanya setelah bukti sukses; status tidak pasti memerlukan rekonsiliasi. Cetak ulang tidak menciptakan penjualan. Layar pelanggan tetap ditunda sesuai desain existing.
- Gunakan SVG lokal yang konsisten, bukan emoji atau simbol keyboard sebagai ikon; nama aksesibel untuk tombol ikon. Aset, font dan fungsi transaksi tidak bergantung CDN. Uji kontras, fokus keyboard, pembacaan status, dialog Escape/batal, dan navigasi tanpa mouse. Jangan menampilkan kunci retry atau detail debug kepada kasir.
- Dialog sensitif menampilkan objek, dampak, konfirmasi dan pilihan batal. Tidak menganggap klik konfirmasi sebagai bukti commit. Pada data besar gunakan pagination, hindari efek berat; ukur startup dan checkout pada PC tujuan sebelum rilis.

## 9. Reusable Components

| Komponen existing / bukti | Pemakaian target dan batas |
|---|---|
| AppShell, navigation.ts | Shell dan navigasi; pertahankan role guard UI; backend tetap otoritatif |
| Button | primary/secondary/destructive; aksi jelas, disabled saat submit |
| ConfirmDialog | Konfirmasi sensitif; fokus awal batal, Escape dan Tab trap ditemukan |
| StatusMessage | Pesan sukses/error/pending; jangan menampilkan sukses sebelum commit |
| StockBadge | Status stok; ambang 5 adalah fixture DEMO, bukan kebijakan produksi |
| MoneyText | Format nominal konsisten; kalkulasi tetap dari domain/backend |
| BarcodeInput, ProductSearch, CartList | Ditemukan melalui import CashierPage; kontrak perlu diperiksa sebelum adaptasi satuan/varian |
| ReceiptPanel | Dipakai CashierPage dan ReceiptPage; identitas struk baru perlu uji printer |
| StockReportPanel, DailyReportPanel | Rujukan import laporan/dashboard; perluas filter tanpa duplikasi komponen |
| AdminIcons | Rujukan import ReceiptPage; pertahankan ikon lokal |
| CSS table-wrap, admin-tabs, receipt-history__pagination | Pola tabel/tab/pagination; evaluasi konsistensi dan ekstraksi komponen hanya jika diperlukan |

Komponen yang hanya terlihat melalui import tidak diklaim telah diaudit internal. Tidak membuat design system baru. Komponen target baru (misalnya pemilih satuan, pembagi pembayaran dan kartu drill-down) harus mengikuti kontrak serta state existing, tidak mengubah perilaku checkout tanpa review.

## 10. Feature Dependencies

| Urutan dependensi | Gate |
|---|---|
| Katalog, identitas produk → satuan/paket/varian → konversi → checkout | BR-01/02/03 dan migrasi DM-02; uji atomik NFR-02 |
| Supplier/penerimaan → HPP → rekomendasi harga dan laba | BR-04/05/06/08/09; jangan mengambil penawaran termurah sebagai HPP |
| Identitas member → alokasi/piutang → pembayaran dan laporan | BR-14/15/16; data dan SOP disahkan sebelum transaksi |
| Tunai/QRIS existing → EDC/split → rekap shift | BR-11/12/13/17; validasi bukti eksternal dan kegagalan parsial |
| Role dan topologi → navigasi dan approval | FR-042/043, BR-18, CT-02; matriks izin dan perangkat dahulu |
| Penerimaan/opname → koreksi → laporan persediaan | BR-08/10; mutasi dan audit dapat ditelusuri |
| Data lokal → sync Sheets → Looker Studio → profil laporan | NFR-04/05, CT-03/04; uji retry, akses, kuota |
| Backup/restore + migrasi + perangkat + UAT → go-live | NFR-06/07, DM-01–05, CT-05; keputusan GO/NO-GO |

Dependensi bukan jadwal implementasi; ROADMAP dan TASKS merinci urutan setelah scope ditentukan.

## 11. Requirements Traceability

Matriks balik menggunakan 112 ID persis dari REQUIREMENTS.md. Relasi kebutuhan dan dependensi bukan bukti pemenuhan implementasi. Kebutuhan lintas modul yang tidak menjadi menu mandiri ditelusuri ke gate terkait.

| Requirement ID | Feature ID / gate |
|---|---|
| FR-001 | FEAT-PD-01, FEAT-PD-03, FEAT-SP-01, FEAT-IV-01 |
| FR-002 | FEAT-PD-04, FEAT-CS-02 |
| FR-003 | FEAT-IV-02 |
| FR-004 | FEAT-PD-05, FEAT-CS-02 |
| FR-005 | FEAT-PD-06 |
| FR-006 | FEAT-PD-06 |
| FR-007 | FEAT-PD-07, FEAT-CS-02 |
| FR-008 | FEAT-DB-03, FEAT-PD-08, FEAT-PD-09, FEAT-PD-10, FEAT-RP-02 |
| FR-009 | FEAT-DB-04, FEAT-PD-11 |
| FR-010 | FEAT-DB-04, FEAT-PD-11, FEAT-SE-06 |
| FR-011 | FEAT-PD-12, FEAT-CS-03 |
| FR-012 | FEAT-PD-12, FEAT-CS-03 |
| FR-013 | FEAT-SP-01, FEAT-SP-02 |
| FR-014 | FEAT-SP-01, FEAT-SP-05, FEAT-SP-06, FEAT-SP-11, FEAT-SP-12, FEAT-RP-03 |
| FR-015 | FEAT-SP-03, FEAT-SP-04, FEAT-SP-06, FEAT-SP-11, FEAT-RP-03 |
| FR-016 | FEAT-DB-06, FEAT-SP-07, FEAT-IV-08 |
| FR-017 | FEAT-SP-08, FEAT-SP-09, FEAT-FN-04 |
| FR-018 | FEAT-SP-10 |
| FR-019 | FEAT-DB-05, FEAT-IV-01, FEAT-IV-05, FEAT-IV-06, FEAT-RP-04 |
| FR-020 | FEAT-IV-03 |
| FR-021 | FEAT-IV-03 |
| FR-022 | FEAT-IV-04, FEAT-IV-06, FEAT-IV-07, FEAT-RP-04, FEAT-SE-06 |
| FR-023 | FEAT-PD-01, FEAT-PD-02, FEAT-SP-05, FEAT-CS-01 |
| FR-024 | FEAT-PD-02 |
| FR-025 | FEAT-CS-01, FEAT-CS-04 |
| FR-026 | FEAT-CS-05 |
| FR-027 | FEAT-CS-06 |
| FR-028 | FEAT-CS-07 |
| FR-029 | FEAT-CS-10, FEAT-SE-02, FEAT-SE-03 |
| FR-030 | FEAT-CS-10, FEAT-CS-11, FEAT-SE-04 |
| FR-031 | FEAT-FN-05 |
| FR-032 | FEAT-FN-01, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN-09, FEAT-RP-08, FEAT-RP-09 |
| FR-033 | FEAT-CS-12 |
| FR-034 | FEAT-CS-08, FEAT-MB-01, FEAT-MB-02, FEAT-MB-03, FEAT-MB-09, FEAT-MB-10, FEAT-RP-06 |
| FR-035 | FEAT-CS-08, FEAT-MB-07, FEAT-MB-09, FEAT-MB-11, FEAT-RP-07 |
| FR-036 | FEAT-MB-08, FEAT-MB-09, FEAT-MB-11, FEAT-RP-07 |
| FR-037 | FEAT-MB-12, FEAT-RP-07 |
| FR-038 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06, FEAT-MB-09, FEAT-RP-06 |
| FR-039 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-RP-06 |
| FR-040 | FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN-04, FEAT-RP-08 |
| FR-041 | FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN-09, FEAT-RP-09 |
| FR-042 | FEAT-DB-07, FEAT-SP-12, FEAT-CS-11, FEAT-FN-03, FEAT-SE-01, FEAT-SE-06 |
| FR-043 | FEAT-SE-01 |
| FR-044 | FEAT-SE-01, FEAT-SE-10 |
| FR-045 | FEAT-DB-01, FEAT-DB-02, FEAT-DB-05, FEAT-RP-01, FEAT-RP-05 |
| FR-046 | FEAT-DB-07 |
| FR-047 | FEAT-RP-11, FEAT-SE-05, FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON-04, FEAT-ON-05, FEAT-ON-06, FEAT-ON-09 |
| FR-048 | FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON-04, FEAT-ON-05, FEAT-ON-09 |
| FR-049 | FEAT-DB-01, FEAT-DB-02, FEAT-RP-01, FEAT-RP-05, FEAT-RP-10, FEAT-ON-04 |
| FR-050 | FEAT-CS-13 |
| NFR-01 | FEAT-CS-01, FEAT-RP-10 |
| NFR-02 | FEAT-SP-06, FEAT-IV-04, FEAT-IV-05, FEAT-CS-01, FEAT-CS-07, FEAT-CS-12 |
| NFR-03 | FEAT-SP-10, FEAT-IV-06, FEAT-SE-06, FEAT-SE-10, FEAT-ON-07, FEAT-ON-08 |
| NFR-04 | FEAT-RP-11, FEAT-SE-05, FEAT-ON-06, FEAT-ON-07 |
| NFR-05 | FEAT-RP-11, FEAT-SE-05, FEAT-SE-09 |
| NFR-06 | FEAT-SE-07, FEAT-SE-08, FEAT-ON-08 |
| NFR-07 | FEAT-SE-04 |
| NFR-08 | §8–9 seluruh fitur UI |
| CT-01 | §2, §10 semua fitur lokal |
| CT-02 | §6, §10 topologi dan akses |
| CT-03 | FEAT-ON-07, FEAT-ON-08, FEAT-ON-09 |
| CT-04 | FEAT-ON-01, FEAT-ON-02, FEAT-ON-09 |
| CT-05 | §12 gate rilis |
| BR-01 | FEAT-PD-04, FEAT-IV-02 |
| BR-02 | FEAT-PD-02, FEAT-PD-05 |
| BR-03 | FEAT-PD-06, FEAT-PD-07, FEAT-CS-02 |
| BR-04 | FEAT-DB-03, FEAT-PD-08, FEAT-PD-10, FEAT-SP-04, FEAT-RP-02 |
| BR-05 | FEAT-DB-03, FEAT-PD-08, FEAT-PD-10, FEAT-PD-11, FEAT-RP-02 |
| BR-06 | FEAT-DB-03, FEAT-PD-09, FEAT-PD-10, FEAT-SP-09, FEAT-RP-02 |
| BR-07 | FEAT-PD-12, FEAT-CS-03 |
| BR-08 | FEAT-DB-06, FEAT-SP-02, FEAT-SP-05, FEAT-SP-07, FEAT-SP-12, FEAT-IV-08 |
| BR-09 | FEAT-SP-08, FEAT-SP-09, FEAT-FN-04 |
| BR-10 | FEAT-IV-03, FEAT-IV-04, FEAT-IV-07 |
| BR-11 | FEAT-CS-05, FEAT-CS-06 |
| BR-12 | FEAT-CS-07 |
| BR-13 | FEAT-CS-04, FEAT-FN-05, FEAT-FN-08 |
| BR-14 | FEAT-CS-08, FEAT-MB-01, FEAT-MB-02, FEAT-MB-07, FEAT-MB-10, FEAT-MB-11 |
| BR-15 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06 |
| BR-16 | FEAT-MB-08, FEAT-MB-12 |
| BR-17 | FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-RP-08 |
| BR-18 | FEAT-FN-03, FEAT-SE-01 |
| BR-19 | FEAT-CS-13 |
| DM-01 | §12, §13 ekspor dan observasi |
| DM-02 | §10, §12 migrasi barang dan saldo |
| DM-03 | §12 migrasi tambahan sesuai scope |
| DM-04 | FEAT-SE-08 |
| DM-05 | FEAT-SE-04 |
| FR-051 | FEAT-DB-02 |
| FR-052 | FEAT-DB-03, FEAT-RP-02 |
| FR-053 | FEAT-DB-06, FEAT-IV-08 |
| FR-054 | FEAT-SP-04 |
| FR-055 | FEAT-SP-05 |
| FR-056 | FEAT-MB-03 |
| FR-057 | FEAT-MB-09 |
| FR-058 | FEAT-MB-11 |
| FR-059 | FEAT-FN-01, FEAT-RP-08 |
| FR-060 | FEAT-FN-05 |
| FR-061 | FEAT-FN-07 |
| FR-062 | FEAT-RP-03 |
| FR-063 | FEAT-RP-05 |
| FR-064 | FEAT-RP-06 |
| FR-065 | FEAT-RP-07 |
| FR-066 | FEAT-RP-10 |
| FR-067 | FEAT-SE-02 |
| FR-068 | FEAT-SE-04 |
| FR-069 | FEAT-SE-06 |
| FR-070 | FEAT-ON-03 |
| FR-071 | FEAT-ON-04 |
| FR-072 | FEAT-ON-05 |
| FR-073 | FEAT-ON-07 |
| FR-074 | FEAT-ON-08 |
| FR-075 | FEAT-ON-09 |

### 11.1 Rekonsiliasi relasi requirement parsial

Review kartu aktual menemukan 33 relasi parsial; jumlah ini cocok dengan ringkasan sebelumnya. Semua kartu tersebut diperiksa. Penambahan 25 FR dan penajaman lima FR existing menutup relasi spesifikasi; bukan persetujuan bisnis atau bukti implementasi.

| Feature ID | Target | Requirement langsung | Hasil |
|---|---|---|---|
| FEAT-DB-02 | Jumlah dan rata-rata transaksi | FR-051 | Baru; validasi/review tetap berlaku |
| FEAT-DB-03 | Laba kotor dan margin | FR-052 | Baru; validasi/review tetap berlaku |
| FEAT-DB-06 | Peringatan kedaluwarsa | FR-053 | Baru; validasi/review tetap berlaku |
| FEAT-SP-01 | Master supplier | FR-013 | Existing diperjelas |
| FEAT-SP-04 | Perbandingan penawaran supplier | FR-054 | Baru; validasi/review tetap berlaku |
| FEAT-SP-05 | Penerimaan melalui barcode | FR-055 | Baru; validasi/review tetap berlaku |
| FEAT-IV-01 | Saldo persediaan | FR-019 | Existing diperjelas |
| FEAT-IV-08 | Pemantauan kedaluwarsa | FR-053 | Baru; validasi/review tetap berlaku |
| FEAT-MB-02 | Identifikasi member | FR-034 | Existing diperjelas |
| FEAT-MB-03 | Pengelompokan member | FR-056 | Baru; validasi/review tetap berlaku |
| FEAT-MB-09 | Riwayat transaksi member | FR-057 | Baru; validasi/review tetap berlaku |
| FEAT-MB-11 | Rekap tagihan | FR-058 | Baru; validasi/review tetap berlaku |
| FEAT-FN-01 | Kas masuk dan keluar | FR-059 | Baru; validasi/review tetap berlaku |
| FEAT-FN-05 | Modal awal shift | FR-060 | Baru; validasi/review tetap berlaku |
| FEAT-FN-07 | Selisih kas | FR-061 | Baru; validasi/review tetap berlaku |
| FEAT-FN-09 | Struk tutup shift | FR-041 | Existing diperjelas |
| FEAT-RP-02 | Keuntungan dan margin | FR-052 | Baru; validasi/review tetap berlaku |
| FEAT-RP-03 | Pembelian per supplier | FR-062 | Baru; validasi/review tetap berlaku |
| FEAT-RP-05 | Produk terlaris | FR-063 | Baru; validasi/review tetap berlaku |
| FEAT-RP-06 | Laporan membership | FR-064 | Baru; validasi/review tetap berlaku |
| FEAT-RP-07 | Piutang dan pelunasan | FR-065 | Baru; validasi/review tetap berlaku |
| FEAT-RP-08 | Keuangan operasional | FR-059 | Baru; validasi/review tetap berlaku |
| FEAT-RP-10 | Ekspor Excel lokal | FR-066 | Baru; validasi/review tetap berlaku |
| FEAT-SE-02 | Identitas toko | FR-067 | Baru; validasi/review tetap berlaku |
| FEAT-SE-03 | Logo dan tagline struk | FR-029 | Existing diperjelas |
| FEAT-SE-04 | Konfigurasi printer | FR-068 | Baru; validasi/review tetap berlaku |
| FEAT-SE-06 | Audit aktivitas | FR-069 | Baru; validasi/review tetap berlaku |
| FEAT-ON-03 | Grafik dan persentase performa | FR-070 | Baru; validasi/review tetap berlaku |
| FEAT-ON-04 | Perbandingan antarperiode | FR-071 | Baru; validasi/review tetap berlaku |
| FEAT-ON-05 | Target penjualan | FR-072 | Baru; validasi/review tetap berlaku |
| FEAT-ON-07 | Telegram Bot | FR-073 | Baru; validasi/review tetap berlaku |
| FEAT-ON-08 | Backup terenkripsi Google Drive | FR-074 | Baru; validasi/review tetap berlaku |
| FEAT-ON-09 | Custom dashboard Apps Script | FR-075 | Baru; validasi/review tetap berlaku |

## 12. Release Scope and Readiness

Prioritas fitur bersifat sementara dan harus ditinjau bersama koordinator/pengelola. Pertahankan core offline: autentikasi, barang, transaksi tunai/QRIS manual, shift, penerimaan dan mutasi, laporan, backup/restore dan installer. Existing code bukan bukti lulus UAT. PR #59 adalah checkpoint demo dan tidak memberi persetujuan produksi. Semua fitur tambahan, termasuk membership, supplier, konversi satuan, EDC, split payment, opname dan keuangan, hanya menjadi gate wajib bila masuk scope rilis yang disahkan. P0 tidak mengesahkan SOP pending.

Sebelum rilis: review DECISIONS/PRD/AUTHORIZATION dan validasi penajaman requirement; validasi data ekspor, saldo awal, data tambahan sesuai scope (DM-01–03); rehearsal backup, rollback, rekonsiliasi (DM-04); uji PC, scanner, printer, cash drawer (DM-05); uji akses langsung, transaksi offline, interupsi, retry, stok, pembayaran, sync dan restore. Seluruh AC wajib harus lulus dan diterima; penundaan serta kebutuhan belum selesai dicatat dan disetujui. Target Januari 2027 bersifat sementara. Tidak ada klaim GO pada dokumen ini.

## 13. Pending Questions

Pertanyaan berikut dipertahankan dari register bisnis; lihat PROJECT-CONTEXT §18 dan REQUIREMENTS §11/15 untuk sumber serta ID detail. Tidak ada angka pajak, HPP, limit atau rumus setoran yang ditetapkan sebagai default produksi.

- BIZ-01 — Konversi stok PCS, dus dan paket

- BIZ-02 — Barcode setiap satuan atau varian

- BIZ-03 — Produk paket vs varian penjualan

- BIZ-04 — Formula HPP

- BIZ-05 — Formula markup dan margin

- BIZ-06 — PPN

- BIZ-07 — Kewenangan diskon

- BIZ-08 — Prosedur penerimaan

- BIZ-09 — Persetujuan pembayaran supplier dari kasir

- BIZ-10 — Faktur pembelian dan faktur pajak

- BIZ-11 — Stock opname

- BIZ-12 — Batas kredit member

- BIZ-13 — Alokasi belanja bulanan

- BIZ-14 — Sisa alokasi pergantian bulan

- BIZ-15 — Pelunasan piutang dan potongan gaji

- BIZ-16 — Pemisahan alokasi dan piutang

- BIZ-17 — Laporan dan struk setoran akhir shift

- BIZ-18 — Ekspor Ritelteam POS

- BIZ-19 — Migrasi data

- BIZ-20 — Printer, scanner, cash drawer dan PC

- BIZ-21 — Hak akses setiap pengguna

- BIZ-22 — Persetujuan jarak jauh

- BIZ-23 — Tanggal go-live resmi

- BIZ-24 — Topologi perangkat desktop

- BIZ-25 — Pembayaran kartu melalui EDC

Tambahan review PROMPT 03: definisi rata-rata transaksi, periode dan metrik produk terlaris; denominator performa; sumber target penjualan; kebutuhan konfigurasi printer; batas akses audit dan detail member; ambang peringatan kedaluwarsa; format report online per profil. Validasi aset SAM Mart dan tagline dengan pengelola. Pertahankan status implementasi terpisah dari persetujuan.

## 14. Deferred Features

- Retur/void/refund otomatis: PRD existing menunda; FR-050/BR-19 menentukan kebutuhan scope tersendiri. Jangan menghapus histori.
- Telegram Bot dan Drive backup terenkripsi: opsi lanjutan sesuai CTX, memiliki requirement FR-073 dan FR-074 dengan readiness DEFERRED; review biaya, keamanan, data dan restore sebelum diaktifkan.
- Custom dashboard Apps Script: setelah alasan bisnis/ketidakcukupan Looker Studio terbukti.
- Layar pelanggan: dinonaktifkan pada desain MVP existing, bukan penghapusan permanen.
- API perbankan otomatis, QRIS otomatis, split selain tunai+QRIS, remote approval, LAN/distributed DB/multi-PC sync, akses SQLite/backend langsung dari internet: di luar cakupan awal; tidak diotorisasi oleh katalog ini.

## 15. References

Sumber lokal: PROJECT-CONTEXT.md v0.1.1, REQUIREMENTS.md v0.1.1, PROMPT 03 (3 Desember 2026). Snapshot berikut adalah commit yang dipakai untuk pembacaan file, sama dengan merge commit historis PR #59 menurut konteks sebelumnya; HEAD terbaru tidak diperiksa ulang pada tugas ini. Referensi kode membuktikan keberadaan jalur UI yang diperiksa, bukan hasil uji.

- [AGENTS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md)

- [docs/product/PRD.md v0.3.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md)

- [docs/product/DECISIONS.md v0.2.3](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md)

- [docs/architecture/DESIGN_SYSTEM.md v0.2.0](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DESIGN_SYSTEM.md)

- [docs/ui-ux/UI_UX_ADMIN.md v0.2.0](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/ui-ux/UI_UX_ADMIN.md)

- [docs/ui-ux/UI_UX_CASHIER.md v0.1.0](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/ui-ux/UI_UX_CASHIER.md)

- [frontend/src/App.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/App.tsx)

- [frontend/src/main.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/main.tsx)

- [frontend/src/app/navigation.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/app/navigation.ts)

- [frontend/src/api/types.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/api/types.ts)

- [frontend/package.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/package.json)

- [frontend/src/styles/tokens.css](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/styles/tokens.css)

- [frontend/src/styles/app.css](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/styles/app.css)

- [frontend/src/styles/admin.css](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/styles/admin.css)

- [frontend/src/styles/cashier.css](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/styles/cashier.css)

- [frontend/src/pages/DashboardPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/DashboardPage.tsx)

- [frontend/src/pages/ProductsPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/ProductsPage.tsx)

- [frontend/src/pages/ReceivingPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/ReceivingPage.tsx)

- [frontend/src/pages/StockAdjustmentPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/StockAdjustmentPage.tsx)

- [frontend/src/pages/CashierPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/CashierPage.tsx)

- [frontend/src/pages/ShiftDemoPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/ShiftDemoPage.tsx)

- [frontend/src/pages/ReceiptPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/ReceiptPage.tsx)

- [frontend/src/pages/ReportsPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/ReportsPage.tsx)

- [frontend/src/pages/AccountsPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/AccountsPage.tsx)

- [frontend/src/pages/BackupPage.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/pages/BackupPage.tsx)

- [frontend/src/components/AppShell.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/components/AppShell.tsx)

- [frontend/src/components/Button.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/components/Button.tsx)

- [frontend/src/components/ConfirmDialog.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/components/ConfirmDialog.tsx)

- [frontend/src/components/StockBadge.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/components/StockBadge.tsx)

- [PR #59 — checkpoint demo](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — dirujuk melalui konteks/hasil pemeriksaan sebelumnya, bukan audit PR ulang.

Catatan revisi lintas dokumen: lima file lokal dan PROJECT-CONTEXT v0.1.1 ditinjau; tidak ada audit repository/runtime baru, observasi atau perubahan data. GLOBAL DOCUMENTATION INSTRUCTIONS terpisah belum tersedia; instruksi eksplisit revisi diterapkan.

## 16. Revision History

| Versi | Tanggal | Perubahan | Status |
|---|---|---|---|
| 0.1.0 | 2026-12-03 | Katalog sepuluh modul; navigasi target 8/5/4 dan 5/3; token existing; matriks requirement; gap dan gate validasi. | DRAFT |
| 0.1.1 | 2026-12-03 | Revisi terkoordinasi: rekonsiliasi requirement, readiness, bukti dan referensi antardokumen sesuai cakupan dokumen. | DRAFT |
