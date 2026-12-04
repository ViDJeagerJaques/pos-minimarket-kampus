# PROJECT-CONTEXT — SAM Mart POS

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Document | Project Context |
| Project | SAM Mart POS |
| Version | 0.1.1 |
| Status | DRAFT — review internal dan validasi pengelola |
| Last Updated | 2026-12-03 |
| Document Owner | Project Coordinator |
| Target Location | Root repository, setelah rekonsiliasi dengan `CONTEXT.md` existing |

Klasifikasi informasi yang digunakan dalam dokumen ini:

| Status | Makna |
|---|---|
| `CONFIRMED` | Keputusan yang disepakati tim atau pihak berwenang; ruang lingkup persetujuan harus disebutkan. |
| `PROPOSED` | Rancangan atau usulan yang belum disahkan. |
| `PENDING` | Informasi atau kebijakan yang masih membutuhkan validasi. |
| `VERIFIED` | Informasi yang diperiksa terhadap bukti tertentu; tidak berarti seluruh implementasi telah diuji. |
| `DEFERRED` | Pekerjaan atau fitur yang ditunda. |

Informasi dari arahan koordinator tanggal 3 Desember 2026 disebut sebagai konteks pengguna. Pemeriksaan repository dilakukan secara baca-saja pada branch `master`. Status `ACCEPTED` dalam register existing dipetakan menjadi `CONFIRMED` dalam batas keputusan aslinya; status dokumen register itu sendiri masih draft. Empat dimensi status harus dibedakan: arah pengembangan yang disepakati koordinator (`CONFIRMED` pada tingkat koordinator), keputusan teknis dalam register existing (`ACCEPTED` sesuai cakupannya), persetujuan aturan bisnis oleh pengelola (`PENDING` tanpa bukti), serta status implementasi aktual (`VERIFIED` hanya terhadap bukti yang diperiksa). Persetujuan koordinator atau tim tidak menggantikan persetujuan pengelola, rekonsiliasi register, maupun pengujian implementasi. Jika konteks baru berbeda dengan spesifikasi existing, catat konflik dan minta review sebelum mengubah kode atau keputusan.

## 2. Purpose

Dokumen ini menjadi titik awal bagi anggota tim dan AI coding agent untuk memahami tujuan, sejarah, batas produk, kondisi aplikasi saat ini, arah pengembangan, serta pertanyaan yang belum terjawab. Dokumen ini bukan spesifikasi implementasi, matriks hak akses, hasil audit produksi, ataupun persetujuan go-live.

Sebelum mengerjakan fitur, agent wajib membaca dokumen aktif, memeriksa keputusan terkait, kode, migrasi dan tes, serta mengidentifikasi konflik. Jangan menerjemahkan usulan atau kebutuhan pending menjadi perilaku produksi tanpa persetujuan. Gunakan `AGENTS.md` sebagai pedoman kerja dan `DECISIONS.md` sebagai register keputusan.

## 3. Project Overview

| Atribut | Keterangan |
|---|---|
| Nama aplikasi | SAM Mart POS (nama arah terbaru dari koordinator) |
| Objek implementasi | SAM Mart UMRI, minimarket kampus |
| Tagline referensi | Belanja Kita-Waqaf Kita |
| Repository | https://github.com/ViDJeagerJaques/pos-minimarket-kampus |
| Branch utama | `master` |
| Tim | Empat mahasiswa semester tiga |
| Pendekatan | AI-assisted development (vibe coding), dengan review dan pengujian oleh tim |
| Model operasional awal | Satu PC kasir, dua shift berurutan |
| Arah produk | Aplikasi pengelolaan retail berbasis desktop offline-first dengan monitoring online pelengkap |

Nama dan identitas SAM Mart berasal dari konteks pengguna; nama paket existing belum otomatis berubah. Repository dan merge PR #59 telah diperiksa. Aplikasi belum dinyatakan siap produksi.

## 4. Business Background

Menurut konteks pengguna, SAM Mart menggunakan Ritelteam POS. Dokumen konteks awal mencatat bahwa langganan aplikasi lama dilaporkan berakhir pada Desember 2026, tetapi tanggal tepatnya belum dikonfirmasi. Tim mengembangkan alternatif mandiri agar dapat mengurangi ketergantungan biaya langganan, menyesuaikan alur kerja dengan kebutuhan toko, dan mempertahankan kendali atas data serta pengembangan aplikasi.

Kebutuhan berkembang dari transaksi dan persediaan menuju pengelolaan supplier, membership, keuangan, dan pemantauan oleh pengelola. Observasi aplikasi lama diperlukan untuk memahami prosedur yang benar-benar digunakan, bukan sekadar meniru nama menu atau tampilan.

## 5. Project History

