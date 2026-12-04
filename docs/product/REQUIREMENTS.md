# REQUIREMENTS — SAM Mart POS


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Requirements Register |
| Project | SAM Mart POS |
| Version | 0.1.1 |
| Status | DRAFT — review internal dan validasi pengelola |
| Last Updated | 2026-12-03 |
| Owner | Project Coordinator |
| Target Location | `docs/product/REQUIREMENTS.md` |
| Baseline | PROJECT-CONTEXT.md v0.1.1; snapshot repository `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` |

ID baru tidak menggantikan ID POS-* atau DEC-* existing. Pertahankan ID saat revisi; pecah kebutuhan dengan ID baru, tandai yang digantikan, dan jangan gunakan ulang ID yang pensiun. Register ini bukan otorisasi coding maupun scope rilis final.


## 2. Purpose and Scope

Register kebutuhan pascademo 28 November 2026 untuk sepuluh modul SAM Mart POS, sebagai masukan FEATURES.md, PRD.md, OBSERVATION-CHECKLIST.md dan TASKS.md. Kebutuhan mencakup baseline MVP yang harus dipertahankan, perluasan target, kualitas, aturan bisnis, batasan dan migrasi. Seluruh prioritas dan kriteria penerimaan baru bersifat sementara. P0 baru dapat menjadi wajib go-live setelah scope disetujui. Tidak ada klaim implementasi aktual dari keberadaan requirement.


## 3. Sources and Evidence

| Kode | Sumber | Bukti dan batasan |
| --- | --- | --- |
| CTX | PROJECT-CONTEXT.md v0.1.1 | File lokal dibaca; arah koordinator dan BIZ-01–25. |
| DEMO-01–24 | Ringkasan notulensi demo 28 November dari PROMPT 02 | Laporan koordinator; notulensi asli tidak diperiksa. |
| LANJUT-BARANG / SUPPLIER / KASIR / MONITOR | Pembahasan lanjutan PROMPT 02 | Konteks pengguna, bukan persetujuan pengelola. |
| BIZ-01–25 | CTX §18 | Pertanyaan bisnis pending; bukan SOP. |
| CONTEXT | CONTEXT.md v0.1.0 | Dokumen existing pada commit referensi. |
| AGENTS | AGENTS.md | Pedoman agent dan prioritas sumber. |
| POS-* | PRD.md v0.3.1 | Requirement dan AC existing; pertahankan ID. |
| DEC-* | DECISIONS.md v0.2.3 | Register draft; status ACCEPTED terbatas cakupannya. |
| PR #59 | Checkpoint historis | Laporan demo dan tes, bukan audit ulang. |

Empat dokumen repository wajib diambil kembali secara baca-saja pada SHA snapshot CTX. Cuplikan relevan diperiksa; tidak dilakukan audit kode, observasi Ritelteam, uji prototype atau pengujian aplikasi. GLOBAL DOCUMENTATION INSTRUCTIONS tidak tersedia sebagai dokumen terpisah dalam konteks yang dapat diperiksa; aturan eksplisit PROMPT 02 dan CTX diterapkan. Konflik antar dokumen harus dieskalasikan; jangan menimpa register existing.


## 4. Stakeholder Overview

| Pihak | Peran dan kebutuhan | Otoritas validasi |
| --- | --- | --- |
| Pengelola SAM Mart | Aturan bisnis, operasional, scope dan UAT | SOP, persetujuan rilis |
| Admin | Katalog, harga, akun, laporan dan kontrol | Validasi alur admin |
| Kasir | Checkout, shift dan bukti pembayaran | Validasi alur transaksi |
| Kru Stok | Penerimaan, opname, persediaan | Validasi alur gudang |
| Manajer | Monitoring rinci read-only | Validasi kebutuhan informasi |
| Owner | Monitoring ringkasan read-only | Validasi kebutuhan informasi |
| Dosen/karyawan/member | Alokasi dan piutang jika disahkan | Kebutuhan member melalui pengelola |
| David / Syafroni / Rahmat / Naazmi | Koordinator/database; frontend; backend; QA/dok | Review teknis dan bukti uji |

Aktor baru adalah target, bukan izin yang sudah aktif. Satu PC kasir baseline; pola perangkat Admin/Kru Stok belum diketahui.


## 5. Original Demo Requirements

| Source ID | Kebutuhan yang disampaikan |
| --- | --- |
| DEMO-01 | Penjualan barang bertingkat berdasarkan PCS, dus, dan paket. |
| DEMO-02 | Pengaturan margin keuntungan. |
| DEMO-03 | Margin dan pengingat perubahan harga. |
| DEMO-04 | Perhitungan harga barang, PPN 11%, dan margin 20% sebagaimana disampaikan saat pembahasan; formula dan penerapannya belum final. |
| DEMO-05 | Data terpusat dengan pengelompokan barang. |
| DEMO-06 | Produk paket dengan kode tersendiri. |
| DEMO-07 | Diskon per barang. |
| DEMO-08 | Barang yang sama berasal dari PT atau supplier berbeda. |
| DEMO-09 | Tambahan informasi saat pemindaian barcode. |
| DEMO-10 | Riwayat PT, barang, dan harga penerimaan. |
| DEMO-11 | Laporan perubahan stok. |
| DEMO-12 | Stock opname, pemindaian ulang, dan penyesuaian stok. |
| DEMO-13 | Pencarian informasi barang melalui barcode. |
| DEMO-14 | Pemisahan akses kasir, kru stok, dan atasan. |
| DEMO-15 | Logo SAM Mart pada struk. |
| DEMO-16 | Memindahkan fungsi faktur pajak dari kasir ke bagian pengelolaan stok/penerimaan. |
| DEMO-17 | Pembayaran kredit member dan EDC. |
| DEMO-18 | Pelunasan piutang member. |
| DEMO-19 | Split payment, misalnya transaksi Rp25.000 dibayar tunai Rp10.000 dan QRIS Rp15.000. |
| DEMO-20 | Pembayaran barang masuk menggunakan uang kasir. |
| DEMO-21 | Form setoran akhir shift yang mencakup tunai, QRIS, dan barang masuk yang dibayar tunai. |
| DEMO-22 | Mekanisme pembayaran dosen kepada SAM Mart terkait membership. |
| DEMO-23 | Menu member bulanan, sisa alokasi, dan penambahan saldo/alokasi. |
| DEMO-24 | Dashboard yang dapat diakses pengelola. |

Poin ke-25 kosong pada catatan awal; tidak dibentuk menjadi requirement.


## 6. Clarification Register

| ID | Topik dan klarifikasi | Status / rujukan |
| --- | --- | --- |
| CL-01 | Satuan custom opsional; contoh tisu Rp2.000/PCS dan Rp8.000/dus tidak menentukan rasio. Paket gabungan dan varian berbeda; Pop Mie biasa Rp4.000, siap makan Rp6.000 hanya ilustrasi. | PENDING BIZ-01–03; FR-002–007 |
| CL-02 | Markup = (harga jual − biaya)/biaya; margin = (harga jual − biaya)/harga jual, jika penyebut positif. Contoh biaya Rp10.000 + 11% = Rp11.100; markup 20% = Rp13.320. Bukan tarif pajak atau kebijakan; margin ilustratif atas Rp11.100 sekitar 16,67%. | PENDING BIZ-04–06; BR-04–06 |
| CL-03 | Harga beli berubah memicu pengingat; Admin meninjau harga jual. Diskon nominal/persen perlu batas dan otorisasi. Weighted average hanya usulan; penawaran termurah bukan HPP aktual. | PENDING FR-008–012 |
| CL-04 | Supplier ganda, riwayat harga, penggabungan stok identik masih dugaan; batch/kedaluwarsa dan lampiran foto/PDF usulan. Faktur pembelian dan pajak berbeda. | PENDING FR-013–018 |
| CL-05 | Opname scan ulang, saldo sebelum/sesudah, alasan dan persetujuan; kasir mungkin membantu penerimaan tetapi bukan izin aktif. | PENDING FR-020–024; BR-18 |
| CL-06 | Tunai/QRIS manual dipertahankan; EDC pencatatan hasil perangkat, bukan API bank. Split awal tunai+QRIS saja. Logo/tagline referensi; struk akhir shift menunggu contoh. | K/PENDING FR-025–032; BIZ-25 |
| CL-07 | Dosen/karyawan diperkirakan member; sumber dan jumlah alokasi belum final. Alokasi bukan piutang; kredit bukan penerimaan kas saat sale. | PENDING FR-034–039 |
| CL-08 | Pelunasan penuh/cicilan dan potongan gaji perlu bukti; tanggal 23/25 belum konfirmasi, tidak ada pelunasan otomatis. | PENDING BR-16 |
| CL-09 | Kas keluar supplier bukan penjualan negatif; setoran pisahkan tunai, QRIS, EDC, kredit, alokasi dan kas keluar sesuai scope; rumus belum final. | PENDING FR-040–041 |
| CL-10 | Tiga role desktop, dua profil online read-only; topologi belum diketahui. Looker Studio awal; PoC agregasi hanya laporan koordinator. Kartu drill-down usulan; Apps Script custom ditunda. | K/PENDING FR-043–048; CT-02/04 |

Status persetujuan pada kartu requirement: B = baseline existing (keputusan ACCEPTED hanya jika dirujuk eksplisit; SOP tetap pending), K = arah koordinator disepakati, rekonsiliasi register diperlukan, P = kebutuhan dilaporkan/pending validasi, U = usulan belum disahkan. Kesiapan: READY = pekerjaan aman pada baseline dapat dimulai; CONDITIONAL = rancangan/fixture reversibel dapat dimulai, implementasi menunggu prasyarat; BLOCKED = implementasi target menunggu keputusan bisnis/teknis; DEFERRED = ditunda. Desain provisional dan penyusunan tes boleh berjalan bila tidak mengunci aturan pending. Kesiapan pengujian berarti fixture/lingkungan dan kontrak tersedia, bukan PASS. Produksi seluruhnya belum disetujui; gate CT-05 tetap berlaku. Semua baris masih belum memiliki persetujuan operasional baru dari pengelola. Prioritas P0 = kandidat gate core atau validasi kritis, P1 = perluasan bernilai tinggi yang dapat naik jika wajib, P2 = opsional/lanjutan. Bukti di setiap kartu merujuk kode sumber §3; kriteria penerimaan adalah draft.


## 7. Functional Requirements


### FR-001 — Barang

Kelola katalog terpusat di SQLite dengan kategori dan identitas produk unik.

