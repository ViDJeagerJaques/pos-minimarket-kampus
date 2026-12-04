# ROADMAP — SAM Mart POS

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Document | Development Roadmap |
| Project | SAM Mart POS |
| Version | 0.1.1 |
| Status | DRAFT — review internal dan validasi pengelola |
| Last Updated | 2026-12-03 |
| Owner | Project Coordinator |
| Target Location | `docs/product/ROADMAP.md` |
| Baseline | PROJECT-CONTEXT v0.1.1; REQUIREMENTS v0.1.1; FEATURES v0.1.1 |
| Repository snapshot | `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` |

## 2. Purpose and Scope

Roadmap mengatur urutan pengembangan setelah demo pertama, dari stabilisasi aplikasi hingga migrasi dan pemeliharaan. Sebelas fase merupakan kelompok pekerjaan, bukan sebelas komitmen rilis atau urutan waterfall. Sepuluh modul target dan 103 fitur dalam FEATURES tidak otomatis menjadi cakupan rilis Januari. Register 112 requirement dan 25 BIZ menjadi dasar pemilihan pekerjaan; TASKS existing memiliki 41 ID historis yang harus dipertahankan. Roadmap bukan pengganti PRD, register keputusan, spesifikasi task, atau bukti implementasi.

GLOBAL DOCUMENTATION INSTRUCTIONS tidak tersedia sebagai dokumen terpisah yang dapat diperiksa; ketentuan eksplisit PROMPT 04 dan ketiga dokumen lokal diterapkan. Tidak ada perubahan repository, spreadsheet, atau pengujian runtime pada pekerjaan ini.

## 3. Roadmap Principles

- Pertahankan transaksi offline-first, SQLite lokal, satu PC kasir sebagai baseline, dua shift berurutan, dan desain existing. Tiga role desktop tidak berarti tiga perangkat; topologi Admin/Kru Stok harus divalidasi sebelum pekerjaan terkait. Tidak menghidupkan kembali LAN atau mengasumsikan multi-PC sync.
- Bedakan arah koordinator, keputusan teknis existing, persetujuan SOP pengelola, dan bukti implementasi. Rekonsiliasi DEC-001/019/020 sebelum perubahan role dan integrasi.
- Kerjakan irisan end-to-end kecil, dengan regresi dan review setiap PR. Jangan menganggap hasil coding agent sebagai bukti lulus.
- Prioritas P0/P1/P2 mengikuti register sebagai kandidat; scope mandatory ditetapkan pengelola dan tim. Perubahan scope memerlukan analisis dampak dan persetujuan.
- Target Rp0 terbatas pada biaya layanan perangkat lunak dalam kuota gratis, tidak termasuk hardware, internet, pemeliharaan dan media cadangan.

| Readiness | Makna | Tindakan |
|---|---|---|
| READY | Pekerjaan independen dengan sumber/prasyarat memadai | Dapat dimulai; bukan status selesai |
| CONDITIONAL | Dapat didesain atau diuji dengan fixture; syarat tertentu belum terpenuhi | Batasi pekerjaan pada bagian aman, catat asumsi |
| BLOCKED | Keputusan, kontrak, akses atau bukti wajib belum tersedia | Jangan aktifkan perilaku produksi terkait |
| DEFERRED | Di luar cakupan awal atau ditunda secara eksplisit | Evaluasi ulang hanya melalui review scope |

Readiness berbeda dari status progres harian, status persetujuan bisnis, dan status implementasi. Gate fase dinyatakan lulus hanya setelah bukti aktual direview; belum ada gate yang dinyatakan lulus dalam dokumen ini.

## 4. Current Position

Checkpoint PR #59 digabung pada 30 November 2026 ke master (merge commit sama dengan snapshot referensi di §1). PR mencatat redesign Admin/Kasir/Login, Excel lokal, Sheets demo, ekspor, isolasi sandbox dan perbaikan alur. Laporan audit historis menyebut 504/504 PASS, kemudian 507/507 PASS (216 backend, 283 frontend, 8 desktop), build dan smoke test sandbox serta instalasi segar pada direktori data terisolasi. Hasil tersebut adalah laporan PR, bukan tes yang dijalankan kembali; rekomendasi audit historis GO untuk demo dengan batasan, NO-GO produksi.

| Temuan historis PR #59 | Pekerjaan verifikasi fase 01 |
|---|---|
| H-1 formatter Sheets belum aktif di deployment | Cocokkan versi receiver dan deployment uji, tanpa akses rahasia |
| H-2 konfigurasi Sheets/Excel tersedia non-sandbox | Review batas lingkungan, otorisasi, default dan persetujuan pemilik |
| M-1 Excel terkunci dan offline fisik belum lengkap | Uji workbook terkunci dan koneksi fisik putus |
| M-2 bundle dan startup | Ukur ulang di PC target; jangan menyimpulkan dari mesin audit |
| M-3 receiver tidak ikut installer | Verifikasi prosedur deploy/versioning |
| M-4 namespace per database | Uji pemisahan dataset dan penolakan konfigurasi salah |
| M-5 ACL Windows belum terverifikasi | Uji pembatasan akses konfigurasi sensitif |
| L-1 artefak QA lokal sensitif | Pastikan tidak terdistribusi; jangan menyalin kredensial |
| L-2 presisi timestamp receiver | Uji deduplikasi dan konflik |
| L-3 kosmetik riwayat struk | Triage, tidak mendahului integritas transaksi |
| Race penggantian file Excel asing | Reproduksi aman di fixture, cegah penimpaan sebelum penggunaan terkait |

