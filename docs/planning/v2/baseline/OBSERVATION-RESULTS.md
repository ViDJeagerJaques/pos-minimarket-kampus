# OBSERVATION-RESULTS — SAM Mart POS V2

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Versi | 0.1.1 |
| Status | DRAFT — CONSOLIDATED OBSERVATION, PENDING REVIEW |
| Tanggal konsolidasi | 8 Desember 2026 |
| Work package | V2-WP-002 |
| Objek | SAM Mart Universitas Muhammadiyah Riau |
| Koordinator | David |
| Frontend | Syafroni |
| Backend dan integrasi | Rahmat |
| QA dan dokumentasi | Naazmi |
| Metode | AI-assisted software engineering |
| Biaya langganan target | Rp0 dalam batas layanan gratis |
| Demo target | 14 Desember 2026 — target, bukan komitmen kelulusan |
| Go-live target | Januari 2027 — bersyarat |
| Snapshot audit yang dilaporkan | 09d990f56f157328da40327a3cff90b8c2cf4bc2 — tidak diperiksa ulang |


## 2. Executive Summary

Konsolidasi mencatat 114 ID bukti: 14 foto tahap pertama yang dilaporkan, satu catatan tambahan, serta 99 ID penerimaan tahap kedua. Sebanyak 86 temuan, 44 notulensi dan 30 kebutuhan tambahan dipertahankan. OBS2-063 merupakan referensi eksternal, bukan bukti fungsi aplikasi. Jumlah foto unik tidak ditetapkan. Tidak ada foto asli atau rekaman pengujian yang diperiksa langsung pada pekerjaan ini.

SAM Mart POS adalah peningkatan aplikasi existing. Temuan menonjol meliputi pembelian dan retur berbasis faktur, multi-satuan, histori harga, kredit member, rekonsiliasi kas, kartu stok, opname, serta laporan analitis. Seluruh fitur observasi masuk perencanaan bertahap; bukan seluruhnya wajib aktif pada demo atau go-live. Arah baru empat role desktop dan pusat kendali teknis belum merupakan izin operasional pengelola.

### Gerbang kesiapan rilis (REV-04)

| Dimensi | Kriteria kandidat | Status saat revisi |
| --- | --- | --- |
| Demo Ready | Demonstrasi sandbox dengan fixture anonim, alur yang dipilih, isolasi data dan hasil tes versi kandidat; target 14 Desember 2026 | PENDING VALIDATION; bukan kelulusan |
| Production Ready | Migrasi dan rekonsiliasi saldo, transaksi offline, perangkat nyata, recovery, backup/restore, UAT, pilot dan persetujuan pengelola | PENDING VALIDATION; target Januari 2027 bersyarat |
| Commercial Ready | Pemeliharaan berkelanjutan, distribusi dan update versi, registrasi pelanggan/instalasi, akses teknis aman, dukungan, biaya/kuota dan ketentuan layanan | PROPOSED; belum dinilai |

Seluruh fitur masuk roadmap; tidak semuanya wajib aktif pada demo. Fitur yang wajib untuk operasi hari pertama tidak boleh ditunda tanpa solusi pengganti yang disetujui pengelola. Ketiga gerbang tidak saling menggantikan; demo tidak membuktikan kesiapan produksi atau komersial.

## 3. Purpose and Scope

Mencatat kondisi RitelTeam berdasarkan ringkasan yang diterima, mengidentifikasi implikasi untuk SAM Mart POS V2, menjaga provenance ID, dan menyiapkan bahan A-02. Tidak mencakup audit kode baru, penetapan SOP, pemeriksaan foto asli, pengujian perangkat, migrasi, revisi PRD/TASKS maupun persetujuan produksi.

## 4. Observation Methodology

1. Ekstrak register OBS1, OBS2, F, NOT dan ADD dari naskah A-01.
2. Pertahankan nomor dan isi sumber; klasifikasi jenis bukti dan batasnya.
3. Cocokkan deskripsi secara tematik sebagai kandidat relasi F–OBS; seluruh pasangan belum memiliki crosswalk asli, sehingga berstatus MAPPING PENDING.
4. Bandingkan dengan dokumen baseline lokal untuk mendeteksi perubahan arah, bukan mengesahkan perubahan.
5. Hitung ulang contoh dan validasi kelengkapan register.

Prosedur lapangan aktual, durasi, narasumber, izin foto, dan kondisi perangkat tidak diketahui dari sumber. Pedoman izin dan penyamaran pada OBSERVATION-CHECKLIST §3–4 tetap berlaku; tidak mengklaim telah dilaksanakan.

## 5. Source and Evidence Classification

| Sumber | Akses | Penggunaan |
| --- | --- | --- |
| Naskah A-01 tanggal 8 Desember | Diperiksa langsung sebagai teks | Seluruh register dan contoh; tidak berarti foto diverifikasi |
| 14 foto tahap pertama dan 99 foto tahap kedua | Tidak tersedia asli | OBSERVED SUMMARY; jumlah dilaporkan |
| Register F, NOT, ADD | Tersedia sebagai isi A-01 | Ringkasan, laporan dan usulan |
| PROJECT-CONTEXT v0.1.1; REQUIREMENTS v0.1.1; OBSERVATION-CHECKLIST v0.1.1; PRD v0.4.0 | File lokal tersedia; versi, bagian relevan dan register BIZ diperiksa | Baseline pembanding |
| Repository dan snapshot baru | URL/SHA diberikan, tidak diperiksa ulang | Referensi saja |

| Status | Arti |
| --- | --- |
| OBSERVED SUMMARY | Ringkasan antarmuka tersedia |
| DIRECTLY VERIFIED | Sumber asli diperiksa; tidak diberikan pada foto |
| REPORTED | Laporan koordinator/narasumber |
| INFERRED | Interpretasi perlu validasi |
| PROPOSED | Usulan kebutuhan/rancangan |
| PENDING VALIDATION | Belum dikonfirmasi pihak berwenang |
| NOT OBSERVED | Tidak ditemukan bukti tersedia |
| NOT APPLICABLE | Tidak relevan untuk pertanyaan |


## 6. Observation Timeline

| Tanggal | Peristiwa | Status |
| --- | --- | --- |
| 4 Desember 2026 | Tahap pertama; 14 foto dan catatan identitas member | REPORTED |
| 7 Desember 2026 | Tahap kedua; 99 ID penerimaan | REPORTED |
| 8 Desember 2026 | Konsolidasi register berbasis naskah A-01 | DIRECTLY VERIFIED — pekerjaan dokumen saja |
| 14 Desember 2026 | Target demo | PROPOSED / target |
| Januari 2027 | Target go-live bersyarat | PENDING VALIDATION |


## 7. Evidence Inventory

