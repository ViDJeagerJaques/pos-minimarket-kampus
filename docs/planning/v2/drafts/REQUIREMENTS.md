# REQUIREMENTS — SAM Mart POS V2

> **Draf paket `B-02` — bukan dokumen aktif.** Berkas ini disusun dari sumber aktual pada `master` `01b3e0a` dan belum direview. Dokumen aktif tetap [`REQUIREMENTS.md`](../../../product/REQUIREMENTS.md) v0.1.1 sampai koordinator menyetujui integrasi. Draf ini bukan spesifikasi implementasi, bukan bukti pengujian, dan bukan persetujuan aturan bisnis.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Requirements — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.2.0-DRAFT` — kandidat pengganti `REQUIREMENTS.md` v0.1.1 |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi produksi |
| Last Updated | 2026-12-13 |
| Document Owner | Project Coordinator (David) |
| Paket | `B-02` — Master Prompt Library v2.0; prasyarat `B-01` |
| Disusun oleh | AI agent (sesi ZCode) atas penugasan pengguna 2026-12-13; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/REQUIREMENTS.md` |
| Lokasi target | `docs/product/REQUIREMENTS.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-02-requirements`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | Draf B-01 [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) `0.2.0-DRAFT` (direview Badouka 2026-12-13; keputusan koordinator §11.5 tercatat) |
| Status pengerjaan paket | Lihat [Quality Gate](#17-quality-gate) dan laporan [`B-02.md`](../../../laporan/B-02.md) |

Tautan pada draf ini relatif terhadap lokasi draf. Saat integrasi ke `docs/product/`, seluruh tautan wajib di-dasar ulang oleh koordinator. Label isi (`HISTORICAL`, `VERIFIED-B02`, `REPORTED`, `CANDIDATE`, `PENDING`, `NOT RUN`) dan lima dimensi status mengikuti [draf B-01 §1.1–1.2](PROJECT-CONTEXT.md#12-lima-dimensi-status-yang-tidak-boleh-dicampur).

## 2. Sources and Method

### 2.1 Sumber

Tanggal akses seluruh sumber: 2026-12-13. SHA-256 dihitung pada representasi LF kanonik; blob Git dari `git ls-tree HEAD`.

| Sumber | Lokasi | Versi | Hash | Cakupan baca |
| --- | --- | --- | --- | --- |
| RQM v0.1.1 | `docs/product/REQUIREMENTS.md` | 0.1.1 | Blob `f3bdd71c518a`; SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740` | Penuh: §1–§6, §11–§20. Register §7–§10 (112 kartu) diekstraksi terprogram. |
| PRD | `docs/product/PRD.md` | 0.4.0 | Blob `0b1e027f8d18` | §1–§5 (register 75 FR versi terbaru), §13 (readiness dan konflik). §6–§12 tidak dibaca ulang; alur `POS-01.01..POS-10.03` (35) diverifikasi via ekstraksi ID. |
| DECISIONS | `docs/product/DECISIONS.md` | 0.2.3 | Blob `4731d02d67e0` | §1–§3, §10–§16 (dibaca pada sesi B-01; tidak berubah sejak `09d990f`). |
| B-01 | `docs/planning/v2/drafts/PROJECT-CONTEXT.md` | 0.2.0-DRAFT | Output prasyarat yang direview | Penuh. Termasuk keputusan koordinator 2026-12-13 atas §11.5 (pemulihan produksi wajib hari pertama). |
| A-01 | `docs/planning/v2/baseline/OBSERVATION-RESULTS.md` | 0.1.1 | SHA-256 `4bce7ec3a747...f5f2f62` | Register `F`, `NOT`, `ADD`, `BIZ`, `U` (diparse pada sesi B-01). |
| A-02 | `docs/planning/v2/baseline/FEATURE-INVENTORY.md` | 0.1.0 | SHA-256 `1b8088c0bba8...89881f` | Penuh: §19 (112 baris requirement–INV), §22 (30 ADD), §23 (25 BIZ + 24 DEMO), §26. Bagian §9 diparse pada sesi B-01. |
| A-03 | `docs/planning/v2/baseline/GAP-ANALYSIS.md` | 0.2.0 | SHA-256 `ee49dcf7f860...69ea8c5` | §2, §4–§10, §12–§23, §31–§34 (sesi B-01). Baris audit per INV pada §11 tidak dibaca ulang; status implementasi dirujuk agregat per domain. |
| A-04 | `docs/planning/v2/baseline/DECISION-REGISTER.md` | 0.1.1 | SHA-256 `881fef2243b0...4785661` | §9 (25 BIZ), §16 (30 ADD), §17–§21 (diparse per baris pada sesi B-02 untuk prioritas dan target rilis 94 INV tak terpetakan). |
| AGENTS | `AGENTS.md` | HEAD | Blob `93317598ca2c` | Disediakan pada konteks sesi. |
| Planning v2 | `docs/planning/v2/README.md`, `prompts/B-02.md` | v2.0 | `MANIFEST.sha256` 29/29 | Prompt tempelan pengguna identik dengan `prompts/B-02.md` (diverifikasi `diff`). |

**`MISSING SOURCE`: tidak ada.** Tidak diperiksa: `docs/product/FEATURES.md` (crosswalk `FEAT-*` menjadi placeholder B-03), `DECISIONS_v0.2.1_REVISI.md`, foto observasi asli, spreadsheet HAHAHA.

### 2.2 Metode

1. Ekstraksi terprogram 112 kartu requirement dari RQM v0.1.1 (ID, pernyataan, aktor, prioritas/persetujuan/kesiapan, sumber, kriteria penerimaan awal) dan verifikasi hitungan: FR 75, NFR 8, BR 19, DM 5, CT 5; prioritas P0 36, P1 63, P2 13 — cocok dengan §12 RQM.
2. Ambil matriks A-02 §19 (112 baris requirement → INV), balik arah menjadi INV → requirement, dan hitung 107 INV terpetakan serta 94 INV tak terpetakan.
3. Klasifikasi 94 INV tak terpetakan menjadi: (a) pemetaan baru ke requirement existing bila cakupannya jelas, (b) ID requirement baru untuk kebutuhan unik, (c) non-requirement dengan alasan fase, keputusan, atau orphan. Prioritas dan target rilis kartu baru mengikuti disposisi A-04 per INV (§20 dan §21).
4. Tentukan disposisi per 112 ID lama (PRESERVE/CLARIFY/EXTEND/DEFER) dari label prioritas/persetujuan/kesiapan sumber; tidak ada ID dinomori ulang atau dihapus.
5. Verifikasi mekanis hasil akhir: struktur, tabel, tautan, ketertelusuran ID, hitungan baris, dan pembersihan data sensitif (lihat §17).

Angka pada draf ini adalah hasil perhitungan ulang terprogram; perintah dan hasil tercatat pada laporan `B-02.md`.

## 3. Requirement Status Model

### 3.1 Disposisi ID lama

| Disposisi | Makna | Dasar penentuan |
| --- | --- | --- |
| `PRESERVE` | Requirement dipertahankan apa adanya; pernyataannya masih tepat. | Label sumber `B` (baseline) atau BR/DM/CT yang tetap mengikat. |
| `CLARIFY` | Requirement dipertahankan, tetapi pernyataan atau cakupannya perlu dipertajam pada B-03/B-05. | Label `U` dengan kesiapan `CONDITIONAL`, atau `DM-02` (penajaman mapping), atau `B`/`P` dengan perubahan kata PRD v0.4.0. |
| `EXTEND` | Requirement menggambarkan perluasan kemampuan yang belum ada di kode. | Label `P`, `K`, atau `U`/`BLOCKED` pada perluasan. |
| `DEFER` | Ditunda dari cakupan rilis aktif; tetap tercatat. | Kesiapan `DEFERRED` (FR-050, FR-073, FR-074, FR-075). |
| `SUPERSEDE` | Digantikan ID lain dengan jejak. | Tidak ada requirement lama yang digantikan pada draf ini; keputusan level `DEC-*` yang supersede tetap urusan register keputusan. |

### 3.2 Label persetujuan dan kesiapan sumber

| Label | Makna (RQM v0.1.1 §6) |
| --- | --- |
| `B` | Baseline existing; keputusan `ACCEPTED` hanya jika dirujuk eksplisit; SOP tetap pending. |
| `K` | Arah koordinator; rekonsiliasi register diperlukan. |
| `P` | Kebutuhan dilaporkan / pending validasi. |
| `U` | Usulan belum disahkan. |
| `READY` / `CONDITIONAL` / `BLOCKED` / `DEFERRED` | Kesiapan paket kerja, bukan status pengerjaan dan bukan persetujuan bisnis. |

Kebutuhan baru B-02 memakai persetujuan `U` (usulan agent; menunggu review koordinator) kecuali disebut lain. Setiap angka target performa, retensi, presisi, RPO/RTO, jadwal, biaya, dan limit yang belum disahkan diberi label `CANDIDATE`/`PENDING` beserta metode validasinya. Aturan bisnis pending tidak ditulis final (lihat §7). Acceptance criteria pada draf ini berstatus kandidat; kelulusan AC adalah urusan pengujian (gate terpisah; `NOT RUN`).

### 3.3 Aturan ketertelusuran

- ID lama tidak dinomori ulang, tidak digabung, dan tidak dihapus; ID baru hanya untuk kebutuhan unik dan melanjutkan seri (FR-076 dst., NFR-09 dst., BR-20 dst., DM-06, CT-06).
- Satu INV tidak otomatis menghasilkan satu FR; INV dapat dipetakan ke beberapa requirement atau dinyatakan non-requirement dengan alasan.
- Pemetaan bersifat kandidat (A-02 §19: `CANDIDATE MAPPED — review semantik`); review semantik manusia tetap diperlukan.
- Status implementasi A-03, tingkat verifikasi, persetujuan keputusan, readiness, dan status pengerjaan adalah dimensi terpisah (draf B-01 §1.2).
- Dokumentasi revisi tidak menutup gap, tidak menyatakan implementasi selesai, dan tidak menyetujui aturan bisnis.

## 4. Legacy Preservation Register

Disposisi 112 ID historis. Kolom label mengikuti RQM v0.1.1/PRD v0.4.0 (prioritas / persetujuan / kesiapan). Kolom INV berasal dari matriks A-02 §19.

| ID | Disposisi | Label sumber | INV (A-02 §19) | Catatan |
| --- | --- | --- | --- | --- |
| FR-001 | PRESERVE | P0 / B / READY | 02-001, 02-002 |  |
| FR-002 | EXTEND | P1 / P / BLOCKED | 02-004 |  |
| FR-003 | EXTEND | P1 / P / BLOCKED | 02-004, 06-001 | Cakupan diperluas B-02 (lihat §11). |
| FR-004 | EXTEND | P1 / P / BLOCKED | 02-003, 03-001 |  |
| FR-005 | EXTEND | P1 / P / BLOCKED | 02-006 |  |
| FR-006 | EXTEND | P1 / P / BLOCKED | 02-006 |  |
| FR-007 | EXTEND | P1 / P / BLOCKED | 02-005 |  |
| FR-008 | EXTEND | P1 / P / BLOCKED | 03-004, 03-009, 03-011 |  |
| FR-009 | EXTEND | P1 / P / CONDITIONAL | 03-012 |  |
| FR-010 | PRESERVE | P0 / B / READY | 03-012 |  |
| FR-011 | EXTEND | P1 / P / BLOCKED | 03-005 |  |
| FR-012 | EXTEND | P1 / P / BLOCKED | 03-005 |  |
| FR-013 | EXTEND | P1 / P / CONDITIONAL | 04-001, 04-002 |  |
| FR-014 | PRESERVE | P0 / B / BLOCKED | 05-002 |  |
| FR-015 | EXTEND | P1 / P / CONDITIONAL | 04-003 |  |
| FR-016 | CLARIFY | P2 / U / BLOCKED | 06-006 |  |
| FR-017 | EXTEND | P1 / P / BLOCKED | 05-003 |  |
| FR-018 | CLARIFY | P2 / U / BLOCKED | 05-003 |  |
| FR-019 | PRESERVE | P0 / B / READY | 06-001, 06-002 |  |
| FR-020 | EXTEND | P1 / P / BLOCKED | 06-007 | Cakupan diperluas B-02 (lihat §11). |
| FR-021 | EXTEND | P1 / P / BLOCKED | 06-009 |  |
| FR-022 | PRESERVE | P0 / B / BLOCKED | 06-003 |  |
| FR-023 | PRESERVE | P0 / B / READY | 02-010, 08-002 |  |
| FR-024 | EXTEND | P1 / P / BLOCKED | 08-002 |  |
| FR-025 | PRESERVE | P0 / B / READY | 08-006, 08-007 | Cakupan diperluas B-02 (lihat §11). |
| FR-026 | PRESERVE | P0 / B / BLOCKED | 08-008, 08-014 |  |
| FR-027 | EXTEND | P1 / P / BLOCKED | 08-010, 08-014 |  |
| FR-028 | EXTEND | P1 / K / BLOCKED | 08-013 |  |
| FR-029 | EXTEND | P1 / P / BLOCKED | 15-006 |  |
| FR-030 | PRESERVE | P0 / B / READY | 08-018, 15-003 |  |
| FR-031 | PRESERVE | P0 / B / READY | 12-001, 12-005 | Cakupan diperluas B-02 (lihat §11). |
| FR-032 | PRESERVE | P0 / B / BLOCKED | 12-002, 12-003 |  |
| FR-033 | PRESERVE | P0 / B / READY | 08-016 |  |
| FR-034 | EXTEND | P1 / P / BLOCKED | 10-001, 10-003 | Cakupan diperluas B-02 (lihat §11). |
| FR-035 | EXTEND | P1 / P / BLOCKED | 08-011, 10-004 |  |
| FR-036 | EXTEND | P1 / P / BLOCKED | 10-005 | Cakupan diperluas B-02 (lihat §11). |
| FR-037 | EXTEND | P1 / P / BLOCKED | 10-005 |  |
| FR-038 | EXTEND | P1 / P / BLOCKED | 10-007 |  |
| FR-039 | EXTEND | P1 / P / BLOCKED | 10-007 |  |
| FR-040 | EXTEND | P1 / P / BLOCKED | 11-002 |  |
| FR-041 | EXTEND | P1 / P / BLOCKED | 12-002, 12-004 |  |
| FR-042 | PRESERVE | P0 / B / BLOCKED | 01-005, 01-006 |  |
| FR-043 | EXTEND | P1 / K / BLOCKED | 01-005 |  |
| FR-044 | PRESERVE | P0 / B / READY | 01-001, 01-004 |  |
| FR-045 | PRESERVE | P0 / B / READY | 13-001 |  |
| FR-046 | CLARIFY | P2 / U / CONDITIONAL | 13-012 |  |
| FR-047 | EXTEND | P1 / K / BLOCKED | 17-002, 17-004 |  |
| FR-048 | EXTEND | P1 / K / BLOCKED | 01-011, 17-004 |  |
| FR-049 | PRESERVE | P0 / B / READY | 13-002 |  |
| FR-050 | DEFER | P2 / U / DEFERRED | 09-001, 09-005 |  |
| FR-051 | CLARIFY | P1 / U / CONDITIONAL | 13-001 |  |
| FR-052 | EXTEND | P1 / U / BLOCKED | 13-015 |  |
| FR-053 | CLARIFY | P2 / U / BLOCKED | 06-006 |  |
| FR-054 | CLARIFY | P2 / U / BLOCKED | 04-003 |  |
| FR-055 | CLARIFY | P1 / U / CONDITIONAL | 05-002 |  |
| FR-056 | EXTEND | P1 / U / BLOCKED | 10-002 |  |
| FR-057 | EXTEND | P1 / U / BLOCKED | 10-006 |  |
| FR-058 | EXTEND | P1 / P / BLOCKED | 10-006, 13-007 | Cakupan diperluas B-02 (lihat §11). |
| FR-059 | EXTEND | P1 / P / BLOCKED | 11-001 |  |
| FR-060 | EXTEND | P0 / P / BLOCKED | 12-001 |  |
| FR-061 | EXTEND | P0 / P / BLOCKED | 12-002 |  |
| FR-062 | EXTEND | P1 / U / BLOCKED | 13-004 | Cakupan diperluas B-02 (lihat §11). |
| FR-063 | CLARIFY | P2 / U / CONDITIONAL | 13-003 |  |
| FR-064 | EXTEND | P1 / U / BLOCKED | 13-017 |  |
| FR-065 | EXTEND | P1 / U / BLOCKED | 13-007 |  |
| FR-066 | CLARIFY | P1 / U / CONDITIONAL | 17-003 | Cakupan diperluas B-02 (lihat §11). |
| FR-067 | CLARIFY | P1 / U / CONDITIONAL | 15-006 |  |
| FR-068 | EXTEND | P1 / U / BLOCKED | 15-002 |  |
| FR-069 | CLARIFY | P1 / U / CONDITIONAL | 01-008, 20-002 |  |
| FR-070 | EXTEND | P1 / U / BLOCKED | 17-004 |  |
| FR-071 | EXTEND | P1 / U / BLOCKED | 17-004 |  |
| FR-072 | CLARIFY | P2 / U / BLOCKED | 17-004 |  |
| FR-073 | DEFER | P2 / U / DEFERRED | 17-008 |  |
| FR-074 | DEFER | P2 / U / DEFERRED | 16-008 |  |
| FR-075 | DEFER | P2 / U / DEFERRED | 17-011 |  |
| NFR-01 | PRESERVE | P0 / B / READY | 16-005, 17-001 |  |
| NFR-02 | PRESERVE | P0 / B / READY | 05-002, 06-001, 08-015, 16-005 | Cakupan diperluas B-02 (lihat §11). |
| NFR-03 | PRESERVE | P0 / K / BLOCKED | 01-001, 01-005, 01-008, 20-003 | Cakupan diperluas B-02 (lihat §11). |
| NFR-04 | PRESERVE | P1 / K / CONDITIONAL | 17-001, 17-005 | Cakupan diperluas B-02 (lihat §11). |
| NFR-05 | PRESERVE | P0 / K / READY | 18-008 |  |
| NFR-06 | PRESERVE | P0 / B / READY | 16-007, 16-009 |  |
| NFR-07 | PRESERVE | P0 / B / BLOCKED | 16-011, 19-001, 19-005, 20-008 |  |
| NFR-08 | PRESERVE | P1 / K / CONDITIONAL | 15-010 |  |
| BR-01 | PRESERVE | P1 / P / BLOCKED | 02-004 |  |
| BR-02 | PRESERVE | P1 / P / BLOCKED | 02-003 |  |
| BR-03 | PRESERVE | P1 / P / BLOCKED | 02-004, 02-005, 02-006 |  |
| BR-04 | PRESERVE | P1 / P / BLOCKED | 03-010, 04-003 |  |
| BR-05 | PRESERVE | P1 / P / BLOCKED | 03-009, 03-012 |  |
| BR-06 | PRESERVE | P1 / P / BLOCKED | 03-004 |  |
| BR-07 | PRESERVE | P1 / P / BLOCKED | 03-005, 03-014 |  |
| BR-08 | PRESERVE | P0 / P / BLOCKED | 05-002 |  |
| BR-09 | PRESERVE | P1 / P / BLOCKED | 05-003 |  |
| BR-10 | PRESERVE | P1 / P / BLOCKED | 06-003, 06-009 |  |
| BR-11 | PRESERVE | P0 / P / BLOCKED | 08-008, 08-010, 08-014 |  |
| BR-12 | PRESERVE | P1 / K / BLOCKED | 08-013 |  |
| BR-13 | PRESERVE | P0 / B / BLOCKED | 12-001, 12-003, 12-005 |  |
| BR-14 | PRESERVE | P1 / P / BLOCKED | 10-003 |  |
| BR-15 | PRESERVE | P1 / P / BLOCKED | 10-004, 10-007 |  |
| BR-16 | PRESERVE | P1 / P / BLOCKED | 10-005 |  |
| BR-17 | PRESERVE | P0 / P / BLOCKED | 11-002, 12-002 |  |
| BR-18 | PRESERVE | P0 / P / BLOCKED | 01-005, 01-006, 01-007 |  |
| BR-19 | CLARIFY | P2 / U / BLOCKED | 09-001, 09-004, 09-005 |  |
| DM-01 | PRESERVE | P0 / P / BLOCKED | 18-001 |  |
| DM-02 | CLARIFY | P0 / B / BLOCKED | 18-002, 18-003, 18-004 | Penajaman mapping (normalisasi barcode, saldo awal, HPP). |
| DM-03 | PRESERVE | P1 / P / BLOCKED | 18-003, 18-005 |  |
| DM-04 | PRESERVE | P0 / B / BLOCKED | 16-009, 18-006, 18-007 |  |
| DM-05 | PRESERVE | P0 / B / BLOCKED | 15-001, 15-002, 15-005, 19-005 |  |
| CT-01 | PRESERVE | P0 / B / READY | 12-001, 16-005 |  |
| CT-02 | PRESERVE | P0 / K / BLOCKED | 01-005, 07-006, 19-005 |  |
| CT-03 | PRESERVE | P1 / K / CONDITIONAL | 17-009, 20-011 |  |
| CT-04 | PRESERVE | P2 / K / BLOCKED | 01-011, 17-006, 17-012 |  |
| CT-05 | PRESERVE | P0 / K / BLOCKED | 18-007, 19-009, 20-013 |  |

Ringkasan disposisi: PRESERVE 51, EXTEND 43, CLARIFY 14, DEFER 4; total 112.

## 5. Functional Requirements by Domain

Tabel A memuat 75 FR lama (pernyataan ringkas; versi lengkap pada RQM v0.1.1 dan PRD v0.4.0 §5). Tabel B memuat 35 FR baru usulan B-02. Domain ditentukan dari INV utama yang dipetakan.

| ID | Domain | Pernyataan (ringkas) | Aktor | Pri | Setuju | Siap | INV |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FR-001 | Katalog | Kelola katalog terpusat di SQLite dengan kategori dan identitas produk unik. | Admin | P0 | B | READY | 02-001, 02-002 |
| FR-002 | Katalog | Definisikan satuan penjualan custom opsional per produk. | Admin | P1 | P | BLOCKED | 02-004 |
| FR-003 | Katalog | Konversikan kuantitas penjualan ke satuan stok dasar. | Admin/Kasir | P1 | P | BLOCKED | 02-004, 06-001 |
| FR-004 | Katalog | Kelola harga jual dan barcode untuk satuan yang disetujui. | Admin | P1 | P | BLOCKED | 02-003, 03-001 |
| FR-005 | Katalog | Kelola produk paket dengan kode tersendiri. | Admin | P1 | P | BLOCKED | 02-006 |
| FR-006 | Katalog | Catat pengurangan stok komponen paket berdasarkan komposisi yang disetujui. | Kasir | P1 | P | BLOCKED | 02-006 |
| FR-007 | Katalog | Kelola varian penjualan dan harga masing-masing. | Admin | P1 | P | BLOCKED | 02-005 |
| FR-008 | Harga, diskon & pajak | Tampilkan simulasi harga berdasarkan biaya dan parameter yang disahkan. | Admin | P1 | P | BLOCKED | 03-004, 03-009, 03-011 |
| FR-009 | Harga, diskon & pajak | Berikan pengingat saat harga beli berubah. | Admin | P1 | P | CONDITIONAL | 03-012 |
| FR-010 | Harga, diskon & pajak | Simpan perubahan harga jual hanya setelah tindakan Admin dan audit. | Admin | P0 | B | READY | 03-012 |
| FR-011 | Harga, diskon & pajak | Dukung diskon nominal pada item sesuai izin. | Kasir/Admin | P1 | P | BLOCKED | 03-005 |
| FR-012 | Harga, diskon & pajak | Dukung diskon persentase pada item sesuai izin. | Kasir/Admin | P1 | P | BLOCKED | 03-005 |
| FR-013 | Supplier | Hubungkan satu produk dengan beberapa supplier tanpa menggandakan identitas produk. Master supplier harus dapat dibuat dan dirujuk melalui identitas stabil; status aktif dan perubahan mengikuti izin. | Admin/Kru Stok | P1 | P | CONDITIONAL | 04-001, 04-002 |
| FR-014 | Pengadaan | Catat barang, jumlah aktual, supplier, waktu dan petugas pada penerimaan. | Admin/Kru Stok | P0 | B | BLOCKED | 05-002 |
| FR-015 | Supplier | Simpan harga beli per item penerimaan dan tampilkan riwayat menurut supplier, barang dan waktu. | Admin/Kru Stok | P1 | P | CONDITIONAL | 04-003 |
| FR-016 | Inventaris | Catat batch dan kedaluwarsa bila diperlukan. | Kru Stok | P2 | U | BLOCKED | 06-006 |
| FR-017 | Pengadaan | Catat metadata faktur pembelian terpisah dari faktur pajak pada penerimaan. | Admin/Kru Stok | P1 | P | BLOCKED | 05-003 |
| FR-018 | Pengadaan | Lampirkan foto atau PDF faktur jika disetujui. | Admin/Kru Stok | P2 | U | BLOCKED | 05-003 |
| FR-019 | Inventaris | Tampilkan riwayat perubahan stok dengan jumlah, sumber, waktu dan pelaku. Tampilkan saldo perse… | Admin/Kru Stok | P0 | B | READY | 06-001, 06-002 |
| FR-020 | Inventaris | Catat sesi stock opname dan hasil hitung fisik melalui scan ulang atau input yang diizinkan. | Kru Stok | P1 | P | BLOCKED | 06-007 |
| FR-021 | Inventaris | Ajukan dan terapkan selisih opname setelah persetujuan yang disahkan. | Kru Stok/Admin | P1 | P | BLOCKED | 06-009 |
| FR-022 | Inventaris | Catat koreksi stok dengan saldo sebelum/sesudah, alasan, waktu dan petugas. | Admin | P0 | B | BLOCKED | 06-003 |
| FR-023 | Katalog | Cari produk melalui barcode atau pencarian manual. | Kasir/Kru Stok | P0 | B | READY | 02-010, 08-002 |
| FR-024 | Kasir & checkout | Tampilkan informasi tambahan produk saat scan menurut role. | Kasir/Kru Stok | P1 | P | BLOCKED | 08-002 |
| FR-025 | Kasir & checkout | Pertahankan checkout tunai dengan validasi shift, harga, keranjang dan nominal. | Kasir | P0 | B | READY | 08-006, 08-007 |
| FR-026 | Kasir & checkout | Catat QRIS manual setelah kasir memeriksa status sukses dan nominal di kanal merchant. | Kasir | P0 | B | BLOCKED | 08-008, 08-014 |
| FR-027 | Kasir & checkout | Catat pembayaran kartu berdasarkan hasil transaksi EDC, tanpa API bank otomatis. | Kasir | P1 | P | BLOCKED | 08-010, 08-014 |
| FR-028 | Kasir & checkout | Dukung split payment hanya tunai dan QRIS pada cakupan awal. | Kasir | P1 | K | BLOCKED | 08-013 |
| FR-029 | Perangkat & UX | Tampilkan logo SAM Mart dan identitas struk pelanggan yang disetujui. Logo dan tagline referens… | Kasir | P1 | P | BLOCKED | 15-006 |
| FR-030 | Kasir & checkout | Cetak dan cetak ulang struk dari transaksi tersimpan. | Kasir | P0 | B | READY | 08-018, 15-003 |
| FR-031 | Shift & setoran | Buka shift eksplisit dan pulihkan shift aktif setelah restart/logout. | Kasir | P0 | B | READY | 12-001, 12-005 |
| FR-032 | Shift & setoran | Tutup shift eksplisit dan simpan ringkasan yang memisahkan metode pembayaran dan kas keluar. | Kasir | P0 | B | BLOCKED | 12-002, 12-003 |
| FR-033 | Kasir & checkout | Pulihkan status checkout menggunakan identitas upaya stabil. | Kasir | P0 | B | READY | 08-016 |
| FR-034 | Membership | Kelola identitas member dan kelayakan kredit berdasarkan aturan sah. Identifikasi member melalu… | Admin | P1 | P | BLOCKED | 10-001, 10-003 |
| FR-035 | Kasir & checkout | Catat penjualan kredit sebagai piutang member, bukan penerimaan kas. | Kasir | P1 | P | BLOCKED | 08-011, 10-004 |
| FR-036 | Membership | Catat pelunasan penuh atau cicilan dengan bukti pembayaran sesuai SOP. | Admin/Kasir berizin | P1 | P | BLOCKED | 10-005 |
| FR-037 | Membership | Catat bukti potongan gaji yang telah dikonfirmasi sebagai pelunasan. | Admin berizin | P1 | P | BLOCKED | 10-005 |
| FR-038 | Membership | Kelola alokasi belanja bulanan terpisah dari ledger piutang. | Admin | P1 | P | BLOCKED | 10-007 |
| FR-039 | Membership | Terapkan kebijakan sisa alokasi saat pergantian bulan hanya setelah disahkan. | Admin | P1 | P | BLOCKED | 10-007 |
| FR-040 | Keuangan | Catat pembayaran supplier dari laci sebagai kas keluar dengan referensi penerimaan/faktur dan p… | Kasir/Admin | P1 | P | BLOCKED | 11-002 |
| FR-041 | Shift & setoran | Sediakan form/struk setoran yang memisahkan tunai, QRIS, EDC, kredit, alokasi dan kas keluar ya… | Kasir/Admin | P1 | P | BLOCKED | 12-002, 12-004 |
| FR-042 | Identitas & akses | Terapkan izin per operasi dan ownership di backend. | Admin/Kasir/Kru Stok | P0 | B | BLOCKED | 01-005, 01-006 |
| FR-043 | Identitas & akses | Sediakan role desktop Kru Stok dengan menu sesuai hak yang disahkan. | Admin/Kru Stok | P1 | K | BLOCKED | 01-005 |
| FR-044 | Identitas & akses | Pertahankan autentikasi lokal akun aktif dan pengelolaan akun oleh Admin. | Admin/Kasir | P0 | B | READY | 01-001, 01-004 |
| FR-045 | Laporan | Tampilkan ringkasan lokal penjualan, transaksi, metode pembayaran, stok dan shift. | Admin | P0 | B | READY | 13-001 |
| FR-046 | Laporan | Sediakan kartu ringkasan yang membuka rincian sesuai izin. | Admin/Manajer/Owner | P2 | U | CONDITIONAL | 13-012 |
| FR-047 | Monitoring online | Kirim data laporan yang disetujui dari SQLite ke Sheets untuk Looker Studio. | Admin/sistem | P1 | K | BLOCKED | 17-002, 17-004 |
| FR-048 | Identitas & akses | Pisahkan profil read-only Manajer terperinci dan Owner ringkasan. | Manajer/Owner | P1 | K | BLOCKED | 01-011, 17-004 |
| FR-049 | Laporan | Tampilkan laporan penjualan per tanggal dan shift dari transaksi tersimpan. | Admin | P0 | B | READY | 13-002 |
| FR-050 | Retur & koreksi | Catat kebutuhan retur, void dan refund untuk penentuan scope terpisah. | Pengelola/Admin | P2 | U | DEFERRED | 09-001, 09-005 |
| FR-051 | Laporan | Hitung rata-rata nilai transaksi dari penjualan final pada periode terpilih. | Admin | P1 | U | CONDITIONAL | 13-001 |
| FR-052 | Laporan | Sajikan laba kotor dan margin penjualan dari pendapatan dan HPP aktual yang tervalidasi. | Admin | P1 | U | BLOCKED | 13-015 |
| FR-053 | Inventaris | Tampilkan daftar batch menurut kedaluwarsa dan peringatan ketika masuk ambang yang disahkan. | Admin, Kru Stok | P2 | U | BLOCKED | 06-006 |
| FR-054 | Supplier | Bandingkan penawaran supplier untuk barang dan satuan yang sama tanpa mengubah HPP. | Admin | P2 | U | BLOCKED | 04-003 |
| FR-055 | Pengadaan | Cari item penerimaan melalui barcode sebelum mengonfirmasi draft. | Admin, Kru Stok | P1 | U | CONDITIONAL | 05-002 |
| FR-056 | Membership | Kelompokkan member berdasarkan kategori yang disahkan. | Admin | P1 | U | BLOCKED | 10-002 |
| FR-057 | Membership | Sajikan riwayat transaksi member yang menelusuri penjualan, alokasi dan pelunasan sesuai izin. | Admin, Kasir sesuai izin | P1 | U | BLOCKED | 10-006 |
| FR-058 | Membership | Sajikan rekap tagihan per member dan periode dari piutang yang belum dilunasi. | Admin | P1 | P | BLOCKED | 10-006, 13-007 |
| FR-059 | Keuangan | Catat dan sajikan pergerakan kas fisik operasional berreferensi, terpisah dari pembayaran nonka… | Admin, Kasir sesuai izin | P1 | P | BLOCKED | 11-001 |
| FR-060 | Shift & setoran | Simpan modal awal pada shift saat pembukaan sesuai SOP. | Kasir | P0 | P | BLOCKED | 12-001 |
| FR-061 | Shift & setoran | Hitung dan catat selisih antara kas fisik terhitung dan kas ekspektasi saat penutupan. | Kasir, Admin sesuai izin | P0 | P | BLOCKED | 12-002 |
| FR-062 | Laporan | Sajikan agregasi penerimaan dan nilai pembelian per supplier dan periode. | Admin | P1 | U | BLOCKED | 13-004 |
| FR-063 | Laporan | Urutkan produk terlaris menurut metrik dan periode yang dipilih. | Admin | P2 | U | CONDITIONAL | 13-003 |
| FR-064 | Laporan | Sajikan ringkasan penggunaan dan sisa alokasi member dari ledger alokasi. | Admin | P1 | U | BLOCKED | 13-017 |
| FR-065 | Laporan | Sajikan mutasi piutang dan pelunasan per member serta periode. | Admin | P1 | U | BLOCKED | 13-007 |
| FR-066 | Monitoring online | Ekspor laporan penjualan terfilter ke workbook Excel lokal tanpa mengubah transaksi. | Admin | P1 | U | CONDITIONAL | 17-003 |
| FR-067 | Perangkat & UX | Kelola identitas toko yang disetujui untuk tampilan dan dokumen terkait. | Admin | P1 | U | CONDITIONAL | 15-006 |
| FR-068 | Perangkat & UX | Sediakan konfigurasi dan uji printer lokal yang kompatibel. | Admin | P1 | U | BLOCKED | 15-002 |
| FR-069 | Identitas & akses | Sajikan riwayat audit aksi kritis kepada pengguna berizin. | Admin | P1 | U | CONDITIONAL | 01-008, 20-002 |
| FR-070 | Monitoring online | Visualisasikan indikator performa yang disahkan beserta persentase yang memiliki penyebut jelas. | Manajer, Owner | P1 | U | BLOCKED | 17-004 |
| FR-071 | Monitoring online | Bandingkan indikator antarperiode yang sepadan dan tandai data belum sinkron. | Manajer, Owner | P1 | U | BLOCKED | 17-004 |
| FR-072 | Monitoring online | Tampilkan target penjualan dari sumber yang disahkan tanpa menyediakan remote write. | Manajer, Owner | P2 | U | BLOCKED | 17-004 |
| FR-073 | Monitoring online | Kirim notifikasi operasional terpilih melalui Telegram Bot bila disetujui dalam scope. | Manajer, Owner sesuai i… | P2 | U | DEFERRED | 17-008 |
| FR-074 | Keandalan | Sediakan cadangan terenkripsi ke Google Drive bila disetujui sebagai lapisan tambahan. | Admin/operator berizin | P2 | U | DEFERRED | 16-008 |
| FR-075 | Monitoring online | Evaluasi dashboard Apps Script custom hanya jika Looker Studio tidak memenuhi kebutuhan yang di… | Koordinator, Manajer, O… | P2 | U | DEFERRED | 17-011 |

### 5.21 Kartu kebutuhan baru (usulan B-02)

Setiap kartu mencatat sumber ID, alasan, pemilik usulan, prioritas dan target rilis kandidat (mengikuti disposisi A-04 per INV), dependensi, dan dampak dokumen. Seluruhnya berstatus `CANDIDATE`; persetujuan koordinator dan pengelola belum ada.

| ID | Sumber dan alasan | Pemilik usulan | Pri / target (kandidat A-04) | Dependensi / keputusan | Dampak dokumen |
| --- | --- | --- | --- | --- | --- |
| FR-076 | `INV-DOM01-002`; ganti/reset sandi tersedia di kode (A-03 `PARTIAL`) namun belum menjadi requirement eksplisit. | Rahmat | P0 / produksi hari-1 | NFR-03; audit pencabutan sesi | FEATURES, PRD, AUTHORIZATION |
| FR-077 | `INV-DOM01-003`, `ADD-026`; pemulihan akun darurat belum ada dan wajib sebelum produksi. | Rahmat, David | P0 / produksi hari-1 | Keputusan koordinator 2026-12-13 (B-01 §11.5); `DR-V2-020`; tanpa backdoor | FEATURES, PRD, AUTHORIZATION, BACKUP_RECOVERY |
| FR-078 | `INV-DOM01-010`, `ADD-017`; role teknis terpisah untuk pemeliharaan, bukan superuser. | David, Rahmat | P0 / produksi kondisional | `BIZ-21`; `DR-V2-019`/`020`; migrasi skema | FEATURES, PRD, AUTHORIZATION, DATABASE |
| FR-079 | `INV-DOM02-008`, `INV-DOM03-007`; master diskon/promo berkode belum ada; terkait mitigasi `GAP-V2-001`. | Syafroni, Rahmat | P1 / produksi kondisional | `BIZ-07`; `DR-V2-012`; backend satu sumber harga | FEATURES, PRD, DATABASE |
| FR-080 | `INV-DOM02-009`; lokasi rak membantu opname dan penempatan barang. **AC terukur (`AC-B02-16`):** produk mendukung atribut opsional `rack_location` yang tampil pada layar opname & pencarian admin, dan perubahan lokasi rak tercatat di audit/riwayat. | Syafroni | P1 / produksi hari-1 | `BIZ-11` | FEATURES, PRD, DATABASE |
| FR-081 | `INV-DOM03-002`; harga grosir bertingkat dilaporkan dipakai (`F10`, `F20`). | Pengelola + David | P1 / produksi kondisional | `BIZ-05`, `U-06` | FEATURES, PRD, DATABASE |
| FR-082 | `INV-DOM03-003`; harga khusus kelompok member dilaporkan pada RitelTeam (`F30`). | Pengelola + David | P1 / produksi kondisional | `BIZ-12..16`; `DR-V2-016` | FEATURES, PRD, DATABASE |
| FR-083 | `INV-DOM03-006`; diskon dan pajak pembelian per baris/faktur dilaporkan (`F04`). | Rahmat | P1 / produksi kondisional | `BIZ-10`; `DR-V2-014`; presisi `U-06` | FEATURES, PRD, DATABASE |
| FR-084 | `INV-DOM05-001`; purchase order dan approval dilaporkan dipakai (`F71`). | Rahmat, David | P1 / produksi kondisional | `BIZ-08`; `DR-V2-014` | FEATURES, PRD, DATABASE |
| FR-085 | `INV-DOM05-004`, `INV-DOM05-005`; faktur pembelian eksak dan pratinjau cetak belum ada. | Rahmat, Syafroni | P0 / produksi hari-1 | `BIZ-10`; `DR-V2-014`; presisi pecahan | FEATURES, PRD, DATABASE |
| FR-086 | `INV-DOM05-006`; pembelian tempo/kredit supplier menunggu keputusan; tunai dan tempo harus terpisah. | Pengelola + David | P0 / produksi kondisional | `BIZ-09`, `U-09`; `DR-V2-014`; `V2-WP-055` ditahan | FEATURES, PRD, DATABASE |
| FR-087 | `INV-DOM05-008`, `INV-DOM08-017`, `INV-DOM16-001`, `INV-DOM16-003`, `ADD-001`; AutoSave draft keranjang/penerimaan/PO lintas restart. | Syafroni, Rahmat | P0 / produksi hari-1 | `DR-V2-025`; draft tidak memicu pembayaran ganda | FEATURES, PRD, ARCHITECTURE |
| FR-088 | `INV-DOM06-004`; ambang stok minimum dan notifikasi. | Rahmat | P1 / produksi hari-1 | — | FEATURES, PRD |
| FR-089 | `INV-DOM06-010`; valuasi persediaan dan histori nilai bergantung HPP. | David, Rahmat | P1 / produksi kondisional | `BIZ-04`; `DR-V2-010` | FEATURES, PRD, DATABASE |
| FR-090 | `INV-DOM08-009`; transfer bank manual sejalan EDC manual. | Pengelola | P1 / produksi kondisional | `BIZ-25`; `DR-V2-017` | FEATURES, PRD |
| FR-091 | `INV-DOM08-012`; master metode pembayaran nonkas sebelum EDC/transfer aktif. | Rahmat | P1 / produksi kondisional | `BIZ-25`; `DR-V2-017`; refaktor `GAP-V2-003` | FEATURES, PRD, DATABASE |
| FR-092 | `INV-DOM09-002`; retur penjualan berbasis transaksi asli; keputusan scope terpisah. | Pengelola + David | P0 / produksi kondisional | `VAL-02`; `DR-V2-015`; FR-050 DEFER | FEATURES, PRD, DATABASE |
| FR-093 | `INV-DOM09-003`; retur pembelian dan kompensasi supplier. | Pengelola + David | P0 / produksi kondisional | `VAL-02`; `DR-V2-015` | FEATURES, PRD, DATABASE |
| FR-094 | `INV-DOM11-003`; utang supplier, pelunasan, dan aging. | Pengelola + David | P0 / produksi kondisional | `BIZ-10`; `DR-V2-014`; `V2-WP-055` ditahan | FEATURES, PRD, DATABASE |
| FR-095 | `INV-DOM11-006`, `INV-DOM11-007`; rekonsiliasi pembayaran per metode dan pajak (`ADD-005`). | Rahmat | P0 / produksi hari-1 | `BIZ-25`; `DR-V2-005` (refaktor 1:N) | FEATURES, PRD, DATABASE |
| FR-096 | `INV-DOM11-009`; koreksi keuangan berjejak tanpa edit histori. | Rahmat, David | P0 / produksi kondisional | `DR-V2-016`/`018` | FEATURES, PRD, AUTHORIZATION |
| FR-097 | `INV-DOM12-006`; sinkronisasi dataset terjadwal saat pergantian shift. | Rahmat | P1 / produksi kondisional | `DR-V2-030`; NFR-04 | FEATURES, PRD |
| FR-098 | `INV-DOM13-005`; laporan tempo, utang, dan konsinyasi. | Naazmi, Rahmat | P1 / produksi kondisional | `BIZ-10`; `DR-V2-014` | FEATURES, PRD |
| FR-099 | `INV-DOM13-006`; laporan retur penjualan dan pembelian. | Naazmi | P1 / produksi kondisional | `VAL-02` | FEATURES, PRD |
| FR-100 | `INV-DOM13-008`; laporan setoran kasir. | Naazmi, Rahmat | P0 / produksi hari-1 | `BIZ-17`; `DR-V2-018` | FEATURES, PRD |
| FR-101 | `INV-DOM13-009`; laporan aktivitas, harga, dan siklus produk. | Naazmi | P1 / produksi kondisional | `BIZ-04`; audit harga | FEATURES, PRD |
| FR-102 | `INV-DOM13-010`; laporan valuasi dan opname. | Naazmi, David | P1 / produksi kondisional | `BIZ-11`; HPP | FEATURES, PRD |
| FR-103 | `INV-DOM13-011`; laporan mutasi lokal. | Naazmi | P1 / produksi hari-1 | — | FEATURES, PRD |
| FR-104 | `INV-DOM13-014`, `ADD-005`; rekonsiliasi lintas laporan. | Rahmat, Naazmi | P0 / produksi hari-1 | `DR-V2-030` | FEATURES, PRD |
| FR-105 | `INV-DOM13-016`; laporan keuangan operasional. | Naazmi | P1 / produksi kondisional | `BIZ-09`, `BIZ-17` | FEATURES, PRD |
| FR-106 | `INV-DOM15-007`, `ADD-011`; shortcut keyboard operator. | Syafroni | P1 / produksi hari-1 | `U-27` | FEATURES, PRD |
| FR-107 | `INV-DOM16-010`; restore operasional terotorisasi. Wajib sebelum produksi. | Rahmat, Naazmi | P0 / produksi hari-1 | Keputusan koordinator 2026-12-13 (B-01 §11.5); `DR-V2-024`; `VAL-06` | FEATURES, PRD, BACKUP_RECOVERY, DEPLOYMENT |
| FR-108 | `INV-DOM20-001`, `ADD-010`/`018`; System Control Center dan health lokal dasar. | Rahmat, David | P1 / produksi hari-1 | `DR-V2-019`/`020`; diagnostik minimal tanpa ID INV sendiri | FEATURES, PRD, ARCHITECTURE |
| FR-109 | `INV-DOM20-012`; pengamanan penutupan aplikasi (close guard); `GAP-V2-004` kritis. | Syafroni, Rahmat | P0 / produksi hari-1 | `DR-V2-006`; `V2-WP-053` | FEATURES, PRD, ARCHITECTURE, DEPLOYMENT |
| FR-110 | `INV-DOM20-010`, `ADD-029`/`030`; SOP pemeliharaan, dukungan teknis, dan serah terima. | Naazmi, David | P0 / produksi hari-1 | Keputusan koordinator 2026-12-13 (B-01 §11.5); teknisi cadangan | FEATURES, PRD, HANDOVER |

## 6. Nonfunctional Requirements

Legacy NFR-01..08 dipertahankan (disposisi §4). NFR baru berstatus kandidat; angka target belum disahkan dan disertai metode ukur. Tidak ada benchmark yang dijalankan.

| ID | Pernyataan | Target ukur (status) | Sumber | Status |
| --- | --- | --- | --- | --- |
| NFR-01 | Jalur transaksi lokal tetap bekerja tanpa internet. | Skenario: putus internet sebelum aplikasi dibuka; login, checkout tunai, stok, struk lokal berfungsi. | RQM; `DEC-003/004` | PRESERVE (P0/B/READY) |
| NFR-02 | Commit atomik dan idempotensi transaksi, penerimaan, dan mutasi. | Interupsi sebelum commit rollback; retry tidak menggandakan mutasi. Cakupan B-02: ditambah integritas basis data (`INV-DOM16-004`) dan pencegahan input ganda (`INV-DOM15-009`). | RQM; `DEC-007`; A-02 §19 | PRESERVE (P0/B/READY) |
| NFR-03 | Least privilege, audit, penyimpanan rahasia aman. | Uji akses lintas role gagal; log tanpa sandi/token. Cakupan B-02: ditambah pembatasan percobaan login yang bertahan lintas restart (`INV-DOM01-009`). | RQM; `DEC-014` | PRESERVE (P0/K/BLOCKED) |
| NFR-04 | Kegagalan sync tidak menghambat checkout; retry dan indikator waktu sync terakhir. | Simulasi outage tidak menghambat sale; pemulihan tanpa duplikasi; data stale terlihat. Cakupan B-02: ditambah rekonsiliasi hasil sinkronisasi (`INV-DOM17-007`). | RQM | PRESERVE (P1/K/CONDITIONAL) |
| NFR-05 | Isolasi sandbox dan produksi. | Data dummy tidak muncul di produksi; path/konfigurasi terpisah. | RQM | PRESERVE (P0/K/READY) |
| NFR-06 | Backup konsisten dan uji restore pada lingkungan terpisah. | Cadangan valid pulih; rusak ditolak tanpa menimpa data utama. | RQM; `POS-09.01–02` | PRESERVE (P0/B/READY) |
| NFR-07 | Installer dan kinerja diuji pada PC tujuan; data aman saat update. | Instal/update/restart berhasil tanpa kehilangan data. | RQM; `POS-10.01–02` | PRESERVE (P0/B/BLOCKED) |
| NFR-08 | Desain existing dipertahankan (hijau-putih, Inter, komponen). | Review layar; tidak ada redesign tanpa alasan. | RQM | PRESERVE (P1/K/CONDITIONAL) |
| NFR-09 | Kapasitas katalog dan laporan memadai untuk skala toko. | `CANDIDATE`: 50.000 produk aktif; benchmark 100.000 produk / 200.000 barcode / 5.000.000 detail transaksi sintetis; lookup barcode < 100 ms, cari nama < 300 ms, halaman < 500 ms, Pareto < 3 detik (percentile p95 `CANDIDATE`). Metode: benchmark dataset sintetis pada PC spesifikasi yang ditetapkan; belum dijalankan (`NOT RUN`). | `INV-DOM19-004`; `DR-V2-008`; `GAP-V2-002` | BARU — `CANDIDATE` (P0/hari-1) |
| NFR-10 | Pekerjaan berat tidak memblokir antarmuka; progres jujur dan dapat dibatalkan. | Operasi > 2 detik menampilkan progres; UI tetap responsif; pembatalan aman. Metode: uji interaksi saat ekspor/impor besar. | `INV-DOM19-002`, `INV-DOM15-008`; `DR-V2-008` | BARU — `CANDIDATE` (P1/hari-1) |
| NFR-11 | Ketahanan crash dan gangguan daya per keadaan (draft, commit, cetak, sync). | Skenario: putus daya sebelum/sesudah commit; pemulihan tanpa duplikasi; draft pra-prepare dipulihkan. Metode: uji gangguan daya terkontrol (skenario A-01 §15). | `INV-DOM16-002`; `ADD-015` | BARU — `CANDIDATE` (P0/hari-1) |
| NFR-12 | Penyimpanan penuh dan kegagalan tulis ditolak dengan utuh. | Commit tidak lengkap ditolak; sisa ruang disk dipantau berkala selama shift, bukan hanya saat buka/backup. Metode: uji disk terbatas terkontrol. | `INV-DOM16-006`; `DR-V2-003` | BARU — `CANDIDATE` (P0/hari-1) |
| NFR-13 | BCP/DRP, RPO/RTO, dan teknisi cadangan tersedia dan diuji sebelum produksi. | Dokumen BCP/DRP berisi RPO/RTO `PENDING` (ditetapkan pengelola), prosedur kasir manual, drill restore, dan teknisi cadangan terlatih. Wajib sebelum produksi. | `INV-DOM16-012`; `ADD-024/025`; keputusan koordinator 2026-12-13 (B-01 §11.5); `DR-V2-024` | BARU — `CANDIDATE` (P0/hari-1) |
| NFR-14 | Verifikasi pra-rilis dijalankan sebelum gate produksi. | Suite otomatis, regresi keamanan, rekonsiliasi keuangan, dan uji migrasi/backup/update/rollback lulus dengan bukti aktual. Metode: rencana uji A-01 §15 dan TEST_PLAN. | `INV-DOM19-003/006/007/008`; `ADD-015` | BARU — `CANDIDATE` (P0/hari-1) |

## 7. Business Rules

Seluruh aturan berstatus `PENDING VALIDATION`; tidak ada yang menjadi aturan final. Rumus, tarif, batas, dan formula pada kolom isi adalah kandidat/contoh, bukan SOP.

| ID | Aturan (ringkas) | Terikat | Pemilik keputusan | Status |
| --- | --- | --- | --- | --- |
| BR-01 | Satuan dasar, rasio, dan pembulatan disahkan sebelum konversi produksi. | `BIZ-01`; FR-002/003 | Pengelola | PENDING |
| BR-02 | Barcode menunjuk identitas penjualan tidak ambigu. | `BIZ-02`; FR-004 | Pengelola | PENDING |
| BR-03 | Satuan, paket komponen, dan varian dibedakan; dampak stok per jenis. | `BIZ-03`; FR-005..007 | Pengelola | PENDING |
| BR-04 | HPP aktual ≠ penawaran termurah; metode costing belum dipilih (kandidat Weighted Average, `CANDIDATE`). | `BIZ-04`; `DR-V2-010`; FR-008 | Pengelola | PENDING |
| BR-05 | Markup (atas biaya) dan margin (atas harga jual) dibedakan; harga jual berubah lewat review. | `BIZ-05`; FR-008/010 | Pengelola | PENDING |
| BR-06 | Perlakuan pajak mengikuti status dan ketentuan tervalidasi; bukan angka ilustratif. | `BIZ-06`; `DR-V2-011`; FR-008 | Pengelola | PENDING |
| BR-07 | Diskon memerlukan izin, batas, dan aturan kombinasi sah. | `BIZ-07`; `DR-V2-012`; FR-011/012 | Pengelola | PENDING |
| BR-08 | Penerimaan mengikuti SOP pemeriksaan, selisih, persetujuan. | `BIZ-08`; FR-014 | Pengelola | PENDING |
| BR-09 | Faktur pembelian terpisah faktur pajak; akses sesuai izin. | `BIZ-10`; FR-017 | Pengelola | PENDING |
| BR-10 | Selisih opname tidak otomatis jadi koreksi; koreksi beralasan dan beraudit. | `BIZ-11`; `DEC-018`; FR-020..022 | Pengelola | PENDING |
| BR-11 | QRIS manual dan EDC lunas hanya setelah hasil eksternal sukses sesuai SOP. | `BIZ-25`; `DEC-016`; FR-026/027 | Pengelola | PENDING |
| BR-12 | Split awal hanya tunai + QRIS; jumlah alokasi = total tagihan. | DEMO-19; `DR-V2-017`; FR-028 | Koordinator (arah) + pengelola | PENDING |
| BR-13 | Shift bertahan saat logout/restart; ditutup eksplisit oleh pihak berizin. | `BIZ-17`; `DEC-006/012`; FR-031/032 | Tim (ACCEPTED terbatas) | PENDING SOP |
| BR-14 | Kredit hanya member layak dengan limit dan jatuh tempo disahkan. | `BIZ-12`; FR-034/035 | Pengelola | PENDING |
| BR-15 | Alokasi bulanan dan piutang terpisah; carry-over/reset menunggu kebijakan. | `BIZ-13/14/16`; FR-038/039 | Pengelola | PENDING |
| BR-16 | Pelunasan penuh/cicilan/potongan gaji berbasis bukti sah, bukan tanggal. | `BIZ-15`; FR-036/037 | Pengelola | PENDING |
| BR-17 | Kas keluar supplier bukan penjualan negatif; setoran memisahkan kas fisik dan nonkas. | `BIZ-09/17`; FR-040/041 | Pengelola | PENDING |
| BR-18 | Hak akses, ownership, dan pemisahan tugas disahkan; deny by default. | `BIZ-21`; `DEC-014/019`; FR-042 | Pengelola | PENDING |
| BR-19 | Retur/refund/void tidak menghapus histori; SOP terpisah. | `DEC-017`; FR-050 | Pengelola | PENDING (DEFER) |
| BR-20 | Kebijakan stok kosong dan negatif (blokir atau izin khusus). | `INV-DOM06-005`; `DEC-018`; `U-10`; `C-A02-04` | Pengelola | BARU — PENDING DECISION |
| BR-21 | Kebijakan jual di bawah HPP (peringatan atau larangan berotorisasi). | `INV-DOM03-013`; `DR-V2-012`; `U-08` | Pengelola | BARU — PENDING |

## 8. Data Migration Requirements

| ID | Pernyataan | Terikat | Status |
| --- | --- | --- | --- |
| DM-01 | Inventarisasi format ekspor Ritelteam dan kolom tersedia. | `BIZ-18`; `VAL-03` | PRESERVE (P0/P/BLOCKED) |
| DM-02 | Petakan dan validasi data barang, barcode, harga, dan saldo awal. Cakupan B-02 (CLARIFY): normalisasi barcode leading-zero sebagai teks; mapping saldo awal stok, piutang, utang, dan HPP awal secara eksplisit per kolom. | `BIZ-19`; `INV-DOM18-002` | CLARIFY (P0/B/BLOCKED) |
| DM-03 | Impor data tambahan dalam scope setelah pemetaan dan persetujuan. | `BIZ-19`; `INV-DOM18-005` | PRESERVE (P1/P/BLOCKED) |
| DM-04 | Rehearsal cutover, backup, rollback, dan rekonsiliasi akhir. | `BIZ-19/23`; `DR-V2-029` | PRESERVE (P0/B/BLOCKED) |
| DM-05 | Uji PC, printer, scanner, dan cash drawer fisik tujuan. | `BIZ-20`; `VAL-04` | PRESERVE (P0/B/BLOCKED) |
| DM-06 | Setiap batch impor menghasilkan pratinjau, dry run, log penolakan per baris, dan laporan rekonsiliasi jumlah/nilai sebelum penerapan; rollback tersedia. | `INV-DOM18-004/005`; `DR-V2-029`; `ADD-007`; prompt B-02 langkah 9 | BARU — `CANDIDATE` (P0/hari-1) |

## 9. Constraints

| ID | Batasan | Status |
| --- | --- | --- |
| CT-01 | SQLite lokal sumber utama; satu PC kasir, dua shift berurutan. | PRESERVE (P0/B/READY) |
| CT-02 | Validasi topologi Admin/Kru Stok sebelum desain bergantung perangkat; tanpa LAN/multi-PC. | PRESERVE (P0/K/BLOCKED) |
| CT-03 | Target biaya layanan perangkat lunak Rp0 dalam kuota gratis. | PRESERVE (P1/K/CONDITIONAL) |
| CT-04 | Monitoring awal read-only; persetujuan jarak jauh di luar scope awal. | PRESERVE (P2/K/BLOCKED) |
| CT-05 | Go-live hanya setelah scope, AC, UAT, migrasi, dan perangkat disetujui. | PRESERVE (P0/K/BLOCKED) |
| CT-06 | Khusus untuk **Developer Control Center (DCC)**, data keluar hanya telemetri teknis minimal (`installation_id`, versi, `last_seen`, status backup/disk/DB/sync/error/printer). Batas telemetri DCC ini terpisah dari ekspor data laporan yang disetujui ke Google Sheets (`FR-047`). Dilarang mengirim berkas SQLite, kredensial, PII member, atau detail transaksi melalui DCC; token perangkat dapat dicabut dan tenant terpisah. | BARU — `CANDIDATE` (`DR-V2-022`; `ADD-023`; draf B-01 §12.4) |

## 10. Acceptance Criteria Register

### 10.1 Sumber kriteria penerimaan

- **Kriteria penerimaan awal per requirement** tercatat pada kartu RQM v0.1.1 dan register PRD v0.4.0 §5; keduanya dipertahankan dan dirujuk oleh §5–§9 draf ini.
- **Alur dan AC operasional** ada pada PRD §6–§7 dengan ID alur `POS-01.01..POS-10.03` (35 alur, diverifikasi): `POS-01.01–04` (login/akses), `POS-02.01–03` (katalog), `POS-03.01–09` (checkout dan pembayaran), `POS-04.01–03` (retry, pemulihan, cetak), `POS-05.01–02` (shift), `POS-06.01–03` (penutupan shift), `POS-07.01–03` (penerimaan, koreksi), `POS-08.01–03` (laporan/dashboard), `POS-09.01–02` (backup/restore), `POS-10.01–03` (installer, migrasi).
- **Crosswalk `FEAT-*`** menjadi placeholder B-03 (FEATURES.md belum dibaca ulang; ID baseline tetap).

### 10.2 Kriteria penerimaan kandidat baru (usulan B-02)

Berstatus `CANDIDATE`; seluruhnya `NOT RUN`. Kriteria fitur dipisahkan dari gate hardware, UAT, pilot, dan persetujuan bisnis (lihat §14). ID memakai namespace `AC-B02-*` agar tidak bertabrakan dengan ID alur `POS-*` milik PRD; konsolidasi akhir ke PRD menjadi pekerjaan B-05.

| ID | Skenario | Perilaku yang diharapkan (terukur) | Rujukan |
| --- | --- | --- | --- |
| AC-B02-01 | Pembayaran eksternal ambigu (QRIS/EDC belum terkonfirmasi) | Transaksi tidak dianggap lunas; retry ditahan sampai bukti eksternal direkonsiliasi; pelaku dan waktu verifikasi tercatat. | `POS-03.09`; `INV-DOM08-014`; `VAL-01` |
| AC-B02-02 | Retry dan idempotensi lintas restart | Retry identik mengembalikan hasil asli (satu sale, satu mutasi) sebelum dan sesudah restart; payload berbeda pada kunci sama ditolak. | `POS-04.01–02`; `INV-DOM08-015/016`; FR-033 |
| AC-B02-03 | Perubahan harga saat commit | Harga berubah antara keranjang dan commit meminta persetujuan total baru; tanpa persetujuan tidak ada transaksi tersimpan. | `POS-03.03`; `INV-DOM08-006`; FR-025 |
| AC-B02-04 | Konsistensi diskon/promo frontend–backend | Total tampilan kasir = total `prepare`/`commit` backend = jumlah pembayaran; dibuktikan dengan regression test (wajib per `REV-A04-08`). | `GAP-V2-001`; `DR-V2-004`; FR-025/FR-079 |
| AC-B02-05 | Crash/gangguan daya sebelum dan sesudah commit | Sebelum commit: rollback utuh tanpa data setengah. Sesudah commit: transaksi, pembayaran, dan mutasi tetap konsisten; struk dapat dicetak ulang. | `INV-DOM16-002`; NFR-11; `ADD-015` |
| AC-B02-06 | Cetak ulang setelah commit | Gagal cetak tidak menggandakan sale; cetak ulang mempertahankan nomor struk asli. | `POS-04.03`; `INV-DOM08-018`, `INV-DOM15-003`; FR-030 |
| AC-B02-07 | Penerimaan barang | Penerimaan valid menghasilkan tepat satu mutasi; draft batal tidak mengubah stok; supplier dan harga beli tercatat. | `POS-07.01–02`; `INV-DOM05-002`; FR-014/FR-085 |
| AC-B02-08 | Konversi multi-satuan | Fixture rasio yang disetujui mengurangi stok dasar secara tepat (contoh 1 dus = 24 PCS dan 1 dus = 40 PCS); selisih konversi ditolak. | `INV-DOM02-004`, `INV-DOM06-001`; FR-002/003; `BIZ-01` |
| AC-B02-09 | Retur berreferensi transaksi asli | Retur hanya untuk transaksi/faktur asli yang ditemukan; dampak pembayaran, piutang, dan stok sesuai aturan; histori tidak dihapus. | `INV-DOM09-002/003`; FR-092/093; `VAL-02` |
| AC-B02-10 | Integritas ledger | Saldo persediaan = agregasi mutasi sah dari fixture; koreksi append-only dengan alasan, pelaku, dan watermark. | `POS-08.02`; `INV-DOM06-001/003`; FR-019/FR-022 |
| AC-B02-11 | Settlement shift | Ringkasan penutupan cocok dengan transaksi shift; retry penutupan tidak menggandakan; selisih tercatat dengan penjelasan. | `POS-06.01–03`; `INV-DOM12-002/003`; FR-032/FR-041 |
| AC-B02-12 | Backup dan restore operasional | Cadangan rusak ditolak; restore salinan valid pada lingkungan terpisah cocok saldo; restore berotorisasi dan tidak menimpa data operasional secara buta. | `POS-09.01–02`; `INV-DOM16-007/009/010`; NFR-06/FR-107 |
| AC-B02-13 | Migrasi dry-run dan rollback | Batch impor menghasilkan pratinjau dan log penolakan; rekonsiliasi jumlah/nilai 100% sebelum penerapan; rollback tersedia dan teruji. | DM-04/DM-06; `INV-DOM18-004/006`; `DR-V2-029` |
| AC-B02-14 | Sinkronisasi tahan gangguan | Error permanen masuk dead-letter tanpa menyumbat antrean; baris valid tetap terkirim; `lastSuccessSyncAt` terlihat; gangguan tidak menghambat checkout. | `INV-DOM17-001`; `GAP-V2-011`; NFR-04; `DR-V2-030` |
| AC-B02-15 | Pengamanan penutupan aplikasi | Menutup aplikasi saat attempt `PREPARED`, penerimaan aktif, atau shift terbuka menampilkan konfirmasi terarah dan tidak memutus paksa proses backend. | `INV-DOM20-012`; `GAP-V2-004`; FR-109; `DR-V2-006` |
| AC-B02-16 | Atribut lokasi rak & kartu baru | Kriteria terukur/tautan per seri kartu baru: `FR-076` (ganti/reset sandi mencabut sesi target atomik & tercatat di `audit_log`), `FR-077`/`107`/`110` (`AC-B02-12`, recovery darurat tanpa backdoor), `FR-078`/`108` (`SYSTEM_ADMIN` non-bisnis & health check lokal), `FR-079`/`081`/`082`/`083` (`AC-B02-04`, pricing/diskon/pajak terotorisasi), `FR-080` (atribut opsional `rack_location` tampil di opname & pencarian admin serta tercatat perubahannya), `FR-084` (PO wajib status `DRAFT`/`APPROVED` & otorisasi persetujuan sebelum penerimaan penuh), `FR-085`/`086`/`094`/`098` (`AC-B02-07`, faktur/tempo/utang), `FR-087` (draft lokal aman tanpa bayar ganda), `FR-088`/`089`/`101`/`102`/`103`/`104`/`105` (`AC-B02-10` & rekonsiliasi 0 selisih), `FR-090`/`091`/`095` (`AC-B02-01` & 1:N `AC-B02-11`), `FR-092`/`093`/`099` (`AC-B02-09`), `FR-096`/`100` (`AC-B02-10`/`11`), `FR-097` (`AC-B02-14`), `FR-106` (shortcut keyboard teruji tanpa konflik fokus scan), `FR-109` (`AC-B02-15`); serta `NFR-09..14` (§6), `BR-20..21` (§7), `DM-06` (`AC-B02-13`), & `CT-06` (§9). | `FR-076`..`FR-110`; `NFR-09`..`NFR-14`; `BR-20`..`21`; `DM-06`; `CT-06` |

## 11. Requirement–INV Crosswalk

Dua arah: requirement → INV (§4 dan §5) dan INV → requirement (tabel di bawah, 201 baris). Status pemetaan: `A-02 §19` (matriks asli), `B-02: perluasan` (pemetaan baru ke requirement lama), `B-02: ID baru` (pemetaan ke kebutuhan baru), atau `Non-requirement` dengan alasan. Ringkasan dihitung berdasarkan pemetaan utama dengan prioritas A-02 > perluasan > ID baru: 107 INV terpetakan A-02; 14 perluasan; 53 ID baru; 27 non-requirement. Tiga dari 107 INV A-02 (migrasi) juga memuat ID baru `DM-06` sehingga labelnya `A-02 §19 + B-02: ID baru`; total baris berlabel ID baru adalah 56, bukan 53 tambahan.

| INV | Requirement | Pemetaan |
| --- | --- | --- |
| INV-DOM01-001 | FR-044, NFR-03 | A-02 §19 |
| INV-DOM01-002 | FR-076 | B-02: ID baru |
| INV-DOM01-003 | FR-077 | B-02: ID baru |
| INV-DOM01-004 | FR-044 | A-02 §19 |
| INV-DOM01-005 | FR-042, FR-043, BR-18, NFR-03, CT-02 | A-02 §19 |
| INV-DOM01-006 | FR-042, BR-18 | A-02 §19 |
| INV-DOM01-007 | BR-18 | A-02 §19 |
| INV-DOM01-008 | FR-069, NFR-03 | A-02 §19 |
| INV-DOM01-009 | NFR-03 | B-02: perluasan |
| INV-DOM01-010 | FR-078 | B-02: ID baru |
| INV-DOM01-011 | FR-048, CT-04 | A-02 §19 |
| INV-DOM01-012 | — | Non-requirement — kandidat komersial (DR-V2-022) |
| INV-DOM02-001 | FR-001 | A-02 §19 |
| INV-DOM02-002 | FR-001 | A-02 §19 |
| INV-DOM02-003 | FR-004, BR-02 | A-02 §19 |
| INV-DOM02-004 | FR-002, FR-003, BR-01, BR-03 | A-02 §19 |
| INV-DOM02-005 | FR-007, BR-03 | A-02 §19 |
| INV-DOM02-006 | FR-005, FR-006, BR-03 | A-02 §19 |
| INV-DOM02-007 | — | Non-requirement — fase FUTURE |
| INV-DOM02-008 | FR-079 | B-02: ID baru |
| INV-DOM02-009 | FR-080 | B-02: ID baru |
| INV-DOM02-010 | FR-023 | A-02 §19 |
| INV-DOM02-011 | — | Non-requirement — fase pasca-rilis |
| INV-DOM02-012 | — | Non-requirement — fase FUTURE (GAP-V2-013) |
| INV-DOM03-001 | FR-004 | A-02 §19 |
| INV-DOM03-002 | FR-081 | B-02: ID baru |
| INV-DOM03-003 | FR-082 | B-02: ID baru |
| INV-DOM03-004 | FR-008, BR-06 | A-02 §19 |
| INV-DOM03-005 | FR-011, FR-012, BR-07 | A-02 §19 |
| INV-DOM03-006 | FR-083 | B-02: ID baru |
| INV-DOM03-007 | FR-079 | B-02: ID baru |
| INV-DOM03-008 | — | Non-requirement — fase FUTURE (DR-V2-012) |
| INV-DOM03-009 | FR-008, BR-05 | A-02 §19 |
| INV-DOM03-010 | BR-04 | A-02 §19 |
| INV-DOM03-011 | FR-008 | A-02 §19 |
| INV-DOM03-012 | FR-009, FR-010, BR-05 | A-02 §19 |
| INV-DOM03-013 | BR-21 | B-02: ID baru |
| INV-DOM03-014 | BR-07 | A-02 §19 |
| INV-DOM04-001 | FR-013 | A-02 §19 |
| INV-DOM04-002 | FR-013 | A-02 §19 |
| INV-DOM04-003 | FR-015, FR-054, BR-04 | A-02 §19 |
| INV-DOM04-004 | FR-062 | B-02: perluasan |
| INV-DOM05-001 | FR-084 | B-02: ID baru |
| INV-DOM05-002 | FR-014, FR-055, BR-08, NFR-02 | A-02 §19 |
| INV-DOM05-003 | FR-017, FR-018, BR-09 | A-02 §19 |
| INV-DOM05-004 | FR-085 | B-02: ID baru |
| INV-DOM05-005 | FR-085 | B-02: ID baru |
| INV-DOM05-006 | FR-086 | B-02: ID baru |
| INV-DOM05-007 | — | Non-requirement — fase FUTURE; V2-WP-054 PENDING BUSINESS APPROVAL |
| INV-DOM05-008 | FR-087 | B-02: ID baru |
| INV-DOM05-009 | FR-062 | B-02: perluasan |
| INV-DOM06-001 | FR-003, FR-019, NFR-02 | A-02 §19 |
| INV-DOM06-002 | FR-019 | A-02 §19 |
| INV-DOM06-003 | FR-022, BR-10 | A-02 §19 |
| INV-DOM06-004 | FR-088 | B-02: ID baru |
| INV-DOM06-005 | BR-20 | B-02: ID baru |
| INV-DOM06-006 | FR-016, FR-053 | A-02 §19 |
| INV-DOM06-007 | FR-020 | A-02 §19 |
| INV-DOM06-008 | FR-020 | B-02: perluasan |
| INV-DOM06-009 | FR-021, BR-10 | A-02 §19 |
| INV-DOM06-010 | FR-089 | B-02: ID baru |
| INV-DOM06-011 | — | Non-requirement — orphan: belum ada padanan kebutuhan (lihat §15.1) |
| INV-DOM07-001 | — | Non-requirement — fase FUTURE (DOM-07; DR-V2-028) |
| INV-DOM07-002 | — | Non-requirement — fase FUTURE (DOM-07; DR-V2-028) |
| INV-DOM07-003 | — | Non-requirement — fase FUTURE (DOM-07; DR-V2-028) |
| INV-DOM07-004 | — | Non-requirement — fase FUTURE (DOM-07; DR-V2-028) |
| INV-DOM07-005 | — | Non-requirement — fase FUTURE (DOM-07; DR-V2-028) |
| INV-DOM07-006 | CT-02 | A-02 §19 |
| INV-DOM08-001 | FR-031 | B-02: perluasan |
| INV-DOM08-002 | FR-023, FR-024 | A-02 §19 |
| INV-DOM08-003 | FR-003 | B-02: perluasan |
| INV-DOM08-004 | FR-025 | B-02: perluasan |
| INV-DOM08-005 | FR-034 | B-02: perluasan |
| INV-DOM08-006 | FR-025 | A-02 §19 |
| INV-DOM08-007 | FR-025 | A-02 §19 |
| INV-DOM08-008 | FR-026, BR-11 | A-02 §19 |
| INV-DOM08-009 | FR-090 | B-02: ID baru |
| INV-DOM08-010 | FR-027, BR-11 | A-02 §19 |
| INV-DOM08-011 | FR-035 | A-02 §19 |
| INV-DOM08-012 | FR-091 | B-02: ID baru |
| INV-DOM08-013 | FR-028, BR-12 | A-02 §19 |
| INV-DOM08-014 | FR-026, FR-027, BR-11 | A-02 §19 |
| INV-DOM08-015 | NFR-02 | A-02 §19 |
| INV-DOM08-016 | FR-033 | A-02 §19 |
| INV-DOM08-017 | FR-087 | B-02: ID baru |
| INV-DOM08-018 | FR-030 | A-02 §19 |
| INV-DOM09-001 | FR-050, BR-19 | A-02 §19 |
| INV-DOM09-002 | FR-092 | B-02: ID baru |
| INV-DOM09-003 | FR-093 | B-02: ID baru |
| INV-DOM09-004 | BR-19 | A-02 §19 |
| INV-DOM09-005 | FR-050, BR-19 | A-02 §19 |
| INV-DOM10-001 | FR-034 | A-02 §19 |
| INV-DOM10-002 | FR-056 | A-02 §19 |
| INV-DOM10-003 | FR-034, BR-14 | A-02 §19 |
| INV-DOM10-004 | FR-035, BR-15 | A-02 §19 |
| INV-DOM10-005 | FR-036, FR-037, BR-16 | A-02 §19 |
| INV-DOM10-006 | FR-057, FR-058 | A-02 §19 |
| INV-DOM10-007 | FR-038, FR-039, BR-15 | A-02 §19 |
| INV-DOM10-008 | — | Non-requirement — DEFERRED ACTIVATION (DR-V2-016) |
| INV-DOM11-001 | FR-059 | A-02 §19 |
| INV-DOM11-002 | FR-040, BR-17 | A-02 §19 |
| INV-DOM11-003 | FR-094 | B-02: ID baru |
| INV-DOM11-004 | FR-058 | B-02: perluasan |
| INV-DOM11-005 | FR-036 | B-02: perluasan |
| INV-DOM11-006 | FR-095 | B-02: ID baru |
| INV-DOM11-007 | FR-095 | B-02: ID baru |
| INV-DOM11-008 | — | Non-requirement — fase FUTURE; konsinyasi menunggu keputusan |
| INV-DOM11-009 | FR-096 | B-02: ID baru |
| INV-DOM12-001 | FR-031, FR-060, BR-13, CT-01 | A-02 §19 |
| INV-DOM12-002 | FR-032, FR-041, FR-061, BR-17 | A-02 §19 |
| INV-DOM12-003 | FR-032, BR-13 | A-02 §19 |
| INV-DOM12-004 | FR-041 | A-02 §19 |
| INV-DOM12-005 | FR-031, BR-13 | A-02 §19 |
| INV-DOM12-006 | FR-097 | B-02: ID baru |
| INV-DOM13-001 | FR-045, FR-051 | A-02 §19 |
| INV-DOM13-002 | FR-049 | A-02 §19 |
| INV-DOM13-003 | FR-063 | A-02 §19 |
| INV-DOM13-004 | FR-062 | A-02 §19 |
| INV-DOM13-005 | FR-098 | B-02: ID baru |
| INV-DOM13-006 | FR-099 | B-02: ID baru |
| INV-DOM13-007 | FR-058, FR-065 | A-02 §19 |
| INV-DOM13-008 | FR-100 | B-02: ID baru |
| INV-DOM13-009 | FR-101 | B-02: ID baru |
| INV-DOM13-010 | FR-102 | B-02: ID baru |
| INV-DOM13-011 | FR-103 | B-02: ID baru |
| INV-DOM13-012 | FR-046 | A-02 §19 |
| INV-DOM13-013 | FR-066 | B-02: perluasan |
| INV-DOM13-014 | FR-104 | B-02: ID baru |
| INV-DOM13-015 | FR-052 | A-02 §19 |
| INV-DOM13-016 | FR-105 | B-02: ID baru |
| INV-DOM13-017 | FR-064 | A-02 §19 |
| INV-DOM14-001 | — | Non-requirement — PENDING DECISION (Pareto; U-16) |
| INV-DOM14-002 | — | Non-requirement — PENDING DECISION (Pareto; U-16) |
| INV-DOM14-003 | — | Non-requirement — fase FUTURE |
| INV-DOM14-004 | — | Non-requirement — fase FUTURE |
| INV-DOM14-005 | — | Non-requirement — fase FUTURE |
| INV-DOM15-001 | DM-05 | A-02 §19 |
| INV-DOM15-002 | FR-068, DM-05 | A-02 §19 |
| INV-DOM15-003 | FR-030 | A-02 §19 |
| INV-DOM15-004 | — | Non-requirement — fase FUTURE (GAP-V2-013) |
| INV-DOM15-005 | DM-05 | A-02 §19 |
| INV-DOM15-006 | FR-029, FR-067 | A-02 §19 |
| INV-DOM15-007 | FR-106 | B-02: ID baru |
| INV-DOM15-008 | NFR-10 | B-02: ID baru |
| INV-DOM15-009 | NFR-02 | B-02: perluasan |
| INV-DOM15-010 | NFR-08 | A-02 §19 |
| INV-DOM16-001 | FR-087 | B-02: ID baru |
| INV-DOM16-002 | NFR-11 | B-02: ID baru |
| INV-DOM16-003 | FR-087 | B-02: ID baru |
| INV-DOM16-004 | NFR-02 | B-02: perluasan |
| INV-DOM16-005 | NFR-01, NFR-02, CT-01 | A-02 §19 |
| INV-DOM16-006 | NFR-12 | B-02: ID baru |
| INV-DOM16-007 | NFR-06 | A-02 §19 |
| INV-DOM16-008 | FR-074 | A-02 §19 |
| INV-DOM16-009 | NFR-06, DM-04 | A-02 §19 |
| INV-DOM16-010 | FR-107 | B-02: ID baru |
| INV-DOM16-011 | NFR-07 | A-02 §19 |
| INV-DOM16-012 | NFR-13 | B-02: ID baru |
| INV-DOM17-001 | NFR-01, NFR-04 | A-02 §19 |
| INV-DOM17-002 | FR-047 | A-02 §19 |
| INV-DOM17-003 | FR-066 | A-02 §19 |
| INV-DOM17-004 | FR-047, FR-048, FR-070, FR-071, FR-072 | A-02 §19 |
| INV-DOM17-005 | NFR-04 | A-02 §19 |
| INV-DOM17-006 | CT-04 | A-02 §19 |
| INV-DOM17-007 | NFR-04 | B-02: perluasan |
| INV-DOM17-008 | FR-073 | A-02 §19 |
| INV-DOM17-009 | CT-03 | A-02 §19 |
| INV-DOM17-010 | — | Non-requirement — kandidat komersial (DR-V2-022) |
| INV-DOM17-011 | FR-075 | A-02 §19 |
| INV-DOM17-012 | CT-04 | A-02 §19 |
| INV-DOM18-001 | DM-01 | A-02 §19 |
| INV-DOM18-002 | DM-02, DM-06 | A-02 §19 + B-02: ID baru |
| INV-DOM18-003 | DM-02, DM-03 | A-02 §19 |
| INV-DOM18-004 | DM-02, DM-06 | A-02 §19 + B-02: ID baru |
| INV-DOM18-005 | DM-03, DM-06 | A-02 §19 + B-02: ID baru |
| INV-DOM18-006 | DM-04 | A-02 §19 |
| INV-DOM18-007 | DM-04, CT-05 | A-02 §19 |
| INV-DOM18-008 | NFR-05 | A-02 §19 |
| INV-DOM19-001 | NFR-07 | A-02 §19 |
| INV-DOM19-002 | NFR-10 | B-02: ID baru |
| INV-DOM19-003 | NFR-14 | B-02: ID baru |
| INV-DOM19-004 | NFR-09 | B-02: ID baru |
| INV-DOM19-005 | NFR-07, DM-05, CT-02 | A-02 §19 |
| INV-DOM19-006 | NFR-14 | B-02: ID baru |
| INV-DOM19-007 | NFR-14 | B-02: ID baru |
| INV-DOM19-008 | NFR-14 | B-02: ID baru |
| INV-DOM19-009 | CT-05 | A-02 §19 |
| INV-DOM20-001 | FR-108 | B-02: ID baru |
| INV-DOM20-002 | FR-069 | A-02 §19 |
| INV-DOM20-003 | NFR-03 | A-02 §19 |
| INV-DOM20-004 | — | Non-requirement — fase pasca-rilis |
| INV-DOM20-005 | — | Non-requirement — kandidat komersial (DR-V2-022) |
| INV-DOM20-006 | — | Non-requirement — kandidat komersial (DR-V2-022) |
| INV-DOM20-007 | — | Non-requirement — kandidat komersial (DR-V2-022) |
| INV-DOM20-008 | NFR-07 | A-02 §19 |
| INV-DOM20-009 | — | Non-requirement — prosedur berizin; kandidat komersial (DR-V2-022) |
| INV-DOM20-010 | FR-110 | B-02: ID baru |
| INV-DOM20-011 | CT-03 | A-02 §19 |
| INV-DOM20-012 | FR-109 | B-02: ID baru |
| INV-DOM20-013 | CT-05 | A-02 §19 |
| INV-DOM20-014 | — | Non-requirement — fase pasca-rilis |

Ringkasan: A-02 §19 107; B-02 perluasan 14; B-02 ID baru 53; non-requirement 27; total 201.

## 12. Observation/ADD Coverage

### 12.1 Cakupan F dan NOT (ringkas)

A-02 §21 memetakan 86 `F` dan 44 `NOT` ke INV sebagai implikasi target (`CANDIDATE MAPPED; PENDING VALIDATION`); OBS mewarisi relasi melalui F. Kondisi khusus yang dipertahankan:

- `F58` adalah referensi eksternal Pareto, bukan bukti aplikasi. `F55` dan `F69` tidak memiliki bukti persis (`MAPPING PENDING`).
- `NOT-001`, `NOT-030`, `NOT-039` memerlukan klarifikasi makna (jumlah/edisi faktur, kode klien).
- Enam OBS belum terpetakan pada A-02 §26: `OBS1-012`, `OBS1-013`, `OBS1-014`, `OBS2-010`, `OBS2-015`, `OBS2-079`.
- Bukti observasi berupa ringkasan; foto asli dan crosswalk belum diverifikasi (`U-01`, `U-02`, `U-26`).

### 12.2 Cakupan ADD

Status cakupan mengikuti A-02 §22 (`APPROVED FOR PLANNING`) dan disposisi A-04 §16.

| ADD | Kebutuhan | Requirement terpetakan (status) | Catatan |
| --- | --- | --- | --- |
| ADD-001 | AutoSave dan Automatic Crash Recovery | FR-033, FR-087, NFR-11 (baru) | memuat ID baru B-02 |
| ADD-002 | Barcode scanner lintas modul | FR-004, BR-02, FR-014, FR-055, BR-08, NFR-02, FR-020, DM-05 |  |
| ADD-003 | Perhitungan pajak, harga dan faktur otomatis | FR-004, FR-008, BR-06, FR-025, FR-085 (baru) | memuat ID baru B-02 |
| ADD-004 | Laporan admin komprehensif | FR-045, FR-051, FR-049, FR-063, FR-062, FR-058, FR-065, FR-052, FR-064, FR-098, FR-099, FR-100, FR-101, FR-102, FR-103, FR-105 (baru) | memuat ID baru B-02 |
| ADD-005 | Rekonsiliasi antarlaporan | FR-095, FR-104 (baru) | memuat ID baru B-02 |
| ADD-006 | Scalability dan performance | NFR-07, NFR-10, NFR-09 (baru) | memuat ID baru B-02 |
| ADD-007 | Impor data massal | DM-02, DM-03, DM-06 (baru) | memuat ID baru B-02 |
| ADD-008 | Pembaruan aplikasi tanpa kehilangan data | NFR-07 |  |
| ADD-009 | Pusat notifikasi operasional | FR-009, FR-010, BR-05, FR-016, FR-053, FR-073, FR-088, FR-058 (baru) | memuat ID baru B-02; memuat INV non-requirement |
| ADD-010 | Diagnostik kesehatan sistem | FR-108, NFR-02 (baru) | memuat ID baru B-02 |
| ADD-011 | Shortcut keyboard | FR-106 (baru) | memuat ID baru B-02 |
| ADD-012 | Pengaturan identitas dan kebijakan toko | FR-029, FR-067, BR-21, BR-20 (baru) | memuat ID baru B-02; memuat INV non-requirement |
| ADD-013 | Pengaturan isi dan template struk | FR-029, FR-067 |  |
| ADD-014 | Konfigurasi printer dan test print | FR-068, DM-05 |  |
| ADD-015 | Pengujian keandalan jangka panjang | NFR-07, DM-05, CT-02, CT-05, NFR-09, NFR-14 (baru) | memuat ID baru B-02 |
| ADD-016 | Rollback dan pemulihan setelah pembaruan | NFR-07 |  |
| ADD-017 | System Administrator atau Super Admin | FR-078 (baru) | memuat ID baru B-02 |
| ADD-018 | System Control Center lokal | FR-108 (baru) | memuat ID baru B-02 |
| ADD-019 | Feature flags | — | memuat INV non-requirement |
| ADD-020 | Indikator progres proses berat | NFR-10 (baru) | memuat ID baru B-02 |
| ADD-021 | Support bundle dan diagnostik | NFR-03, FR-108 (baru) | memuat ID baru B-02 |
| ADD-022 | Akses pemeliharaan aman | FR-078 (baru) | memuat ID baru B-02; memuat INV non-requirement |
| ADD-023 | Zero-Cost Developer Control Center | CT-03 | memuat INV non-requirement |
| ADD-024 | Business Continuity Plan | NFR-13, FR-110 (baru) | memuat ID baru B-02 |
| ADD-025 | Disaster Recovery Plan | FR-107, NFR-13 (baru) | memuat ID baru B-02 |
| ADD-026 | Emergency Account Recovery | FR-077 (baru) | memuat ID baru B-02 |
| ADD-027 | Pilot dan rollback operasional | NFR-07, DM-04, CT-05 |  |
| ADD-028 | Monitoring pascarilis | FR-110 (baru) | memuat ID baru B-02; memuat INV non-requirement |
| ADD-029 | SOP pemeliharaan dan dukungan teknis | FR-110 (baru) | memuat ID baru B-02 |
| ADD-030 | Serah terima tanggung jawab pemeliharaan | NFR-13, FR-110 (baru) | memuat ID baru B-02 |

### 12.3 Cakupan DEMO

`DEMO-01..24` adalah laporan koordinator hasil demo 28 November, bukan acceptance test (A-02 §23). Register asli dipertahankan pada RQM v0.1.1 §5.

| DEMO | Ringkasan | Requirement (A-02 §23) | Status |
| --- | --- | --- | --- |
| DEMO-01 | Penjualan barang bertingkat berdasarkan PCS, dus, dan paket. | FR-002, FR-003, FR-004, BR-01, BR-02 | Laporan koordinator; bukan AC |
| DEMO-02 | Pengaturan margin keuntungan. | FR-008, BR-05 | Laporan koordinator; bukan AC |
| DEMO-03 | Margin dan pengingat perubahan harga. | FR-009, FR-010, BR-05 | Laporan koordinator; bukan AC |
| DEMO-04 | Perhitungan harga barang, PPN 11%, dan margin 20% sebagaimana disampaikan saat pembahasan; formula dan penerapannya belum final. | FR-008, BR-04, BR-05, BR-06 | Laporan koordinator; bukan AC |
| DEMO-05 | Data terpusat dengan pengelompokan barang. | FR-001 | Laporan koordinator; bukan AC |
| DEMO-06 | Produk paket dengan kode tersendiri. | FR-005, FR-006, BR-03 | Laporan koordinator; bukan AC |
| DEMO-07 | Diskon per barang. | FR-011, FR-012, BR-07 | Laporan koordinator; bukan AC |
| DEMO-08 | Barang yang sama berasal dari PT atau supplier berbeda. | FR-013, FR-015, BR-08 | Laporan koordinator; bukan AC |
| DEMO-09 | Tambahan informasi saat pemindaian barcode. | FR-023, FR-024 | Laporan koordinator; bukan AC |
| DEMO-10 | Riwayat PT, barang, dan harga penerimaan. | FR-014, FR-015, BR-08 | Laporan koordinator; bukan AC |
| DEMO-11 | Laporan perubahan stok. | FR-019, FR-022 | Laporan koordinator; bukan AC |
| DEMO-12 | Stock opname, pemindaian ulang, dan penyesuaian stok. | FR-020, FR-021, FR-022, BR-10 | Laporan koordinator; bukan AC |
| DEMO-13 | Pencarian informasi barang melalui barcode. | FR-023, FR-024 | Laporan koordinator; bukan AC |
| DEMO-14 | Pemisahan akses kasir, kru stok, dan atasan. | FR-042, FR-043, FR-048, BR-18 | Laporan koordinator; bukan AC |
| DEMO-15 | Logo SAM Mart pada struk. | FR-029 | Laporan koordinator; bukan AC |
| DEMO-16 | Memindahkan fungsi faktur pajak dari kasir ke bagian pengelolaan stok/penerimaan. | FR-017, BR-09 | Laporan koordinator; bukan AC |
| DEMO-17 | Pembayaran kredit member dan EDC. | FR-027, FR-034, FR-035, BR-11, BR-14 | Laporan koordinator; bukan AC |
| DEMO-18 | Pelunasan piutang member. | FR-036, BR-16 | Laporan koordinator; bukan AC |
| DEMO-19 | Split payment, misalnya transaksi Rp25.000 dibayar tunai Rp10.000 dan QRIS Rp15.000. | FR-028, BR-12 | Laporan koordinator; bukan AC |
| DEMO-20 | Pembayaran barang masuk menggunakan uang kasir. | FR-040, BR-17 | Laporan koordinator; bukan AC |
| DEMO-21 | Form setoran akhir shift yang mencakup tunai, QRIS, dan barang masuk yang dibayar tunai. | FR-032, FR-041, BR-17 | Laporan koordinator; bukan AC |
| DEMO-22 | Mekanisme pembayaran dosen kepada SAM Mart terkait membership. | FR-034, FR-036, FR-037, BR-16 | Laporan koordinator; bukan AC |
| DEMO-23 | Menu member bulanan, sisa alokasi, dan penambahan saldo/alokasi. | FR-038, FR-039, BR-15 | Laporan koordinator; bukan AC |
| DEMO-24 | Dashboard yang dapat diakses pengelola. | FR-045, FR-047, FR-048, FR-049, NFR-04 | Laporan koordinator; bukan AC |

## 13. Gap/Decision Crosswalk

Gap tetap terbuka sampai bukti remediasi; dokumentasi ini tidak menutup gap.

| ID | Dampak ke requirement | Keterangan |
| --- | --- | --- |
| `GAP-V2-001` | FR-025, FR-079, AC-B02-04 | Konflik harga UI/backend; mitigasi wajib regression test (`DR-V2-004`). |
| `GAP-V2-002` | NFR-09 | Skalabilitas 50.000 SKU; benchmark `NOT RUN` (`DR-V2-008`). |
| `GAP-V2-003` | FR-028, FR-091, BR-12 | Asumsi satu pembayaran per transaksi; refaktor sebelum split/EDC (`DR-V2-005`). |
| `GAP-V2-004` | FR-109, AC-B02-15 | Penutupan aplikasi tanpa pengaman; kritis produksi (`DR-V2-006`). |
| `GAP-V2-005` | FR-077, FR-078, FR-108 | `SYSTEM_ADMIN`, recovery, dan health belum ada (`DR-V2-019/020`). |
| `GAP-V2-011` | NFR-04, AC-B02-14 | Error permanen menyumbat antrean Sheets (`DR-V2-030`). |
| `GAP-V2-012` | NFR-13, FR-107, FR-110 | BCP/DRP, restore, teknisi cadangan; blokir kritis produksi (`DR-V2-024`). |
| `GAP-V2-013` | FR-067 | Identitas toko hardcoded; label stiker fase lanjutan. |
| `GAP-V2-014` | FR-087 | Draft keranjang hanya di memori React (`DR-V2-025`). |
| `GAP-083` | FR-066 | Race TOCTOU ekspor Excel; terbuka (`DR-V2-007`). |
| `DR-V2-009` | FR-002..004, BR-01, BR-02 | Konversi satuan dan barcode per kemasan; `BIZ-01/02`. |
| `DR-V2-010` | BR-04, BR-05, FR-089 | HPP/markup/margin; fixed-point skala 100 `CANDIDATE`. |
| `DR-V2-013` | BR-10, BR-20 | Stok negatif dan opname; `DEC-018`, `U-10`. |
| `DR-V2-014` | FR-084..086, FR-094, FR-098 | PO, faktur, tempo, utang supplier; `BIZ-08..10`, `U-09`. |
| `DR-V2-015` | FR-050, FR-092, FR-093, BR-19 | Retur/void/refund; `VAL-02`. |
| `DR-V2-016` | FR-034..039, BR-14..16 | Member, piutang, alokasi; `BIZ-12..16`. |
| `DR-V2-017` | FR-028, FR-090, FR-091, BR-11, BR-12 | Metode pembayaran nonkas; `BIZ-25`, `VAL-01`. |
| `DR-V2-018` | FR-032, FR-041, FR-100, BR-17 | Setoran dan approval selisih; `BIZ-17`, `VAL-05`. |
| `DR-V2-024` | NFR-13, FR-107, FR-110, DM-04 | Backup, restore, BCP/DRP; keputusan koordinator 2026-12-13. |
| `DR-V2-029` | DM-01..DM-06 | Migrasi RitelTeam; `VAL-03`. |

## 14. Release Scope

Disposisi target rilis per INV (A-04 §21, kandidat). Requirement mengikuti INV yang dipetakan; angka bukan jumlah task dan bukan pengesahan.

| Disposisi | INV | Catatan |
| --- | ---: | --- |
| Demo wajib | 12 | Login, master produk, ledger, workspace kasir, tunai, QRIS manual, commit atomik, isolasi sandbox. |
| Demo opsional | 6 | Pencarian katalog, master supplier, koreksi stok, recovery checkout/shift. |
| Produksi hari-1 (kandidat) | 81 | Termasuk pemulihan akun darurat, restore operasional, BCP/DRP, dan serah terima pemeliharaan sesuai keputusan koordinator 2026-12-13 (B-01 §11.5). |
| Produksi kondisional | 66 | Aktif bila fitur/aturan terkait disahkan. |
| Pasca-rilis | 3 | Histori siklus produk, feature flags, pusat notifikasi. |
| Komersial | 10 | Registrasi instalasi, heartbeat, DCC, support bundle, backup eksternal terenkripsi. |
| Masa depan | 18 | Seluruh DOM-07; jasa nonstok; label/stiker; open price. |
| Belum diputuskan | 5 | Kebijakan stok negatif, pembukaan shift dan modal, ringkasan setoran, Pareto. |

Pemisahan gate: acceptance criteria fitur (§10) tidak sama dengan gate hardware, UAT, pilot, dan persetujuan bisnis — gate tersebut dijalankan oleh pemiliknya (Naazmi/pengelola) dengan bukti terpisah. Jumlah `INV` bertarget produksi (153: 81 + 66 + 3 + 3) bukan pengesahan scope; 81 hari-1 adalah kandidat menunggu persetujuan pengelola. Kemampuan yang dibutuhkan demo tetap dibutuhkan produksi dan tidak boleh hilang dari scope. Tanggal lampau diberi status historis (lihat draf B-01 §11.3).

## 15. Open Decisions

### 15.1 Keputusan yang menunggu pemiliknya

- `BIZ-01..25` dan `VAL-01..09`: `PENDING VALIDATION` (daftar lengkap dengan pemilik dan bukti pada draf B-01 §15.2–15.3).
- `U-01..27`: ketidakpastian lapangan (draf B-01 §15.4).
- Orphan: `INV-DOM06-011` (recovery produk/departemen, `PRODUCTION CONDITIONAL`) belum mempunyai padanan requirement; ditandai untuk keputusan B-03/pengelola.
- `PENDING DECISION` A-04: `INV-DOM12-001/002` (modal dan ringkasan setoran → FR-031/FR-032, terikat `BIZ-17`, `VAL-05`), `INV-DOM06-005` (BR-20), `INV-DOM14-001/002` (Pareto, non-requirement).
- Minimum salinan backup di luar PC kasir: `INV-DOM16-008` berdisposisi komersial, sedangkan kriteria NO-GO produksi menyebut salinan eksternal (B-01 §11.5, belum diputuskan).
- `DEC-009`, `DEC-014`, `DEC-019`, `DEC-020` belum terikat `DR-V2` spesifik (temuan B-01; urusan B-04).
- "Diagnostik minimal" (`INV-DOM20-003` subset) tidak memiliki ID INV sendiri; perlu dibuat eksplisit (FR-108 menandai).

### 15.2 Register klarifikasi lama yang dipertahankan (RQM §6)

| ID | Pokok klarifikasi | Status |
| --- | --- | --- |
| CL-01 | Satuan custom opsional; contoh tisu Rp2.000/PCS dan Rp8.000/dus tidak menentukan rasio; paket ≠ varian (Pop Mie Rp4.000 vs Rp6.000 hanya ilustrasi). | PENDING `BIZ-01..03` |
| CL-02 | Markup = (jual − biaya)/biaya; margin = (jual − biaya)/jual. Contoh Rp10.000 + 11% = Rp11.100; markup 20% = Rp13.320; margin ilustratif ±16,67%. Bukan tarif resmi. | PENDING `BIZ-04..06` |
| CL-03 | Harga beli berubah memicu pengingat; diskon perlu batas dan otorisasi; weighted average hanya usulan. | PENDING `BIZ-04..07` |
| CL-04 | Supplier ganda dan penggabungan stok identik masih dugaan; batch/lampiran usulan; faktur pembelian ≠ faktur pajak. | PENDING |
| CL-05 | Opname scan ulang, saldo sebelum/sesudah, alasan dan persetujuan; kasir mungkin membantu penerimaan tetapi bukan izin aktif. | PENDING `BIZ-11`, BR-18 |
| CL-06 | Tunai/QRIS manual dipertahankan; EDC pencatatan hasil; split awal tunai+QRIS; logo/tagline referensi; struk setoran menunggu contoh. | K/PENDING `BIZ-25` |
| CL-07 | Dosen/karyawan diperkirakan member; sumber dan jumlah alokasi belum final; alokasi ≠ piutang. | PENDING `BIZ-13..16` |
| CL-08 | Pelunasan perlu bukti; tanggal 23/25 belum konfirmasi; tanpa pelunasan otomatis. | PENDING BR-16 |
| CL-09 | Kas keluar supplier bukan penjualan negatif; setoran memisahkan tunai/QRIS/EDC/kredit/alokasi/kas keluar; rumus belum final. | PENDING `BIZ-09/17` |
| CL-10 | Tiga role desktop dan dua profil read-only (catatan B-02: arah perencanaan terbaru empat role; lihat draf B-01 §8.2); topologi belum diketahui; Looker Studio awal; Apps Script custom ditunda. | K/PENDING `BIZ-21/24` |

### 15.3 Angka dan formula yang belum disahkan

| Item | Nilai kandidat | Metode validasi |
| --- | --- | --- |
| HPP | Weighted Average Cost; representasi fixed-point skala 100 `CANDIDATE` | Persetujuan `BIZ-04`; evaluasi presisi/`U-06` di B-06 |
| Markup/margin | Definisi standar penyebut beda; pembulatan `U-06` | `BIZ-05` |
| PPN | Tidak ditetapkan; simulasi DEMO dihapus dari UI | `BIZ-06`, status PKP |
| Latensi/performa | 100/300/500 ms; Pareto < 3 s; 50k/100k/200k/5M; p95 | Benchmark sintetis NFR-09 (`NOT RUN`) |
| RPO/RTO | Belum ditetapkan | Pengelola bersama NFR-13 |
| Kuota layanan gratis | Belum diverifikasi | Audit ToS sebelum gate komersial |

## 16. Change Register

| ID | Perubahan terhadap RQM v0.1.1 | Alasan |
| --- | --- | --- |
| CH-B02-01 | Struktur 20 bagian lama disusun ulang menjadi 18 bagian sesuai prompt B-02. Crosswalk isi lama: §2→§1–2; §3→§2; §5 (DEMO)→§12.3; §6 (CL)→§15.2; §7–§10→§4–§9; §11 (RTM)→§11–§12; §12→§4–§5; §13→draf B-01 §3.5–3.6; §14→§4; §15→§15; §16→§9 + draf B-01 §5.3; §17→draf B-01 §15.1; §18→§10/§14; §19→§2; §20→§18. | Struktur minimum paket; tidak ada isi yang dibuang. |
| CH-B02-02 | 112 ID lama diberi disposisi; tidak ada ID dinomori ulang, digabung, atau dihapus. | Langkah 2 prompt. |
| CH-B02-03 | 45 ID baru: FR-076..110 (35), NFR-09..14 (6), BR-20..21 (2), DM-06, CT-06. | Kebutuhan unik dari 53 INV tak terpetakan + prompt langkah 7–11. |
| CH-B02-04 | 14 INV mendapat pemetaan baru ke requirement lama (perluasan cakupan FR-003, FR-020, FR-025, FR-031, FR-034, FR-036, FR-058, FR-062, FR-066, NFR-02, NFR-03, NFR-04). | Langkah 3 prompt; dicatat sebagai pemetaan B-02, terpisah dari A-02 §19. |
| CH-B02-05 | 27 INV dinyatakan non-requirement dengan alasan fase, keputusan, atau orphan. | Satu INV tidak otomatis menghasilkan satu FR. |
| CH-B02-06 | Register AC kandidat baru `AC-B02-01..15` dengan namespace terpisah dari alur `POS-*`. | Langkah 12–13 prompt; konsolidasi ke PRD di B-05. |
| CH-B02-07 | DM-02 diperjelas (CLARIFY): normalisasi barcode leading-zero dan mapping saldo awal/HPP/piutang/utang eksplisit. | Langkah 9 prompt. |
| CH-B02-08 | Keputusan koordinator 2026-12-13 (pemulihan produksi wajib hari-1) diterapkan pada FR-077, FR-107, FR-110, NFR-13. | Prasyarat B-01 §11.5. |
| CH-B02-09 | Catatan "tiga role desktop" (CL-10) diberi anotatan arah terbaru empat role. | Draf B-01 §8.2; `CH-A02-02`. |
| CH-B02-10 | Jumlah requirement menjadi 157 (112 lama + 45 baru); seluruh 201 INV berdisposisi pemetaan atau alasan. | Verifikasi §17. |

## 17. Quality Gate

### 17.1 Acceptance criteria paket B-02

| ID | Kriteria | Expected | Actual / evidence | Status |
| --- | --- | --- | --- | --- |
| B-02-AC-01 | 112 ID historis memiliki disposisi atau selisih terjelaskan. | Setiap ID lama mempunyai baris disposisi. | §4: 112 baris (FR 75, NFR 8, BR 19, DM 5, CT 5); hitungan cocok dengan RQM §12. | PASS |
| B-02-AC-02 | 201 INV dan seluruh ADD memiliki mapping atau alasan eksplisit; tidak ada ID baru duplikat. | 201 baris crosswalk; 30 baris ADD; ID baru unik. | §11: 201 baris (107 A-02 + 14 perluasan + 53 ID baru + 27 non-requirement). §12.2: 30 ADD. ID baru unik dan tidak menimpa seri lama. | PASS |
| B-02-AC-03 | Setiap requirement punya kriteria penerimaan, sumber, dan status persetujuan. | Kartu/label sumber dan kriteria tersedia. | §5 (kolom persetujuan/kesiapan + kartu baru §5.21), §6–§9 (sumber dan status), kriteria awal dirujuk RQM/PRD §5 dan `AC-B02-01..16` di §10 (termasuk pemetaan eksplisit `FR-076`..`FR-110` pada `AC-B02-16`). | PASS |
| B-02-AC-04 | NFR performa/keamanan/recovery dapat diuji; target belum sah diberi label. | Setiap target berlabel `CANDIDATE`/`PENDING` + metode. | §6: NFR-09..14 dengan metode ukur dan label `CANDIDATE`; §15.3 tabel validasi. | PASS |
| B-02-AC-05 | Aturan bisnis pending tidak ditulis final. | Seluruh BR berstatus PENDING. | §7: 21 baris, seluruhnya PENDING/kandidat; rumus diberi label. | PASS |
| B-02-AC-06 | RTM valid dua arah; scope hari-1 dan demo dipisahkan. | Requirement→INV dan INV→requirement konsisten; rilis dipisah. | §4/§5 vs §11 dibangun dari matriks yang sama; §14 memisahkan demo, hari-1, kondisional, dan gate non-fitur. | PASS |

Status di atas adalah penilaian mandiri agent dan menunggu review koordinator.

### 17.2 Pemeriksaan dokumen

| ID | Pemeriksaan | Metode | Hasil aktual | Status |
| --- | --- | --- | --- | --- |
| QG-01 | Struktur 18 bagian berurutan | `node b02-verify.mjs` (struktur) | 18 heading `##` berurutan sesuai struktur minimum B-02; 17 heading `###`. | PASS |
| QG-02 | Tabel Markdown valid | `node b02-verify.mjs` (tabel) | 23 tabel = 23 pasang header–pemisah; 0 pasangan duplikat setelah perbaikan tabel ini; 0 baris dengan jumlah kolom tidak cocok; 0 tabel kosong; seluruh baris berakhir pipe. Termasuk perbaikan baris CT-06 dari 4 menjadi 3 kolom. | PASS |
| QG-03 | Tautan dan anchor | `node b02-verify.mjs` (tautan) | 5 tautan lokal valid; 0 tautan eksternal; 36 anchor heading. Tautan ke laporan `B-02.md` tersedia setelah laporan dibuat. | PASS |
| QG-04 | ID unik dan ketertelusuran | `node b02-verify.mjs` (ID) | 513 ID unik dari 21 namespace; selain ID baru B-02, seluruh ID ditemukan di sumber. Seri baru lengkap: FR-076..110 (35), NFR-09..14 (6), BR-20..21 (2), DM-06, CT-06; `AC-B02-01..15`, `CH-B02-01..10`, `B-02-AC-01..06` unik di kolom pertama. | PASS |
| QG-05 | Hitungan register kunci | `node b02-verify.mjs` (hitungan) | §4 112, §5 110 (75 lama + 35 baru), §6 14, §7 21, §8 6, §9 6, §10.2 15, §11 201, §12.2 30, §12.3 24, §17.1 6. | PASS |
| QG-06 | Klasifikasi 94 INV tak terpetakan | `node b02-verify.mjs` (klasifikasi) | 107 A-02 + 14 perluasan + 53 murni ID baru + 3 A-02&DM-06 + 27 non-requirement = 201; 94 = 53 + 14 + 27. | PASS |
| QG-07 | RTM dua arah dan alasan non-requirement | `node b02-verify.mjs` (crosswalk) | 201 INV di FIE = 201 baris §11; 0 selisih himpunan; semua requirement rujukan terdaftar di §4–§9; 27 INV non-requirement semuanya beralasan. | PASS |
| QG-08 | Penanda sisa dan gaya | `node b02-verify.mjs` (marker) | 0 penanda placeholder generator atau penanda sisa; 0 kata berulang berdekatan. | PASS |
| QG-09 | Data sensitif | `node b02-verify.mjs` (sensitif) | 0 pola kunci privat, token, email, telepon, atau kredensial. | PASS |
| QG-10 | Baseline dan kebersihan working tree | `git rev-parse HEAD`, `git rev-parse origin/master`, `git status --short`, `git diff --stat` | HEAD `01b3e0a` = `origin/master` lokal; 0 berkas terlacak berubah; perubahan hanya draf dan laporan B-02 pada branch `docs/b-02-requirements`. | PASS |

Hasil di atas adalah penilaian mandiri agent berdasarkan eksekusi aktual; koordinator tetap melakukan review. Gate dokumen ini bukan gate produksi.

### 17.3 Yang tidak dijalankan

- Tidak ada pengujian aplikasi, eksekusi test suite, benchmark, atau audit kode baru; bukti 509/509 tetap historis A-03.
- `docs/product/FEATURES.md` tidak dibaca ulang; crosswalk `FEAT-*` menjadi placeholder B-03.
- Baris audit per INV pada A-03 §11 tidak dibaca ulang; status implementasi dirujuk agregat.
- Spreadsheet HAHAHA, foto observasi asli, dan notulen tidak diperiksa.

## 18. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-03 | Register awal pascademo: pemetaan DEMO-01–24 dan BIZ-01–25, prioritas sementara, kriteria penerimaan awal. | DRAFT (`HISTORICAL`) |
| 0.1.1 | 2026-12-03 | Revisi terkoordinasi: rekonsiliasi requirement, readiness, bukti, dan referensi antardokumen. | DRAFT (dokumen aktif) |
| 0.2.0-DRAFT | 2026-12-13 | Draf paket B-02: disposisi 112 ID lama, 45 ID baru, perluasan pemetaan 14 INV, 27 non-requirement, register AC kandidat, RTM dua arah 201 INV, penerapan keputusan koordinator 2026-12-13 atas pemulihan produksi. | DRAFT — menunggu review koordinator |