Status tiap temuan saat ini UNVERIFIED sampai ada reproduksi atau bukti perbaikan. Jangan menandai 41 task lama Done dari PR semata. Dokumen PRD v0.3.1 dan TASKS v0.2.1 masih memakai target 14 hari November dan baseline dua role; jadwal itu historis, bukan jadwal aktif. DEC-016 memilih QRIS manual, SOP pending; DEC-017 menunda member/retur pada MVP lama. Koordinator mengarahkan tiga role desktop, dua profil online read-only, Looker Studio awal dan penghentian LAN; perlu rekonsiliasi formal. PoC Looker Studio dilaporkan berhasil mengagregasi penjualan percobaan, belum diuji ulang.

## 5. Development Phases

ID fase `PH-00`–`PH-10` stabil. ID FEAT dan requirement tetap mengacu pada sumber; pemetaan di bawah adalah paket pekerjaan, bukan penggantian ID. Rekonsiliasi 33 kartu pada FEATURES §11.1 menambah 25 FR; validasi dan review kontrak tetap wajib sebelum implementasi. FR-051–FR-075 dipetakan ke fase terkait di bawah.

### PH-00 — Persiapan dan analisis kebutuhan

- **Kesiapan:** READY untuk konsolidasi; CONDITIONAL untuk observasi; BLOCKED untuk pengesahan SOP tanpa pengelola.
- **Penanggung jawab usulan:** David; Naazmi.
- **Dependensi:** Tidak ada; akses pengelola diperlukan untuk observasi.
- **Pekerjaan:** Konsolidasi 12 draft; persiapkan tracker dan checklist; observasi Ritelteam; kumpulkan contoh faktur, struk, ekspor dan SOP secara berizin; gap analysis awal; validasi BIZ-01–25.
- **Keluaran:** Register kebutuhan/gap, catatan observasi, daftar pertanyaan, keputusan bertanggal dan scope kandidat.
- **Gate:** Kebutuhan dan ketidakpastian terdokumentasi; aturan bisnis terkait disetujui sebelum implementasi.
- **Ketertelusuran:** BIZ-01–25; DM-01; CT-02/05; TASK-002–006.

### PH-01 — Stabilisasi existing

- **Kesiapan:** READY untuk audit dan tes sandbox; CONDITIONAL untuk perangkat toko.
- **Penanggung jawab usulan:** Rahmat; Naazmi; Syafroni; David.
- **Dependensi:** Snapshot teridentifikasi, fixture aman; dapat paralel PH-00.
- **Pekerjaan:** Audit pasca PR #59, reproduksi temuan historis, regresi login/checkout/shift/stok/laporan, isolasi sandbox, installer, backup dan restore.
- **Keluaran:** Daftar temuan severity, bukti tes dengan SHA, baseline build, hasil restore terpisah, daftar blocker.
- **Gate:** Baseline stabil untuk pekerjaan berikutnya dan sandbox terisolasi; temuan kritis/high yang memengaruhi scope ditangani atau dinilai secara formal tanpa mengabaikan risiko integritas/keamanan.
- **Ketertelusuran:** NFR-01–08; FEAT-SE-07–10; TASK-013/018/024/028/029/031–033/037/039/040.

### PH-02 — Perancangan sistem

- **Kesiapan:** CONDITIONAL untuk desain; BLOCKED untuk kontrak produksi yang bergantung SOP.
- **Penanggung jawab usulan:** David; Rahmat; Syafroni; Naazmi.
- **Dependensi:** PH-00 keputusan terkait, PH-01 bukti baseline.
- **Pekerjaan:** Finalisasi scope rilis; rekonsiliasi PRD/DECISIONS/DATABASE/ARCHITECTURE/AUTHORIZATION; kontrak API, migrasi dan rollback; desain RBAC dan topologi; siapkan TASKS dan prompt coding kecil.
- **Keluaran:** Scope terotorisasi, matriks traceability, kontrak/skema versi, rencana migrasi, backlog dan AC.
- **Gate:** Kontrak terkait irisan kerja telah direview dan disetujui; SOP yang diperlukan tervalidasi.
- **Ketertelusuran:** CT-01–05; FR-042–044; BR-18; DM-02–04; TASK-001/004/008/009/034.

### PH-03 — Master data dan harga

**Jejak revisi requirement:** FR-054. Berlaku sesuai readiness dan scope; opsi DEFERRED tidak menjadi gate wajib.

- **Kesiapan:** READY untuk regresi katalog existing; BLOCKED untuk aturan harga/satuan yang belum disahkan.
- **Penanggung jawab usulan:** David; Rahmat; Syafroni.
- **Dependensi:** PH-02 kontrak terkait; BIZ-01–07.
- **Pekerjaan:** Kategori, satuan custom, barcode, paket/varian, multi-supplier; harga beli/jual, HPP, margin/markup/pajak, diskon dan pengingat perubahan harga. Pisahkan model biaya dari perbandingan penawaran; harga jual tidak berubah otomatis.
- **Keluaran:** Model identitas dan harga, migrasi katalog, UI reuse, fixture dan uji konversi/rounding/histori.
- **Gate:** Identitas, satuan, persediaan dan harga konsisten; formula dan kewenangan disahkan untuk scope.
- **Ketertelusuran:** FEAT-PD-01–12; FEAT-SP-01–04; FR-001–013/023–024; BR-01–07; TASK-010/012/015.

### PH-04 — Supplier dan inventaris

**Jejak revisi requirement:** FR-055, FR-053. Berlaku sesuai readiness dan scope; opsi DEFERRED tidak menjadi gate wajib.