| Periode | Perkembangan | Dasar/status |
|---|---|---|
| Awal November 2026 | Identifikasi kebutuhan pengganti aplikasi lama, pembentukan tim, penyusunan MVP, PRD, arsitektur, database, otorisasi dan tugas; penetapan offline-first serta penggunaan AI coding agent. | Konteks pengguna; dokumen awal repository mendukung arah ini. |
| Pertengahan–akhir November | Pengembangan Electron, React, Node.js, SQLite, modul Admin dan Kasir, spreadsheet, backup/restore, redesign, isolasi sandbox dan perbaikan hasil review. | Konteks pengguna; dokumentasi dan PR #59 mendukung sebagian besar arah dan perubahan, bukan bukti pengujian ulang semua fitur. |
| 28 November | Demo kepada pengelola SAM Mart dilaporkan berjalan lancar; muncul kebutuhan tambahan di luar MVP. | Laporan pengguna; notulen dan persetujuan pengelola belum diperiksa. |
| 30 November | PR #59 digabung ke master pada 03:44:55 UTC; eksperimen LAN tidak dilanjutkan karena kendala implementasi dan konfigurasi. | Merge `VERIFIED`; penghentian LAN berdasarkan konteks pengguna. |
| 1–3 Desember | Pembahasan kebutuhan tambahan, tiga role desktop, monitoring online, menu dan roadmap; observasi Ritelteam tertunda beberapa kali. | Konteks pengguna. |
| 7 Desember | Rencana sementara observasi Ritelteam POS. | `PROPOSED`; belum dilaksanakan pada tanggal dokumen. |
| Januari 2027 | Target sementara go-live pengganti aplikasi lama. | `PROPOSED`; bergantung pada kesiapan dan persetujuan pengelola. |

Koordinator melaporkan pernah menghubungkan Google Sheets berisi data penjualan percobaan ke Looker Studio dan berhasil menampilkan agregasi penjualan. Ini merupakan proof of concept awal; tanggal spesifik tidak dicatat dan prototype tidak diperiksa ulang. Dashboard produksi, cakupan data keuangan, keamanan akses, dan reliabilitas sinkronisasi belum diuji secara lengkap.

Checkpoint PR #59: `feat: redesign POS application and spreadsheet integration for demo release`, merge commit `a30b184f8a4eedf10ba465530d3f3e62a089d5a7`. PR mencatat hasil regresi terakhir 216 backend, 283 frontend, dan 8 desktop (507/507 PASS), serta instalasi sandbox Windows. Angka tersebut merupakan laporan historis pada PR, bukan hasil tes yang dijalankan saat penyusunan dokumen. PR membatasi kesiapan pada DEMO dan menyatakan NO-GO produksi. Tidak ada dasar untuk menyimpulkan seluruh bug telah selesai. Target cutover November dalam dokumen lama adalah riwayat rencana, bukan jadwal aktif.

## 6. Team and Responsibilities

| Anggota | Tanggung jawab utama |
|---|---|
| David | Koordinasi proyek, analisis kebutuhan, database dan review integrasi. |
| Syafroni | Frontend dan implementasi UI/UX. |
| Rahmat | Backend dan integrasi aplikasi. |
| Naazmi | Quality assurance, dokumentasi dan pengujian integrasi. |

Koordinator menyelaraskan kebutuhan dan keputusan; pemilik komponen meninjau perubahan lintas modul. Setiap anggota bertanggung jawab atas bukti pengujian pekerjaannya. Pengelola SAM Mart memvalidasi aturan bisnis dan kesiapan penggunaan operasional.

## 7. Current System Baseline

| Komponen | Baseline existing / bukti |
|---|---|
| Desktop | Electron untuk Windows; konfigurasi installer sandbox tersedia di repository. |
| Frontend | React; baseline desain React/Vite/TypeScript. |
| Backend | Node.js; baseline desain Express lokal. |
| Database | SQLite lokal sebagai sumber data operasional utama. |
| Arsitektur | Offline-first; keputusan tim existing DEC-003/004. |
| Version control | Git dan GitHub; master sebagai branch utama. |
| Operasional awal | Satu PC kasir dan dua shift berurutan. |
| Lingkungan pengujian | Sandbox dengan identitas paket dan output terpisah; `id.kampus.pos.sandbox`, `dist-electron-sandbox/` terlihat di konfigurasi. |
| Role existing | `ADMIN` dan `CASHIER` pada spesifikasi dan skema baseline; role ketiga belum dianggap tersedia. |
| Pembayaran | Tunai dan QRIS manual sebagai baseline MVP. QRIS manual memerlukan pemeriksaan keberhasilan dan nominal pada kanal merchant resmi, bukan integrasi otomatis bank. |
| Spreadsheet | PR #59 mencatat Excel lokal, konfigurasi dan sinkronisasi Google Sheets untuk demo, serta ekspor laporan. |
| Fitur lain | PR mencatat redesign Admin/Kasir/Login, laporan penjualan/stok/pembayaran, perbaikan akun dan riwayat struk; backup/restore tercakup dalam baseline produk. |

Satu PC kasir adalah baseline operasional awal, bukan penetapan jumlah perangkat untuk semua role. Tiga role desktop tidak berarti tiga perangkat yang terhubung. Belum diketahui apakah Admin dan Kru Stok memakai PC yang sama, perangkat terpisah, atau pola lain. Validasi topologi perangkat sebelum implementasi yang bergantung padanya; LAN, distributed database dan multi-PC synchronization tidak ditetapkan sebagai keputusan baru.

Pemeriksaan ini memverifikasi keberadaan dokumentasi, konfigurasi dan laporan perubahan; tidak mencakup eksekusi aplikasi, audit menyeluruh source code, pemeriksaan database operasional, atau uji perangkat toko. Status produksi setiap fitur tetap perlu verifikasi.

## 8. Development Objectives

