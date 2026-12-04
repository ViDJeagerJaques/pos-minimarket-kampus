# OBSERVATION-CHECKLIST — SAM Mart POS

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Document | Observation Checklist |
| Project | SAM Mart POS |
| Version | 0.1.1 |
| Status | DRAFT — persiapan observasi; belum ada hasil lapangan |
| Last Updated | 2026-12-03 |
| Owner | Project Coordinator |
| Target Location | `docs/research/OBSERVATION-CHECKLIST.md` |
| Baseline | PROJECT-CONTEXT v0.1.1; REQUIREMENTS, FEATURES, ROADMAP v0.1.1 |
| Jadwal rencana | Senin, 7 Desember 2026; menunggu konfirmasi |
| Tanggal aktual / lokasi / durasi / izin | NOT OBSERVED |

## 2. Purpose and Scope

Panduan ini dipakai untuk mengamati proses retail aktual dan menutup ketidakpastian sebelum scope, SOP, PRD dan kontrak teknis disahkan. Aplikasi lama adalah Ritelteam POS; portal yang dilaporkan koordinator: https://www.ritelteampos.com/. Kasir dilaporkan memakai browser di PC minimarket, Admin memakai browser di HP terdaftar, dan aplikasi lama dilaporkan memerlukan internet. Mekanisme registrasi perangkat, autentikasi, topologi dan ketergantungan jaringan belum diverifikasi. Observasi belum berlangsung. Satu PC kasir adalah baseline aplikasi baru, bukan bukti jumlah perangkat lama; tiga role desktop bukan tiga perangkat terhubung. Tidak mengasumsikan LAN atau sinkronisasi multi-PC.

Observasi bukan audit keamanan, rekayasa balik, penyalinan kode/tampilan atau pembuktian bahwa semua usulan wajib dirilis. Pisahkan fakta terlihat, laporan narasumber, kebutuhan target, dan keputusan pengelola. Gunakan DEMO dan BIZ sebagai jejak sumber, bukan pertanyaan yang harus dijawab setuju. Poin demo ke-25 kosong dan tidak dibuatkan kebutuhan. P0 dalam register bukan otomatis wajib go-live.

## 3. Observation Ethics and Permissions

- [ ] Pengelola mengizinkan area, durasi, narasumber dan jenis bukti yang boleh diambil.
- [ ] Operator berwenang mengendalikan akses resmi; tidak meminta password, PIN, OTP, token, cookie atau akses akun pribadi.
- [ ] Utamakan demonstrasi baca-saja, data demo atau contoh sintetis. Tidak membuat penjualan produksi, koreksi stok, kas keluar, perubahan konfigurasi atau simulasi gangguan tanpa izin eksplisit dan prosedur aman. Jangan memutus internet toko untuk menguji kegagalan.
- [ ] Izin screenshot/foto terpisah; jika tidak diizinkan, catat deskripsi tanpa data pribadi. Samarkan nama, ID member, nomor telepon, rekening, nomor kartu, QR pembayaran, alamat, identitas pegawai dan informasi bisnis rahasia sebelum berbagi. Jangan mengambil kredensial sama sekali.
- [ ] Simpan bukti yang diperlukan saja dalam penyimpanan terbatas akses; sepakati retensi, pemilik dan penghapusan. Jangan unggah bukti mentah ke repository atau AI coding agent.
- [ ] Berhenti jika mengganggu layanan, narasumber menolak, atau akses tidak sah. Tandai NOT OBSERVED, bukan gagal/fitur tidak ada.

## 4. Preparation Checklist

| Cek | Persiapan | PIC usulan | Hasil |
|---|---|---|---|
| [ ] | Izin pengelola dan batas aktivitas | David | NOT OBSERVED |
| [ ] | Jadwal, durasi dan kontak pendamping | David | NOT OBSERVED |
| [ ] | Narasumber pengelola, Admin, Kasir, Kru Stok, keuangan bila tersedia | David | NOT OBSERVED |
| [ ] | Akses resmi dan data demo; operator yang menjalankan | Rahmat | NOT OBSERVED |
| [ ] | Izin screenshot, foto, catatan dan contoh dokumen | Naazmi | NOT OBSERVED |
| [ ] | Template anonim dan lokasi penyimpanan terbatas | Naazmi | NOT OBSERVED |
| [ ] | Contoh faktur pembelian/pajak, struk pelanggan, setoran, tagihan dan ekspor yang disamarkan | David | NOT OBSERVED |
| [ ] | Daftar perangkat dan kesiapan pencatatan spesifikasi tanpa mengubah konfigurasi | Rahmat | NOT OBSERVED |
| [ ] | Daftar pertanyaan dan pembagian pencatat | Syafroni | NOT OBSERVED |
| [ ] | Rencana 30/60/120 menit dan tindak lanjut jika tertunda | Naazmi | NOT OBSERVED |

## 5. Team Responsibilities

| Anggota | Fokus usulan | Keluaran |
|---|---|---|
| David | Kebutuhan bisnis, aturan data, harga, member, keputusan | Daftar SOP dan keputusan yang membutuhkan pengesahan |
| Syafroni | Alur UI, navigasi, formulir, usability | Urutan layar dan kendala kerja operator |
| Rahmat | Transaksi, validasi, integrasi, data, perangkat | Alur input/output, status gagal, peta perangkat dan kontrak data |
| Naazmi | Bukti, skenario gagal, checklist dan dokumentasi | Register OBS/EVD, catatan ketidakpastian dan pemeriksaan kelengkapan |

Pembagian ini usulan. Satu orang memimpin wawancara, satu mencatat; anggota lain mengamati tanpa mengulang pertanyaan. Pengelola menyetujui SOP; tim tidak menggantikannya.