- **Kesiapan:** CONDITIONAL untuk regresi penerimaan/koreksi; BLOCKED untuk SOP baru.
- **Penanggung jawab usulan:** Rahmat; Syafroni; David; Naazmi.
- **Dependensi:** PH-02/03 kontrak dan identitas; BIZ-08/10/11; BIZ-09 untuk pembayaran.
- **Pekerjaan:** Penerimaan, faktur pembelian/pajak terpisah, riwayat supplier, batch/kedaluwarsa jika disetujui, mutasi masuk/keluar, koreksi dan stock opname; audit petugas, alasan dan jumlah sebelum/sesudah.
- **Keluaran:** Ledger dapat direkonsiliasi, bukti penerimaan dan koreksi, data faktur, uji retry dan opname.
- **Gate:** Stok dapat ditelusuri dan direkonsiliasi, termasuk pembatalan/gagal commit; SOP persetujuan tervalidasi.
- **Ketertelusuran:** FEAT-SP-01–12; FEAT-IV-01–08; FR-013–022; BR-08–10; TASK-025/039/029.

### PH-05 — Kasir dan pembayaran

- **Kesiapan:** READY untuk regresi tunai/QRIS; BLOCKED untuk EDC/split/multi-satuan tanpa kontrak.
- **Penanggung jawab usulan:** Rahmat; Syafroni; Naazmi.
- **Dependensi:** PH-02/03 dan ledger PH-04 terkait; BIZ-07/20/25; BR-11/12.
- **Pekerjaan:** Checkout multi-satuan dan varian, diskon, tunai, QRIS manual, pencatatan hasil kartu EDC, split tunai+QRIS saja, struk identitas SAM Mart, riwayat/cetak ulang; uji scanner/printer.
- **Keluaran:** Irisan checkout end-to-end, bukti transaksi atomik, pemulihan pembayaran tidak pasti, struk dan tes periferal.
- **Gate:** Penjualan, pembayaran dan stok konsisten; tidak ada duplikasi saat retry; hasil eksternal diverifikasi, gagal cetak tidak mengulang jual.
- **Ketertelusuran:** FEAT-CS-01–07/10–12; FR-011/012/023–030/033; NFR-02/07; TASK-014/016–021/024/037.

### PH-06 — Membership dan piutang

**Jejak revisi requirement:** FR-056, FR-057, FR-058. Berlaku sesuai readiness dan scope; opsi DEFERRED tidak menjadi gate wajib.

- **Kesiapan:** BLOCKED untuk ledger produksi sampai SOP; CONDITIONAL untuk desain terisolasi.
- **Penanggung jawab usulan:** David; Rahmat; Syafroni; Naazmi.
- **Dependensi:** PH-02; PH-05 kontrak checkout; BIZ-12–16.
- **Pekerjaan:** Master/identifikasi member, alokasi bulanan, kredit, pelunasan/cicilan, tagihan dan potongan gaji sesuai bukti/SOP; pisahkan saldo alokasi dan piutang.
- **Keluaran:** Ledger terpisah, skenario limit/reset/carry-over, rekonsiliasi tagihan, integrasi checkout bila disetujui.
- **Gate:** Alokasi dan piutang akurat, terpisah dan dapat direkonsiliasi; tidak ada pelunasan otomatis berdasarkan tanggal.
- **Ketertelusuran:** FEAT-MB-01–12; FEAT-CS-08/09; FR-034–039; BR-14–16.

### PH-07 — Keuangan dan setoran

**Jejak revisi requirement:** FR-059, FR-060, FR-061, FR-052, FR-062, FR-064, FR-065. Berlaku sesuai readiness dan scope; opsi DEFERRED tidak menjadi gate wajib.

- **Kesiapan:** CONDITIONAL untuk rekap existing; BLOCKED untuk formula/SOP baru.
- **Penanggung jawab usulan:** David; Rahmat; Syafroni; Naazmi.
- **Dependensi:** PH-04/05; PH-06 jika member masuk scope; BIZ-04–06/09/17/25.
- **Pekerjaan:** Kas masuk/keluar, pembayaran supplier dari laci, approval dan hubungan faktur; modal, rekap metode, selisih, setoran dan struk tutup shift; HPP serta laporan laba.
- **Keluaran:** Ledger kas, rekap per metode, jejak approval, format struk shift, uji rekonsiliasi transaksi dan biaya.
- **Gate:** Data keuangan sesuai transaksi/SOP; kas keluar bukan penjualan negatif, kredit bukan tunai; rumus setoran disahkan.
- **Ketertelusuran:** FEAT-FN-01–09; FEAT-RP-02/08/09; FR-031/032/040/041; BR-04–06/13/17; TASK-022/023/026.

### PH-08 — Dashboard dan integrasi online

**Jejak revisi requirement:** FR-051, FR-063, FR-066, FR-067, FR-068, FR-069, FR-070, FR-071, FR-072, FR-073, FR-074. Berlaku sesuai readiness dan scope; opsi DEFERRED tidak menjadi gate wajib.

- **Kesiapan:** READY untuk regresi laporan lokal; CONDITIONAL untuk Looker; DEFERRED untuk opsi tambahan tanpa scope.
- **Penanggung jawab usulan:** Syafroni; Rahmat; David; Naazmi.
- **Dependensi:** PH-02; data akurat dari PH-03–07 sesuai metrik; NFR-03–06.
- **Pekerjaan:** Dashboard desktop dan laporan, Excel lokal, Sheets dengan retry, Looker Studio read-only Manajer/Owner; waktu sinkronisasi; Telegram dan Drive terenkripsi hanya jika scope disetujui.
- **Keluaran:** Definisi metrik, dataset laporan minimal, uji Excel/Sheets, kontrol akses per profil, bukti rekonsiliasi dan kondisi stale.
- **Gate:** Data akurat, akses aman, gangguan online tidak menghambat transaksi; kuota dan pemulihan diuji.
- **Ketertelusuran:** FEAT-DB-01–07; FEAT-RP-01–11; FEAT-ON-01–09; FR-045–049; TASK-026/027/040.

