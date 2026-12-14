# OBSERVATION-CHECKLIST — SAM Mart POS V2

> **Draf paket `B-11` — bukan dokumen aktif.** Berkas ini disusun dari [`OBSERVATION-CHECKLIST.md`](../../../research/OBSERVATION-CHECKLIST.md) `v0.1.1`, [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) `v0.1.1` (`A-01`), serta `A-02`–`A-04` dan `B-01`–`B-10` pada `master` `01b3e0a`. Dokumen aktif tetap `docs/research/OBSERVATION-CHECKLIST.md` `v0.1.1` sampai koordinator menyetujui integrasi. **Foto asli observasi belum diverifikasi independen; tidak ada SOP, kompatibilitas hardware, migrasi, atau UAT yang dinyatakan lulus oleh dokumen ini.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Field Observation & Validation Checklist — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.1-DRAFT` — kandidat pengganti [`OBSERVATION-CHECKLIST.md`](../../../research/OBSERVATION-CHECKLIST.md) `v0.1.1` |
| Status | `DRAFT` — menunggu review koordinator & validasi lapangan pengelola |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & Naazmi (QA/Dokumentasi) |
| Paket | `B-11` — Master Prompt Library v2.0; prasyarat `A-01`–`A-04`, `B-02` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/OBSERVATION-CHECKLIST.md` |
| Lokasi target | `docs/research/OBSERVATION-CHECKLIST.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-11-observation-checklist`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | `A-01`–`A-04` (`docs/planning/v2/baseline/`) & [`REQUIREMENTS.md`](REQUIREMENTS.md) (`B-02`) |

## 2. Legacy Checklist Preservation

Seluruh **`69` butir cek lapangan** dari `OBSERVATION-CHECKLIST.md` `v0.1.1` §7 dipertahankan kanonis: `A-01`..`A-06` (Perangkat & Akses), `B-01`..`B-08` (Master Barang), `C-01`..`C-08` (Harga & Supplier), `D-01`..`D-10` (Penerimaan & Persediaan), `E-01`..`E-09` (Kasir), `F-01`..`F-09` (Membership), `G-01`..`G-08` (Keuangan & Setoran), `H-01`..`H-06` (Dashboard & Laporan), dan `I-01`..`I-05` (Migrasi & Ekspor), beserta `Q-01`..`Q-18` (§8) dan `BIZ-01`..`BIZ-25` (§10).

### 2.1 Disposisi Isi `OBSERVATION-CHECKLIST.md` Aktif `v0.1.1` (§1–§14)

| Bagian `v0.1.1` | Isi Utama `v0.1.1` | Disposisi | Padanan di Draf `0.2.0-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.1.1`, baseline `a30b184` | **Diganti draf ini** | §1 Document Control | Versi diperbarui ke `0.2.0-DRAFT`, baseline `01b3e0a`/`09d990f`. |
| §2 Purpose and Scope | Tujuan pra-observasi 7 Des | **Diganti draf ini** | §2 & §4 | Diperbarui dari pra-observasi menjadi status pasca-konsolidasi `A-01`. |
| §3 Observation Ethics and Permissions | Aturan izin & penyamaran PII | **Dipertahankan** | §14 Privacy and Evidence Handling | Aturan izin pengelola & larangan PII/foto mentah di Git dipertahankan. |
| §4 Preparation Checklist | Daftar persiapan sebelum ke toko | **Dipertahankan** (historis) | §2 & §13 | Dipertahankan sebagai jejak persiapan `V2-TASK-002`. |
| §5 Team Responsibilities | Pembagian PIC lapangan | **Diganti draf ini** | §5 & §13 | Diselaraskan dengan status `V2-WP-002` (`V2-TASK-002..006`). |
| §6 Observation Priorities | Prioritas A/B/C | **Diganti draf ini** | §10 BIZ/U/VAL Follow-up | Dipisahkan menjadi blokir Hari-1 vs blokir aktivasi fitur. |
| §7 Module Observation Checklists | `69` butir (`A-01..I-05`) | **Diganti draf ini** | §5 Updated Checklist by Module | Diperbarui dengan hasil `A-01` (`OBSERVED SUMMARY`/`REPORTED`/`NOT OBSERVED`). |
| §8 Interview Questions | `Q-01`..`Q-18` | **Dipertahankan** (diperluas) | §11 Interview Questions | Seluruh `Q-01..18` dipertahankan + ditambah `Q-V2-01..12` pasca-`A-04`. |
| §9 Evidence Collection Template | Template pencatatan bukti | **Dipertahankan** | §3 & §12 | Dipertahankan untuk validasi lanjutan `VAL-01..09` & `D-04`. |
| §10 Business Rule Validation Register | `BIZ-01`..`BIZ-25` | **Diganti draf ini** | §10 BIZ/U/VAL Follow-up | Diperluas dengan `U-01..27`, `VAL-01..09`, owner, & gate rilis. |
| §11 Limited-time Observation Plan | Skenario 30/60/120 menit | **Dipertahankan** (historis) | §12 Field Test Plan | Dipertahankan sebagai referensi kunjungan lanjutan. |
| §12 Post-observation Activities | Langkah pasca-observasi | **Diganti draf ini** | §13 & §15 | Diarahkan ke laporan formal `V2-WP-002` & `D-04`. |
| §13 References | Rujukan awal | **Dipertahankan** | §1 & §4 | Dipertahankan dengan pembaruan ke `A-01`–`A-04`. |
| §14 Revision History | Riwayat `0.1.0` & `0.1.1` | **Dipertahankan** | §17 Revision History | Seluruh baris lama dipertahankan utuh di §17. |

*(Ringkasan disposisi `v0.1.1`: `7` bagian **Dipertahankan**, `7` bagian **Diganti draf ini**, dan `0` bagian **Dibuang**.)*

## 3. Evidence Classification

Mengikuti `OBSERVATION-RESULTS.md` `v0.1.1` §5 (`A-01`):
- **`DIRECTLY VERIFIED`:** Naskah konsolidasi `A-01` diperiksa langsung sebagai teks; **tidak** diberikan pada 14 foto tahap-1 maupun 99 foto tahap-2 karena berkas foto asli tidak tersedia di repository.
- **`OBSERVED SUMMARY`:** Ringkasan tampilan UI RitelTeam tersedia di `A-01`, **bukan** bukti perilaku backend, data tersimpan, atau SOP disahkan.
- **`REPORTED`:** Informasi lisan/catatan koordinator atau narasumber (belum diverifikasi dokumen resmi).
- **`INFERRED`:** Interpretasi analis yang wajib divalidasi ulang pengelola.
- **`EXTERNAL REFERENCE`:** Rujukan eksternal di luar sistem RitelTeam (contoh: `OBS2-063`), **tidak** boleh dilabeli fitur RitelTeam teramati.
- **`NOT OBSERVED` / `PENDING VALIDATION` / `NOT APPLICABLE`:** Belum ada bukti lapangan atau masih menunggu pengesahan resmi.