## 6. Observation Priorities

Prioritas A (kritis): topologi, uang, stok, membership, akses, migrasi, syarat cutover. Prioritas B: informasi layar, format struk, laporan dan detail operasional pendukung. Prioritas C: opsi lanjutan seperti remote approval, lampiran dan drill-down. Jika waktu kurang, cari contoh nyata dan pemilik keputusan terlebih dahulu; jangan mengorbankan izin atau mengarang hasil. Semua jawaban tetap NOT OBSERVED sampai dicatat. Lihat Q-01–18 dan matriks §10.

## 7. Module Observation Checklists

Untuk setiap cek, centang hanya jika proses benar-benar diamati atau ditanyakan dan catat metode, OBS ID, EVD ID serta status; centang bukan persetujuan SOP. Apabila hanya dilaporkan, tandai REPORTED. Tidak tersedia tidak sama dengan tidak dibutuhkan.

### 7.1 A. Perangkat dan akses

PIC usulan: David, Rahmat, Naazmi.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| A-01 [ ] | Jumlah PC, perangkat Admin/Kru Stok dan pemakaian bersamaan/bergantian | NOT OBSERVED |
| A-02 [ ] | spesifikasi Windows, CPU, RAM, disk | NOT OBSERVED |
| A-03 [ ] | model printer, scanner, cash drawer dan driver | NOT OBSERVED |
| A-04 [ ] | login, registrasi perangkat, pergantian akun dan shift | NOT OBSERVED |
| A-05 [ ] | izin tiap role | NOT OBSERVED |
| A-06 [ ] | kebutuhan internet dan penanganan gangguan | NOT OBSERVED |

Bukti yang diminta: Inventaris perangkat dan matriks aktivitas per role; demonstrasi login oleh operator; contoh prosedur gangguan tanpa memutus jaringan produksi.

Jejak: BIZ-20, BIZ-21, BIZ-24, DEMO-14. Requirement: BR-18, CT-01, CT-02, DM-05, FR-031, FR-042, FR-043, FR-044, FR-048, NFR-01, NFR-03, NFR-07.

### 7.2 B. Master barang

PIC usulan: David, Syafroni.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| B-01 [ ] | Kategori | NOT OBSERVED |
| B-02 [ ] | satuan dasar dan jual | NOT OBSERVED |
| B-03 [ ] | PCS/dus/paket dan rasio | NOT OBSERVED |
| B-04 [ ] | barcode setiap satuan | NOT OBSERVED |
| B-05 [ ] | paket komponen | NOT OBSERVED |
| B-06 [ ] | varian | NOT OBSERVED |
| B-07 [ ] | diskon | NOT OBSERVED |
| B-08 [ ] | pencarian nama/barcode dan informasi hasil scan | NOT OBSERVED |

Bukti yang diminta: Contoh katalog dan label barcode tersamarkan; contoh perubahan stok dari satuan/varian/paket; tampilan pencarian.

Jejak: DEMO-01, DEMO-05, DEMO-06, DEMO-07, DEMO-09, DEMO-13, BIZ-01, BIZ-02, BIZ-03, BIZ-07. Requirement: BR-01, BR-02, BR-03, BR-07, FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-011, FR-012, FR-023, FR-024.

### 7.3 C. Harga dan supplier

PIC usulan: David, Rahmat.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| C-01 [ ] | Harga beli/jual | NOT OBSERVED |
| C-02 [ ] | HPP | NOT OBSERVED |
| C-03 [ ] | markup versus margin | NOT OBSERVED |
| C-04 [ ] | perlakuan pajak dan faktur pajak | NOT OBSERVED |
| C-05 [ ] | pembulatan | NOT OBSERVED |
| C-06 [ ] | perubahan harga beli | NOT OBSERVED |
| C-07 [ ] | penetapan/persetujuan harga jual | NOT OBSERVED |
| C-08 [ ] | supplier alternatif | NOT OBSERVED |

Bukti yang diminta: Contoh perhitungan aktual dan riwayat harga yang disamarkan; konfirmasi pihak yang berwenang atas kebijakan pajak.

Jejak: DEMO-02, DEMO-03, DEMO-04, DEMO-08, DEMO-10, BIZ-04, BIZ-05, BIZ-06, BIZ-07. Requirement: BR-04, BR-05, BR-06, BR-07, BR-08, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, FR-014, FR-015, FR-016.

### 7.4 D. Penerimaan dan persediaan

PIC usulan: Rahmat, Naazmi, Syafroni.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| D-01 [ ] | Pemilihan supplier | NOT OBSERVED |
| D-02 [ ] | scan masuk | NOT OBSERVED |
| D-03 [ ] | jumlah dan harga | NOT OBSERVED |
| D-04 [ ] | selisih faktur/barang | NOT OBSERVED |
| D-05 [ ] | faktur pembelian dan pajak | NOT OBSERVED |
| D-06 [ ] | pembayaran pembelian | NOT OBSERVED |
| D-07 [ ] | batch/kedaluwarsa | NOT OBSERVED |
| D-08 [ ] | koreksi | NOT OBSERVED |
| D-09 [ ] | opname | NOT OBSERVED |
| D-10 [ ] | mutasi dan audit | NOT OBSERVED |

Bukti yang diminta: Contoh dokumen tersamarkan, riwayat mutasi dan urutan persetujuan; simulasi selisih hanya di demo.

Jejak: DEMO-08, DEMO-10, DEMO-11, DEMO-12, DEMO-16, DEMO-20, BIZ-08, BIZ-09, BIZ-10, BIZ-11. Requirement: BR-08, BR-09, BR-10, BR-17, FR-013, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-040, NFR-02.