### PH-09 — Migrasi, UAT dan go-live

- **Kesiapan:** CONDITIONAL untuk rehearsal; BLOCKED untuk cutover tanpa gate.
- **Penanggung jawab usulan:** David; Naazmi; Rahmat; Syafroni; pengelola.
- **Dependensi:** PH-01/02 dan semua irisan mandatory PH-03–08; BIZ-18–21/23/24.
- **Pekerjaan:** Pemetaan dan simulasi migrasi, uji PC toko dan perangkat, offline, backup/restore, pelatihan, UAT, GO/NO-GO dan rollback.
- **Keluaran:** Mapping, rekonsiliasi, release candidate terpin, bukti AC, runbook, berita acara keputusan dan handover.
- **Gate:** Seluruh syarat kritis serta persetujuan pengelola terpenuhi; penundaan scope disetujui.
- **Ketertelusuran:** DM-01–05; CT-05; NFR-06/07; TASK-030/033–036/038/041.

### PH-10 — Pemeliharaan dan pengembangan lanjutan

**Jejak revisi requirement:** FR-075. Berlaku sesuai readiness dan scope; opsi DEFERRED tidak menjadi gate wajib.

- **Kesiapan:** DEFERRED untuk produksi sampai GO; READY untuk merancang prosedur dukungan.
- **Penanggung jawab usulan:** Seluruh tim; pengelola.
- **Dependensi:** PH-09 GO untuk dukungan produksi; backlog bisa disiapkan sebelumnya.
- **Pekerjaan:** Monitoring penggunaan, triage bug, optimasi, evaluasi Apps Script custom dashboard berdasarkan gap, backlog terprioritas.
- **Keluaran:** Log insiden, bukti perbaikan, release notes, evaluasi kapasitas/kuota, backlog.
- **Gate:** Gate iterasi: perubahan diuji, direview, dapat dipulihkan, dan diterima; tidak ada gate akhir permanen.
- **Ketertelusuran:** FEAT-ON-09; CT-03/04; FR-050/BR-19 bila scope baru disetujui.

## 6. Phase Entry and Exit Criteria

Gate bersifat per irisan: pekerjaan independen tidak menunggu seluruh fase sebelumnya. David mengoordinasikan review, Naazmi memeriksa bukti, pemilik komponen meninjau kontrak, dan pengelola menyetujui SOP/scope yang berdampak operasional.

| Gate | Entry minimum | Exit evidence | Reviewer |
|---|---|---|---|
| G00 | Sumber dan daftar pertanyaan tersedia | Catatan observasi atau keterbatasan, keputusan SOP per irisan, gap register | David, pengelola |
| G01 | Snapshot dan fixture terisolasi | Log regresi, temuan ditriage, installer dan restore uji | Rahmat, Naazmi |
| G02 | G00/G01 terkait | PRD/scope, kontrak API, skema, RBAC dan AC direview | Tim, pengelola untuk SOP |
| G03 | G02 dan BIZ-01–07 terkait | Identitas unik, konversi/harga/histori konsisten pada fixture tervalidasi | David, Rahmat, QA |
| G04 | G02/G03 terkait dan SOP | Rekonsiliasi ledger, penerimaan/opname, audit dan uji negatif | Rahmat, QA, pengelola |
| G05 | G02–04 terkait dan metode disahkan | Checkout atomik, retry, bukti merchant, cetak ulang dan perangkat | Rahmat, Syafroni, QA |
| G06 | SOP member dan kontrak | Rekonsiliasi alokasi/piutang, cicilan dan otorisasi | David, QA, pengelola |
| G07 | Data pembayaran/penerimaan/member sesuai scope | Rekonsiliasi kas, HPP dan shift, format laporan disetujui | David, QA, pengelola |
| G08 | Definisi metrik, dataset dan kontrol akses | Rekonsiliasi laporan, failure/retry sync, akses read-only, kuota | Rahmat, QA, pengelola |
| G09 | Semua gate mandatory, RC dan runbook | UAT, migrasi/rollback, bukti AC, persetujuan GO | Pengelola, David, QA |
| G10 | GO atau backlog untuk desain | Review setiap patch/iterasi, bukti regresi dan pemulihan | Pemilik komponen, QA |

Status gate awal: NOT ASSESSED. Untuk fitur yang dikeluarkan dari scope, catat alasan, risiko, pengganti operasional dan persetujuan; jangan menandai gate PASS palsu. Pekerjaan lintas fase seperti RBAC, keamanan, migrasi, hardware dan backup diuji berulang.

## 7. Dependency Graph

```mermaid
flowchart TD
  P00[PH-00 Observasi dan kebutuhan] --> P02[PH-02 Kontrak dan scope]
  P01[PH-01 Stabilisasi] --> P02
  P02 --> P03[PH-03 Master data]
  P03 --> P04[PH-04 Inventaris]
  P03 --> P05[PH-05 Checkout]
  P04 --> P05
  P02 --> P06[PH-06 Membership]
  P05 --> P06
  P04 --> P07[PH-07 Keuangan]
  P05 --> P07
  P06 -. jika masuk scope .-> P07
  P03 --> P08[PH-08 Laporan dan online]
  P04 --> P08
  P05 --> P08
  P06 -. jika masuk scope .-> P08
  P07 --> P08
  P02 --> P09[PH-09 Migrasi UAT GO]
  P01 --> P09
  P05 --> P09
  P04 -. gate mandatory .-> P09
  P06 -. jika mandatory .-> P09
  P07 -. jika mandatory .-> P09
  P08 -. jika mandatory .-> P09
  P09 --> P10[PH-10 Pemeliharaan]
```