## 4. Observation Coverage Matrix

Baseline `A-01` yang direkonsiliasi dalam checklist ini (verifikasi jumlah terhadap `OBSERVATION-RESULTS.md` `v0.1.1`):
- **Bukti Observasi (`114` ID):** `OBS1-001`..`OBS1-015` (15 ID tahap 1) dan `OBS2-001`..`OBS2-099` (99 ID tahap 2).
- **Temuan (`86` ID):** `F01`..`F86` (termasuk `F55` & `F69` yang sebelumnya `MAPPING PENDING` di `A-02` dan terkonfirmasi belum ada di kode pada `A-03`).
- **Notulensi (`44` ID):** `NOT-001`..`NOT-044`.
- **Kebutuhan Tambahan (`30` ID):** `ADD-001`..`ADD-030` (terpetakan eksplisit pada `FEATURES.md` §9.1).
- **Ketidakpastian (`27` ID):** `U-01`..`U-27`.
- **Validasi & Aturan Bisnis:** `BIZ-01`..`BIZ-25` (`25` ID) dan `VAL-01`..`VAL-09` (`9` ID).

## 5. Updated Checklist by Module

### 5.1 Ringkasan Modul (`9` Modul)

| Modul (`v0.1.1` §7) | Butir Cek | Status Pasca-`A-01` | Bukti `OBS`/`F`/`NOT` Terkait | Bukti Kurang / Tindak Lanjut | Pemilik & Gate |
| --- | --- | --- | --- | --- | --- |
| **A. Perangkat & Akses** (`A-01`..`A-06`) | `6` butir | `REPORTED` / `NOT OBSERVED` | `F38`, `F68`, `NOT-017/030` | Model PC, Windows, scanner, printer, drawer, topologi Admin/Kru (`BIZ-20/21/24`, `VAL-04`) | David, Rahmat, Naazmi / `M-PROD-MIG` |
| **B. Master Barang** (`B-01`..`B-08`) | `8` butir | `OBSERVED SUMMARY` / `PENDING` | `OBS1-002..007`, `OBS2-009..015`, `F03/10/16/19/20/26/72` | Rasio satuan resmi, paket komponen, varian, departemen (`OBS2-015`), batas diskon (`BIZ-01..03/07`) | David, Syafroni / `M-PROD-CORE` |
| **C. Harga & Supplier** (`C-01`..`C-08`) | `8` butir | `OBSERVED SUMMARY` / `PENDING` | `OBS2-025..033`, `F04/09/14/18/22/24/81` | Formula HPP resmi, markup vs margin, status PPN, pembulatan (`U-06/07`, `BIZ-04..06`) | David, Rahmat / `M-PROD-CORE` |
| **D. Penerimaan & Persediaan** (`D-01`..`D-10`) | `10` butir | `OBSERVED SUMMARY` / `PENDING` | `OBS1-012..014`, `OBS2-010/034..062`, `F02/39/44..46/70/71/83` | SOP terima tanpa/dengan PO, tempo/konsinyasi (`U-09`, `WP-054/055`), *freeze* opname (`BIZ-08..11`) | Rahmat, Naazmi / `M-PROD-CORE` |
| **E. Kasir** (`E-01`..`E-09`) | `9` butir | `OBSERVED SUMMARY` / `PENDING` / `NOT OBSERVED` | `OBS2-066`, `OBS2-068`..`070`, `OBS2-073`..`075`, `F32`, `F52`, `F53`, `F59`, `F62`, `F63`, `F65`, `NOT-005`..`010`, `NOT-013` | Bukti QRIS BRI / Transfer BRI / EDC sukses vs master, split parsial, modal awal buka shift, SOP retur (`VAL-01/02`, `BIZ-17/25`) | Syafroni, Rahmat / `M-PROD-CORE` |
| **F. Membership** (`F-01`..`F-09`) | `9` butir | `REPORTED` / `PENDING` | `OBS1-015`, `OBS2-076..084`, `F30/55/57/63/64/69`, `NOT-010` | Wajib tidaknya kredit/alokasi Hari-1 (`VAL-02`), limit, carry-over/reset, potongan gaji (`BIZ-12..16`) | David, Rahmat / `M-PROD-CORE` |
| **G. Keuangan & Setoran** (`G-01`..`G-08`) | `8` butir | `REPORTED` / `PENDING` | `OBS2-085..092`, `F67/76`, `NOT-035..044` | Contoh form setoran, modal awal, kas keluar supplier, persetujuan selisih (`VAL-05`, `BIZ-09/17`) | David, Naazmi / `M-PROD-CORE` |
| **H. Dashboard & Laporan** (`H-01`..`H-06`) | `6` butir | `OBSERVED SUMMARY` / `NOT OBSERVED` | `OBS1-001`, `OBS2-051/093..099`, `F42/43` | Definisi Pareto/Last Pareto (`U-16`), laporan supplier/departemen (`VAL-07`), hak Manajer/Owner (`BIZ-22`) | David, Syafroni / `M-PROD-CORE` |
| **I. Migrasi & Ekspor** (`I-01`..`I-05`) | `5` butir | `NOT OBSERVED` / `PENDING` | `U-22`, `DM-01..05` | Sampel ekspor RitelTeam (`VAL-03`), tanggal akhir langganan (`VAL-08`), izin data (`BIZ-18/19/23`) | David, Rahmat, Naazmi / `M-PROD-MIG` |

### 5.2 Enumerasi `69` Butir Cek Lapangan (`A-01..I-05`)