| ID | Sumber | Deskripsi | Modul | Temuan terkait | Status bukti | Batasan |
| --- | --- | --- | --- | --- | --- | --- |
| OBS1-001 | Ringkasan foto tahap 1 | Laporan barang terjual, kuantitas, harga, netto, laba, frekuensi, stok dan Pareto | Inventaris, Laporan | F42 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-002 | Ringkasan foto tahap 1 | Laporan penjualan member, tunai, card, kredit, pembayaran dan saldo | Membership | F57 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-003 | Ringkasan foto tahap 1 | Setoran shift, metode pembayaran, retur dan selisih | Keuangan | F67, F76 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-004 | Ringkasan foto tahap 1 | Formulir master produk | Barang dan harga | F08 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-005 | Ringkasan foto tahap 1 | Laporan penjualan per periode | Laporan | F51 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-006 | Ringkasan foto tahap 1 | Aktivitas produk | Inventaris, Laporan | F12 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-007 | Ringkasan foto tahap 1 | Riwayat produk baru dan penghapusan atau penggantian | Barang dan harga | F13 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-008 | Ringkasan foto tahap 1 | Riwayat perubahan harga | Barang dan harga | F15 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-009 | Ringkasan foto tahap 1 | Input stock opname | Inventaris | F39 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-010 | Ringkasan foto tahap 1 | Resume stock opname | Inventaris | F39, F46 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-011 | Ringkasan foto tahap 1 | Laporan pembelian, tempo dan konsinyasi | Supplier dan pembelian | F79, F86 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-012 | Ringkasan foto tahap 1 | Ekspor laporan pembelian ke Excel | Supplier dan pembelian | MAPPING PENDING | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-013 | Ringkasan foto tahap 1 | Laporan barang dibeli | Supplier dan pembelian | MAPPING PENDING | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-014 | Ringkasan foto tahap 1 | Rincian kuantitas pembelian | Supplier dan pembelian | MAPPING PENDING | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS1-015 | Catatan tambahan | Catatan tambahan mengenai akses identitas member; bukan foto | Membership | F31 (kandidat) | REPORTED | Catatan tambahan; bukan foto; akses identitas belum diuji. |
| OBS2-001 | Ringkasan foto tahap 2 | Detail faktur pembelian, supplier, tanggal, tempo, PPN, faktur pajak, petugas dan rincian barang. | Supplier dan pembelian | F02, F04 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-002 | Ringkasan foto tahap 2 | Laporan barang dibeli berdasarkan departemen dan supplier, termasuk retur. | Pemetaan modul pending | F78 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-003 | Ringkasan foto tahap 2 | Laporan pembelian per supplier. | Supplier dan pembelian | F78 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-004 | Ringkasan foto tahap 2 | Kartu stok kosong. | Pemetaan modul pending | F01 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-005 | Ringkasan foto tahap 2 | Laporan mutasi pengiriman, penerimaan dan per produk. | Inventaris | F01, F06 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-006 | Ringkasan foto tahap 2 | Kartu stok dengan saldo awal, penjualan, pembelian, mutasi, revisi dan opname. | Inventaris | F01 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-007 | Ringkasan foto tahap 2 | Laporan pembelian per periode, tempo dan konsinyasi. | Supplier dan pembelian | F02, F07, F79, F86 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-008 | Ringkasan foto tahap 2 | Input pembelian, faktur, tempo, PCS/DUS, diskon dan PPN. | Barang dan harga, Supplier dan pembelian | F02, F03, F04 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-009 | Ringkasan foto tahap 2 | Pemilihan departemen dengan kode. | Barang dan harga | F05 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-010 | Ringkasan foto tahap 2 | Laporan barang dibeli tanpa hasil. | Pemetaan modul pending | MAPPING PENDING | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-011 | Ringkasan foto tahap 2 | Master produk, jasa, diskon, paket, promo dan pengaturan. | Barang dan harga | F08 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-012 | Ringkasan foto tahap 2 | Daftar produk dengan stok, HPP, supplier, histori pembelian dan penjualan. | Barang dan harga | F08, F11 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-013 | Ringkasan foto tahap 2 | Harga sebelum dan sesudah pajak serta margin. | Barang dan harga | F09, F18 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-014 | Ringkasan foto tahap 2 | Aktivitas produk berdasarkan departemen dan periode. | Laporan | F12 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-015 | Ringkasan foto tahap 2 | Pemilihan departemen. | Pemetaan modul pending | MAPPING PENDING | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-016 | Ringkasan foto tahap 2 | Laporan produk baru dan penggantian atau penghapusan. | Barang dan harga | F13 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-017 | Ringkasan foto tahap 2 | Penilaian nilai persediaan berdasarkan HPP. | Inventaris | F14 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-018 | Ringkasan foto tahap 2 | Riwayat perubahan harga beli dan jual. | Barang dan harga | F15 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-019 | Ringkasan foto tahap 2 | Formulir pencarian produk kosong. | Barang dan harga | F16 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-020 | Ringkasan foto tahap 2 | Hasil pencarian produk berdasarkan kode, barcode dan kemasan. | Barang dan harga | F16, F60 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-021 | Ringkasan foto tahap 2 | Master supplier dan informasi kontak serta principal. | Supplier dan pembelian | F17, F28 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-022 | Ringkasan foto tahap 2 | Contoh harga beli, harga jual, pajak dan persentase keuntungan. | Barang dan harga | F09, F18 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-023 | Ringkasan foto tahap 2 | Paket produk dengan komponen dan kuantitas. | Barang dan harga | F19 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-024 | Ringkasan foto tahap 2 | Pengaturan harga grosir berdasarkan kuantitas dan kemasan. | Barang dan harga | F10, F20, F26 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-025 | Ringkasan foto tahap 2 | Edit departemen. | Barang dan harga | F21 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-026 | Ringkasan foto tahap 2 | Daftar departemen. | Barang dan harga | F21 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-027 | Ringkasan foto tahap 2 | Master jasa dan diskon. | Barang dan harga | F22 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-028 | Ringkasan foto tahap 2 | Pengaturan kebijakan transaksi stok kosong dan harga di bawah HPP. | Barang dan harga | F23 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-029 | Ringkasan foto tahap 2 | Formulir supplier. | Supplier dan pembelian | F17 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-030 | Ringkasan foto tahap 2 | Promo produk berdasarkan periode. | Barang dan harga | F24 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-031 | Ringkasan foto tahap 2 | Pengaturan cetak label harga dan barcode stiker. | Barang dan harga | F25, F27 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-032 | Ringkasan foto tahap 2 | Daftar supplier. | Supplier dan pembelian | F17 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-033 | Ringkasan foto tahap 2 | Kelompok member. | Membership | F29 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-034 | Ringkasan foto tahap 2 | Harga atau diskon khusus kelompok member. | Membership | F30 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-035 | Ringkasan foto tahap 2 | Daftar member berdasarkan kelompok. | Membership | F29, F31 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-036 | Ringkasan foto tahap 2 | Master member. | Membership | F31 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-037 | Ringkasan foto tahap 2 | Master card, termasuk QRIS BRI, Transfer BRI dan Debit EDC. | Kasir | F32, F33, F59 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-038 | Ringkasan foto tahap 2 | Pengaturan identitas metode pembayaran card. | Kasir | F32, F33 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-039 | Ringkasan foto tahap 2 | Pratinjau label harga satuan dan kemasan. | Barang dan harga | F25, F26 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-040 | Ringkasan foto tahap 2 | Pratinjau barcode stiker. | Barang dan harga | F27 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-041 | Ringkasan foto tahap 2 | Penggantian password. | Pengaturan dan akses | F34 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-042 | Ringkasan foto tahap 2 | Daftar akun dan akses menu. | Pengaturan dan akses | F35 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-043 | Ringkasan foto tahap 2 | Pengelolaan akun. | Pengaturan dan akses | F36 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-044 | Ringkasan foto tahap 2 | Pengaturan akses menu per pengguna. | Pengaturan dan akses | F35 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-045 | Ringkasan foto tahap 2 | Daftar administrator atau akun berwenang. | Pengaturan dan akses | F36 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-046 | Ringkasan foto tahap 2 | Laporan pembelian harian. | Supplier dan pembelian | F41 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-047 | Ringkasan foto tahap 2 | Struktur menu utama. | Pengaturan dan akses | F37 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-048 | Ringkasan foto tahap 2 | Pengaturan printer, logo, header dan footer struk. | Pengaturan dan akses | F38 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-049 | Ringkasan foto tahap 2 | Menu reset stok, input opname, resume, revisi, copy dan recovery data. | Inventaris | F39 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-050 | Ringkasan foto tahap 2 | Pencarian pembatalan pengiriman mutasi. | Inventaris | F40 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-051 | Ringkasan foto tahap 2 | Last Pareto dan bantuan perencanaan pembelian. | Laporan | F43 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-052 | Ringkasan foto tahap 2 | Reset data stok berdasarkan tanggal dan departemen. | Inventaris | F44 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-053 | Ringkasan foto tahap 2 | Input opname, petugas penghitung dan petugas input. | Inventaris | F45 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-054 | Ringkasan foto tahap 2 | Resume opname, jumlah sistem, jumlah fisik, selisih dan nilai. | Inventaris | F46 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-055 | Ringkasan foto tahap 2 | Copy data antar-outlet untuk inisialisasi master. | Inventaris | F47 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-056 | Ringkasan foto tahap 2 | Revisi stok positif atau negatif. | Inventaris | F48 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-057 | Ringkasan foto tahap 2 | Recovery data transaksi berdasarkan tanggal. | Inventaris | F49 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-058 | Ringkasan foto tahap 2 | Recovery data departemen. | Inventaris | F50 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-059 | Ringkasan foto tahap 2 | Pareto untuk skala prioritas produk berdasarkan penjualan. | Laporan | F42 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-060 | Ringkasan foto tahap 2 | Laporan penjualan berdasarkan periode, termasuk tunai, card, kredit, netto dan laba. | Laporan, Membership | F51 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-061 | Ringkasan foto tahap 2 | Konfirmasi tanggal dan shift. | Kasir | F52 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. Kemiripan/duplikasi dilaporkan, hash belum diperiksa. |
| OBS2-062 | Ringkasan foto tahap 2 | Detail barang yang dibeli member. | Membership | F54 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-063 | Referensi eksternal | Referensi eksternal mengenai prinsip Pareto; bukan bukti fungsi aplikasi. | Laporan | F58 (kandidat) | REPORTED | Referensi eksternal; bukan bukti fungsi RitelTeam. |
| OBS2-064 | Ringkasan foto tahap 2 | Laporan penjualan per kelompok atau perusahaan. | Membership | F56 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. Kemiripan/duplikasi dilaporkan, hash belum diperiksa. |
| OBS2-065 | Ringkasan foto tahap 2 | Laporan piutang dengan saldo awal, kredit, pembayaran dan saldo akhir. | Membership | F57 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-066 | Ringkasan foto tahap 2 | Halaman checkout kosong. | Kasir | F53 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-067 | Ringkasan foto tahap 2 | Laporan penjualan per kelompok atau perusahaan. | Membership | F56 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. Kemiripan/duplikasi dilaporkan, hash belum diperiksa. |
| OBS2-068 | Ringkasan foto tahap 2 | Halaman checkout, identitas kasir, shift dan pembayaran. | Kasir | F53 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-069 | Ringkasan foto tahap 2 | Detail pembayaran card, termasuk QRIS dan transfer. | Kasir | F32, F59 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-070 | Ringkasan foto tahap 2 | Konfirmasi tanggal dan shift. | Kasir | F52 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. Kemiripan/duplikasi dilaporkan, hash belum diperiksa. |
| OBS2-071 | Ringkasan foto tahap 2 | Informasi produk, barcode, harga dan stok. | Barang dan harga | F60 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-072 | Ringkasan foto tahap 2 | Pencarian barang berdasarkan nama. | Barang dan harga | F61 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-073 | Ringkasan foto tahap 2 | Perubahan kuantitas keranjang. | Kasir | F62 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-074 | Ringkasan foto tahap 2 | Informasi member dan piutang. | Membership | F63 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-075 | Ringkasan foto tahap 2 | Pencarian transaksi untuk retur penjualan. | Kasir | F65 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-076 | Ringkasan foto tahap 2 | Detail retur penjualan yang merujuk transaksi asli. | Kasir | F65, F66 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-077 | Ringkasan foto tahap 2 | Setoran shift dengan nilai retur negatif. | Keuangan | F67, F76 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-078 | Ringkasan foto tahap 2 | Formulir pembayaran piutang member ketika halaman kasir terbuka. | Membership | F64 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-079 | Ringkasan foto tahap 2 | Detail transaksi kredit member. | Membership | MAPPING PENDING | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-080 | Ringkasan foto tahap 2 | Pratinjau cetak faktur. | Supplier dan pembelian | F70 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-081 | Ringkasan foto tahap 2 | Formulir purchase order. | Supplier dan pembelian | F71 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-082 | Ringkasan foto tahap 2 | Contoh konversi kemasan PCS/DUS. | Barang dan harga | F03, F26, F72 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-083 | Ringkasan foto tahap 2 | Rincian transaksi kredit member. | Membership | F73 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-084 | Ringkasan foto tahap 2 | Laporan penjualan harian berdasarkan tanggal, shift dan perangkat. | Kasir, Laporan | F68, F74 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-085 | Ringkasan foto tahap 2 | Transaksi tunai, jumlah pembayaran dan kembalian. | Kasir | F75 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-086 | Ringkasan foto tahap 2 | Contoh rekap setoran kasir. | Keuangan | F76 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-087 | Ringkasan foto tahap 2 | Halaman utama dan identitas akun. | Pengaturan dan akses | F77 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-088 | Ringkasan foto tahap 2 | Laporan pembelian per supplier berdasarkan tanggal faktur dan tanggal input. | Supplier dan pembelian | F78 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-089 | Ringkasan foto tahap 2 | Laporan pembelian tempo dengan tampilan nilai NaN. | Supplier dan pembelian | F02, F79, F80 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. Kemiripan/duplikasi dilaporkan, hash belum diperiksa. |
| OBS2-090 | Ringkasan foto tahap 2 | Diskon persentase untuk seluruh baris barang. | Supplier dan pembelian | F81 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-091 | Ringkasan foto tahap 2 | Harga satuan pecahan dan perhitungan pembelian. | Supplier dan pembelian | F82 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-092 | Ringkasan foto tahap 2 | Pencarian retur pembelian. | Supplier dan pembelian | F83 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-093 | Ringkasan foto tahap 2 | Pemilihan faktur asli untuk retur pembelian. | Supplier dan pembelian | F83 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-094 | Ringkasan foto tahap 2 | Konfirmasi perubahan harga setelah pembelian. | Barang dan harga | F15, F84 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-095 | Ringkasan foto tahap 2 | Pencarian mutasi. | Inventaris | F85 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-096 | Ringkasan foto tahap 2 | Formulir mutasi dengan outlet asal dan tujuan. | Inventaris | F06, F85 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-097 | Ringkasan foto tahap 2 | Laporan pembelian, retur dan konsinyasi. | Supplier dan pembelian | F07, F86 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-098 | Ringkasan foto tahap 2 | Detail retur pembelian berdasarkan faktur asli. | Supplier dan pembelian | F83 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. |
| OBS2-099 | Ringkasan foto tahap 2 | Tampilan laporan tempo yang secara visual dilaporkan menyerupai OBS2-089. | Supplier dan pembelian | F79, F80 (kandidat) | OBSERVED SUMMARY | Asli tidak tersedia; kandidat relasi belum disahkan. Kemiripan/duplikasi dilaporkan, hash belum diperiksa. |

Duplikasi: OBS2-070 ↔ OBS2-061 dan OBS2-099 ↔ OBS2-089 diduga duplikat; OBS2-064 ↔ OBS2-067 serupa. Seluruh ID dipertahankan. Tidak ada hitungan foto unik atau deduplikasi kebutuhan berdasarkan kemiripan gambar saja.

## 8. Observation Findings Register

