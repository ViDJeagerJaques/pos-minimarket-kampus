# Laporan Non-Coding Task — V2-WP-002 (`V2-WP-002-OBSERVATION-REPORT.md`)

SAM MART POS V2 | Draf laporan `D-04` (target integrasi: `docs/laporan/V2-WP-002.md`)

## 1. Identitas pekerjaan

- ID task: `V2-WP-002` (Subtask: `V2-TASK-002`, `V2-TASK-003`, `V2-TASK-004`, `V2-TASK-005`, `V2-TASK-006`)
- Nama task: Persiapan dan pelaksanaan validasi lapangan (SAM Mart Universitas Muhammadiyah Riau)
- PIC: David (Koordinator); pendamping bukti: Naazmi, perangkat: Rahmat, UI: Syafroni (Reviewer: Naazmi `tentative`)
- Kategori: `noncoding` (Riset Lapangan & Validasi Keputusan Bisnis)
- Tanggal pengerjaan: `2026-12-04` & `2026-12-07` (observasi lapangan `REPORTED` di `A-01`); `2026-12-08` (konsolidasi `A-01`); `2026-12-14` (penyusunan laporan formal `D-04`)
- Status hasil: **`PARTIAL` / `REVIEW`** (persiapan checklist & konsolidasi observasi selesai sebagai draf; validasi lapangan resmi `V2-TASK-003..006`, sampel ekspor `VAL-03`, uji perangkat `VAL-04`, dan pengesahan tertulis `BIZ-01..25` masih tertahan — **belum `DONE`**)

## 2. Tujuan dan ruang lingkup

Menyiapkan dan melaksanakan validasi lapangan pada objek SAM Mart UMRI (aplikasi eksisting `RitelTeam`) untuk memetakan topologi dan perangkat (`V2-TASK-003`), satuan/harga/penerimaan/opname (`V2-TASK-004`), pembayaran/member/setoran (`V2-TASK-005`), serta ekspor/laporan/target cutover (`V2-TASK-006`), diawali persiapan izin dan checklist (`V2-TASK-002`). Ruang lingkup ini **tidak** mencakup implementasi kode baru, pengujian DB produksi secara langsung, penetapan SOP sepihak, maupun klaim verifikasi foto asli yang tidak tersedia pada repository.

## 3. Pekerjaan yang dilakukan

1. Mengonsolidasikan ringkasan observasi `4 Desember 2026` (`14` ID foto tahap 1 + `1` catatan identitas member) dan `7 Desember 2026` (`99` ID penerimaan tahap 2) ke dalam [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) (`0.1.1`), memisahkan fakta observasi (`OBSERVED SUMMARY`), laporan lisan (`REPORTED`), inferensi (`INFERRED`), dan usulan tambahan (`PROPOSED` `ADD-001..030`).
2. Menyusun dan memperluas checklist validasi pada [`OBSERVATION-CHECKLIST.md`](./OBSERVATION-CHECKLIST.md) (`0.2.1-DRAFT`) menjadi `69` butir cek (`A-01..I-05`) dan `30` pertanyaan follow-up (`18` `Q-01..Q-18` + `12` `Q-V2`), sambil menjaga data pelanggan tetap anonim (tanpa PII).
3. Memetakan ketergantungan `V2-WP-002` dan keterlacakan `114` `OBS`, `86` `F01..F86`, `44` `NOT`, `30` `ADD`, `25` `BIZ`, dan `27` `U` terhadap `A-02`–`A-04`, `D-02`, serta catatan fakta `14 Desember 2026` (`REPORTED`).

Lingkungan (konteks dokumentasi aktual):

- Branch: `docs/d-04-wp002-report`
- Commit SHA: `e8aeba7934465ecd5cf3dcd98f681f297494fdb1` (`0` perubahan kode aplikasi dari baseline audit `09d990f`)
- Versi aplikasi: SAM Mart POS V2 (`OBSERVATION-RESULTS.md` `0.1.1`; `OBSERVATION-CHECKLIST.md` `0.2.1-DRAFT`)
- Lingkungan: Dokumentasi & analisis non-coding (tidak menyentuh DB toko maupun Google Docs otomatis)
- Perangkat: Belum diuji pada perangkat fisik toko (`VAL-04` `NOT RUN`)
- Data pengujian: Ringkasan observasi anonim (`OBSERVED SUMMARY` / `REPORTED`); `0` PII member dipublikasikan

## 4. Hasil pekerjaan