- Aktor: Admin. Tujuan bisnis: Katalog konsisten.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEMO-05; POS-02.01. Dependensi: NFR-01.
- Kriteria penerimaan awal: Produk dapat dibuat dan ditemukan menurut kategori; duplikat identitas ditolak.
- Pertanyaan terbuka: Definisi departemen dan kategori?


### FR-002 — Barang

Definisikan satuan penjualan custom opsional per produk.

- Aktor: Admin. Tujuan bisnis: Jual dalam satuan sesuai kebutuhan.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-01; BIZ-01. Dependensi: BR-01.
- Kriteria penerimaan awal: Produk tanpa satuan tambahan tetap dapat dijual; satuan tambahan dapat dipilih.
- Pertanyaan terbuka: Satuan yang diperlukan?


### FR-003 — Inventaris

Konversikan kuantitas penjualan ke satuan stok dasar.

- Aktor: Admin/Kasir. Tujuan bisnis: Saldo akurat.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-01; BIZ-01. Dependensi: FR-002; BR-01.
- Kriteria penerimaan awal: Fixture rasio yang disetujui mengurangi stok dasar secara tepat.
- Pertanyaan terbuka: Rasio, pecahan dan pembulatan?


### FR-004 — Barang

Kelola harga jual dan barcode untuk satuan yang disetujui.

- Aktor: Admin. Tujuan bisnis: Scan satuan tepat.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-01; BIZ-02. Dependensi: FR-002; BR-02.
- Kriteria penerimaan awal: Scan barcode satuan mengembalikan produk, satuan dan harga yang benar; barcode ambigu ditolak.
- Pertanyaan terbuka: Barcode unik atau pilihan manual?


### FR-005 — Barang

Kelola produk paket dengan kode tersendiri.

- Aktor: Admin. Tujuan bisnis: Identifikasi paket.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-06; BIZ-03. Dependensi: BR-03.
- Kriteria penerimaan awal: Kode paket dapat ditemukan tanpa tertukar dengan kode komponen.
- Pertanyaan terbuka: Paket gabungan atau kemasan?


### FR-006 — Inventaris

Catat pengurangan stok komponen paket berdasarkan komposisi yang disetujui.

- Aktor: Kasir. Tujuan bisnis: Stok paket konsisten.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-06; BIZ-03. Dependensi: FR-005; BR-03.
- Kriteria penerimaan awal: Penjualan paket uji menghasilkan mutasi komponen sesuai aturan; gagal commit tidak mengubah stok.
- Pertanyaan terbuka: Komponen atau stok paket mandiri?


### FR-007 — Barang

Kelola varian penjualan dan harga masing-masing.

- Aktor: Admin. Tujuan bisnis: Bedakan layanan/varian.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: LANJUT-BARANG; BIZ-03. Dependensi: BR-03.
- Kriteria penerimaan awal: Varian biasa dan siap makan dapat dipilih dengan harga berbeda.
- Pertanyaan terbuka: Dampak bahan/biaya tambahan pada stok?


### FR-008 — Barang

Tampilkan simulasi harga berdasarkan biaya dan parameter yang disahkan.

- Aktor: Admin. Tujuan bisnis: Tinjau profitabilitas.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-02; DEMO-04; BIZ-04; BIZ-05; BIZ-06. Dependensi: BR-04; BR-05; BR-06.
- Kriteria penerimaan awal: Simulasi menunjukkan komponen biaya, markup dan margin terpisah; tidak menetapkan harga otomatis.
- Pertanyaan terbuka: Metode biaya dan pajak?


### FR-009 — Barang

Berikan pengingat saat harga beli berubah.

- Aktor: Admin. Tujuan bisnis: Tinjau harga jual.
- Prioritas: P1; persetujuan: `P`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: DEMO-03; POS-02.03. Dependensi: FR-015.
- Kriteria penerimaan awal: Penerimaan dengan harga berbeda memunculkan pengingat tanpa mengubah harga jual.
- Pertanyaan terbuka: Ambang, penerima dan waktu pengingat?


### FR-010 — Barang

Simpan perubahan harga jual hanya setelah tindakan Admin dan audit.

- Aktor: Admin. Tujuan bisnis: Harga historis terjaga.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEMO-03; POS-02.03. Dependensi: BR-05.
- Kriteria penerimaan awal: Harga baru berlaku pada transaksi berikutnya; transaksi lama tetap utuh; pelaku dan waktu tercatat.
- Pertanyaan terbuka: Apakah perlu approval tambahan?


### FR-011 — Kasir dan pembayaran

Dukung diskon nominal pada item sesuai izin.

- Aktor: Kasir/Admin. Tujuan bisnis: Promosi terkontrol.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-07; BIZ-07. Dependensi: BR-07.
- Kriteria penerimaan awal: Diskon valid mengubah total item; nilai melebihi batas ditolak.
- Pertanyaan terbuka: Siapa memberi diskon dan batasnya?


### FR-012 — Kasir dan pembayaran

Dukung diskon persentase pada item sesuai izin.

- Aktor: Kasir/Admin. Tujuan bisnis: Promosi terkontrol.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-07; BIZ-07. Dependensi: BR-07.
- Kriteria penerimaan awal: Persentase valid dihitung dengan pembulatan disetujui; akses tanpa izin ditolak.
- Pertanyaan terbuka: Kumulasi diskon dan pembulatan?


### FR-013 — Supplier dan penerimaan

Hubungkan satu produk dengan beberapa supplier tanpa menggandakan identitas produk. Master supplier harus dapat dibuat dan dirujuk melalui identitas stabil; status aktif dan perubahan mengikuti izin.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Alternatif sumber barang.
- Prioritas: P1; persetujuan: `P`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: DEMO-08. Dependensi: FR-001; BR-08.
- Kriteria penerimaan awal: Satu produk dapat memiliki dua supplier dan riwayat terpisah. Supplier yang dipilih pada produk dan penerimaan merujuk master yang sama.
- Pertanyaan terbuka: Identitas PT/supplier dan SKU pemasok?


### FR-014 — Supplier dan penerimaan

Catat barang, jumlah aktual, supplier, waktu dan petugas pada penerimaan.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Telusuri barang masuk.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-10; BIZ-08; POS-07.01. Dependensi: BR-08; FR-042.
- Kriteria penerimaan awal: Penerimaan valid tersimpan dengan semua atribut dan satu mutasi; draft batal tidak mengubah stok.
- Pertanyaan terbuka: SOP pemeriksaan, selisih dan peran kasir?


### FR-015 — Supplier dan penerimaan

Simpan harga beli per item penerimaan dan tampilkan riwayat menurut supplier, barang dan waktu.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Bandingkan biaya historis.
- Prioritas: P1; persetujuan: `P`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: DEMO-10; DEMO-08. Dependensi: FR-014.
- Kriteria penerimaan awal: Dua penerimaan harga berbeda tetap dapat ditelusuri tanpa menimpa harga lama.
- Pertanyaan terbuka: Harga termasuk pajak/ongkir?


### FR-016 — Inventaris

Catat batch dan kedaluwarsa bila diperlukan.

- Aktor: Kru Stok. Tujuan bisnis: Kurangi risiko barang kedaluwarsa.
- Prioritas: P2; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: LANJUT-SUPPLIER; BIZ-04. Dependensi: BR-04; BR-08.
- Kriteria penerimaan awal: Batch uji dapat ditelusuri dengan tanggal kedaluwarsa tanpa mengubah saldo secara ganda.
- Pertanyaan terbuka: Barang wajib batch dan metode pengeluaran?


### FR-017 — Supplier dan penerimaan

Catat metadata faktur pembelian terpisah dari faktur pajak pada penerimaan.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Dokumen pembelian tertelusur.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-16; BIZ-10. Dependensi: FR-014; BR-09.
- Kriteria penerimaan awal: Dua jenis dokumen dapat dibedakan dan dirujuk ke penerimaan.
- Pertanyaan terbuka: Format, nomor, akses, retensi?


### FR-018 — Supplier dan penerimaan

Lampirkan foto atau PDF faktur jika disetujui.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Bukti mudah ditemukan.
- Prioritas: P2; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: LANJUT-SUPPLIER; BIZ-10. Dependensi: FR-017; NFR-03.
- Kriteria penerimaan awal: Lampiran valid dapat dibuka pengguna berizin; file tidak valid ditolak.
- Pertanyaan terbuka: Ukuran, penyimpanan, retensi?


### FR-019 — Inventaris

Tampilkan riwayat perubahan stok dengan jumlah, sumber, waktu dan pelaku. Tampilkan saldo persediaan dari ledger, selain riwayat perubahan.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Audit saldo.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEMO-11; POS-08.02. Dependensi: NFR-02.
- Kriteria penerimaan awal: Saldo dapat direkonsiliasi dengan mutasi dari fixture. Saldo cocok dengan agregasi mutasi yang sah.
- Pertanyaan terbuka: Filter dan akses Kru Stok?


### FR-020 — Inventaris

Catat sesi stock opname dan hasil hitung fisik melalui scan ulang atau input yang diizinkan.

- Aktor: Kru Stok. Tujuan bisnis: Temukan selisih.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-12; BIZ-11. Dependensi: BR-10.
- Kriteria penerimaan awal: Hitung ulang menghasilkan selisih terhadap snapshot tanpa langsung mengubah saldo.
- Pertanyaan terbuka: Jadwal, pembekuan stok, transaksi berjalan?


### FR-021 — Inventaris

Ajukan dan terapkan selisih opname setelah persetujuan yang disahkan.

- Aktor: Kru Stok/Admin. Tujuan bisnis: Koreksi terkendali.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-12; BIZ-11. Dependensi: FR-020; BR-10.
- Kriteria penerimaan awal: Sesi belum disetujui tidak mengubah saldo; persetujuan sah menghasilkan satu mutasi.
- Pertanyaan terbuka: Siapa menyetujui dan menangani selisih?


### FR-022 — Inventaris

Catat koreksi stok dengan saldo sebelum/sesudah, alasan, waktu dan petugas.

- Aktor: Admin. Tujuan bisnis: Audit koreksi.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-11; DEMO-12; POS-07.03. Dependensi: NFR-02; BR-10.
- Kriteria penerimaan awal: Koreksi sah tercatat di ledger; batal tidak mengubah saldo.
- Pertanyaan terbuka: Kebijakan stok negatif dan izin Kru Stok?


### FR-023 — Barang/Kasir

Cari produk melalui barcode atau pencarian manual.