- Mengurangi ketergantungan pada biaya langganan aplikasi kasir dengan target layanan perangkat lunak Rp0 dalam batas layanan gratis.
- Menyediakan alur kerja yang sesuai dengan kebutuhan SAM Mart dan menjaga transaksi lokal saat internet terputus.
- Menjaga akurasi penjualan, pembayaran, persediaan dan riwayat perubahan.
- Mendukung pengelolaan barang, supplier, penerimaan, membership, piutang dan keuangan operasional sesuai aturan yang disetujui.
- Menyediakan monitoring online terpisah dari jalur transaksi lokal.
- Menyiapkan migrasi, pemulihan data, dokumentasi dan pengujian yang memungkinkan tim menyerahkan aplikasi secara bertanggung jawab.

## 9. Project Scope

Sepuluh modul berikut adalah cakupan target pengembangan, bukan daftar fitur yang seluruhnya telah tersedia. Detail dan prioritas ditetapkan dalam `FEATURES.md`, `REQUIREMENTS.md` dan PRD yang telah direkonsiliasi.

| Modul | Tujuan | Posisi terhadap baseline |
|---|---|---|
| Dashboard | Menampilkan ringkasan aktivitas dan kondisi operasional sesuai role. | Pengembangan baseline dashboard minimum. |
| Manajemen Barang | Memelihara master barang, barcode, harga, kategori dan satuan. | Master data existing; satuan/varian dan harga lanjutan pending. |
| Supplier dan Penerimaan | Mengelola supplier, penerimaan, dokumen pembelian serta keterkaitan persediaan. | Penerimaan existing dilaporkan; proses dan dokumen lanjutan pending. |
| Inventaris | Melacak saldo, mutasi, koreksi dan stock opname. | Stok/koreksi baseline; stock opname dan konversi perlu validasi. |
| Kasir dan Pembayaran | Menjalankan shift, penjualan, pembayaran, struk dan rekap, termasuk target pencatatan pembayaran kartu melalui EDC. | Core MVP; EDC adalah target pengembangan, bukan fitur existing terverifikasi; SOP masih pending. |
| Membership | Mengelola member, alokasi belanja dan piutang sesuai kebijakan. | Target baru; sebelumnya ditunda dalam MVP. |
| Keuangan Operasional | Mencatat arus kas operasional, setoran, pembayaran supplier dan kewajiban relevan. | Target perluasan; bukan klaim sistem akuntansi lengkap. |
| Laporan | Menyajikan penjualan, stok, pembelian, pembayaran dan informasi manajemen. | Laporan baseline; perluasan format dan cakupan pending. |
| Pengaturan dan Keamanan | Mengelola akun, izin, konfigurasi, audit, backup dan restore. | Baseline dua role; penambahan role perlu migrasi dan review. |
| Monitoring Online | Menyediakan laporan read-only bagi Manajer dan Owner. | Target; Sheets demo bukan bukti Looker Studio telah aktif. |

Di luar cakupan awal monitoring: remote approval, akses LAN, pembukaan backend/SQLite ke internet, dan custom dashboard jika Looker Studio mencukupi. Perluasan menjadi produk retail tidak secara otomatis mengaktifkan fitur yang ditunda pada MVP lama.

## 10. User Roles and Platforms

| Role/profil | Platform | Tanggung jawab target |
|---|---|---|
| Admin | Desktop | Pengelolaan operasional sesuai izin yang ditetapkan. |
| Kasir | Desktop | Transaksi, pembayaran dan aktivitas shift. |
| Kru Stok | Desktop | Penerimaan barang dan pengelolaan persediaan sesuai kewenangan. |
| Manajer | Online | Monitoring keuangan dan operasional terperinci, read-only. |
| Owner | Online | Monitoring ringkasan performa bisnis, read-only. |

Tiga role desktop dan dua profil monitoring online merupakan arah yang telah disepakati koordinator (`CONFIRMED` pada tingkat arah pengembangan), belum direkonsiliasi formal dengan register existing dan bukan implementasi terverifikasi. Satu PC kasir tetap baseline awal; tiga role tidak berarti tiga perangkat terhubung. Pola penggunaan PC oleh Admin dan Kru Stok (bersama, terpisah, atau lainnya) masih `PENDING` dan topologi wajib divalidasi sebelum implementasi. `STOCK_CREW` hanya usulan identifier. Manajer dan Owner merupakan profil monitoring online terpisah, bukan dua role desktop tambahan. Perbedaan tingkat detail, akses data dan identitas online perlu dituangkan dalam `AUTHORIZATION.md`. Read-only tidak berarti setiap pengguna dapat melihat semua data. Persetujuan jarak jauh berada di luar cakupan awal. Hak akses existing `ADMIN` dan `CASHIER` tetap berlaku sampai perubahan disetujui, diimplementasikan dan diuji.

## 11. Technical Direction

Pertahankan Electron, React, Node.js dan SQLite sebagai baseline yang dilaporkan. SQLite lokal menjadi sumber kebenaran transaksi; akses internet tidak boleh menjadi prasyarat login lokal, transaksi, stok dan pengelolaan shift. Gangguan aplikasi atau logout tidak boleh otomatis menutup shift yang tersimpan. Penjualan, pembayaran dan mutasi stok yang terkait harus konsisten dan atomik. Retry harus aman dari transaksi ganda; cetak struk dilakukan setelah commit dan kegagalan cetak tidak membatalkan transaksi yang sudah tersimpan.