Ringkasan hasil aktual:
- **Hitungan Dokumen Observasi (`A-01` `0.1.1`):** Tercatat `114` ID bukti `OBS` (`108` terpetakan, `6` belum terpetakan langsung di `B-11`, `OBS2-063` referensi eksternal), `86` temuan (`F01..F86`), `44` notulensi (`NOT`), `30` kebutuhan tambahan (`ADD-001..030`), `25` aturan bisnis (`BIZ-01..25`), dan `27` ketidakpastian (`U-01..27`). Angka tersebut adalah **hitungan register terdokumentasi**, bukan jumlah foto unik terverifikasi maupun bukti transaksi operasional sukses.
- **Ringkasan Temuan per Modul (`OBSERVED SUMMARY` / `REPORTED`):**
  - *Produk/Satuan/Barcode:* multi-satuan, rasio konversi, barcode per satuan/leading-zero, paket/varian.
  - *Supplier/Faktur/Tempo:* multi-supplier, penawaran & histori harga, faktur pembelian, serta kebutuhan tempo + peringatan jatuh tempo (`REPORTED` `14 Des 2026`).
  - *HPP/Pajak:* HPP rata-rata/terakhir, margin, simulasi pajak `11%` (`REPORTED` `14 Des 2026`, pembulatan `PENDING`).
  - *Member/Kredit:* identitas member anonim, kredit Hari-1 (`REPORTED` `14 Des 2026`), alokasi bulanan, pelunasan.
  - *Pembayaran/Shift/Kas:* tunai, `QRIS BRI` via HP kasir (`REPORTED`), EDC, split `1:N`, kas keluar supplier dari laci (`REPORTED`), serah terima 2 shift.
  - *Retur/Opname/Laporan/Pemulihan:* retur berbasis faktur (`DEFERRED`), stock opname & expiry, analisis Pareto & laporan, serta backup otomatis Google Drive & monitoring offline read-only (`REPORTED` `14 Des 2026`).
- **Catatan Audit `A-03`/`A-04`:** Keduanya adalah konteks perencanaan lanjutan, **bukan** bukti bahwa fitur `RitelTeam` telah diimplementasikan di SAM Mart POS.

### Hasil pengujian

| Skenario / aspek | Hasil diharapkan | Hasil aktual | Status |
| --- | --- | --- | --- |
| `V2-TASK-002` — Siapkan izin, checklist & bukti observasi (`Naazmi`) | Checklist kosong & protokol izin/anonimasi tersedia. | `OBSERVATION-CHECKLIST.md` (`0.2.1-DRAFT`) memuat `69` butir cek & `30` pertanyaan tanpa PII; izin tertulis lapangan belum lengkap. | `PARTIAL` |
| `V2-TASK-003` — Validasi topologi, role & perangkat (`Naazmi`) | Inventaris perangkat (`VAL-04`), topologi & pengesahan `BIZ-20/21/24`. | `BIZ-21` (`SYSTEM_ADMIN`) baru persetujuan lisan (`David` 14 Des); model perangkat `VAL-04` & topologi kru stok belum disahkan tertulis. | `NOT RUN` |
| `V2-TASK-004` — Validasi satuan, harga, penerimaan & opname (`David`) | Contoh tersamarkan & pengesahan `BIZ-01..08, 10, 11`. | Contoh konsep tercatat di `A-01` (termasuk ketidakpastian aritmatika/pembulatan); pengesahan tertulis pengelola belum ada. | `NOT RUN` |
| `V2-TASK-005` — Validasi pembayaran, member & setoran (`David`) | SOP merchant, `QRIS`/`EDC`, kredit & setoran (`BIZ-09, 12..17, 25`). | Fakta kredit Hari-1, `QRIS BRI`, & kas laci berstatus `REPORTED` (14 Des 2026); SOP tertulis & contoh struk setoran belum disahkan. | `NOT RUN` |
| `V2-TASK-006` — Validasi ekspor, laporan & target cutover (`David`) | Sampel ekspor `RitelTeam` (`VAL-03`) & pengesahan `BIZ-18, 19, 22, 23`. | Akhir langganan `31 Des 2026` berstatus `REPORTED`; sampel ekspor `VAL-03` & izin tertulis cutover belum tersedia. | `NOT RUN` |

## 5. Bukti pendukung