Panah menunjukkan dependensi hasil yang relevan, bukan larangan mengerjakan desain, fixture atau regresi lebih awal. PH-03 juga menerima data biaya aktual dari PH-04 untuk verifikasi HPP; hindari siklus dengan mengunci kontrak biaya sebelum coding, lalu uji integrasi setelah ledger penerimaan tersedia.

| Modul hulu | Modul hilir | Kontrak/kondisi |
|---|---|---|
| Barang | Inventaris, kasir | SKU, barcode, satuan dasar, konversi, paket/varian; BIZ-01–03 |
| Supplier/penerimaan | Inventaris, harga, keuangan | Harga aktual, biaya, faktur, ledger, approval; BIZ-04/08–10 |
| Inventaris | Kasir, laporan | Saldo, mutasi atomik, opname dan audit; BIZ-11 |
| Barang/harga | Kasir, keuntungan | Harga historis, diskon, pajak, rounding; BIZ-04–07 |
| Kasir | Keuangan, laporan | Commit idempotent, metode dan bukti, shift; BIZ-17/25 |
| Membership | Kasir, keuangan, laporan | Alokasi/piutang terpisah, limit, pelunasan; BIZ-12–16 |
| Keuangan | Dashboard/laporan | Ledger, HPP, definisi omzet/laba, kas keluar |
| Pengaturan/keamanan | Semua modul | RBAC backend, topologi, audit, backup; BIZ-21/24 |
| Laporan lokal | Monitoring online | Dataset minimal, sync satu arah, akses read-only dan stale state |
| Seluruh scope wajib | Migrasi/UAT | Ekspor, perangkat, AC dan rollback; BIZ-18–20/23 |

Critical path sementara untuk core: PH-00 validasi SOP kritis + PH-01 stabilisasi → PH-02 kontrak → PH-03 identitas → PH-04 ledger → PH-05 checkout → PH-07 rekap shift yang diwajibkan → PH-09. PH-06 dan PH-08 menjadi critical path hanya untuk irisan yang disetujui wajib; migrasi dimulai lebih dini pada mapping. Ini jalur logis, bukan hasil CPM terhitung: durasi dan resource leveling belum tersedia. Backend dan review database merupakan bottleneck bersama.

## 8. Parallel Workstreams

| Jalur | Dapat dimulai sebelum observasi | Pekerjaan bersyarat/terblokir | Bukti |
|---|---|---|---|
| Product/DB — David | Konsolidasi, traceability, audit gap, checklist, desain alternatif | Finalisasi SOP harga, membership, topologi, migrasi nyata | Register keputusan dan review |
| Frontend — Syafroni | Regresi UI, reuse komponen, mock aman, accessibility dan navigasi existing | Menu role baru, checkout baru, perubahan kontrak | PR kecil, UI tests, screenshot fixture |
| Backend — Rahmat | Regresi core, sandbox, restore, audit retry, reproduksi race Excel | Skema multi-satuan/member, pembayaran/approval baru | Tes integritas dan review skema |
| QA — Naazmi | Fixture sintetis, matriks regresi, checklist instalasi, bukti historis | Uji perangkat asli, data nyata, UAT | Log uji, temuan, bukti AC |

Jika keputusan belum tersedia, buat decision ticket berisi BIZ/BR/DEC/FEAT, pilihan, dampak, penanggung jawab dan batas waktu review; gunakan fixture berlabel yang mudah dibalik; jangan merge perubahan yang mengunci SOP, skema irreversible atau izin baru. Eskalasikan ke David/pengelola. Review pekerjaan aman tetap berjalan. Batasi WIP usulan satu task coding utama per pengembang dan satu jalur QA aktif; jangan membuka banyak PR yang bergantung skema sama.

## 9. Timeline and Milestones

| Periode target | Fokus | Milestone yang diharapkan | Kondisi |
|---|---|---|---|
| 3–6 Des 2026 | PH-00/01; dokumentasi, tracker draft, audit/stabilisasi | Sumber dan daftar blocker, baseline regresi, checklist | READY sebagian; tracker V2 setelah 12 draft tersedia, desainnya bisa sekarang |
| 7 Des 2026 | Observasi Ritelteam | Contoh SOP/faktur/struk/ekspor berizin | Jadwal sementara, belum terlaksana |
| 7–13 Des | PH-00/02/03 | Validasi, scope dan kontrak irisan pertama, master data | Tergantung observasi dan review |
| 14–20 Des | PH-04/05/06 | Inventaris dan checkout terintegrasi; member jika scope/SOP siap | Risiko kapasitas tinggi; tidak semua fitur dijanjikan |
| 21–27 Des | PH-07/08 | Rekap keuangan, laporan, integrasi dan regresi | Data hulu harus benar; fitur online tambahan opsional |
| 28–31 Des | PH-09 rehearsal | Migrasi percobaan dan evaluasi kesiapan UAT | Bukan cutover; selisih dan hardware harus ditangani |
| Januari 2027 | PH-09 | UAT final dan GO/NO-GO bersyarat | Tanggal resmi ditentukan pengelola |
| Setelah GO | PH-10 | Pemeliharaan dan backlog | Patch melalui review dan tes |

Milestone review pada akhir setiap rentang: hasil nyata, blocker, kapasitas sisa, perubahan scope dan rencana minggu berikutnya. Jika gagal gate, geser irisan terkait, bukan menghapus pengujian. Tidak ada tanggal rilis yang dijamin.

## 10. Team Capacity and Responsibilities

| Anggota | Tanggung jawab utama | Review silang |
|---|---|---|
| David | Koordinasi, analisis, database, scope dan keputusan | Rahmat untuk skema; Naazmi untuk bukti |
| Syafroni | Frontend dan UI/UX | Rahmat untuk kontrak; Naazmi untuk alur |
| Rahmat | Backend, API, integrasi, transaksi dan migrasi | David untuk integritas; Naazmi untuk regresi |
| Naazmi | QA, dokumentasi, integrasi dan hardware | Pemilik modul dan David |

