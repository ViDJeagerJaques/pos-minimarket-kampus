# PRD — SAM Mart POS


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Judul | Spesifikasi produk pascademo |
| Versi | 0.4.0 |
| Status | DRAFT — review internal; bukan otorisasi produksi |
| Tanggal | 2026-12-03 |
| Lokasi target | docs/product/PRD.md |
| Pengampu | David; Syafroni/Rahmat/Naazmi review |
| Baseline sebelumnya | v0.3.1 pada commit referensi |
| Snapshot master | a30b184f8a4eedf10ba465530d3f3e62a089d5a7 |
| Sumber utama | Enam dokumen v0.1.1; master prompt 07–12 |

Keputusan koordinator, status DEC existing, persetujuan SOP pengelola, bukti kode, hasil tes, dan readiness merupakan dimensi terpisah. READY = pekerjaan dengan prasyarat terpenuhi; CONDITIONAL = desain/fixture atau bagian independen saja sampai syarat terpenuhi; BLOCKED = keputusan/kontrak/akses wajib belum tersedia; DEFERRED = di luar scope aktif. Semua tanggal target bersifat bersyarat. Tidak ada pengujian baru, migrasi, observasi, atau perubahan repository dalam penyusunan paket ini.


## 2. Product overview and objectives

SAM Mart UMRI membutuhkan aplikasi kasir dan inventaris yang dapat menggantikan Ritelteam secara terkendali. Demo 28 November membuka kebutuhan multi-satuan, supplier, membership, keuangan dan monitoring. Sistem lama dilaporkan digunakan melalui browser dan membutuhkan internet; observasi 7 Desember 2026 masih rencana, seluruh jawaban NOT OBSERVED. Tujuan bisnis: transaksi dan stok konsisten, rekonsiliasi uang yang dapat ditelusuri, layanan lokal tanpa ketergantungan internet, biaya langganan perangkat lunak Rp0 dalam kuota gratis (bukan biaya total nol), dan laporan pengelola berizin. Tujuan pengguna: kasir scan dan bayar cepat; admin mengelola master, laporan dan pengaturan; kru stok melakukan pekerjaan inventaris yang diizinkan; Manajer/Owner melihat data read-only sesuai profil.

Indikator keberhasilan kandidat: tidak ada duplikasi penjualan, mutasi yatim, atau selisih rekonsiliasi fixture; semua AC mandatory scope lulus dan direview; tidak ada risiko kritis yang belum ditangani; backup/restore serta installer PC tujuan terbukti; operator menerima alur. Latensi checkout/startup dan ambang stok diukur pada PC nyata sebelum menetapkan SLO; tidak mengarang baseline.

## 3. Stakeholders and roles

| Aktor | Kebutuhan | Batas |
| --- | --- | --- |
| Pengelola | SOP, scope, UAT, persetujuan go-live | Keputusan bisnis tertulis |
| Admin (ADMIN) | Master, pengaturan, laporan, audit | Tidak otomatis boleh checkout/override shift |
| Kasir (CASHIER) | Transaksi, riwayat, member/operasional bila disahkan, shift sendiri | Tidak boleh CRUD master/approval berdasarkan menu |
| Kru Stok (STOCK_CREW usulan) | Dashboard, Barang, Penerimaan, Inventaris | Role baru belum aktif; deny pending |
| Manajer | Dashboard, Keuangan, Inventaris, Member, Laporan | Online read-only, data rinci sesuai grant |
| Owner | Dashboard, Performa, Ringkasan | Online read-only agregat |
| David / Syafroni / Rahmat / Naazmi | Koordinasi/database; frontend; backend/integrasi; QA/dok | Review dan bukti teknis, tidak menetapkan SOP sendiri |


## 4. Scope and release scope

Baseline kandidat wajib: autentikasi lokal dua role existing, master katalog dan barcode, stok awal, tunai/QRIS manual, checkout atomik/retry/restart, shift, struk, penerimaan dan koreksi berizin, laporan minimum, backup/restore, installer dan migrasi. Role Kru Stok, EDC, multi-satuan, paket, diskon, split, membership, stock opname, keuangan dan monitoring lebih luas adalah target; wajib rilis hanya bila disahkan dalam scope dan seluruh gate terkait lulus. P0 pada register dapat berarti validasi penting, bukan kewajiban implementasi fitur baru. Semua P1/P2 tidak otomatis deferred; David mengajukan scope berdasarkan observasi, bukti dan kapasitas.

Satu PC kasir dan dua shift berurutan; tiga role tidak berarti tiga PC. Tidak ada LAN, DB terdistribusi, multi-PC sync, remote approval atau API bank otomatis. Apps Script receiver hanya integrasi, custom dashboard deferred. Telegram dan Drive terenkripsi hanya jika disetujui. Tidak ada pelunasan otomatis, perubahan harga otomatis, penghapusan sale final atau penetapan tarif/markup ilustratif.

| Gate | Keluaran |
| --- | --- |
| PH-00/02 | Scope mandatory/candidate/deferred, SOP, kontrak per irisan |
| PH-01 | Regresi core, sandbox, installer, backup |
| PH-03–08 | AC dan rekonsiliasi fitur yang masuk scope |
| PH-09 | UAT, perangkat, migrasi, rollback, persetujuan GO/NO-GO |
| PH-10 | Support setelah GO; tidak meluncurkan tanpa gate |


## 5. Functional requirements register

ID FR existing tetap kanonis dalam REQUIREMENTS. Tabel berikut menyatakan spesifikasi target, bukan status implementasi. B = baseline; K = arah koordinator; P = pending; U = usulan. Detail AC dan dependensi per fungsi di §6–7, RTM di §12.

| ID | Modul | Pernyataan kebutuhan | Aktor | Prioritas / approval / readiness | Kriteria penerimaan awal |
| --- | --- | --- | --- | --- | --- |
| FR-001 | Barang | Kelola katalog terpusat di SQLite dengan kategori dan identitas produk unik. | Admin | P0 / B / READY | Produk dapat dibuat dan ditemukan menurut kategori; duplikat identitas ditolak. |
| FR-002 | Barang | Definisikan satuan penjualan custom opsional per produk. | Admin | P1 / P / BLOCKED | Produk tanpa satuan tambahan tetap dapat dijual; satuan tambahan dapat dipilih. |
| FR-003 | Inventaris | Konversikan kuantitas penjualan ke satuan stok dasar. | Admin/Kasir | P1 / P / BLOCKED | Fixture rasio yang disetujui mengurangi stok dasar secara tepat. |
| FR-004 | Barang | Kelola harga jual dan barcode untuk satuan yang disetujui. | Admin | P1 / P / BLOCKED | Scan barcode satuan mengembalikan produk, satuan dan harga yang benar; barcode ambigu ditolak. |
| FR-005 | Barang | Kelola produk paket dengan kode tersendiri. | Admin | P1 / P / BLOCKED | Kode paket dapat ditemukan tanpa tertukar dengan kode komponen. |
| FR-006 | Inventaris | Catat pengurangan stok komponen paket berdasarkan komposisi yang disetujui. | Kasir | P1 / P / BLOCKED | Penjualan paket uji menghasilkan mutasi komponen sesuai aturan; gagal commit tidak mengubah stok. |
| FR-007 | Barang | Kelola varian penjualan dan harga masing-masing. | Admin | P1 / P / BLOCKED | Varian biasa dan siap makan dapat dipilih dengan harga berbeda. |
| FR-008 | Barang | Tampilkan simulasi harga berdasarkan biaya dan parameter yang disahkan. | Admin | P1 / P / BLOCKED | Simulasi menunjukkan komponen biaya, markup dan margin terpisah; tidak menetapkan harga otomatis. |
| FR-009 | Barang | Berikan pengingat saat harga beli berubah. | Admin | P1 / P / CONDITIONAL | Penerimaan dengan harga berbeda memunculkan pengingat tanpa mengubah harga jual. |
| FR-010 | Barang | Simpan perubahan harga jual hanya setelah tindakan Admin dan audit. | Admin | P0 / B / READY | Harga baru berlaku pada transaksi berikutnya; transaksi lama tetap utuh; pelaku dan waktu tercatat. |
| FR-011 | Kasir dan pembayaran | Dukung diskon nominal pada item sesuai izin. | Kasir/Admin | P1 / P / BLOCKED | Diskon valid mengubah total item; nilai melebihi batas ditolak. |
| FR-012 | Kasir dan pembayaran | Dukung diskon persentase pada item sesuai izin. | Kasir/Admin | P1 / P / BLOCKED | Persentase valid dihitung dengan pembulatan disetujui; akses tanpa izin ditolak. |
| FR-013 | Supplier dan penerimaan | Hubungkan satu produk dengan beberapa supplier tanpa menggandakan identitas produk. Master supplier harus dapat dibuat dan dirujuk melalui identitas stabil; status aktif dan perubahan mengikuti izin. | Admin/Kru Stok | P1 / P / CONDITIONAL | Satu produk dapat memiliki dua supplier dan riwayat terpisah. Supplier yang dipilih pada produk dan penerimaan merujuk master yang sama. |
| FR-014 | Supplier dan penerimaan | Catat barang, jumlah aktual, supplier, waktu dan petugas pada penerimaan. | Admin/Kru Stok | P0 / B / BLOCKED | Penerimaan valid tersimpan dengan semua atribut dan satu mutasi; draft batal tidak mengubah stok. |
| FR-015 | Supplier dan penerimaan | Simpan harga beli per item penerimaan dan tampilkan riwayat menurut supplier, barang dan waktu. | Admin/Kru Stok | P1 / P / CONDITIONAL | Dua penerimaan harga berbeda tetap dapat ditelusuri tanpa menimpa harga lama. |
| FR-016 | Inventaris | Catat batch dan kedaluwarsa bila diperlukan. | Kru Stok | P2 / U / BLOCKED | Batch uji dapat ditelusuri dengan tanggal kedaluwarsa tanpa mengubah saldo secara ganda. |
| FR-017 | Supplier dan penerimaan | Catat metadata faktur pembelian terpisah dari faktur pajak pada penerimaan. | Admin/Kru Stok | P1 / P / BLOCKED | Dua jenis dokumen dapat dibedakan dan dirujuk ke penerimaan. |
| FR-018 | Supplier dan penerimaan | Lampirkan foto atau PDF faktur jika disetujui. | Admin/Kru Stok | P2 / U / BLOCKED | Lampiran valid dapat dibuka pengguna berizin; file tidak valid ditolak. |
| FR-019 | Inventaris | Tampilkan riwayat perubahan stok dengan jumlah, sumber, waktu dan pelaku. Tampilkan saldo persediaan dari ledger, selain riwayat perubahan. | Admin/Kru Stok | P0 / B / READY | Saldo dapat direkonsiliasi dengan mutasi dari fixture. Saldo cocok dengan agregasi mutasi yang sah. |
| FR-020 | Inventaris | Catat sesi stock opname dan hasil hitung fisik melalui scan ulang atau input yang diizinkan. | Kru Stok | P1 / P / BLOCKED | Hitung ulang menghasilkan selisih terhadap snapshot tanpa langsung mengubah saldo. |
| FR-021 | Inventaris | Ajukan dan terapkan selisih opname setelah persetujuan yang disahkan. | Kru Stok/Admin | P1 / P / BLOCKED | Sesi belum disetujui tidak mengubah saldo; persetujuan sah menghasilkan satu mutasi. |
| FR-022 | Inventaris | Catat koreksi stok dengan saldo sebelum/sesudah, alasan, waktu dan petugas. | Admin | P0 / B / BLOCKED | Koreksi sah tercatat di ledger; batal tidak mengubah saldo. |
| FR-023 | Barang/Kasir | Cari produk melalui barcode atau pencarian manual. | Kasir/Kru Stok | P0 / B / READY | Barcode dikenal menghasilkan produk tepat; barcode tidak dikenal memberi pesan jelas. |
| FR-024 | Barang/Kasir | Tampilkan informasi tambahan produk saat scan menurut role. | Kasir/Kru Stok | P1 / P / BLOCKED | Informasi yang disetujui muncul; harga beli tidak bocor ke role tanpa izin. |
| FR-025 | Kasir dan pembayaran | Pertahankan checkout tunai dengan validasi shift, harga, keranjang dan nominal. | Kasir | P0 / B / READY | Checkout valid tersimpan; harga berubah meminta konfirmasi; input invalid tidak menulis transaksi. |
| FR-026 | Kasir dan pembayaran | Catat QRIS manual setelah kasir memeriksa status sukses dan nominal di kanal merchant. | Kasir | P0 / B / BLOCKED | QRIS belum terverifikasi tidak dianggap lunas; petugas dan waktu tercatat. |
| FR-027 | Kasir dan pembayaran | Catat pembayaran kartu berdasarkan hasil transaksi EDC, tanpa API bank otomatis. | Kasir | P1 / P / BLOCKED | EDC sukses dengan nominal cocok dapat dicatat; gagal/pending tidak lunas. |
| FR-028 | Kasir dan pembayaran | Dukung split payment hanya tunai dan QRIS pada cakupan awal. | Kasir | P1 / K / BLOCKED | Total Rp25.000 dengan tunai Rp10.000 dan QRIS Rp15.000 tercatat sebagai satu sale dua pembayaran setelah QRIS sukses. |
| FR-029 | Kasir dan pembayaran | Tampilkan logo SAM Mart dan identitas struk pelanggan yang disetujui. Logo dan tagline referensi Belanja Kita-Waqaf Kita memakai aset lokal setelah disahkan. | Kasir | P1 / P / BLOCKED | Struk uji menampilkan logo dan tagline Belanja Kita-Waqaf Kita sesuai aset disahkan. Identitas dan tagline sesuai contoh resmi; histori tidak berubah. |
| FR-030 | Kasir dan pembayaran | Cetak dan cetak ulang struk dari transaksi tersimpan. | Kasir | P0 / B / READY | Printer gagal tidak menggandakan sale; cetak ulang mempertahankan nomor. |
| FR-031 | Kasir dan pembayaran | Buka shift eksplisit dan pulihkan shift aktif setelah restart/logout. | Kasir | P0 / B / READY | Satu shift aktif pada baseline satu PC; restart tidak menutup shift. |
| FR-032 | Keuangan operasional | Tutup shift eksplisit dan simpan ringkasan yang memisahkan metode pembayaran dan kas keluar. | Kasir | P0 / B / BLOCKED | Ringkasan cocok transaksi; tutup gagal tidak menutup shift; retry tidak ganda. |
| FR-033 | Kasir dan pembayaran | Pulihkan status checkout menggunakan identitas upaya stabil. | Kasir | P0 / B / READY | Retry identik mengembalikan sale asli termasuk setelah restart; payload berbeda ditolak. |
| FR-034 | Membership | Kelola identitas member dan kelayakan kredit berdasarkan aturan sah. Identifikasi member melalui metode yang disahkan; jangan menampilkan data pribadi melebihi izin. | Admin | P1 / P / BLOCKED | Member yang memenuhi aturan dapat dipilih; member tidak layak ditolak. Identifikasi menemukan member tepat atau menolak input ambigu. |
| FR-035 | Membership | Catat penjualan kredit sebagai piutang member, bukan penerimaan kas. | Kasir | P1 / P / BLOCKED | Sale kredit menambah piutang sesuai nilai tanpa menambah tunai. |
| FR-036 | Membership | Catat pelunasan penuh atau cicilan dengan bukti pembayaran sesuai SOP. | Admin/Kasir berizin | P1 / P / BLOCKED | Pembayaran sah menurunkan piutang sekali; saldo tidak negatif tanpa aturan. |
| FR-037 | Membership | Catat bukti potongan gaji yang telah dikonfirmasi sebagai pelunasan. | Admin berizin | P1 / P / BLOCKED | Tanggal kalender saja tidak mengubah piutang; bukti sah dapat direkonsiliasi. |
| FR-038 | Membership | Kelola alokasi belanja bulanan terpisah dari ledger piutang. | Admin | P1 / P / BLOCKED | Penambahan dan penggunaan alokasi uji tidak otomatis menambah/melunasi piutang. |
| FR-039 | Membership | Terapkan kebijakan sisa alokasi saat pergantian bulan hanya setelah disahkan. | Admin | P1 / P / BLOCKED | Fixture carry-over atau reset yang disetujui menghasilkan saldo dan audit tepat. |
| FR-040 | Keuangan operasional | Catat pembayaran supplier dari laci sebagai kas keluar dengan referensi penerimaan/faktur dan persetujuan. | Kasir/Admin | P1 / P / BLOCKED | Pembayaran sah mengurangi kas fisik dan tidak menjadi penjualan negatif; duplikasi ditolak. |
| FR-041 | Laporan | Sediakan form/struk setoran yang memisahkan tunai, QRIS, EDC, kredit, alokasi dan kas keluar yang masuk scope. Struk tutup shift berasal dari snapshot shift tersimpan dan menggunakan format yang disahkan. | Kasir/Admin | P1 / P / BLOCKED | Fixture campuran menghasilkan kategori terpisah dan format sesuai contoh sah. Cetak ulang tidak mengubah data shift. |
| FR-042 | Pengaturan dan keamanan | Terapkan izin per operasi dan ownership di backend. | Admin/Kasir/Kru Stok | P0 / B / BLOCKED | Akses langsung tanpa izin ditolak dan data tidak berubah; role ketiga diuji jika dirilis. |
| FR-043 | Pengaturan dan keamanan | Sediakan role desktop Kru Stok dengan menu sesuai hak yang disahkan. | Admin/Kru Stok | P1 / K / BLOCKED | Kru Stok hanya melihat/mengubah operasi yang diizinkan. |
| FR-044 | Pengaturan dan keamanan | Pertahankan autentikasi lokal akun aktif dan pengelolaan akun oleh Admin. | Admin/Kasir | P0 / B / READY | Login offline valid berhasil, akun nonaktif ditolak, perubahan status diaudit. |
| FR-045 | Dashboard | Tampilkan ringkasan lokal penjualan, transaksi, metode pembayaran, stok dan shift. | Admin | P0 / B / READY | Angka dashboard cocok dengan transaksi sumber. |
| FR-046 | Dashboard | Sediakan kartu ringkasan yang membuka rincian sesuai izin. | Admin/Manajer/Owner | P2 / U / CONDITIONAL | Klik kartu membuka rincian dengan filter sama dan tanpa melampaui izin. |
| FR-047 | Monitoring online | Kirim data laporan yang disetujui dari SQLite ke Sheets untuk Looker Studio. | Admin/sistem | P1 / K / BLOCKED | Data fixture terkirim sekali, agregat cocok dan status sync terlihat. |
| FR-048 | Monitoring online | Pisahkan profil read-only Manajer terperinci dan Owner ringkasan. | Manajer/Owner | P1 / K / BLOCKED | Masing-masing profil hanya membaca data yang diizinkan; akses tanpa izin ditolak. |
| FR-049 | Laporan | Tampilkan laporan penjualan per tanggal dan shift dari transaksi tersimpan. | Admin | P0 / B / READY | Total dan filter cocok dengan fixture serta zona operasional. |
| FR-050 | Kasir dan pembayaran | Catat kebutuhan retur, void dan refund untuk penentuan scope terpisah. | Pengelola/Admin | P2 / U / DEFERRED | Sebelum aktif, SOP dan skenario per metode disetujui; transaksi lama tidak dihapus langsung. |
| FR-051 | Dashboard | Hitung rata-rata nilai transaksi dari penjualan final pada periode terpilih. | Admin | P1 / U / CONDITIONAL | Jumlah transaksi dan omzet memakai filter yang sama; rata-rata = omzet/jumlah transaksi; jika nol tampilkan tidak tersedia. |
| FR-052 | Laporan/Dashboard | Sajikan laba kotor dan margin penjualan dari pendapatan dan HPP aktual yang tervalidasi. | Admin | P1 / U / BLOCKED | Laba kotor = pendapatan yang diakui dikurangi HPP; margin memakai pendapatan sebagai penyebut jika positif; rekonsiliasi dashboard dan laporan. |
| FR-053 | Inventaris/Dashboard | Tampilkan daftar batch menurut kedaluwarsa dan peringatan ketika masuk ambang yang disahkan. | Admin, Kru Stok | P2 / U / BLOCKED | Filter tanggal dan peringatan memakai batch yang sama; batch tanpa tanggal ditandai tidak diketahui, bukan aman. |
| FR-054 | Supplier | Bandingkan penawaran supplier untuk barang dan satuan yang sama tanpa mengubah HPP. | Admin | P2 / U / BLOCKED | Harga, satuan dan tanggal penawaran dapat dibandingkan; penawaran bukan harga penerimaan aktual. |
| FR-055 | Supplier | Cari item penerimaan melalui barcode sebelum mengonfirmasi draft. | Admin, Kru Stok | P1 / U / CONDITIONAL | Barcode valid menemukan identitas tepat; tidak dikenal memberi pesan; scan tidak mengubah stok sebelum commit. |
| FR-056 | Membership | Kelompokkan member berdasarkan kategori yang disahkan. | Admin | P1 / U / BLOCKED | Kelompok hanya dari daftar yang disahkan; perubahan tidak mengubah histori. |
| FR-057 | Membership | Sajikan riwayat transaksi member yang menelusuri penjualan, alokasi dan pelunasan sesuai izin. | Admin, Kasir sesuai izin | P1 / U / BLOCKED | Riwayat berreferensi transaksi dan ledger yang benar; akses lintas member ditolak bila tidak berizin. |
| FR-058 | Membership | Sajikan rekap tagihan per member dan periode dari piutang yang belum dilunasi. | Admin | P1 / P / BLOCKED | Rekap cocok dengan saldo piutang dan pelunasan; tidak ada pelunasan otomatis berdasarkan tanggal. |
| FR-059 | Keuangan | Catat dan sajikan pergerakan kas fisik operasional berreferensi, terpisah dari pembayaran nonkas. | Admin, Kasir sesuai izin | P1 / P / BLOCKED | Kas masuk/keluar mempunyai jenis, nominal, pelaku, waktu dan referensi; pengeluaran bukan penjualan negatif; laporan cocok dengan ledger. |
| FR-060 | Keuangan | Simpan modal awal pada shift saat pembukaan sesuai SOP. | Kasir | P0 / P / BLOCKED | Nominal tersimpan pada shift; aturan nilai nol/kosong mengikuti SOP yang disahkan. |
| FR-061 | Keuangan | Hitung dan catat selisih antara kas fisik terhitung dan kas ekspektasi saat penutupan. | Kasir, Admin sesuai izin | P0 / P / BLOCKED | Selisih dan penjelasannya tersimpan sesuai formula sah; nonkas tidak dihitung sebagai uang fisik. |
| FR-062 | Laporan | Sajikan agregasi penerimaan dan nilai pembelian per supplier dan periode. | Admin | P1 / U / BLOCKED | Jumlah dan nilai cocok dengan penerimaan final; data harga yang tidak tersedia ditandai. |
| FR-063 | Laporan | Urutkan produk terlaris menurut metrik dan periode yang dipilih. | Admin | P2 / U / CONDITIONAL | Metrik kuantitas dan omzet dibedakan; hasil dapat ditelusuri ke item transaksi. |
| FR-064 | Laporan | Sajikan ringkasan penggunaan dan sisa alokasi member dari ledger alokasi. | Admin | P1 / U / BLOCKED | Saldo awal, penambahan, penggunaan dan sisa dapat direkonsiliasi per periode. |
| FR-065 | Laporan | Sajikan mutasi piutang dan pelunasan per member serta periode. | Admin | P1 / U / BLOCKED | Saldo awal + piutang baru − pelunasan sah cocok dengan saldo akhir; koreksi mengikuti SOP. |
| FR-066 | Laporan | Ekspor laporan penjualan terfilter ke workbook Excel lokal tanpa mengubah transaksi. | Admin | P1 / U / CONDITIONAL | Workbook cocok dengan filter dan data sumber; kegagalan tulis tidak mengubah transaksi; file asing tidak tertimpa. |
| FR-067 | Pengaturan | Kelola identitas toko yang disetujui untuk tampilan dan dokumen terkait. | Admin | P1 / U / CONDITIONAL | Identitas tervalidasi tampil konsisten; perubahan tidak mengubah snapshot transaksi lama. |
| FR-068 | Pengaturan | Sediakan konfigurasi dan uji printer lokal yang kompatibel. | Admin | P1 / U / BLOCKED | Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan penjualan. |
| FR-069 | Pengaturan | Sajikan riwayat audit aksi kritis kepada pengguna berizin. | Admin | P1 / U / CONDITIONAL | Peristiwa kritis memuat pelaku, waktu, objek dan aksi; filter akses tidak membocorkan data atau rahasia. |
| FR-070 | Monitoring online | Visualisasikan indikator performa yang disahkan beserta persentase yang memiliki penyebut jelas. | Manajer, Owner | P1 / U / BLOCKED | Grafik cocok dengan dataset; penyebut nol ditandai tidak tersedia; cakupan profil dipatuhi. |
| FR-071 | Monitoring online | Bandingkan indikator antarperiode yang sepadan dan tandai data belum sinkron. | Manajer, Owner | P1 / U / BLOCKED | Filter periode konsisten; waktu pembaruan terlihat; data belum lengkap ditandai. |
| FR-072 | Monitoring online | Tampilkan target penjualan dari sumber yang disahkan tanpa menyediakan remote write. | Manajer, Owner | P2 / U / BLOCKED | Target dan realisasi memakai periode/metrik sama; target kosong bukan nol; profil tetap read-only. |
| FR-073 | Monitoring online | Kirim notifikasi operasional terpilih melalui Telegram Bot bila disetujui dalam scope. | Manajer, Owner sesuai izin | P2 / U / DEFERRED | Notifikasi hanya memuat data diizinkan; kegagalan kanal tidak menghambat checkout; konfigurasi rahasia terlindungi. |
| FR-074 | Pemulihan | Sediakan cadangan terenkripsi ke Google Drive bila disetujui sebagai lapisan tambahan. | Admin/operator berizin | P2 / U / DEFERRED | Enkripsi sebelum unggah; akses dan restore teruji; gagal unggah tidak mengganggu operasi lokal; bukan pengganti backup lokal. |
| FR-075 | Monitoring online | Evaluasi dashboard Apps Script custom hanya jika Looker Studio tidak memenuhi kebutuhan yang disahkan. | Koordinator, Manajer, Owner | P2 / U / DEFERRED | Keputusan berdasar gap nyata, keamanan, kuota dan biaya; tanpa remote write pada scope awal. |