| ID | Temuan | Bukti (kandidat) | Klasifikasi | Implikasi kebutuhan | Status validasi |
| --- | --- | --- | --- | --- | --- |
| F01 | Kartu stok dan histori mutasi | OBS2-004, OBS2-005, OBS2-006 | OBSERVED SUMMARY | Usulan target: Sediakan kartu stok per produk dengan saldo awal, delta bertanda, saldo akhir dan referensi transaksi; rekonsiliasi terhadap ledger. | MAPPING PENDING; PENDING VALIDATION |
| F02 | Pembelian tempo | OBS2-001, OBS2-007, OBS2-008, OBS2-089 | OBSERVED SUMMARY | Usulan target: Rancang faktur tempo dengan tanggal jatuh tempo, saldo belum dibayar dan histori pelunasan; syarat kredit supplier pending. | MAPPING PENDING; PENDING VALIDATION |
| F03 | Multi-satuan | OBS2-008, OBS2-082 | OBSERVED SUMMARY | Usulan target: Modelkan satuan dasar dan kemasan per produk, rasio positif, barcode dan harga per satuan; konversi ke saldo dasar secara konsisten. | MAPPING PENDING; PENDING VALIDATION |
| F04 | Pajak dan diskon pembelian | OBS2-001, OBS2-008 | OBSERVED SUMMARY | Usulan target: Simpan diskon dan pajak pembelian per baris/faktur beserta snapshot dasar hitung; tarif, urutan dan pembulatan pending. | MAPPING PENDING; PENDING VALIDATION |
| F05 | Kode departemen | OBS2-009 | OBSERVED SUMMARY | Usulan target: Sediakan kode departemen unik dalam cakupan yang disepakati; validasi aturan kode sebelum impor. | MAPPING PENDING; PENDING VALIDATION |
| F06 | Mutasi antar-outlet | OBS2-005, OBS2-096 | OBSERVED SUMMARY | Usulan target: Rencanakan mutasi asal–tujuan dengan identitas pengiriman/penerimaan dan rekonsiliasi dua ledger; aktivasi multi-outlet bertahap tanpa LAN. | MAPPING PENDING; PENDING VALIDATION |
| F07 | Konsinyasi | OBS2-007, OBS2-097 | OBSERVED SUMMARY | Usulan target: Pisahkan kepemilikan barang konsinyasi, penjualan dan kewajiban penyelesaian dengan supplier; kontrak dan pengakuan biaya pending. | MAPPING PENDING; PENDING VALIDATION |
| F08 | Master produk komprehensif | OBS1-004, OBS2-011, OBS2-012 | OBSERVED SUMMARY | Usulan target: Perluas master produk dengan kategori, satuan, barcode, relasi supplier dan status aktif; pertahankan histori saat master berubah. | MAPPING PENDING; PENDING VALIDATION |
| F09 | Harga dasar, pajak dan open price | OBS2-013, OBS2-022 | OBSERVED SUMMARY | Usulan target: Bedakan harga dasar, harga termasuk pajak dan kemungkinan open price; validasi izin override, batas dan audit sebelum aktivasi. | MAPPING PENDING; PENDING VALIDATION |
| F10 | Harga grosir, kelompok harga dan varian | OBS2-024 | OBSERVED SUMMARY | Usulan target: Rancang tingkat harga grosir, kelompok harga dan varian sebagai konsep terpisah; prioritas harga, ambang kuantitas dan varian pending. | MAPPING PENDING; PENDING VALIDATION |
| F11 | Daftar produk dengan informasi analitis | OBS2-012 | OBSERVED SUMMARY | Usulan target: Sediakan daftar produk dengan saldo, HPP, supplier dan tautan histori; hindari agregasi mahal tanpa pengukuran. | MAPPING PENDING; PENDING VALIDATION |
| F12 | Aktivitas produk | OBS1-006, OBS2-014 | OBSERVED SUMMARY | Usulan target: Sediakan aktivitas produk menurut periode dan departemen dengan referensi barang masuk/keluar serta filter konsisten. | MAPPING PENDING; PENDING VALIDATION |
| F13 | Histori produk baru dan penggantian | OBS1-007, OBS2-016 | OBSERVED SUMMARY | Usulan target: Catat pembuatan, penggantian dan penonaktifan produk dengan waktu/pelaku; jangan menghapus referensi transaksi lama. | MAPPING PENDING; PENDING VALIDATION |
| F14 | Penilaian persediaan | OBS2-017 | OBSERVED SUMMARY | Usulan target: Hitung nilai persediaan dari kuantitas dan basis biaya yang disahkan pada cutoff; metode HPP dan pembulatan pending. | MAPPING PENDING; PENDING VALIDATION |
| F15 | Audit perubahan harga | OBS1-008, OBS2-018, OBS2-094 | OBSERVED SUMMARY | Usulan target: Catat histori harga beli/jual, nilai lama/baru, waktu efektif, pelaku, alasan dan persetujuan; jangan menimpa snapshot penjualan. | MAPPING PENDING; PENDING VALIDATION |
| F16 | Pemilihan produk | OBS2-019, OBS2-020 | OBSERVED SUMMARY | Usulan target: Sediakan dialog pemilihan produk dengan pencarian kode/barcode/kemasan, status kosong dan identitas hasil yang tidak ambigu. | MAPPING PENDING; PENDING VALIDATION |
| F17 | Master supplier dan principal | OBS2-021, OBS2-029, OBS2-032 | OBSERVED SUMMARY | Usulan target: Rancang master supplier dan relasi principal yang dapat dicari; tentukan field wajib dan batas akses kontak. | MAPPING PENDING; PENDING VALIDATION |
| F18 | Indikasi perbedaan markup dan margin | OBS2-013, OBS2-022 | INFERRED | Usulan target: Validasi definisi markup dan margin terpisah, tampilkan basis pembagi; contoh tunggal bukan formula global. | MAPPING PENDING; PENDING VALIDATION |
| F19 | Struktur paket produk | OBS2-023 | OBSERVED SUMMARY | Usulan target: Modelkan paket sebagai komponen dan kuantitas; validasi pengurangan stok atomik serta aturan harga paket sebelum aktivasi. | MAPPING PENDING; PENDING VALIDATION |
| F20 | Konfigurasi grosir | OBS2-024 | OBSERVED SUMMARY | Usulan target: Rancang harga bertingkat berdasarkan minimum kuantitas dan satuan; konfirmasi prioritas terhadap promo/diskon member. | MAPPING PENDING; PENDING VALIDATION |
| F21 | Master departemen | OBS2-025, OBS2-026 | OBSERVED SUMMARY | Usulan target: Kelola departemen dengan kode, nama, status aktif dan histori perubahan; cegah penghapusan yang memutus referensi. | MAPPING PENDING; PENDING VALIDATION |
| F22 | Master jasa dan diskon | OBS2-027 | OBSERVED SUMMARY | Usulan target: Bedakan jasa nonstok dari barang serta diskon nominal/persentase; aturan pajak dan otorisasi pending. | MAPPING PENDING; PENDING VALIDATION |
| F23 | Kebijakan stok kosong dan harga di bawah HPP | OBS2-028 | OBSERVED SUMMARY | Usulan target: Validasi kebijakan stok negatif dan penjualan di bawah HPP; tegakkan di backend setelah disahkan, bukan hanya konfigurasi UI. | MAPPING PENDING; PENDING VALIDATION |
| F24 | Promo berdasarkan periode | OBS2-030 | OBSERVED SUMMARY | Usulan target: Simpan periode promo, target produk, syarat, prioritas, dan versi aturan; histori transaksi tetap memakai snapshot promo yang berlaku. | MAPPING PENDING; PENDING VALIDATION |
| F25 | Cetak label harga | OBS2-031, OBS2-039 | OBSERVED SUMMARY | Usulan target: Cetak label harga dengan satuan, harga efektif dan pratinjau; verifikasi format kertas dan printer aktual. | MAPPING PENDING; PENDING VALIDATION |
| F26 | Konversi kemasan dan harga grosir | OBS2-024, OBS2-039, OBS2-082 | OBSERVED SUMMARY | Usulan target: Hubungkan rasio kemasan dengan ambang grosir yang dinyatakan dalam satuan jelas; uji konversi dan pembulatan tanpa rasio universal. | MAPPING PENDING; PENDING VALIDATION |
| F27 | Cetak barcode stiker | OBS2-031, OBS2-040 | OBSERVED SUMMARY | Usulan target: Sediakan pratinjau dan cetak stiker barcode per satuan; uji keterbacaan scanner dan cegah kode ambigu. | MAPPING PENDING; PENDING VALIDATION |
| F28 | Identitas supplier berbentuk teks | OBS2-021 | OBSERVED SUMMARY | Usulan target: Pisahkan ID supplier stabil dari nama/kode teks; validasi normalisasi dan deduplikasi saat migrasi. | MAPPING PENDING; PENDING VALIDATION |
| F29 | Kelompok member | OBS2-033, OBS2-035 | OBSERVED SUMMARY | Usulan target: Kelola kelompok member dan keanggotaan dengan histori perubahan; aturan kelompok dan akses data pending. | MAPPING PENDING; PENDING VALIDATION |
| F30 | Harga khusus kelompok member | OBS2-034 | OBSERVED SUMMARY | Usulan target: Rancang harga/diskon kelompok dengan periode efektif dan prioritas terhadap promo; simpan harga aktual transaksi. | MAPPING PENDING; PENDING VALIDATION |
| F31 | Kualitas dan privasi data member | OBS1-015, OBS2-035, OBS2-036 | INFERRED | Usulan target: Minimalkan data member, validasi kualitas identitas tanpa menyalin data pribadi, batasi akses dan audit pencarian. | MAPPING PENDING; PENDING VALIDATION |
| F32 | Card sebagai kategori pembayaran nontunai | OBS2-037, OBS2-038, OBS2-069 | OBSERVED SUMMARY | Usulan target: Pisahkan kategori card dari metode QRIS, transfer dan debit; rekonsiliasi per metode tanpa menganggap API bank tersedia. | MAPPING PENDING; PENDING VALIDATION |
| F33 | Master metode pembayaran card | OBS2-037, OBS2-038 | OBSERVED SUMMARY | Usulan target: Kelola master metode nontunai dengan kode stabil, label dan status aktif; perubahan label tidak mengubah histori. | MAPPING PENDING; PENDING VALIDATION |
| F34 | Penggantian password | OBS2-041 | OBSERVED SUMMARY | Usulan target: Sediakan ganti sandi dengan verifikasi identitas, hash aman, kebijakan sesi dan audit tanpa mencatat sandi. | MAPPING PENDING; PENDING VALIDATION |
| F35 | Izin menu per pengguna | OBS2-042, OBS2-044 | OBSERVED SUMMARY | Usulan target: Petakan izin menu ke permission backend granular; uji akses langsung dan manipulasi ownership, default deny. | MAPPING PENDING; PENDING VALIDATION |
| F36 | Pengelolaan akun | OBS2-043, OBS2-045 | OBSERVED SUMMARY | Usulan target: Kelola akun aktif/nonaktif, role, reset dan pencabutan sesi dengan audit; hak admin teknis pending. | MAPPING PENDING; PENDING VALIDATION |
| F37 | Struktur navigasi aplikasi | OBS2-047 | OBSERVED SUMMARY | Usulan target: Susun navigasi menurut tugas role dan alur kerja; menu tersembunyi bukan kontrol otorisasi. | MAPPING PENDING; PENDING VALIDATION |
| F38 | Konfigurasi printer dan isi struk | OBS2-048 | OBSERVED SUMMARY | Usulan target: Sediakan konfigurasi logo, header, footer, isi wajib, ukuran kertas, printer, pratinjau dan test print; histori struk tidak berubah. | MAPPING PENDING; PENDING VALIDATION |
| F39 | Enam fungsi stock opname dan recovery | OBS1-009, OBS1-010, OBS2-049 | OBSERVED SUMMARY | Usulan target: Rancang sesi opname per rak, hitung, resume, koreksi dan recovery terpisah; konfirmasi cutoff dan larangan reset destruktif. | MAPPING PENDING; PENDING VALIDATION |
| F40 | Pembatalan pengiriman mutasi | OBS2-050 | OBSERVED SUMMARY | Usulan target: Rancang pembatalan mutasi dengan referensi pengiriman asli, status penerimaan dan reversal tercatat; izin pending. | MAPPING PENDING; PENDING VALIDATION |
| F41 | Laporan pembelian harian | OBS2-046 | OBSERVED SUMMARY | Usulan target: Sediakan laporan pembelian harian berdasarkan tanggal faktur/input yang jelas, total dan drill-down ke faktur. | MAPPING PENDING; PENDING VALIDATION |
| F42 | Pareto | OBS1-001, OBS2-059 | OBSERVED SUMMARY | Usulan target: Sediakan peringkat Pareto berdasarkan metrik terpilih dan kumulatif; definisi periode dan ambang disahkan, bukan wajib 80/20. | MAPPING PENDING; PENDING VALIDATION |
| F43 | Last Pareto dan rekomendasi pembelian | OBS2-051 | OBSERVED SUMMARY | Usulan target: Simpan hasil Pareto periode sebelumnya sebagai referensi perencanaan pembelian; validasi formula rekomendasi dan stok tersedia. | MAPPING PENDING; PENDING VALIDATION |
| F44 | Reset stok berdasarkan departemen dan periode | OBS2-052 | OBSERVED SUMMARY | Usulan target: Evaluasi sesi pembekuan stok per departemen dan tanggal cutoff; jangan menghapus ledger atau menghentikan transaksi tanpa SOP. | MAPPING PENDING; PENDING VALIDATION |
| F45 | Pemisahan petugas opname | OBS2-053 | OBSERVED SUMMARY | Usulan target: Catat petugas penghitung dan input terpisah, rak, waktu serta persetujuan selisih; validasi apakah pemisahan wajib. | MAPPING PENDING; PENDING VALIDATION |
| F46 | Penilaian selisih opname | OBS1-010, OBS2-054 | OBSERVED SUMMARY | Usulan target: Bandingkan saldo sistem dengan fisik per rak/produk; catat delta dan nilai selisih berdasarkan HPP yang disahkan. | MAPPING PENDING; PENDING VALIDATION |
| F47 | Copy master data antar-outlet | OBS2-055 | OBSERVED SUMMARY | Usulan target: Rancang copy master antar-outlet sebagai impor terkontrol dengan preview, pemetaan ID, konflik dan audit; bukan salin saldo/transaksi atau LAN. | MAPPING PENDING; PENDING VALIDATION |
| F48 | Revisi stok terpisah | OBS2-056 | OBSERVED SUMMARY | Usulan target: Sediakan koreksi positif/negatif dengan alasan, aktor, saldo sebelum/sesudah dan idempotency; jangan edit mutasi lama. | MAPPING PENDING; PENDING VALIDATION |
| F49 | Recovery transaksi | OBS2-057 | OBSERVED SUMMARY | Usulan target: Rancang recovery transaksi berdasarkan status commit, identitas retry dan rekonsiliasi; restore terkontrol, bukan edit histori. | MAPPING PENDING; PENDING VALIDATION |
| F50 | Recovery departemen | OBS2-058 | OBSERVED SUMMARY | Usulan target: Rancang pemulihan master departemen dengan validasi referensi, audit dan backup; hindari pemulihan parsial yang merusak relasi. | MAPPING PENDING; PENDING VALIDATION |
| F51 | Laporan penjualan bulanan | OBS1-005, OBS2-060 | OBSERVED SUMMARY | Usulan target: Sediakan laporan bulanan dengan periode, metode pembayaran, netto dan laba; definisi metrik dan HPP pending. | MAPPING PENDING; PENDING VALIDATION |
| F52 | Konfirmasi shift | OBS2-061, OBS2-070 | OBSERVED SUMMARY | Usulan target: Konfirmasi tanggal bisnis, identitas kasir dan shift aktif sebelum commit; cegah dua shift aktif sesuai baseline. | MAPPING PENDING; PENDING VALIDATION |
| F53 | Struktur checkout dan identitas perangkat | OBS2-066, OBS2-068 | OBSERVED SUMMARY | Usulan target: Pertahankan checkout dengan identitas kasir/shift dan perangkat bila tersedia; validasi kepemilikan serta pemulihan keranjang. | MAPPING PENDING; PENDING VALIDATION |
| F54 | Histori barang yang dibeli member | OBS2-062 | OBSERVED SUMMARY | Usulan target: Sediakan histori detail barang per member dengan filter periode dan izin; tautkan transaksi asli tanpa membocorkan data lain. | MAPPING PENDING; PENDING VALIDATION |
| F55 | Diskon dan nilai transaksi member | MAPPING PENDING | OBSERVED SUMMARY | Usulan target: Simpan diskon dan nilai transaksi member pada snapshot penjualan; konfirmasi apakah diskon khusus terlihat pada bukti dan aturan prioritas. | MAPPING PENDING; PENDING VALIDATION |
| F56 | Penjualan berdasarkan kelompok | OBS2-064, OBS2-067 | OBSERVED SUMMARY | Usulan target: Agregasikan penjualan per kelompok/perusahaan dengan definisi keanggotaan historis dan akses terbatas. | MAPPING PENDING; PENDING VALIDATION |
| F57 | Rekonsiliasi piutang | OBS1-002, OBS2-065 | OBSERVED SUMMARY | Usulan target: Rekonsiliasi saldo awal + kredit − pembayaran ± koreksi menjadi saldo akhir; pisahkan ledger alokasi dan piutang, formula final pending. | MAPPING PENDING; PENDING VALIDATION |
| F58 | Referensi eksternal Pareto | OBS2-063 | REPORTED — eksternal | Usulan target: Gunakan referensi eksternal Pareto sebagai bahan konsep saja; bukan bukti fungsi RitelTeam atau formula rekomendasi. | MAPPING PENDING; PENDING VALIDATION |
| F59 | Bukti kategori pembayaran transfer | OBS2-037, OBS2-069 | OBSERVED SUMMARY | Usulan target: Sediakan metode transfer terpisah dengan referensi pembayaran dan verifikasi operator; SOP bank pending. | MAPPING PENDING; PENDING VALIDATION |
| F60 | Lookup produk | OBS2-020, OBS2-071 | OBSERVED SUMMARY | Usulan target: Lookup barcode/kode menampilkan produk, satuan, harga dan saldo yang tepat; tangani kode tidak dikenal/ambigu. | MAPPING PENDING; PENDING VALIDATION |
| F61 | Pencarian produk berdasarkan nama | OBS2-072 | OBSERVED SUMMARY | Usulan target: Sediakan pencarian nama dengan hasil terurut, keyboard dan respons terukur pada katalog besar. | MAPPING PENDING; PENDING VALIDATION |
| F62 | Perubahan kuantitas | OBS2-073 | OBSERVED SUMMARY | Usulan target: Validasi perubahan kuantitas keranjang, konversi, stok dan kalkulasi ulang total; backend memeriksa kembali saat commit. | MAPPING PENDING; PENDING VALIDATION |
| F63 | Informasi piutang pada kasir | OBS2-074 | OBSERVED SUMMARY | Usulan target: Tampilkan saldo piutang member hanya kepada kasir berwenang; jangan tampilkan data pribadi yang tidak diperlukan. | MAPPING PENDING; PENDING VALIDATION |
| F64 | Pembayaran piutang member | OBS2-078 | OBSERVED SUMMARY | Usulan target: Catat pembayaran piutang sebagai pelunasan terpisah dari penjualan, dengan metode, referensi, retry dan saldo akhir. | MAPPING PENDING; PENDING VALIDATION |
| F65 | Retur penjualan terpisah | OBS2-075, OBS2-076 | OBSERVED SUMMARY | Usulan target: Rancang alur retur penjualan setelah commit yang mengaitkan stok, kas dan laporan tanpa menghapus penjualan asli. | MAPPING PENDING; PENDING VALIDATION |
| F66 | Referensi transaksi asli pada retur | OBS2-076 | OBSERVED SUMMARY | Usulan target: Wajibkan referensi transaksi dan item asli, batas kuantitas bersih setelah retur terdahulu, otorisasi dan audit. | MAPPING PENDING; PENDING VALIDATION |
| F67 | Setoran dengan arus kas negatif | OBS1-003, OBS2-077 | OBSERVED SUMMARY | Usulan target: Representasikan retur sebagai arus bertanda menurut metode dan shift; jangan menyamakan semua retur dengan kas keluar. | MAPPING PENDING; PENDING VALIDATION |
| F68 | Identitas perangkat, bukan bukti jumlah PC | OBS2-084 | INFERRED | Usulan target: Verifikasi jumlah PC fisik, penggunaan bergantian dan perangkat; identifier perangkat tidak membuktikan topologi. | MAPPING PENDING; PENDING VALIDATION |
| F69 | Transaksi kredit member dalam jumlah besar | MAPPING PENDING | OBSERVED SUMMARY | Usulan target: Validasi limit, otorisasi dan skenario kredit besar dengan fixture anonim; jangan menyimpulkan limit dari contoh. | MAPPING PENDING; PENDING VALIDATION |
| F70 | Pratinjau cetak faktur | OBS2-080 | OBSERVED SUMMARY | Usulan target: Sediakan pratinjau faktur dari snapshot tersimpan dengan identitas, rincian dan total; cetak ulang tidak membuat pembelian baru. | MAPPING PENDING; PENDING VALIDATION |
| F71 | Purchase order | OBS2-081 | OBSERVED SUMMARY | Usulan target: Rancang PO dengan supplier, item, satuan, status dan referensi penerimaan; aturan approval dan penerimaan parsial pending. | MAPPING PENDING; PENDING VALIDATION |
| F72 | Konversi satuan produk | OBS2-082 | OBSERVED SUMMARY | Usulan target: Simpan rasio per produk/kemasan dan konversi ke satuan dasar; uji contoh 24 dan 40 PCS tanpa generalisasi. | MAPPING PENDING; PENDING VALIDATION |
| F73 | Drill-down transaksi kredit | OBS2-083 | OBSERVED SUMMARY | Usulan target: Sediakan drill-down kredit ke transaksi, item dan pelunasan terkait dengan kontrol akses dan rekonsiliasi saldo. | MAPPING PENDING; PENDING VALIDATION |
| F74 | Laporan penjualan harian | OBS2-084 | OBSERVED SUMMARY | Usulan target: Sediakan laporan penjualan harian dengan filter tanggal bisnis, shift dan perangkat; cocokkan total dengan transaksi committed. | MAPPING PENDING; PENDING VALIDATION |
| F75 | Jumlah pembayaran tunai dan kembalian | OBS2-085 | OBSERVED SUMMARY | Usulan target: Hitung uang diterima dan kembalian secara eksak untuk tunai; tolak kurang bayar sesuai SOP, tanpa kembalian pada nontunai. | MAPPING PENDING; PENDING VALIDATION |
| F76 | Rekonsiliasi setoran kasir | OBS1-003, OBS2-077, OBS2-086 | OBSERVED SUMMARY | Usulan target: Rekonsiliasi modal awal, tunai, pembayaran piutang, retur, kas keluar dan setoran; pisahkan card/kredit, formula selisih pending. | MAPPING PENDING; PENDING VALIDATION |
| F77 | Halaman utama dan autentikasi | OBS2-087 | OBSERVED SUMMARY | Usulan target: Validasi identitas sesi pada halaman utama, logout dan pergantian akun; bukti UI tidak membuktikan autentikasi backend. | MAPPING PENDING; PENDING VALIDATION |
| F78 | Laporan pembelian per supplier | OBS2-002, OBS2-003, OBS2-088 | OBSERVED SUMMARY | Usulan target: Sediakan laporan pembelian per supplier dan filter tanggal faktur/input; kaitkan retur dan total netto dengan faktur sumber. | MAPPING PENDING; PENDING VALIDATION |
| F79 | Laporan pembelian tempo | OBS1-011, OBS2-007, OBS2-089, OBS2-099 | OBSERVED SUMMARY | Usulan target: Sediakan daftar faktur tempo dengan aging, jatuh tempo, saldo dan status lunas; pengingat serta aturan tempo pending. | MAPPING PENDING; PENDING VALIDATION |
| F80 | Anomali nilai NaN | OBS2-089, OBS2-099 | INFERRED | Usulan target: Tangani nilai kosong, invalid dan pembagian nol dengan status jelas; penyebab NaN RitelTeam belum diketahui. | MAPPING PENDING; PENDING VALIDATION |
| F81 | Diskon seluruh baris barang | OBS2-090 | OBSERVED SUMMARY | Usulan target: Rancang diskon persentase seluruh baris dengan basis, alokasi pembulatan dan snapshot; validasi urutan pajak/diskon. | MAPPING PENDING; PENDING VALIDATION |
| F82 | Presisi harga satuan | OBS2-091 | INFERRED | Usulan target: Gunakan representasi uang eksak dengan skala dan aturan pembulatan terdokumentasi; hindari floating point tanpa strategi. | MAPPING PENDING; PENDING VALIDATION |
| F83 | Retur pembelian berdasarkan faktur | OBS2-092, OBS2-093, OBS2-098 | OBSERVED SUMMARY | Usulan target: Retur pembelian merujuk faktur/item asli, membatasi jumlah, mencatat penggantian atau kompensasi serta dampak stok/utang. | MAPPING PENDING; PENDING VALIDATION |
| F84 | Konfirmasi perubahan harga | OBS2-094 | OBSERVED SUMMARY | Usulan target: Tampilkan harga beli lama/baru dan dampak margin sebelum persetujuan harga jual; jangan ubah otomatis tanpa kebijakan. | MAPPING PENDING; PENDING VALIDATION |
| F85 | Mutasi antar-outlet | OBS2-095, OBS2-096 | OBSERVED SUMMARY | Usulan target: Rancang pencarian dan histori mutasi per outlet, status dan referensi; aktivasi bertahap, tanpa distributed database. | MAPPING PENDING; PENDING VALIDATION |
| F86 | Konsinyasi pada laporan pembelian | OBS1-011, OBS2-007, OBS2-097 | OBSERVED SUMMARY | Usulan target: Pisahkan laporan konsinyasi dari pembelian milik sendiri; rekonsiliasi barang, penjualan dan kewajiban supplier sesuai kontrak. | MAPPING PENDING; PENDING VALIDATION |