Kapasitas belum diukur. Ilustrasi perencanaan empat minggu, bukan estimasi komitmen: jika setiap mahasiswa tersedia 10–15 jam/minggu, kapasitas bruto tim 160–240 jam; cadangan 30% untuk review, QA, rework dan koordinasi menyisakan 112–168 jam fokus paket pekerjaan (28–42 jam/minggu tim). Jika hanya 5 jam/minggu per orang, bruto 80 jam dan fokus 56 jam. Jam tersebut bukan ukuran effort yang sudah diestimasi dan tidak dapat dianggap seluruhnya jam coding. Validasi jadwal kuliah, ujian, libur dan akses perangkat pada review pertama; hitung ulang dari TASKS V2 dengan estimasi per pemilik dan kapasitas QA/backend. Scope 103 fitur dengan aturan bisnis belum final sangat agresif untuk empat mahasiswa; Januari realistis hanya sebagai target bersyarat untuk scope yang dipilih, bukan seluruh katalog.

Usulan paket task 0,5–4 jam untuk perubahan kecil; pecah yang lebih besar berdasarkan kontrak, implementasi, UI, regresi dan bukti. Sisakan kapasitas untuk review silang; tidak ada anggota yang menyetujui sendiri perubahan kritisnya. Jangan menghitung AI agent sebagai tambahan kapasitas manusia tanpa bukti.

## 11. Git and Release Strategy

- `master` tetap branch utama. Buat feature branch kecil dari baseline yang direview, misalnya `fix/sandbox-isolation`, `feat/catalog-units`, `feat/checkout-split-cash-qris`, `test/restore-regression`; nama contoh, bukan branch yang sudah dibuat.
- Pisahkan PR berdasarkan irisan yang dapat diuji. PR skema/kontrak direview lebih dahulu; PR UI dapat memakai mock kontrak yang disepakati. Jangan memasukkan seluruh modul dalam satu PR.
- PR wajib memuat TASK ID, FEAT/REQ/POS/DEC terkait, perubahan skema/API, scope, tes aktual dan hasil, bukti review, risiko, rollback dan keputusan yang masih pending. Jangan sertakan secret, DB produksi atau artefak QA sensitif.
- Merge setelah tes dan review pemilik komponen serta QA terpenuhi, konflik diselesaikan, migrasi diuji pada salinan, dan tidak ada blocker kritis pada scope. Untuk perubahan berisiko, David menyetujui setelah review silang.
- Sandbox adalah lingkungan pengujian (identitas paket, path data dan konfigurasi terpisah), bukan pengganti branch. Uji installer sandbox tanpa menyentuh data operasional; release candidate produksi terpisah, pin commit/tag dan artefak yang diuji. Tag/versi ditetapkan saat review rilis, bukan dalam dokumen ini.
- Setelah merge, regresi lintas modul dan build ulang sesuai risiko. Jika gagal, hentikan promosi artefak, revert/perbaiki via PR; rollback database mengikuti runbook dan rekonsiliasi, bukan sekadar checkout commit lama.

## 12. Development Tracker Strategy

Spreadsheet existing: [HAHAHA](https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit). Pemeriksaan baca-saja 3 Desember menemukan delapan tab: DASHBOARD, ROADMAP & TASK, PROMPT AI, TESTING & BUG, GO-LIVE CHECKLIST, PANDUAN TIM, INSTALASI TIM, IDE & REFERENSI. ROADMAP & TASK baris 4 header dan baris 5–45 merupakan 41 task lama; PROMPT AI header memuat Prompt, TASK ID, Pemilik, Pekerjaan, Dependensi, Tes minimum, Branch contoh, PROMPT LENGKAP (SALIN), Prompt lama, Kategori, Syarat produksi, PROMPT SIAP PAKAI. Tidak ada tab V2 pada metadata yang dibaca. Tidak ada sel/tab yang diubah.

Setelah 12 draft tersedia, buat dua tab baru tanpa menghapus, mengganti atau menimpa tab lama. Persiapan struktur tracker dan task draft independen tidak perlu menunggu observasi. TASKS.md adalah sumber spesifikasi, dependensi, AC dan owner; spreadsheet adalah sumber status progres harian. Sinkronkan perubahan spesifikasi melalui review dan catat versi TASKS; jangan membiarkan perubahan definisi task hanya di spreadsheet.

### ROADMAP & TASK V2

| Kolom | Fungsi |
|---|---|
| A–D | Urutan, Phase ID, Task ID, Legacy TASK ID |
| E–H | Judul/outcome, modul, Requirement IDs, Feature IDs |
| I–L | Pemilik, reviewer, prioritas, readiness |
| M–P | Status progres, dependensi task, BIZ/DEC blocker, estimasi jam |
| Q–T | Target mulai, target selesai, acceptance criteria, gate |
| U–Z | Link PR, bukti tes, blocker/catatan, scope rilis, Prompt ID, update terakhir |

Readiness dropdown READY/CONDITIONAL/BLOCKED/DEFERRED; progres dropdown Backlog/To do/In progress/Review/Done (Blocked sebagai flag readiness, bukan Done). Scope: Mandatory/Candidate/Deferred/Pending approval. Gunakan satu baris per task; satu owner akuntabel; dependensi memakai ID, bukan nomor baris. Done hanya jika bukti AC dan review tersedia. Target tanggal kosong apabila belum disepakati. Formula dashboard bila kelak diperbarui harus menghitung V2 terpisah; jangan merusak formula existing.

### PROMPT AI V2