## 6. Spesifikasi fungsi per fitur

Kartu berikut mempertahankan 103 ID. Trigger dan input menjelaskan kontrak perilaku yang perlu direview. Bagian desain dapat dikerjakan dengan fixture, tetapi fungsi BLOCKED tidak boleh diaktifkan. `AC-` diikuti Feature ID adalah skenario usulan baru, bukan pengganti AC-* lama. Status audit statis diwarisi GAP v0.1.1; detail bukti tetap pada register sumber. Actor/menu adalah target, bukan grant.

### Dashboard

#### FEAT-DB-01 — Ringkasan penjualan per periode

- Tujuan: Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan.
- Aktor/lokasi: A — Dashboard / Ringkasan.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan. Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: FR-019; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Indikator final dan periode?; Filter supplier/departemen diperlukan?
- Readiness: FR-045 B/READY; FR-049 B/READY. | audit GAP-001: PARTIAL (statis); Existing / P0 (sementara)..
- Requirement: FR-045, FR-049.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When ringkasan penjualan per periode dijalankan sesuai alur; Then Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-DB-02 — Jumlah dan rata-rata transaksi

- Tujuan: Ukur jumlah dan nilai rata-rata transaksi pada periode yang sama.
- Aktor/lokasi: A — Dashboard / Ringkasan.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Hitung COUNT sale final dan SUM(total)/COUNT pada filter identik; bila nol, nilai rata-rata N/A.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: FR-019; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Indikator final dan periode?; Filter supplier/departemen diperlukan?
- Readiness: FR-045 B/READY; FR-049 B/READY; FR-051 U/CONDITIONAL. | audit GAP-002: PARTIAL (statis); Enhancement / P1 (sementara)..
- Requirement: FR-045, FR-049, FR-051.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When jumlah dan rata-rata transaksi dijalankan sesuai alur; Then Jumlah cocok dengan transaksi; rata-rata memakai denominator yang disahkan, kosong bila nol.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-DB-03 — Laba kotor dan margin

- Tujuan: Tampilkan laba kotor dan margin aktual berdasarkan HPP tervalidasi, bukan simulasi harga.
- Aktor/lokasi: A — Dashboard / Profitabilitas.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Gunakan pendapatan netto dan snapshot HPP tervalidasi; tampilkan cakupan transaksi yang belum punya HPP.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur?
- Readiness: FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED; BR-06 P/BLOCKED; FR-052 U/BLOCKED. | audit GAP-003: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-008, BR-04, BR-05, BR-06, FR-052.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When laba kotor dan margin dijalankan sesuai alur; Then Nilai hanya tampil setelah HPP dan formula margin disahkan; rekonsiliasi ke laporan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-DB-04 — Notifikasi perubahan harga beli

- Tujuan: Harga beli berubah memicu pengingat tanpa mengubah harga jual.
- Aktor/lokasi: A — Dashboard / Perhatian.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Bandingkan harga beli baru dengan referensi sah supplier/produk/satuan; dedupe notifikasi; admin meninjau, tidak auto-update.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: FR-015; BR-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Ambang, penerima dan waktu pengingat?; Apakah perlu approval tambahan?
- Readiness: FR-009 P/CONDITIONAL; FR-010 B/READY. | audit GAP-004: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-009, FR-010.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When notifikasi perubahan harga beli dijalankan sesuai alur; Then Harga beli berubah memicu pengingat tanpa mengubah harga jual.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-DB-05 — Peringatan stok minimum

- Tujuan: Status menipis mengikuti ambang yang disahkan.
- Aktor/lokasi: A S — Dashboard / Perhatian.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Status menipis mengikuti ambang yang disahkan. Status menipis mengikuti ambang yang disahkan; fixture 5 bukan kebijakan.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: FR-019; FR-032; NFR-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Indikator final dan periode?; Filter dan akses Kru Stok?
- Readiness: FR-045 B/READY; FR-019 B/READY. | audit GAP-005: PARTIAL (statis); Enhancement / P1 (sementara)..
- Requirement: FR-045, FR-019.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When peringatan stok minimum dijalankan sesuai alur; Then Status menipis mengikuti ambang yang disahkan; fixture 5 bukan kebijakan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-DB-06 — Peringatan kedaluwarsa

- Tujuan: Peringatkan batch yang mendekati kedaluwarsa sesuai ambang sah.
- Aktor/lokasi: A S — Dashboard / Perhatian.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Pilih batch dan ambang hari yang disahkan; kelompokkan expired/near-expiry, tanpa mutasi otomatis.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: BR-04; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan?
- Readiness: FR-016 U/BLOCKED; BR-08 P/BLOCKED; FR-053 U/BLOCKED. | audit GAP-006: UNVERIFIED (statis); New feature / P2 (sementara)..
- Requirement: FR-016, BR-08, FR-053.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When peringatan kedaluwarsa dijalankan sesuai alur; Then Batch mendekati tanggal kedaluwarsa muncul menurut ambang tervalidasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-DB-07 — Rincian dari kartu

- Tujuan: Klik kartu membawa filter terkait ke rincian yang diizinkan.
- Aktor/lokasi: A S — Dashboard / Kartu.. Trigger: Buka dashboard atau ubah periode/filter.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, filter dan identitas sesi.
- Alur normal: Kartu mengirim periode/filter ke rincian berizin; rincian harus cocok dengan angka kartu.
- Validasi: Query hanya data committed dengan filter yang sama; tidak hitung draft; cek izin, denominator dan ketersediaan data.
- Postcondition/dampak data: Dashboard read-only; tidak ada mutasi transaksi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol.
- Dependensi: FR-045; FR-048; BR-18; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Kartu dan platform mana?; Matriks hak akses dan kasir membantu penerimaan?
- Readiness: FR-046 U/CONDITIONAL; FR-042 B/BLOCKED. | audit GAP-007: UNVERIFIED (statis); New feature / P2 (sementara)..
- Requirement: FR-046, FR-042.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When rincian dari kartu dijalankan sesuai alur; Then Klik kartu membawa filter terkait ke rincian yang diizinkan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Manajemen Barang

#### FEAT-PD-01 — Daftar dan detail barang

- Tujuan: Daftar dan detail konsisten dengan katalog lokal dan status aktif.
- Aktor/lokasi: A S — Barang / Daftar.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Daftar dan detail konsisten dengan katalog lokal dan status aktif. Daftar dan detail konsisten dengan katalog lokal dan status aktif.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: NFR-01; FR-001; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Definisi departemen dan kategori?; Apakah scan juga digunakan di gudang?
- Readiness: FR-001 B/READY; FR-023 B/READY. | audit GAP-008: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-001, FR-023.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When daftar dan detail barang dijalankan sesuai alur; Then Daftar dan detail konsisten dengan katalog lokal dan status aktif.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-02 — Pencarian nama dan barcode

- Tujuan: Barcode termasuk nol awal tetap utuh.
- Aktor/lokasi: A S K — Barang / Pencarian.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Barcode termasuk nol awal tetap utuh. Barcode termasuk nol awal tetap utuh; hasil tidak ambigu.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: FR-001; FR-023; FR-042; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Apakah scan juga digunakan di gudang?; Kolom informasi apa yang dibutuhkan?; Barcode tiap unit/varian?
- Readiness: FR-023 B/READY; FR-024 P/BLOCKED; BR-02 P/BLOCKED. | audit GAP-009: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-023, FR-024, BR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pencarian nama dan barcode dijalankan sesuai alur; Then Barcode termasuk nol awal tetap utuh; hasil tidak ambigu.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-03 — Kategori barang

- Tujuan: Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas.
- Aktor/lokasi: A — Barang / Kategori.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas. Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: NFR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Definisi departemen dan kategori?
- Readiness: FR-001 B/READY. | audit GAP-010: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-001.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When kategori barang dijalankan sesuai alur; Then Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-04 — Satuan penjualan custom

- Tujuan: Produk tanpa satuan tambahan tetap dapat dijual.
- Aktor/lokasi: A — Barang / Satuan.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Simpan satuan dasar dan satuan jual opsional dengan rasio exact; jangan aktifkan rasio belum sah.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Satuan yang diperlukan?; Berapa PCS per dus/paket?
- Readiness: FR-002 P/BLOCKED; BR-01 P/BLOCKED. | audit GAP-011: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-002, BR-01.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When satuan penjualan custom dijalankan sesuai alur; Then Produk tanpa satuan tambahan tetap dapat dijual.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-05 — Harga per satuan

- Tujuan: Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan.
- Aktor/lokasi: A — Barang / Satuan.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Simpan harga per identitas satuan/varian dan barcode unik; scan mengembalikan harga snapshot benar.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: FR-002; BR-02; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Barcode unik atau pilihan manual?; Barcode tiap unit/varian?
- Readiness: FR-004 P/BLOCKED; BR-02 P/BLOCKED. | audit GAP-012: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-004, BR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When harga per satuan dijalankan sesuai alur; Then Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-06 — Produk paket

- Tujuan: Kode paket unik dan komposisi yang disahkan menentukan mutasi stok.
- Aktor/lokasi: A — Barang / Paket.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Buat identitas paket dan komposisi versi; pilih komponen stok sesuai SOP, cegah siklus paket.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-03; FR-005; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Paket gabungan atau kemasan?; Komponen atau stok paket mandiri?; Komposisi dan biaya layanan?
- Readiness: FR-005 P/BLOCKED; FR-006 P/BLOCKED; BR-03 P/BLOCKED. | audit GAP-013: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-005, FR-006, BR-03.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When produk paket dijalankan sesuai alur; Then Kode paket unik dan komposisi yang disahkan menentukan mutasi stok.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-07 — Varian penjualan

- Tujuan: Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan.
- Aktor/lokasi: A — Barang / Varian.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Varian punya harga/identitas dan aturan dampak stok sendiri; jangan menyamakan dengan unit.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-03; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dampak bahan/biaya tambahan pada stok?; Komposisi dan biaya layanan?
- Readiness: FR-007 P/BLOCKED; BR-03 P/BLOCKED. | audit GAP-014: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-007, BR-03.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When varian penjualan dijalankan sesuai alur; Then Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-08 — Margin dan markup

- Tujuan: Markup terhadap biaya dibedakan dari margin terhadap harga jual.
- Aktor/lokasi: A — Barang / Harga.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Simulasi markup vs margin dengan denominator positif; hasil preview tidak menyimpan harga.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?
- Readiness: FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED. | audit GAP-015: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-008, BR-04, BR-05.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When margin dan markup dijalankan sesuai alur; Then Markup terhadap biaya dibedakan dari margin terhadap harga jual.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-09 — Perlakuan pajak

- Tujuan: Tidak menggunakan tarif ilustratif sebagai default produksi.
- Aktor/lokasi: A — Barang / Harga.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Pilih perlakuan pajak tervalidasi, versi dan tanggal efektif; tidak hardcode 11%.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-04; BR-05; BR-06; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Metode biaya dan pajak?; Status perpajakan dan perlakuan faktur?
- Readiness: FR-008 P/BLOCKED; BR-06 P/BLOCKED. | audit GAP-016: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-008, BR-06.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When perlakuan pajak dijalankan sesuai alur; Then Tidak menggunakan tarif ilustratif sebagai default produksi; parameter tervalidasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-10 — Rekomendasi harga jual

- Tujuan: Simulasi tidak mengubah harga sebelum disetujui.
- Aktor/lokasi: A — Barang / Harga.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Saran harga dari basis biaya/parameter disahkan; simpan hanya proposal, bukan harga efektif.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur?
- Readiness: FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED; BR-06 P/BLOCKED. | audit GAP-017: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-008, BR-04, BR-05, BR-06.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When rekomendasi harga jual dijalankan sesuai alur; Then Simulasi tidak mengubah harga sebelum disetujui.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-11 — Persetujuan perubahan harga

- Tujuan: Perubahan harga melalui tindakan berizin.
- Aktor/lokasi: A — Barang / Review harga.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Admin review harga usulan, catat before/after/reason/actor; update berikutnya bukan histori.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: FR-015; BR-05; BR-04; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Ambang, penerima dan waktu pengingat?; Apakah perlu approval tambahan?; Target persentase, pembulatan?
- Readiness: FR-009 P/CONDITIONAL; FR-010 B/READY; BR-05 P/BLOCKED. | audit GAP-018: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-009, FR-010, BR-05.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When persetujuan perubahan harga dijalankan sesuai alur; Then Perubahan harga melalui tindakan berizin; histori penjualan tidak berubah.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-PD-12 — Diskon nominal dan persentase

- Tujuan: Jenis dan batas diskon yang sah ditolak bila melampaui izin.
- Aktor/lokasi: A K — Barang / Kebijakan diskon.. Trigger: Pilih tambah/edit/cari produk atau harga.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: identitas produk, barcode teks, kategori, parameter satuan/harga sesuai fungsi.
- Alur normal: Simpan aturan nominal/persen dan batas, penumpukan serta izin; tolak total negatif.
- Validasi: Periksa unik, aktif, bilangan aman, scope dan izin; validasi parameter di backend; harga historis tidak diubah.
- Postcondition/dampak data: Master atau riwayat perubahan versi baru; audit pelaku/waktu; query tanpa mutasi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan.
- Dependensi: BR-07; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Siapa memberi diskon dan batasnya?; Kumulasi diskon dan pembulatan?; Batas nominal/persen, approval?
- Readiness: FR-011 P/BLOCKED; FR-012 P/BLOCKED; BR-07 P/BLOCKED. | audit GAP-019: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-011, FR-012, BR-07.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When diskon nominal dan persentase dijalankan sesuai alur; Then Jenis dan batas diskon yang sah ditolak bila melampaui izin.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Supplier dan Penerimaan

#### FEAT-SP-01 — Master supplier

- Tujuan: Supplier dapat dirujuk pada penerimaan dan produk.
- Aktor/lokasi: A — Supplier / Master.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Supplier dapat dirujuk pada penerimaan dan produk. Supplier dapat dirujuk pada penerimaan dan produk.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-001; BR-08; FR-042; NFR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Identitas PT/supplier dan SKU pemasok?; SOP pemeriksaan, selisih dan peran kasir?; Definisi departemen dan kategori?
- Readiness: FR-013 P/CONDITIONAL; FR-014 B/BLOCKED; FR-001 B/READY. | audit GAP-020: IMPLEMENTED (statis); Existing / P1 (sementara)..
- Requirement: FR-013, FR-014, FR-001.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When master supplier dijalankan sesuai alur; Then Supplier dapat dirujuk pada penerimaan dan produk.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-02 — Multi-supplier produk

- Tujuan: Produk identik tidak diduplikasi karena pemasok berbeda.
- Aktor/lokasi: A — Supplier / Relasi barang.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Produk identik tidak diduplikasi karena pemasok berbeda. Produk identik tidak diduplikasi karena pemasok berbeda; relasi tervalidasi.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-001; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Identitas PT/supplier dan SKU pemasok?; Batch, supplier ganda, retur penerimaan?
- Readiness: FR-013 P/CONDITIONAL; BR-08 P/BLOCKED. | audit GAP-021: IMPLEMENTED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-013, BR-08.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When multi-supplier produk dijalankan sesuai alur; Then Produk identik tidak diduplikasi karena pemasok berbeda; relasi tervalidasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-03 — Riwayat harga beli