### 7.5 E. Kasir

PIC usulan: Syafroni, Rahmat, Naazmi.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| E-01 [ ] | Buka shift | NOT OBSERVED |
| E-02 [ ] | scan dan pilih satuan | NOT OBSERVED |
| E-03 [ ] | keranjang/diskon | NOT OBSERVED |
| E-04 [ ] | tunai, QRIS, kartu EDC | NOT OBSERVED |
| E-05 [ ] | split payment | NOT OBSERVED |
| E-06 [ ] | pembayaran member | NOT OBSERVED |
| E-07 [ ] | batal draft, gagal bayar, retry | NOT OBSERVED |
| E-08 [ ] | retur/refund/void | NOT OBSERVED |
| E-09 [ ] | cetak dan cetak ulang | NOT OBSERVED |

Bukti yang diminta: Struk tersamarkan, tampilan hasil pembayaran merchant tanpa data sensitif; demonstrasi normal dan gagal di demo; bukti pembayaran parsial.

Jejak: DEMO-01, DEMO-07, DEMO-09, DEMO-13, DEMO-15, DEMO-17, DEMO-19, BIZ-02, BIZ-07, BIZ-25. Requirement: BR-01, BR-02, BR-07, BR-11, BR-12, BR-14, BR-19, FR-002, FR-003, FR-004, FR-011, FR-012, FR-023, FR-024, FR-025, FR-026, FR-027, FR-028, FR-029, FR-030, FR-031, FR-033, FR-034, FR-035, FR-050, NFR-02.

### 7.6 F. Membership

PIC usulan: David, Rahmat.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| F-01 [ ] | Jenis dan identifikasi member | NOT OBSERVED |
| F-02 [ ] | sumber/besaran alokasi | NOT OBSERVED |
| F-03 [ ] | tambah alokasi | NOT OBSERVED |
| F-04 [ ] | sisa alokasi | NOT OBSERVED |
| F-05 [ ] | kredit/limit | NOT OBSERVED |
| F-06 [ ] | cicilan dan pelunasan | NOT OBSERVED |
| F-07 [ ] | tagihan | NOT OBSERVED |
| F-08 [ ] | potongan gaji | NOT OBSERVED |
| F-09 [ ] | saldo/piutang saat pergantian bulan | NOT OBSERVED |

Bukti yang diminta: Contoh ledger anonim, tagihan dan bukti pelunasan tersamarkan; pihak penanggung jawab alokasi dan kredit.

Jejak: DEMO-17, DEMO-18, DEMO-22, DEMO-23, BIZ-12, BIZ-13, BIZ-14, BIZ-15, BIZ-16. Requirement: BR-11, BR-14, BR-15, BR-16, FR-027, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039.

### 7.7 G. Keuangan dan setoran

PIC usulan: David, Rahmat, Naazmi.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| G-01 [ ] | Modal awal | NOT OBSERVED |
| G-02 [ ] | kas masuk/keluar | NOT OBSERVED |
| G-03 [ ] | pembayaran supplier dari kas | NOT OBSERVED |
| G-04 [ ] | otorisasi | NOT OBSERVED |
| G-05 [ ] | rekonsiliasi QRIS/EDC | NOT OBSERVED |
| G-06 [ ] | selisih kas | NOT OBSERVED |
| G-07 [ ] | setoran akhir shift | NOT OBSERVED |
| G-08 [ ] | struk dan laporan tutup shift | NOT OBSERVED |

Bukti yang diminta: Contoh form setoran, bukti pengeluaran, rekap per metode, contoh selisih dan persetujuan; tanpa melakukan setoran nyata.

Jejak: DEMO-19, DEMO-20, DEMO-21, BIZ-09, BIZ-17, BIZ-25. Requirement: BR-11, BR-12, BR-13, BR-17, FR-027, FR-028, FR-032, FR-040, FR-041.

### 7.8 H. Dashboard dan laporan

PIC usulan: David, Syafroni.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| H-01 [ ] | Informasi Admin, Manajer, Owner | NOT OBSERVED |
| H-02 [ ] | hak akses | NOT OBSERVED |
| H-03 [ ] | monitoring dari luar | NOT OBSERVED |
| H-04 [ ] | kebutuhan approval jarak jauh | NOT OBSERVED |
| H-05 [ ] | laporan harian, bulanan, stok, pembelian, keuntungan | NOT OBSERVED |
| H-06 [ ] | definisi indikator dan kesegaran data | NOT OBSERVED |

Bukti yang diminta: Contoh laporan tersamarkan dan daftar pengguna berwenang; kebutuhan monitoring dibedakan dari fitur yang tersedia.

Jejak: DEMO-24, DEMO-14, DEMO-11, BIZ-21, BIZ-22. Requirement: BR-18, CT-02, CT-04, FR-019, FR-022, FR-042, FR-043, FR-045, FR-046, FR-047, FR-048, FR-049, NFR-03, NFR-04.

### 7.9 I. Migrasi dan ekspor

PIC usulan: David, Rahmat, Naazmi.

| ID | Cek lapangan | Hasil / OBS ID |
|---|---|---|
| I-01 [ ] | Format dan batas ekspor | NOT OBSERVED |
| I-02 [ ] | barang/barcode/satuan, supplier, persediaan/harga, member/alokasi/piutang, histori transaksi, saldo awal | NOT OBSERVED |
| I-03 [ ] | izin penggunaan data | NOT OBSERVED |
| I-04 [ ] | tanggal akhir langganan | NOT OBSERVED |
| I-05 [ ] | jadwal cutover | NOT OBSERVED |