| ID Butir | Isi Cek (`v0.1.1` §7) | Status Pasca-`A-01` | Bukti `OBS`/`F`/`NOT` Terkait | Tindak Lanjut |
| --- | --- | --- | --- | --- |
| `A-01` | Jumlah PC, perangkat Admin/Kru Stok dan pemakaian bersamaan/bergantian | `REPORTED` | `F38`, `NOT-017`, `NOT-030` | Konfirmasi jumlah PC aktual & apakah Admin/Kru Stok bergantian atau terpisah (`VAL-04`, `BIZ-20/24`) |
| `A-02` | spesifikasi Windows, CPU, RAM, disk | `NOT OBSERVED` | — | Catat spesifikasi PC kasir & admin aktual di toko (`VAL-04`, `A-B04-40`) |
| `A-03` | model printer, scanner, cash drawer dan driver | `NOT OBSERVED` | `F38` | Inventaris model & antarmuka scanner USB HID, printer ESC/POS, cash drawer, EDC (`VAL-04`) |
| `A-04` | login, registrasi perangkat, pergantian akun dan shift | `OBSERVED SUMMARY` | `OBS2-064`, `F68`, `NOT-001`, `NOT-017` | Validasi alur login lokal, pergantian kasir/shift, & prosedur saat petugas berhalangan (`BIZ-20/21`) |
| `A-05` | izin tiap role | `REPORTED` | `F42`, `F43`, `F68`, `NOT-030` | Sahkan matriks izin `SYSTEM_ADMIN`/`ADMIN`/`CASHIER`/`STOCK_CREW` & Manajer/Owner (`BIZ-21/22`) |
| `A-06` | kebutuhan internet dan penanganan gangguan | `NOT OBSERVED` | — | Konfirmasi kesiapan operasi offline penuh & SOP gangguan listrik/jaringan (`BIZ-24`, `VAL-06`) |
| `B-01` | Kategori | `OBSERVED SUMMARY` | `OBS1-002`, `OBS2-015`, `F19` | Konfirmasi kebutuhan hierarki departemen vs kategori datar (`OBS2-015`, `VAL-07`) |
| `B-02` | satuan dasar dan jual | `OBSERVED SUMMARY` | `OBS1-003`, `OBS2-009`, `F03` | Konfirmasi aturan satuan dasar terkecil & satuan jual aktif (`BIZ-01`) |
| `B-03` | PCS/dus/paket dan rasio | `OBSERVED SUMMARY` | `OBS1-004`, `OBS2-011`, `F03`, `F10` | Verifikasi contoh nyata rasio PCS/dus/paket & pembulatan konversi (`BIZ-01`, `U-06`) |
| `B-04` | barcode setiap satuan | `OBSERVED SUMMARY` | `OBS1-005`, `OBS2-012`, `F16` | Konfirmasi kebijakan barcode unik per satuan & penjagaan *leading zero* (`BIZ-02`) |
| `B-05` | paket komponen | `PENDING` | `F20`, `F26` | Konfirmasi pemakaian produk bundel/paket & aturan pengurangan stok komponen (`BIZ-03`) |
| `B-06` | varian | `PENDING` | `F20`, `F72` | Konfirmasi apakah varian (rasa/ukuran) dipakai & cara penentuan SKU/harga (`BIZ-03`) |
| `B-07` | diskon | `OBSERVED SUMMARY` | `OBS1-006`, `OBS2-013`, `F72` | Sahkan jenis diskon, batas kewenangan kasir/admin, & dasar perhitungan (`BIZ-07`) |
| `B-08` | pencarian nama/barcode dan informasi hasil scan | `OBSERVED SUMMARY` | `OBS1-007`, `OBS2-014`, `F03` | Konfirmasi kolom wajib tampil saat scan/pencarian (`SKU`, stok, harga, satuan) |
| `C-01` | Harga beli/jual | `OBSERVED SUMMARY` | `OBS2-025`, `OBS2-026`, `F04` | Verifikasi input harga beli/jual per satuan & riwayat perubahan (`BIZ-04/05`) |
| `C-02` | HPP | `OBSERVED SUMMARY` | `OBS2-027`, `F04`, `F09` | Konfirmasi rumus HPP resmi & presisi pecahan (`49.300/24`, `BIZ-04`, `U-06`) |
| `C-03` | markup versus margin | `PENDING` | `F14` | Konfirmasi apakah penetapan harga memakai markup atas HPP atau margin atas jual (`BIZ-05`, `U-07`) |
| `C-04` | perlakuan pajak dan faktur pajak | `PENDING` | `F18` | Konfirmasi status PKP/PPN toko & apakah harga sudah termasuk pajak (`BIZ-06`, `U-07`) |
| `C-05` | pembulatan | `PENDING` | `F22` | Sahkan aturan pembulatan harga pecahan & total nota (`A-B04-41`, `BIZ-04/05`, `U-06`) |
| `C-06` | perubahan harga beli | `OBSERVED SUMMARY` | `OBS2-028`, `OBS2-029`, `F24` | Konfirmasi prosedur saat harga beli supplier berubah terhadap harga jual (`BIZ-05`) |
| `C-07` | penetapan/persetujuan harga jual | `REPORTED` | `OBS2-030`, `F81` | Konfirmasi siapa berwenang menyetujui perubahan harga jual (`BIZ-05/07`) |
| `C-08` | supplier alternatif | `OBSERVED SUMMARY` | `OBS2-031..033`, `F09`, `F14` | Konfirmasi perlakuan barang sama dari supplier berbeda terhadap biaya perolehan (`BIZ-04/08`) |
| `D-01` | Pemilihan supplier | `OBSERVED SUMMARY` | `OBS2-034`, `OBS2-035`, `F02` | Konfirmasi penerimaan dengan/tanpa PO & pemilihan supplier aktif (`BIZ-08`) |
| `D-02` | scan masuk | `OBSERVED SUMMARY` | `OBS2-036`, `F39` | Validasi alur scan barcode masuk saat penerimaan barang (`BIZ-08`) |
| `D-03` | jumlah dan harga | `OBSERVED SUMMARY` | `OBS1-014`, `OBS2-037..040`, `F44` | Konfirmasi input kuantitas, satuan beli, & nilai beli per baris (`OBS1-014`, `BIZ-08`) |
| `D-04` | selisih faktur/barang | `PENDING` | `F45`, `F46` | Sahkan SOP penanganan barang kurang/lebih/rusak terhadap faktur (`BIZ-08/10`) |
| `D-05` | faktur pembelian dan pajak | `OBSERVED SUMMARY` | `OBS2-041..044`, `F45` | Konfirmasi dokumen faktur pembelian, pajak, & lampiran yang wajib dicatat (`BIZ-10`) |
| `D-06` | pembayaran pembelian | `PENDING` | `OBS2-045..048` | Konfirmasi kebutuhan pembelian tempo (`WP-055`) & konsinyasi (`WP-054`) pada Hari-1 (`BIZ-10`, `U-09`) |
| `D-07` | batch/kedaluwarsa | `NOT OBSERVED` | `F70`, `F71` | Konfirmasi apakah pelacakan tanggal kedaluwarsa/batch dipakai & wajib (`BIZ-08`) |
| `D-08` | koreksi | `PENDING` | `OBS2-049..052`, `F83` | Sahkan prosedur & otorisasi koreksi penerimaan/stok (`BIZ-08/11`) |
| `D-09` | opname | `OBSERVED SUMMARY` | `OBS2-053..058`, `F46` | Konfirmasi mekanisme *freeze* vs *reset* stok, frekuensi opname, & approval selisih (`BIZ-11`, `U-10`) |
| `D-10` | mutasi dan audit | `OBSERVED SUMMARY` | `OBS1-012`, `OBS1-013`, `OBS2-010`, `OBS2-059..062`, `F83` | Konfirmasi kebutuhan riwayat mutasi & format laporan pembelian (`VAL-07`) |
| `E-01` | Buka shift | `PENDING` | `OBS2-070`, `F52`, `NOT-013` | `OBS2-070`/`F52` hanya konfirmasi tanggal/shift & `NOT-013` 2 shift/hari (belum membuktikan input modal awal buka shift); konfirmasi SOP buka shift (`BIZ-17`) |
| `E-02` | scan dan pilih satuan | `PENDING` | `OBS2-071`, `OBS2-072`, `F60`, `F61`, `NOT-002` | Validasi alur scan (`F60`), cari nama (`F61`), fallback manual, & pemilihan satuan jual di kasir (`BIZ-01/02`) |
| `E-03` | keranjang/diskon | `PENDING` | `OBS2-068`, `OBS2-073`, `F53`, `F62`, `NOT-005` | `OBS2-073`/`NOT-005` mencakup kuantitas keranjang; penerapan & batas otorisasi diskon di kasir tetap `PENDING` (`BIZ-07`) |
| `E-04` | tunai, QRIS, kartu EDC | `OBSERVED SUMMARY` | `OBS2-069`, `F32`, `F59`, `NOT-008`, `NOT-009` | Verifikasi bukti transaksi sukses QRIS BRI / Transfer BRI / EDC vs master (`VAL-01`, `BIZ-25`) |
| `E-05` | split payment | `PENDING` | `F59` | Konfirmasi praktik split payment & SOP jika salah satu metode gagal (`VAL-01`, `BIZ-25`) |
| `E-06` | pembayaran member | `REPORTED` | `OBS2-074`, `F63`, `NOT-003`, `NOT-004`, `NOT-010` | Konfirmasi mekanisme potong alokasi/kredit member di kasir (`VAL-02`, `BIZ-12..14`) |
| `E-07` | batal draft, gagal bayar, retry | `NOT OBSERVED` | — | Sahkan SOP pembatalan draft, *timeout* pembayaran, & pencegahan *double-charge* |
| `E-08` | retur/refund/void | `PENDING` | `OBS2-075`, `F65`, `NOT-006` | `OBS2-075`/`F65`/`NOT-006` menunjukkan pencarian/kebutuhan retur jual; konfirmasi wajib Hari-1 & approval (`VAL-02`) |
| `E-09` | cetak dan cetak ulang | `PENDING` | — | Verifikasi format struk pelanggan & aturan penandaan cetak ulang (`VAL-04`) |
| `F-01` | Jenis dan identifikasi member | `REPORTED` | `OBS1-015`, `OBS2-076`, `F30` | Konfirmasi kategori member & nomor pengenal unik (`BIZ-12`) |
| `F-02` | sumber/besaran alokasi | `REPORTED` | `OBS2-077`, `F55`, `F57` | Konfirmasi sumber & besaran alokasi belanja bulanan serta penanggung jawab (`BIZ-13`) |
| `F-03` | tambah alokasi | `PENDING` | `OBS2-078`, `F55` | Konfirmasi prosedur penambahan alokasi di tengah bulan (`BIZ-13`) |
| `F-04` | sisa alokasi | `PENDING` | `OBS2-079`, `F63` | Konfirmasi apakah sisa alokasi hangus (*reset*) atau *carry-over* (`BIZ-16`) |
| `F-05` | kredit/limit | `REPORTED` | `OBS2-080`, `F64`, `NOT-010` | Konfirmasi kewajiban fitur kredit member pada Hari-1 & batas limit per member (`VAL-02`, `BIZ-12`) |
| `F-06` | cicilan dan pelunasan | `PENDING` | `OBS2-081`, `F69` | Konfirmasi alur pencatatan cicilan & bukti pelunasan piutang (`BIZ-14/15`) |
| `F-07` | tagihan | `PENDING` | `OBS2-082`, `F69` | Konfirmasi format penagihan berkala & pihak penerima laporan tagihan (`BIZ-15`) |
| `F-08` | potongan gaji | `REPORTED` | `OBS2-083`, `F64` | Konfirmasi siklus/tanggal rekap potongan gaji & bukti pelunasan resmi (`BIZ-15`) |
| `F-09` | saldo/piutang saat pergantian bulan | `PENDING` | `OBS2-084`, `F63` | Konfirmasi aturan tutup buku saldo alokasi & piutang akhir bulan (`BIZ-16`) |
| `G-01` | Modal awal | `REPORTED` | `OBS2-085`, `NOT-035`, `NOT-036` | Konfirmasi nominal standar modal awal laci kasir & siapa yang menetapkan (`BIZ-17`) |
| `G-02` | kas masuk/keluar | `REPORTED` | `OBS2-086`, `F67`, `NOT-037`, `NOT-038` | Konfirmasi jenis kas masuk/keluar non-penjualan yang diizinkan dari laci (`BIZ-09/17`) |
| `G-03` | pembayaran supplier dari kas | `REPORTED` | `OBS2-087`, `F76`, `NOT-039` | Konfirmasi SOP & bukti pembayaran supplier langsung memakai uang laci (`BIZ-09`) |
| `G-04` | otorisasi | `PENDING` | `OBS2-088`, `F67`, `NOT-040` | Sahkan siapa berwenang menyetujui kas keluar & koreksi setoran (`BIZ-09/17`) |
| `G-05` | rekonsiliasi QRIS/EDC | `PENDING` | `OBS2-089`, `NOT-041` | Konfirmasi cara mencocokkan total mutasi QRIS/EDC dengan laporan kasir (`VAL-01`, `BIZ-25`) |
| `G-06` | selisih kas | `PENDING` | `OBS2-090`, `F76`, `NOT-042` | Konfirmasi batas toleransi selisih kas & prosedur pencatatan/penggantian (`BIZ-17`) |
| `G-07` | setoran akhir shift | `REPORTED` | `OBS2-091`, `NOT-043` | Kumpulkan contoh form setoran akhir shift yang disamarkan (`VAL-05`, `BIZ-17`) |
| `G-08` | struk dan laporan tutup shift | `OBSERVED SUMMARY` | `OBS2-092`, `NOT-044` | Verifikasi rincian wajib pada struk/rekap tutup shift (`VAL-05`, `BIZ-17`) |
| `H-01` | Informasi Admin, Manajer, Owner | `OBSERVED SUMMARY` | `OBS1-001`, `OBS2-093`, `F42` | Konfirmasi indikator utama yang dibutuhkan masing-masing peran (`VAL-07`, `BIZ-22`) |
| `H-02` | hak akses | `REPORTED` | `OBS2-094`, `F42`, `F43` | Konfirmasi batas *read-only* Manajer/Owner vs akses penuh Admin (`BIZ-21/22`) |
| `H-03` | monitoring dari luar | `REPORTED` | `OBS2-095`, `F43` | Konfirmasi frekuensi kesegaran data & kanal monitoring jarak jauh yang disetujui (`BIZ-22`) |
| `H-04` | kebutuhan approval jarak jauh | `NOT OBSERVED` | — | Konfirmasi apakah persetujuan jarak jauh dibutuhkan atau ditahan pasca-Hari-1 (`BIZ-22`) |
| `H-05` | laporan harian, bulanan, stok, pembelian, keuntungan | `OBSERVED SUMMARY` | `OBS1-012`, `OBS1-013`, `OBS2-051`, `OBS2-096..098` | Konfirmasi format ekspor & kolom laporan wajib Hari-1 (`VAL-07`) |
| `H-06` | definisi indikator dan kesegaran data | `PENDING` | `OBS2-099` | Konfirmasi rumus resmi *Pareto*, *Last Pareto*, omzet, & laba kotor (`U-16`) |
| `I-01` | Format dan batas ekspor | `NOT OBSERVED` | — | Minta sampel ekspor resmi RitelTeam & daftar format yang didukung (`VAL-03`, `U-22`) |
| `I-02` | barang/barcode/satuan, supplier, persediaan/harga, member/alokasi/piutang, histori transaksi, saldo awal | `NOT OBSERVED` | — | Minta kamus kolom & verifikasi kelengkapan seluruh entitas migrasi (`VAL-03`, `BIZ-18/19`, `U-22`) |
| `I-03` | izin penggunaan data | `PENDING` | — | Minta izin tertulis pengelola untuk pemrosesan & penyamaran data migrasi (`BIZ-18/19`) |
| `I-04` | tanggal akhir langganan | `NOT OBSERVED` | — | Konfirmasi tanggal pasti berakhirnya langganan RitelTeam & opsi perpanjangan (`VAL-08`, `BIZ-23`) |
| `I-05` | jadwal cutover | `NOT OBSERVED` | — | Konfirmasi target tanggal cutover, syarat kesiapan, & rencana fallback (`BIZ-23`, `VAL-08`) |