- Tujuan: Harga beli per item dapat ditelusuri ke pemasok dan waktu.
- Aktor/lokasi: A S — Supplier / Riwayat harga.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Ambil snapshot biaya per receipt item; filter supplier/produk/satuan/waktu; jangan tebak biaya lama.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-014; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Harga termasuk pajak/ongkir?
- Readiness: FR-015 P/CONDITIONAL. | audit GAP-022: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-015.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When riwayat harga beli dijalankan sesuai alur; Then Harga beli per item dapat ditelusuri ke pemasok dan waktu.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-04 — Perbandingan penawaran supplier

- Tujuan: Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan.
- Aktor/lokasi: A — Supplier / Perbandingan.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Bandingkan penawaran dengan basis satuan dan tanggal setara; tidak mengubah HPP.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-014; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Harga termasuk pajak/ongkir?; Weighted average atau metode lain?
- Readiness: FR-015 P/CONDITIONAL; BR-04 P/BLOCKED; FR-054 U/BLOCKED. | audit GAP-023: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-015, BR-04, FR-054.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When perbandingan penawaran supplier dijalankan sesuai alur; Then Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-05 — Penerimaan melalui barcode

- Tujuan: Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi.
- Aktor/lokasi: A S — Penerimaan / Input.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Scan barcode di draft penerimaan, tambahkan kuantitas yang benar tanpa commit.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: BR-08; FR-042; FR-001; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SOP pemeriksaan, selisih dan peran kasir?; Apakah scan juga digunakan di gudang?; Batch, supplier ganda, retur penerimaan?
- Readiness: FR-014 B/BLOCKED; FR-023 B/READY; BR-08 P/BLOCKED; FR-055 U/CONDITIONAL. | audit GAP-024: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-014, FR-023, BR-08, FR-055.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When penerimaan melalui barcode dijalankan sesuai alur; Then Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-06 — Kuantitas dan harga pembelian

- Tujuan: Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait.
- Aktor/lokasi: A S — Penerimaan / Draft.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Validasi kuantitas aktual dan harga beli satuan; biaya tidak disamakan harga jual.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: BR-08; FR-042; FR-014; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SOP pemeriksaan, selisih dan peran kasir?; Harga termasuk pajak/ongkir?; Skenario pemulihan tiap metode baru?
- Readiness: FR-014 B/BLOCKED; FR-015 P/CONDITIONAL; NFR-02 B/READY. | audit GAP-025: PARTIAL (statis); Enhancement / P1 (sementara)..
- Requirement: FR-014, FR-015, NFR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When kuantitas dan harga pembelian dijalankan sesuai alur; Then Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-07 — Batch dan kedaluwarsa

- Tujuan: Tanggal dan identitas batch tersimpan sesuai SOP.
- Aktor/lokasi: A S — Penerimaan / Batch.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Catat lot dan tanggal kedaluwarsa; kebijakan alokasi batch menunggu SOP.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: BR-04; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan?
- Readiness: FR-016 U/BLOCKED; BR-08 P/BLOCKED. | audit GAP-026: UNVERIFIED (statis); New feature / P2 (sementara)..
- Requirement: FR-016, BR-08.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When batch dan kedaluwarsa dijalankan sesuai alur; Then Tanggal dan identitas batch tersimpan sesuai SOP; barang tanpa batch ditangani sesuai aturan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-08 — Faktur pembelian

- Tujuan: Metadata faktur pembelian terpisah dari faktur pajak.
- Aktor/lokasi: A S — Penerimaan / Faktur.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Simpan jenis dokumen PURCHASE_INVOICE dan rujukan penerimaan.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-014; BR-09; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Format, nomor, akses, retensi?; Siapa input dan lihat?
- Readiness: FR-017 P/BLOCKED; BR-09 P/BLOCKED. | audit GAP-027: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-017, BR-09.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When faktur pembelian dijalankan sesuai alur; Then Metadata faktur pembelian terpisah dari faktur pajak.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-09 — Faktur pajak

- Tujuan: Akses sesuai izin penerimaan, bukan menu kasir.
- Aktor/lokasi: A S — Penerimaan / Faktur pajak.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Simpan jenis dokumen TAX_INVOICE secara terpisah dan terbatas izin.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-014; BR-09; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Format, nomor, akses, retensi?; Status perpajakan dan perlakuan faktur?; Siapa input dan lihat?
- Readiness: FR-017 P/BLOCKED; BR-06 P/BLOCKED; BR-09 P/BLOCKED. | audit GAP-028: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-017, BR-06, BR-09.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When faktur pajak dijalankan sesuai alur; Then Akses sesuai izin penerimaan, bukan menu kasir; perlakuan pajak tervalidasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-10 — Lampiran faktur

- Tujuan: Foto/PDF valid dapat dibuka oleh pengguna berizin.
- Aktor/lokasi: A S — Penerimaan / Lampiran.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Lampiran tervalidasi jenis/ukuran/hash, path privat dan retensi; tolak file eksekusi.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: FR-017; NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Ukuran, penyimpanan, retensi?; Retensi, akses laporan, kebijakan akun?
- Readiness: FR-018 U/BLOCKED; NFR-03 K/BLOCKED. | audit GAP-029: UNVERIFIED (statis); New feature / P2 (sementara)..
- Requirement: FR-018, NFR-03.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When lampiran faktur dijalankan sesuai alur; Then Foto/PDF valid dapat dibuka oleh pengguna berizin; file invalid ditolak.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-11 — Riwayat penerimaan

- Tujuan: Riwayat mereferensikan penerimaan tersimpan dan pelaku.
- Aktor/lokasi: A S — Penerimaan / Riwayat.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Riwayat mereferensikan penerimaan tersimpan dan pelaku. Riwayat mereferensikan penerimaan tersimpan dan pelaku.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: BR-08; FR-042; FR-014; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SOP pemeriksaan, selisih dan peran kasir?; Harga termasuk pajak/ongkir?
- Readiness: FR-014 B/BLOCKED; FR-015 P/CONDITIONAL. | audit GAP-030: PARTIAL (statis); Existing / P0 (sementara)..
- Requirement: FR-014, FR-015.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When riwayat penerimaan dijalankan sesuai alur; Then Riwayat mereferensikan penerimaan tersimpan dan pelaku.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SP-12 — Persetujuan penerimaan

- Tujuan: Konfirmasi UI tidak dianggap persetujuan SOP.
- Aktor/lokasi: A S — Penerimaan / Review.. Trigger: Buka supplier, susun penerimaan atau lihat riwayat.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: supplier, produk/satuan, jumlah, harga bila disetujui, dokumen referensi.
- Alur normal: Draft → diajukan → approval sah → commit; perubahan draft membatalkan persetujuan lama.
- Validasi: Cek supplier dan produk aktif, jumlah, sumber faktur, izin dan approval; idempotensi commit.
- Postcondition/dampak data: Master supplier, receipt dan ledger bila commit; histori dan lampiran terbatas. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok.
- Dependensi: BR-08; FR-042; BR-18; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SOP pemeriksaan, selisih dan peran kasir?; Batch, supplier ganda, retur penerimaan?; Matriks hak akses dan kasir membantu penerimaan?
- Readiness: FR-014 B/BLOCKED; BR-08 P/BLOCKED; FR-042 B/BLOCKED. | audit GAP-031: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-014, BR-08, FR-042.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When persetujuan penerimaan dijalankan sesuai alur; Then Konfirmasi UI tidak dianggap persetujuan SOP; hanya pihak berizin dapat commit.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Inventaris

#### FEAT-IV-01 — Saldo persediaan

- Tujuan: Saldo cocok dengan mutasi pada data uji.
- Aktor/lokasi: A S — Inventaris / Saldo.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Saldo cocok dengan mutasi pada data uji. Saldo cocok dengan mutasi pada data uji.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: NFR-02; NFR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter dan akses Kru Stok?; Definisi departemen dan kategori?
- Readiness: FR-019 B/READY; FR-001 B/READY. | audit GAP-032: PARTIAL (statis); Existing / P0 (sementara)..
- Requirement: FR-019, FR-001.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When saldo persediaan dijalankan sesuai alur; Then Saldo cocok dengan mutasi pada data uji.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-02 — Konversi satuan

- Tujuan: Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan.
- Aktor/lokasi: A S K — Inventaris / Konversi.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Hitung qty dasar exact dari rasio versi; uji satuan tidak habis dibagi.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: FR-002; BR-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Rasio, pecahan dan pembulatan?; Berapa PCS per dus/paket?
- Readiness: FR-003 P/BLOCKED; BR-01 P/BLOCKED. | audit GAP-033: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-003, BR-01.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When konversi satuan dijalankan sesuai alur; Then Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-03 — Stock opname

- Tujuan: Sesi hitung dan hasil fisik tersimpan.
- Aktor/lokasi: A S — Inventaris / Opname.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Buka sesi, simpan snapshot saldo dan hasil hitung fisik; scan tidak mengubah ledger.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: BR-10; FR-020; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jadwal, pembekuan stok, transaksi berjalan?; Siapa menyetujui dan menangani selisih?; Stok berjalan, stok negatif?
- Readiness: FR-020 P/BLOCKED; FR-021 P/BLOCKED; BR-10 P/BLOCKED. | audit GAP-034: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-020, FR-021, BR-10.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When stock opname dijalankan sesuai alur; Then Sesi hitung dan hasil fisik tersimpan; selisih belum mengubah stok sebelum persetujuan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-04 — Koreksi stok

- Tujuan: Sebelum, sesudah, alasan, waktu dan pelaku tercatat.
- Aktor/lokasi: A S — Inventaris / Koreksi.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Simpan before/after dan alasan; hanya selisih sah menjadi mutasi dengan kunci idempoten.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: NFR-02; BR-10; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Kebijakan stok negatif dan izin Kru Stok?; Stok berjalan, stok negatif?; Skenario pemulihan tiap metode baru?
- Readiness: FR-022 B/BLOCKED; BR-10 P/BLOCKED; NFR-02 B/READY. | audit GAP-035: IMPLEMENTED (statis); Enhancement / P0 (sementara)..
- Requirement: FR-022, BR-10, NFR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When koreksi stok dijalankan sesuai alur; Then Sebelum, sesudah, alasan, waktu dan pelaku tercatat; batal tidak mengubah saldo.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-05 — Mutasi masuk dan keluar

- Tujuan: Mutasi dapat ditelusuri menurut sumber dan kuantitas.
- Aktor/lokasi: A S — Inventaris / Mutasi.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Mutasi dapat ditelusuri menurut sumber dan kuantitas. Mutasi dapat ditelusuri menurut sumber dan kuantitas.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: NFR-02; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter dan akses Kru Stok?; Skenario pemulihan tiap metode baru?
- Readiness: FR-019 B/READY; NFR-02 B/READY. | audit GAP-036: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: FR-019, NFR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When mutasi masuk dan keluar dijalankan sesuai alur; Then Mutasi dapat ditelusuri menurut sumber dan kuantitas.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-06 — Identitas petugas mutasi

- Tujuan: Identitas berasal dari sesi backend, bukan input bebas.
- Aktor/lokasi: A S — Inventaris / Mutasi.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Identitas berasal dari sesi backend, bukan input bebas. Identitas berasal dari sesi backend, bukan input bebas.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: NFR-02; BR-10; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter dan akses Kru Stok?; Kebijakan stok negatif dan izin Kru Stok?; Retensi, akses laporan, kebijakan akun?
- Readiness: FR-019 B/READY; FR-022 B/BLOCKED; NFR-03 K/BLOCKED. | audit GAP-037: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: FR-019, FR-022, NFR-03.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When identitas petugas mutasi dijalankan sesuai alur; Then Identitas berasal dari sesi backend, bukan input bebas.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-07 — Alasan perubahan

- Tujuan: Alasan wajib untuk koreksi.
- Aktor/lokasi: A S — Inventaris / Koreksi.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Alasan wajib untuk koreksi. Alasan wajib untuk koreksi; riwayat tidak hilang.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: NFR-02; BR-10; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Kebijakan stok negatif dan izin Kru Stok?; Stok berjalan, stok negatif?
- Readiness: FR-022 B/BLOCKED; BR-10 P/BLOCKED. | audit GAP-038: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: FR-022, BR-10.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When alasan perubahan dijalankan sesuai alur; Then Alasan wajib untuk koreksi; riwayat tidak hilang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-IV-08 — Pemantauan kedaluwarsa

- Tujuan: Daftar batch dapat difilter berdasarkan tanggal yang disahkan.
- Aktor/lokasi: A S — Inventaris / Kedaluwarsa.. Trigger: Buka saldo, scan hitung fisik atau ajukan koreksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: produk/satuan, jumlah fisik, alasan, referensi batch/sesi bila berlaku.
- Alur normal: Query batch kedaluwarsa, ambang dan izin; tidak otomatis menghapus stok.
- Validasi: Hitung saldo dari ledger; cek snapshot/version, izin, approval, nonnegative sesuai SOP; backend menolak manipulasi.
- Postcondition/dampak data: Ledger append-only; saldo dihitung; snapshot opname dan audit bila berlaku. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih stale/invalid → review; batal draft tidak mengubah saldo.
- Dependensi: BR-04; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Barang wajib batch dan metode pengeluaran?; Batch, supplier ganda, retur penerimaan?
- Readiness: FR-016 U/BLOCKED; BR-08 P/BLOCKED; FR-053 U/BLOCKED. | audit GAP-039: UNVERIFIED (statis); New feature / P2 (sementara)..
- Requirement: FR-016, BR-08, FR-053.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pemantauan kedaluwarsa dijalankan sesuai alur; Then Daftar batch dapat difilter berdasarkan tanggal yang disahkan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Kasir dan Pembayaran

#### FEAT-CS-01 — Checkout melalui barcode

- Tujuan: Scan valid menambah barang.
- Aktor/lokasi: K — Transaksi / Keranjang.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Scan valid menambah barang. Scan valid menambah barang; commit hanya pada shift aktif dan stok valid.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: FR-001; NFR-01; NFR-02; FR-033; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Apakah scan juga digunakan di gudang?; SOP uang kembalian dan stok?; QRIS merchant punya konektivitas terpisah?; Skenario pemulihan tiap metode baru?
- Readiness: FR-023 B/READY; FR-025 B/READY; NFR-01 B/READY; NFR-02 B/READY. | audit GAP-040: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-023, FR-025, NFR-01, NFR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When checkout melalui barcode dijalankan sesuai alur; Then Scan valid menambah barang; commit hanya pada shift aktif dan stok valid.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-02 — Pemilihan satuan dan varian

- Tujuan: Pilihan satuan/varian menghasilkan harga dan stok yang tepat.
- Aktor/lokasi: K — Transaksi / Keranjang.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Pilihan satuan/varian menghasilkan harga dan stok yang tepat. Pilihan satuan/varian menghasilkan harga dan stok yang tepat.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: BR-01; FR-002; BR-02; BR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Satuan yang diperlukan?; Barcode unik atau pilihan manual?; Dampak bahan/biaya tambahan pada stok?; Komposisi dan biaya layanan?
- Readiness: FR-002 P/BLOCKED; FR-004 P/BLOCKED; FR-007 P/BLOCKED; BR-03 P/BLOCKED. | audit GAP-041: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-002, FR-004, FR-007, BR-03.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pemilihan satuan dan varian dijalankan sesuai alur; Then Pilihan satuan/varian menghasilkan harga dan stok yang tepat.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-03 — Diskon per barang

- Tujuan: Diskon nominal/persen sesuai izin dan total diverifikasi backend.
- Aktor/lokasi: K — Transaksi / Keranjang.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Diskon nominal/persen sesuai izin dan total diverifikasi backend. Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: BR-07; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Siapa memberi diskon dan batasnya?; Kumulasi diskon dan pembulatan?; Batas nominal/persen, approval?
- Readiness: FR-011 P/BLOCKED; FR-012 P/BLOCKED; BR-07 P/BLOCKED. | audit GAP-042: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-011, FR-012, BR-07.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When diskon per barang dijalankan sesuai alur; Then Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-04 — Tunai

- Tujuan: Uang kurang ditolak, kembalian benar, commit tidak ganda.
- Aktor/lokasi: K — Transaksi / Bayar.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Uang kurang ditolak, kembalian benar, commit tidak ganda. Uang kurang ditolak, kembalian benar, commit tidak ganda.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: NFR-01; NFR-02; FR-033; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SOP uang kembalian dan stok?; Override dan pergantian kasir?
- Readiness: FR-025 B/READY; BR-13 B/BLOCKED. | audit GAP-043: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-025, BR-13.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When tunai dijalankan sesuai alur; Then Uang kurang ditolak, kembalian benar, commit tidak ganda.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-05 — QRIS manual

- Tujuan: Kasir memeriksa sukses dan nominal merchant.
- Aktor/lokasi: K — Transaksi / Bayar.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Kasir memeriksa sukses dan nominal merchant. Kasir memeriksa sukses dan nominal merchant; tidak ada kembalian QRIS.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: BR-11; FR-033; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Bukti merchant dan kegagalan jaringan?; Bukti merchant/EDC dan biaya?
- Readiness: FR-026 B/BLOCKED; BR-11 P/BLOCKED. | audit GAP-044: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-026, BR-11.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When qris manual dijalankan sesuai alur; Then Kasir memeriksa sukses dan nominal merchant; tidak ada kembalian QRIS.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-06 — Pencatatan kartu melalui EDC

- Tujuan: Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis.
- Aktor/lokasi: K — Transaksi / Bayar.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Masukkan nominal dan referensi EDC dari hasil sukses yang diperiksa; jangan simpan PAN/PIN.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: BR-11; FR-033; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Bukti, jenis kartu, biaya dan rekonsiliasi?; Bukti merchant/EDC dan biaya?
- Readiness: FR-027 P/BLOCKED; BR-11 P/BLOCKED. | audit GAP-045: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-027, BR-11.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pencatatan kartu melalui edc dijalankan sesuai alur; Then Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-07 — Split payment tunai dan QRIS

- Tujuan: Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS.
- Aktor/lokasi: K — Transaksi / Bayar.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Bagi total ke CASH dan QRIS_MANUAL; uang diterima dan kembalian hanya porsi tunai; jika porsi QRIS sudah sukses dan commit gagal, jangan tagih ulang.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: FR-025; FR-026; BR-12; BR-11; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Kembalian, pembatalan sebagian dan pemulihan?; Kembalian dan kegagalan sebagian?; Skenario pemulihan tiap metode baru?
- Readiness: FR-028 K/BLOCKED; BR-12 K/BLOCKED; NFR-02 B/READY. | audit GAP-046: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-028, BR-12, NFR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When split payment tunai dan qris dijalankan sesuai alur; Then Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS; total tepat dan tidak ganda.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-08 — Kredit member

- Tujuan: Penjualan kredit menghasilkan piutang, bukan kas masuk.
- Aktor/lokasi: K — Transaksi / Bayar.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Member layak dan limit cukup; commit sale + piutang + stok, bukan cash inflow.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: FR-034; BR-14; BR-15; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jatuh tempo, limit dan otorisasi?; Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- Readiness: FR-035 P/BLOCKED; FR-034 P/BLOCKED; BR-14 P/BLOCKED. | audit GAP-047: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-035, FR-034, BR-14.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When kredit member dijalankan sesuai alur; Then Penjualan kredit menghasilkan piutang, bukan kas masuk.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-09 — Alokasi member

- Tujuan: Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang.
- Aktor/lokasi: K — Transaksi / Bayar.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Periksa saldo alokasi periode; debit alokasi saat sale final, jangan membuat piutang otomatis.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan?
- Readiness: FR-038 P/BLOCKED; FR-039 P/BLOCKED; BR-15 P/BLOCKED. | audit GAP-048: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-038, FR-039, BR-15.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When alokasi member dijalankan sesuai alur; Then Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-10 — Struk identitas SAM Mart

- Tujuan: Logo dan tagline tervalidasi.
- Aktor/lokasi: K — Transaksi / Struk.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Cetak nama/logo/tagline aset lokal yang disetujui; snapshot identitas bila perlu.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: FR-030; NFR-02; DM-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Aset resmi, ukuran dan format?; Izin cetak ulang dan model printer?
- Readiness: FR-029 P/BLOCKED; FR-030 B/READY. | audit GAP-049: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-029, FR-030.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When struk identitas sam mart dijalankan sesuai alur; Then Logo dan tagline tervalidasi; struk tetap terbaca pada printer asli.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-11 — Riwayat dan cetak ulang