Bukti yang diminta: Contoh file ekspor sintetis atau tersamarkan, kamus kolom, jumlah baris dan saldo kontrol; konfirmasi masa langganan dan persetujuan migrasi.

Jejak: BIZ-18, BIZ-19, BIZ-23. Requirement: CT-05, DM-01, DM-02, DM-03, DM-04, NFR-06.

## 8. Interview Questions

Ajukan pertanyaan terbuka terlebih dahulu, minta demonstrasi atau contoh jika diizinkan, lalu konfirmasi pemahaman dengan mengulang jawaban narasumber. Jangan menyodorkan angka 11% atau 20%, metode weighted average, atau tanggal 23/25 sebagai kebijakan pasti. Jika relevan, tanyakan apakah angka ilustratif pada diskusi sebelumnya mencerminkan praktik aktual setelah narasumber menjelaskan prosesnya. Pisahkan penjelasan kondisi lama dari kebutuhan aplikasi baru.

| ID | Area | Pertanyaan langsung | Narasumber | Bukti yang diminta | DEMO | BIZ | Requirement | Jawaban / OBS |
|---|---|---|---|---|---|---|---|---|
| Q-01 | A | Bagaimana perangkat dipakai oleh kasir, admin dan petugas stok sehari-hari? Apakah kegiatan berlangsung bersamaan atau bergantian? Bisa ditunjukkan perangkat dan cara akses masing-masing? | Pengelola/operator | Peta perangkat dan jadwal | DEMO-14 | BIZ-24, BIZ-20, BIZ-21 | BR-18, CT-02, DM-05, FR-042, FR-043, FR-048, NFR-03 | NOT OBSERVED |
| Q-02 | B | Bagaimana satuan barang dicatat, dijual dan dihitung stoknya? Bisa berikan satu contoh PCS dan dus beserta rasio, pembulatan, harga serta barcode masing-masing? | Admin | Contoh katalog dan mutasi | DEMO-01, DEMO-09, DEMO-13 | BIZ-01, BIZ-02 | BR-01, BR-02, FR-002, FR-003, FR-004, FR-023, FR-024 | NOT OBSERVED |
| Q-03 | B | Apa perbedaan paket, satuan dan varian dalam praktik toko? Ketika dijual, stok barang mana yang berkurang? Bagaimana kode dan harga ditentukan? | Admin/Kru Stok | Contoh komposisi dan transaksi | DEMO-06, DEMO-01 | BIZ-03 | BR-01, BR-02, BR-03, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007 | NOT OBSERVED |
| Q-04 | C | Bagaimana biaya perolehan, HPP, markup, margin dan pajak dihitung saat ini? Bisa tunjukkan contoh perhitungan dan pembulatan serta siapa yang menetapkan perlakuan pajak? | Pengelola/keuangan | Contoh perhitungan dan dasar kebijakan | DEMO-02, DEMO-04 | BIZ-04, BIZ-05, BIZ-06 | BR-04, BR-05, BR-06, FR-008, FR-016 | NOT OBSERVED |
| Q-05 | C | Apa yang dilakukan ketika harga beli berubah? Siapa dapat menetapkan harga jual dan diskon, pada kondisi apa, dan bagaimana perubahan disetujui? | Admin/pengelola | Riwayat dan batas kewenangan | DEMO-03, DEMO-07 | BIZ-05, BIZ-07 | BR-05, BR-07, FR-008, FR-009, FR-010, FR-011, FR-012 | NOT OBSERVED |
| Q-06 | D | Bagaimana barang diterima, diperiksa, dicatat dan dibayar? Bagaimana selisih fisik dan opname ditangani, termasuk persetujuan, batch dan kedaluwarsa? | Admin/Kru Stok | Faktur, opname dan mutasi | DEMO-08, DEMO-10, DEMO-11, DEMO-12, DEMO-16 | BIZ-08, BIZ-10, BIZ-11 | BR-08, BR-09, BR-10, FR-013, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022 | NOT OBSERVED |
| Q-07 | A | Siapa boleh melihat, membuat, mengubah, membatalkan atau menyetujui setiap aktivitas? Bagaimana jika kasir membantu stok atau petugas shift berhalangan? | Pengelola | Matriks izin dan ownership | DEMO-14 | BIZ-21 | BR-13, BR-18, CT-02, FR-031, FR-042, FR-043, FR-044, FR-048, NFR-03 | NOT OBSERVED |
| Q-08 | G | Bagaimana pembayaran supplier dilakukan bila memakai uang laci? Siapa menyetujui, bukti apa yang dicatat, dan bagaimana dampaknya pada setoran? | Kasir/pengelola | Contoh pengeluaran dan faktur | DEMO-20, DEMO-21 | BIZ-09 | BR-17, FR-032, FR-040, FR-041 | NOT OBSERVED |
| Q-09 | E | Bagaimana kasir memastikan QRIS atau EDC berhasil, mencatat referensi, menangani salah nominal atau kegagalan, dan merekonsiliasi hasil? Apakah pembayaran gabungan dipakai; bagaimana jika salah satu bagian gagal? | Kasir/keuangan | Contoh hasil merchant anonim | DEMO-17, DEMO-19 | BIZ-25 | BR-11, BR-12, BR-14, FR-025, FR-026, FR-027, FR-028, FR-033, FR-034, FR-035 | NOT OBSERVED |
| Q-10 | F | Siapa yang menjadi member? Bagaimana alokasi belanja dan kredit didefinisikan, diperoleh, dipakai, dibatasi dan dipisahkan dalam pencatatan? | Pengelola | Contoh ledger dan kebijakan bulan | DEMO-17, DEMO-23 | BIZ-12, BIZ-13, BIZ-14, BIZ-16 | BR-11, BR-14, BR-15, FR-027, FR-034, FR-035, FR-038, FR-039 | NOT OBSERVED |
| Q-11 | F | Bagaimana tagihan, cicilan, pelunasan dan potongan gaji diproses? Kapan penagihan/penggajian berlangsung, dan bukti apa yang menunjukkan utang benar-benar lunas? | Pengelola/keuangan | Tagihan dan bukti anonim | DEMO-18, DEMO-22 | BIZ-15 | BR-16, FR-034, FR-036, FR-037 | NOT OBSERVED |
| Q-12 | G | Bagaimana modal, kas keluar, tunai, QRIS, EDC dan pembayaran member direkap pada akhir shift? Bagaimana selisih ditangani? Bisa lihat contoh setoran dan struk tutup shift? | Kasir/pengelola | Form setoran asli tersamarkan | DEMO-21, DEMO-20 | BIZ-17 | BR-13, BR-17, FR-032, FR-040, FR-041 | NOT OBSERVED |
| Q-13 | I | Data apa yang bisa diekspor secara resmi, dalam format apa, dengan izin siapa? Bagaimana saldo awal dan histori direkonsiliasi, serta apa yang perlu dipertahankan saat perpindahan? | Admin/pengelola | Sampel ekspor dan kontrol total | — (tidak ada sumber langsung) | BIZ-18, BIZ-19 | DM-01, DM-02, DM-03, DM-04 | NOT OBSERVED |
| Q-14 | H | Informasi apa yang masing-masing dibutuhkan Admin, Manajer dan Owner, seberapa sering, dari perangkat mana, dan apakah cukup melihat laporan atau ada kebutuhan tindakan persetujuan? | Pengelola | Contoh laporan dan batas akses | DEMO-24 | BIZ-21, BIZ-22 | BR-18, CT-02, CT-04, FR-042, FR-043, FR-045, FR-046, FR-047, FR-048, FR-049, NFR-03, NFR-04 | NOT OBSERVED |
| Q-15 | I | Kapan langganan lama benar-benar berakhir? Kapan toko bersedia berpindah, siapa menyetujui, apa syaratnya, dan bagaimana jika aplikasi baru belum siap? | Pengelola | Tanggal dan syarat cutover | — (tidak ada sumber langsung) | BIZ-23, BIZ-19 | CT-05, DM-02, DM-03, DM-04 | NOT OBSERVED |
| Q-16 | E | Informasi apa yang harus ada pada struk pelanggan, dan bagaimana cetak ulang dilakukan? Apa prosedur ketika transaksi gagal, dibatalkan, diretur atau dikembalikan dananya? | Kasir/pengelola | Contoh struk dan SOP koreksi | DEMO-15 | — (tidak ada sumber langsung) | BR-19, FR-029, FR-030, FR-033, FR-050 | NOT OBSERVED |
| Q-17 | B | Bagaimana barang dikelompokkan, dan informasi apa yang perlu tampil ketika barcode dipindai atau barang dicari? | Admin/Kasir | Katalog dan layar lookup | DEMO-05, DEMO-09, DEMO-13 | — (tidak ada sumber langsung) | FR-001, FR-023, FR-024 | NOT OBSERVED |
| Q-18 | D | Bagaimana barang identik dari supplier berbeda dibedakan atau digabung? Informasi apa yang disimpan untuk setiap penerimaan dan riwayat harga? | Admin/Kru Stok | Riwayat supplier dan biaya | DEMO-08, DEMO-10 | BIZ-04, BIZ-08 | BR-04, BR-08, FR-008, FR-013, FR-014, FR-015, FR-016 | NOT OBSERVED |