## 9. Normalized Field Notes

| ID | Catatan dinormalisasi (makna sumber dipertahankan) | Klasifikasi | Status |
| --- | --- | --- | --- |
| NOT-001 | Informasi jumlah faktur dan kaitannya dengan nilai barang atau pengembalian barang; interpretasi perlu dikonfirmasi. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-002 | Pemilihan kuantitas berdasarkan kemasan seperti dus dan renteng. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-003 | Pemilihan member sebelum memasukkan barang. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-004 | Informasi nama, kelompok dan utang member. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-005 | Perubahan kuantitas barang pada keranjang. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-006 | Retur penjualan setelah transaksi tersimpan untuk memperbaiki stok dan laporan. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-007 | Laporan setoran kasir, pergantian shift, tunai, member dan kemungkinan poin; poin belum digunakan. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-008 | Pemisahan QRIS, bank dan tunai. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-009 | Pemisahan kategori card, QRIS dan tunai. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-010 | Utang atau kredit member. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-011 | Laporan berdasarkan tanggal, dapat dicetak dan tidak diedit langsung. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-012 | Diskon pembelian dalam jumlah besar. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-013 | Dua shift per hari. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-014 | Login menggunakan akun masing-masing. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-015 | Pembelian mencakup supplier, PO, tanggal faktur, nomor faktur dan pajak. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-016 | Pemilihan supplier menggunakan daftar; keterbatasan input keyboard pada aplikasi lama. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-017 | Penggunaan kode berdasarkan outlet. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-018 | Diskon supplier dan PPN. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-019 | Konfirmasi perubahan harga, harga lama, harga baru dan persentase keuntungan. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-020 | Retur pembelian berupa penggantian barang atau kompensasi nilai. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-021 | Retur berdasarkan faktur dan kuantitas pembelian asli. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-022 | Histori retur per supplier. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-023 | Pemilihan tanggal otomatis pada pencarian. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-024 | Mutasi digunakan apabila terdapat cabang; belum digunakan secara aktif. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-025 | Pengaturan logo, header dan footer struk. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-026 | Pengaturan akun dan akses menu pengguna. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-027 | Laporan berdasarkan hari, barang dan supplier. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-028 | Jatuh tempo faktur dan kebutuhan pengingat pembayaran. | Laporan koordinator; Kebutuhan pengguna; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-029 | Pemisahan laporan pembayaran yang telah diselesaikan. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-030 | Kode berdasarkan klien; aturan pembentukan kode perlu dikonfirmasi. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-031 | Laporan pembelian berdasarkan departemen dan supplier. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-032 | Laporan berdasarkan waktu, periode dan perusahaan. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-033 | Kartu stok dan histori pembelian serta penambahan barang. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-034 | Pencarian daftar produk berdasarkan supplier. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-035 | Aktivitas produk dan histori barang masuk atau terjual. | Laporan koordinator; Observasi antarmuka | REPORTED; PENDING VALIDATION |
| NOT-036 | Diskon per barang pada kasir. | Laporan koordinator; Observasi antarmuka; Kebutuhan pengguna | REPORTED; PENDING VALIDATION |
| NOT-037 | Kode promo berdasarkan periode dengan histori yang tetap tersedia. | Laporan koordinator; Observasi antarmuka; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-038 | Kelompok member, penggunaan kredit dan registrasi member pada kasir. | Laporan koordinator; Observasi antarmuka; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-039 | Kode faktur edisi sebagai referensi pencatatan; makna perlu dikonfirmasi. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-040 | Nomor faktur transaksi sebagai referensi pembayaran. | Laporan koordinator; Observasi antarmuka; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-041 | Reset stok disertai pembatasan transaksi selama pekerjaan opname. | Laporan koordinator; Aturan bisnis belum dikonfirmasi | REPORTED; PENDING VALIDATION |
| NOT-042 | Stock opname berdasarkan rak. | Laporan koordinator; Observasi antarmuka; Kebutuhan pengguna | REPORTED; PENDING VALIDATION |
| NOT-043 | Pareto sebagai analisis prioritas produk; formula sebenarnya perlu dikonfirmasi. | Laporan koordinator; Aturan bisnis belum dikonfirmasi; Interpretasi teknis | REPORTED; PENDING VALIDATION |
| NOT-044 | AutoSave dan pemulihan ketika listrik padam. | Laporan koordinator; Kebutuhan pengguna; Aturan bisnis belum dikonfirmasi; Interpretasi teknis | REPORTED; PENDING VALIDATION |