- Tujuan: Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru.
- Aktor/lokasi: K — Riwayat / Struk.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru. Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: NFR-02; DM-05; BR-18; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Izin cetak ulang dan model printer?; Matriks hak akses dan kasir membantu penerimaan?
- Readiness: FR-030 B/READY; FR-042 B/BLOCKED. | audit GAP-050: PARTIAL (statis); Existing / P0 (sementara)..
- Requirement: FR-030, FR-042.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When riwayat dan cetak ulang dijalankan sesuai alur; Then Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-12 — Pemulihan checkout

- Tujuan: Retry identik mengembalikan hasil awal.
- Aktor/lokasi: K — Transaksi / Status.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Persist attempt sebelum pengajuan; status lookup owner; hash konflik ditolak, tidak membayar lagi.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: NFR-02; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Prosedur insiden pembayaran berhasil tetapi commit gagal?; Skenario pemulihan tiap metode baru?
- Readiness: FR-033 B/READY; NFR-02 B/READY. | audit GAP-051: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-033, NFR-02.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pemulihan checkout dijalankan sesuai alur; Then Retry identik mengembalikan hasil awal; status tidak pasti tidak memicu bayar ulang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-CS-13 — Retur void refund

- Tujuan: SOP dan otorisasi disahkan sebelum pengembangan.
- Aktor/lokasi: A K — Belum ditetapkan.. Trigger: Kasir scan/cari, pilih pembayaran atau membuka hasil transaksi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift/owner, item, kuantitas, attemptKey/hash, bukti metode sesuai fungsi.
- Alur normal: Dokumentasikan SOP retur/void/refund dan reversal yang direferensikan; tidak hapus histori atau aktifkan tanpa approval.
- Validasi: Recheck shift, harga, stok, izin, metode dan total; pembayaran eksternal bukan bukti commit SQLite.
- Postcondition/dampak data: Sale/items/payment/mutasi sekali setelah commit; cetak dari snapshot; draft tidak menulis sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang.
- Dependensi: BR-19; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Wajib rilis atau ditunda?; Perlu rilis awal?
- Readiness: FR-050 U/DEFERRED; BR-19 U/BLOCKED. | audit GAP-052: DEFERRED (statis); Deferred / P2 (sementara)..
- Requirement: FR-050, BR-19.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When retur void refund dijalankan sesuai alur; Then SOP dan otorisasi disahkan sebelum pengembangan; histori tidak dihapus.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Membership

#### FEAT-MB-01 — Master member

- Tujuan: Identitas member unik dan kelayakan dapat diperiksa sesuai SOP.
- Aktor/lokasi: A — Member / Master.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. Identitas member unik dan kelayakan dapat diperiksa sesuai SOP.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- Readiness: FR-034 P/BLOCKED; BR-14 P/BLOCKED. | audit GAP-053: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-034, BR-14.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When master member dijalankan sesuai alur; Then Identitas member unik dan kelayakan dapat diperiksa sesuai SOP.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-02 — Identifikasi member

- Tujuan: Metode identifikasi sah menemukan member tepat tanpa kebocoran data.
- Aktor/lokasi: A K — Member / Cari.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Metode identifikasi sah menemukan member tepat tanpa kebocoran data. Metode identifikasi sah menemukan member tepat tanpa kebocoran data.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- Readiness: FR-034 P/BLOCKED; BR-14 P/BLOCKED. | audit GAP-054: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-034, BR-14.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When identifikasi member dijalankan sesuai alur; Then Metode identifikasi sah menemukan member tepat tanpa kebocoran data.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-03 — Pengelompokan member

- Tujuan: Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan.
- Aktor/lokasi: A — Member / Kelompok.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dosen/karyawan, identifikasi dan limit?
- Readiness: FR-034 P/BLOCKED; FR-056 U/BLOCKED. | audit GAP-055: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-034, FR-056.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pengelompokan member dijalankan sesuai alur; Then Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-04 — Alokasi belanja bulanan

- Tujuan: Alokasi periode tercatat terpisah dari piutang.
- Aktor/lokasi: A — Member / Alokasi.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Alokasi per member/periode berdasarkan sumber sah; jangan otomatis mengisi tanggal kalender.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan?
- Readiness: FR-038 P/BLOCKED; FR-039 P/BLOCKED; BR-15 P/BLOCKED. | audit GAP-056: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-038, FR-039, BR-15.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When alokasi belanja bulanan dijalankan sesuai alur; Then Alokasi periode tercatat terpisah dari piutang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-05 — Sisa alokasi

- Tujuan: Sisa alokasi sesuai ledger.
- Aktor/lokasi: A K — Member / Saldo.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Saldo = ledger alokasi masuk dikurangi penggunaan sah dan penyesuaian; bukan saldo piutang.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?; Alokasi dapat ditambah siapa dan kapan?
- Readiness: FR-038 P/BLOCKED; FR-039 P/BLOCKED; BR-15 P/BLOCKED. | audit GAP-057: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-038, FR-039, BR-15.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When sisa alokasi dijalankan sesuai alur; Then Sisa alokasi sesuai ledger; reset/carry-over mengikuti kebijakan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-06 — Penambahan alokasi

- Tujuan: Penambahan berizin tercatat dengan bukti dan periode.
- Aktor/lokasi: A — Member / Alokasi.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Penambahan alokasi memerlukan sumber, nominal, pelaku dan approval; retry satu entry.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-15; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Sumber, besaran, waktu dan jenis alokasi?; Alokasi dapat ditambah siapa dan kapan?
- Readiness: FR-038 P/BLOCKED; BR-15 P/BLOCKED. | audit GAP-058: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-038, BR-15.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When penambahan alokasi dijalankan sesuai alur; Then Penambahan berizin tercatat dengan bukti dan periode.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-07 — Piutang kredit

- Tujuan: Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi.
- Aktor/lokasi: A — Member / Piutang.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Piutang muncul dari sale kredit; saldo berdasarkan ledger debit/kredit dan bukti pelunasan.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: FR-034; BR-14; BR-15; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jatuh tempo, limit dan otorisasi?; Limit, jatuh tempo, pengecualian?
- Readiness: FR-035 P/BLOCKED; BR-14 P/BLOCKED. | audit GAP-059: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-035, BR-14.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When piutang kredit dijalankan sesuai alur; Then Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-08 — Pelunasan dan cicilan

- Tujuan: Pembayaran sah mengurangi piutang tepat satu kali.
- Aktor/lokasi: A K — Member / Pelunasan.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Pelunasan penuh/cicilan mengacu piutang yang sah; nominal tidak melebihi saldo tanpa prosedur yang disahkan.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: FR-035; BR-16; BR-14; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Cicilan, kanal, alokasi ke tagihan?; Tanggal 23/25, otoritas dan bukti?
- Readiness: FR-036 P/BLOCKED; BR-16 P/BLOCKED. | audit GAP-060: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-036, BR-16.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pelunasan dan cicilan dijalankan sesuai alur; Then Pembayaran sah mengurangi piutang tepat satu kali; cicilan sesuai SOP.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-09 — Riwayat transaksi member

- Tujuan: Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses.
- Aktor/lokasi: A K — Member / Riwayat.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-14; NFR-03; FR-034; BR-15; FR-035; BR-16; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dosen/karyawan, identifikasi dan limit?; Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Sumber, besaran, waktu dan jenis alokasi?
- Readiness: FR-034 P/BLOCKED; FR-035 P/BLOCKED; FR-036 P/BLOCKED; FR-038 P/BLOCKED; FR-057 U/BLOCKED. | audit GAP-061: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-034, FR-035, FR-036, FR-038, FR-057.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When riwayat transaksi member dijalankan sesuai alur; Then Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-10 — Batas kredit dan jatuh tempo

- Tujuan: Transaksi melampaui limit sah ditolak.
- Aktor/lokasi: A — Member / Kebijakan.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Batas dan jatuh tempo mengikuti kebijakan member yang sah; cek transaksi bersamaan dalam write transaction.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: BR-14; NFR-03; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dosen/karyawan, identifikasi dan limit?; Limit, jatuh tempo, pengecualian?
- Readiness: FR-034 P/BLOCKED; BR-14 P/BLOCKED. | audit GAP-062: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-034, BR-14.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When batas kredit dan jatuh tempo dijalankan sesuai alur; Then Transaksi melampaui limit sah ditolak; tanggal tidak dikarang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-11 — Rekap tagihan

- Tujuan: Rekap cocok dengan saldo piutang per member dan periode.
- Aktor/lokasi: A — Member / Tagihan.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Rekap hanya piutang outstanding menurut periode; bedakan tagihan dan penerimaan kas.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: FR-034; BR-14; BR-15; FR-035; BR-16; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Limit, jatuh tempo, pengecualian?
- Readiness: FR-035 P/BLOCKED; FR-036 P/BLOCKED; BR-14 P/BLOCKED; FR-058 P/BLOCKED. | audit GAP-063: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-035, FR-036, BR-14, FR-058.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When rekap tagihan dijalankan sesuai alur; Then Rekap cocok dengan saldo piutang per member dan periode.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-MB-12 — Potongan gaji

- Tujuan: Hanya bukti terkonfirmasi mengurangi piutang.
- Aktor/lokasi: A — Member / Pelunasan.. Trigger: Identifikasi member atau buka alokasi/piutang/pelunasan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: member ID, periode, nominal, referensi transaksi/bukti dan izin.
- Alur normal: Konfirmasi dokumen potongan gaji dan bukti penerimaan sebelum mencatat pelunasan; tidak pakai tanggal otomatis.
- Validasi: Kelayakan, limit, saldo dan periode hanya dari SOP disahkan; ledger alokasi tidak dicampur dengan piutang.
- Postcondition/dampak data: Master member dan/atau ledger terpisah; data privat dibatasi; pelunasan tercatat sekali. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi.
- Dependensi: FR-036; BR-16; BR-14; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Penagihan 23/penggajian 25 benar? siapa verifikasi?; Tanggal 23/25, otoritas dan bukti?
- Readiness: FR-037 P/BLOCKED; BR-16 P/BLOCKED. | audit GAP-064: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-037, BR-16.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When potongan gaji dijalankan sesuai alur; Then Hanya bukti terkonfirmasi mengurangi piutang; tanggal 23/25 bukan trigger.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Keuangan Operasional

#### FEAT-FN-01 — Kas masuk dan keluar

- Tujuan: Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi.
- Aktor/lokasi: A K — Keuangan / Buku kas.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Catat kas masuk/keluar operasional non-penjualan dengan referensi dan alasan.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: FR-014; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Otoritas, bukti, pembayaran parsial?; Format asli, modal, selisih, metode rilis?; Modal, selisih, approval, faktur?
- Readiness: FR-040 P/BLOCKED; FR-032 B/BLOCKED; BR-17 P/BLOCKED; FR-059 P/BLOCKED. | audit GAP-065: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-040, FR-032, BR-17, FR-059.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When kas masuk dan keluar dijalankan sesuai alur; Then Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-02 — Pembayaran supplier dari kas

- Tujuan: Pembayaran supplier bukan penjualan negatif.
- Aktor/lokasi: A K — Keuangan / Kas keluar.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Kas keluar supplier merujuk faktur/penerimaan dan approval; bukan transaksi negatif.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: FR-014; BR-17; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Otoritas, bukti, pembayaran parsial?; Modal, selisih, approval, faktur?
- Readiness: FR-040 P/BLOCKED; BR-17 P/BLOCKED. | audit GAP-066: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-040, BR-17.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pembayaran supplier dari kas dijalankan sesuai alur; Then Pembayaran supplier bukan penjualan negatif; tercatat sekali.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-03 — Persetujuan pengeluaran

- Tujuan: Pengeluaran tanpa izin ditolak.
- Aktor/lokasi: A K — Keuangan / Review.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Pisahkan pemohon dan approver bila SOP mensyaratkan; approval tidak langsung mencatat uang.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: FR-014; BR-17; BR-18; NFR-03; CT-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Otoritas, bukti, pembayaran parsial?; Matriks hak akses dan kasir membantu penerimaan?; Modal, selisih, approval, faktur?; Kasir bantu stok, admin takeover, profil online?
- Readiness: FR-040 P/BLOCKED; FR-042 B/BLOCKED; BR-17 P/BLOCKED; BR-18 P/BLOCKED. | audit GAP-067: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-040, FR-042, BR-17, BR-18.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When persetujuan pengeluaran dijalankan sesuai alur; Then Pengeluaran tanpa izin ditolak; pelaku dan persetujuan dapat ditelusuri.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-04 — Hubungan pembayaran dan faktur

- Tujuan: Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah.
- Aktor/lokasi: A — Keuangan / Supplier.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Alokasikan pengeluaran ke faktur/penerimaan yang sah; hindari pembayaran ganda.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: FR-014; BR-17; BR-09; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Otoritas, bukti, pembayaran parsial?; Format, nomor, akses, retensi?; Siapa input dan lihat?
- Readiness: FR-040 P/BLOCKED; FR-017 P/BLOCKED; BR-09 P/BLOCKED. | audit GAP-068: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-040, FR-017, BR-09.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When hubungan pembayaran dan faktur dijalankan sesuai alur; Then Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-05 — Modal awal shift

- Tujuan: Modal awal tersimpan pada shift.
- Aktor/lokasi: K — Shift / Buka.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Input modal awal pada pembukaan shift sesuai SOP; nol dan null memiliki arti berbeda.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: BR-13; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Modal awal dan alih shift?; Override dan pergantian kasir?
- Readiness: FR-031 B/READY; BR-13 B/BLOCKED; FR-060 P/BLOCKED. | audit GAP-069: PARTIAL (statis); Existing / P0 (sementara)..
- Requirement: FR-031, BR-13, FR-060.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When modal awal shift dijalankan sesuai alur; Then Modal awal tersimpan pada shift; nilai kosong/nol sesuai SOP.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-06 — Rekap metode pembayaran

- Tujuan: Tunai, QRIS dan metode tambahan dalam scope tidak tercampur.
- Aktor/lokasi: A K — Shift / Rekap.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Agregasi per metode committed; kredit/alokasi bukan kas fisik, EDC/QRIS terpisah.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: BR-13; BR-17; FR-041; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Modal, selisih, approval, faktur?
- Readiness: FR-032 B/BLOCKED; FR-041 P/BLOCKED; BR-17 P/BLOCKED. | audit GAP-070: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: FR-032, FR-041, BR-17.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When rekap metode pembayaran dijalankan sesuai alur; Then Tunai, QRIS dan metode tambahan dalam scope tidak tercampur.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-07 — Selisih kas

- Tujuan: Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah.
- Aktor/lokasi: A K — Shift / Hitung kas.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Bandingkan kas deklarasi dengan ekspektasi menurut formula versi disahkan; simpan alasan selisih.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: BR-13; BR-17; FR-041; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Modal, selisih, approval, faktur?
- Readiness: FR-032 B/BLOCKED; FR-041 P/BLOCKED; BR-17 P/BLOCKED; FR-061 P/BLOCKED. | audit GAP-071: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: FR-032, FR-041, BR-17, FR-061.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When selisih kas dijalankan sesuai alur; Then Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-08 — Setoran akhir shift

- Tujuan: Tutup eksplisit, ringkasan tersimpan.
- Aktor/lokasi: K — Shift / Tutup.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Review snapshot semua komponen scope; tutup eksplisit dan idempoten, tanpa rumus final sebelum SOP.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: BR-13; BR-17; FR-041; FR-032; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Format asli, modal, selisih, metode rilis?; Rumus setoran dan format fisik?; Override dan pergantian kasir?; Modal, selisih, approval, faktur?
- Readiness: FR-032 B/BLOCKED; FR-041 P/BLOCKED; BR-13 B/BLOCKED; BR-17 P/BLOCKED. | audit GAP-072: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: FR-032, FR-041, BR-13, BR-17.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When setoran akhir shift dijalankan sesuai alur; Then Tutup eksplisit, ringkasan tersimpan; retry tidak menutup dua kali.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-FN-09 — Struk tutup shift

- Tujuan: Format mengikuti contoh asli dan mereferensikan shift tersimpan.
- Aktor/lokasi: K — Shift / Cetak setoran.. Trigger: Buka shift, catat pergerakan kas atau tutup shift.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: shift, nominal, kategori, metode, referensi, hasil hitung kas fisik, approval.
- Alur normal: Cetak dari snapshot closing tersimpan; gagal printer tidak membuka kembali shift.
- Validasi: Recheck owner dan status shift; sumber kas tidak dihitung dua kali; validasi SOP setoran, bukti dan approval.
- Postcondition/dampak data: Ledger kas dan snapshot tutup shift; transaksi final tetap immutable. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli.
- Dependensi: FR-032; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Rumus setoran dan format fisik?; Format asli, modal, selisih, metode rilis?
- Readiness: FR-041 P/BLOCKED; FR-032 B/BLOCKED. | audit GAP-073: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-041, FR-032.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When struk tutup shift dijalankan sesuai alur; Then Format mengikuti contoh asli dan mereferensikan shift tersimpan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Laporan

#### FEAT-RP-01 — Laporan penjualan

- Tujuan: Filter tanggal/shift cocok dengan transaksi lokal.
- Aktor/lokasi: A — Laporan / Penjualan.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Filter tanggal/shift cocok dengan transaksi lokal. Filter tanggal/shift cocok dengan transaksi lokal.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-032; FR-019; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter supplier/departemen diperlukan?; Indikator final dan periode?
- Readiness: FR-049 B/READY; FR-045 B/READY. | audit GAP-074: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-049, FR-045.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When laporan penjualan dijalankan sesuai alur; Then Filter tanggal/shift cocok dengan transaksi lokal.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-02 — Keuntungan dan margin

- Tujuan: Sajikan laporan laba kotor dan margin aktual yang dapat direkonsiliasi.
- Aktor/lokasi: A — Laporan / Profitabilitas.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Pisahkan omzet, HPP diketahui, laba kotor dan margin; missing cost tidak diperlakukan nol.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: BR-04; BR-05; BR-06; BR-08; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Metode biaya dan pajak?; Weighted average atau metode lain?; Target persentase, pembulatan?; Status perpajakan dan perlakuan faktur?
- Readiness: FR-008 P/BLOCKED; BR-04 P/BLOCKED; BR-05 P/BLOCKED; BR-06 P/BLOCKED; FR-052 U/BLOCKED. | audit GAP-075: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-008, BR-04, BR-05, BR-06, FR-052.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When keuntungan dan margin dijalankan sesuai alur; Then Laba kotor menggunakan HPP tervalidasi, bukan harga supplier termurah.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-03 — Pembelian per supplier

- Tujuan: Agregasi per supplier cocok dengan penerimaan yang disahkan.
- Aktor/lokasi: A — Laporan / Pembelian.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Agregasi pembelian dari receipt cost snapshot per supplier; catat coverage harga lama.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-014; BR-08; FR-042; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Harga termasuk pajak/ongkir?; SOP pemeriksaan, selisih dan peran kasir?
- Readiness: FR-015 P/CONDITIONAL; FR-014 B/BLOCKED; FR-062 U/BLOCKED. | audit GAP-076: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-015, FR-014, FR-062.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When pembelian per supplier dijalankan sesuai alur; Then Agregasi per supplier cocok dengan penerimaan yang disahkan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-04 — Persediaan dan mutasi

- Tujuan: Saldo dan mutasi dapat direkonsiliasi per produk.
- Aktor/lokasi: A — Laporan / Persediaan.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Saldo dan mutasi dapat direkonsiliasi per produk. Saldo dan mutasi dapat direkonsiliasi per produk.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: NFR-02; BR-10; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter dan akses Kru Stok?; Kebijakan stok negatif dan izin Kru Stok?
- Readiness: FR-019 B/READY; FR-022 B/BLOCKED. | audit GAP-077: IMPLEMENTED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-019, FR-022.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When persediaan dan mutasi dijalankan sesuai alur; Then Saldo dan mutasi dapat direkonsiliasi per produk.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-05 — Produk terlaris

- Tujuan: Peringkat berdasarkan metrik dan periode yang disahkan.
- Aktor/lokasi: A — Laporan / Penjualan.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Urutkan metrik terjual berdasarkan unit dasar atau omzet yang disahkan; periode dan tie-break jelas.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-032; FR-019; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter supplier/departemen diperlukan?; Indikator final dan periode?
- Readiness: FR-049 B/READY; FR-045 B/READY; FR-063 U/CONDITIONAL. | audit GAP-078: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-049, FR-045, FR-063.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When produk terlaris dijalankan sesuai alur; Then Peringkat berdasarkan metrik dan periode yang disahkan; jumlah/omzet dibedakan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-06 — Laporan membership