| No. | Bukti | Keterangan |
| --- | --- | --- |
| 1 | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) (`0.1.1`) | Konsolidasi `114` `OBS` (`14` tahap 1 + `1` catatan + `99` tahap 2), `86` `F01..F86`, `44` `NOT`, `30` `ADD`, `25` `BIZ`, `27` `U`. Foto asli berstatus `EXTERNAL` (tidak dipublikasikan ke Git). |
| 2 | [`OBSERVATION-CHECKLIST.md`](./OBSERVATION-CHECKLIST.md) (`0.2.1-DRAFT`) | Enumerasi `69` butir cek (`A-01..I-05`), `30` pertanyaan (`Q-01..Q-18` + `12 Q-V2`), & register `6` `OBS` belum terpetakan + `OBS2-063`. |
| 3 | [`TRACEABILITY-AUDIT.md`](./TRACEABILITY-AUDIT.md) (`0.1.0-DRAFT`) & [`CROSS-DOCUMENT-AUDIT.md`](./CROSS-DOCUMENT-AUDIT.md) (`0.1.0-DRAFT`) | Rekonsiliasi keterlacakan `OBS` (`108/114` terpetakan, `6` terbuka) dan temuan `FND-08` (`BIZ-21` lisan & 8 fakta `REPORTED`). |

## 6. Temuan dan kendala

1. **Foto Asli & PII:** Foto lapangan asli tidak tersedia di repository (`EXTERNAL` / tidak diaudit langsung) dan seluruh contoh member wajib tetap disamarkan tanpa PII.
2. **Aturan Bisnis & Aritmatika Belum Disahkan:** `14 BIZ + 8 VAL` hari-1, `BIZ-21` (`SYSTEM_ADMIN` baru lisan), pembulatan pajak `11%`, konversi pecahan, kredit Hari-1, tempo, serta `8` fakta `REPORTED` `14 Des 2026` belum memiliki pengesahan tertulis pengelola UMRI.
3. **Kesenjangan Ekspor & Perangkat:** Sampel ekspor `RitelTeam` (`VAL-03`), model perangkat fisik toko (`VAL-04`), dan `6` `OBS` belum terpetakan langsung di `B-11` masih tertahan.
4. **Tekanan Jadwal (`REPORTED`):** Akhir langganan `RitelTeam` `31 Des 2026` meningkatkan urgensi pengesahan tertulis, tetapi **tidak** menggantikan bukti `VAL-03`/`VAL-04` atau gate produksi.

## 7. Kesimpulan dan tindak lanjut

**Kesimpulan**

Hasil minimum `V2-WP-002` **baru terpenuhi sebagian (`PARTIAL`)**: persiapan checklist (`V2-TASK-002`) dan konsolidasi teks observasi (`A-01`) telah tersedia, namun validasi lapangan resmi beserta pengesahan tertulis pengelola (`V2-TASK-003..006`) belum selesai. **`V2-WP-002` tidak boleh ditandai `DONE`.**

**Tindak lanjut**

`David` dan `Naazmi` melanjutkan pengumpulan bukti tertulis pengelola UMRI sebelum membuka gate implementasi `V2-WP-015..049` dan migrasi `V2-WP-046`.

**Verifikasi manusia**

1. **Sampel Ekspor `RitelTeam` (`VAL-03` — PIC: `David`):** Minta file ekspor CSV/XLS tersamarkan (kode/barcode nol awal, satuan, HPP, stok, piutang) sebelum `V2-WP-046`.
2. **SOP Pembayaran, Kredit Hari-1, Kas Laci & Setoran (`BIZ-09, 12..17, 25` — PIC: `David` & Pengelola):** Dapatkan tanda tangan pengelola untuk aturan kredit, QRIS BRI, kas keluar supplier dari laci, dan format struk setoran.
3. **Pengesahan Role `SYSTEM_ADMIN` & Pajak `11%` (`BIZ-06, 21, 24` — PIC: `David` & Pengelola):** Konfirmasi tertulis atas persetujuan lisan `SYSTEM_ADMIN` dan aturan pembulatan pajak.
4. **Inventaris & Uji Perangkat Fisik (`VAL-04` — PIC: `Naazmi` & `Rahmat`):** Catat model PC kasir, scanner, printer thermal, cash drawer, dan uji cetak/scan nyata.
5. **Keputusan Retur/Void & Tempo (`V2-WP-050, 054, 055` — PIC: `David` & Pengelola):** Tetapkan tertulis apakah retur/tempo ditunda pascarilis atau disahkan SOP-nya.

## 8. Lampiran Rujukan & Disposisi Dokumen Terkait