## 10. Module-by-Module Observation Results

### DB — Dashboard

Temuan terkait: MAPPING PENDING.
NOT OBSERVED untuk fungsi dashboard/monitoring khusus sebagai sistem tersendiri. Arah target merupakan PROPOSED: ringkasan agregat dari laporan yang direkonsiliasi, tanpa mengarang formula.
### PD — Barang dan harga

Temuan terkait: F03, F05, F08, F09, F10, F11, F13, F15, F16, F18, F19, F20, F21, F22, F23, F24, F25, F26, F27, F60, F61, F72, F84.
Ringkasan: Multi-satuan; Kode departemen; Master produk komprehensif; Harga dasar, pajak dan open price; Harga grosir, kelompok harga dan varian; Daftar produk dengan informasi analitis; Histori produk baru dan penggantian; Audit perubahan harga; Pemilihan produk; Indikasi perbedaan markup dan margin; Struktur paket produk; Konfigurasi grosir; Master departemen; Master jasa dan diskon; Kebijakan stok kosong dan harga di bawah HPP; Promo berdasarkan periode; Cetak label harga; Konversi kemasan dan harga grosir; Cetak barcode stiker; Lookup produk; Pencarian produk berdasarkan nama; Konversi satuan produk; Konfirmasi perubahan harga.

Implikasi: Evaluasi kontrak master, satuan, harga dan histori; jangan mengaktifkan aturan tanpa persetujuan. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### SP — Supplier dan pembelian

Temuan terkait: F02, F04, F07, F17, F28, F41, F70, F71, F78, F79, F80, F81, F82, F83, F86.
Ringkasan: Pembelian tempo; Pajak dan diskon pembelian; Konsinyasi; Master supplier dan principal; Identitas supplier berbentuk teks; Laporan pembelian harian; Pratinjau cetak faktur; Purchase order; Laporan pembelian per supplier; Laporan pembelian tempo; Anomali nilai NaN; Diskon seluruh baris barang; Presisi harga satuan; Retur pembelian berdasarkan faktur; Konsinyasi pada laporan pembelian.

Implikasi: Evaluasi alur faktur, supplier dan rekonsiliasi pembelian. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### IV — Inventaris

Temuan terkait: F01, F06, F14, F39, F40, F44, F45, F46, F47, F48, F49, F50, F85.
Ringkasan: Kartu stok dan histori mutasi; Mutasi antar-outlet; Penilaian persediaan; Enam fungsi stock opname dan recovery; Pembatalan pengiriman mutasi; Reset stok berdasarkan departemen dan periode; Pemisahan petugas opname; Penilaian selisih opname; Copy master data antar-outlet; Revisi stok terpisah; Recovery transaksi; Recovery departemen; Mutasi antar-outlet.

Implikasi: Evaluasi mutasi append-only, saldo, opname dan recovery tanpa menghapus histori. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### CS — Kasir

Temuan terkait: F32, F33, F52, F53, F59, F62, F65, F66, F68, F75.
Ringkasan: Card sebagai kategori pembayaran nontunai; Master metode pembayaran card; Konfirmasi shift; Struktur checkout dan identitas perangkat; Bukti kategori pembayaran transfer; Perubahan kuantitas; Retur penjualan terpisah; Referensi transaksi asli pada retur; Identitas perangkat, bukan bukti jumlah PC; Jumlah pembayaran tunai dan kembalian.

Implikasi: Evaluasi checkout, metode bayar, ownership dan retry; jangan menganggap integrasi bank. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### MB — Membership

Temuan terkait: F29, F30, F31, F54, F55, F56, F57, F63, F64, F69, F73.
Ringkasan: Kelompok member; Harga khusus kelompok member; Kualitas dan privasi data member; Histori barang yang dibeli member; Diskon dan nilai transaksi member; Penjualan berdasarkan kelompok; Rekonsiliasi piutang; Informasi piutang pada kasir; Pembayaran piutang member; Transaksi kredit member dalam jumlah besar; Drill-down transaksi kredit.

Implikasi: Evaluasi identitas, privasi, kredit dan ledger piutang terpisah dari alokasi. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### FN — Keuangan

Temuan terkait: F67, F76.
Ringkasan: Setoran dengan arus kas negatif; Rekonsiliasi setoran kasir.

Implikasi: Evaluasi rekonsiliasi kas, metode bayar dan setoran. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### RP — Laporan

Temuan terkait: F12, F42, F43, F51, F58, F74.
Ringkasan: Aktivitas produk; Pareto; Last Pareto dan rekomendasi pembelian; Laporan penjualan bulanan; Referensi eksternal Pareto; Laporan penjualan harian.

Implikasi: Evaluasi dataset, filter dan definisi metrik; bukan dashboard custom otomatis. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### SE — Pengaturan dan akses

Temuan terkait: F34, F35, F36, F37, F38, F77.
Ringkasan: Penggantian password; Izin menu per pengguna; Pengelolaan akun; Struktur navigasi aplikasi; Konfigurasi printer dan isi struk; Halaman utama dan autentikasi.

Implikasi: Evaluasi izin backend, konfigurasi, audit dan keamanan. Status: OBSERVED SUMMARY/INFERRED; validasi proses aktual pending. Detail bukti dan pengecualian lihat §7–8.
### ON — Monitoring online

Temuan terkait: MAPPING PENDING.
NOT OBSERVED untuk fungsi dashboard/monitoring khusus sebagai sistem tersendiri. Arah target merupakan PROPOSED: SQLite → antrean → Sheets/Apps Script receiver → Looker Studio; Telegram kandidat, akses read-only, kuota diverifikasi.

## 11. Business Process Findings