- Tujuan: Ringkasan alokasi sesuai ledger dan akses.
- Aktor/lokasi: A — Laporan / Member.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Agregasi ledger alokasi per periode tanpa data pribadi di luar izin.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: BR-14; NFR-03; BR-15; FR-038; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dosen/karyawan, identifikasi dan limit?; Sumber, besaran, waktu dan jenis alokasi?; Carry-over, reset, prorata?
- Readiness: FR-034 P/BLOCKED; FR-038 P/BLOCKED; FR-039 P/BLOCKED; FR-064 U/BLOCKED. | audit GAP-079: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-034, FR-038, FR-039, FR-064.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When laporan membership dijalankan sesuai alur; Then Ringkasan alokasi sesuai ledger dan akses.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-07 — Piutang dan pelunasan

- Tujuan: Saldo awal, penambahan dan pelunasan dapat direkonsiliasi.
- Aktor/lokasi: A — Laporan / Piutang.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Agregasi piutang dan bukti pelunasan, bukan penjualan tunai.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-034; BR-14; BR-15; FR-035; BR-16; FR-036; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jatuh tempo, limit dan otorisasi?; Cicilan, kanal, alokasi ke tagihan?; Penagihan 23/penggajian 25 benar? siapa verifikasi?
- Readiness: FR-035 P/BLOCKED; FR-036 P/BLOCKED; FR-037 P/BLOCKED; FR-065 U/BLOCKED. | audit GAP-080: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-035, FR-036, FR-037, FR-065.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When piutang dan pelunasan dijalankan sesuai alur; Then Saldo awal, penambahan dan pelunasan dapat direkonsiliasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-08 — Keuangan operasional

- Tujuan: Kas fisik, nonkas dan pengeluaran disajikan terpisah.
- Aktor/lokasi: A — Laporan / Keuangan.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Kas fisik, nonkas dan pengeluaran disajikan terpisah. Kas fisik, nonkas dan pengeluaran disajikan terpisah.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-014; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Otoritas, bukti, pembayaran parsial?; Format asli, modal, selisih, metode rilis?; Modal, selisih, approval, faktur?
- Readiness: FR-040 P/BLOCKED; FR-032 B/BLOCKED; BR-17 P/BLOCKED; FR-059 P/BLOCKED. | audit GAP-081: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-040, FR-032, BR-17, FR-059.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When keuangan operasional dijalankan sesuai alur; Then Kas fisik, nonkas dan pengeluaran disajikan terpisah.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-09 — Setoran kasir

- Tujuan: Rekap per shift cocok dengan ringkasan tersimpan.
- Aktor/lokasi: A — Laporan / Setoran.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Rekap per shift cocok dengan ringkasan tersimpan. Rekap per shift cocok dengan ringkasan tersimpan.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-032; BR-17; BR-13; FR-041; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Rumus setoran dan format fisik?; Format asli, modal, selisih, metode rilis?
- Readiness: FR-041 P/BLOCKED; FR-032 B/BLOCKED. | audit GAP-082: PARTIAL (statis); Enhancement / P1 (sementara)..
- Requirement: FR-041, FR-032.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When setoran kasir dijalankan sesuai alur; Then Rekap per shift cocok dengan ringkasan tersimpan.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-10 — Ekspor Excel lokal

- Tujuan: Workbook sesuai filter.
- Aktor/lokasi: A — Laporan / Ekspor.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Gunakan workbook khusus laporan; cek identitas, cegah overwrite asing, uji lock dan race.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: FR-032; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Filter supplier/departemen diperlukan?; QRIS merchant punya konektivitas terpisah?
- Readiness: FR-049 B/READY; NFR-01 B/READY; FR-066 U/CONDITIONAL. | audit GAP-083: DEFECT (statis); Existing / P0 (sementara)..
- Requirement: FR-049, NFR-01, FR-066.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When ekspor excel lokal dijalankan sesuai alur; Then Workbook sesuai filter; kegagalan tulis tidak mengubah transaksi; uji file terkunci.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-RP-11 — Sinkronisasi Google Sheets

- Tujuan: Antrean gagal dapat dipulihkan tanpa duplikasi.
- Aktor/lokasi: A — Laporan / Sinkronisasi.. Trigger: Pilih jenis laporan, filter atau ekspor/sinkronisasi.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: periode, shift, metode, sumber laporan, tujuan file/dataset sesuai izin.
- Alur normal: Worker kirim data turunan committed, idempoten; ack cocok identitas; retry tanpa checkout baru.
- Validasi: Gunakan transaksi final, ledger, zona dan definisi metrik sah; cek izin tujuan, data pribadi dan ownership workbook.
- Postcondition/dampak data: Query read-only; ekspor/sync turunan; SQLite tidak berubah oleh laporan. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean.
- Dependensi: NFR-04; NFR-05; FR-047; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; SLA, frekuensi dan rekonsiliasi?; Prosedur deployment dan akun tujuan?
- Readiness: FR-047 K/BLOCKED; NFR-04 K/CONDITIONAL; NFR-05 K/READY. | audit GAP-084: PARTIAL (statis); Enhancement / P1 (sementara)..
- Requirement: FR-047, NFR-04, NFR-05.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When sinkronisasi google sheets dijalankan sesuai alur; Then Antrean gagal dapat dipulihkan tanpa duplikasi; data lokal tetap otoritatif.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Pengaturan dan Keamanan

#### FEAT-SE-01 — Akun dan hak akses

- Tujuan: Role baru hanya setelah matriks izin disahkan.
- Aktor/lokasi: A K S — Pengaturan / Akun.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Role target STOCK_CREW menunggu keputusan; verifikasi per operasi, ownership dan pencabutan sesi.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: BR-18; NFR-03; FR-042; CT-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Matriks hak akses dan kasir membantu penerimaan?; Identifier teknis, perangkat, approval?; SOP reset sandi dan akun awal?; Kasir bantu stok, admin takeover, profil online?
- Readiness: FR-042 B/BLOCKED; FR-043 K/BLOCKED; FR-044 B/READY; BR-18 P/BLOCKED. | audit GAP-085: CONFLICT (statis); Enhancement / P0 (sementara)..
- Requirement: FR-042, FR-043, FR-044, BR-18.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When akun dan hak akses dijalankan sesuai alur; Then Role baru hanya setelah matriks izin disahkan; backend menolak akses langsung terlarang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-02 — Identitas toko

- Tujuan: Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama.
- Aktor/lokasi: A — Pengaturan / Identitas.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama. Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: FR-030; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Aset resmi, ukuran dan format?
- Readiness: FR-029 P/BLOCKED; FR-067 U/CONDITIONAL. | audit GAP-086: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-029, FR-067.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When identitas toko dijalankan sesuai alur; Then Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-03 — Logo dan tagline struk

- Tujuan: Aset lokal resmi dan tagline disetujui.
- Aktor/lokasi: A — Pengaturan / Struk.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Aset lokal resmi dan tagline disetujui. Aset lokal resmi dan tagline disetujui; uji hasil cetak.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: FR-030; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Aset resmi, ukuran dan format?
- Readiness: FR-029 P/BLOCKED. | audit GAP-087: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: FR-029.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When logo dan tagline struk dijalankan sesuai alur; Then Aset lokal resmi dan tagline disetujui; uji hasil cetak.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-04 — Konfigurasi printer

- Tujuan: Printer tujuan dapat dipilih/diuji sesuai desain.
- Aktor/lokasi: A — Pengaturan / Perangkat.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Pilih perangkat/adapter yang diuji, cetak test slip tanpa sale.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: NFR-02; DM-05; CT-02; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Izin cetak ulang dan model printer?; Model, driver dan spesifikasi?; Spesifikasi dan ambang waktu?
- Readiness: FR-030 B/READY; DM-05 B/BLOCKED; NFR-07 B/BLOCKED; FR-068 U/BLOCKED. | audit GAP-088: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-030, DM-05, NFR-07, FR-068.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When konfigurasi printer dijalankan sesuai alur; Then Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan sale.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-05 — Integrasi online

- Tujuan: Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi.
- Aktor/lokasi: A — Pengaturan / Integrasi.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Konfigurasi integrasi opt-in per environment dan database; tidak menampilkan secret.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: NFR-04; NFR-05; FR-047; CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; SLA, frekuensi dan rekonsiliasi?; Prosedur deployment dan akun tujuan?
- Readiness: FR-047 K/BLOCKED; NFR-04 K/CONDITIONAL; NFR-05 K/READY. | audit GAP-089: PARTIAL (statis); Enhancement / P1 (sementara)..
- Requirement: FR-047, NFR-04, NFR-05.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When integrasi online dijalankan sesuai alur; Then Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-06 — Audit aktivitas

- Tujuan: Aksi kritis mencatat pelaku dan waktu.
- Aktor/lokasi: A — Pengaturan / Audit.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Aksi kritis mencatat pelaku dan waktu. Aksi kritis mencatat pelaku dan waktu; tampilan audit khusus perlu izin.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: BR-18; NFR-03; NFR-02; BR-10; BR-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Retensi, akses laporan, kebijakan akun?; Matriks hak akses dan kasir membantu penerimaan?; Kebijakan stok negatif dan izin Kru Stok?; Apakah perlu approval tambahan?
- Readiness: NFR-03 K/BLOCKED; FR-042 B/BLOCKED; FR-022 B/BLOCKED; FR-010 B/READY; FR-069 U/CONDITIONAL. | audit GAP-090: IMPLEMENTED (statis); Enhancement / P0 (sementara)..
- Requirement: NFR-03, FR-042, FR-022, FR-010, FR-069.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When audit aktivitas dijalankan sesuai alur; Then Aksi kritis mencatat pelaku dan waktu; tampilan audit khusus perlu izin.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-07 — Backup lokal

- Tujuan: Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas.
- Aktor/lokasi: A — Pengaturan / Cadangan.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Buat snapshot DB konsisten, manifest dan checksum; gagal tulis tidak merusak backup lama.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: DM-04; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jadwal, media, RPO/RTO?
- Readiness: NFR-06 B/READY. | audit GAP-091: PARTIAL (statis); Existing / P0 (sementara)..
- Requirement: NFR-06.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When backup lokal dijalankan sesuai alur; Then Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-08 — Restore

- Tujuan: Restore test terisolasi.
- Aktor/lokasi: A — Pengaturan / Pemulihan.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Verifikasi integritas/manifest lalu restore ke salinan uji terpisah; operasi recovery perlu runbook.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: DM-04; DM-02; NFR-06; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jadwal, media, RPO/RTO?; Waktu henti dan penanggung jawab?
- Readiness: NFR-06 B/READY; DM-04 B/BLOCKED. | audit GAP-092: PARTIAL (statis); Enhancement / P0 (sementara)..
- Requirement: NFR-06, DM-04.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When restore dijalankan sesuai alur; Then Restore test terisolasi; cadangan rusak tidak menimpa database aktif.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-09 — Isolasi sandbox

- Tujuan: Data dan konfigurasi sandbox tidak menyentuh produksi.
- Aktor/lokasi: A K S — Pengaturan / Lingkungan.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Pisahkan app ID, path, log, config, backup, DB dan namespace; tolak junction/REAL.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: CT-01; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Prosedur deployment dan akun tujuan?
- Readiness: NFR-05 K/READY. | audit GAP-093: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: NFR-05.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When isolasi sandbox dijalankan sesuai alur; Then Data dan konfigurasi sandbox tidak menyentuh produksi; tidak ada toggle yang melewati guard.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-SE-10 — Login dan ganti sandi

- Tujuan: Akun aktif dapat login lokal.
- Aktor/lokasi: A K S — Profil / Keamanan.. Trigger: Buka pengaturan atau lakukan operasi keamanan.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: sesi, resource, konfigurasi, bukti konfirmasi dan path yang diizinkan.
- Alur normal: Autentikasi lokal dan ganti sandi; revoke sesi, pertahankan shift owner.
- Validasi: Backend guard per operasi, ownership, validasi path/env, redaksi secret; recheck sesi.
- Postcondition/dampak data: Audit konfigurasi/akun; backup snapshot; restore hanya test copy; data produksi terlindungi. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak.
- Dependensi: NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SOP reset sandi dan akun awal?; Retensi, akses laporan, kebijakan akun?
- Readiness: FR-044 B/READY; NFR-03 K/BLOCKED. | audit GAP-094: IMPLEMENTED (statis); Existing / P0 (sementara)..
- Requirement: FR-044, NFR-03.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When login dan ganti sandi dijalankan sesuai alur; Then Akun aktif dapat login lokal; ganti sandi milik sendiri dan sesi aman.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


### Monitoring Online

#### FEAT-ON-01 — Dashboard Manajer

- Tujuan: Profil rinci read-only hanya menampilkan data yang berwenang.
- Aktor/lokasi: M — Dashboard.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Dataset terperinci Manajer hanya sesuai scope; audit akun dan akses data pribadi.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-048; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?
- Readiness: FR-047 K/BLOCKED; FR-048 K/BLOCKED; CT-04 K/BLOCKED. | audit GAP-095: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-047, FR-048, CT-04.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When dashboard manajer dijalankan sesuai alur; Then Profil rinci read-only hanya menampilkan data yang berwenang.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-02 — Executive dashboard Owner

- Tujuan: Profil ringkas read-only dengan akses terpisah dari Manajer.
- Aktor/lokasi: O — Dashboard.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Dataset Owner agregat; larang drill-through ke detail member/kasir yang tidak diizinkan.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-048; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?
- Readiness: FR-047 K/BLOCKED; FR-048 K/BLOCKED; CT-04 K/BLOCKED. | audit GAP-096: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-047, FR-048, CT-04.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When executive dashboard owner dijalankan sesuai alur; Then Profil ringkas read-only dengan akses terpisah dari Manajer.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-03 — Grafik dan persentase performa

- Tujuan: Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu.
- Aktor/lokasi: M O — Dashboard / Performa.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Grafik memakai periode dan penyebut yang sama; label data stale.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: NFR-04; NFR-05; FR-047; NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?
- Readiness: FR-047 K/BLOCKED; FR-048 K/BLOCKED; FR-070 U/BLOCKED. | audit GAP-097: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-047, FR-048, FR-070.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When grafik dan persentase performa dijalankan sesuai alur; Then Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-04 — Perbandingan antarperiode

- Tujuan: Periode pembanding konsisten dan data belum sinkron ditandai.
- Aktor/lokasi: M O — Performa.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Bandingkan periode sepadan, tampilkan basis dan data yang belum sinkron.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-032; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Filter supplier/departemen diperlukan?
- Readiness: FR-047 K/BLOCKED; FR-048 K/BLOCKED; FR-049 B/READY; FR-071 U/BLOCKED. | audit GAP-098: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-047, FR-048, FR-049, FR-071.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When perbandingan antarperiode dijalankan sesuai alur; Then Periode pembanding konsisten dan data belum sinkron ditandai.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-05 — Target penjualan

- Tujuan: Target hanya ditampilkan dari sumber yang disahkan.
- Aktor/lokasi: M O — Performa / Target.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Ambil target dari sumber yang disahkan, tidak menyediakan remote edit.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: NFR-04; NFR-05; FR-047; NFR-03; BR-18; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?
- Readiness: FR-047 K/BLOCKED; FR-048 K/BLOCKED; FR-072 U/BLOCKED. | audit GAP-099: UNVERIFIED (statis); New feature / P1 (sementara)..
- Requirement: FR-047, FR-048, FR-072.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When target penjualan dijalankan sesuai alur; Then Target hanya ditampilkan dari sumber yang disahkan; tidak ada remote write.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-06 — Waktu sinkronisasi terakhir

- Tujuan: Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard.
- Aktor/lokasi: M O A — Dashboard / Status data.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Tampilkan waktu ack terakhir berhasil dan umur data; bukan waktu klik sync.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: FR-047; NFR-04; NFR-05; NFR-03 dan FR-042 untuk akses data/aksi berizin.; SLA, frekuensi dan rekonsiliasi?; Dataset, frekuensi, kuota, histori?
- Readiness: NFR-04 K/CONDITIONAL; FR-047 K/BLOCKED. | audit GAP-100: UNVERIFIED (statis); Enhancement / P1 (sementara)..
- Requirement: NFR-04, FR-047.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When waktu sinkronisasi terakhir dijalankan sesuai alur; Then Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-07 — Telegram Bot

- Tujuan: Kirim notifikasi operasional terpilih ke penerima Telegram berizin tanpa menghambat POS lokal.
- Aktor/lokasi: M O — Notifikasi eksternal.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Notifikasi operasional terpilih dengan rate limit, redaksi dan opt-in; tidak mengirim data member/secret.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: BR-18; FR-047; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Retensi, akses laporan, kebijakan akun?; SLA, frekuensi dan rekonsiliasi?; Batas pemakaian aktual?
- Readiness: NFR-03 K/BLOCKED; NFR-04 K/CONDITIONAL; CT-03 K/CONDITIONAL; FR-073 U/DEFERRED. | audit GAP-101: DEFERRED (statis); Deferred / P2 (sementara)..
- Requirement: NFR-03, NFR-04, CT-03, FR-073.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When telegram bot dijalankan sesuai alur; Then Notifikasi hanya data yang diizinkan; tidak menghambat transaksi lokal.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-08 — Backup terenkripsi Google Drive

- Tujuan: Simpan cadangan tambahan terenkripsi di Drive untuk pemulihan yang teruji.
- Aktor/lokasi: A — Pengaturan / Cadangan online.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Enkripsi backup sebelum upload, uji kunci/restore dan retensi; bukan pengganti backup lokal.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: DM-04; BR-18; FR-047; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Jadwal, media, RPO/RTO?; Retensi, akses laporan, kebijakan akun?; Batas pemakaian aktual?
- Readiness: NFR-06 B/READY; NFR-03 K/BLOCKED; CT-03 K/CONDITIONAL; FR-074 U/DEFERRED. | audit GAP-102: DEFERRED (statis); Deferred / P2 (sementara)..
- Requirement: NFR-06, NFR-03, CT-03, FR-074.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When backup terenkripsi google drive dijalankan sesuai alur; Then Enkripsi, akses, kuota dan restore diuji; bukan pengganti backup lokal.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.

#### FEAT-ON-09 — Custom dashboard Apps Script

- Tujuan: Evaluasi alternatif dashboard read-only ketika Looker Studio tidak mencukupi.
- Aktor/lokasi: M O — Alternatif monitoring.. Trigger: Buka laporan online atau jalankan worker sesuai scope.
- Precondition: sesi/izin sesuai AUTHORIZATION, prasyarat data dan keputusan pada kartu terpenuhi; untuk fitur online grant dataset, bukan sesi desktop. Input: dataset minimal, periode, profil, namespace, event ID dan ack.
- Alur normal: Evaluasi gap Looker nyata, kebutuhan/biaya/akses; custom dashboard tetap deferred.
- Validasi: Verifikasi akses di sumber data; dedupe dan last successful sync; batas kuota; tidak remote write.
- Postcondition/dampak data: Dataset turunan read-only; antrean/ack lokal; tidak mengubah sale. Untuk fungsi view/preview tidak ada commit bisnis.
- Alternatif/gagal: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout.
- Dependensi: NFR-04; NFR-05; FR-047; NFR-03; BR-18; FR-048; NFR-03 dan FR-042 untuk akses data/aksi berizin.; Dataset, frekuensi, kuota, histori?; Detail keuangan dan data pribadi yang boleh terlihat?; Apakah dibutuhkan pada fase berikutnya?; Batas pemakaian aktual?
- Readiness: FR-047 K/BLOCKED; FR-048 K/BLOCKED; CT-04 K/BLOCKED; CT-03 K/CONDITIONAL; FR-075 U/DEFERRED. | audit GAP-103: DEFERRED (statis); Deferred / P2 (sementara)..
- Requirement: FR-047, FR-048, CT-04, CT-03, FR-075.
- Acceptance Given–When–Then: Given data fixture sah, akses dan prasyarat fungsi terpenuhi; When custom dashboard apps script dijalankan sesuai alur; Then Hanya dipilih jika Looker Studio tidak memenuhi kebutuhan dan review biaya/keamanan lulus.. Uji alternatif/gagal terpisah dan buktikan tidak ada mutasi yang tidak sah.


## 7. Critical user flows and acceptance criteria

### FLOW-01 — Login, sesi, shift

- Requirement: FR-031, FR-042, FR-044, BR-13, BR-18, NFR-03.
- Given / precondition dan input: Akun aktif, tidak ada shift aktif atau shift sendiri; input username/password, modal bila disahkan.
- Alur normal: Login lokal; backend verifikasi hash; buka shift eksplisit dengan owner dari sesi; fokus scan; logout hanya mencabut sesi.
- Alternatif: Resume shift sendiri setelah restart/login.
- Failure: Akun nonaktif/sandi salah → error generik; kasir kedua ditolak bila shift aktif; jangan ubah owner.
- Acceptance: Given shift A aktif, when logout/restart dan A login, then ID shift tetap; B tidak dapat commit/tutup; tidak ada shift kedua.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-02 — Harga, satuan dan stok