- Aktor: Kasir/Kru Stok. Tujuan bisnis: Temukan barang cepat.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEMO-09; DEMO-13; POS-03.01. Dependensi: FR-001.
- Kriteria penerimaan awal: Barcode dikenal menghasilkan produk tepat; barcode tidak dikenal memberi pesan jelas.
- Pertanyaan terbuka: Apakah scan juga digunakan di gudang?


### FR-024 — Barang/Kasir

Tampilkan informasi tambahan produk saat scan menurut role.

- Aktor: Kasir/Kru Stok. Tujuan bisnis: Kurangi kesalahan identifikasi.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-09; DEMO-13. Dependensi: FR-023; FR-042.
- Kriteria penerimaan awal: Informasi yang disetujui muncul; harga beli tidak bocor ke role tanpa izin.
- Pertanyaan terbuka: Kolom informasi apa yang dibutuhkan?


### FR-025 — Kasir dan pembayaran

Pertahankan checkout tunai dengan validasi shift, harga, keranjang dan nominal.

- Aktor: Kasir. Tujuan bisnis: Transaksi dasar akurat.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: POS-03.02–03.06; POS-03.09. Dependensi: NFR-01; NFR-02; FR-033.
- Kriteria penerimaan awal: Checkout valid tersimpan; harga berubah meminta konfirmasi; input invalid tidak menulis transaksi.
- Pertanyaan terbuka: SOP uang kembalian dan stok?


### FR-026 — Kasir dan pembayaran

Catat QRIS manual setelah kasir memeriksa status sukses dan nominal di kanal merchant.

- Aktor: Kasir. Tujuan bisnis: Hindari pembayaran palsu.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: POS-03.09; DEC-016. Dependensi: BR-11; FR-033.
- Kriteria penerimaan awal: QRIS belum terverifikasi tidak dianggap lunas; petugas dan waktu tercatat.
- Pertanyaan terbuka: Bukti merchant dan kegagalan jaringan?


### FR-027 — Kasir dan pembayaran

Catat pembayaran kartu berdasarkan hasil transaksi EDC, tanpa API bank otomatis.

- Aktor: Kasir. Tujuan bisnis: Rekam pembayaran non-tunai.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-17; BIZ-25. Dependensi: BR-11; FR-033.
- Kriteria penerimaan awal: EDC sukses dengan nominal cocok dapat dicatat; gagal/pending tidak lunas.
- Pertanyaan terbuka: Bukti, jenis kartu, biaya dan rekonsiliasi?


### FR-028 — Kasir dan pembayaran

Dukung split payment hanya tunai dan QRIS pada cakupan awal.

- Aktor: Kasir. Tujuan bisnis: Pembayaran fleksibel.
- Prioritas: P1; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-19. Dependensi: FR-025; FR-026; BR-12.
- Kriteria penerimaan awal: Total Rp25.000 dengan tunai Rp10.000 dan QRIS Rp15.000 tercatat sebagai satu sale dua pembayaran setelah QRIS sukses.
- Pertanyaan terbuka: Kembalian, pembatalan sebagian dan pemulihan?


### FR-029 — Kasir dan pembayaran

Tampilkan logo SAM Mart dan identitas struk pelanggan yang disetujui. Logo dan tagline referensi Belanja Kita-Waqaf Kita memakai aset lokal setelah disahkan.

- Aktor: Kasir. Tujuan bisnis: Identitas toko.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-15. Dependensi: FR-030.
- Kriteria penerimaan awal: Struk uji menampilkan logo dan tagline Belanja Kita-Waqaf Kita sesuai aset disahkan. Identitas dan tagline sesuai contoh resmi; histori tidak berubah.
- Pertanyaan terbuka: Aset resmi, ukuran dan format?


### FR-030 — Kasir dan pembayaran

Cetak dan cetak ulang struk dari transaksi tersimpan.

- Aktor: Kasir. Tujuan bisnis: Bukti transaksi.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: POS-04.03. Dependensi: NFR-02; DM-05.
- Kriteria penerimaan awal: Printer gagal tidak menggandakan sale; cetak ulang mempertahankan nomor.
- Pertanyaan terbuka: Izin cetak ulang dan model printer?


### FR-031 — Kasir dan pembayaran

Buka shift eksplisit dan pulihkan shift aktif setelah restart/logout.

- Aktor: Kasir. Tujuan bisnis: Kontinuitas dua shift.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: POS-05.01–05.02. Dependensi: BR-13.
- Kriteria penerimaan awal: Satu shift aktif pada baseline satu PC; restart tidak menutup shift.
- Pertanyaan terbuka: Modal awal dan alih shift?


### FR-032 — Keuangan operasional

Tutup shift eksplisit dan simpan ringkasan yang memisahkan metode pembayaran dan kas keluar.

- Aktor: Kasir. Tujuan bisnis: Setoran dapat direkonsiliasi.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-21; BIZ-17; POS-06.01–06.03. Dependensi: BR-13; BR-17; FR-041.
- Kriteria penerimaan awal: Ringkasan cocok transaksi; tutup gagal tidak menutup shift; retry tidak ganda.
- Pertanyaan terbuka: Format asli, modal, selisih, metode rilis?


### FR-033 — Kasir dan pembayaran

Pulihkan status checkout menggunakan identitas upaya stabil.

- Aktor: Kasir. Tujuan bisnis: Cegah transaksi ganda.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: POS-04.01–04.02. Dependensi: NFR-02.
- Kriteria penerimaan awal: Retry identik mengembalikan sale asli termasuk setelah restart; payload berbeda ditolak.
- Pertanyaan terbuka: Prosedur insiden pembayaran berhasil tetapi commit gagal?


### FR-034 — Membership

Kelola identitas member dan kelayakan kredit berdasarkan aturan sah. Identifikasi member melalui metode yang disahkan; jangan menampilkan data pribadi melebihi izin.

- Aktor: Admin. Tujuan bisnis: Kredit terkendali.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-17; DEMO-22; BIZ-12. Dependensi: BR-14; NFR-03.
- Kriteria penerimaan awal: Member yang memenuhi aturan dapat dipilih; member tidak layak ditolak. Identifikasi menemukan member tepat atau menolak input ambigu.
- Pertanyaan terbuka: Dosen/karyawan, identifikasi dan limit?


### FR-035 — Membership

Catat penjualan kredit sebagai piutang member, bukan penerimaan kas.

- Aktor: Kasir. Tujuan bisnis: Piutang akurat.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-17; BIZ-12; BIZ-16. Dependensi: FR-034; BR-14; BR-15.
- Kriteria penerimaan awal: Sale kredit menambah piutang sesuai nilai tanpa menambah tunai.
- Pertanyaan terbuka: Jatuh tempo, limit dan otorisasi?


### FR-036 — Membership

Catat pelunasan penuh atau cicilan dengan bukti pembayaran sesuai SOP.

- Aktor: Admin/Kasir berizin. Tujuan bisnis: Saldo piutang benar.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-18; DEMO-22; BIZ-15. Dependensi: FR-035; BR-16.
- Kriteria penerimaan awal: Pembayaran sah menurunkan piutang sekali; saldo tidak negatif tanpa aturan.
- Pertanyaan terbuka: Cicilan, kanal, alokasi ke tagihan?


### FR-037 — Membership

Catat bukti potongan gaji yang telah dikonfirmasi sebagai pelunasan.

- Aktor: Admin berizin. Tujuan bisnis: Rekonsiliasi gaji.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-22; BIZ-15. Dependensi: FR-036; BR-16.
- Kriteria penerimaan awal: Tanggal kalender saja tidak mengubah piutang; bukti sah dapat direkonsiliasi.
- Pertanyaan terbuka: Penagihan 23/penggajian 25 benar? siapa verifikasi?


### FR-038 — Membership

Kelola alokasi belanja bulanan terpisah dari ledger piutang.

- Aktor: Admin. Tujuan bisnis: Saldo alokasi jelas.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-23; BIZ-13; BIZ-16. Dependensi: BR-15.
- Kriteria penerimaan awal: Penambahan dan penggunaan alokasi uji tidak otomatis menambah/melunasi piutang.
- Pertanyaan terbuka: Sumber, besaran, waktu dan jenis alokasi?


### FR-039 — Membership

Terapkan kebijakan sisa alokasi saat pergantian bulan hanya setelah disahkan.

- Aktor: Admin. Tujuan bisnis: Saldo bulanan konsisten.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-23; BIZ-14. Dependensi: FR-038; BR-15.
- Kriteria penerimaan awal: Fixture carry-over atau reset yang disetujui menghasilkan saldo dan audit tepat.
- Pertanyaan terbuka: Carry-over, reset, prorata?


### FR-040 — Keuangan operasional

Catat pembayaran supplier dari laci sebagai kas keluar dengan referensi penerimaan/faktur dan persetujuan.

- Aktor: Kasir/Admin. Tujuan bisnis: Pengeluaran kas tertelusur.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-20; BIZ-09. Dependensi: FR-014; BR-17.
- Kriteria penerimaan awal: Pembayaran sah mengurangi kas fisik dan tidak menjadi penjualan negatif; duplikasi ditolak.
- Pertanyaan terbuka: Otoritas, bukti, pembayaran parsial?


### FR-041 — Laporan

Sediakan form/struk setoran yang memisahkan tunai, QRIS, EDC, kredit, alokasi dan kas keluar yang masuk scope. Struk tutup shift berasal dari snapshot shift tersimpan dan menggunakan format yang disahkan.

- Aktor: Kasir/Admin. Tujuan bisnis: Serah terima transparan.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-21; BIZ-17. Dependensi: FR-032; BR-17.
- Kriteria penerimaan awal: Fixture campuran menghasilkan kategori terpisah dan format sesuai contoh sah. Cetak ulang tidak mengubah data shift.
- Pertanyaan terbuka: Rumus setoran dan format fisik?


### FR-042 — Pengaturan dan keamanan

Terapkan izin per operasi dan ownership di backend.

- Aktor: Admin/Kasir/Kru Stok. Tujuan bisnis: Pemisahan tugas.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-14; BIZ-21; POS-01.03. Dependensi: BR-18; NFR-03.
- Kriteria penerimaan awal: Akses langsung tanpa izin ditolak dan data tidak berubah; role ketiga diuji jika dirilis.
- Pertanyaan terbuka: Matriks hak akses dan kasir membantu penerimaan?


### FR-043 — Pengaturan dan keamanan

Sediakan role desktop Kru Stok dengan menu sesuai hak yang disahkan.