Pencatatan pembayaran kartu melalui EDC ditargetkan berdasarkan hasil transaksi pada perangkat EDC, berbeda dari integrasi otomatis melalui API perbankan. Integrasi otomatis perbankan tidak termasuk keputusan cakupan saat ini. Prosedur verifikasi hasil, pencatatan, kegagalan dan rekonsiliasi EDC perlu divalidasi pengelola sebelum implementasi operasional.

Perluasan model data, role, satuan, membership dan keuangan harus didesain melalui migrasi yang ditinjau dan diuji, bukan penambahan kolom ad hoc. Pertahankan riwayat transaksi dan strategi pemulihan. Detail kontrak, skema, identitas sinkronisasi, retry, serta pemilihan mekanisme IPC/loopback mengikuti dokumen teknis aktif dan review tim. Usulan Supabase pada dokumen lama tidak menjadi arah monitoring saat ini; perubahan keputusan perlu dicatat tanpa menghapus riwayat.

## 12. Online Monitoring Strategy

Arsitektur target satu arah:

`SAM Mart POS Desktop → SQLite lokal → sinkronisasi Google Sheets → Looker Studio → Manajer dan Owner`

Google Sheets menjadi sumber data laporan online, bukan database transaksi utama. Looker Studio merupakan solusi monitoring awal yang disepakati koordinator; implementasi produksi belum diverifikasi. Menurut laporan koordinator, prototype Google Sheets–Looker Studio telah menampilkan agregasi penjualan percobaan sebagai proof of concept. Prototype tidak diperiksa ulang; dashboard produksi, cakupan data keuangan, keamanan akses dan reliabilitas sinkronisasi belum diuji secara lengkap. Laporan menampilkan waktu sinkronisasi terakhir sehingga pengguna dapat membedakan data terkini dan tertunda. Kegagalan sinkronisasi tidak boleh memblokir transaksi lokal; desain antrean, retry, pencegahan duplikasi dan rekonsiliasi perlu diuji. Jangan membuka backend atau SQLite langsung ke internet, dan jangan memakai LAN sebagai solusi monitoring cakupan ini.

Akses laporan harus dibatasi pada pengguna berwenang, dengan cakupan data sesuai profil Manajer dan Owner. Hindari publikasi data sensitif yang tidak diperlukan. Evaluasi kuota gratis, batas ukuran, retensi, keterlambatan dan mekanisme pemulihan sebelum penggunaan operasional. Integrasi Google Sheets existing masih mempunyai batasan demo, termasuk pengiriman transaksi baru dan namespace per database; migrasi atau pengiriman histori tidak boleh diasumsikan otomatis.

| Integrasi | Status/arah |
|---|---|
| Google Sheets | Existing demo dilaporkan dalam PR #59; produksi dan cakupan data perlu review. |
| Looker Studio | `CONFIRMED` sebagai arah monitoring awal oleh koordinator; rekonsiliasi formal dan validasi operasional masih pending. Prototype dilaporkan, bukan implementasi produksi terverifikasi. |
| Google Apps Script Web App | `DEFERRED`; alternatif custom dashboard bila Looker Studio tidak memenuhi kebutuhan atau terdapat alasan bisnis jelas. |
| Telegram Bot | `PROPOSED`; notifikasi operasional, bukan jalur transaksi. |
| Google Drive | `PROPOSED`; penyimpanan backup terenkripsi, terpisah dari sinkronisasi laporan. |

Jangan mencantumkan token, sandi, webhook aktif atau kredensial. Backup harus dapat dipulihkan secara independen dari sinkronisasi laporan.

## 13. UI/UX Principles

Pertahankan redesign existing sebagai fondasi: modern minimalist enterprise, hijau-putih, tipografi Inter, tabel bersih, navigasi sederhana, indikator status konsisten, dan penggunaan kembali komponen yang tersedia. Utamakan kecepatan serta kemudahan kerja kasir. Sesuaikan navigasi dan tampilan dengan role tanpa mengandalkan penyembunyian menu sebagai kontrol keamanan. Jangan melakukan redesign menyeluruh tanpa kebutuhan fungsional. Standar visual dan susunan menu didokumentasikan di `FEATURES.md`; tidak diperlukan dokumen UI/UX terpisah.

## 14. Security and Development Principles

- Isolasi sandbox dari operasional: identitas aplikasi, database, konfigurasi dan tujuan sinkronisasi harus terpisah. Gunakan data sintetis untuk pengujian.
- Validasi autentikasi, izin dan kepemilikan objek pada backend; gunakan prinsip deny by default dan least privilege.
- Catat pelaku, waktu dan alasan perubahan penting. Jangan mengedit atau menghapus histori transaksi secara langsung untuk memperbaiki kesalahan.
- Jangan menyimpan kredensial pada repository, log, frontend atau installer. Periksa izin file dan konfigurasi pada Windows.
- Uji backup dan restore, termasuk penolakan backup rusak; uji migrasi pada salinan data dan siapkan pemulihan sebelum perubahan operasional.
- Gunakan PR kecil dan fokus; petakan perubahan ke requirement, keputusan dan kriteria penerimaan. Review perubahan skema, izin dan transaksi bersama pemilik komponen.
- Fitur baru dinyatakan selesai setelah bukti uji dan review tersedia, bukan sekadar kode selesai dibuat.