## 6. Hardware and Topology Validation

- **Status Saat Ini:** Seluruh item `A-01..06` belum diverifikasi fisik (`NOT OBSERVED` / `NOT RUN`). Nama perangkat pada laporan tidak membuktikan jumlah PC maupun kompatibilitas driver.
- **Data Wajib Dikumpulkan (`VAL-04`, `BIZ-20`, `BIZ-24`, `A-B04-40`):** Jumlah PC aktual; apakah `ADMIN` dan `STOCK_CREW` memakai PC yang sama bergantian atau terpisah; versi Windows, CPU, RAM, sisa disk; model & antarmuka scanner USB HID, printer thermal ESC/POS, cash drawer, dan terminal EDC.

## 7. Financial and SOP Validation

1. **Contoh Aritmetika `A-01` (`U-06`):** Harga beli `Rp49.300 / 24 = 2.054,1666...` untuk `15` unit menghasilkan `Rp30.812,50` (eksak) vs `Rp30.810` (jika unit dibulatkan integer dulu) vs `Rp30.813` (skala 100/baris). Rumus RitelTeam resmi **belum terbukti** dari satu contoh ini; formula HPP (`BIZ-04`), markup/margin (`BIZ-05`), PPN (`BIZ-06`), dan pembulatan (`A-B04-41`) wajib dikonfirmasi pengelola.
2. **Pembayaran (`BIZ-25`, `VAL-01`):** Keberadaan opsi master QRIS BRI, Transfer BRI, dan Debit EDC pada tangkapan layar **bukan** bukti transaksi sukses atau integrasi API bank. SOP verifikasi bukti merchant, nomor referensi, dan penanganan pembayaran ambigu (`pending/unknown`) wajib disahkan.
3. **Stok & Laporan (`U-10`, `U-16`):** Makna *Pareto* vs *Last Pareto*, *freeze* vs *reset* saat opname, serta pemisahan omzet vs laba kotor wajib dikonfirmasi tertulis oleh pengelola tanpa menyimpulkan rumus dari UI.