- Aktor: Admin/Kru Stok. Tujuan bisnis: Pemisahan fungsi gudang.
- Prioritas: P1; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-14; BIZ-21. Dependensi: FR-042; CT-02.
- Kriteria penerimaan awal: Kru Stok hanya melihat/mengubah operasi yang diizinkan.
- Pertanyaan terbuka: Identifier teknis, perangkat, approval?


### FR-044 — Pengaturan dan keamanan

Pertahankan autentikasi lokal akun aktif dan pengelolaan akun oleh Admin.

- Aktor: Admin/Kasir. Tujuan bisnis: Akses offline aman.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: POS-01.01–01.04. Dependensi: NFR-03.
- Kriteria penerimaan awal: Login offline valid berhasil, akun nonaktif ditolak, perubahan status diaudit.
- Pertanyaan terbuka: SOP reset sandi dan akun awal?


### FR-045 — Dashboard

Tampilkan ringkasan lokal penjualan, transaksi, metode pembayaran, stok dan shift.

- Aktor: Admin. Tujuan bisnis: Pantau toko.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEMO-24; POS-08.03. Dependensi: FR-019; FR-032.
- Kriteria penerimaan awal: Angka dashboard cocok dengan transaksi sumber.
- Pertanyaan terbuka: Indikator final dan periode?


### FR-046 — Dashboard

Sediakan kartu ringkasan yang membuka rincian sesuai izin.

- Aktor: Admin/Manajer/Owner. Tujuan bisnis: Telusuri agregasi.
- Prioritas: P2; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: LANJUT-MONITOR. Dependensi: FR-045; FR-048.
- Kriteria penerimaan awal: Klik kartu membuka rincian dengan filter sama dan tanpa melampaui izin.
- Pertanyaan terbuka: Kartu dan platform mana?


### FR-047 — Monitoring online

Kirim data laporan yang disetujui dari SQLite ke Sheets untuk Looker Studio.

- Aktor: Admin/sistem. Tujuan bisnis: Monitoring tanpa akses DB langsung.
- Prioritas: P1; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-24. Dependensi: NFR-04; NFR-05.
- Kriteria penerimaan awal: Data fixture terkirim sekali, agregat cocok dan status sync terlihat.
- Pertanyaan terbuka: Dataset, frekuensi, kuota, histori?


### FR-048 — Monitoring online

Pisahkan profil read-only Manajer terperinci dan Owner ringkasan.

- Aktor: Manajer/Owner. Tujuan bisnis: Akses sesuai kebutuhan.
- Prioritas: P1; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-14; DEMO-24; BIZ-21. Dependensi: FR-047; NFR-03; BR-18.
- Kriteria penerimaan awal: Masing-masing profil hanya membaca data yang diizinkan; akses tanpa izin ditolak.
- Pertanyaan terbuka: Detail keuangan dan data pribadi yang boleh terlihat?


### FR-049 — Laporan

Tampilkan laporan penjualan per tanggal dan shift dari transaksi tersimpan.

- Aktor: Admin. Tujuan bisnis: Rekonsiliasi penjualan.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEMO-24; POS-08.01. Dependensi: FR-032.
- Kriteria penerimaan awal: Total dan filter cocok dengan fixture serta zona operasional.
- Pertanyaan terbuka: Filter supplier/departemen diperlukan?


### FR-050 — Kasir dan pembayaran

Catat kebutuhan retur, void dan refund untuk penentuan scope terpisah.

- Aktor: Pengelola/Admin. Tujuan bisnis: Koreksi transaksi sah.
- Prioritas: P2; persetujuan: `U`; kesiapan: `DEFERRED`.
- Source ID / bukti: POS-PND-01; DEC-017. Dependensi: BR-19.
- Kriteria penerimaan awal: Sebelum aktif, SOP dan skenario per metode disetujui; transaksi lama tidak dihapus langsung.
- Pertanyaan terbuka: Wajib rilis atau ditunda?


### Penajaman kebutuhan pascareview katalog — belum observasi

### FR-051 — Dashboard

Hitung rata-rata nilai transaksi dari penjualan final pada periode terpilih.

- Aktor: Admin. Tujuan bisnis: Memahami nilai belanja per transaksi.
- Prioritas: P1; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: PROMPT 03; FEAT-DB-02; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-045, FR-049.
- Kriteria penerimaan awal: Jumlah transaksi dan omzet memakai filter yang sama; rata-rata = omzet/jumlah transaksi; jika nol tampilkan tidak tersedia.
- Pertanyaan terbuka: Definisi omzet bersih, pembatalan dan periode?

### FR-052 — Laporan/Dashboard

Sajikan laba kotor dan margin penjualan dari pendapatan dan HPP aktual yang tervalidasi.

- Aktor: Admin. Tujuan bisnis: Menilai profitabilitas, bukan simulasi harga.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-DB-03, FEAT-RP-02; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: BR-04, BR-05, BR-06, FR-049.
- Kriteria penerimaan awal: Laba kotor = pendapatan yang diakui dikurangi HPP; margin memakai pendapatan sebagai penyebut jika positif; rekonsiliasi dashboard dan laporan.
- Pertanyaan terbuka: Metode HPP, pajak, retur, pembulatan dan pengakuan pendapatan?

### FR-053 — Inventaris/Dashboard

Tampilkan daftar batch menurut kedaluwarsa dan peringatan ketika masuk ambang yang disahkan.

- Aktor: Admin, Kru Stok. Tujuan bisnis: Mencegah barang kedaluwarsa terlewat.
- Prioritas: P2; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-DB-06, FEAT-IV-08; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-016, BR-08.
- Kriteria penerimaan awal: Filter tanggal dan peringatan memakai batch yang sama; batch tanpa tanggal ditandai tidak diketahui, bukan aman.
- Pertanyaan terbuka: Ambang, penanganan batch tanpa tanggal, akses?

### FR-054 — Supplier

Bandingkan penawaran supplier untuk barang dan satuan yang sama tanpa mengubah HPP.

- Aktor: Admin. Tujuan bisnis: Mendukung keputusan pembelian.
- Prioritas: P2; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-SP-04; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-013, FR-015, BR-04.
- Kriteria penerimaan awal: Harga, satuan dan tanggal penawaran dapat dibandingkan; penawaran bukan harga penerimaan aktual.
- Pertanyaan terbuka: Sumber penawaran, satuan, ongkir dan masa berlaku?

### FR-055 — Supplier

Cari item penerimaan melalui barcode sebelum mengonfirmasi draft.

- Aktor: Admin, Kru Stok. Tujuan bisnis: Mengurangi salah identifikasi barang masuk.
- Prioritas: P1; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: PROMPT 03; FEAT-SP-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-014, FR-023, BR-02, BR-08.
- Kriteria penerimaan awal: Barcode valid menemukan identitas tepat; tidak dikenal memberi pesan; scan tidak mengubah stok sebelum commit.
- Pertanyaan terbuka: Barcode satuan dan akses petugas?

### FR-056 — Membership

Kelompokkan member berdasarkan kategori yang disahkan.

- Aktor: Admin. Tujuan bisnis: Mendukung kebijakan member yang berbeda bila diperlukan.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-MB-03; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-034, BR-14.
- Kriteria penerimaan awal: Kelompok hanya dari daftar yang disahkan; perubahan tidak mengubah histori.
- Pertanyaan terbuka: Apakah dosen dan karyawan dibedakan?

### FR-057 — Membership

Sajikan riwayat transaksi member yang menelusuri penjualan, alokasi dan pelunasan sesuai izin.

- Aktor: Admin, Kasir sesuai izin. Tujuan bisnis: Memudahkan rekonsiliasi member.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-MB-09; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-034, FR-035, FR-036, FR-038, BR-18.
- Kriteria penerimaan awal: Riwayat berreferensi transaksi dan ledger yang benar; akses lintas member ditolak bila tidak berizin.
- Pertanyaan terbuka: Cakupan riwayat, retensi dan akses?

### FR-058 — Membership

Sajikan rekap tagihan per member dan periode dari piutang yang belum dilunasi.

- Aktor: Admin. Tujuan bisnis: Mendukung penagihan tanpa menganggap alokasi sebagai utang.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-MB-11; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-035, FR-036, BR-14, BR-16.
- Kriteria penerimaan awal: Rekap cocok dengan saldo piutang dan pelunasan; tidak ada pelunasan otomatis berdasarkan tanggal.
- Pertanyaan terbuka: Periode, jatuh tempo, format dan kanal tagihan?

### FR-059 — Keuangan

Catat dan sajikan pergerakan kas fisik operasional berreferensi, terpisah dari pembayaran nonkas.

- Aktor: Admin, Kasir sesuai izin. Tujuan bisnis: Menelusuri arus kas dan pengeluaran.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-FN-01, FEAT-RP-08; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-032, FR-040, BR-17.
- Kriteria penerimaan awal: Kas masuk/keluar mempunyai jenis, nominal, pelaku, waktu dan referensi; pengeluaran bukan penjualan negatif; laporan cocok dengan ledger.
- Pertanyaan terbuka: Jenis kas, otorisasi, bukti dan rumus rekonsiliasi?

### FR-060 — Keuangan

Simpan modal awal pada shift saat pembukaan sesuai SOP.

- Aktor: Kasir. Tujuan bisnis: Menetapkan basis rekonsiliasi kas.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-FN-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-031, BR-13.
- Kriteria penerimaan awal: Nominal tersimpan pada shift; aturan nilai nol/kosong mengikuti SOP yang disahkan.
- Pertanyaan terbuka: Modal wajib atau opsional, siapa menetapkan?

### FR-061 — Keuangan

Hitung dan catat selisih antara kas fisik terhitung dan kas ekspektasi saat penutupan.

- Aktor: Kasir, Admin sesuai izin. Tujuan bisnis: Menelusuri selisih kas.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-FN-07; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-032, FR-041, BR-17.
- Kriteria penerimaan awal: Selisih dan penjelasannya tersimpan sesuai formula sah; nonkas tidak dihitung sebagai uang fisik.
- Pertanyaan terbuka: Formula, toleransi, persetujuan selisih?

### FR-062 — Laporan

Sajikan agregasi penerimaan dan nilai pembelian per supplier dan periode.

- Aktor: Admin. Tujuan bisnis: Menelusuri pembelian.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-RP-03; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-014, FR-015, BR-08.
- Kriteria penerimaan awal: Jumlah dan nilai cocok dengan penerimaan final; data harga yang tidak tersedia ditandai.
- Pertanyaan terbuka: Filter, pajak dan retur pembelian?