### 8.1 Disposisi Dokumen Terkait (`V2-WP-002-OBSERVATION-REPORT.md` adalah Artefak Baru Batch D)

| Dokumen / Template | Disposisi | Padanan / Catatan |
| --- | --- | --- |
| [`NON-CODING-REPORT.md`](../../../templates/NON-CODING-REPORT.md) | **Diikuti utuh (7 bagian + template Google Docs)** | Struktur §1–§7 di atas mengikuti tepat 7 bagian template tim. |
| [`OBSERVATION-CHECKLIST.md`](./OBSERVATION-CHECKLIST.md) (`0.2.1-DRAFT`) | **Dipertahankan sebagai sumber checklist** | `69` butir cek & `30` pertanyaan dirujuk di §3–§5. |
| `docs/laporan/V2-WP-002.md` | **Target integrasi laporan formal** | Belum dibuat di master; draf ini menjadi kandidat isinya setelah review. |

### 8.2 Blok Markdown Mentah Siap Salin ke Google Docs (`V2-WP-002_Laporan_Observasi_Lapangan`)

````markdown
# Laporan Non-Coding Task

SAM MART POS V2 | Laporan V2-WP-002

## 1. Identitas pekerjaan

- ID task: V2-WP-002 (V2-TASK-002, V2-TASK-003, V2-TASK-004, V2-TASK-005, V2-TASK-006)
- Nama task: Persiapan dan pelaksanaan validasi lapangan (SAM Mart UMRI)
- PIC: David (Koordinator), didampingi Naazmi (QA/Bukti), Rahmat (Perangkat), Syafroni (UI)
- Kategori: Non-Coding (Riset Lapangan dan Validasi Bisnis)
- Tanggal pengerjaan: 4 & 7 Desember 2026 (observasi REPORTED); 8 Desember 2026 (konsolidasi A-01); 14 Desember 2026 (laporan formal)
- Status hasil: PARTIAL / REVIEW (persiapan dan konsolidasi selesai; validasi tertulis pengelola dan sampel data belum lengkap; belum DONE)

## 2. Tujuan dan ruang lingkup

Menyiapkan izin/checklist observasi serta melaksanakan validasi lapangan atas proses toko SAM Mart UMRI (RitelTeam) untuk topologi dan perangkat (V2-TASK-003), satuan/harga/penerimaan/opname (V2-TASK-004), pembayaran/member/setoran (V2-TASK-005), serta ekspor/laporan/cutover (V2-TASK-006). Ruang lingkup tidak mencakup coding, pengujian langsung database produksi, atau pengesahan SOP sepihak.

## 3. Pekerjaan yang dilakukan

1. Konsolidasi ringkasan observasi 4 Desember 2026 (14 ID foto tahap 1 yang tercatat — bukan foto teraudit + 1 catatan member) dan 7 Desember 2026 (99 ID tahap 2) pada OBSERVATION-RESULTS.md v0.1.1.
2. Penyusunan 69 butir cek (A-01..I-05) dan 30 pertanyaan lanjutan (Q-01..Q-18 + 12 Q-V2) pada OBSERVATION-CHECKLIST.md v0.2.1-DRAFT tanpa menyertakan PII pelanggan.
3. Pemetaan dependensi, keterlacakan 6 OBS belum terpetakan, serta pencatatan 8 fakta baru 14 Desember 2026 berstatus REPORTED.

Lingkungan:

- Branch: docs/d-04-wp002-report
- Commit SHA: e8aeba7934465ecd5cf3dcd98f681f297494fdb1 (0 perubahan kode aplikasi dari 09d990f)
- Versi aplikasi: SAM Mart POS V2 (draft dokumentasi)
- Lingkungan: Dokumentasi non-coding (sandbox/offline)
- Perangkat: Belum diuji pada perangkat fisik toko (VAL-04 NOT RUN)
- Data pengujian: Ringkasan observasi anonim; 0 PII dipublikasikan

## 4. Hasil pekerjaan

Konsolidasi mencatat 114 ID bukti OBS (108 terpetakan, 6 belum terpetakan langsung, OBS2-063 referensi eksternal), 86 temuan (F01..F86), 44 notulensi (NOT), 30 kebutuhan tambahan (ADD-001..030), 25 aturan bisnis (BIZ-01..25), dan 27 ketidakpastian (U-01..27). Angka tersebut adalah hitungan register terdokumentasi, bukan jumlah foto unik atau bukti transaksi operasional.