- Requirement: FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-010, FR-025, BR-01, BR-02, BR-03, BR-05.
- Given / precondition dan input: Barcode string, qty, quote, master versi; rasio/paket disahkan.
- Alur normal: Resolve identitas jual → harga backend → konversi stok exact → quote snapshot; recheck dalam write transaction.
- Alternatif: Produk tanpa satuan custom tetap memakai baseline; varian tanpa dampak tambahan hanya bila disahkan.
- Failure: Barcode ambigu/qty invalid/stock tidak cukup → tidak commit; harga berubah sebelum pembayaran → quote baru, konfirmasi; setelah eksternal sukses → rekonsiliasi.
- Acceptance: Given quote lama dan harga diubah, when commit, then tidak memakai harga stale tanpa persetujuan; saldo dan history tetap; paket dua komponen rollback bersama.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-03 — Tunai

- Requirement: FR-025, FR-031, FR-033, NFR-02.
- Given / precondition dan input: Shift owner aktif; quote sah; cash received integer rupiah.
- Alur normal: Prepare attempt; bayar tunai; backend recheck harga/stok/owner; hitung change; commit sale/items/payments/movements; hasil final.
- Alternatif: Uang pas, kembalian, batal draft sebelum commit.
- Failure: Uang kurang atau overflow → reject; crash/respons hilang → lookup; jangan buat attempt baru saat outcome belum jelas.
- Acceptance: Given Rp25.000 total dan Rp30.000 diterima, when commit valid, then cash applied Rp25.000/change Rp5.000, satu sale dan mutasi sekali.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-04 — QRIS manual / EDC

- Requirement: FR-026, FR-027, FR-033, BR-11, NFR-02.
- Given / precondition dan input: Quote dan metode approved; kasir cek perangkat/merchant resmi.
- Alur normal: Simpan attempt sebelum pembayaran; cek hasil eksternal sukses, nominal, referensi sesuai SOP; catat verifier/waktu dari backend; commit lokal.
- Alternatif: Status pending → menunggu; transaksi kartu dicatat manual bukan API bank.
- Failure: Nominal salah/hasil gagal → tidak lunas; sukses eksternal tetapi local commit gagal → tahan transaksi, cek attempt/merchant, eskalasi; jangan tagih ulang atau klaim rollback bank.
- Acceptance: Given eksternal sukses dan crash sebelum respons commit, when status diperiksa, then jika committed gunakan hasil asli; jika belum pasti jangan mengulang pembayaran; selesaikan hanya melalui SOP.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-05 — Split tunai + QRIS

- Requirement: FR-028, FR-025, FR-026, FR-033, BR-12, NFR-02.
- Given / precondition dan input: Scope disetujui; dua porsi, quote Rp25.000; SOP hasil parsial.
- Alur normal: Prepare plan CASH Rp10.000 + QRIS Rp15.000; cash received/change untuk porsi cash; periksa QRIS sukses; commit seluruh payment dan stok sekali.
- Alternatif: Jika belum ada eksternal bayar, draft dapat diubah dan quote baru.
- Failure: QRIS pending/nominal beda → tidak commit final; jika tunai diterima/QRIS sukses sebagian lalu gagal lokal, hold/reconcile; jangan meminta ulang; SOP kompensasi pending.
- Acceptance: Given dua porsi benar, when commit, then sum applied = Rp25.000, masing-masing metode tercatat; retry sama satu sale; porsi tidak cocok rollback.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-06 — Checkout retry, crash dan struk

- Requirement: FR-030, FR-033, NFR-02.
- Given / precondition dan input: Attempt tersimpan lokal, hash dari backend; owner.
- Alur normal: Lookup sebelum retry; committed → tampilkan nomor struk asli; pending/unknown → instruksi rekonsiliasi; print hanya setelah commit.
- Alternatif: Cetak ulang snapshot tanpa sale tambahan.
- Failure: Hash beda → conflict; printer offline → status gagal cetak bukan gagal jual; restart sebelum/sesudah commit diuji.
- Acceptance: Given respons hilang setelah commit, when retry identik setelah shift tutup, then hasil asli hanya untuk owner; jumlah sale/payment/mutasi tidak bertambah.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-07 — Penerimaan dan faktur

- Requirement: FR-013, FR-014, FR-015, FR-017, FR-018, FR-055, BR-08, BR-09.
- Given / precondition dan input: Supplier dan produk sah; draft qty, biaya, dokumen dan approval sesuai SOP.
- Alur normal: Scan/cari, validasi kuantitas, catat harga beli dan faktur terpisah, review selisih; commit receipt/items/mutasi/audit sekali.
- Alternatif: Batal draft sebelum commit; lampiran opsional bila scope.
- Failure: Harga tidak lengkap/approval belum sah → tahan; retry receiptKey sama hasil lama; kas keluar tidak otomatis.
- Acceptance: Given fixture penerimaan valid, when commit dua kali dengan kunci sama, then satu receipt dan set mutasi; riwayat biaya tepat.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-08 — Stock opname dan koreksi

- Requirement: FR-019, FR-020, FR-021, FR-022, BR-10.
- Given / precondition dan input: Sesi opname dan snapshot; petugas berizin; SOP freeze atau concurrent count disahkan.
- Alur normal: Hitung fisik/scan, bandingkan dengan saldo snapshot, ajukan selisih, approval sesuai SOP; recheck versi saldo dan commit koreksi.
- Alternatif: Tidak ada selisih → tutup tanpa mutasi.
- Failure: Stok berubah sejak snapshot → rebase/review; reject tidak sah; batal tidak mengubah ledger.
- Acceptance: Given saldo 10 dan hitung 8, when approved adjustment valid, then ledger -2 sekali dan before/after tercatat; tanpa approval tidak ada mutasi.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-09 — Member kredit dan alokasi

- Requirement: FR-034, FR-035, FR-038, FR-039, FR-057, BR-14, BR-15.
- Given / precondition dan input: Member layak, limit/periode/aturan alokasi disahkan.
- Alur normal: Identifikasi member, pilih metode disahkan; cek saldo/limit dalam write transaction; kredit mencatat piutang; alokasi debit ledger alokasi; commit sale dan stok sekali.
- Alternatif: Pembelian nonmember tetap tanpa registrasi.
- Failure: Limit/saldo tidak cukup → tolak; pergantian periode tidak otomatis carry-over/reset tanpa kebijakan; tidak campur dua ledger.
- Acceptance: Given member memiliki alokasi dan piutang, when sale kredit, then piutang bertambah dan alokasi tetap; kas fisik tidak bertambah.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-10 — Pelunasan dan potongan gaji

- Requirement: FR-036, FR-037, FR-058, FR-065, BR-16.
- Given / precondition dan input: Bukti pembayaran sah, piutang outstanding, petugas berizin.
- Alur normal: Catat bukti, nominal dan referensi piutang; commit pelunasan idempoten; kas masuk hanya jika memang diterima tunai; rekap outstanding.
- Alternatif: Cicilan jika SOP mengizinkan; pelunasan nonkas terpisah.
- Failure: Tanggal 23/25 saja bukan bukti; overpayment/duplikat → reject atau review SOP; tidak hapus sale.
- Acceptance: Given piutang Rp100.000 dan bukti cicilan Rp40.000, when commit, then outstanding Rp60.000; pengulangan bukti tidak mengurangi lagi.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-11 — Kas keluar dan setoran shift

- Requirement: FR-032, FR-040, FR-041, FR-059, FR-060, FR-061, BR-13, BR-17.
- Given / precondition dan input: Shift aktif, referensi faktur, approval; formula setoran versi disahkan.
- Alur normal: Catat kas keluar aktual setelah approval; rekap per metode dan kas fisik; count dan variance; tutup eksplisit dalam transaksi writer; cetak snapshot.
- Alternatif: Jika approval ditolak, kas keluar tidak terjadi dalam POS; selisih dicatat dengan alasan.
- Failure: Checkout berlomba dengan close → serialisasi; gagal tutup tetap aktif; noncash tidak masuk laci; formula pending → blokir gate.
- Acceptance: Given cash sales dan supplier cash out sah, when close, then snapshot memisah cash/noncash/pengeluaran; retry close satu hasil.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-12 — Backup, restore dan migrasi

- Requirement: NFR-06, NFR-07, DM-01, DM-02, DM-03, DM-04, DM-05, CT-05.
- Given / precondition dan input: Izin, backup/manifest, copy data sintetis/tersamarkan; mapping sah.
- Alur normal: Buat snapshot konsisten, checksum, restore salinan terpisah, rekonsiliasi; rehearsal migrasi master/saldo; uji ulang installer dan rollback.
- Alternatif: Tidak ada ekspor → input manual terverifikasi bila disetujui.
- Failure: Backup rusak → fail closed, DB aktif utuh; mismatch → karantina/reconcile; tidak downgrade skema in-place.
- Acceptance: Given backup invalid, when restore-test, then tidak menimpa DB aktif; backup valid cocok tabel dan total.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-13 — Sync dan monitoring

- Requirement: FR-047, FR-048, FR-066, FR-070, FR-071, NFR-04, NFR-05, CT-04.
- Given / precondition dan input: Dataset minimisasi, namespace, config opt-in, akun berizin.
- Alur normal: Commit lokal dahulu; antrekan/reconcile event; kirim receiver; ack identitas; last success; Looker report read-only.
- Alternatif: Offline → retry backoff; Excel lokal opsional; report stale jelas.
- Failure: Namespace mismatch/permanent reject → karantina/alert; kuota tidak blokir checkout; workbook asing tidak tertimpa; Owner tidak akses detail.
- Acceptance: Given jaringan mati, when checkout valid, then sale lokal final; event tertunda; saat kembali ack satu kali; profil tak sah ditolak.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.

### FLOW-14 — Retur/void/refund

- Requirement: FR-050, BR-19.
- Given / precondition dan input: Scope/SOP belum disahkan.
- Alur normal: Dokumentasikan jenis, referensi sale, otorisasi, bukti eksternal dan reversal ledger; desain saja.
- Alternatif: Jika diwajibkan rilis, review scope dan AC.
- Failure: Tanpa SOP tidak ada endpoint aktif; jangan delete transaksi atau menyatakan uang kembali otomatis.
- Acceptance: Given tidak ada keputusan, when role mencoba refund, then ditolak tanpa mutasi; setelah approval uji reversal satu kali.
- Readiness: gunakan status setiap requirement dan keputusan terkait; fixture independen boleh diuji, produksi tidak.


## 8. Business rules and constraints

| ID | Aturan/constraint | Persetujuan / readiness | Validasi | Pertanyaan |
| --- | --- | --- | --- | --- |
| CT-01 | SQLite lokal adalah sumber utama; baseline satu PC kasir, dua shift berurutan. | B/READY | Arsitektur tidak mensyaratkan internet atau DB eksternal untuk checkout. | Konfirmasi pola shift aktual? |
| CT-02 | Validasi topologi Admin dan Kru Stok sebelum desain bergantung perangkat; tidak mengasumsikan LAN/multi-PC. | K/BLOCKED | Peta perangkat dan pola akses disetujui sebelum implementasi terkait. | PC sama, terpisah atau pola lain? |
| CT-03 | Target biaya layanan perangkat lunak Rp0 dalam batas kuota gratis. | K/CONDITIONAL | Estimasi kuota/biaya dan alternatif terdokumentasi; hardware/internet tidak dihitung Rp0. | Batas pemakaian aktual? |
| CT-04 | Monitoring awal read-only; persetujuan jarak jauh tidak termasuk scope awal. | K/BLOCKED | Tidak ada aksi tulis/approval dari dashboard awal. | Apakah dibutuhkan pada fase berikutnya? |
| CT-05 | Go-live hanya setelah scope, AC, UAT, migrasi dan perangkat disetujui. | K/BLOCKED | Daftar wajib lulus, penundaan disetujui dan keputusan go/no-go tercatat. | Tanggal resmi dan penandatangan? |
| BR-01 | Satuan dasar, rasio dan pembulatan harus disahkan sebelum konversi produksi. | P/BLOCKED | Contoh konversi disepakati dan diuji. | Berapa PCS per dus/paket? |
| BR-02 | Barcode harus menunjuk identitas penjualan yang tidak ambigu. | P/BLOCKED | Aturan unik dan contoh label disetujui. | Barcode tiap unit/varian? |
| BR-03 | Bedakan satuan, paket komponen dan varian; dampak stok ditetapkan per jenis. | P/BLOCKED | Contoh masing-masing memiliki aturan stok jelas. | Komposisi dan biaya layanan? |
| BR-04 | HPP aktual berbeda dari penawaran supplier termurah; metode costing belum dipilih. | P/BLOCKED | Metode, waktu perubahan, retur dan biaya perolehan disetujui. | Weighted average atau metode lain? |
| BR-05 | Markup terhadap biaya dan margin terhadap harga jual dibedakan; harga jual hanya berubah lewat review. | P/BLOCKED | Formula dan pembulatan disetujui; contoh dihitung ulang. | Target persentase, pembulatan? |
| BR-06 | Perlakuan pajak mengikuti status dan ketentuan yang tervalidasi, bukan angka ilustratif. | P/BLOCKED | Status pajak, dasar, pajak masukan dan pembulatan didokumentasi. | Status perpajakan dan perlakuan faktur? |
| BR-07 | Diskon memerlukan izin, batas dan aturan kombinasi yang sah. | P/BLOCKED | Matriks diskon dan kasus batas disetujui. | Batas nominal/persen, approval? |
| BR-08 | Penerimaan mengikuti SOP pemeriksaan, selisih dan persetujuan; barang identik diperkirakan digabung. | P/BLOCKED | SOP dan contoh penerimaan disetujui. | Batch, supplier ganda, retur penerimaan? |
| BR-09 | Pisahkan faktur pembelian dari faktur pajak; akses pada pengelolaan penerimaan sesuai izin. | P/BLOCKED | Contoh dokumen dan retensi disahkan. | Siapa input dan lihat? |
| BR-10 | Selisih opname tidak otomatis menjadi koreksi; koreksi perlu alasan dan audit. | P/BLOCKED | SOP hitung, selisih dan persetujuan disahkan. | Stok berjalan, stok negatif? |
| BR-11 | QRIS manual dan EDC hanya dicatat lunas setelah hasil eksternal sukses sesuai SOP. | P/BLOCKED | SOP verifikasi, gagal dan rekonsiliasi disahkan per metode. | Bukti merchant/EDC dan biaya? |
| BR-12 | Split awal hanya tunai dan QRIS; jumlah alokasi pembayaran harus sama dengan total tagihan. | K/BLOCKED | Contoh Rp25.000 cocok dua komponen; mismatch ditolak. | Kembalian dan kegagalan sebagian? |
| BR-13 | Shift bertahan saat logout/restart dan ditutup eksplisit oleh pihak berizin. | B/BLOCKED | SOP modal, owner, penutupan dan selisih disahkan. | Override dan pergantian kasir? |
| BR-14 | Kredit hanya untuk member layak dengan limit dan jatuh tempo yang disahkan. | P/BLOCKED | Aturan eligibility dan limit disetujui. | Limit, jatuh tempo, pengecualian? |
| BR-15 | Alokasi bulanan dan piutang terpisah; carry-over/reset menunggu kebijakan. | P/BLOCKED | Definisi saldo, sumber dana dan kebijakan bulan disetujui. | Alokasi dapat ditambah siapa dan kapan? |
| BR-16 | Pelunasan penuh/cicilan/potongan gaji berdasarkan bukti sah, bukan tanggal kalender. | P/BLOCKED | Bukti dan rekonsiliasi disetujui; tidak ada auto-settle berdasarkan tanggal. | Tanggal 23/25, otoritas dan bukti? |
| BR-17 | Kas keluar supplier bukan penjualan negatif; setoran memisahkan kas fisik dan metode nonkas. | P/BLOCKED | Contoh laporan disahkan; formula sesuai SOP dan metode dalam scope. | Modal, selisih, approval, faktur? |
| BR-18 | Hak akses, ownership dan pemisahan tugas disahkan; deny by default. | P/BLOCKED | Matriks operasi dan data per role disetujui. | Kasir bantu stok, admin takeover, profil online? |
| BR-19 | Retur/refund/void tidak menghapus histori dan memerlukan SOP terpisah. | U/BLOCKED | Scope dan SOP diputuskan sebelum aktivasi. | Perlu rilis awal? |


## 9. Non-functional, security and data migration requirements

| ID | Kebutuhan | Readiness | Acceptance / bukti yang dibutuhkan |
| --- | --- | --- | --- |
| NFR-01 | Jalur transaksi lokal tetap bekerja tanpa internet. | READY | Putus internet sebelum buka; login, checkout tunai, stok dan struk lokal berfungsi. |
| NFR-02 | Jaga commit atomik dan idempotensi transaksi, penerimaan dan mutasi. | READY | Interupsi sebelum commit rollback; retry tidak menggandakan mutasi. |
| NFR-03 | Lindungi sesi, data pribadi dan akses melalui least privilege, audit dan penyimpanan rahasia aman. | BLOCKED | Uji akses lintas role gagal; log tidak memuat sandi/token; perubahan kritis berjejak. |
| NFR-04 | Kegagalan sync tidak menghambat checkout; retry dan indikator waktu sync terakhir tersedia. | CONDITIONAL | Simulasi outage tidak menghambat sale; pemulihan tidak menggandakan data; data stale terlihat. |
| NFR-05 | Isolasi data, konfigurasi dan tujuan sync sandbox dari produksi. | READY | Data dummy tidak muncul di DB/laporan produksi; uji path dan konfigurasi terpisah. |
| NFR-06 | Buat backup konsisten dan uji restore pada lingkungan terpisah. | READY | Cadangan valid pulih dan rusak ditolak tanpa menimpa data utama. |
| NFR-07 | Uji installer dan kinerja pada PC tujuan serta pertahankan data saat update. | BLOCKED | Instal/update/restart pada perangkat tujuan berhasil tanpa kehilangan data; kinerja diterima pengelola. |
| NFR-08 | Gunakan kembali desain existing hijau-putih, Inter dan komponen yang sesuai. | CONDITIONAL | Review layar terhadap desain existing dan alur role; tidak ada redesign tanpa alasan. |
| DM-01 | Inventarisasi format ekspor Ritelteam dan kolom yang tersedia. | BLOCKED | Contoh ekspor berizin dan kamus kolom terdokumentasi. |
| DM-02 | Petakan dan validasi data barang, barcode, harga dan saldo awal. | BLOCKED | Jumlah record, duplikat, saldo dan harga direkonsiliasi; pengecualian dicatat. |
| DM-03 | Impor data tambahan yang termasuk scope setelah pemetaan dan persetujuan. | BLOCKED | Saldo tambahan cocok sumber dan tidak dicampur dengan data dummy. |
| DM-04 | Siapkan rehearsal cutover, backup, rollback dan rekonsiliasi akhir. | BLOCKED | Simulasi gagal dapat dipulihkan; go/no-go dan selisih terdokumentasi. |
| DM-05 | Uji PC, printer, scanner dan cash drawer fisik tujuan. | BLOCKED | Skenario transaksi dan cetak pada perangkat asli lulus; kegagalan dicatat. |

Backend memutuskan izin dan ownership, bukan menu. Tidak ada cloud write. Aset lokal, Inter opsional dibundel, token aktual Segoe UI/primary #267349 tetap baseline; periksa FEATURES §8. Backup SQLite bukan Excel/Sheets; rekap uang dan stok harus berasal dari transaksi committed. Import histori tidak menciptakan transaksi aktif ganda; data biaya unknown tidak disulap menjadi nol.

## 10. Online integration

SQLite → antrean sinkronisasi → Google Sheets (receiver Apps Script) → Looker Studio. Dataset operasional disetujui, Manajer dan Owner terpisah pada data source/share permission; jangan gunakan filter visual sebagai security. Dashboard Manager 5 kelompok dan Owner 3 kelompok; lihat FEATURES §7. Timestamp last success dari ack, data stale, retry/backoff, dead-letter/reconcile, kuota; namespace per database dan target, secret di luar Git. PoC agregat dilaporkan koordinator, belum diperiksa deployment. Custom Apps Script dashboard berbeda dari receiver; Telegram/Drive hanya scope opsional.

## 11. Legacy POS crosswalk and change register