## 9. Evidence Collection Template

Salin blok berikut per temuan; gunakan ID `OBS-YYYYMMDD-NNN` dan `EVD-YYYYMMDD-NNN`, jangan memasukkan nomor identitas asli dalam ID. Tanggal adalah tanggal aktual, bukan tanggal rencana.

| Field | Isian |
|---|---|
| Observation ID | |
| Tanggal dan waktu (zona lokal) | |
| Narasumber / role (kode anonim) | |
| Modul / checklist ID / Q ID | |
| Proses yang diamati | NOT OBSERVED |
| Langkah aktual (urut) | |
| Input (disamarkan) | |
| Output (disamarkan) | |
| Aturan bisnis yang disebutkan | |
| Skenario gagal dan cara pemulihan | |
| Metode (langsung / laporan / dokumen / demo) | |
| Bukti / EVD ID | |
| Requirement, DEMO, BIZ dan POS ID jika relevan | |
| Status validasi | NOT OBSERVED |
| Pertanyaan lanjutan / pemilik / target konfirmasi | |

### Register screenshot dan dokumen

| EVD ID | OBS ID | Waktu | Jenis / layar / dokumen | Izin dan batas penggunaan | Data yang disamarkan | Lokasi versi aman | Pemeriksa penyamaran |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

Catat apakah bukti berasal dari demo atau kegiatan aktual, tanpa menyimpan kredensial. Jika tidak boleh mengambil gambar, gunakan catatan tertulis dengan kode narasumber. Jangan menganggap screenshot membuktikan seluruh proses atau approval.

## 10. Business Rule Validation Register

Status: `NOT OBSERVED` (belum dicatat), `REPORTED` (pernyataan narasumber), `OBSERVED` (terlihat langsung), `DOCUMENTED` (dokumen diperiksa), `CONFLICT` (bukti bertentangan), `VALIDATED` (aturan disahkan pengelola berwenang dengan bukti/tanggal), `NOT APPLICABLE` (alasan disetujui). Status bukti dapat dicatat terpisah dari status persetujuan. NOT OBSERVED adalah status awal seluruh baris; jangan mengubah status BIZ pending hanya karena wawancara berlangsung.