### FR-063 — Laporan

Urutkan produk terlaris menurut metrik dan periode yang dipilih.

- Aktor: Admin. Tujuan bisnis: Membantu evaluasi permintaan.
- Prioritas: P2; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: PROMPT 03; FEAT-RP-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-049, BR-01.
- Kriteria penerimaan awal: Metrik kuantitas dan omzet dibedakan; hasil dapat ditelusuri ke item transaksi.
- Pertanyaan terbuka: Metrik, konversi satuan dan aturan seri?

### FR-064 — Laporan

Sajikan ringkasan penggunaan dan sisa alokasi member dari ledger alokasi.

- Aktor: Admin. Tujuan bisnis: Memantau alokasi tanpa mencampur piutang.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-RP-06; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-038, FR-039, BR-15.
- Kriteria penerimaan awal: Saldo awal, penambahan, penggunaan dan sisa dapat direkonsiliasi per periode.
- Pertanyaan terbuka: Filter, akses, reset/carry-over?

### FR-065 — Laporan

Sajikan mutasi piutang dan pelunasan per member serta periode.

- Aktor: Admin. Tujuan bisnis: Memantau saldo piutang dan bukti pelunasan.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-RP-07; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-035, FR-036, FR-037, BR-16.
- Kriteria penerimaan awal: Saldo awal + piutang baru − pelunasan sah cocok dengan saldo akhir; koreksi mengikuti SOP.
- Pertanyaan terbuka: Periode, koreksi dan akses?

### FR-066 — Laporan

Ekspor laporan penjualan terfilter ke workbook Excel lokal tanpa mengubah transaksi.

- Aktor: Admin. Tujuan bisnis: Memudahkan analisis offline.
- Prioritas: P1; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: PROMPT 03; FEAT-RP-10; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-049, NFR-01.
- Kriteria penerimaan awal: Workbook cocok dengan filter dan data sumber; kegagalan tulis tidak mengubah transaksi; file asing tidak tertimpa.
- Pertanyaan terbuka: Lokasi, format, penguncian dan overwrite aman?

### FR-067 — Pengaturan

Kelola identitas toko yang disetujui untuk tampilan dan dokumen terkait.

- Aktor: Admin. Tujuan bisnis: Menjaga identitas SAM Mart konsisten.
- Prioritas: P1; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: PROMPT 03; FEAT-SE-02; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-029, FR-042.
- Kriteria penerimaan awal: Identitas tervalidasi tampil konsisten; perubahan tidak mengubah snapshot transaksi lama.
- Pertanyaan terbuka: Bidang identitas, aset dan otoritas perubahan?

### FR-068 — Pengaturan

Sediakan konfigurasi dan uji printer lokal yang kompatibel.

- Aktor: Admin. Tujuan bisnis: Memastikan cetak operasional tanpa mengganggu transaksi.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-SE-04; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-030, DM-05, NFR-07.
- Kriteria penerimaan awal: Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan penjualan.
- Pertanyaan terbuka: Model, driver, ukuran kertas dan akses?

### FR-069 — Pengaturan

Sajikan riwayat audit aksi kritis kepada pengguna berizin.

- Aktor: Admin. Tujuan bisnis: Menelusuri siapa melakukan tindakan dan kapan.
- Prioritas: P1; persetujuan: `U`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: PROMPT 03; FEAT-SE-06; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: NFR-03, FR-042, FR-022, FR-010.
- Kriteria penerimaan awal: Peristiwa kritis memuat pelaku, waktu, objek dan aksi; filter akses tidak membocorkan data atau rahasia.
- Pertanyaan terbuka: Cakupan aksi, retensi dan izin tampilan?

### FR-070 — Monitoring online

Visualisasikan indikator performa yang disahkan beserta persentase yang memiliki penyebut jelas.

- Aktor: Manajer, Owner. Tujuan bisnis: Memudahkan pemantauan read-only.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-ON-03; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-047, FR-048.
- Kriteria penerimaan awal: Grafik cocok dengan dataset; penyebut nol ditandai tidak tersedia; cakupan profil dipatuhi.
- Pertanyaan terbuka: Indikator, penyebut, granularity dan akses?

### FR-071 — Monitoring online

Bandingkan indikator antarperiode yang sepadan dan tandai data belum sinkron.

- Aktor: Manajer, Owner. Tujuan bisnis: Menilai perubahan performa tanpa salah tafsir data stale.
- Prioritas: P1; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-ON-04; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-047, FR-048, FR-049, NFR-04.
- Kriteria penerimaan awal: Filter periode konsisten; waktu pembaruan terlihat; data belum lengkap ditandai.
- Pertanyaan terbuka: Periode pembanding, zona waktu dan kelengkapan?

### FR-072 — Monitoring online

Tampilkan target penjualan dari sumber yang disahkan tanpa menyediakan remote write.

- Aktor: Manajer, Owner. Tujuan bisnis: Memantau pencapaian target.
- Prioritas: P2; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: PROMPT 03; FEAT-ON-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-047, FR-048, CT-04.
- Kriteria penerimaan awal: Target dan realisasi memakai periode/metrik sama; target kosong bukan nol; profil tetap read-only.
- Pertanyaan terbuka: Apakah target diperlukan, siapa menetapkan dan sumbernya?

### FR-073 — Monitoring online

Kirim notifikasi operasional terpilih melalui Telegram Bot bila disetujui dalam scope.

- Aktor: Manajer, Owner sesuai izin. Tujuan bisnis: Memberi peringatan tanpa membuka dashboard terus-menerus.
- Prioritas: P2; persetujuan: `U`; kesiapan: `DEFERRED`.
- Source ID / bukti: PROMPT 03; FEAT-ON-07; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: NFR-03, NFR-04, CT-03.
- Kriteria penerimaan awal: Notifikasi hanya memuat data diizinkan; kegagalan kanal tidak menghambat checkout; konfigurasi rahasia terlindungi.
- Pertanyaan terbuka: Peristiwa, penerima, frekuensi, kuota dan izin?

### FR-074 — Pemulihan

Sediakan cadangan terenkripsi ke Google Drive bila disetujui sebagai lapisan tambahan.

- Aktor: Admin/operator berizin. Tujuan bisnis: Melindungi salinan pemulihan di luar PC.
- Prioritas: P2; persetujuan: `U`; kesiapan: `DEFERRED`.
- Source ID / bukti: PROMPT 03; FEAT-ON-08; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: NFR-06, NFR-03, CT-03.
- Kriteria penerimaan awal: Enkripsi sebelum unggah; akses dan restore teruji; gagal unggah tidak mengganggu operasi lokal; bukan pengganti backup lokal.
- Pertanyaan terbuka: Kunci, retensi, pemilik akun, kuota dan pemulihan?

### FR-075 — Monitoring online

Evaluasi dashboard Apps Script custom hanya jika Looker Studio tidak memenuhi kebutuhan yang disahkan.

- Aktor: Koordinator, Manajer, Owner. Tujuan bisnis: Menghindari pembangunan aplikasi online yang tidak diperlukan.
- Prioritas: P2; persetujuan: `U`; kesiapan: `DEFERRED`.
- Source ID / bukti: PROMPT 03; FEAT-ON-09; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi). Dependensi: FR-047, FR-048, CT-03, CT-04.
- Kriteria penerimaan awal: Keputusan berdasar gap nyata, keamanan, kuota dan biaya; tanpa remote write pada scope awal.
- Pertanyaan terbuka: Gap Looker Studio apa yang tidak dapat diatasi?

## 8. Non-functional Requirements


### NFR-01 — Lintas modul

Jalur transaksi lokal tetap bekerja tanpa internet.

- Aktor: Kasir. Tujuan bisnis: Kontinuitas.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEC-003; DEC-004; CTX. Dependensi: CT-01.
- Kriteria penerimaan awal: Putus internet sebelum buka; login, checkout tunai, stok dan struk lokal berfungsi.
- Pertanyaan terbuka: QRIS merchant punya konektivitas terpisah?


### NFR-02 — Lintas modul

Jaga commit atomik dan idempotensi transaksi, penerimaan dan mutasi.

- Aktor: Sistem. Tujuan bisnis: Integritas data.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: DEC-007; POS-03.05; POS-07.02. Dependensi: CT-01.
- Kriteria penerimaan awal: Interupsi sebelum commit rollback; retry tidak menggandakan mutasi.
- Pertanyaan terbuka: Skenario pemulihan tiap metode baru?


### NFR-03 — Keamanan

Lindungi sesi, data pribadi dan akses melalui least privilege, audit dan penyimpanan rahasia aman.

- Aktor: Sistem/Admin. Tujuan bisnis: Kerahasiaan dan akuntabilitas.
- Prioritas: P0; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: AGENTS; DEC-014; BIZ-21. Dependensi: BR-18.
- Kriteria penerimaan awal: Uji akses lintas role gagal; log tidak memuat sandi/token; perubahan kritis berjejak.
- Pertanyaan terbuka: Retensi, akses laporan, kebijakan akun?


### NFR-04 — Monitoring online

Kegagalan sync tidak menghambat checkout; retry dan indikator waktu sync terakhir tersedia.

- Aktor: Sistem. Tujuan bisnis: Reliabilitas laporan.
- Prioritas: P1; persetujuan: `K`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: DEMO-24; CTX. Dependensi: FR-047.
- Kriteria penerimaan awal: Simulasi outage tidak menghambat sale; pemulihan tidak menggandakan data; data stale terlihat.
- Pertanyaan terbuka: SLA, frekuensi dan rekonsiliasi?


### NFR-05 — Keamanan

Isolasi data, konfigurasi dan tujuan sync sandbox dari produksi.

- Aktor: Tim. Tujuan bisnis: Cegah kontaminasi data.
- Prioritas: P0; persetujuan: `K`; kesiapan: `READY`.
- Source ID / bukti: CTX; AGENTS. Dependensi: CT-01.
- Kriteria penerimaan awal: Data dummy tidak muncul di DB/laporan produksi; uji path dan konfigurasi terpisah.
- Pertanyaan terbuka: Prosedur deployment dan akun tujuan?


### NFR-06 — Pemulihan

Buat backup konsisten dan uji restore pada lingkungan terpisah.

- Aktor: Admin. Tujuan bisnis: Pemulihan bencana.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: CTX; POS-09.01–09.02. Dependensi: DM-04.
- Kriteria penerimaan awal: Cadangan valid pulih dan rusak ditolak tanpa menimpa data utama.
- Pertanyaan terbuka: Jadwal, media, RPO/RTO?