Detail kontrol teknis berada dalam `ARCHITECTURE.md`, `DATABASE.md`, `AUTHORIZATION.md` dan aturan kerja `AGENTS.md`.

## 15. Constraints

- Tim empat mahasiswa; kapasitas pengembangan, pengujian dan dukungan harus realistis.
- Satu PC kasir menjadi baseline awal. Tiga role desktop tidak berarti tiga perangkat terhubung; penggunaan PC yang sama, perangkat terpisah, atau pola lain oleh Admin dan Kru Stok belum dikonfirmasi. Validasi topologi sebelum implementasi. LAN, distributed database dan multi-PC synchronization bukan keputusan baru atau asumsi implementasi.
- Target biaya langganan perangkat lunak Rp0 hanya berlaku dalam kuota dan ketentuan layanan gratis. Biaya hardware, internet, listrik, media backup, pemeliharaan dan kebutuhan operasional lain tidak termasuk.
- Operasional tidak boleh bergantung pada koneksi internet atau ketersediaan layanan cloud.
- Spesifikasi PC, kompatibilitas periferal, format ekspor sistem lama dan SOP bisnis belum tervalidasi secara lengkap.
- Januari 2027 adalah target sementara, bukan tenggat yang dijamin. Jadwal harus mengikuti audit, estimasi, UAT dan persetujuan pengelola.

## 16. Confirmed Decisions

| Keputusan | Dasar dan batas persetujuan |
|---|---|
| Satu aplikasi, dua role awal | `CONFIRMED` internal existing DEC-001; tidak mencakup persetujuan role ketiga. |
| Satu PC kasir untuk MVP | DEC-002; perlu review bila kebutuhan lapangan berubah. |
| Offline-first, SQLite lokal | DEC-003/004; transaksi tidak bergantung internet. |
| Target distribusi desktop Windows | DEC-005; Electron terlihat dalam konfigurasi repository. |
| Shift tidak otomatis tutup saat gangguan sesi/aplikasi | DEC-006. |
| Konsistensi penjualan dan mutasi stok | DEC-007. |
| Satu repository dan target biaya perangkat lunak Rp0 | DEC-008. |
| QRIS manual | Keputusan internal DEC-016, 11 November; SOP merchant belum otomatis tervalidasi. |

### Arah pengembangan yang disepakati koordinator

| Arah | Status dan batas |
|---|---|
| Tiga role desktop: Admin, Kasir, Kru Stok | `CONFIRMED` pada tingkat koordinator; bukan implementasi terverifikasi. |
| Dua profil online: Manajer dan Owner | `CONFIRMED` pada tingkat koordinator; read-only. |
| Looker Studio sebagai monitoring awal | `CONFIRMED` pada tingkat koordinator; prototype dilaporkan, produksi belum diverifikasi. |
| Penghentian eksperimen LAN | `CONFIRMED` pada tingkat koordinator untuk cakupan saat ini. |
| Target biaya layanan perangkat lunak Rp0 | `CONFIRMED` pada tingkat koordinator; sejalan dengan DEC-008 dalam batas layanan gratis. |
| Penggunaan kembali desain existing | `CONFIRMED` pada tingkat koordinator; perubahan fungsional tetap dimungkinkan. |

Seluruh arah tersebut memerlukan rekonsiliasi formal dengan `DECISIONS.md` dan validasi pengelola jika terkait operasional. Persetujuan formal tim di luar arahan koordinator belum dibuktikan. Keputusan teknis existing pada tabel sebelumnya tetap berlaku sesuai cakupannya sampai direvisi secara resmi. Persetujuan aturan bisnis dan status implementasi aktual merupakan dimensi terpisah; tidak satu pun arah baru otomatis berstatus `VERIFIED` sebagai implementasi.

## 17. Proposed Decisions and Assumptions

| Item | Status dan tindakan |
|---|---|
| Identitas SAM Mart POS dan perluasan 10 modul | `PROPOSED`; review identitas produk dan scope sebelum mengganti metadata paket atau kode. |
| Rincian implementasi tiga role desktop dan dua profil online | Arah `CONFIRMED` oleh koordinator; desain teknis `PROPOSED`, selesaikan konflik dengan baseline dua role dan DEC-019. |
| `STOCK_CREW` | `PROPOSED`; identifier sementara, bukan kontrak database/API. |
| Desain teknis monitoring Sheets–Looker Studio | Arah `CONFIRMED` oleh koordinator; desain produksi `PROPOSED`, validasi akses, data, kuota dan konfigurasi; rekonsiliasi opsi Supabase lama. |
| Apps Script custom dashboard | `DEFERRED`; evaluasi hanya jika ada gap kebutuhan. |
| Telegram Bot dan Drive backup terenkripsi | `PROPOSED`; desain dan review keamanan terlebih dahulu. |
| Remote approval | `DEFERRED` dari monitoring awal; kebutuhan bisnis masih `PENDING`. |
| Observasi 7 Desember dan go-live Januari | `PROPOSED`; tanggal harus dikonfirmasi dan tidak dianggap telah terlaksana. |

Asumsi kerja: satu PC kasir dan dua shift merupakan baseline awal; penggunaan perangkat oleh Admin dan Kru Stok belum ditentukan; pengelola tersedia untuk validasi. Jika asumsi berubah, analisis dampak terhadap arsitektur, hak akses dan jadwal sebelum implementasi. Jangan menetapkan HPP, pajak, kredit atau membership dari asumsi agent.

