# WORK-PACKAGE-CONSOLIDATION — SAM Mart POS V2

> **Draf paket `C-01` — bukan dokumen aktif.** Dokumen ini mengonsolidasikan seluruh paket pekerjaan (`52` WP repository + `4` kandidat tracker `V2-WP-053..056` + `4` usulan kandidat baru `V2-WP-057..060`), `200` subtask historis (`V2-TASK-001..200`), `41` task MVP (`TASK-001..041`), `201 INV`, `124` gap (`107` historis + `16` `GAP-V2` + `GAP-V2-017`), dan `30 ADD` berdasarkan hasil Batch B (`B-01`–`B-13`) yang telah di-merge ke `master` (`959babe`). **`docs/product/TASKS.md` (`v0.4.0`) dan tracker eksternal `HAHAHA` tidak diubah.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Work Package Consolidation & Candidate TASKS Crosswalk — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.1.0-DRAFT` |
| Status | `DRAFT` — menunggu review koordinator sebelum `C-02` |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & seluruh tim (`Syafroni`, `Rahmat`, `Naazmi`) |
| Paket | `C-01` — Master Prompt Library v2.0; prasyarat `B-01`–`B-13` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/WORK-PACKAGE-CONSOLIDATION.md` |
| Baseline HEAD | `959babe8a258fed7b1a849cfd60b0b8f6d03815b` (`master` == `origin/master`; branch kerja `docs/c-01-wp-consolidation`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` perubahan kode antara `09d990f` dan `959babe`) |
| Prasyarat | `B-01`–`B-13` (merged via PR #64 ke `master` `959babe`), `A-01`–`A-04` (`docs/planning/v2/baseline/`) |

## 2. Input Snapshot

| Sumber | Versi / SHA | Status Akses & Catatan |
| --- | --- | --- |
| [`TASKS.md`](../../../product/TASKS.md) (aktif) | `v0.4.0` (`959babe`) | Dibaca penuh: `52` WP (`V2-WP-001..052`), `200` `V2-TASK-001..200`, `41` `TASK-001..041`. |
| [`TASKS.md`](TASKS.md) (draf B-10) | `0.5.0-DRAFT` (`959babe`) | Dibaca penuh: `56` baris (`V2-WP-001..056`) + `4` `CAND-WP-*`. |
| Draf `B-01`–`B-13` | `959babe` (PR #64 merged) | Tersedia penuh di `docs/planning/v2/drafts/` (termasuk revisi `GAP-V2-003/006/009/011/015/017`). |
| [`PROGRESS.md`](../../../../PROGRESS.md) | `v0.4.0` (`487839e`) | Dibaca penuh: `V2-WP-001` PR #60, `V2-WP-002` pending laporan/validasi, `V2-WP-003` `REVIEW` historis. |
| Tracker `HAHAHA` (eksternal) | — | **`NOT VERIFIED` live** di sesi lokal ini; baseline `56` WP (`V2-WP-053..056`) dipertahankan dari laporan koordinator & `A-03` §30. |

*Catatan konteks koordinator (14 Des 2026, status `REPORTED` — belum pengesahan tertulis pengelola):* langganan RitelTeam berakhir **31 Des 2026** tanpa perpanjangan; `SYSTEM_ADMIN` disetujui lisan oleh pengelola menurut laporan `David` (tertulis `BIZ-21` masih menunggu); kredit member Hari-1, pembelian tempo + peringatan jatuh tempo admin, HP kasir cek QRIS BRI, pajak `11%`, kas keluar dari laci, backup Drive otomatis, dan monitoring `read-only` penuh *offline*.

## 3. Historical WP Inventory

Audit terhadap `docs/product/TASKS.md` `v0.4.0` membuktikan:
- **Jumlah & Keunikan:** Tepat **`52` WP (`V2-WP-001`..`V2-WP-052`)**, **`0` duplikat**, **`0` ID hilang**.
- **Status Sah yang Dipertahankan (tanpa reset diam-diam):**
  - `V2-WP-001`: Dilaporkan selesai melalui PR #60 (`d9db43b`/`b05cae6`); masih memerlukan file laporan formal di `docs/laporan/` (`PRESERVE` / verifikasi artefak).
  - `V2-WP-002`: Observasi `A-01` selesai, checklist `B-11` selesai draf, namun `V2-TASK-003..006` masih `BLOCKED`/`PENDING VALIDATION` dan laporan formal `docs/laporan/V2-WP-002.md` belum selesai (`VERIFY`).
  - `V2-WP-003`: Dilaporkan dalam `REVIEW`; bukti uji fisik/sandbox `task-033` dan laporan formal menunggu verifikasi (`VERIFY`).
  - `V2-WP-004`..`V2-WP-052`: Belum ada laporan penyelesaian di `docs/laporan/`; berstatus `NOT STARTED` / `UNKNOWN` pada `master`.

## 4. 52 vs Tracker Reconciliation

Rekonsiliasi dilakukan berdasarkan **ID** (bukan nomor urut/judul), serta memisahkan **paket planning (`Batch H/A/B/C/D`)** dari **implementation WP** agar `23` prompt planning tidak dihitung sebagai fitur produk:
- **`V2-WP-001`..`V2-WP-052` (`52` WP):** Identik antara repository `TASKS.md` `v0.4.0` dan baseline tracker `HAHAHA`.
- **`V2-WP-053` (Pengamanan penutupan aplikasi / Close Guard):** Kandidat tracker yang **diterima sebagai prioritas wajib Hari-1 (`FIX`)** karena menutup cacat kritis `GAP-V2-004` (`DR-V2-006`, `FR-109`).
- **`V2-WP-054` (Evaluasi konsinyasi) & `V2-WP-055` (Evaluasi pembelian tempo & utang supplier):** Tetap berstatus **`DECIDE` / `DEFER` (evaluasi saja, DILARANG coding otomatis)** sampai `BIZ-10`/`U-09` & permintaan tempo 14 Des 2026 disahkan tertulis pengelola (`DR-V2-014`, `GAP-V2-009`).
- **`V2-WP-056` (Evaluasi akses tulis Manajer):** **`DEFER` / DITAHAN** sesuai `CT-04` mutlak read-only (`DR-V2-021`).

## 5. Subtask Preservation

Seluruh **`200` subtask (`V2-TASK-001`..`V2-TASK-200`)** dan **`41` task MVP (`TASK-001`..`TASK-041`)** dari `docs/product/TASKS.md` `v0.4.0` dipertahankan utuh tanpa penghapusan maupun penomoran ulang:
- `V2-TASK-001` → `V2-WP-001`; `V2-TASK-002..006` → `V2-WP-002` (`V2-TASK-002` `REVIEW`, `003..006` `BLOCKED`/`PENDING VALIDATION`); `V2-TASK-007..010` → `V2-WP-003`; `V2-TASK-011..200` → terpetakan ke `V2-WP-004`..`V2-WP-052` sesuai `v0.4.0` §4–§5.
- Sebelum integrasi final ke `docs/product/TASKS.md`, seluruh rincian `52` kartu WP dan tabel `200` subtask dari `v0.4.0` wajib digabungkan penuh (`B-10` §18.1).

## 6. WP Disposition Register

Disposisi eksplisit seluruh **`56` WP (`V2-WP-001`..`V2-WP-056`)** tanpa menghilangkan ID asli:

| WP ID | Judul Ringkas | Fase | Kategori | Disposisi | Readiness | PIC / Reviewer | Alasan & Cakupan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `V2-WP-001` | Rekonsiliasi baseline dokumen & tracker | `PH-00` | `noncoding` | `PRESERVE` | `READY` | David / Naazmi | Selesai via PR #60; lengkapi laporan `docs/laporan/` |
| `V2-WP-002` | Persiapan & pelaksanaan validasi lapangan | `PH-00` | `noncoding` | `VERIFY` | `CONDITIONAL` | David / Naazmi | Tuntaskan `V2-TASK-003..006` & laporan `V2-WP-002.md` |
| `V2-WP-003` | Audit HEAD, regresi sandbox & startup offline | `PH-01` | `mixed` | `VERIFY` | `CONDITIONAL` | Naazmi / Rahmat | Verifikasi bukti `REVIEW` & jalankan `task-033` |
| `V2-WP-004` | Regresi keamanan lokal & audit aktivitas | `PH-01` | `coding` | `VERIFY` / `EXTEND` | `CONDITIONAL` | Rahmat / Naazmi | Cakup `GAP-V2-015`, `CF-05`, `CF-13`, `NFR-03` |
| `V2-WP-005` | Regresi backup, restore & pemulihan operasional | `PH-01` | `mixed` | `EXTEND` | `CONDITIONAL` | Naazmi / Rahmat | Tutup `GAP-V2-017` (11→tabel V2) & restore §11.5 |
| `V2-WP-006` | Reproduksi & remediasi publikasi Excel lokal | `PH-01` | `coding` | `FIX` | `CONDITIONAL` | Rahmat / Naazmi | Tutup TOCTOU `GAP-083` (`DR-V2-007`) |
| `V2-WP-007` | Audit & stabilisasi antrean Sheets existing | `PH-01` | `coding` | `FIX` / `EXTEND` | `CONDITIONAL` | Rahmat / Naazmi | Tutup `GAP-V2-011` (`sync_outbox` + dead-letter) |
| `V2-WP-008` | Regresi katalog, supplier & ledger existing | `PH-03` | `coding` | `PRESERVE` / `TEST` | `READY` | Naazmi / Rahmat | Baseline aman; gabung optimasi di `V2-WP-057` |
| `V2-WP-009` | Regresi alur kasir existing & fokus scanner | `PH-01` | `coding` | `PRESERVE` / `FIX` | `READY` | Naazmi / Syafroni | Tambah regression test mitigasi `GAP-V2-001` |
| `V2-WP-010` | Review scope rilis & keputusan arsitektur | `PH-02` | `noncoding` | `DECIDE` | `CONDITIONAL` | David / Naazmi | Ikat hasil Batch B & keputusan tertulis pengelola |
| `V2-WP-011` | Kontrak katalog, biaya, supplier, stok & migrasi | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | David / Rahmat | Kunci kontrak sebelum coding domain barang/stok |
| `V2-WP-012` | Kontrak checkout, alokasi, piutang & keuangan | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | David / Rahmat | Kunci `DR-V2-005` (`1:N`) & aturan keuangan |
| `V2-WP-013` | Kontrak RBAC, ownership & approval | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | David / Rahmat | Kunci matriks 4 role (`BIZ-21/24`) & `SYSTEM_ADMIN` |
| `V2-WP-014` | Kontrak dataset & akses monitoring | `PH-02` | `noncoding` | `DOCUMENT` / `DECIDE` | `CONDITIONAL` | Rahmat / David | Kunci `CT-04` read-only & batas telemetri `CT-06` |
| `V2-WP-015` | Migrasi role & guard backend | `PH-02` | `coding` | `IMPLEMENT` / `EXTEND` | `BLOCKED` | Rahmat / David | Rebuild `users` aman via runner `migrate.ts` |
| `V2-WP-016` | Navigasi role, akun & workspace Kru Stok | `PH-02` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-015` & `BIZ-21/24` |
| `V2-WP-017` | Domain multi-satuan, barcode, paket & varian | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tergantung `V2-WP-011` & `BIZ-01..03` |
| `V2-WP-018` | Admin barang: satuan, barcode, paket & varian | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-017` |
| `V2-WP-019` | Domain HPP, pajak, harga, approval & diskon | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tutup `GAP-V2-001` backend pricing engine |
| `V2-WP-020` | Admin harga, rekomendasi & diskon | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-019` |
| `V2-WP-021` | Supplier: penawaran & histori harga backend | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tutup `GAP-V2-008` (supplier FK & rename route) |
| `V2-WP-022` | Admin supplier: penawaran, histori & notifikasi | `PH-03` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-021` |
| `V2-WP-023` | Domain penerimaan & faktur pembelian | `PH-04` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tutup `GAP-V2-009` dasar (`unit_cost_rp`, faktur) |
| `V2-WP-024` | Admin/Kru Stok: penerimaan & faktur | `PH-04` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-023` & `FR-087` durable draft |
| `V2-WP-025` | Domain batch, expiry & stock opname | `PH-04` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tergantung `BIZ-11` (opname & watermark) |
| `V2-WP-026` | Admin/Kru Stok: batch, opname & expiry | `PH-04` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-025` |
| `V2-WP-027` | Checkout backend: satuan, diskon, EDC & split | `PH-05` | `coding` | `FIX` / `EXTEND` | `BLOCKED` | Rahmat / David | Tutup `GAP-V2-003` (`1:N` `payments`) & `GAP-V2-001` |
| `V2-WP-028` | Kasir: keranjang multi-satuan & metode bayar | `PH-05` | `coding` | `FIX` / `EXTEND` | `BLOCKED` | Syafroni / Naazmi | Tutup `GAP-V2-014` draft keranjang & `GAP-V2-001` |
| `V2-WP-029` | Identitas toko, struk & riwayat | `PH-05` | `coding` | `EXTEND` | `CONDITIONAL` | Syafroni / Rahmat | Tutup `GAP-V2-013` & `VAL-04` |
| `V2-WP-030` | Domain master member & identifikasi | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Menunggu SOP tertulis `VAL-02`, `BIZ-12` |
| `V2-WP-031` | Admin/Kasir: master & lookup member | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-030` |
| `V2-WP-032` | Domain alokasi bulanan & checkout | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tergantung `BIZ-13/14/16` |
| `V2-WP-033` | Domain kredit, piutang, pelunasan & tagihan | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tergantung `BIZ-12/15/16` & info kredit Hari-1 |
| `V2-WP-034` | Admin/Kasir: alokasi, kredit, pelunasan & tagihan | `PH-06` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-032`, `033` |
| `V2-WP-035` | Domain kas masuk/keluar, supplier payment | `PH-07` | `coding` | `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tergantung `BIZ-09` (kas keluar dari laci) |
| `V2-WP-036` | Admin/Kasir: operasional kas & approval | `PH-07` | `coding` | `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-035` |
| `V2-WP-037` | Domain modal, rekap, selisih, setoran & closing | `PH-07` | `coding` | `EXTEND` | `BLOCKED` | Rahmat / David | Tergantung `BIZ-17`, `VAL-05`, `1:N` `payments` |
| `V2-WP-038` | Kasir: shift, rekonsiliasi & struk setoran | `PH-07` | `coding` | `EXTEND` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-037` |
| `V2-WP-039` | Regresi dashboard & laporan existing | `PH-08` | `coding` | `PRESERVE` / `TEST` | `READY` | Naazmi / Syafroni | Independen aman; jaga laporan existing |
| `V2-WP-040` | Dataset laporan desktop lintas domain | `PH-08` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Rahmat / David | Tutup `GAP-V2-010` (`audit_log` & >100 sale) |
| `V2-WP-041` | Dashboard & laporan desktop Admin | `PH-08` | `coding` | `EXTEND` / `IMPLEMENT` | `BLOCKED` | Syafroni / Naazmi | Tergantung `V2-WP-040` |
| `V2-WP-042` | Sinkronisasi dataset Google Sheets & status lokal | `PH-08` | `coding` | `EXTEND` | `CONDITIONAL` | Rahmat / David | Tergantung `V2-WP-007`, `014` |
| `V2-WP-043` | Konfigurasi Looker Studio Manajer & Owner | `PH-08` | `noncoding` | `IMPLEMENT` / `OPERATE` | `BLOCKED` | Naazmi / Rahmat | Tergantung `V2-WP-014`, `042`, `CT-04` |
| `V2-WP-044` | Evaluasi integrasi opsional Telegram & Drive | `PH-08` | `noncoding` | `DEFER` | `DEFERRED` | David / Rahmat | `FR-073`, `FR-074` (info 14 Des evaluasi terpisah) |
| `V2-WP-045` | Konfigurasi printer & uji perangkat toko/installer | `PH-09` | `mixed` | `TEST` / `OPERATE` | `BLOCKED` | Naazmi / Syafroni | Tutup `GAP-V2-007` manual & uji fisik `VAL-04` |
| `V2-WP-046` | Staging, mapping & rekonsiliasi migrasi RitelTeam | `PH-09` | `mixed` | `IMPLEMENT` | `BLOCKED` | David / Rahmat | Tergantung sampel ekspor `VAL-03` & `BIZ-18` |
| `V2-WP-047` | Rehearsal migrasi & rollback | `PH-09` | `mixed` | `TEST` / `OPERATE` | `BLOCKED` | Rahmat / Naazmi | Tergantung `V2-WP-005`, `046`, `BIZ-19` |
| `V2-WP-048` | Regresi kandidat rilis & UAT teknis | `PH-09` | `mixed` | `TEST` | `BLOCKED` | Naazmi / Rahmat | Gerbang `REL-24` sebelum pilot |
| `V2-WP-049` | Pelatihan operator, UAT pengelola & GO/NO-GO | `PH-09` | `noncoding` | `OPERATE` | `BLOCKED` | David / Naazmi | Gerbang `REL-25` & persetujuan `BIZ-23` |
| `V2-WP-050` | Evaluasi retur, void, refund & dashboard custom | `PH-10` | `noncoding` | `DEFER` | `DEFERRED` | David / Rahmat | `FR-050`, `VAL-02`, `BR-19` |
| `V2-WP-051` | Runbook dukungan & triage pascarilis | `PH-10` | `noncoding` | `DOCUMENT` / `OPERATE` | `READY` | Naazmi / David | Selaraskan dengan §11.5 (`FR-110`) |
| `V2-WP-052` | Evaluasi penggunaan & optimasi pascarilis | `PH-10` | `noncoding` | `DEFER` | `DEFERRED` | David / Naazmi | Pascarilis (`V2-WP-049`, `051`) |
| `V2-WP-053` | Pengamanan penutupan aplikasi (Close Guard) | `PH-01` | `coding` | `FIX` | `CONDITIONAL` | Syafroni & Rahmat / David | Wajib Hari-1: tutup `GAP-V2-004` (`DR-V2-006`) |
| `V2-WP-054` | Evaluasi konsinyasi | `PH-04` | `noncoding` | `DECIDE` / `DEFER` | `BLOCKED` | David / Pengelola | **Evaluasi saja**, tidak otomatis coding (`DR-V2-014`) |
| `V2-WP-055` | Evaluasi pembelian tempo & utang supplier | `PH-04` | `noncoding` | `DECIDE` / `DEFER` | `BLOCKED` | David / Pengelola | **Evaluasi saja**, tidak otomatis coding (`U-09`) |
| `V2-WP-056` | Evaluasi akses tulis Manajer | `PH-08` | `noncoding` | `DECIDE` / `DEFER` | `BLOCKED` | David / Pengelola | **DITAHAN** (`CT-04` mutlak read-only) |

## 7. New Candidate Work

Empat kandidat baru dari `B-10` §5 diperiksa terhadap namespace `V2-WP-001..056` (`0` benturan) dan diusulkan memakai ID stabil **`PROPOSED`** berikut (menunggu persetujuan koordinator sebelum menjadi ID final):

| ID Usulan (`PROPOSED`) | Alias B-10 | Cakupan & Sumber | Disposisi | Target Gate | PIC / Reviewer |
| --- | --- | --- | --- | --- | --- |
| `V2-WP-057` | `CAND-WP-PERF-50K` | `GAP-V2-002`, `NFR-09`, `DR-V2-008`: FTS5/prefix index, *keyset pagination* >100 sale, benchmark 100k SKU / 5M baris | `EXTEND` / `TEST` | `M-PROD-MIG` | Rahmat, Syafroni / Naazmi |
| `V2-WP-058` | `CAND-WP-SYSADMIN-REC` | `GAP-V2-005`, `FR-077`, `FR-108`, `ADD-010/017/018/026`, §11.5: akses pemulihan minimum `SYSTEM_ADMIN`, Health lokal, & `emergency_recovery_tokens` | `IMPLEMENT` | `M-PROD-CORE` | Rahmat, David / Naazmi |
| `V2-WP-059` | `CAND-WP-BCP-DRP` | `GAP-V2-012`, `FR-107`, `FR-110`, `NFR-13`, `ADD-024/025/029/030`, §11.5: restore operasional, SOP BCP/DRP, drill restore, & teknisi cadangan | `DOCUMENT` / `OPERATE` | `M-PROD-GO` | David, Naazmi / Rahmat |
| `V2-WP-060` | `CAND-WP-DCC` | `GAP-V2-006`, `ADD-021/023`, `DR-V2-022`: Developer Control Center Rp0, Support Bundle penuh (`INV-DOM20-003`), & updater | `DEFER` | `M-COMM` | David, Rahmat / Naazmi |

## 8. Critical Defect Coverage

Remediasi cacat kritis dipisahkan tegas dari penambahan fitur baru:
- **`GAP-V2-001` (Harga/Promo UI vs Backend — `CRITICAL`):** `V2-WP-009` (mitigasi UI & regression test untuk `M-DEMO`) + `V2-WP-019`/`027`/`028` (pricing engine backend untuk `M-PROD-CORE`).
- **`GAP-V2-004` (Close Guard & Graceful Shutdown — `CRITICAL`):** `V2-WP-053` (IPC `before-quit` guard, graceful `node:http` shutdown, uji kill/power-off).
- **`GAP-V2-012` (BCP/DRP & Pemulihan §11.5 — `CRITICAL`):** `V2-WP-005` + `V2-WP-058` + `V2-WP-059` (drill restore, emergency recovery, teknisi cadangan).
- **`GAP-083` (Excel Sync Race Condition — `HIGH`):** `V2-WP-006` (tulis atomik aman & uji file terkunci).

## 9. 201 INV and GAP Crosswalk

- **Cakupan `201 INV` (`DOM-01`..`DOM-20`):** `19` `IMPLEMENTED VERIFIED` dipertahankan lewat `V2-WP-003/008/009/039`; `67` `PARTIAL` + `8` `CONFLICT` + `102` `NOT IMPLEMENTED CONFIRMED` + `2` `PLANNED` + `2` `UNKNOWN` + `1` `NOT APPLICABLE` dipetakan ke `V2-WP-004..060` atau ditandai `DEFERRED`/`FUTURE` (`GAP-V2-016A/B`, `V2-WP-044/050/052/060`) tanpa membuat `201` task.
- **Cakupan `124` Gap (`107` historis `GAP-001..107` + `16` `GAP-V2-001..016` [dengan `016A`/`016B`] + `GAP-V2-017`):**
  - `GAP-V2-001` → `V2-WP-009/019/027/028`; `GAP-V2-002` → `V2-WP-057/040`; `GAP-V2-003` → `V2-WP-027/037/040`; `GAP-V2-004` → `V2-WP-053`; `GAP-V2-005` → `V2-WP-015/058`; `GAP-V2-006` → `V2-WP-060`; `GAP-V2-007` → `V2-WP-045/060`; `GAP-V2-008` → `V2-WP-021/046`; `GAP-V2-009` → `V2-WP-023/040/054/055`; `GAP-V2-010` → `V2-WP-040/041`; `GAP-V2-011` → `V2-WP-007/042`; `GAP-V2-012` → `V2-WP-059`; `GAP-V2-013` → `V2-WP-029`; `GAP-V2-014` → `V2-WP-024/028`; `GAP-V2-015` → `V2-WP-004/015`; `GAP-V2-016A` → `V2-WP-040/052`; `GAP-V2-016B` → `DEFERRED (FUTURE)`; `GAP-V2-017` → `V2-WP-005`.
  - `12` gap historis `VERIFIED BASELINE` (`GAP-008/009/010/020/021/035/040/043/044/069/081/085`) → dijaga di `V2-WP-008/009/039`; `GAP-083` → `V2-WP-006`; `94` gap historis `PARTIAL`/`CONFLICT`/`MISSING` sisanya terdistribusi ke `V2-WP-004..060` sesuai `TASKS.md` `v0.4.0` §8.

## 10. ADD Coverage

Seluruh **`30` `ADD-001`..`ADD-030`** dipetakan ke WP & gate terkait:

| ADD ID | Pemetaan WP | Gate | ADD ID | Pemetaan WP | Gate |
| --- | --- | --- | --- | --- | --- |
| `ADD-001` | `V2-WP-024`, `028` (`DR-V2-025`) | `M-PROD-CORE` | `ADD-016` | `V2-WP-045`, `060` (`DR-V2-023`) | `M-COMM` |
| `ADD-002` | `V2-WP-024`, `028` | `M-PROD-CORE` | `ADD-017` | `V2-WP-015`, `058` (`SYSTEM_ADMIN`) | `M-PROD-CORE` |
| `ADD-003` | `V2-WP-024`, `028` | `M-PROD-CORE` | `ADD-018` | `V2-WP-058` (Health lokal) | `M-PROD-CORE` |
| `ADD-004` | `V2-WP-028`, `045` | `M-PROD-CORE` | `ADD-019` | `V2-WP-052` (`feature_flags`) | `Post-Launch` |
| `ADD-005` | `V2-WP-027`, `040` | `M-PROD-CORE` | `ADD-020` | `V2-WP-057`, `040` | `M-PROD-MIG` |
| `ADD-006` | `V2-WP-057` (`50k` SKU) | `M-PROD-MIG` | `ADD-021` | `V2-WP-060` (Support Bundle penuh) | `M-COMM` |
| `ADD-007` | `V2-WP-046`, `047` | `M-PROD-MIG` | `ADD-022` | `V2-WP-058` (diagnostik dasar) | `M-PROD-CORE` |
| `ADD-008` | `V2-WP-045`, `060` | `M-COMM` | `ADD-023` | `V2-WP-060` (`DCC`) | `M-COMM` |
| `ADD-009` | `V2-WP-048`, `049` | `M-PROD-GO` | `ADD-024` | `V2-WP-005`, `059` | `M-PROD-GO` |
| `ADD-010` | `V2-WP-058` | `M-PROD-CORE` | `ADD-025` | `V2-WP-005`, `059` | `M-PROD-GO` |
| `ADD-011` | `V2-WP-028` (shortcut) | `M-PROD-CORE` | `ADD-026` | `V2-WP-058` (recovery darurat §11.5) | `M-PROD-CORE` |
| `ADD-012` | `V2-WP-029`, `045` | `M-PROD-GO` | `ADD-027` | `V2-WP-048`, `049` | `M-PROD-GO` |
| `ADD-013` | `V2-WP-029`, `045` | `M-PROD-GO` | `ADD-028` | `V2-WP-049` | `M-PROD-GO` |
| `ADD-014` | `V2-WP-045` (`VAL-04`) | `M-PROD-GO` | `ADD-029` | `V2-WP-051`, `059` | `M-PROD-GO` |
| `ADD-015` | `V2-WP-003`, `048` | `M-PROD-GO` | `ADD-030` | `V2-WP-051`, `059` | `M-PROD-GO` |

## 11. Decision and Activation Gates

- **Blokir Hari-1 (`14 BIZ + 8 VAL`):** Wajib disahkan tertulis oleh pengelola UMRI sebelum `V2-WP-015..049` berstatus `READY` coding/cutover.
- **Pemulihan Produksi (§11.5):** `V2-WP-058` (recovery darurat & akses minimum `SYSTEM_ADMIN`), `V2-WP-005` (restore V2), dan `V2-WP-059` (BCP/DRP & teknisi cadangan) **wajib lulus sebelum `M-PROD-GO`**.
- **Evaluasi Tertahan:** `V2-WP-054`, `V2-WP-055`, dan `V2-WP-056` tetap `BLOCKED`/`DECIDE` (tidak boleh masuk implementasi otomatis).

## 12. Candidate WP Contracts

Standar **16 field kontrak** (`B-10` §6) ditetapkan sebagai syarat wajib sebelum WP apa pun berpindah ke `IN PROGRESS`. Ringkasan kontrak lengkap untuk paket kritis, evaluasi, dan usulan baru:

| WP ID | Objective & Scope | Exclusions | Source IDs | PIC / Reviewer | Readiness / Status | Pri / Release | Deps | AC & Pengujian Wajib | Output & Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `V2-WP-006` | Tutup TOCTOU Excel sync (`excelSync.ts`) | Tidak ubah schema SQLite | `GAP-083`, `DR-V2-007` | Rahmat / Naazmi | `CONDITIONAL` / `NOT STARTED` | `P0` / `M-DEMO` & `M-PROD` | `V2-WP-003` | Uji tulis paralel & file terkunci Excel (`excelSync.test.ts`) | PR + `V2-WP-006.md`; blocker: `—` |
| `V2-WP-007` | Antrean `sync_outbox` + dead-letter & rotasi log | Tidak ubah UI kasir | `GAP-V2-011`, `DR-V2-030` | Rahmat / Naazmi | `CONDITIONAL` / `NOT STARTED` | `P0` / `M-PROD-CORE` | `V2-WP-003` | Error permanen masuk `QUARANTINED`, baris valid lanjut (`sheetsSync.test.ts`) | PR + `V2-WP-007.md` |
| `V2-WP-009` | Regresi kasir + regression test `GAP-V2-001` | Tidak bangun pricing V2 penuh | `GAP-V2-001`, `DR-V2-004` | Naazmi / Syafroni | `READY` / `NOT STARTED` | `P0` / `M-DEMO` | `—` | Total UI == `prepare`/`commit` backend (regression test wajib `REV-A04-08`) | PR + `V2-WP-009.md` |
| `V2-WP-027` | Checkout backend: refaktor `1:N` `payments`, diskon, & nontunai | Tidak buka split bill | `GAP-V2-001/003`, `DR-V2-005` | Rahmat / David | `BLOCKED` / `NOT STARTED` | `P0` / `M-PROD-CORE` | `V2-WP-009/012/017/019` | `SUM(payments) == sales.total_rp`, `0` query `LIMIT 1` | PR + `V2-WP-027.md`; blocker: `BIZ-07/25` |
| `V2-WP-053` | Close guard `before-quit` & graceful shutdown | Tidak ubah skema produk | `GAP-V2-004`, `DR-V2-006`, `FR-109` | Syafroni & Rahmat / David | `CONDITIONAL` / `NOT STARTED` | `P0` / `M-PROD-CORE` | `V2-WP-003` | Tutup paksa saat `PREPARED`/sync ditahan; uji kill/power-off | PR + `V2-WP-053.md` |
| `V2-WP-054..056` | Evaluasi konsinyasi (`054`), tempo (`055`), & tolak tulis Manajer (`056`) | **DILARANG coding** tanpa izin | `DR-V2-014/021`, `CT-04` | David / Pengelola | `BLOCKED` / `NOT STARTED` | `P1` / `EVALUATION` | `BIZ-10`, `U-09`, `CT-04` | Dokumen keputusan tertulis pengelola; `056` tetap ditahan | Laporan evaluasi; blocker: `BIZ-10/22` |
| `V2-WP-057` | Optimasi `50k` SKU, FTS5, & benchmark `100k` | Tidak ubah aturan harga | `GAP-V2-002`, `NFR-09`, `ADD-006` | Rahmat, Syafroni / Naazmi | `CONDITIONAL` / `NOT STARTED` | `P0` / `M-PROD-MIG` | `V2-WP-008/017` | Scan `<100ms`, nama `<300ms`, halaman `<500ms` pada `100k` SKU | PR + benchmark log |
| `V2-WP-058` | Akses minimum `SYSTEM_ADMIN`, Health lokal, & `emergency_recovery_tokens` | Tidak ada backdoor/ubah uang | `GAP-V2-005`, `FR-077/108`, §11.5 | Rahmat, David / Naazmi | `CONDITIONAL` / `NOT STARTED` | `P0` / `M-PROD-CORE` | `V2-WP-013/015` | Uji lockout admin + `AUTH-V2-18/19` (`403` tulis bisnis) | PR + `V2-WP-058.md`; blocker: `BIZ-21` tertulis |
| `V2-WP-059` | Restore operasional, BCP/DRP, drill, & teknisi cadangan | Tidak ubah fitur kasir | `GAP-V2-012`, `FR-107/110`, §11.5 | David, Naazmi / Rahmat | `BLOCKED` / `NOT STARTED` | `P0` / `M-PROD-GO` | `V2-WP-005` | Berita acara drill restore & tanda tangan teknisi cadangan | Dokumen BCP + berita acara drill |
| `V2-WP-060` | DCC Rp0, Support Bundle penuh, & updater | Tidak menghambat `M-PROD-GO` | `GAP-V2-006`, `ADD-021/023` | David, Rahmat / Naazmi | `DEFERRED` / `NOT STARTED` | `P2` / `M-COMM` | `V2-WP-058` | Audit ToS `Rp0` & redaksi PII/secret Support Bundle | Proposal teknis + PR |

*(Kontrak 16 field lengkap untuk `V2-WP-001..052` lainnya mengacu pada kartu `docs/product/TASKS.md` `v0.4.0` §4 yang wajib digabungkan saat integrasi.)*

## 13. Before/After Diff

| Dimensi | Baseline (`TASKS.md` `v0.4.0`) | Kandidat `C-01` | Perubahan |
| --- | ---: | ---: | --- |
| WP Repository | `52` | `52` | `0` dihapus (`PRESERVE`: `4`, `VERIFY`: `3`, `FIX`: `5`, `EXTEND`: `10`, `IMPLEMENT`: `22`, `DECIDE`: `1`, `DOCUMENT`: `5`, `TEST`/`OPERATE`/`DEFER` sisanya) |
| Kandidat Tracker `HAHAHA` | `0` (di repo) / `4` (laporan) | `4` (`V2-WP-053..056`) | `+1` wajib Hari-1 (`V2-WP-053`), `+3` evaluasi tertahan (`V2-WP-054..056`) |
| Usulan Baru (`PROPOSED`) | `0` | `4` (`V2-WP-057..060`) | Menutup `GAP-V2-002`, `005`/§11.5, `012`/§11.5, dan `006` (`DCC`) |
| **Total Paket Terkonsolidasi** | **`52`** | **`60`** | **`+8` teridentifikasi eksplisit; `0` ID lama hilang** |

## 14. Candidate TASKS Draft

Kandidat struktur `TASKS.md` final disiapkan untuk integrasi setelah `C-02` dan `C-03`:
- **Crosswalk Lama → Baru:** `V2-WP-001..052` → `V2-WP-001..052` (1:1 tetap); `V2-WP-053..056` → resmi masuk register (`053` `FIX`, `054..056` `DECIDE`/`DEFER`); `CAND-WP-PERF-50K/SYSADMIN-REC/BCP-DRP/DCC` → diusulkan sebagai `V2-WP-057..060`.

### 14.1 Disposisi Isi `TASKS.md` Aktif `v0.4.0` (§1–§14)

| Bagian `v0.4.0` | Disposisi | Padanan di `C-01` / `B-10` | Alasan |
| --- | --- | --- | --- |
| §1, §2, §3, §8, §9, §10, §12 | **Diganti draf gabungan (`B-10` + `C-01`)** | §2, §4, §6, §9, §11, §12, §15 | Diselaraskan dengan `60` paket, §11.5, Batch H, & `GAP-V2-001..017`. |
| §4 (52 kartu WP) & §5 (`200` subtask) & §7 (`41` MVP) | **Dipertahankan (wajib digabung penuh saat integrasi)** | §3, §5, §12 | Rincian kartu & `200` subtask wajib digabung utuh ke target `TASKS.md`. |
| §6 (DAG), §11 (Tracker), §13 (References), §14 (Revision) | **Dipertahankan / dialihkan ke `C-02..C-05`** | §16, `C-02..C-05` | DAG final ditangani `C-02`, alokasi oleh `C-03`, tracker oleh `C-04/05`. |

*(Ringkasan disposisi `v0.4.0`: `7` bagian **Dipertahankan / dialihkan**, `7` bagian **Diganti draf gabungan**, `0` bagian **Dibuang**.)*

## 15. Unresolved Conflicts

1. **Tekanan Langganan 31 Des 2026 (`REPORTED`) vs Gate Keselamatan:** `David` (14 Des 2026) melaporkan RitelTeam berakhir 31 Des 2026 tanpa perpanjangan, namun `GAP-V2-001/004/012`, `GAP-083`, `14 BIZ + 8 VAL`, `VAL-03/04`, & `REL-01..25` masih terbuka.
2. **`SYSTEM_ADMIN` (`BIZ-21`):** Persetujuan lisan dilaporkan `David` 14 Des 2026, namun belum ada pengesahan tertulis pengelola UMRI.
3. **Evaluasi `V2-WP-054..056` & Tracker `HAHAHA`:** Live spreadsheet `HAHAHA` belum diverifikasi langsung (`NOT VERIFIED`); `V2-WP-054/055` menunggu aturan tertulis tempo/konsinyasi, dan `V2-WP-056` bertentangan dengan `CT-04`.

## 16. Handover to C-02

Paket berikutnya **`C-02` (`DEPENDENCY-AND-PRIORITY.md`)** wajib memakai daftar **`60` paket** (`V2-WP-001..060`) hasil `C-01`, membangun DAG lintas paket, menetapkan *critical path* menuju `M-DEMO` & `M-PROD-GO`, dan mempertahankan status `BLOCKED` pada `V2-WP-054..056`.

## 17. Quality Gate

### 17.1 Acceptance Criteria Paket `C-01`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `C-01-AC-01` | All `52` historical WP, `4` candidate WP & historical subtasks accounted for; live count reconciled if available. | `52` + `4` WP + `200` subtasks tercatat; status live tracker jujur. | §3–§6 memuat `56` baris (`V2-WP-001..056`), §5 menjaga `200` `V2-TASK-*` & `41` `TASK-*`; live tracker ditandai `NOT VERIFIED`. | PASS |
| `C-01-AC-02` | Every `INV`/`gap`/`ADD` has work disposition or explicit justified exclusion/defer. | §9 & §10 memetakan `201 INV`, `124` gap, & `30 ADD`. | §9 memetakan `201 INV` & `107 + 16 + 1` gap; §10 mengenumerasi `30` `ADD-001..030`. | PASS |
| `C-01-AC-03` | No silent status overwrite, duplicated WP ID or lost evidence. | `0` duplikat ID; status `V2-WP-001..003` jujur. | `0` duplikat pada `V2-WP-001..060`; status PR #60 / `V2-WP-002` / `V2-WP-003` dipertahankan di §3. | PASS |
| `C-01-AC-04` | `WP054–056` stay evaluation unless explicit authorization. | `V2-WP-054..056` berstatus `DECIDE`/`DEFER` & `BLOCKED`. | §4, §6, §11, & §12 menegaskan `V2-WP-054..056` bukan implementasi otomatis. | PASS |
| `C-01-AC-05` | Critical gaps have owners, mitigation path and verification requirement. | `GAP-V2-001/004/012` & `GAP-083` punya pemilik, WP, & AC uji. | §8 & §12 memetakan keempat gap kritis beserta pemilik & syarat uji. | PASS |
| `C-01-AC-06` | Candidate total and diff reproducible; `TASKS` and tracker unchanged pending review. | §13 menghitung diff `52 → 56 → 60`; file aktif utuh. | §13 mencatat diff terukur; `docs/product/TASKS.md` `v0.4.0` (`0` diff). | PASS |
| `C-01-AC-07` | Planning `H/B/C/D` not conflated with feature implementation progress. | §4 memisahkan `Batch H/A/B/C/D` dari WP implementasi. | §4 memisahkan tegas `23` prompt planning dari `V2-WP-*`. | PASS |

### 17.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `18` bagian berurutan | Skrip PowerShell | `18` heading `##` berurutan sesuai struktur minimum `C-01` | PASS |
| `QG-02` | Kelengkapan ID & tabel Markdown | Skrip PowerShell | `56` unik `V2-WP-001..056` di §6 + `4` `PROPOSED` `V2-WP-057..060` di §7 + `30` `ADD-001..030` di §10; `14` bagian disposisi `v0.4.0`; `0` mismatch kolom | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah (`docs/product/TASKS.md` `v0.4.0` utuh) | PASS |
| `QG-04` | Data sensitif & uji fiktif | Inspeksi teks & scope | `0` secret/PII; tidak ada perubahan tracker `HAHAHA` | PASS |

## 18. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | 2026-12-14 | Draf awal paket `C-01`: konsolidasi `52` WP repo + `4` kandidat tracker (`V2-WP-053..056`) + `4` usulan baru (`V2-WP-057..060`), pelestarian `200` `V2-TASK-*` & `41` `TASK-*`, crosswalk `201 INV`/`124` gap/`30 ADD`, kontrak 16-field, diff `52→60`, & `C-01-AC-01..07`. | `DRAFT` — menunggu review koordinator |