### NFR-07 — Desktop

Uji installer dan kinerja pada PC tujuan serta pertahankan data saat update.

- Aktor: Tim. Tujuan bisnis: Kelayakan perangkat.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: CTX; POS-10.01–10.02. Dependensi: DM-05.
- Kriteria penerimaan awal: Instal/update/restart pada perangkat tujuan berhasil tanpa kehilangan data; kinerja diterima pengelola.
- Pertanyaan terbuka: Spesifikasi dan ambang waktu?


### NFR-08 — UI/UX

Gunakan kembali desain existing hijau-putih, Inter dan komponen yang sesuai.

- Aktor: Tim frontend. Tujuan bisnis: Konsistensi dan efisiensi.
- Prioritas: P1; persetujuan: `K`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: CTX. Dependensi: FR-042.
- Kriteria penerimaan awal: Review layar terhadap desain existing dan alur role; tidak ada redesign tanpa alasan.
- Pertanyaan terbuka: Aset resmi dan uji pengguna?

Batasan lintas modul dipisahkan dari fungsi:


### CT-01 — Constraint

SQLite lokal adalah sumber utama; baseline satu PC kasir, dua shift berurutan.

- Aktor: Tim. Tujuan bisnis: Batasi kompleksitas.
- Prioritas: P0; persetujuan: `B`; kesiapan: `READY`.
- Source ID / bukti: CTX; DEC-002–004. Dependensi: —.
- Kriteria penerimaan awal: Arsitektur tidak mensyaratkan internet atau DB eksternal untuk checkout.
- Pertanyaan terbuka: Konfirmasi pola shift aktual?


### CT-02 — Constraint

Validasi topologi Admin dan Kru Stok sebelum desain bergantung perangkat; tidak mengasumsikan LAN/multi-PC.

- Aktor: Koordinator/Pengelola. Tujuan bisnis: Cegah asumsi arsitektur.
- Prioritas: P0; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-24; BIZ-21; DEC-019. Dependensi: —.
- Kriteria penerimaan awal: Peta perangkat dan pola akses disetujui sebelum implementasi terkait.
- Pertanyaan terbuka: PC sama, terpisah atau pola lain?


### CT-03 — Constraint

Target biaya layanan perangkat lunak Rp0 dalam batas kuota gratis.

- Aktor: Koordinator. Tujuan bisnis: Kendalikan biaya.
- Prioritas: P1; persetujuan: `K`; kesiapan: `CONDITIONAL`.
- Source ID / bukti: CTX; DEC-008. Dependensi: FR-047.
- Kriteria penerimaan awal: Estimasi kuota/biaya dan alternatif terdokumentasi; hardware/internet tidak dihitung Rp0.
- Pertanyaan terbuka: Batas pemakaian aktual?


### CT-04 — Constraint

Monitoring awal read-only; persetujuan jarak jauh tidak termasuk scope awal.

- Aktor: Manajer/Owner. Tujuan bisnis: Batasi risiko akses.
- Prioritas: P2; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-22; CTX. Dependensi: FR-048.
- Kriteria penerimaan awal: Tidak ada aksi tulis/approval dari dashboard awal.
- Pertanyaan terbuka: Apakah dibutuhkan pada fase berikutnya?


### CT-05 — Constraint

Go-live hanya setelah scope, AC, UAT, migrasi dan perangkat disetujui.

- Aktor: Pengelola/Koordinator. Tujuan bisnis: Rilis aman.
- Prioritas: P0; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-23; CTX. Dependensi: DM-04; DM-05.
- Kriteria penerimaan awal: Daftar wajib lulus, penundaan disetujui dan keputusan go/no-go tercatat.
- Pertanyaan terbuka: Tanggal resmi dan penandatangan?


## 9. Business Rules Register


### BR-01 — Inventaris

Satuan dasar, rasio dan pembulatan harus disahkan sebelum konversi produksi.

- Aktor: Admin/Pengelola. Tujuan bisnis: Saldo tepat.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-01; DEMO-01. Dependensi: —.
- Kriteria penerimaan awal: Contoh konversi disepakati dan diuji.
- Pertanyaan terbuka: Berapa PCS per dus/paket?


### BR-02 — Barang

Barcode harus menunjuk identitas penjualan yang tidak ambigu.

- Aktor: Admin/Pengelola. Tujuan bisnis: Scan benar.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-02; DEMO-01. Dependensi: BR-01.
- Kriteria penerimaan awal: Aturan unik dan contoh label disetujui.
- Pertanyaan terbuka: Barcode tiap unit/varian?


### BR-03 — Barang

Bedakan satuan, paket komponen dan varian; dampak stok ditetapkan per jenis.

- Aktor: Pengelola. Tujuan bisnis: Tidak menggandakan stok.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-03; DEMO-06. Dependensi: BR-01.
- Kriteria penerimaan awal: Contoh masing-masing memiliki aturan stok jelas.
- Pertanyaan terbuka: Komposisi dan biaya layanan?


### BR-04 — Keuangan

HPP aktual berbeda dari penawaran supplier termurah; metode costing belum dipilih.

- Aktor: Pengelola/Admin. Tujuan bisnis: Nilai persediaan benar.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-04; DEMO-04. Dependensi: BR-08.
- Kriteria penerimaan awal: Metode, waktu perubahan, retur dan biaya perolehan disetujui.
- Pertanyaan terbuka: Weighted average atau metode lain?


### BR-05 — Barang

Markup terhadap biaya dan margin terhadap harga jual dibedakan; harga jual hanya berubah lewat review.

- Aktor: Admin/Pengelola. Tujuan bisnis: Harga konsisten.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-05; DEMO-02; DEMO-03; DEMO-04. Dependensi: BR-04.
- Kriteria penerimaan awal: Formula dan pembulatan disetujui; contoh dihitung ulang.
- Pertanyaan terbuka: Target persentase, pembulatan?


### BR-06 — Keuangan

Perlakuan pajak mengikuti status dan ketentuan yang tervalidasi, bukan angka ilustratif.

- Aktor: Pengelola. Tujuan bisnis: Kepatuhan.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-06; DEMO-04. Dependensi: —.
- Kriteria penerimaan awal: Status pajak, dasar, pajak masukan dan pembulatan didokumentasi.
- Pertanyaan terbuka: Status perpajakan dan perlakuan faktur?


### BR-07 — Kasir

Diskon memerlukan izin, batas dan aturan kombinasi yang sah.

- Aktor: Pengelola. Tujuan bisnis: Cegah diskon liar.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-07; DEMO-07. Dependensi: FR-042.
- Kriteria penerimaan awal: Matriks diskon dan kasus batas disetujui.
- Pertanyaan terbuka: Batas nominal/persen, approval?


### BR-08 — Supplier

Penerimaan mengikuti SOP pemeriksaan, selisih dan persetujuan; barang identik diperkirakan digabung.

- Aktor: Pengelola/Kru Stok. Tujuan bisnis: Stok tepat.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-08; DEMO-08; DEMO-10. Dependensi: —.
- Kriteria penerimaan awal: SOP dan contoh penerimaan disetujui.
- Pertanyaan terbuka: Batch, supplier ganda, retur penerimaan?


### BR-09 — Supplier

Pisahkan faktur pembelian dari faktur pajak; akses pada pengelolaan penerimaan sesuai izin.

- Aktor: Pengelola. Tujuan bisnis: Dokumen tertib.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-10; DEMO-16. Dependensi: FR-042.
- Kriteria penerimaan awal: Contoh dokumen dan retensi disahkan.
- Pertanyaan terbuka: Siapa input dan lihat?


### BR-10 — Inventaris

Selisih opname tidak otomatis menjadi koreksi; koreksi perlu alasan dan audit.

- Aktor: Pengelola/Admin. Tujuan bisnis: Saldo terpercaya.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-11; DEMO-12; DEC-018. Dependensi: —.
- Kriteria penerimaan awal: SOP hitung, selisih dan persetujuan disahkan.
- Pertanyaan terbuka: Stok berjalan, stok negatif?


### BR-11 — Pembayaran

QRIS manual dan EDC hanya dicatat lunas setelah hasil eksternal sukses sesuai SOP.

- Aktor: Kasir/Pengelola. Tujuan bisnis: Pembayaran valid.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-25; DEMO-17; DEC-016. Dependensi: —.
- Kriteria penerimaan awal: SOP verifikasi, gagal dan rekonsiliasi disahkan per metode.
- Pertanyaan terbuka: Bukti merchant/EDC dan biaya?


### BR-12 — Pembayaran

Split awal hanya tunai dan QRIS; jumlah alokasi pembayaran harus sama dengan total tagihan.

- Aktor: Kasir/Pengelola. Tujuan bisnis: Hindari selisih.
- Prioritas: P1; persetujuan: `K`; kesiapan: `BLOCKED`.
- Source ID / bukti: DEMO-19; LANJUT-KASIR. Dependensi: BR-11.
- Kriteria penerimaan awal: Contoh Rp25.000 cocok dua komponen; mismatch ditolak.
- Pertanyaan terbuka: Kembalian dan kegagalan sebagian?


### BR-13 — Shift

Shift bertahan saat logout/restart dan ditutup eksplisit oleh pihak berizin.

- Aktor: Kasir/Pengelola. Tujuan bisnis: Kontinuitas.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-17; DEC-006; DEC-012. Dependensi: CT-01.
- Kriteria penerimaan awal: SOP modal, owner, penutupan dan selisih disahkan.
- Pertanyaan terbuka: Override dan pergantian kasir?


### BR-14 — Membership

Kredit hanya untuk member layak dengan limit dan jatuh tempo yang disahkan.

- Aktor: Pengelola. Tujuan bisnis: Kendalikan piutang.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-12; DEMO-17. Dependensi: —.
- Kriteria penerimaan awal: Aturan eligibility dan limit disetujui.
- Pertanyaan terbuka: Limit, jatuh tempo, pengecualian?


### BR-15 — Membership

Alokasi bulanan dan piutang terpisah; carry-over/reset menunggu kebijakan.

- Aktor: Pengelola. Tujuan bisnis: Saldo jelas.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-13; BIZ-14; BIZ-16; DEMO-23. Dependensi: —.
- Kriteria penerimaan awal: Definisi saldo, sumber dana dan kebijakan bulan disetujui.
- Pertanyaan terbuka: Alokasi dapat ditambah siapa dan kapan?


### BR-16 — Membership

Pelunasan penuh/cicilan/potongan gaji berdasarkan bukti sah, bukan tanggal kalender.