| Kolom | Fungsi |
|---|---|
| A–D | Prompt ID, Task ID, Phase ID, pemilik |
| E–H | Tujuan, requirement/feature, dokumen sumber dan versi, dependensi |
| I–L | Batas scope, asumsi/fixture, file atau komponen terdampak, kriteria penerimaan |
| M–P | Tes minimum, branch contoh, prompt lengkap siap salin, status review prompt |
| Q–T | Versi prompt, link PR/bukti, catatan blocker, update terakhir |

Prompt mengarahkan agent membaca AGENTS dan checkout aktual; cek scope/DEC, jangan mengarang kontrak, jangan mengakses data produksi, lakukan perubahan minimal dan laporkan tes yang benar-benar dijalankan. ID contoh `TASK-V2-001` dan `PROMPT-V2-001` bersifat usulan format, baru diresmikan dalam TASKS.md. Satu prompt terkait satu task atau versi revisi; jangan mendaur ulang ID lama.

### Pemetaan 41 task existing (historis)

| Fase utama | ID lama | Perlakuan |
|---|---|---|
| PH-00 | TASK-002–006 | Review kembali bukti validasi/perangkat/fixture |
| PH-01 | TASK-013, 018, 024, 029, 031, 032 | Regresi dan validasi baseline; tidak otomatis Done |
| PH-02 | TASK-001, 007–009, 011, 034 | Rekonsiliasi kontrak dan role |
| PH-03 | TASK-010, 012, 015 | Pertahankan baseline katalog/ledger; perluasan via task baru |
| PH-04 | TASK-025, 039 | Penerimaan/koreksi |
| PH-05 | TASK-014, 016, 017, 019–021, 037 | Shift buka, checkout, retry, struk dan QRIS |
| PH-06 | Tidak ada task khusus | Task baru hanya setelah scope dan SOP |
| PH-07 | TASK-022, 023 | Tutup shift dan rekap |
| PH-08 | TASK-026, 027, 040 | Laporan/dashboard |
| PH-09 | TASK-028, 030, 033, 035, 036, 038, 041 | Backup/restore, cutover, UAT, installer |
| PH-10 | Tidak ada task khusus | Backlog pemeliharaan |

Pemetaan primer di atas tidak menghilangkan dependensi silang (misalnya TASK-028 juga PH-01). Pertahankan semua 41 ID historis dan catatan; link task V2 sebagai carry-over, regression, enhancement atau superseding dengan alasan, bukan mengedit riwayat. Review status tracker lama terhadap bukti PR sebelum membuat baseline status V2. Status lama tidak dibaca untuk menyimpulkan penyelesaian pada roadmap ini.

Contoh alur tracker (ilustratif): audit checkout existing → review hasil → task perbaikan jika ditemukan bug → regresi → PR → bukti review → Done. Task split payment tetap BLOCKED sampai BR-12 disahkan, tetapi desain fixture kegagalan parsial dapat CONDITIONAL. Jangan membuat task implementasi produksi untuk semua fitur hanya karena tercatat di katalog.

## 13. Risks and Contingency Plans

| Risiko/pemicu | Respons | Owner usulan |
|---|---|---|
| Observasi 7 Des tertunda | Lanjut audit, fixture, desain alternatif, tracker, review dokumentasi; minta contoh SOP/ekspor tersanitasi melalui pengelola; jadwal ulang validasi. Jangan mengunci kebijakan atau cutover. | David, Naazmi |
| Kapasitas aktual di bawah asumsi / milestone meleset | Re-estimasi task tersisa, kurangi WIP, prioritaskan core; tunda kandidat dengan persetujuan; geser Januari bila mandatory belum lulus | David |
| HPP/pajak/satuan belum jelas | Blokir formula produksi; contoh 11%/20% bukan tarif/kebijakan; uji fixture saja | David, pengelola |
| Topologi atau izin belum jelas | Pertahankan dua role existing; desain deny-by-default; jangan aktifkan role ketiga/akses lintas perangkat sebelum review | Rahmat, David |
| Pembayaran eksternal atau split parsial gagal | SOP pemeriksaan merchant/EDC; status tidak pasti tidak memicu bayar ulang; uji retry dan rekonsiliasi | Rahmat, Naazmi |
| Alokasi/piutang tidak konsisten | Tahan membership produksi; ledger terpisah; cocokkan bukti pelunasan | David, QA |
| Kas keluar/shift salah | Validasi approval, faktur, modal dan selisih; jangan tetapkan rumus final dari dugaan | Pengelola, David |
| Temuan sandbox/Excel/Sheets muncul lagi | Reproduksi aman, blokir fitur terdampak jika integritas/akses berisiko, patch dan regresi | Rahmat, Naazmi |
| Kuota/akses online bermasalah | Tahan sinkronisasi terdampak, transaksi lokal tetap berjalan; status stale, retry dan rekonsiliasi | Rahmat |
| Ekspor lama tidak tersedia atau saldo tidak cocok | Simulasi dengan fixture; tunggu ekspor resmi; rekonsiliasi manual berizin jika disepakati; NO-GO bila kritis | David, pengelola |
| Hardware/installer/restore gagal | Uji ulang perangkat dan kandidat, rollback rehearsal; tidak cutover sampai jalur pemulihan lulus | Naazmi, Rahmat |
| Langganan sistem lama berakhir sebelum siap | Konfirmasi tanggal; pengelola menetapkan opsi kelanjutan resmi atau perpanjangan; jangan memaksakan rilis tidak aman | David, pengelola |