### 10.1 Register 25 kebutuhan bisnis

| BIZ ID | Kebutuhan asli | Requirement ID | Q terkait | Hasil / OBS / EVD | Persetujuan / pihak / tanggal |
|---|---|---|---|---|---|
| BIZ-01 | Konversi stok PCS, dus dan paket | FR-002, FR-003, BR-01 | Q-02 | NOT OBSERVED | |
| BIZ-02 | Barcode setiap satuan atau varian | FR-004, BR-02 | Q-02 | NOT OBSERVED | |
| BIZ-03 | Produk paket vs varian penjualan | FR-005, FR-006, FR-007, BR-03 | Q-03 | NOT OBSERVED | |
| BIZ-04 | Formula HPP | FR-008, FR-016, BR-04 | Q-04, Q-18 | NOT OBSERVED | |
| BIZ-05 | Formula markup dan margin | FR-008, BR-05 | Q-04, Q-05 | NOT OBSERVED | |
| BIZ-06 | PPN | FR-008, BR-06 | Q-04 | NOT OBSERVED | |
| BIZ-07 | Kewenangan diskon | FR-011, FR-012, BR-07 | Q-05 | NOT OBSERVED | |
| BIZ-08 | Prosedur penerimaan | FR-014, BR-08 | Q-06, Q-18 | NOT OBSERVED | |
| BIZ-09 | Persetujuan pembayaran supplier dari kasir | FR-040, BR-17 | Q-08 | NOT OBSERVED | |
| BIZ-10 | Faktur pembelian dan faktur pajak | FR-017, FR-018, BR-09 | Q-06 | NOT OBSERVED | |
| BIZ-11 | Stock opname | FR-020, FR-021, BR-10 | Q-06 | NOT OBSERVED | |
| BIZ-12 | Batas kredit member | FR-034, FR-035, BR-14 | Q-10 | NOT OBSERVED | |
| BIZ-13 | Alokasi belanja bulanan | FR-038, BR-15 | Q-10 | NOT OBSERVED | |
| BIZ-14 | Sisa alokasi pergantian bulan | FR-039, BR-15 | Q-10 | NOT OBSERVED | |
| BIZ-15 | Pelunasan piutang dan potongan gaji | FR-036, FR-037, BR-16 | Q-11 | NOT OBSERVED | |
| BIZ-16 | Pemisahan alokasi dan piutang | FR-035, FR-038, BR-15 | Q-10 | NOT OBSERVED | |
| BIZ-17 | Laporan dan struk setoran akhir shift | FR-032, FR-041, BR-13, BR-17 | Q-12 | NOT OBSERVED | |
| BIZ-18 | Ekspor Ritelteam POS | DM-01 | Q-13 | NOT OBSERVED | |
| BIZ-19 | Migrasi data | DM-02, DM-03, DM-04 | Q-13, Q-15 | NOT OBSERVED | |
| BIZ-20 | Printer, scanner, cash drawer dan PC | DM-05 | Q-01 | NOT OBSERVED | |
| BIZ-21 | Hak akses setiap pengguna | FR-042, FR-043, FR-048, NFR-03, CT-02, BR-18 | Q-01, Q-07, Q-14 | NOT OBSERVED | |
| BIZ-22 | Persetujuan jarak jauh | CT-04 | Q-14 | NOT OBSERVED | |
| BIZ-23 | Tanggal go-live resmi | DM-04, CT-05 | Q-15 | NOT OBSERVED | |
| BIZ-24 | Topologi perangkat desktop | CT-02 | Q-01 | NOT OBSERVED | |
| BIZ-25 | Pembayaran kartu melalui EDC | FR-027, BR-11 | Q-09 | NOT OBSERVED | |

### 10.2 Register ketertelusuran 24 poin demo