- Aktor: Pengelola. Tujuan bisnis: Piutang benar.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-15; DEMO-18; DEMO-22. Dependensi: BR-14.
- Kriteria penerimaan awal: Bukti dan rekonsiliasi disetujui; tidak ada auto-settle berdasarkan tanggal.
- Pertanyaan terbuka: Tanggal 23/25, otoritas dan bukti?


### BR-17 — Keuangan

Kas keluar supplier bukan penjualan negatif; setoran memisahkan kas fisik dan metode nonkas.

- Aktor: Pengelola. Tujuan bisnis: Rekonsiliasi kas.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-09; BIZ-17; DEMO-20; DEMO-21. Dependensi: —.
- Kriteria penerimaan awal: Contoh laporan disahkan; formula sesuai SOP dan metode dalam scope.
- Pertanyaan terbuka: Modal, selisih, approval, faktur?


### BR-18 — Keamanan

Hak akses, ownership dan pemisahan tugas disahkan; deny by default.

- Aktor: Pengelola/Tim. Tujuan bisnis: Akses terkendali.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-21; DEMO-14; DEC-014; DEC-019. Dependensi: CT-02.
- Kriteria penerimaan awal: Matriks operasi dan data per role disetujui.
- Pertanyaan terbuka: Kasir bantu stok, admin takeover, profil online?


### BR-19 — Kasir

Retur/refund/void tidak menghapus histori dan memerlukan SOP terpisah.

- Aktor: Pengelola. Tujuan bisnis: Audit koreksi.
- Prioritas: P2; persetujuan: `U`; kesiapan: `BLOCKED`.
- Source ID / bukti: POS-PND-01; DEC-017. Dependensi: —.
- Kriteria penerimaan awal: Scope dan SOP diputuskan sebelum aktivasi.
- Pertanyaan terbuka: Perlu rilis awal?


## 10. Data and Migration Requirements


### DM-01 — Migrasi

Inventarisasi format ekspor Ritelteam dan kolom yang tersedia.

- Aktor: Koordinator/Admin. Tujuan bisnis: Sumber migrasi diketahui.
- Prioritas: P0; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-18; POS-10.03. Dependensi: CT-03.
- Kriteria penerimaan awal: Contoh ekspor berizin dan kamus kolom terdokumentasi.
- Pertanyaan terbuka: Akses ekspor, format, histori?


### DM-02 — Migrasi

Petakan dan validasi data barang, barcode, harga dan saldo awal.

- Aktor: Tim/Admin. Tujuan bisnis: Data awal akurat.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-19; POS-10.03. Dependensi: DM-01.
- Kriteria penerimaan awal: Jumlah record, duplikat, saldo dan harga direkonsiliasi; pengecualian dicatat.
- Pertanyaan terbuka: Cakupan supplier/member/piutang jika dirilis?


### DM-03 — Migrasi

Impor data tambahan yang termasuk scope setelah pemetaan dan persetujuan.

- Aktor: Tim/Admin. Tujuan bisnis: Kontinuitas bisnis.
- Prioritas: P1; persetujuan: `P`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-19. Dependensi: DM-02; BR-15.
- Kriteria penerimaan awal: Saldo tambahan cocok sumber dan tidak dicampur dengan data dummy.
- Pertanyaan terbuka: Histori dan saldo member/utang mana yang dibawa?


### DM-04 — Migrasi

Siapkan rehearsal cutover, backup, rollback dan rekonsiliasi akhir.

- Aktor: Tim/Pengelola. Tujuan bisnis: Perpindahan aman.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-19; BIZ-23; DEC-021. Dependensi: DM-02; NFR-06.
- Kriteria penerimaan awal: Simulasi gagal dapat dipulihkan; go/no-go dan selisih terdokumentasi.
- Pertanyaan terbuka: Waktu henti dan penanggung jawab?


### DM-05 — Migrasi/operasional

Uji PC, printer, scanner dan cash drawer fisik tujuan.

- Aktor: QA/Kasir. Tujuan bisnis: Perangkat kompatibel.
- Prioritas: P0; persetujuan: `B`; kesiapan: `BLOCKED`.
- Source ID / bukti: BIZ-20; POS-10.01. Dependensi: CT-02.
- Kriteria penerimaan awal: Skenario transaksi dan cetak pada perangkat asli lulus; kegagalan dicatat.
- Pertanyaan terbuka: Model, driver dan spesifikasi?

Jangan mengimpor data produksi ke sandbox tanpa persetujuan dan sanitasi. Data tambahan yang belum termasuk rilis tidak otomatis menjadi objek migrasi. Gunakan kamus data, mapping, laporan pengecualian dan rekonsiliasi yang ditandatangani.


## 11. Requirement Traceability Matrix

| Source ID | Requirement ID | Status bukti |
| --- | --- | --- |
| DEMO-01 | FR-002, FR-003, FR-004, BR-01, BR-02 | Ringkasan demo; validasi pengelola |
| DEMO-02 | FR-008, BR-05 | Ringkasan demo; validasi pengelola |
| DEMO-03 | FR-009, FR-010, BR-05 | Ringkasan demo; validasi pengelola |
| DEMO-04 | FR-008, BR-04, BR-05, BR-06 | Ringkasan demo; validasi pengelola |
| DEMO-05 | FR-001 | Ringkasan demo; validasi pengelola |
| DEMO-06 | FR-005, FR-006, BR-03 | Ringkasan demo; validasi pengelola |
| DEMO-07 | FR-011, FR-012, BR-07 | Ringkasan demo; validasi pengelola |
| DEMO-08 | FR-013, FR-015, BR-08 | Ringkasan demo; validasi pengelola |
| DEMO-09 | FR-023, FR-024 | Ringkasan demo; validasi pengelola |
| DEMO-10 | FR-014, FR-015, BR-08 | Ringkasan demo; validasi pengelola |
| DEMO-11 | FR-019, FR-022 | Ringkasan demo; validasi pengelola |
| DEMO-12 | FR-020, FR-021, FR-022, BR-10 | Ringkasan demo; validasi pengelola |
| DEMO-13 | FR-023, FR-024 | Ringkasan demo; validasi pengelola |
| DEMO-14 | FR-042, FR-043, FR-048, BR-18 | Ringkasan demo; validasi pengelola |
| DEMO-15 | FR-029 | Ringkasan demo; validasi pengelola |
| DEMO-16 | FR-017, BR-09 | Ringkasan demo; validasi pengelola |
| DEMO-17 | FR-027, FR-034, FR-035, BR-11, BR-14 | Ringkasan demo; validasi pengelola |
| DEMO-18 | FR-036, BR-16 | Ringkasan demo; validasi pengelola |
| DEMO-19 | FR-028, BR-12 | Ringkasan demo; validasi pengelola |
| DEMO-20 | FR-040, BR-17 | Ringkasan demo; validasi pengelola |
| DEMO-21 | FR-032, FR-041, BR-17 | Ringkasan demo; validasi pengelola |
| DEMO-22 | FR-034, FR-036, FR-037, BR-16 | Ringkasan demo; validasi pengelola |
| DEMO-23 | FR-038, FR-039, BR-15 | Ringkasan demo; validasi pengelola |
| DEMO-24 | FR-045, FR-047, FR-048, FR-049, NFR-04 | Ringkasan demo; validasi pengelola |

| BIZ ID | Kebutuhan konteks | Requirement ID | Validasi dari CTX |
| --- | --- | --- | --- |
| BIZ-01 | Konversi stok PCS, dus dan paket | FR-002, FR-003, BR-01 | Satuan dasar, rasio dan pembulatan. |
| BIZ-02 | Barcode setiap satuan atau varian | FR-004, BR-02 | Identitas dan cara pemindaian. |
| BIZ-03 | Produk paket vs varian penjualan | FR-005, FR-006, FR-007, BR-03 | Relasi produk dan dampak pengurangan stok. |
| BIZ-04 | Formula HPP | FR-008, FR-016, BR-04 | Metode dan waktu perubahan biaya; belum dipilih. |
| BIZ-05 | Formula markup dan margin | FR-008, BR-05 | Definisi dan aturan pembulatan. |
| BIZ-06 | PPN | FR-008, BR-06 | Status perpajakan SAM Mart dan ketentuan yang berlaku; jangan menetapkan tarif tanpa validasi. |
| BIZ-07 | Kewenangan diskon | FR-011, FR-012, BR-07 | Role, batas dan persetujuan. |
| BIZ-08 | Prosedur penerimaan | FR-014, BR-08 | Pemeriksaan barang, selisih, dan pencatatan. |
| BIZ-09 | Persetujuan pembayaran supplier dari kasir | FR-040, BR-17 | Otorisasi, bukti dan dampak setoran. |
| BIZ-10 | Faktur pembelian dan faktur pajak | FR-017, FR-018, BR-09 | Format, lokasi, akses dan retensi. |
| BIZ-11 | Stock opname | FR-020, FR-021, BR-10 | Jadwal, pembekuan stok, selisih dan persetujuan. |
| BIZ-12 | Batas kredit member | FR-034, FR-035, BR-14 | Kelayakan, limit, dan pengendalian. |
| BIZ-13 | Alokasi belanja bulanan | FR-038, BR-15 | Besaran, waktu dan sumber alokasi. |
| BIZ-14 | Sisa alokasi pergantian bulan | FR-039, BR-15 | Kebijakan carry-over atau reset. |
| BIZ-15 | Pelunasan piutang dan potongan gaji | FR-036, FR-037, BR-16 | Prosedur, bukti dan rekonsiliasi. |
| BIZ-16 | Pemisahan alokasi dan piutang | FR-035, FR-038, BR-15 | Definisi saldo dan transaksi; jangan menyamakan keduanya. |
| BIZ-17 | Laporan dan struk setoran akhir shift | FR-032, FR-041, BR-13, BR-17 | Format, klasifikasi pembayaran, modal/selisih. |
| BIZ-18 | Ekspor Ritelteam POS | DM-01 | Format, cakupan, kolom dan akses. |
| BIZ-19 | Migrasi data | DM-02, DM-03, DM-04 | Pemetaan, saldo awal, validasi dan rollback. |
| BIZ-20 | Printer, scanner, cash drawer dan PC | DM-05 | Model, driver, spesifikasi dan uji fisik. |
| BIZ-21 | Hak akses setiap pengguna | FR-042, FR-043, FR-048, NFR-03, CT-02, BR-18 | Role, ownership dan pemisahan tugas. |
| BIZ-22 | Persetujuan jarak jauh | CT-04 | Kebutuhan dan otoritas; di luar monitoring awal. |
| BIZ-23 | Tanggal go-live resmi | DM-04, CT-05 | Persetujuan pengelola setelah seluruh gate terpenuhi. |
| BIZ-24 | Topologi perangkat desktop | CT-02 | Satu PC kasir adalah baseline; tiga role tidak berarti tiga perangkat terhubung. Konfirmasi apakah Admin dan Kru Stok menggunakan PC yang sama, terpisah atau pola lain sebelum implementasi; tidak menetapkan LAN, distributed database atau multi-PC synchronization. |
| BIZ-25 | Pembayaran kartu melalui EDC | FR-027, BR-11 | Validasi SOP pemeriksaan hasil, nominal, bukti, kegagalan, pencatatan dan rekonsiliasi; bukan integrasi API bank otomatis. |