| Alur | Ringkasan proses | Validasi wajib |
| --- | --- | --- |
| Pembelian | Supplier/PO → faktur, tempo, satuan, diskon dan PPN → konfirmasi perubahan harga | BIZ-01, 04–08, 10; waktu pengakuan, pembulatan dan retur |
| Retur beli | Cari faktur asli dan kuantitas; penggantian barang atau kompensasi dilaporkan | Batas jumlah, persetujuan, dampak stok/utang/kas |
| Penjualan | Member bila relevan → scan/cari → kuantitas/diskon → pembayaran → struk | BIZ-07, 12–17, 25; bukti eksternal, retry dan void/refund |
| Retur jual | Cari transaksi asli → retur → stok dan laporan | Aturan pengembalian uang, metode, batas dan izin |
| Opname | Reset/pembatasan transaksi dilaporkan → hitung per rak → resume/selisih | BIZ-11; pembekuan, cutoff, persetujuan, tanpa reset destruktif |
| Piutang | Identifikasi member → kredit → pembayaran → saldo akhir | BIZ-12–16; pisahkan alokasi, piutang dan kas |
| Setoran | Rekap shift berdasarkan metode, retur, pembayaran piutang dan selisih | BIZ-17, 25; formula dan sumber bukti |
| Mutasi | Outlet asal/tujuan; dilaporkan belum aktif | Rencana bertahap; tidak mengubah baseline lokal |

Alur di atas adalah rekonstruksi dari ringkasan, bukan walkthrough transaksi aktual yang telah diuji.

## 12. Calculation and Reconciliation Examples

### 12.1 Markup dan margin

Biaya Rp2.905, harga jual Rp3.500, selisih Rp595. Markup = 595/2.905 × 100 = 20,4819% (≈20,48%); margin = 595/3.500 × 100 = 17%. Ini tidak membuktikan formula RitelTeam secara umum.

### 12.2 Konversi kemasan

Contoh 1 dus = 24 PCS dan produk lain 1 dus = 40 PCS. Dua dus masing-masing menjadi 48 dan 80 PCS, hanya ilustrasi aritmetika. Rasio per produk/satuan; barcode, harga, kuantitas dasar berbeda.

### 12.3 Presisi harga

OBS2-091 menunjukkan harga satuan pecahan menurut ringkasan. Evaluasi integer berskala atau desimal eksak, batas presisi, waktu pembulatan dan alokasi selisih; tidak menetapkan strategi final.

### 12.4 Rekonsiliasi setoran

| Komponen | Nilai |
|---|---:|
| Penjualan tunai | Rp822.000 |
| Card | Rp3.026.200 |
| Kredit | Rp354.500 |
| Total penjualan | Rp4.202.700 |
| Pembayaran piutang tunai | Rp95.000 |
| Penerimaan tunai dari dua komponen | Rp917.000 |

822.000 + 3.026.200 + 354.500 = 4.202.700; 822.000 + 95.000 = 917.000. Bukan total kas laci atau formula setoran final: modal, retur, kas keluar dan selisih belum diperhitungkan.

### 12.5 Pareto

F42–43 dan F58: prioritas produk dan Last Pareto; jangan memaksakan 80/20 atau mengklaim formula rekomendasi pembelian diketahui. Omzet, laba, kuantitas, aging, ABC dan reorder point adalah kandidat.

### 12.6 Anomali NaN

OBS2-089/099: indikasi representasi nilai tempo; penyebab belum diketahui. Uji nilai null, kosong, invalid dan pembagian nol pada V2 tanpa menyimpulkan penyebab RitelTeam.

### 12.7 Gangguan daya

Pisahkan draft belum commit, pembayaran eksternal belum terverifikasi, transaksi committed, struk gagal, sinkronisasi tertunda. AutoSave bukan jaminan zero data loss; pemulihan perlu pengujian per state.

## 13. Hardware and Operational Findings

NOT-013 melaporkan dua shift; NOT-014 akun masing-masing. OBS2-068/084 menunjukkan identitas perangkat menurut ringkasan, bukan jumlah PC. Baseline satu PC kasir adalah arah V2, bukan hasil penghitungan perangkat. Model scanner, thermal printer, cash drawer, spesifikasi PC, versi Windows, koneksi EDC, pengujian offline dan registrasi perangkat: NOT OBSERVED. BIZ-20/24/25 tetap pending. ADD-002, 011, 014 merupakan usulan peningkatan lintas modul, shortcut dan test print. Uji perangkat hanya dengan izin dan fixture.

## 14. Security and Authorization Findings

OBS2-041–045 dan NOT-026 menunjukkan pengaturan sandi, akun dan akses menu sebagai ringkasan. Tidak membuktikan enforcement backend atau ownership. OBS1-015 dan F31 memerlukan penyamaran data member. Target empat role desktop SYSTEM_ADMIN, ADMIN, CASHIER, STOCK_CREW menggantikan arah tiga role pada baseline dokumen lama hanya sebagai arah perencanaan baru; persetujuan akses operasional belum ada. Manajer/Owner read-only bukan role desktop. SYSTEM_ADMIN untuk pemeliharaan, bukan akses bebas transaksi. Remote support memerlukan izin; tidak ada backdoor, password universal atau kredensial tersembunyi. Audit, least privilege, pembatasan resource dan negative test wajib dirancang A-02.

## 15. Reliability and Recovery Findings

NOT-044 merupakan laporan AutoSave/pemulihan listrik, bukan hasil uji crash. OBS2-049/057/058 hanya menunjukkan menu recovery menurut ringkasan. Pertahankan transaksi SQLite atomik, retry idempoten, recovery draft yang dibedakan dari commit, struk ulang tanpa transaksi ganda, serta antrean cloud nonblocking. ADD-001/008/015/016/024–030 merupakan target, bukan bukti existing. Uji pemadaman proses sebelum/sesudah commit, pembayaran eksternal ambigu, kegagalan printer, backup rusak, restore salinan, upgrade dan rollback. Jangan menjalankan skenario pada data produksi.

### Kandidat matriks pengujian ADD-015 (REV-05)

Semua baris adalah rencana, status NOT RUN; ambang, durasi, fixture dan perangkat disahkan sebelum pengujian. Catat versi/commit, lingkungan, input, hasil aktual, log tersamarkan dan rekonsiliasi.

| Skenario | Bukti penerimaan yang direncanakan | Status |
| --- | --- | --- |
| Soak dan endurance | Operasi berulang lintas shift; ukur memori, latency, antrean dan integritas | NOT RUN |
| Stress dan volume | Katalog 50.000 produk; benchmark usulan 100.000 produk, 200.000 barcode, 5 juta detail; ukur waktu dan stabilitas | NOT RUN |
| Gangguan daya | Pulihkan draft/status commit pada perangkat uji; rekonsiliasi transaksi | NOT RUN |
| Penyimpanan penuh/gagal tulis | Tolak commit tak lengkap, tampilkan error dan pulihkan tanpa duplikasi | NOT RUN |
| Printer dan scanner gagal | Transaksi committed tetap tersedia, cetak ulang aman dan input alternatif | NOT RUN |
| Gangguan jaringan | Operasi lokal tetap berjalan; retry antrean dan deduplikasi setelah pulih | NOT RUN |
| Crash sebelum/sesudah commit | Rollback sebelum commit; sesudah commit retry mengembalikan hasil asli | NOT RUN |
| Pembayaran eksternal ambigu | Tahan retry pembayaran sampai bukti eksternal direkonsiliasi; jangan menganggap atomik dengan SQLite | NOT RUN |
| Backup invalid dan restore | Tolak cadangan rusak, pulihkan salinan valid dan cocokkan saldo | NOT RUN |
| Migrasi, update dan rollback | Uji salinan data historis, checksum, kompatibilitas dan recovery versi | NOT RUN |
| Rekonsiliasi uang, stok, utang dan piutang | Cocokkan ledger, saldo, laporan, setoran dan referensi transaksi | NOT RUN |
| Security regression | Uji akses tanpa sesi, role salah, ownership, kebocoran log dan pemisahan sandbox | NOT RUN |
| UAT dan pilot operasional | Operator dan pengelola menilai alur nyata dengan SOP disahkan, bukti dan keputusan GO/NO-GO | NOT RUN |

## 16. Reporting and Analytics Findings

OBS1-001–003/005–008/011–014 dan OBS2-002/003/007/014/016–018/046/051/059/060/064/065/067/077/084/086/088/089/097/099 menunjukkan ragam laporan menurut ringkasan. Prioritaskan dataset konsisten untuk penjualan, margin, stok, pembelian, tempo, retur, member dan setoran. Bedakan penjualan kredit dari arus kas; histori biaya/harga tidak dihitung ulang dari master terkini. Laporan dapat dicetak dan dilaporkan tidak diedit langsung (NOT-011). Formula, periode, timezone, pajak, HPP dan rekonsiliasi belum disahkan. Monitoring awal Sheets/Looker Studio; jangan menambah backend dashboard custom hanya karena grafik baru.

## 17. Additional Requirements Register

| ID | Kebutuhan target | Cakupan perencanaan | Persetujuan bisnis/desain | Implementasi/pengujian | Batas/validasi |
| --- | --- | --- | --- | --- | --- |
| ADD-001 | AutoSave dan Automatic Crash Recovery | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-002 | Barcode scanner lintas modul | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-003 | Perhitungan pajak, harga dan faktur otomatis | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-004 | Laporan admin komprehensif | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-005 | Rekonsiliasi antarlaporan | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-006 | Scalability dan performance | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-007 | Impor data massal | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-008 | Pembaruan aplikasi tanpa kehilangan data | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-009 | Pusat notifikasi operasional | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-010 | Diagnostik kesehatan sistem | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-011 | Shortcut keyboard | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-012 | Pengaturan identitas dan kebijakan toko | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-013 | Pengaturan isi dan template struk | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-014 | Konfigurasi printer dan test print | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-015 | Pengujian keandalan jangka panjang | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Lihat matriks 13 skenario §15; seluruh NOT RUN. |
| ADD-016 | Rollback dan pemulihan setelah pembaruan | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-017 | System Administrator atau Super Admin | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Role SYSTEM_ADMIN lokal dengan least privilege; bukan akun remote. |
| ADD-018 | System Control Center lokal | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Pusat kendali lokal untuk diagnostik, backup dan pemeliharaan berizin. |
| ADD-019 | Feature flags | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Feature flags default aman, audit perubahan; tidak menggantikan permission backend. |
| ADD-020 | Indikator progres proses berat | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Progres proses berat, status gagal dan pemulihan; jangan memblokir checkout. |
| ADD-021 | Support bundle dan diagnostik | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Support bundle opt-in, disamarkan dan dibatasi; tanpa password/database/PII default. |
| ADD-022 | Akses pemeliharaan aman | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Akses pemeliharaan dengan persetujuan, batas waktu, pencabutan dan audit; recovery tidak bergantung satu developer. |
| ADD-023 | Zero-Cost Developer Control Center | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Portal autentikasi terpisah dan registrasi instalasi unik; verifikasi kuota, lisensi, keamanan dan biaya. |
| ADD-024 | Business Continuity Plan | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-025 | Disaster Recovery Plan | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-026 | Emergency Account Recovery | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-027 | Pilot dan rollback operasional | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-028 | Monitoring pascarilis | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-029 | SOP pemeliharaan dan dukungan teknis | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |
| ADD-030 | Serah terima tanggung jawab pemeliharaan | IN SCOPE — REKONSILIASI A-02 | PENDING VALIDATION — bisnis dan desain | UNVERIFIED / NOT RUN | Rekonsiliasi dengan requirement existing pada A-02; belum menjadi persetujuan bisnis atau bukti RitelTeam. |