| DEMO ID | Kebutuhan asli | Requirement ID | Area / Q terkait | Hasil / OBS / EVD |
|---|---|---|---|---|
| DEMO-01 | Penjualan barang bertingkat berdasarkan PCS, dus, dan paket. | FR-002, FR-003, FR-004, BR-01, BR-02 | B, E; Q-02, Q-03 | NOT OBSERVED |
| DEMO-02 | Pengaturan margin keuntungan. | FR-008, BR-05 | C; Q-04 | NOT OBSERVED |
| DEMO-03 | Margin dan pengingat perubahan harga. | FR-009, FR-010, BR-05 | C; Q-05 | NOT OBSERVED |
| DEMO-04 | Perhitungan harga barang, PPN 11%, dan margin 20% sebagaimana disampaikan saat pembahasan; formula dan penerapannya belum final. | FR-008, BR-04, BR-05, BR-06 | C; Q-04 | NOT OBSERVED |
| DEMO-05 | Data terpusat dengan pengelompokan barang. | FR-001 | B; Q-17 | NOT OBSERVED |
| DEMO-06 | Produk paket dengan kode tersendiri. | FR-005, FR-006, BR-03 | B; Q-03 | NOT OBSERVED |
| DEMO-07 | Diskon per barang. | FR-011, FR-012, BR-07 | B, E; Q-05 | NOT OBSERVED |
| DEMO-08 | Barang yang sama berasal dari PT atau supplier berbeda. | FR-013, FR-015, BR-08 | C, D; Q-06, Q-18 | NOT OBSERVED |
| DEMO-09 | Tambahan informasi saat pemindaian barcode. | FR-023, FR-024 | B, E; Q-02, Q-17 | NOT OBSERVED |
| DEMO-10 | Riwayat PT, barang, dan harga penerimaan. | FR-014, FR-015, BR-08 | C, D; Q-06, Q-18 | NOT OBSERVED |
| DEMO-11 | Laporan perubahan stok. | FR-019, FR-022 | D, H; Q-06 | NOT OBSERVED |
| DEMO-12 | Stock opname, pemindaian ulang, dan penyesuaian stok. | FR-020, FR-021, FR-022, BR-10 | D; Q-06 | NOT OBSERVED |
| DEMO-13 | Pencarian informasi barang melalui barcode. | FR-023, FR-024 | B, E; Q-02, Q-17 | NOT OBSERVED |
| DEMO-14 | Pemisahan akses kasir, kru stok, dan atasan. | FR-042, FR-043, FR-048, BR-18 | A, H; Q-01, Q-07 | NOT OBSERVED |
| DEMO-15 | Logo SAM Mart pada struk. | FR-029 | E; Q-16 | NOT OBSERVED |
| DEMO-16 | Memindahkan fungsi faktur pajak dari kasir ke bagian pengelolaan stok/penerimaan. | FR-017, BR-09 | D; Q-06 | NOT OBSERVED |
| DEMO-17 | Pembayaran kredit member dan EDC. | FR-027, FR-034, FR-035, BR-11, BR-14 | E, F; Q-09, Q-10 | NOT OBSERVED |
| DEMO-18 | Pelunasan piutang member. | FR-036, BR-16 | F; Q-11 | NOT OBSERVED |
| DEMO-19 | Split payment, misalnya transaksi Rp25.000 dibayar tunai Rp10.000 dan QRIS Rp15.000. | FR-028, BR-12 | E, G; Q-09 | NOT OBSERVED |
| DEMO-20 | Pembayaran barang masuk menggunakan uang kasir. | FR-040, BR-17 | D, G; Q-08, Q-12 | NOT OBSERVED |
| DEMO-21 | Form setoran akhir shift yang mencakup tunai, QRIS, dan barang masuk yang dibayar tunai. | FR-032, FR-041, BR-17 | G; Q-08, Q-12 | NOT OBSERVED |
| DEMO-22 | Mekanisme pembayaran dosen kepada SAM Mart terkait membership. | FR-034, FR-036, FR-037, BR-16 | F; Q-11 | NOT OBSERVED |
| DEMO-23 | Menu member bulanan, sisa alokasi, dan penambahan saldo/alokasi. | FR-038, FR-039, BR-15 | F; Q-10 | NOT OBSERVED |
| DEMO-24 | Dashboard yang dapat diakses pengelola. | FR-045, FR-047, FR-048, FR-049, NFR-04 | H; Q-14 | NOT OBSERVED |

### 10.3 Rekonsiliasi dengan PRD

| Area | PRD existing (crosswalk awal, bukan penggantian ID) | Tindak lanjut |
|---|---|---|
| A | POS-01.01–04, POS-05.01–02, POS-10.01, POS-PND-05 | Topologi, sesi, izin, perangkat |
| B–C | POS-02.01–03, POS-03.01/03/06 | Satuan, harga, barcode dan costing baru memerlukan AC baru |
| D | POS-07.01–03, POS-08.02, POS-PND-04 | Penerimaan, opname, faktur, koreksi |
| E | POS-03.01–09, POS-04.01–03, POS-PND-01 | Pembayaran baru, retry, cetak, retur/void/refund |
| F | POS-PND-02 | Member dan alokasi perlu spesifikasi serta persetujuan scope |
| G | POS-06.01–03, POS-08.01 | Kas keluar, rekap, setoran dan rekonsiliasi |
| H | POS-08.01–03, POS-PND-03/06 | Definisi laporan, profil monitoring dan kesegaran |
| I | POS-09.01–02, POS-10.01–03 | Ekspor, rekonsiliasi, rollback, UAT |

Crosswalk ini merujuk ID historis yang dicantumkan REQUIREMENTS dan pembahasan sebelumnya. Sebelum revisi PRD, periksa versi aktif dan pertahankan AC existing; jangan mengubah arti ID lama.


### Rujukan tambahan hasil review (bukan hasil lapangan)

| Area | Requirement tambahan | Fokus validasi | Hasil |
|---|---|---|---|
| B/C | FR-054, FR-067 | Penawaran, identitas toko; tanyakan kebutuhan aktual, jangan mengarahkan | NOT OBSERVED |
| D | FR-055, FR-053 | Scan masuk, batch/ambang; tanyakan kebutuhan aktual, jangan mengarahkan | NOT OBSERVED |
| E/G | FR-060, FR-061, FR-059, FR-068 | Modal, kas, selisih, perangkat; tanyakan kebutuhan aktual, jangan mengarahkan | NOT OBSERVED |
| F | FR-056, FR-057, FR-058, FR-064, FR-065 | Kelompok, histori, tagihan, laporan; tanyakan kebutuhan aktual, jangan mengarahkan | NOT OBSERVED |
| H | FR-051, FR-052, FR-062, FR-063, FR-066, FR-069, FR-070, FR-071, FR-072, FR-073, FR-074, FR-075 | Indikator, ekspor, akses dan kebutuhan opsi online; tanyakan kebutuhan aktual, jangan mengarahkan | NOT OBSERVED |

## 11. Limited-time Observation Plan

| Menit | Sesi 30 menit | Pertanyaan |
|---|---|---|
| 0–3 | Izin dan batas bukti | Persiapan |
| 3–7 | Topologi dan izin | Q-01,07 |
| 7–13 | Satuan, harga, stok/penerimaan | Q-02–06 |
| 13–18 | QRIS/EDC, kas keluar, setoran | Q-08,09,12 |
| 18–23 | Member, alokasi, utang dan pelunasan | Q-10,11 |
| 23–27 | Ekspor, tanggal langganan, cutover | Q-13,15 |
| 27–30 | Ringkas, minta contoh bukti yang diizinkan dan jadwalkan sisa | Q-14 bila sempat |