### Hasil pengujian

| Skenario / aspek | Hasil diharapkan | Hasil aktual | Status |
|---|---|---|---|
| V2-TASK-002: Persiapan izin, checklist & bukti | Checklist kosong dan protokol anonimasi siap | 69 butir cek dan 30 pertanyaan tersusun tanpa PII; izin tertulis lapangan belum final | PARTIAL |
| V2-TASK-003: Validasi topologi, role & perangkat | Inventaris perangkat (VAL-04) & BIZ-20/21/24 sah | BIZ-21 baru lisan (David 14 Des); model perangkat VAL-04 belum teruji | NOT RUN |
| V2-TASK-004: Validasi satuan, harga, penerimaan & opname | Contoh tersamarkan & BIZ-01..08, 10, 11 sah | Contoh konsep tercatat; ketidakpastian pembulatan & SOP tertulis menunggu | NOT RUN |
| V2-TASK-005: Validasi pembayaran, member & setoran | SOP QRIS/EDC, kredit & setoran (BIZ-09, 12..17, 25) | Kredit Hari-1, QRIS BRI & kas laci berstatus REPORTED; SOP tertulis belum ada | NOT RUN |
| V2-TASK-006: Validasi ekspor, laporan & cutover | Sampel RitelTeam (VAL-03) & BIZ-18, 19, 22, 23 sah | Akhir langganan 31 Des 2026 REPORTED; sampel ekspor VAL-03 belum tersedia | NOT RUN |

## 5. Bukti pendukung

| No. | Bukti | Keterangan |
|---|---|---|
| 1 | docs/planning/v2/baseline/OBSERVATION-RESULTS.md (v0.1.1) | Register 114 OBS, 86 F, 44 NOT, 30 ADD, 25 BIZ, 27 U (foto asli EXTERNAL). |
| 2 | docs/planning/v2/drafts/OBSERVATION-CHECKLIST.md (v0.2.1-DRAFT) | 69 butir cek A-01..I-05, 30 pertanyaan, dan 6 OBS belum terpetakan. |
| 3 | docs/planning/v2/drafts/TRACEABILITY-AUDIT.md (v0.1.0-DRAFT) | Validasi keterlacakan OBS dan pemisahan bukti historis vs NOT RUN. |

## 6. Temuan dan kendala

1. Foto lapangan asli tidak berada di repository (EXTERNAL) dan PII member wajib tetap disamarkan.
2. Seluruh 14 BIZ + 8 VAL hari-1, BIZ-21 (SYSTEM_ADMIN baru lisan), dan 8 fakta 14 Des 2026 (REPORTED) belum disahkan tertulis pengelola.
3. Sampel ekspor RitelTeam (VAL-03) dan model perangkat fisik (VAL-04) belum tersedia, sementara langganan RitelTeam dilaporkan berakhir 31 Desember 2026.

## 7. Kesimpulan dan tindak lanjut

**Kesimpulan**

V2-WP-002 berstatus PARTIAL / REVIEW karena baru persiapan checklist (V2-TASK-002) dan konsolidasi teks (A-01) yang selesai; V2-TASK-003..006 belum tervalidasi tertulis dan belum boleh ditandai DONE.

**Tindak lanjut**

David dan Naazmi menindaklanjuti verifikasi tertulis pengelola sebelum membuka gate implementasi dan migrasi.

**Verifikasi manusia**

1. Ambil sampel ekspor RitelTeam tersamarkan (VAL-03) — PIC: David.
2. Sahkan tertulis SOP kredit Hari-1, QRIS BRI, kas keluar laci, dan struk setoran — PIC: David & Pengelola.
3. Sahkan tertulis BIZ-21 (SYSTEM_ADMIN) dan aturan pembulatan pajak 11% — PIC: David & Pengelola.
4. Catat model dan uji fisik PC kasir, scanner, printer thermal, cash drawer (VAL-04) — PIC: Naazmi & Rahmat.
5. Tetapkan tertulis keputusan retur/void dan pembelian tempo (V2-WP-050, 054, 055) — PIC: David & Pengelola.
````

## 9. Revision History

| Versi | Tanggal | Penulis | Ringkasan Perubahan |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | `2026-12-14` | AI Agent (Batch D Analyst) | Penyusunan awal `V2-WP-002-OBSERVATION-REPORT.md` mengikuti `docs/templates/NON-CODING-REPORT.md` + blok Markdown mentah siap salin untuk Google Docs. |