## 18. Pending Business Requirements

Semua butir berikut berstatus `PENDING`; tidak ditemukan bukti persetujuan pengelola dalam pemeriksaan ini. Pembagian topik review berikut merupakan usulan koordinasi, bukan penugasan final.

| ID | Hal yang harus divalidasi | Fokus review |
|---|---|---|
| BIZ-01 | Konversi stok PCS, dus dan paket | Satuan dasar, rasio dan pembulatan. |
| BIZ-02 | Barcode setiap satuan atau varian | Identitas dan cara pemindaian. |
| BIZ-03 | Produk paket vs varian penjualan | Relasi produk dan dampak pengurangan stok. |
| BIZ-04 | Formula HPP | Metode dan waktu perubahan biaya; belum dipilih. |
| BIZ-05 | Formula markup dan margin | Definisi dan aturan pembulatan. |
| BIZ-06 | PPN | Status perpajakan SAM Mart dan ketentuan yang berlaku; jangan menetapkan tarif tanpa validasi. |
| BIZ-07 | Kewenangan diskon | Role, batas dan persetujuan. |
| BIZ-08 | Prosedur penerimaan | Pemeriksaan barang, selisih, dan pencatatan. |
| BIZ-09 | Persetujuan pembayaran supplier dari kasir | Otorisasi, bukti dan dampak setoran. |
| BIZ-10 | Faktur pembelian dan faktur pajak | Format, lokasi, akses dan retensi. |
| BIZ-11 | Stock opname | Jadwal, pembekuan stok, selisih dan persetujuan. |
| BIZ-12 | Batas kredit member | Kelayakan, limit, dan pengendalian. |
| BIZ-13 | Alokasi belanja bulanan | Besaran, waktu dan sumber alokasi. |
| BIZ-14 | Sisa alokasi pergantian bulan | Kebijakan carry-over atau reset. |
| BIZ-15 | Pelunasan piutang dan potongan gaji | Prosedur, bukti dan rekonsiliasi. |
| BIZ-16 | Pemisahan alokasi dan piutang | Definisi saldo dan transaksi; jangan menyamakan keduanya. |
| BIZ-17 | Laporan dan struk setoran akhir shift | Format, klasifikasi pembayaran, modal/selisih. |
| BIZ-18 | Ekspor Ritelteam POS | Format, cakupan, kolom dan akses. |
| BIZ-19 | Migrasi data | Pemetaan, saldo awal, validasi dan rollback. |
| BIZ-20 | Printer, scanner, cash drawer dan PC | Model, driver, spesifikasi dan uji fisik. |
| BIZ-21 | Hak akses setiap pengguna | Role, ownership dan pemisahan tugas. |
| BIZ-22 | Persetujuan jarak jauh | Kebutuhan dan otoritas; di luar monitoring awal. |
| BIZ-23 | Tanggal go-live resmi | Persetujuan pengelola setelah seluruh gate terpenuhi. |
| BIZ-24 | Topologi perangkat desktop | Satu PC kasir adalah baseline; tiga role tidak berarti tiga perangkat terhubung. Konfirmasi apakah Admin dan Kru Stok menggunakan PC yang sama, terpisah atau pola lain sebelum implementasi; tidak menetapkan LAN, distributed database atau multi-PC synchronization. |
| BIZ-25 | Pembayaran kartu melalui EDC | Validasi SOP pemeriksaan hasil, nominal, bukti, kegagalan, pencatatan dan rekonsiliasi; bukan integrasi API bank otomatis. |

Tambahan dari dokumen existing yang tetap terbuka: tanggal akhir langganan, SOP QRIS merchant, aturan retur/refund/void, kebijakan stok negatif, penggunaan PC, pengambilalihan shift dan pemulihan akun. Daftar ini bukan pengganti observasi. Catat jawaban, pihak yang mengonfirmasi, tanggal, dan bukti dalam dokumen kebutuhan terkait.

## 19. Project Roadmap Overview

| Fase | Fokus | Keluaran/gate ringkas |
|---|---|---|
| 00 | Persiapan dan analisis kebutuhan | Observasi, kebutuhan dan gap awal. |
| 01 | Stabilisasi aplikasi existing | Audit, prioritas temuan dan regresi core. |
| 02 | Perancangan sistem | Scope, PRD, role, arsitektur dan migrasi diselaraskan. |
| 03 | Master data dan pengaturan harga | Aturan barang, satuan dan harga tervalidasi. |
| 04 | Supplier dan inventaris | Penerimaan, mutasi dan stock opname sesuai SOP. |
| 05 | Kasir dan pembayaran | Checkout, shift, struk dan pembayaran diuji. |
| 06 | Membership dan piutang | Kebijakan disahkan dan saldo dapat direkonsiliasi. |
| 07 | Keuangan dan setoran kasir | Pencatatan operasional dan rekap sesuai SOP. |
| 08 | Dashboard dan integrasi online | Monitoring read-only, akses dan sinkronisasi diuji. |
| 09 | Migrasi, UAT dan go-live | Migrasi tervalidasi, uji perangkat, keputusan GO/NO-GO. |
| 10 | Pemeliharaan dan pengembangan lanjutan | Dukungan, pemulihan, evaluasi dan backlog. |