| POS ID lama | Makna baseline yang dipertahankan | Requirement terbaru | AC existing |
| --- | --- | --- | --- |
| POS-01.01 | Autentikasi lokal akun aktif offline | FR-044, NFR-01 | AC-01.01 |
| POS-01.02 | Tolak kredensial salah/akun nonaktif | FR-044, NFR-03 | AC-01.02 |
| POS-01.03 | Matriks backend dan ownership | FR-042, BR-18, NFR-03 | AC-01.03 |
| POS-01.04 | Admin kelola akun dan audit | FR-044, FR-069 | AC-01.04 |
| POS-02.01 | Master produk/kategori/supplier | FR-001, FR-013 | AC-02.01 |
| POS-02.02 | Barcode satu produk aktif | FR-023, BR-02 | AC-02.02 |
| POS-02.03 | Harga baru untuk transaksi berikutnya, audit | FR-010 | AC-02.03 |
| POS-03.01 | Scan/cari manual | FR-023, FR-024 | AC-03.01 |
| POS-03.02 | Checkout shift aktif pemilik dan keranjang valid | FR-025, FR-031 | AC-03.02 |
| POS-03.03 | Periksa ulang harga, konfirmasi total baru | FR-010, FR-025, FR-033 | AC-03.03 |
| POS-03.04 | Hanya metode pembayaran yang disahkan | FR-025, FR-026, FR-027, FR-028, BR-11, BR-12 | AC-03.04 |
| POS-03.05 | Commit penjualan/item/pembayaran/mutasi atomik | NFR-02, FR-025 | AC-03.05 |
| POS-03.06 | Validasi stok saat commit | FR-003, FR-019, FR-025, NFR-02 | AC-03.06 |
| POS-03.07 | Batal draft tanpa mutasi | FR-025, FR-033 | AC-03.07 |
| POS-03.08 | Lindungi transaksi final dari hapus/ubah langsung | FR-050, BR-19, NFR-02 | AC-03.08 |
| POS-04.01 | Idempotensi identitas checkout | FR-033, NFR-02 | AC-04.01 |
| POS-04.02 | Pulihkan status checkout setelah restart | FR-033, NFR-01 | AC-04.02 |
| POS-04.03 | Cetak hanya transaksi final; cetak ulang | FR-029, FR-030, FR-068 | AC-04.03 |
| POS-05.01 | Buka shift eksplisit, satu aktif | FR-031, BR-13, CT-01 | AC-05.01 |
| POS-05.02 | Persistensi shift | FR-031, BR-13 | AC-05.02 |
| POS-06.01 | Ringkasan per metode, setoran/selisih sesuai SOP | FR-032, FR-041, FR-061, BR-17 | AC-06.01 |
| POS-06.02 | Tutup shift eksplisit dan urut dengan checkout | FR-032, BR-13, NFR-02 | AC-06.02 |
| POS-06.03 | Tutup gagal tetap aktif; retry hasil asli | FR-032, NFR-02 | AC-06.03 |
| POS-07.01 | Penerimaan supplier/barang/jumlah/waktu/petugas | FR-014, BR-08 | AC-07.01 |
| POS-07.02 | Penerimaan dan mutasi atomik | FR-014, FR-019, NFR-02 | AC-07.02 |
| POS-08.01 | Laporan tanggal/shift dan zona | FR-049 | AC-08.01 |
| POS-08.02 | Saldo dan mutasi dengan sumber | FR-019, FR-022 | AC-08.02 |
| POS-09.01 | Backup konsisten | NFR-06 | AC-09.01 |
| POS-09.02 | Restore uji terpisah | NFR-06, DM-04 | AC-09.02 |
| POS-10.01 | Installer di PC tujuan | NFR-07, DM-05 | AC-10.01 |
| POS-10.02 | Update menjaga DB/config | NFR-07, DM-04 | AC-10.02 |
| POS-03.09 | QRIS merchant sukses dan nominal cocok | FR-026, BR-11 | AC-03.09 |
| POS-07.03 | Koreksi ADMIN dengan ledger dan alasan | FR-022, BR-10, BR-18 | AC-07.03 |
| POS-08.03 | Dashboard minimum admin | FR-045 | AC-08.03 |
| POS-10.03 | Migrasi dan cutover rekonsiliasi | DM-01, DM-02, DM-03, DM-04, CT-05 | AC-10.03 |
| POS-PND-01 | Void/refund/retur jika diperlukan | FR-050, BR-19 | SOP pending; lihat PRD v0.3.1 |
| POS-PND-02 | Kredit member, saldo awal dan pelunasan | FR-034, FR-035, FR-036, BR-14 | SOP pending; lihat PRD v0.3.1 |
| POS-PND-03 | Filter supplier/departemen | FR-001, FR-013, FR-049, FR-062 | SOP pending; lihat PRD v0.3.1 |
| POS-PND-04 | Stok awal/akhir, opname dan approval | FR-020, FR-021, BR-10, DM-02 | SOP pending; lihat PRD v0.3.1 |
| POS-PND-05 | Supervisor, takeover dan akses perangkat | FR-042, FR-043, CT-02, BR-18 | SOP pending; lihat PRD v0.3.1 |
| POS-PND-06 | Cloud dan hubungan sync/shift | FR-047, NFR-04, CT-04 | SOP pending; lihat PRD v0.3.1 |
| POS-PND-07 | E-wallet/kiosk di luar baseline | CT-02, FR-050 | SOP pending; lihat PRD v0.3.1 |

ID POS tidak didaur ulang; AC lama tetap pada dokumen baseline terpin. Perubahan v0.4.0 adalah perluasan target (tiga role, unit/paket/varian, metode baru, member, keuangan, monitoring) dan penyesuaian scope/tanggal. Tidak menghapus kewajiban integritas baseline atau menyatakan feature baru mandatory. Pemetaan POS-PND-07 bersifat konteks saja: e-wallet/kiosk masih bukan target awal, tidak diserap sebagai requirement refund.

## 12. Requirements Traceability Matrix

| Requirement | Source ID / bukti | Feature / gate | AC / dependensi | Status |
| --- | --- | --- | --- | --- |
| FR-001 | DEMO-05; POS-02.01 | FEAT-PD-01, FEAT-PD-03, FEAT-SP-01, FEAT-IV-01 | Produk dapat dibuat dan ditemukan menurut kategori; duplikat identitas ditolak. \| NFR-01. | P0 B READY |
| FR-002 | DEMO-01; BIZ-01 | FEAT-PD-04, FEAT-CS-02 | Produk tanpa satuan tambahan tetap dapat dijual; satuan tambahan dapat dipilih. \| BR-01. | P1 P BLOCKED |
| FR-003 | DEMO-01; BIZ-01 | FEAT-IV-02 | Fixture rasio yang disetujui mengurangi stok dasar secara tepat. \| FR-002; BR-01. | P1 P BLOCKED |
| FR-004 | DEMO-01; BIZ-02 | FEAT-PD-05, FEAT-CS-02 | Scan barcode satuan mengembalikan produk, satuan dan harga yang benar; barcode ambigu ditolak. \| FR-002; BR-02. | P1 P BLOCKED |
| FR-005 | DEMO-06; BIZ-03 | FEAT-PD-06 | Kode paket dapat ditemukan tanpa tertukar dengan kode komponen. \| BR-03. | P1 P BLOCKED |
| FR-006 | DEMO-06; BIZ-03 | FEAT-PD-06 | Penjualan paket uji menghasilkan mutasi komponen sesuai aturan; gagal commit tidak mengubah stok. \| FR-005; BR-03. | P1 P BLOCKED |
| FR-007 | LANJUT-BARANG; BIZ-03 | FEAT-PD-07, FEAT-CS-02 | Varian biasa dan siap makan dapat dipilih dengan harga berbeda. \| BR-03. | P1 P BLOCKED |
| FR-008 | DEMO-02; DEMO-04; BIZ-04; BIZ-05; BIZ-06 | FEAT-DB-03, FEAT-PD-08, FEAT-PD-09, FEAT-PD-10, FEAT-RP-02 | Simulasi menunjukkan komponen biaya, markup dan margin terpisah; tidak menetapkan harga otomatis. \| BR-04; BR-05; BR-06. | P1 P BLOCKED |
| FR-009 | DEMO-03; POS-02.03 | FEAT-DB-04, FEAT-PD-11 | Penerimaan dengan harga berbeda memunculkan pengingat tanpa mengubah harga jual. \| FR-015. | P1 P CONDITIONAL |
| FR-010 | DEMO-03; POS-02.03 | FEAT-DB-04, FEAT-PD-11, FEAT-SE-06 | Harga baru berlaku pada transaksi berikutnya; transaksi lama tetap utuh; pelaku dan waktu tercatat. \| BR-05. | P0 B READY |
| FR-011 | DEMO-07; BIZ-07 | FEAT-PD-12, FEAT-CS-03 | Diskon valid mengubah total item; nilai melebihi batas ditolak. \| BR-07. | P1 P BLOCKED |
| FR-012 | DEMO-07; BIZ-07 | FEAT-PD-12, FEAT-CS-03 | Persentase valid dihitung dengan pembulatan disetujui; akses tanpa izin ditolak. \| BR-07. | P1 P BLOCKED |
| FR-013 | DEMO-08 | FEAT-SP-01, FEAT-SP-02 | Satu produk dapat memiliki dua supplier dan riwayat terpisah. Supplier yang dipilih pada produk dan penerimaan merujuk master yang sama. \| FR-001; BR-08. | P1 P CONDITIONAL |
| FR-014 | DEMO-10; BIZ-08; POS-07.01 | FEAT-SP-01, FEAT-SP-05, FEAT-SP-06, FEAT-SP-11, FEAT-SP-12, FEAT-RP-03 | Penerimaan valid tersimpan dengan semua atribut dan satu mutasi; draft batal tidak mengubah stok. \| BR-08; FR-042. | P0 B BLOCKED |
| FR-015 | DEMO-10; DEMO-08 | FEAT-SP-03, FEAT-SP-04, FEAT-SP-06, FEAT-SP-11, FEAT-RP-03 | Dua penerimaan harga berbeda tetap dapat ditelusuri tanpa menimpa harga lama. \| FR-014. | P1 P CONDITIONAL |
| FR-016 | LANJUT-SUPPLIER; BIZ-04 | FEAT-DB-06, FEAT-SP-07, FEAT-IV-08 | Batch uji dapat ditelusuri dengan tanggal kedaluwarsa tanpa mengubah saldo secara ganda. \| BR-04; BR-08. | P2 U BLOCKED |
| FR-017 | DEMO-16; BIZ-10 | FEAT-SP-08, FEAT-SP-09, FEAT-FN-04 | Dua jenis dokumen dapat dibedakan dan dirujuk ke penerimaan. \| FR-014; BR-09. | P1 P BLOCKED |
| FR-018 | LANJUT-SUPPLIER; BIZ-10 | FEAT-SP-10 | Lampiran valid dapat dibuka pengguna berizin; file tidak valid ditolak. \| FR-017; NFR-03. | P2 U BLOCKED |
| FR-019 | DEMO-11; POS-08.02 | FEAT-DB-05, FEAT-IV-01, FEAT-IV-05, FEAT-IV-06, FEAT-RP-04 | Saldo dapat direkonsiliasi dengan mutasi dari fixture. Saldo cocok dengan agregasi mutasi yang sah. \| NFR-02. | P0 B READY |
| FR-020 | DEMO-12; BIZ-11 | FEAT-IV-03 | Hitung ulang menghasilkan selisih terhadap snapshot tanpa langsung mengubah saldo. \| BR-10. | P1 P BLOCKED |
| FR-021 | DEMO-12; BIZ-11 | FEAT-IV-03 | Sesi belum disetujui tidak mengubah saldo; persetujuan sah menghasilkan satu mutasi. \| FR-020; BR-10. | P1 P BLOCKED |
| FR-022 | DEMO-11; DEMO-12; POS-07.03 | FEAT-IV-04, FEAT-IV-06, FEAT-IV-07, FEAT-RP-04, FEAT-SE-06 | Koreksi sah tercatat di ledger; batal tidak mengubah saldo. \| NFR-02; BR-10. | P0 B BLOCKED |
| FR-023 | DEMO-09; DEMO-13; POS-03.01 | FEAT-PD-01, FEAT-PD-02, FEAT-SP-05, FEAT-CS-01 | Barcode dikenal menghasilkan produk tepat; barcode tidak dikenal memberi pesan jelas. \| FR-001. | P0 B READY |
| FR-024 | DEMO-09; DEMO-13 | FEAT-PD-02 | Informasi yang disetujui muncul; harga beli tidak bocor ke role tanpa izin. \| FR-023; FR-042. | P1 P BLOCKED |
| FR-025 | POS-03.02–03.06; POS-03.09 | FEAT-CS-01, FEAT-CS-04 | Checkout valid tersimpan; harga berubah meminta konfirmasi; input invalid tidak menulis transaksi. \| NFR-01; NFR-02; FR-033. | P0 B READY |
| FR-026 | POS-03.09; DEC-016 | FEAT-CS-05 | QRIS belum terverifikasi tidak dianggap lunas; petugas dan waktu tercatat. \| BR-11; FR-033. | P0 B BLOCKED |
| FR-027 | DEMO-17; BIZ-25 | FEAT-CS-06 | EDC sukses dengan nominal cocok dapat dicatat; gagal/pending tidak lunas. \| BR-11; FR-033. | P1 P BLOCKED |
| FR-028 | DEMO-19 | FEAT-CS-07 | Total Rp25.000 dengan tunai Rp10.000 dan QRIS Rp15.000 tercatat sebagai satu sale dua pembayaran setelah QRIS sukses. \| FR-025; FR-026; BR-12. | P1 K BLOCKED |
| FR-029 | DEMO-15 | FEAT-CS-10, FEAT-SE-02, FEAT-SE-03 | Struk uji menampilkan logo dan tagline Belanja Kita-Waqaf Kita sesuai aset disahkan. Identitas dan tagline sesuai contoh resmi; histori tidak berubah. \| FR-030. | P1 P BLOCKED |
| FR-030 | POS-04.03 | FEAT-CS-10, FEAT-CS-11, FEAT-SE-04 | Printer gagal tidak menggandakan sale; cetak ulang mempertahankan nomor. \| NFR-02; DM-05. | P0 B READY |
| FR-031 | POS-05.01–05.02 | FEAT-FN-05 | Satu shift aktif pada baseline satu PC; restart tidak menutup shift. \| BR-13. | P0 B READY |
| FR-032 | DEMO-21; BIZ-17; POS-06.01–06.03 | FEAT-FN-01, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN-09, FEAT-RP-08, FEAT-RP-09 | Ringkasan cocok transaksi; tutup gagal tidak menutup shift; retry tidak ganda. \| BR-13; BR-17; FR-041. | P0 B BLOCKED |
| FR-033 | POS-04.01–04.02 | FEAT-CS-12 | Retry identik mengembalikan sale asli termasuk setelah restart; payload berbeda ditolak. \| NFR-02. | P0 B READY |
| FR-034 | DEMO-17; DEMO-22; BIZ-12 | FEAT-CS-08, FEAT-MB-01, FEAT-MB-02, FEAT-MB-03, FEAT-MB-09, FEAT-MB-10, FEAT-RP-06 | Member yang memenuhi aturan dapat dipilih; member tidak layak ditolak. Identifikasi menemukan member tepat atau menolak input ambigu. \| BR-14; NFR-03. | P1 P BLOCKED |
| FR-035 | DEMO-17; BIZ-12; BIZ-16 | FEAT-CS-08, FEAT-MB-07, FEAT-MB-09, FEAT-MB-11, FEAT-RP-07 | Sale kredit menambah piutang sesuai nilai tanpa menambah tunai. \| FR-034; BR-14; BR-15. | P1 P BLOCKED |
| FR-036 | DEMO-18; DEMO-22; BIZ-15 | FEAT-MB-08, FEAT-MB-09, FEAT-MB-11, FEAT-RP-07 | Pembayaran sah menurunkan piutang sekali; saldo tidak negatif tanpa aturan. \| FR-035; BR-16. | P1 P BLOCKED |
| FR-037 | DEMO-22; BIZ-15 | FEAT-MB-12, FEAT-RP-07 | Tanggal kalender saja tidak mengubah piutang; bukti sah dapat direkonsiliasi. \| FR-036; BR-16. | P1 P BLOCKED |
| FR-038 | DEMO-23; BIZ-13; BIZ-16 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06, FEAT-MB-09, FEAT-RP-06 | Penambahan dan penggunaan alokasi uji tidak otomatis menambah/melunasi piutang. \| BR-15. | P1 P BLOCKED |
| FR-039 | DEMO-23; BIZ-14 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-RP-06 | Fixture carry-over atau reset yang disetujui menghasilkan saldo dan audit tepat. \| FR-038; BR-15. | P1 P BLOCKED |
| FR-040 | DEMO-20; BIZ-09 | FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN-04, FEAT-RP-08 | Pembayaran sah mengurangi kas fisik dan tidak menjadi penjualan negatif; duplikasi ditolak. \| FR-014; BR-17. | P1 P BLOCKED |
| FR-041 | DEMO-21; BIZ-17 | FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN-09, FEAT-RP-09 | Fixture campuran menghasilkan kategori terpisah dan format sesuai contoh sah. Cetak ulang tidak mengubah data shift. \| FR-032; BR-17. | P1 P BLOCKED |
| FR-042 | DEMO-14; BIZ-21; POS-01.03 | FEAT-DB-07, FEAT-SP-12, FEAT-CS-11, FEAT-FN-03, FEAT-SE-01, FEAT-SE-06 | Akses langsung tanpa izin ditolak dan data tidak berubah; role ketiga diuji jika dirilis. \| BR-18; NFR-03. | P0 B BLOCKED |
| FR-043 | DEMO-14; BIZ-21 | FEAT-SE-01 | Kru Stok hanya melihat/mengubah operasi yang diizinkan. \| FR-042; CT-02. | P1 K BLOCKED |
| FR-044 | POS-01.01–01.04 | FEAT-SE-01, FEAT-SE-10 | Login offline valid berhasil, akun nonaktif ditolak, perubahan status diaudit. \| NFR-03. | P0 B READY |
| FR-045 | DEMO-24; POS-08.03 | FEAT-DB-01, FEAT-DB-02, FEAT-DB-05, FEAT-RP-01, FEAT-RP-05 | Angka dashboard cocok dengan transaksi sumber. \| FR-019; FR-032. | P0 B READY |
| FR-046 | LANJUT-MONITOR | FEAT-DB-07 | Klik kartu membuka rincian dengan filter sama dan tanpa melampaui izin. \| FR-045; FR-048. | P2 U CONDITIONAL |
| FR-047 | DEMO-24 | FEAT-RP-11, FEAT-SE-05, FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON-04, FEAT-ON-05, FEAT-ON-06, FEAT-ON-09 | Data fixture terkirim sekali, agregat cocok dan status sync terlihat. \| NFR-04; NFR-05. | P1 K BLOCKED |
| FR-048 | DEMO-14; DEMO-24; BIZ-21 | FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON-04, FEAT-ON-05, FEAT-ON-09 | Masing-masing profil hanya membaca data yang diizinkan; akses tanpa izin ditolak. \| FR-047; NFR-03; BR-18. | P1 K BLOCKED |
| FR-049 | DEMO-24; POS-08.01 | FEAT-DB-01, FEAT-DB-02, FEAT-RP-01, FEAT-RP-05, FEAT-RP-10, FEAT-ON-04 | Total dan filter cocok dengan fixture serta zona operasional. \| FR-032. | P0 B READY |
| FR-050 | POS-PND-01; DEC-017 | FEAT-CS-13 | Sebelum aktif, SOP dan skenario per metode disetujui; transaksi lama tidak dihapus langsung. \| BR-19. | P2 U DEFERRED |
| FR-051 | PROMPT 03; FEAT-DB-02; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-DB-02 | Jumlah transaksi dan omzet memakai filter yang sama; rata-rata = omzet/jumlah transaksi; jika nol tampilkan tidak tersedia. \| FR-045, FR-049. | P1 U CONDITIONAL |
| FR-052 | PROMPT 03; FEAT-DB-03, FEAT-RP-02; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-DB-03, FEAT-RP-02 | Laba kotor = pendapatan yang diakui dikurangi HPP; margin memakai pendapatan sebagai penyebut jika positif; rekonsiliasi dashboard dan laporan. \| BR-04, BR-05, BR-06, FR-049. | P1 U BLOCKED |
| FR-053 | PROMPT 03; FEAT-DB-06, FEAT-IV-08; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-DB-06, FEAT-IV-08 | Filter tanggal dan peringatan memakai batch yang sama; batch tanpa tanggal ditandai tidak diketahui, bukan aman. \| FR-016, BR-08. | P2 U BLOCKED |
| FR-054 | PROMPT 03; FEAT-SP-04; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-SP-04 | Harga, satuan dan tanggal penawaran dapat dibandingkan; penawaran bukan harga penerimaan aktual. \| FR-013, FR-015, BR-04. | P2 U BLOCKED |
| FR-055 | PROMPT 03; FEAT-SP-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-SP-05 | Barcode valid menemukan identitas tepat; tidak dikenal memberi pesan; scan tidak mengubah stok sebelum commit. \| FR-014, FR-023, BR-02, BR-08. | P1 U CONDITIONAL |
| FR-056 | PROMPT 03; FEAT-MB-03; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-MB-03 | Kelompok hanya dari daftar yang disahkan; perubahan tidak mengubah histori. \| FR-034, BR-14. | P1 U BLOCKED |
| FR-057 | PROMPT 03; FEAT-MB-09; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-MB-09 | Riwayat berreferensi transaksi dan ledger yang benar; akses lintas member ditolak bila tidak berizin. \| FR-034, FR-035, FR-036, FR-038, BR-18. | P1 U BLOCKED |
| FR-058 | PROMPT 03; FEAT-MB-11; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-MB-11 | Rekap cocok dengan saldo piutang dan pelunasan; tidak ada pelunasan otomatis berdasarkan tanggal. \| FR-035, FR-036, BR-14, BR-16. | P1 P BLOCKED |
| FR-059 | PROMPT 03; FEAT-FN-01, FEAT-RP-08; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-FN-01, FEAT-RP-08 | Kas masuk/keluar mempunyai jenis, nominal, pelaku, waktu dan referensi; pengeluaran bukan penjualan negatif; laporan cocok dengan ledger. \| FR-032, FR-040, BR-17. | P1 P BLOCKED |
| FR-060 | PROMPT 03; FEAT-FN-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-FN-05 | Nominal tersimpan pada shift; aturan nilai nol/kosong mengikuti SOP yang disahkan. \| FR-031, BR-13. | P0 P BLOCKED |
| FR-061 | PROMPT 03; FEAT-FN-07; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-FN-07 | Selisih dan penjelasannya tersimpan sesuai formula sah; nonkas tidak dihitung sebagai uang fisik. \| FR-032, FR-041, BR-17. | P0 P BLOCKED |
| FR-062 | PROMPT 03; FEAT-RP-03; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-RP-03 | Jumlah dan nilai cocok dengan penerimaan final; data harga yang tidak tersedia ditandai. \| FR-014, FR-015, BR-08. | P1 U BLOCKED |
| FR-063 | PROMPT 03; FEAT-RP-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-RP-05 | Metrik kuantitas dan omzet dibedakan; hasil dapat ditelusuri ke item transaksi. \| FR-049, BR-01. | P2 U CONDITIONAL |
| FR-064 | PROMPT 03; FEAT-RP-06; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-RP-06 | Saldo awal, penambahan, penggunaan dan sisa dapat direkonsiliasi per periode. \| FR-038, FR-039, BR-15. | P1 U BLOCKED |
| FR-065 | PROMPT 03; FEAT-RP-07; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-RP-07 | Saldo awal + piutang baru − pelunasan sah cocok dengan saldo akhir; koreksi mengikuti SOP. \| FR-035, FR-036, FR-037, BR-16. | P1 U BLOCKED |
| FR-066 | PROMPT 03; FEAT-RP-10; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-RP-10 | Workbook cocok dengan filter dan data sumber; kegagalan tulis tidak mengubah transaksi; file asing tidak tertimpa. \| FR-049, NFR-01. | P1 U CONDITIONAL |
| FR-067 | PROMPT 03; FEAT-SE-02; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-SE-02 | Identitas tervalidasi tampil konsisten; perubahan tidak mengubah snapshot transaksi lama. \| FR-029, FR-042. | P1 U CONDITIONAL |
| FR-068 | PROMPT 03; FEAT-SE-04; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-SE-04 | Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan penjualan. \| FR-030, DM-05, NFR-07. | P1 U BLOCKED |
| FR-069 | PROMPT 03; FEAT-SE-06; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-SE-06 | Peristiwa kritis memuat pelaku, waktu, objek dan aksi; filter akses tidak membocorkan data atau rahasia. \| NFR-03, FR-042, FR-022, FR-010. | P1 U CONDITIONAL |
| FR-070 | PROMPT 03; FEAT-ON-03; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-ON-03 | Grafik cocok dengan dataset; penyebut nol ditandai tidak tersedia; cakupan profil dipatuhi. \| FR-047, FR-048. | P1 U BLOCKED |
| FR-071 | PROMPT 03; FEAT-ON-04; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-ON-04 | Filter periode konsisten; waktu pembaruan terlihat; data belum lengkap ditandai. \| FR-047, FR-048, FR-049, NFR-04. | P1 U BLOCKED |
| FR-072 | PROMPT 03; FEAT-ON-05; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-ON-05 | Target dan realisasi memakai periode/metrik sama; target kosong bukan nol; profil tetap read-only. \| FR-047, FR-048, CT-04. | P2 U BLOCKED |
| FR-073 | PROMPT 03; FEAT-ON-07; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-ON-07 | Notifikasi hanya memuat data diizinkan; kegagalan kanal tidak menghambat checkout; konfigurasi rahasia terlindungi. \| NFR-03, NFR-04, CT-03. | P2 U DEFERRED |
| FR-074 | PROMPT 03; FEAT-ON-08; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-ON-08 | Enkripsi sebelum unggah; akses dan restore teruji; gagal unggah tidak mengganggu operasi lokal; bukan pengganti backup lokal. \| NFR-06, NFR-03, CT-03. | P2 U DEFERRED |
| FR-075 | PROMPT 03; FEAT-ON-09; CROSS-DOCUMENT REVISION (usulan/penajaman, bukan observasi) | FEAT-ON-09 | Keputusan berdasar gap nyata, keamanan, kuota dan biaya; tanpa remote write pada scope awal. \| FR-047, FR-048, CT-03, CT-04. | P2 U DEFERRED |
| NFR-01 | DEC-003; DEC-004; CTX | FEAT-CS-01, FEAT-RP-10 | Putus internet sebelum buka; login, checkout tunai, stok dan struk lokal berfungsi. \| CT-01. | P0 B READY |
| NFR-02 | DEC-007; POS-03.05; POS-07.02 | FEAT-SP-06, FEAT-IV-04, FEAT-IV-05, FEAT-CS-01, FEAT-CS-07, FEAT-CS-12 | Interupsi sebelum commit rollback; retry tidak menggandakan mutasi. \| CT-01. | P0 B READY |
| NFR-03 | AGENTS; DEC-014; BIZ-21 | FEAT-SP-10, FEAT-IV-06, FEAT-SE-06, FEAT-SE-10, FEAT-ON-07, FEAT-ON-08 | Uji akses lintas role gagal; log tidak memuat sandi/token; perubahan kritis berjejak. \| BR-18. | P0 K BLOCKED |
| NFR-04 | DEMO-24; CTX | FEAT-RP-11, FEAT-SE-05, FEAT-ON-06, FEAT-ON-07 | Simulasi outage tidak menghambat sale; pemulihan tidak menggandakan data; data stale terlihat. \| FR-047. | P1 K CONDITIONAL |
| NFR-05 | CTX; AGENTS | FEAT-RP-11, FEAT-SE-05, FEAT-SE-09 | Data dummy tidak muncul di DB/laporan produksi; uji path dan konfigurasi terpisah. \| CT-01. | P0 K READY |
| NFR-06 | CTX; POS-09.01–09.02 | FEAT-SE-07, FEAT-SE-08, FEAT-ON-08 | Cadangan valid pulih dan rusak ditolak tanpa menimpa data utama. \| DM-04. | P0 B READY |
| NFR-07 | CTX; POS-10.01–10.02 | FEAT-SE-04 | Instal/update/restart pada perangkat tujuan berhasil tanpa kehilangan data; kinerja diterima pengelola. \| DM-05. | P0 B BLOCKED |
| NFR-08 | CTX | Gate lintas modul; PH-02/01 | Review layar terhadap desain existing dan alur role; tidak ada redesign tanpa alasan. \| FR-042. | P1 K CONDITIONAL |
| CT-01 | CTX; DEC-002–004 | Gate lintas modul; PH-02/01 | Arsitektur tidak mensyaratkan internet atau DB eksternal untuk checkout. \| —. | P0 B READY |
| CT-02 | BIZ-24; BIZ-21; DEC-019 | Gate lintas modul; PH-02/01 | Peta perangkat dan pola akses disetujui sebelum implementasi terkait. \| —. | P0 K BLOCKED |
| CT-03 | CTX; DEC-008 | FEAT-ON-07, FEAT-ON-08, FEAT-ON-09 | Estimasi kuota/biaya dan alternatif terdokumentasi; hardware/internet tidak dihitung Rp0. \| FR-047. | P1 K CONDITIONAL |
| CT-04 | BIZ-22; CTX | FEAT-ON-01, FEAT-ON-02, FEAT-ON-09 | Tidak ada aksi tulis/approval dari dashboard awal. \| FR-048. | P2 K BLOCKED |
| CT-05 | BIZ-23; CTX | PH-09 | Daftar wajib lulus, penundaan disetujui dan keputusan go/no-go tercatat. \| DM-04; DM-05. | P0 K BLOCKED |
| BR-01 | BIZ-01; DEMO-01 | FEAT-PD-04, FEAT-IV-02 | Contoh konversi disepakati dan diuji. \| —. | P1 P BLOCKED |
| BR-02 | BIZ-02; DEMO-01 | FEAT-PD-02, FEAT-PD-05 | Aturan unik dan contoh label disetujui. \| BR-01. | P1 P BLOCKED |
| BR-03 | BIZ-03; DEMO-06 | FEAT-PD-06, FEAT-PD-07, FEAT-CS-02 | Contoh masing-masing memiliki aturan stok jelas. \| BR-01. | P1 P BLOCKED |
| BR-04 | BIZ-04; DEMO-04 | FEAT-DB-03, FEAT-PD-08, FEAT-PD-10, FEAT-SP-04, FEAT-RP-02 | Metode, waktu perubahan, retur dan biaya perolehan disetujui. \| BR-08. | P1 P BLOCKED |
| BR-05 | BIZ-05; DEMO-02; DEMO-03; DEMO-04 | FEAT-DB-03, FEAT-PD-08, FEAT-PD-10, FEAT-PD-11, FEAT-RP-02 | Formula dan pembulatan disetujui; contoh dihitung ulang. \| BR-04. | P1 P BLOCKED |
| BR-06 | BIZ-06; DEMO-04 | FEAT-DB-03, FEAT-PD-09, FEAT-PD-10, FEAT-SP-09, FEAT-RP-02 | Status pajak, dasar, pajak masukan dan pembulatan didokumentasi. \| —. | P1 P BLOCKED |
| BR-07 | BIZ-07; DEMO-07 | FEAT-PD-12, FEAT-CS-03 | Matriks diskon dan kasus batas disetujui. \| FR-042. | P1 P BLOCKED |
| BR-08 | BIZ-08; DEMO-08; DEMO-10 | FEAT-DB-06, FEAT-SP-02, FEAT-SP-05, FEAT-SP-07, FEAT-SP-12, FEAT-IV-08 | SOP dan contoh penerimaan disetujui. \| —. | P0 P BLOCKED |
| BR-09 | BIZ-10; DEMO-16 | FEAT-SP-08, FEAT-SP-09, FEAT-FN-04 | Contoh dokumen dan retensi disahkan. \| FR-042. | P1 P BLOCKED |
| BR-10 | BIZ-11; DEMO-12; DEC-018 | FEAT-IV-03, FEAT-IV-04, FEAT-IV-07 | SOP hitung, selisih dan persetujuan disahkan. \| —. | P1 P BLOCKED |
| BR-11 | BIZ-25; DEMO-17; DEC-016 | FEAT-CS-05, FEAT-CS-06 | SOP verifikasi, gagal dan rekonsiliasi disahkan per metode. \| —. | P0 P BLOCKED |
| BR-12 | DEMO-19; LANJUT-KASIR | FEAT-CS-07 | Contoh Rp25.000 cocok dua komponen; mismatch ditolak. \| BR-11. | P1 K BLOCKED |
| BR-13 | BIZ-17; DEC-006; DEC-012 | FEAT-CS-04, FEAT-FN-05, FEAT-FN-08 | SOP modal, owner, penutupan dan selisih disahkan. \| CT-01. | P0 B BLOCKED |
| BR-14 | BIZ-12; DEMO-17 | FEAT-CS-08, FEAT-MB-01, FEAT-MB-02, FEAT-MB-07, FEAT-MB-10, FEAT-MB-11 | Aturan eligibility dan limit disetujui. \| —. | P1 P BLOCKED |
| BR-15 | BIZ-13; BIZ-14; BIZ-16; DEMO-23 | FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06 | Definisi saldo, sumber dana dan kebijakan bulan disetujui. \| —. | P1 P BLOCKED |
| BR-16 | BIZ-15; DEMO-18; DEMO-22 | FEAT-MB-08, FEAT-MB-12 | Bukti dan rekonsiliasi disetujui; tidak ada auto-settle berdasarkan tanggal. \| BR-14. | P1 P BLOCKED |
| BR-17 | BIZ-09; BIZ-17; DEMO-20; DEMO-21 | FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-RP-08 | Contoh laporan disahkan; formula sesuai SOP dan metode dalam scope. \| —. | P0 P BLOCKED |
| BR-18 | BIZ-21; DEMO-14; DEC-014; DEC-019 | FEAT-FN-03, FEAT-SE-01 | Matriks operasi dan data per role disetujui. \| CT-02. | P0 P BLOCKED |
| BR-19 | POS-PND-01; DEC-017 | FEAT-CS-13 | Scope dan SOP diputuskan sebelum aktivasi. \| —. | P2 U BLOCKED |
| DM-01 | BIZ-18; POS-10.03 | PH-09 | Contoh ekspor berizin dan kamus kolom terdokumentasi. \| CT-03. | P0 P BLOCKED |
| DM-02 | BIZ-19; POS-10.03 | PH-09 | Jumlah record, duplikat, saldo dan harga direkonsiliasi; pengecualian dicatat. \| DM-01. | P0 B BLOCKED |
| DM-03 | BIZ-19 | PH-09 | Saldo tambahan cocok sumber dan tidak dicampur dengan data dummy. \| DM-02; BR-15. | P1 P BLOCKED |
| DM-04 | BIZ-19; BIZ-23; DEC-021 | FEAT-SE-08 | Simulasi gagal dapat dipulihkan; go/no-go dan selisih terdokumentasi. \| DM-02; NFR-06. | P0 B BLOCKED |
| DM-05 | BIZ-20; POS-10.01 | FEAT-SE-04 | Skenario transaksi dan cetak pada perangkat asli lulus; kegagalan dicatat. \| CT-02. | P0 B BLOCKED |