## 8. Migration Evidence Requests

Permintaan bukti migrasi (`VAL-03`, `VAL-08`, `BIZ-18`, `BIZ-19`, `DM-01..06`) untuk kunjungan/validasi pengelola:
- Sampel ekspor resmi RitelTeam (CSV/XLS/DB) yang telah disamarkan/berizin beserta kamus kolomnya.
- Kolom wajib diperiksa: `SKU`, `barcode` (penjagaan `leading zero`), `satuan/rasio`, `supplier`, `harga beli/HPP awal`, `harga jual`, `saldo stok awal`, serta daftar `piutang`/`utang` jika masuk scope Hari-1.
- Tanggal berakhir langganan RitelTeam & opsi perpanjangan (`VAL-08`) sebagai dasar fallback jika Januari 2027 belum siap.

## 9. Unmapped Evidence Register

Rekonsiliasi **6 `OBS` belum terpetakan di `A-02` (`REV-A02-03`)** berdasarkan `GAP-ANALYSIS.md` §29, ditambah status **`OBS2-063`**:

| OBS ID | Deskripsi Sumber (`A-01`) | Status di Kode (`09d990f`) | Pemetaan `INV` & Gap (`A-03`) | Tindak Lanjut Lapangan |
| --- | --- | --- | --- | --- |
| `OBS1-012` | Ekspor laporan pembelian ke Excel | `NOT IMPLEMENTED CONFIRMED` | `INV-DOM13-004`, `INV-DOM13-013` (`GAP-V2-009`) | Konfirmasi format kolom laporan pembelian yang dibutuhkan Admin (`VAL-07`) |
| `OBS1-013` | Laporan barang dibeli | `PARTIAL` (daftar masuk tanpa nilai beli) | `INV-DOM13-004`, `INV-DOM05-009` (`GAP-V2-009`) | Konfirmasi kebutuhan filter supplier & nilai pembelian |
| `OBS1-014` | Rincian kuantitas pembelian | `PARTIAL` (`receipt_items.quantity` tanpa satuan/cost) | `INV-DOM05-004`, `INV-DOM13-004` (`GAP-V2-009`) | Konfirmasi satuan beli & pencatatan biaya per baris (`BIZ-01/08`) |
| `OBS2-010` | Laporan barang dibeli tanpa hasil | `NOT IMPLEMENTED CONFIRMED` | `INV-DOM13-004` (`GAP-V2-009`) | Konfirmasi filter periode & tampilan kosong |
| `OBS2-015` | Pemilihan departemen | `NOT IMPLEMENTED CONFIRMED` (hanya `categories` datar) | `INV-DOM02-002`, `INV-DOM13-004` (`GAP-V2-008`) | Konfirmasi apakah toko butuh hierarki departemen vs kategori (`VAL-07`) |
| `OBS2-079` | Detail transaksi kredit member | `NOT IMPLEMENTED CONFIRMED` | `INV-DOM10-006`, `INV-DOM13-007` (`GAP-061/063`) | Konfirmasi kewajiban kredit member Hari-1 (`VAL-02`) |
| `OBS2-063` | Referensi eksternal di luar RitelTeam | `EXTERNAL REFERENCE` (bukan bukti fitur RitelTeam) | — | Pertahankan sebagai referensi eksternal; jangan diklaim fitur sistem lama |