Urutan dan gate merupakan gambaran arah, bukan status penyelesaian atau durasi yang dijamin. `ROADMAP.md` merinci dependensi dan estimasi setelah audit.

## 20. Documentation Ecosystem

| No. | Dokumen | Fungsi |
|---|---|---|
| 01 | `PROJECT-CONTEXT.md` | Konteks utama proyek. |
| 02 | `REQUIREMENTS.md` | Kebutuhan pengguna dan hasil demo. |
| 03 | `FEATURES.md` | Fitur, menu dan standar UI/UX. |
| 04 | `ROADMAP.md` | Tahapan dan gate pengembangan. |
| 05 | `OBSERVATION-CHECKLIST.md` | Panduan observasi sistem lama. |
| 06 | `GAP-ANALYSIS.md` | Analisis kesenjangan fitur. |
| 07 | `PRD.md` | Spesifikasi produk dan kriteria penerimaan. |
| 08 | `DATABASE.md` | Database dan ERD. |
| 09 | `ARCHITECTURE.md` | Arsitektur teknis. |
| 10 | `AUTHORIZATION.md` | Hak akses dan ownership. |
| 11 | `TASKS.md` | Pembagian pekerjaan dan dependensi. |
| 12 | `HANDOVER.md` | Transfer pengetahuan proyek. |

Dua belas dokumen adalah paket utama pengembangan berikutnya, bukan perintah menghapus dokumentasi existing. `AGENTS.md` dan `DECISIONS.md` tetap dipertahankan; dokumen teknis/operasional pendukung tetap berlaku sesuai cakupannya. Lokasi dokumen existing seperti `docs/product/PRD.md` dipertahankan kecuali ada keputusan perubahan struktur.

Strategi rekonsiliasi yang diusulkan:

1. Bandingkan `CONTEXT.md` v0.1.0 dengan draft ini, pertahankan notulen, keputusan awal dan pertanyaan yang masih relevan.
2. Catat konflik (dua vs tiga role, Supabase vs Sheets/Looker Studio, scope member dan keuangan, jadwal November vs Januari, status Electron dan integrasi).
3. Minta review koordinator dan pemilik komponen; konfirmasi aturan bisnis kepada pengelola.
4. Perbarui register keputusan, PRD dan dokumen terdampak secara terkoordinasi setelah persetujuan. Pertahankan ID requirement/decision existing agar riwayat tidak hilang.
5. Usulkan `PROJECT-CONTEXT.md` sebagai sumber konteks tunggal setelah disetujui. Jadikan `CONTEXT.md` rujukan historis atau pointer hanya melalui perubahan yang disetujui; perbarui referensi di `AGENTS.md` dan README. Sebelum itu, kedua dokumen tidak boleh dianggap saling menggantikan secara otomatis.

## 21. Risks and Dependencies

| Risiko/dependensi | Respons yang diperlukan |
|---|---|
| Observasi sistem lama tertunda dan aturan bisnis belum lengkap | Prioritaskan observasi dan validasi; tahan fitur yang bergantung pada SOP belum jelas. |
| Scope bertambah sementara kapasitas tim terbatas | Prioritaskan core, pecah tugas, gunakan gate dan estimasi setelah audit. |
| Perubahan role/skema merusak kompatibilitas | Review RBAC, migrasi, backup, rollback dan regresi. |
| Data ekspor lama tidak lengkap atau format berbeda | Uji impor pada salinan, cocokkan saldo dan laporan, dokumentasikan pengecualian. |
| Periferal atau PC tidak kompatibel | Uji installer, printer, scanner, cash drawer, restart dan transaksi offline pada perangkat tujuan. |
| Internet/kuota/cloud gagal | Pertahankan transaksi lokal; uji antrean, retry, rekonsiliasi dan indikator data stale. |
| Kebocoran data atau pencampuran sandbox | Isolasi konfigurasi dan tujuan sinkronisasi; review ACL, akses laporan dan backup. |
| Temuan historis PR #59 | Verifikasi ulang sebelum rilis: formatter Sheets belum dideploy, endpoint konfigurasi non-sandbox, pengujian Excel/putus internet, performa bundle, distribusi receiver, namespace, ACL Windows, presisi timestamp, serta risiko race saat penggantian file Excel. Jangan menganggap statusnya tetap terbuka atau sudah selesai tanpa pemeriksaan terbaru. |
| Dokumentasi tidak konsisten | Rekonsiliasi versi, catat keputusan dan perbarui referensi sebelum coding terkait. |
| Target go-live tidak tercapai | Gunakan keputusan GO/NO-GO berdasarkan bukti dan persetujuan, bukan tanggal semata. |

## 22. Success Criteria

Kriteria berikut adalah gate penerimaan yang diusulkan; bukan klaim kelulusan saat ini.