### Pemetaan DEMO dan BIZ (kutipan tabel register sumber)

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

## 13. Release readiness and open questions

Observasi 7 Desember rencana, Januari 2027 target bersyarat. Readiness desain, coding, pengujian dan produksi berbeda: desain draft tersedia; coding hanya per task setelah DoR; hasil uji snapshot belum dijalankan; produksi NO-GO sampai bukti scope, SOP, perangkat, migrasi dan UAT lengkap. 507/507 adalah laporan historis PR #59, bukan PASS hari ini. Semua BIZ-01–25 tetap PENDING, termasuk topologi, EDC, HPP, pajak, alokasi, kas dan tanggal. Periksa OBSERVATION-CHECKLIST (NOT OBSERVED). Pengelola harus menyetujui penundaan requirement yang semula dianggap mandatory.

| Konflik | Kondisi | Tindakan |
| --- | --- | --- |
| CF-01 | DEC-001/019, skema role dua nilai vs tiga role target | Pengelola + David: setujui matriks/topologi; migrasi role terpisah, jangan aktifkan STOCK_CREW sebelum disahkan. |
| CF-02 | DEC-020 Supabase kandidat vs arah Sheets/Looker | David: rekonsiliasi register; tidak gunakan Supabase/LAN/remote write di scope awal. |
| CF-03 | DEC-011 Electron kandidat vs desktop sudah ada | Rahmat/Naazmi: catat status implementasi; uji installer/PC sebelum keputusan produksi. |
| CF-04 | Master prompt mencantumkan Express; backend package.json hanya devDependencies, native HTTP loopback existing | Rahmat: pertahankan HTTP Node existing; Express bukan dependensi terbukti; perubahan framework perlu keputusan. |
| CF-05 | AUTHORIZATION lama menyebut admin cetak/shift konflik API; route diperiksa CASHIER untuk open/close/print | David/Rahmat: konservatif owner-only; recheck API_CONTRACT dan service; admin tidak diberi override. |
| CF-06 | HPP/pajak/markup contoh, aturan member, kas dan diskon belum disahkan | Pengelola: BIZ-01–17/25; tidak gunakan angka contoh sebagai SOP. |
| CF-07 | Excel overwrite: ownership check terpisah dari rename | Rahmat: reproduksi fixture, perbaiki publication race, disable penggunaan workbook bersama sampai bukti. |
| CF-08 | Restore uji tersedia; restore operasional dan identitas queue belum terbukti | Rahmat/Naazmi: runbook latihan, rekonsiliasi DB/config/queue sebelum resume. |
| CF-09 | Target November historis vs Januari 2027 bersyarat; subscription end tidak terkonfirmasi | David/pengelola: review scope, fallback dan GO/NO-GO. |
| CF-10 | ROADMAP contoh TASK-V2/PROMPT-V2 dan kolom berbeda dari master prompt | TASKS menggunakan V2-TASK/V2-P sesuai master; pertahankan kolom master plus kolom opsional fase, legacy, gap, versi, tanggal update. Sinkronkan ROADMAP setelah persetujuan. |
| CF-11 | GAP §7 H09 DEFECT statis vs ROADMAP §4 semua historis UNVERIFIED | Gunakan bukti statis GAP; reproduce baru tetap pending, bukan insiden produksi. |
| CF-12 | Inter target vs Segoe UI token aktual | Syafroni: Inter lokal hanya setelah review dan uji; jangan redesign massal. |
| CF-13 | AUTHORIZATION addendum BUG-207 menyatakan tidak ada reset sandi akun lain; UI AccountsPage mempunyai resetAccountPassword | Rahmat: periksa handler dan policy reset; jangan mengaktifkan hak baru dari UI. |
| CF-14 | Sumber lama memakai CONTEXT dan SCOPE/AC; PROJECT-CONTEXT dan register baru masih draft | David: rekonsiliasi AGENTS/DEC/SCOPE/API_CONTRACT, tanpa mengganti histori. |


## 14. References


Sumber lokal dibaca kembali dari file aktual (v0.1.1):

- `PROJECT-CONTEXT.md` (SHA-256 `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f`).
- `REQUIREMENTS.md` (SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740`).
- `FEATURES.md` (SHA-256 `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d`).
- `ROADMAP.md` (SHA-256 `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170`).
- `OBSERVATION-CHECKLIST.md` (SHA-256 `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e`).
- `GAP-ANALYSIS.md` (SHA-256 `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7`).

Dokumen paket desain (versi draft): `DATABASE.md` v0.3.0; `ARCHITECTURE.md` v0.3.0; `AUTHORIZATION.md` v0.3.0; `TASKS.md` v0.3.0; `HANDOVER.md` v0.1.0.

- [AGENTS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).
- [README.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md).
- [docs/product/DECISIONS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).
- [docs/product/PRD.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).
- [docs/architecture/DATABASE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md).
- [docs/architecture/ARCHITECTURE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md).
- [docs/security/AUTHORIZATION.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md).
- [docs/product/TASKS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md).
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint demo; 507/507 dilaporkan, bukan tes baru.


GLOBAL DOCUMENTATION INSTRUCTIONS dan teks terpisah PROMPT 07–12 tidak ditemukan melalui pemeriksaan konteks; master prompt yang dilampirkan menjadi spesifikasi pengganti. ChatPRD template mengembalikan FORBIDDEN, sehingga penyusunan Markdown dilakukan langsung. HEAD diverifikasi via GitHub pada tanggal dokumen; file/simbol terpilih serta seluruh empat file migrasi yang terdaftar diperiksa; bukan audit rekursif atau runtime.

## 15. Revision History

| Versi | Tanggal / sumber | Perubahan |
| --- | --- | --- |
| 0.2.0 | Sumber historis yang dirujuk PRD 0.3.1 | Draft sebelumnya; teks lengkap versi ini tidak diperiksa. |
| 0.3.1 | 11 Nov 2026 | Baseline 14 hari/25 November bersyarat; tunai dan QRIS manual, member/retur/cloud ditunda; POS/AC tetap. |
| 0.4.0 | 3 Des 2026 | Perluasan spesifikasi pascademo; 112 requirement/103 fitur, GWT awal dan crosswalk POS; validasi bisnis tetap pending. |

Versi lama tetap tersedia pada permalink commit di References; tidak dihapus atau ditimpa pada repository.