| Menit | Sesi 60 menit | Pertanyaan |
|---|---|---|
| 0–5 | Izin, role pendamping | Persiapan |
| 5–12 | Perangkat, login, akses, shift | Q-01,07 |
| 12–23 | Master data, harga dan supplier | Q-02–05,17,18 |
| 23–31 | Penerimaan, stok, faktur, opname | Q-06 |
| 31–42 | Checkout, pembayaran, struk, setoran dan kas keluar | Q-08,09,12,16 |
| 42–51 | Member, alokasi, kredit, gaji | Q-10,11 |
| 51–57 | Ekspor, monitoring, go-live | Q-13–15 |
| 57–60 | Konfirmasi catatan, bukti dan pertanyaan tersisa | Semua |

| Menit | Sesi 120 menit | Pertanyaan |
|---|---|---|
| 0–8 | Izin, jadwal, pembagian | Persiapan |
| 8–20 | Perangkat dan hak akses | Q-01,07 |
| 20–38 | Barang, satuan, paket, varian, harga | Q-02–05,17 |
| 38–55 | Supplier, penerimaan, faktur, batch, opname | Q-06,18 |
| 55–73 | Kasir, pembayaran, gagal, struk | Q-09,16 |
| 73–89 | Membership, alokasi dan pelunasan | Q-10,11 |
| 89–102 | Kas keluar, setoran, rekonsiliasi | Q-08,12 |
| 102–113 | Laporan, ekspor, migrasi dan cutover | Q-13–15 |
| 113–120 | Review, daftar konflik, tindak lanjut | Semua |

Waktu di atas indikatif; jangan memaksakan demonstrasi transaksi saat toko sibuk. Pada sesi pendek, prioritaskan jawaban kebijakan dan contoh dokumen; jadwalkan demonstrasi tambahan. Jika observasi tertunda, lanjutkan dokumentasi, audit sandbox, fixture sintetis dan regresi independen sesuai ROADMAP fase 00–01; tahan implementasi produksi yang bergantung SOP.

## 12. Post-observation Activities

- [ ] Naazmi memeriksa kelengkapan OBS/EVD, izin, penyamaran dan asal bukti.
- [ ] David mengirim ringkasan netral kepada narasumber untuk koreksi dan meminta persetujuan aturan bisnis secara terpisah; catat perbedaan jawaban, bukan memilih sepihak.
- [ ] Petakan temuan ke DEMO/BIZ/FR/BR/NFR/DM/CT; jika kebutuhan baru, ajukan ID baru melalui review, jangan mendaur ulang ID.
- [ ] Tulis GAP-ANALYSIS berdasarkan bukti aktual, pisahkan kebutuhan target dan keberadaan fitur lama/baru; status yang tidak diperiksa tetap UNVERIFIED.
- [ ] Rekonsiliasi REQUIREMENTS, FEATURES, PRD, DECISIONS, DATABASE, ARCHITECTURE dan AUTHORIZATION setelah review. Turunkan acceptance criteria termasuk skenario gagal, pemilik dan bukti; perbarui TASKS dan tracker hanya setelah diizinkan.
- [ ] Tetapkan kesiapan READY/CONDITIONAL/BLOCKED/DEFERRED per pekerjaan sesuai ROADMAP. Gate fase 00 tidak lulus hanya karena checklist selesai diisi; aturan terkait implementasi perlu persetujuan.
- [ ] Catat keputusan go-live hanya setelah scope, migrasi, perangkat, UAT, rollback dan persetujuan pengelola memenuhi gate fase 09.

## 13. References

Sumber lokal dibaca langsung pada penyusunan: `PROJECT-CONTEXT.md` v0.1.1 (§18 BIZ-01–25), `REQUIREMENTS.md` v0.1.1 (§5, §7–11), `FEATURES.md` v0.1.1 (katalog target dan batas implementasi), `ROADMAP.md` v0.1.1 (fase dan gate). PROMPT 05 menjadi sumber konteks portal, perangkat lama dan rencana observasi; belum diverifikasi lapangan. Notulensi asli tidak diperiksa; register DEMO berasal dari ringkasan koordinator pada REQUIREMENTS. GLOBAL DOCUMENTATION INSTRUCTIONS tidak tersedia sebagai file terpisah di sumber lokal yang dibaca; ketentuan eksplisit prompt dan dokumen tersebut digunakan.

Referensi historis melalui dokumen sumber: [PRD existing v0.3.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md), [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59). Tidak dilakukan pemeriksaan ulang repository atau portal Ritelteam dalam penyusunan ini. Tidak ada perubahan repo, spreadsheet atau data operasional.

Catatan revisi lintas dokumen: lima file lokal dan PROJECT-CONTEXT v0.1.1 ditinjau; tidak ada audit repository/runtime baru, observasi atau perubahan data. GLOBAL DOCUMENTATION INSTRUCTIONS terpisah belum tersedia; instruksi eksplisit revisi diterapkan.

## 14. Revision History

| Version | Date | Description | Status |
|---|---|---|---|
| 0.1.0 | 2026-12-03 | Draft checklist sembilan area, pertanyaan prioritas, template OBS/EVD, matriks DEMO/BIZ dan skenario waktu | Review internal; belum observasi |
| 0.1.1 | 2026-12-03 | Revisi terkoordinasi: rekonsiliasi requirement, readiness, bukti dan referensi antardokumen sesuai cakupan dokumen. | DRAFT |