Penambahan FR-051–FR-075 berasal dari PROMPT 03 dan review lintas dokumen; pemetaan balik fitur ada di FEATURES §11.1. Tidak menambah atau mengubah DEMO/BIZ asli. Total 112 requirement (87 lama dan 25 baru).

Pemetaan balik: setiap kartu §7–10 menyertakan Source ID. ID POS-* pada kartu adalah crosswalk, bukan penggantian acceptance criteria existing; rentang ID menunjukkan kelompok relevan, detail tetap mengacu PRD asli. FEATURES mengambil FR dan batas akses, PRD merinci AC serta scope, OBSERVATION-CHECKLIST mengambil BIZ/CL/pertanyaan terbuka, TASKS mengambil readiness/dependensi dan prioritas setelah review.


## 12. Prioritization and Readiness

| Jenis | P0 | P1 | P2 | Total |
| --- | --- | --- | --- | --- |
| FR | 18 | 46 | 11 | 75 |
| NFR | 6 | 2 | 0 | 8 |
| BR | 5 | 13 | 1 | 19 |
| DM | 4 | 1 | 0 | 5 |
| CT | 3 | 1 | 1 | 5 |

Alasan: P0 mempertahankan transaksi offline, integritas, shift, akses, data awal dan gate operasional. P1 mencakup perluasan multi-satuan, harga, supplier, EDC, split, membership, keuangan dan monitoring; P2 untuk batch/lampiran/drill-down atau scope terpisah. P0 pada BR/CT dapat berarti validasi wajib, bukan implementasi fitur baru. Kenaikan prioritas perlu bukti kebutuhan rilis dari pengelola. Dependensi konseptual dapat membentuk hubungan iteratif; selesaikan SOP dan kontrak sebelum kode, jangan jadwalkan berdasarkan urutan ID.


## 13. Confirmed Decisions

| Keputusan | Tingkat | Dampak |
| --- | --- | --- |
| Satu PC kasir; offline-first; SQLite; Windows | DEC-002–005 ACCEPTED | Baseline tetap; topologi role baru belum final |
| Shift persisten; transaksi dan stok konsisten | DEC-006/007 ACCEPTED | Regresi wajib untuk scope core |
| Target Rp0 dan satu repo | DEC-008 ACCEPTED; arah koordinator | Kuota gratis, bukan semua biaya |
| QRIS manual | DEC-016 ACCEPTED terbatas; DEC-023 menunda otomatis | SOP merchant pending |
| Tiga role desktop, Manajer/Owner read-only, Looker Studio, LAN dihentikan, reuse UI | Arah koordinator (CTX) | Rekonsiliasi DEC-001/019/020 dan dokumen terkait |
| Split awal tunai+QRIS | Arah koordinator PROMPT 02 | Bukan persetujuan aturan kegagalan atau scope final |

Persetujuan teknis existing berbeda dari persetujuan bisnis pengelola dan status implementasi aktual. PR #59 hanya checkpoint demo; tidak ada keputusan baru yang dinyatakan VERIFIED IMPLEMENTATION.


## 14. Proposed Requirements

Usulan eksplisit: FR-016 batch/kedaluwarsa, FR-018 lampiran faktur, FR-046 drill-down, FR-050 alur retur/void/refund terpisah, weighted average pada BR-04. Perluasan P1 yang berasal dari demo tetap PENDING hingga aturan bisnis dan scope disahkan. Apps Script custom dashboard DEFERRED hingga kebutuhan Looker Studio tidak terpenuhi. Jangan membuat kolom, endpoint atau izin baru hanya karena usulan tercatat.


## 15. Pending Questions

Seluruh BIZ-01–25 tercantum pada matriks §11 dengan pertanyaan asli; pertanyaan tambahan per requirement terdapat di §7–10. Daftar berikut untuk review lapangan prioritas, bukan pengganti matriks.

| Kelompok | Pertanyaan tambahan | Pemilik validasi |
| --- | --- | --- |
| Barang/harga | Satuan dasar, barcode, paket/varian, definisi margin, pajak, HPP, diskon | Admin/pengelola |
| Supplier/stok | Faktur asli, SOP penerimaan/opname, barang identik, batch, approval kas keluar | Kru Stok/Admin/pengelola |
| Kasir | Bukti QRIS/EDC, split parsial gagal, struk dan laporan shift asli, modal/selisih | Kasir/pengelola |
| Membership | Kelayakan, limit, sumber alokasi, carry-over, tanggal 23/25 dan bukti gaji | Pengelola |
| Akses/monitoring | Topologi, matriks izin, detail profil, akses data pribadi, remote approval lanjutan | Pengelola/koordinator |
| Migrasi/rilis | Ekspor, saldo awal, hardware, downtime, UAT, tanggal resmi | Pengelola/tim |


## 16. Out of Scope

Untuk cakupan awal saat ini: integrasi otomatis API perbankan, QRIS otomatis, kombinasi split selain tunai+QRIS, remote approval, LAN, distributed database/multi-PC synchronization, membuka backend/SQLite ke internet, serta custom dashboard Apps Script tanpa alasan bisnis. Retur/refund otomatis dan member kredit ditunda pada PRD existing; kebutuhan baru dapat mengubah scope hanya melalui review formal. Tidak ada otomatisasi potongan gaji/tanggal pelunasan atau penerapan pajak/markup ilustratif. Telegram bot dan backup cloud merupakan arah lanjutan CTX, bukan requirement rilis otomatis.


## 17. Risks and Dependencies

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Aturan harga/pajak/biaya belum final | Harga/HPP salah | Validasi BR-04–06; gunakan fixture terlabel |
| Split/EDC gagal sebagian | Pembayaran ganda atau piutang salah | SOP pemulihan, uji idempotensi dan bukti merchant |
| Alokasi dicampur dengan piutang | Saldo member salah | Ledger terpisah, rekonsiliasi |
| Kas keluar tanpa approval | Selisih setoran | SOP dan bukti faktur |
| Tiga role tanpa topologi | Arsitektur salah, kebocoran akses | CT-02, RBAC deny by default |
| Sheets tidak sinkron | Dashboard stale | NFR-04/05, indikator dan retry |
| Migrasi/perangkat gagal | Gangguan operasional | Rehearsal, uji fisik dan rollback |
| Scope bertambah | Target Januari meleset | Prioritasi dan persetujuan penundaan |
| Temuan PR #59 dan dokumen lama | Regresi/konflik spesifikasi | Verifikasi ulang temuan, rekonsiliasi register sebelum coding |


## 18. Validation Plan

| Tahap | Kegiatan | Bukti keluar |
| --- | --- | --- |
| 1. Review internal | David review traceability dan prioritas; tim review dependensi/konflik | Register bertanda review dan daftar isu |
| 2. Observasi | Rencana sementara 7 Desember; amati Ritelteam, contoh struk, faktur, ekspor dan SOP | Catatan berizin dan contoh tersanitasi; bukan klaim sudah dilakukan |
| 3. Workshop pengelola | Validasi BIZ-01–25 dan CL; putuskan scope, SOP, role dan penerimaan | Keputusan dengan tanggal, pihak, sumber dan status |
| 4. Desain dan AC | Rekonsiliasi DECISIONS, PRD dan dokumen teknis; tulis skenario normal/gagal/batas | AC disetujui; ID tetap tertelusur |
| 5. Pengujian | QA uji sandbox, offline, retry, hardware, backup/restore, role dan migrasi; UAT pengelola | Hasil uji aktual, bukti dan temuan |
| 6. Gate rilis | Seluruh mandatory scope lulus AC; penundaan disetujui; go/no-go dan handover | Persetujuan pengelola; tanggal resmi |

Jangan menganggap semua fitur tambahan wajib go-live. Jika membership, supplier, multi-satuan, split, opname atau keuangan masuk scope, aturan bisnis terkait harus tervalidasi dan diuji. Target Januari 2027 sementara.


## 19. References

- PROJECT-CONTEXT.md v0.1.1, file lokal, 3 Desember 2026.
- PROMPT 02 — REQUIREMENTS.md, 3 Desember 2026, termasuk ringkasan demo dan pembahasan lanjutan.
- Snapshot referensi: [a30b184f8a4eedf10ba465530d3f3e62a089d5a7](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/commit/a30b184f8a4eedf10ba465530d3f3e62a089d5a7); SHA ini adalah snapshot CTX yang digunakan untuk pembacaan ulang, bukan klaim HEAD terkini diperiksa lagi.
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59), checkpoint historis merge 30 November 2026; dirujuk melalui CTX.

- [CONTEXT.md v0.1.0](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/CONTEXT.md).

- [AGENTS.md pedoman existing](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).

- [docs/product/PRD.md v0.3.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).

- [docs/product/DECISIONS.md v0.2.3](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).


Catatan revisi lintas dokumen: lima file lokal dan PROJECT-CONTEXT v0.1.1 ditinjau; tidak ada audit repository/runtime baru, observasi atau perubahan data. GLOBAL DOCUMENTATION INSTRUCTIONS terpisah belum tersedia; instruksi eksplisit revisi diterapkan.

## 20. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-03 | Register awal pascademo, pemetaan DEMO-01–24 dan BIZ-01–25, prioritas sementara dan kriteria penerimaan awal. | DRAFT |
| 0.1.1 | 2026-12-03 | Revisi terkoordinasi: rekonsiliasi requirement, readiness, bukti dan referensi antardokumen sesuai cakupan dokumen. | DRAFT |

Tidak ada perubahan repository. Review berikutnya: validasi koordinator terhadap register dan GLOBAL DOCUMENTATION INSTRUCTIONS jika tersedia, lalu validasi pengelola.