- Kebutuhan utama dan SOP disepakati pengelola, dengan scope rilis yang jelas.
- Seluruh requirement wajib dalam scope rilis telah diimplementasikan, diuji dan diterima berdasarkan acceptance criteria yang disetujui.
- Kebutuhan yang belum selesai atau ditunda dicatat secara eksplisit dan mendapat persetujuan pihak terkait.
- Membership, supplier, multi-satuan, split payment, stock opname dan keuangan wajib memenuhi aturan bisnis yang telah divalidasi apabila termasuk scope rilis; fitur tambahan ini tidak otomatis menjadi syarat go-live sebelum scope disepakati.
- Login, checkout tunai/QRIS manual sesuai SOP, shift, stok, struk dan laporan berjalan pada perangkat tujuan; transaksi lokal tetap berfungsi saat internet terputus.
- Tidak ada transaksi ganda pada retry atau pemulihan; pembayaran, penjualan dan mutasi stok dapat direkonsiliasi; kegagalan cetak tidak mengubah transaksi tersimpan.
- Role desktop yang dirilis telah diuji dari UI dan backend, termasuk penolakan akses tanpa izin. Apabila termasuk scope rilis, profil monitoring hanya membaca data yang diperbolehkan.
- Apabila monitoring online termasuk scope rilis, sinkronisasi laporan menampilkan waktu terakhir, dapat pulih dari gangguan tanpa menghambat kasir, dan tidak mencampur data sandbox dengan operasional.
- Migrasi data tervalidasi, backup/restore diuji, prosedur rollback tersedia, dan temuan yang menghalangi produksi ditutup dengan bukti.
- Pengujian perangkat keras dan UAT berhasil, dokumentasi serta handover tersedia, dan pengelola memberikan persetujuan go-live.

## 23. References

Sumber yang diperiksa pada 3 Desember 2026, termasuk pemeriksaan ulang referensi pada revisi v0.1.1:

- Snapshot dokumentasi: HEAD `master` yang diperiksa pada revisi adalah [`a30b184f8a4eedf10ba465530d3f3e62a089d5a7`](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/commit/a30b184f8a4eedf10ba465530d3f3e62a089d5a7). Dua belas file referensi di bawah berhasil diambil ulang menggunakan commit tersebut dan blob SHA masing-masing cocok dengan pemeriksaan sebelumnya.
- Checkpoint historis merge PR #59: `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` (30 November 2026). Nilainya kebetulan sama dengan HEAD yang diperiksa; peran keduanya berbeda. Pemeriksaan HEAD ini tidak menyatakan seluruh kode telah diaudit atau diuji.
- Arahan revisi v0.1.1 (3 Desember 2026): klarifikasi koordinator tentang topologi, klasifikasi keputusan, prototype Looker Studio, EDC dan kriteria penerimaan.

- Arahan pengguna, `PROMPT 01 — PROJECT-CONTEXT.md` (lampiran percakapan, 3 Desember 2026): konteks SAM Mart, demo, arah produk, jadwal dan kebutuhan pending.
- [CONTEXT.md v0.1.0](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/CONTEXT.md): konteks dan notulen awal.
- [AGENTS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md): pedoman agent dan prioritas sumber.
- [README.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md): baseline dan batas kesiapan proyek.
- [PRD.md v0.3.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md): scope MVP dan kriteria penerimaan.
- [DECISIONS.md v0.2.3](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md): keputusan existing.
- [TASKS.md v0.2.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md): rencana historis, bukan progres aktual.
- [ARCHITECTURE.md v0.2.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md): baseline desain.
- [DATABASE.md v0.2.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md): desain skema baseline.
- [AUTHORIZATION.md v0.2.0](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md): RBAC existing.
- [GOOGLE_SHEETS_DEMO.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/GOOGLE_SHEETS_DEMO.md): batas konfigurasi demo.
- [desktop/builder-sandbox.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/builder-sandbox.json) dan [desktop/package.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/package.json): konfigurasi desktop/sandbox.
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59): metadata merge, ringkasan perubahan, laporan tes dan batasan demo.

Keterbatasan: pembacaan repository berfokus pada dokumen dan konfigurasi terkait serta metadata PR #59; sebagian isi panjang ditinjau melalui cuplikan dan ekstraksi relevan. `SANDBOX.md` pada root tidak ditemukan (404); bukti sandbox menggunakan konfigurasi desktop dan PR. Tidak dilakukan audit penuh source code, pemeriksaan histori setelah checkpoint secara menyeluruh, eksekusi tes, observasi Ritelteam, ataupun pemeriksaan notulen asli dan persetujuan pengelola. Referensi file menggunakan permalink snapshot commit; periksa versi aktif sebelum coding. Prototype Looker Studio tidak diakses atau diperiksa ulang.

## 24. Revision History

| Versi | Tanggal | Perubahan | Status |
|---|---|---|---|
| 0.1.0 | 2026-12-03 | Draft konteks SAM Mart POS berdasarkan arahan koordinator dan pemeriksaan dokumentasi existing; mencatat arah pengembangan, konflik, kebutuhan pending dan gate kesiapan. | DRAFT |
| 0.1.1 | 2026-12-03 | Klarifikasi topologi perangkat dan tingkat keputusan; catat prototype Looker Studio dan target EDC; pin referensi ke snapshot commit; perjelas gate penerimaan berdasarkan scope rilis. | DRAFT — review internal dan validasi pengelola |

Review berikutnya: koordinator memeriksa klasifikasi keputusan, hasil demo, jadwal observasi, dan strategi rekonsiliasi; tim teknis memeriksa konflik spesifikasi serta status temuan PR; pengelola memvalidasi aturan bisnis dan tanggal go-live. Tidak ada perubahan repository yang dilakukan dalam penyusunan draft ini.