Skenario A (observasi tepat waktu): jalankan rentang §9 dengan review scope per minggu. Skenario B (tertunda): PH-00/01 independen tetap berjalan, PH-02 desain provisional, PH-03–08 hanya bagian dengan prasyarat sah; geser jalur kritis sesuai tanggal keputusan aktual, tanpa menetapkan tanggal pengganti sebelum konfirmasi. Skenario C (implementasi tertinggal): bekukan fitur nonmandatory, prioritaskan integritas, hardware, migrasi dan UAT; bila pengelola tidak menyetujui pengurangan scope atau kebutuhan wajib belum selesai, NO-GO dan jadwalkan ulang. Tidak ada pengurangan gate keamanan demi tanggal.

## 14. Go-live Strategy

1. Tetapkan scope wajib dan AC yang disetujui, daftar penundaan beserta persetujuan, jadwal dan pemilik keputusan. Pastikan SOP semua fitur mandatory telah disahkan, termasuk tambahan member/supplier/multi-satuan/split/opname/keuangan bila masuk scope.
2. Pin release candidate, versi migrasi dan artefak; verifikasi sandbox terpisah. Jalankan instalasi/upgrade pada PC target, scanner, printer, cash drawer, checkout offline (QRIS/EDC tetap membutuhkan bukti eksternal yang sah), dua shift, recovery, izin backend, laporan dan restore.
3. Rehearsal migrasi pada salinan: ekspor berizin, mapping SKU/barcode/harga/stok dan saldo tambahan sesuai scope, validasi hitungan, duplikasi, selisih dan rollback. Jangan memakai data asli pada sandbox tanpa prosedur keamanan yang disetujui. Simpan backup konsisten dan uji restore terpisah.
4. Latih operator; UAT menggunakan skenario normal, gagal, batas dan interupsi. Naazmi mencatat hasil per AC, David merangkum bug dan risiko; pengelola menerima hasil. Semua requirement wajib diimplementasikan, diuji dan diterima; kebutuhan tertunda/unfinished terdokumentasi dan disetujui.
5. GO hanya dengan persetujuan pengelola, gate mandatory lulus, tidak ada risiko kritis integritas/akses/kehilangan data yang terbuka, hardware dan rollback lulus, dan jalur dukungan tersedia. Bila tidak, NO-GO; catat alasan, pemilik dan syarat evaluasi ulang. Target Januari bukan alasan mengabaikan gate.
6. Jika GO: tentukan waktu cutover, hentikan perubahan pada sumber sesuai SOP, ambil ekspor/backup final, rekonsiliasi, instal RC terpin dan verifikasi transaksi awal. Jika terjadi kegagalan kritis, hentikan transaksi baru secara terkendali, simpan bukti dan perubahan sejak cutover, kembali ke sistem/opsi resmi setelah rekonsiliasi; jangan restore buta yang menghapus penjualan baru. Pengelola mengotorisasi rollback dan komunikasi operator.
7. Pantau setelah cutover, catat insiden, verifikasi setoran dan saldo pada shift awal; evaluasi harian sesuai jadwal yang disepakati, kemudian serahkan runbook dan backlog.

## 15. Deferred Work

- Apps Script custom dashboard hingga gap Looker Studio terbukti; Telegram Bot dan backup Drive terenkripsi hanya bila scope, keamanan, biaya/kuota dan restore disetujui.
- API bank otomatis/QRIS otomatis, kombinasi split selain tunai+QRIS, remote approval, LAN/distributed database/multi-PC sync dan akses backend/SQLite langsung dari internet tidak termasuk cakupan awal.
- Retur/void/refund otomatis dan member kredit ditunda pada PRD existing; membership adalah target baru tetapi hanya masuk rilis melalui rekonsiliasi formal. Layar pelanggan tetap nonaktif sesuai baseline.
- Fitur parsial seperti target penjualan, penawaran supplier, produk terlaris dan konfigurasi printer memerlukan penajaman requirement; tidak otomatis dikeluarkan atau diwajibkan. Catat keputusan per fitur.

## 16. References

Dokumen lokal yang diperiksa: `PROJECT-CONTEXT.md` v0.1.1 (§7, 15–22), `REQUIREMENTS.md` v0.1.1 (§11–18 dan register), `FEATURES.md` v0.1.1 (§5, 10–14 dan traceability). PROMPT 04 adalah sumber fase, jadwal dan strategi tracker. Ringkasan demo berasal dari koordinator, bukan notulensi asli. Repository diperiksa secara baca-saja pada snapshot yang sama dengan dokumen sumber; tidak mengklaim bahwa HEAD terbaru telah diperiksa ulang pada turn ini.

- [docs/product/TASKS.md v0.2.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md) — cuplikan register dan ketentuan terkait diperiksa kembali.
- [docs/product/PRD.md v0.3.1](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md) — cuplikan register dan ketentuan terkait diperiksa kembali.
- [docs/product/DECISIONS.md v0.2.3](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md) — cuplikan register dan ketentuan terkait diperiksa kembali.
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint historis, metadata dan laporan audit, bukan pengujian ulang.
- [Spreadsheet existing](https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit) — metadata delapan tab, header dan rentang task lama diperiksa baca-saja; tidak ada perubahan.

Catatan revisi lintas dokumen: lima file lokal dan PROJECT-CONTEXT v0.1.1 ditinjau; tidak ada audit repository/runtime baru, observasi atau perubahan data. GLOBAL DOCUMENTATION INSTRUCTIONS terpisah belum tersedia; instruksi eksplisit revisi diterapkan.

## 17. Revision History

| Versi | Tanggal | Perubahan | Status |
|---|---|---|---|
| 0.1.0 | 2026-12-03 | Draft awal 11 fase, gate, dependensi, kapasitas sementara, strategi Git, tracker V2 dan skenario go-live | Review internal dan validasi pengelola |
| 0.1.1 | 2026-12-03 | Revisi terkoordinasi: rekonsiliasi requirement, readiness, bukti dan referensi antardokumen sesuai cakupan dokumen. | DRAFT |