## 10. BIZ/U/VAL Follow-up

Prioritisasi tindak lanjut memisahkan **Blokir Produksi Hari-1** dari **Blokir Aktivasi Fitur Terkait** (`REV-A04-06`, `DECISIONS.md` §7):
- **Blokir Produksi Hari-1 (`14 BIZ` + `8 VAL`):** `BIZ-01`, `BIZ-02`, `BIZ-04`, `BIZ-05`, `BIZ-06`, `BIZ-07`, `BIZ-08`, `BIZ-17`, `BIZ-18`, `BIZ-19`, `BIZ-20`, `BIZ-21` (termasuk pengesahan `SYSTEM_ADMIN` dipegang tim pengembang), `BIZ-23`, `BIZ-24`; serta `VAL-01`, `VAL-02`, `VAL-03`, `VAL-04`, `VAL-05`, `VAL-06`, `VAL-07`, `VAL-08`.
- **Blokir Aktivasi Fitur Terkait (`11 BIZ` + `1 VAL`):** `BIZ-03`, `BIZ-09`, `BIZ-10`, `BIZ-11`, `BIZ-12`, `BIZ-13`, `BIZ-14`, `BIZ-15`, `BIZ-16`, `BIZ-22` (ditahan `CT-04`), `BIZ-25`; serta `VAL-09` (`NONBLOCKING`).
- **Ketidakpastian (`U-01`..`U-27`):** Seluruh `27` butir ketidakpastian A-01 terikat pada daftar wawancara §11 dan berstatus `PENDING VALIDATION`.

## 11. Interview Questions

Bank pertanyaan tindak lanjut mencakup **`18` pertanyaan dasar (`Q-01..18` dari `v0.1.1` §8)** dan **`12` pertanyaan terfokus pasca-`A-04` (`Q-V2-01..12`)**:

| ID | Isi Pertanyaan | Terkait (`BIZ`/`U`/`VAL`) | Pemilik & Gate |
| --- | --- | --- | --- |
| `Q-01` | Bagaimana perangkat dipakai oleh kasir, admin dan petugas stok sehari-hari? Apakah kegiatan berlangsung bersamaan atau bergantian? Bisa ditunjukkan perangkat dan cara akses masing-masing? | `BIZ-24`, `BIZ-20`, `BIZ-21`, `VAL-04` | David, Rahmat / `M-PROD-DOC` |
| `Q-02` | Bagaimana satuan barang dicatat, dijual dan dihitung stoknya? Bisa berikan satu contoh PCS dan dus beserta rasio, pembulatan, harga serta barcode masing-masing? | `BIZ-01`, `BIZ-02`, `U-06` | David, Syafroni / `M-PROD-CORE` |
| `Q-03` | Apa perbedaan paket, satuan dan varian dalam praktik toko? Ketika dijual, stok barang mana yang berkurang? Bagaimana kode dan harga ditentukan? | `BIZ-03` | David, Syafroni / `M-PROD-CORE` |
| `Q-04` | Bagaimana biaya perolehan, HPP, markup, margin dan pajak dihitung saat ini? Bisa tunjukkan contoh perhitungan dan pembulatan serta siapa yang menetapkan perlakuan pajak? | `BIZ-04`, `BIZ-05`, `BIZ-06`, `U-06`, `U-07` | David, Rahmat / `M-PROD-CORE` |
| `Q-05` | Apa yang dilakukan ketika harga beli berubah? Siapa dapat menetapkan harga jual dan diskon, pada kondisi apa, dan bagaimana perubahan disetujui? | `BIZ-05`, `BIZ-07` | David, Syafroni / `M-PROD-CORE` |
| `Q-06` | Bagaimana barang diterima, diperiksa, dicatat dan dibayar? Bagaimana selisih fisik dan opname ditangani, termasuk persetujuan, batch dan kedaluwarsa? | `BIZ-08`, `BIZ-10`, `BIZ-11`, `U-09`, `U-10` | Rahmat, Naazmi / `M-PROD-CORE` |
| `Q-07` | Siapa boleh melihat, membuat, mengubah, membatalkan atau menyetujui setiap aktivitas? Bagaimana jika kasir membantu stok atau petugas shift berhalangan? | `BIZ-21` | David / `M-PROD-CORE` |
| `Q-08` | Bagaimana pembayaran supplier dilakukan bila memakai uang laci? Siapa menyetujui, bukti apa yang dicatat, dan bagaimana dampaknya pada setoran? | `BIZ-09` | David, Naazmi / `M-PROD-CORE` |
| `Q-09` | Bagaimana kasir memastikan QRIS atau EDC berhasil, mencatat referensi, menangani salah nominal atau kegagalan, dan merekonsiliasi hasil? Apakah pembayaran gabungan dipakai; bagaimana jika salah satu bagian gagal? | `BIZ-25`, `VAL-01` | Syafroni, Rahmat / `M-PROD-CORE` |
| `Q-10` | Siapa yang menjadi member? Bagaimana alokasi belanja dan kredit didefinisikan, diperoleh, dipakai, dibatasi dan dipisahkan dalam pencatatan? | `BIZ-12`, `BIZ-13`, `BIZ-14`, `BIZ-16`, `VAL-02` | David, Rahmat / `M-PROD-CORE` |
| `Q-11` | Bagaimana tagihan, cicilan, pelunasan dan potongan gaji diproses? Kapan penagihan/penggajian berlangsung, dan bukti apa yang menunjukkan utang benar-benar lunas? | `BIZ-15`, `VAL-02` | David, Rahmat / `M-PROD-CORE` |
| `Q-12` | Bagaimana modal, kas keluar, tunai, QRIS, EDC dan pembayaran member direkap pada akhir shift? Bagaimana selisih ditangani? Bisa lihat contoh setoran dan struk tutup shift? | `BIZ-17`, `VAL-05` | David, Naazmi / `M-PROD-CORE` |
| `Q-13` | Data apa yang bisa diekspor secara resmi, dalam format apa, dengan izin siapa? Bagaimana saldo awal dan histori direkonsiliasi, serta apa yang perlu dipertahankan saat perpindahan? | `BIZ-18`, `BIZ-19`, `VAL-03`, `U-22` | David, Rahmat / `M-PROD-MIG` |
| `Q-14` | Informasi apa yang masing-masing dibutuhkan Admin, Manajer dan Owner, seberapa sering, dari perangkat mana, dan apakah cukup melihat laporan atau ada kebutuhan tindakan persetujuan? | `BIZ-21`, `BIZ-22`, `VAL-07` | David, Syafroni / `M-PROD-DOC` |
| `Q-15` | Kapan langganan lama benar-benar berakhir? Kapan toko bersedia berpindah, siapa menyetujui, apa syaratnya, dan bagaimana jika aplikasi baru belum siap? | `BIZ-23`, `BIZ-19`, `VAL-08` | David, Pengelola / `M-PROD-MIG` |
| `Q-16` | Informasi apa yang harus ada pada struk pelanggan, dan bagaimana cetak ulang dilakukan? Apa prosedur ketika transaksi gagal, dibatalkan, diretur atau dikembalikan dananya? | `VAL-02`, `VAL-04` | Syafroni, Naazmi / `M-PROD-CORE` |
| `Q-17` | Bagaimana barang dikelompokkan, dan informasi apa yang perlu tampil ketika barcode dipindai atau barang dicari? | `VAL-07` | Syafroni, David / `M-PROD-CORE` |
| `Q-18` | Bagaimana barang identik dari supplier berbeda dibedakan atau digabung? Informasi apa yang disimpan untuk setiap penerimaan dan riwayat harga? | `BIZ-04`, `BIZ-08` | Rahmat, David / `M-PROD-CORE` |
| `Q-V2-01` | Apakah `QRIS` BRI atas nama rekening merchant minimarket dan bagaimana bukti konfirmasi kasir? | `VAL-01`, `BIZ-25` | Pengelola / Kasir / `M-PROD-CORE` |
| `Q-V2-02` | Apakah transaksi kredit member, alokasi bulanan, & retur jual wajib aktif pada Hari-1 Januari 2027? | `VAL-02`, `BIZ-12..16` | Pengelola UMRI / `M-PROD-DOC` |
| `Q-V2-03` | Kapan tepatnya masa langganan RitelTeam berakhir dan bisakah diperpanjang jika cutover ditunda? | `VAL-08`, `BIZ-23` | Pengelola UMRI / `M-PROD-MIG` |
| `Q-V2-04` | Apakah Admin dan Kru Stok memakai PC yang sama bergantian dengan Kasir atau PC terpisah? | `BIZ-24`, `A-B04-40` | Pengelola UMRI / `M-PROD-DOC` |
| `Q-V2-05` | Apakah pengelola mengesahkan role `SYSTEM_ADMIN` dipegang oleh tim pengembang dengan kontrol audit? | `BIZ-21`, §11.5 | Pengelola & David / `M-PROD-CORE` |
| `Q-V2-06` | Berapa target `RPO`/`RTO` dan media backup eksternal minimum yang tersedia di toko? | `A-B04-39`, `A-B04-42`, `VAL-06` | Pengelola, Rahmat / `M-PROD-GO` |
| `Q-V2-07` | Bagaimana pembulatan resmi untuk harga pecahan seperti `49.300/24` dan status PKP/PPN toko? | `U-06`, `U-07`, `A-B04-41`, `BIZ-04..06` | Pengelola UMRI / `M-PROD-CORE` |
| `Q-V2-08` | Apa rumus resmi *Pareto* dan *Last Pareto* yang dipakai untuk rekomendasi pengadaan? | `U-16`, `DR-V2-027` | Pengelola UMRI / `M-PROD-CORE` / Post-Launch |
| `Q-V2-09` | Bagaimana format contoh struk setoran akhir shift & apakah kas keluar supplier diambil dari laci? | `VAL-05`, `BIZ-09`, `BIZ-17` | Pengelola UMRI / `M-PROD-CORE` |
| `Q-V2-10` | Apakah pembelian tempo (`WP-055`) dan konsinyasi (`WP-054`) wajib Hari-1 atau ditunda? | `U-09`, `DR-V2-014`, `BIZ-10` | Pengelola UMRI / `M-PROD-DOC` |
| `Q-V2-11` | Apakah laporan pembelian/departemen (`OBS1-012..014`, `OBS2-010/015`) wajib pada Hari-1? | `VAL-07`, `REV-A02-03` | Pengelola UMRI / `M-PROD-DOC` |
| `Q-V2-12` | Siapa petugas cadangan lokal yang ditunjuk untuk prosedur darurat & restore bila pengembang utama berhalangan? | `FR-077`, `FR-110`, §11.5 | Pengelola & David / `M-PROD-GO` |

## 12. Field Test Plan

Seluruh pengujian lapangan dan perangkat berikut berstatus **`NOT RUN`**. **Dilarang keras menguji pada database produksi.** Semua pengujian checkout, *power-off*, & fungsi kasir wajib menggunakan **database terisolasi berisi data sintetis saja**, kecuali *rehearsal* migrasi RitelTeam (`VAL-03`) yang diizinkan memakai **salinan terisolasi & berizin dari ekspor toko** khusus untuk rekonsiliasi SKU dan saldo:
1. **Checklist Uji Hardware (`VAL-04`, `DM-05`):** Pada database terisolasi berisi data sintetis saja: cold offline startup → login → scan USB HID (termasuk *leading zero*) → fallback manual → checkout tunai → cetak struk thermal ESC/POS + uji putus printer & cetak ulang → buka cash drawer pasca-commit → uji matikan daya terkontrol (*power-off*).
2. **Validasi Pemulihan & Kontinuitas (§11.5):** Drill backup & restore operasional ke salinan terotorisasi (`FR-107`), simulasi *emergency account recovery* (`FR-077`) pada lingkungan terisolasi berdata sintetis, rehearsal migrasi RitelTeam (`VAL-03`) pada salinan ekspor terisolasi & berizin, UAT tertulis, dan pilot paralel.
3. **Jadwal Observasi Terbatas (`v0.1.1` §11):** Skenario kunjungan `30 menit` (kasir/setoran & cek perangkat dasar), `60 menit` (+ penerimaan/opname/membership), dan `120 menit` (end-to-end seluruh modul + sampel ekspor) dipertahankan sebagai referensi kunjungan lanjutan.

## 13. WP002 Subtask Status