Ketiga dimensi independen. IN SCOPE berarti seluruh 30 ADD dipertahankan atas arah perencanaan koordinator; tidak berarti SOP, desain final, P0 atau penerimaan produksi. UNVERIFIED/NOT RUN berarti revisi ini tidak memeriksa implementasi atau menjalankan tes; tidak menyatakan fungsi pasti belum ada.

### Batas teknis ADD-017–023 (REV-06)

SYSTEM_ADMIN adalah role teknis lokal target dengan izin pemeliharaan eksplisit, bukan akses bebas transaksi. Developer Control Center adalah kandidat portal monitoring dengan autentikasi terpisah; akun lokal tidak otomatis memberi akses remote. Registrasi instalasi menggunakan identitas unik dan kredensial terbatas, dapat dicabut. Telemetri kandidat: versi aplikasi, status terakhir, backup (status/umur), kapasitas penyimpanan, error tersamarkan dan antrean sinkronisasi. Jangan mengirim password, database SQLite atau data pribadi pelanggan secara default. Support bundle harus disamarkan, ditinjau dan dibagikan dengan izin.

Akses pemeliharaan harus disetujui pengelola, terbatas pada tugas dan durasi, dapat dicabut, serta tercatat dalam audit; pemulihan darurat tidak boleh bergantung pada satu pengembang. Quick Assist atau alat remote support yang sesuai merupakan kandidat dengan persetujuan operator/pengelola, bukan akses permanen. Tidak ada backdoor atau password universal. Google Apps Script Web App, Google Sheets dan Telegram adalah kandidat layanan tanpa langganan wajib; autentikasi, keamanan, kuota, ketentuan penggunaan komersial dan biaya harus diverifikasi sebelum implementasi. Monitoring asinkron tidak boleh memblokir transaksi offline. Target Rp0 adalah biaya langganan software, bukan jaminan biaya perangkat, internet, dukungan atau seluruh operasional nol.

### Arah pengembangan setelah observasi

- Electron, React, Vite, TypeScript, Node.js dan SQLite tetap dipertahankan.
- SQLite lokal merupakan sumber kebenaran operasional.
- Operasional kasir wajib berjalan offline.
- Baseline satu PC kasir dan dua shift.
- Tidak menggunakan LAN atau distributed database untuk baseline awal.
- Seluruh fitur observasi masuk perencanaan produk dengan aktivasi bertahap.
- Multi-outlet tetap direncanakan meskipun belum digunakan.
- Empat role desktop target: SYSTEM_ADMIN, ADMIN, CASHIER dan STOCK_CREW.
- Dua profil bisnis online: Manajer dan Owner, dengan akses read-only.
- System Administrator memiliki fungsi pemeliharaan teknis, bukan akses bebas terhadap transaksi pelanggan.
- Developer Control Center merupakan usulan monitoring teknis melalui layanan tanpa biaya langganan wajib.
- Monitoring tidak boleh menjadi dependensi transaksi offline.
- Remote support membutuhkan persetujuan pengelola.
- Tidak menggunakan backdoor, password universal atau kredensial tersembunyi.
- Google Sheets, Apps Script, Looker Studio dan Telegram Bot merupakan kandidat integrasi dengan kuota serta ketentuan penggunaan yang harus diverifikasi.
- Pengaturan shortcut final ditentukan bersama operator.
- Pengaturan struk meliputi identitas toko, logo, header, footer, isi struk, printer, ukuran kertas, pratinjau dan test print.
- Konfigurasi isi struk tidak boleh menghilangkan informasi transaksi wajib atau mengubah histori transaksi.
- Kapasitas target awal 50.000 produk; benchmark usulan mencakup 100.000 produk, 200.000 barcode dan 5 juta detail transaksi.
- Benchmark tersebut merupakan target pengujian, bukan hasil pengujian yang telah dicapai.

Pisahkan keputusan koordinator mengenai cakupan perencanaan dari persetujuan pengelola mengenai kebijakan operasional, akses teknis dan SOP produksi.
Semua butir di atas merupakan arah perencanaan yang dilaporkan, bukan hasil pengujian atau persetujuan pengelola. Kapasitas 50.000 produk dan benchmark 100.000 produk, 200.000 barcode serta 5 juta detail transaksi belum diuji.

## 18. Evidence-to-Finding Traceability Matrix

| Bukti | Temuan kandidat | Dasar | Status |
| --- | --- | --- | --- |
| OBS1-001 | F42 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-002 | F57 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-003 | F67, F76 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-004 | F08 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-005 | F51 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-006 | F12 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-007 | F13 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-008 | F15 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-009 | F39 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-010 | F39, F46 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-011 | F79, F86 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS1-012 | MAPPING PENDING | Belum ada padanan temuan spesifik yang cukup didukung ringkasan | MAPPING PENDING |
| OBS1-013 | MAPPING PENDING | Belum ada padanan temuan spesifik yang cukup didukung ringkasan | MAPPING PENDING |
| OBS1-014 | MAPPING PENDING | Belum ada padanan temuan spesifik yang cukup didukung ringkasan | MAPPING PENDING |
| OBS1-015 | F31 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-001 | F02, F04 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-002 | F78 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-003 | F78 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-004 | F01 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-005 | F01, F06 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-006 | F01 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-007 | F02, F07, F79, F86 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-008 | F02, F03, F04 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-009 | F05 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-010 | MAPPING PENDING | Belum ada padanan temuan spesifik yang cukup didukung ringkasan | MAPPING PENDING |
| OBS2-011 | F08 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-012 | F08, F11 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-013 | F09, F18 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-014 | F12 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-015 | MAPPING PENDING | Belum ada padanan temuan spesifik yang cukup didukung ringkasan | MAPPING PENDING |
| OBS2-016 | F13 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-017 | F14 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-018 | F15 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-019 | F16 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-020 | F16, F60 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-021 | F17, F28 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-022 | F09, F18 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-023 | F19 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-024 | F10, F20, F26 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-025 | F21 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-026 | F21 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-027 | F22 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-028 | F23 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-029 | F17 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-030 | F24 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-031 | F25, F27 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-032 | F17 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-033 | F29 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-034 | F30 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-035 | F29, F31 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-036 | F31 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-037 | F32, F33, F59 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-038 | F32, F33 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-039 | F25, F26 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-040 | F27 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-041 | F34 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-042 | F35 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-043 | F36 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-044 | F35 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-045 | F36 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-046 | F41 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-047 | F37 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-048 | F38 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-049 | F39 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-050 | F40 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-051 | F43 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-052 | F44 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-053 | F45 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-054 | F46 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-055 | F47 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-056 | F48 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-057 | F49 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-058 | F50 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-059 | F42 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-060 | F51 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-061 | F52 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-062 | F54 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-063 | F58 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-064 | F56 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-065 | F57 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-066 | F53 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-067 | F56 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-068 | F53 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-069 | F32, F59 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-070 | F52 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-071 | F60 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-072 | F61 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-073 | F62 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-074 | F63 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-075 | F65 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-076 | F65, F66 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-077 | F67, F76 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-078 | F64 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-079 | MAPPING PENDING | Belum ada padanan temuan spesifik yang cukup didukung ringkasan | MAPPING PENDING |
| OBS2-080 | F70 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-081 | F71 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-082 | F03, F26, F72 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-083 | F73 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-084 | F68, F74 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-085 | F75 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-086 | F76 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-087 | F77 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-088 | F78 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-089 | F02, F79, F80 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-090 | F81 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-091 | F82 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-092 | F83 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-093 | F83 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-094 | F15, F84 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-095 | F85 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-096 | F06, F85 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-097 | F07, F86 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-098 | F83 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |
| OBS2-099 | F79, F80 | Kesamaan deskripsi spesifik; crosswalk asli belum tersedia | MAPPING PENDING |

REV-01: relasi kandidat dibatasi pada deskripsi spesifik dan diselaraskan dua arah pada §7, §8 dan §18. Relasi generik atau tidak cukup didukung (misalnya diskon member F55 dan besaran kredit F69) dilepas; identitas temuan tetap dipertahankan. OBS2-004 adalah kandidat kartu stok kosong, bukan bukti histori terisi. Relasi F10 hanya mendukung aspek grosir; kelompok harga dan varian tetap perlu validasi. Tidak ada pasangan F–OBS yang diklaim persis terverifikasi. Bila tidak ada kandidat, pertahankan ID tanpa relasi sampai koordinator mengonfirmasi. Relasi bukan bukti pemenuhan requirement.

## 19. Business Rule Validation Register

| ID | Aturan | Requirement baseline | Sinyal relevan (bukan penutupan) | Validasi yang diperlukan | Status |
| --- | --- | --- | --- | --- | --- |
| BIZ-01 | Konversi stok PCS, dus dan paket | FR-002, FR-003, BR-01 | F03,F26,F72 | Satuan dasar, rasio dan pembulatan. | PENDING VALIDATION |
| BIZ-02 | Barcode setiap satuan atau varian | FR-004, BR-02 | F16,F60,F72 | Identitas dan cara pemindaian. | PENDING VALIDATION |
| BIZ-03 | Produk paket vs varian penjualan | FR-005, FR-006, FR-007, BR-03 | F19,F10 | Relasi produk dan dampak pengurangan stok. | PENDING VALIDATION |
| BIZ-04 | Formula HPP | FR-008, FR-016, BR-04 | F14,F18 | Metode dan waktu perubahan biaya; belum dipilih. | PENDING VALIDATION |
| BIZ-05 | Formula markup dan margin | FR-008, BR-05 | F18 | Definisi dan aturan pembulatan. | PENDING VALIDATION |
| BIZ-06 | PPN | FR-008, BR-06 | F04,F09 | Status perpajakan SAM Mart dan ketentuan yang berlaku; jangan menetapkan tarif tanpa validasi. | PENDING VALIDATION |
| BIZ-07 | Kewenangan diskon | FR-011, FR-012, BR-07 | F22,F24,F81 | Role, batas dan persetujuan. | PENDING VALIDATION |
| BIZ-08 | Prosedur penerimaan | FR-014, BR-08 | F02,F04,F71 | Pemeriksaan barang, selisih, dan pencatatan. | PENDING VALIDATION |
| BIZ-09 | Persetujuan pembayaran supplier dari kasir | FR-040, BR-17 | F67,F76 | Otorisasi, bukti dan dampak setoran. | PENDING VALIDATION |
| BIZ-10 | Faktur pembelian dan faktur pajak | FR-017, FR-018, BR-09 | F02,F70,F83 | Format, lokasi, akses dan retensi. | PENDING VALIDATION |
| BIZ-11 | Stock opname | FR-020, FR-021, BR-10 | F39,F44–46 | Jadwal, pembekuan stok, selisih dan persetujuan. | PENDING VALIDATION |
| BIZ-12 | Batas kredit member | FR-034, FR-035, BR-14 | F57,F63,F69 | Kelayakan, limit, dan pengendalian. | PENDING VALIDATION |
| BIZ-13 | Alokasi belanja bulanan | FR-038, BR-15 | NOT-010 | Besaran, waktu dan sumber alokasi. | PENDING VALIDATION |
| BIZ-14 | Sisa alokasi pergantian bulan | FR-039, BR-15 | NOT-010 | Kebijakan carry-over atau reset. | PENDING VALIDATION |
| BIZ-15 | Pelunasan piutang dan potongan gaji | FR-036, FR-037, BR-16 | F64,F57 | Prosedur, bukti dan rekonsiliasi. | PENDING VALIDATION |
| BIZ-16 | Pemisahan alokasi dan piutang | FR-035, FR-038, BR-15 | F57,F64 | Definisi saldo dan transaksi; jangan menyamakan keduanya. | PENDING VALIDATION |
| BIZ-17 | Laporan dan struk setoran akhir shift | FR-032, FR-041, BR-13, BR-17 | F67,F76 | Format, klasifikasi pembayaran, modal/selisih. | PENDING VALIDATION |
| BIZ-18 | Ekspor Ritelteam POS | DM-01 | OBS1-012 | Format, cakupan, kolom dan akses. | PENDING VALIDATION |
| BIZ-19 | Migrasi data | DM-02, DM-03, DM-04 | NOT OBSERVED | Pemetaan, saldo awal, validasi dan rollback. | PENDING VALIDATION |
| BIZ-20 | Printer, scanner, cash drawer dan PC | DM-05 | F38,F68 | Model, driver, spesifikasi dan uji fisik. | PENDING VALIDATION |
| BIZ-21 | Hak akses setiap pengguna | FR-042, FR-043, FR-048, NFR-03, CT-02, BR-18 | F34–36 | Role, ownership dan pemisahan tugas. | PENDING VALIDATION |
| BIZ-22 | Persetujuan jarak jauh | CT-04 | NOT OBSERVED | Kebutuhan dan otoritas; di luar monitoring awal. | PENDING VALIDATION |
| BIZ-23 | Tanggal go-live resmi | DM-04, CT-05 | NOT OBSERVED | Persetujuan pengelola setelah seluruh gate terpenuhi. | PENDING VALIDATION |
| BIZ-24 | Topologi perangkat desktop | CT-02 | F68 | Satu PC kasir adalah baseline; tiga role desktop (Admin, Kasir, Kru Stok) merupakan baseline historis BIZ-24. Empat role desktop termasuk SYSTEM_ADMIN merupakan arah perencanaan terbaru, bukan persetujuan topologi atau izin produksi. Jumlah role tidak menentukan jumlah perangkat fisik. Konfirmasi apakah Admin dan Kru Stok menggunakan PC yang sama, terpisah atau pola lain sebelum implementasi; tidak menetapkan LAN, distributed database atau multi-PC synchronization. | PENDING VALIDATION |
| BIZ-25 | Pembayaran kartu melalui EDC | FR-027, BR-11 | F32,F33,F59 | Validasi SOP pemeriksaan hasil, nominal, bukti, kegagalan, pencatatan dan rekonsiliasi; bukan integrasi API bank otomatis. | PENDING VALIDATION |