Sesuai `TASKS.md` `v0.4.0` dan `PROGRESS.md`, `V2-WP-002` **tidak** otomatis `DONE` hanya karena konsolidasi `A-01`–`A-04` atau penyusunan checklist ini:
- `V2-TASK-002` (Siapkan izin, checklist & bukti observasi): `REVIEW` (draf checklist tersedia; foto asli belum diverifikasi).
- `V2-TASK-003` (Validasi topologi, role & perangkat): `BLOCKED` / `PENDING VALIDATION` (`BIZ-20`, `BIZ-21`, `BIZ-24`, `VAL-04`).
- `V2-TASK-004` (Validasi satuan, harga, penerimaan & opname): `BLOCKED` / `PENDING VALIDATION` (`BIZ-01..08`, `BIZ-10`, `BIZ-11`).
- `V2-TASK-005` (Validasi pembayaran, member & setoran): `BLOCKED` / `PENDING VALIDATION` (`VAL-01`, `VAL-02`, `VAL-05`, `BIZ-09`, `BIZ-12..17`, `BIZ-25`).
- `V2-TASK-006` (Validasi ekspor, laporan & target cutover): `BLOCKED` / `PENDING VALIDATION` (`VAL-03`, `VAL-07`, `VAL-08`, `BIZ-18`, `BIZ-19`, `BIZ-22`, `BIZ-23`).
- Seluruh bukti akhir `V2-WP-002` dikonsolidasikan menjadi laporan formal `docs/laporan/V2-WP-002.md` dan masukan bagi paket **`D-04`**.

## 14. Privacy and Evidence Handling

- Data pribadi member (nama lengkap, NIP/identitas, gaji/potongan, tagihan), kontak supplier, dan nominal keuangan riil toko **wajib disamarkan** sebelum dicatat ke laporan atau fixture uji.
- `14` foto tahap-1 dan `99` foto tahap-2 asli **dilarang** di-commit ke repository Git dan belum diasumsikan terverifikasi independen.

## 15. Release Blockers

Blocker lapangan yang menahan `M-PROD-GO`: `VAL-01`, `VAL-02`, `VAL-03`, `VAL-04`, `VAL-05`, `VAL-06`, `VAL-07`, `VAL-08`, `BIZ-01`, `BIZ-02`, `BIZ-04`..`08`, `BIZ-17`..`21`, `BIZ-23`, `BIZ-24`, serta penutupan `GAP-V2-001`, `GAP-V2-004`, `GAP-V2-012`, dan `GAP-083`.

## 16. Quality Gate

### 16.1 Acceptance Criteria Paket `B-11`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-11-AC-01` | Every checklist item has evidence or explicit `NOT OBSERVED`/`PENDING`. | §2 & §5 (`§5.1` + `§5.2` `69` baris `A-01..I-05`) memuat status `A-01` tiap butir. | `§5.2` mengenumerasi tepat `69` butir cek (`A-01..I-05`: `6+8+8+10+9+9+8+6+5`) secara eksplisit per baris dengan status, bukti, & tindak lanjut. | PASS |
| `B-11-AC-02` | `114 OBS`, `86 F`, `44 NOT` and relevant follow-up IDs reconciled; no external ref mislabeled observed feature. | §4 & §9 mencakup `114 OBS`, `86 F`, `44 NOT`, `6 OBS` unmapped, & `OBS2-063` eksternal. | §4 memverifikasi `OBS1-001..015`, `OBS2-001..099`, `F01..86`, `NOT-001..044`; §9 merekonsiliasi 6 OBS & `OBS2-063`. | PASS |
| `B-11-AC-03` | No physical hardware, SOP, migration or UAT pass invented. | §6, §7, §8, §12 berstatus `NOT OBSERVED` / `NOT RUN`. | Seluruh uji perangkat, SOP, migrasi, & UAT tetap `NOT OBSERVED` / `NOT RUN`. | PASS |
| `B-11-AC-04` | Follow-up questions are actionable with owner and gate. | §10 & §11 mengenumerasi `Q-01..18` (`18` baris) + `Q-V2-01..12` (`12` baris) dengan owner & gate. | `§11` mengenumerasi tepat `30` baris pertanyaan (`18` `Q` lama + `12` `Q-V2`) lengkap dengan `BIZ`/`U`/`VAL`, pemilik, & gate. | PASS |
| `B-11-AC-05` | Field evidence protects PII; original photos not assumed independently verified. | §3 & §14 menegaskan penyamaran PII & foto asli belum diverifikasi. | §3 membatasi foto ke `OBSERVED SUMMARY`; §14 melarang PII/foto mentah di Git. | PASS |
| `B-11-AC-06` | `WP002` completion not automatically approved by documentation. | §13 merinci `V2-TASK-002..006` belum selesai penuh. | §13 mempertahankan `V2-TASK-003..006` sebagai `BLOCKED`/`PENDING VALIDATION` menuju `D-04`. | PASS |

### 16.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 17 bagian berurutan | Skrip PowerShell | 17 heading `##` berurutan sesuai struktur wajib B-11 | PASS |
| `QG-02` | Tabel Markdown & disposisi `v0.1.1` | Skrip PowerShell | Seluruh tabel valid (`0` mismatch); `14` baris disposisi §1–§14 `v0.1.1` di §2.1 | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | Tautan lokal valid (`0` broken); `0` file terlacak berubah (`OBSERVATION-CHECKLIST.md` `v0.1.1` utuh) | PASS |
| `QG-04` | Data sensitif & uji lapangan | Inspeksi teks & scope | 0 secret/PII/foto mentah; seluruh uji lapangan tetap `NOT RUN` | PASS |

## 17. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | 2026-12-03 | Checklist persiapan observasi 9 modul, 18 pertanyaan, & register `BIZ-01..25`. | `HISTORICAL` |
| `0.1.1` | 2026-12-03 | Revisi terkoordinasi; dokumen aktif saat ini di `docs/research/OBSERVATION-CHECKLIST.md`. | `DRAFT` (dokumen aktif) |
| `0.2.0-DRAFT` | 2026-12-14 | Draf paket `B-11`: rekonsiliasi pasca-`A-01` (`114 OBS`, `86 F`, `44 NOT`, `6 OBS` unmapped `REV-A02-03`, `OBS2-063`), status `69` butir modul, `Q-V2-01..12`, status `V2-TASK-002..006`, disposisi `v0.1.1` §2.1, & quality gate. | `DRAFT` — menunggu review koordinator |
| `0.2.1-DRAFT` | 2026-12-14 | Perbaikan `B-11`: menambahkan tabel enumerasi `69` butir cek (`A-01..I-05`) di §5.2, mengenumerasi eksplisit `18` pertanyaan `Q-01..Q-18` di §11, mengoreksi hitungan aktual `69` butir (`6+8+8+10+9+9+8+6+5`), serta memperbarui bukti `B-11-AC-01` & `B-11-AC-04` di §16.1. | `DRAFT` — menunggu review koordinator |