## 20. Ambiguities and Contradictions

| ID | Ketidakpastian | Detail | Status |
| --- | --- | --- | --- |
| U-01 | Asli bukti dan crosswalk | Seluruh foto dan pasangan F–OBS belum diverifikasi. | PENDING VALIDATION |
| U-02 | Duplikasi | Tiga pasangan/grup serupa; hash dan jumlah unik belum diketahui. | PENDING VALIDATION |
| U-03 | Jenis bukti tahap kedua | 99 foto dilaporkan, OBS2-063 referensi eksternal; konfirmasi jenis berkas. | PENDING VALIDATION |
| U-04 | Faktur | NOT-001 dan NOT-039 makna jumlah/edisi faktur belum jelas. | PENDING VALIDATION |
| U-05 | Kode | NOT-017/030 pembentukan kode outlet/klien belum jelas. | PENDING VALIDATION |
| U-06 | Harga | HPP, markup, margin, presisi dan pembulatan belum final. | PENDING VALIDATION |
| U-07 | Pajak | Status perpajakan, tarif, faktur dan dasar pajak belum disahkan. | PENDING VALIDATION |
| U-08 | Diskon | Kewenangan, kombinasi promo, grosir, harga kelompok dan open price. | PENDING VALIDATION |
| U-09 | Konsinyasi dan tempo | Pengakuan kewajiban, jatuh tempo, retur dan kompensasi. | PENDING VALIDATION |
| U-10 | Opname | Reset, pembatasan transaksi, cutoff, petugas dan persetujuan. | PENDING VALIDATION |
| U-11 | Mutasi | Multi-outlet direncanakan tetapi belum aktif; jangan mengasumsikan jaringan. | PENDING VALIDATION |
| U-12 | Card | Kategori transfer, QRIS, EDC dan bukti eksternal/rekonsiliasi. | PENDING VALIDATION |
| U-13 | Member | Limit kredit, alokasi, carry-over, pelunasan, potongan gaji dan privasi. | PENDING VALIDATION |
| U-14 | Setoran | Formula, arus negatif, poin yang belum digunakan dan kas keluar. | PENDING VALIDATION |
| U-15 | Retur | Batas dan otorisasi retur/refund/void, referensi transaksi asli. | PENDING VALIDATION |
| U-16 | Pareto | Formula dan algoritme rekomendasi tidak diketahui. | PENDING VALIDATION |
| U-17 | NaN | Penyebab teknis tidak diketahui. | PENDING VALIDATION |
| U-18 | Hardware | Identitas perangkat bukan jumlah PC; model/driver dan kompatibilitas belum diuji. | PENDING VALIDATION |
| U-19 | Recovery | AutoSave tidak membuktikan durabilitas seluruh state. | PENDING VALIDATION |
| U-20 | Akses teknis | Empat role target vs tiga role baseline; remote support belum diizinkan. | PENDING VALIDATION |
| U-21 | Integrasi | Kuota, biaya, privasi, last sync dan akses online belum diverifikasi. | PENDING VALIDATION |
| U-22 | Migrasi | Format ekspor lengkap, saldo awal, masa langganan dan izin data belum diketahui. | PENDING VALIDATION |
| U-23 | Scope dan jadwal | Demo 14 Desember dan go-live Januari bersyarat; aktivasi bertahap belum ditetapkan. | PENDING VALIDATION |
| U-24 | Benchmark | Target kapasitas belum diuji. | PENDING VALIDATION |
| U-25 | Snapshot | SHA baru dilaporkan berbeda dari baseline dokumen 3 Desember; HEAD tidak diperiksa. | PENDING VALIDATION |
| U-26 | Izin dan metode lapangan | Durasi, narasumber, izin screenshot dan prosedur aktual belum tercatat. | PENDING VALIDATION |
| U-27 | Shortcut/struk | Daftar shortcut, informasi wajib struk, printer dan template perlu persetujuan. | PENDING VALIDATION |


## 21. Observation Limitations

Foto asli, metadata, hash, catatan verbatim independen, narasumber dan bukti runtime tidak tersedia. Register ringkasan tidak membuktikan alur berhasil atau enforcement. Tidak ada inspeksi repository baru, pemeriksaan layanan eksternal, perangkat, atau data produksi. Dokumen baseline lokal digunakan sebagai pembanding bagian relevan; bukan audit lengkap. Tidak ada data pribadi yang sengaja disalin. Seluruh BIZ tetap pending; angka dan target bukan bukti penerimaan produksi.

## 22. Recommended Follow-up

1. Naazmi dan David konfirmasi manifest foto, jenis OBS2-063, duplikasi, izin, dan crosswalk F–OBS; simpan bukti tersamarkan.
2. David validasi BIZ-01–25, aturan baru pembelian tempo, konsinyasi, retur, promo, multi-outlet dan role teknis dengan pengelola.
3. Rahmat periksa HEAD dan baseline kode secara baca-saja pada tahap audit yang berwenang; verifikasi transaksi dan recovery di sandbox.
4. Syafroni validasi alur operator, shortcut, scan lintas modul dan struk.
5. Naazmi siapkan matriks pengujian perangkat, crash, rekonsiliasi, migrasi dan kapasitas.
6. Tentukan scope demo/go-live setelah review; jangan menjadikan seluruh ADD sebagai P0 otomatis.

## 23. Handover to Prompt A-02

Input A-02: seluruh OBS1/OBS2, F01–F86, NOT-001–044, ADD-001–030, register BIZ, ketidakpastian U-01–27 dan baseline requirement. Deduplikasi berdasarkan perilaku dan acceptance criteria, bukan menghapus ID. Petakan kebutuhan existing vs enhancement vs new vs deferred, tandai keputusan pengelola pending, dan rekonsiliasi empat role/multi-outlet dengan baseline tanpa mengaktifkan LAN. Jangan melanjutkan sebelum dokumen ini direview.

### Quality gate — pemeriksaan mandiri
| Pemeriksaan | Status | Alasan |
| --- | --- | --- |
| OBS1-001–014 | PASS | 14 ID ada |
| OBS1-015 | PASS | Catatan bukan foto |
| OBS2-001–099 | PASS | 99 ID berurutan |
| F01–F86 | PASS | 86 ID berurutan |
| NOT-001–044 | PASS | 44 ID berurutan |
| ADD-001–030 | PASS | 30 ID berurutan |
| Duplikasi tidak menggandakan kebutuhan | PARTIAL | ID dipertahankan; deduplikasi implementasi belum dilakukan |
| Super Admin dan Control Center | PASS | Target terpisah |
| Shortcut dan isi struk | PASS | Dicatat sebagai target |
| Perhitungan | PASS | Markup, margin, konversi dan setoran dihitung ulang |
| Ketidakpastian | PASS | 27 kelompok dicatat; bukan jumlah seluruh masalah lapangan |
| Klaim pengujian | PASS | Tidak ada hasil tes baru diklaim |
| Data pribadi | PASS | Tidak ada identitas member/rekening disalin dari ringkasan |
| Go-live | PASS | Target bersyarat |
| Akses sumber | PASS | Batas akses dinyatakan |
| Verifikasi visual dan hash foto | NOT RUN | Asli tidak tersedia |
| Crosswalk bukti persis | PARTIAL | Kandidat tematik saja |


### Quality gate revisi v0.1.1

| Pemeriksaan | Status | Alasan |
| --- | --- | --- |
| 25 bagian dan register existing | PASS | Perbandingan ID dan judul dengan v0.1.0 |
| Relasi F–OBS dua arah | PASS | Ketiga tabel dibandingkan sebagai himpunan pasangan; ID valid |
| Ketepatan crosswalk asli | PARTIAL | Kandidat tematik; foto dan crosswalk asli belum tersedia |
| REV-01–REV-07 | PASS | Perubahan dicatat pada §2, §7–8, §15, §17–19 dan riwayat |
| Makna sumber | PASS | Deskripsi bukti, judul temuan, notulensi dan nama ADD dipertahankan; implikasi dan relasi kandidat diperbarui |
| Kebutuhan utama | PASS | SYSTEM_ADMIN, struk, shortcut, Pareto, mutasi dan keandalan tetap tersedia |
| Persetujuan dan hasil uji | PASS | Tidak ada persetujuan baru atau klaim tes lulus; skenario §15 NOT RUN |
| Verifikasi foto, runtime dan layanan eksternal | NOT RUN | Tidak tersedia/tidak dilakukan dalam revisi dokumen |
| Revision History | PASS | v0.1.0 dipertahankan dan v0.1.1 ditambahkan |

## 24. References

- Naskah BATCH A — PROMPT A-01, 8 Desember 2026, register dan ringkasan koordinator (sumber utama).
- PROJECT-CONTEXT.md v0.1.1, §7, §10–18: baseline dan keputusan pending.
- REQUIREMENTS.md v0.1.1, register BIZ dan requirement.
- OBSERVATION-CHECKLIST.md v0.1.1, §3–4, §7–10: metode, izin dan validasi.
- PRD.md v0.4.0, §3–4, §7–10, §13: role, scope, alur dan gerbang.
- Repository referensi: https://github.com/ViDJeagerJaques/pos-minimarket-kampus; snapshot dilaporkan `09d990f56f157328da40327a3cff90b8c2cf4bc2`, tidak dibuka pada tahap ini.
- OBS2-063: referensi eksternal Pareto, judul/URL asli tidak tersedia.

## 25. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-08 | Konsolidasi awal register, kandidat pemetaan, notulensi, ADD, validasi dan batasan | DRAFT — PENDING REVIEW |

| 0.1.1 | 2026-12-08 | REV-01–07: ketertelusuran dua arah, 86 implikasi spesifik, tiga dimensi status ADD, gerbang demo/produksi/komersial, matriks keandalan, batas akses teknis, penjelasan historis BIZ-24. Tidak mengubah makna sumber atau menyatakan validasi lapangan baru. | DRAFT — PENDING REVIEW |
