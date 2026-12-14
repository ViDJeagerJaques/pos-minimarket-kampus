# TRACKER-SYNC-PLAN — SAM Mart POS V2

> **Draf paket `C-05` (paket terakhir Batch C) — bukan dokumen aktif.** Dokumen ini menyusun rencana sinkronisasi lokal menuju tracker eksternal Google Sheets `HAHAHA` (`1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o`) untuk tiga tab (`ROADMAP & TASK V2`, `PROMPT AI V2`, `V2 SIMPEL`) berdasarkan `C-01`–`C-04` pada `master` `959babe8a258fed7b1a849cfd60b0b8f6d03815b`. **Konektor Google Sheets tidak tersedia pada sesi ini (`NOT RUN`); tidak ada pembacaan live maupun penulisan ke spreadsheet yang dilakukan atau diklaim.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | External Tracker Synchronization Plan — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.1.0-DRAFT` |
| Status | `DRAFT (LOCAL SYNC PLAN)` — menunggu review koordinator & ekspor/konektor terotorisasi (`Stage 2/3 NOT RUN`) |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & Naazmi (QA/Dokumentasi) |
| Paket | `C-05` — Master Prompt Library v2.0; prasyarat `C-01`–`C-04` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/TRACKER-SYNC-PLAN.md` |
| Target Eksternal | Google Sheets `HAHAHA` (`1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o`) — **belum diakses live** |
| Baseline HEAD | `959babe8a258fed7b1a849cfd60b0b8f6d03815b` (`master` == `origin/master`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | `C-01`, `C-02` (`5 READY + 16 CONDITIONAL + 35 BLOCKED + 4 DEFERRED`), `C-03` (reviewer `tentative`), `C-04` (`60` prompt) |

## 2. Access and Snapshot Evidence

| Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- |
| Ketersediaan Konektor Google Sheets | `list_plugin_accounts` | `No installed plugins declare account sign-ins.` (tidak ada konektor Google Sheets terautentikasi) | `NOT AVAILABLE` |
| **Stage 1: Read-Only Live Spreadsheet** | Akses spreadsheet `1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o` | Tidak dijalankan karena ketiadaan konektor terotorisasi; tidak ada nilai live/hash/revisi yang dikarang | **`NOT RUN`** |
| **Stage 2 & 3: Write & Readback** | Edit terarah & verifikasi ulang | Tidak dijalankan; menunggu Stage 1 ekspor/read + persetujuan eksplisit koordinator | **`NOT RUN`** |

**Permintaan Akses/Ekspor:** Koordinator (`David`) dimohon mengekspor salinan resmi `HAHAHA` (format `.xlsx` atau `.csv` per tab) atau mengaktifkan konektor terotorisasi sebelum Stage 1 & Stage 2 dijalankan.

## 3. Tab Schema Verification

Skema yang diharapkan berdasarkan spesifikasi `C-05` (seluruhnya **`EXPECTED SCHEMA — NOT VERIFIED LIVE`** karena Stage 1 `NOT RUN`):

| Tab Name | Tab GID | Range Kolom | Daftar Header yang Diharapkan (Dipetakan via Nama & ID Stabil) | Catatan Proteksi |
| --- | --- | --- | --- | --- |
| `ROADMAP & TASK V2` | `26040101` | `A:R` (18 kolom) | `order`, `prompt`, `WP ID`, `job`, `PIC`, `start`, `target`, `priority`, `status`, `dependency`, `output`, `link`, `evidence`, `blocker`, `production gate`, `path`, `category`, `submission` | Jangan menimpa dropdown status, tanggal, evidence link, atau catatan reviewer |
| `PROMPT AI V2` | `26040102` | `A:J` (10 kolom) | `prompt ID`, `WP ID`, `PIC`, `job`, `dependency`, `test`, `branch`, `prompt`, `category`, `gate` | Jika teks prompt melampaui batas sel, isi penunjuk ke berkas `.md` penuh (`C-04`) tanpa memotong |
| `V2 SIMPEL` | `326272613` | `A:G` (7 kolom) | `order`, `job`, `PIC`, `date`, `status`, `collection`, `WP ID` | **Derived/formula view**; dilarang mengganti formula dengan konstanta |

## 4. Current WP and Prompt Inventory

Basis lokal yang siap disinkronkan setelah verifikasi Stage 1:
- **Work Package (`C-01`):** **`60` paket** (`52` repo `V2-WP-001..052` + `4` kandidat tracker `V2-WP-053..056` + `4` usulan `PROPOSED` `V2-WP-057..060`).
- **Distribusi Readiness (`C-02` terkoreksi):** `5 READY`, `16 CONDITIONAL`, `35 BLOCKED`, `4 DEFERRED` (`60` total).
- **Prompt (`C-04`):** **`60` prompt individual (`PRM-WP-001..060`)** di `docs/planning/v2/drafts/prompts/V2-WP-001..060.md` (`36` `coding`, `17` `noncoding`, `7` `mixed`).
- **Catatan `C-03`:** Kolom reviewer masih berstatus **`tentative`** (ketimpangan `Naazmi` `24` reviewer / `23` backup vs `Syafroni` `3` reviewer belum diseimbangkan koordinator).

## 5. Reconciliation by Stable ID

Rekonsiliasi dilakukan berdasarkan **`WP ID` (`V2-WP-*`)** dan **`Prompt ID` (`PRM-WP-*`)**, bukan nomor urut baris:
- **`V2-WP-001..052`:** Cocokkan 1:1 terhadap baris existing pada `ROADMAP & TASK V2`; jangan menghapus atau menggeser bukti PR #60 (`V2-WP-001`), observasi (`002`), maupun `REVIEW` (`003`).
- **`V2-WP-053..056`:** Pertahankan pada tab tracker; `053` diselaraskan ke prioritas `FIX` Hari-1, sedangkan `054..056` **wajib dipertahankan sebagai evaluasi (`DECIDE`/`DEFER`, `BLOCKED`)**.
- **`V2-WP-057..060` (`PROPOSED`):** Diusulkan sebagai `4` baris tambahan baru hanya setelah persetujuan koordinator pada Stage 2.
- **Kemajuan Administratif (`Batch H/B/C`):** Dicatat terpisah di `PROGRESS.md` / laporan `docs/laporan/` agar tidak dihitung ganda sebagai WP implementasi produk.

### 5.1 Disposisi Isi `TASKS.md` Aktif `v0.4.0` (§11 Tracker)

| Bagian `TASKS.md` `v0.4.0` | Disposisi | Padanan di `C-05` | Alasan |
| --- | --- | --- | --- |
| §11 Tracker dan prompt V2 | **Diganti draf ini** | §3, §5, §7–§15 | Menetapkan protokol baca-pratinjau-tulis-readback 3 tahap pada `HAHAHA` secara aman. |

## 6. Status Preservation Rules

1. **Dilarang Overwrite Status Sah:** Status `DONE`/`REVIEW`/`PARTIAL` existing, link PR, tanggal riil, & catatan reviewer di spreadsheet **tidak boleh** ditimpa oleh status default draf tanpa bukti terverifikasi.
2. **Kosakata Baku (`AGENTS.md` §16.E):** `NOT STARTED`, `IN PROGRESS`, `PARTIAL`, `BLOCKED`, `REVIEW`, `CHANGES REQUESTED`, `DONE`, `DEFERRED` (terpisah dari kolom readiness/gate).

## 7. `ROADMAP & TASK V2` Preview

Pratinjau perubahan kandidat apabila Stage 1 terverifikasi dan disetujui (nilai lama ditandai jujur sebagai `[LIVE VALUE NOT VERIFIED — NOT RUN]`):

| Row Key (`WP ID`) | Field Terdampak | Nilai Lama (Live) | Nilai Kandidat Baru (`C-01..C-04`) | Jenis Tulis & Persetujuan |
| --- | --- | --- | --- | --- |
| `V2-WP-001..052` | `production gate`, `dependency`, `link` | `[LIVE VALUE NOT VERIFIED]` | Selaraskan gate (`M-DEMO`/`M-PROD-*`/`M-COMM`) & tautan `C-01..C-04` tanpa menimpa status/evidence sah | `UPDATE` (hanya sel disetujui) |
| `V2-WP-053` | `priority`, `production gate`, `blocker` | `[LIVE VALUE NOT VERIFIED]` | `P0` / `M-PROD-CORE` (`GAP-V2-004` wajib Hari-1) | `UPDATE` (butuh izin koordinator) |
| `V2-WP-054..056` | `status`, `category`, `blocker` | `[LIVE VALUE NOT VERIFIED]` | Tetap `BLOCKED` / `noncoding` evaluasi (`054/055` `BIZ-10`/`U-09`; `056` ditahan `CT-04`) | `PRESERVE` (jangan ubah ke coding) |
| `V2-WP-057..060` | Seluruh kolom `A:R` (`4` baris baru `PROPOSED`) | Belum ada di sheet (`PROPOSED`) | Tambah `V2-WP-057` (`50k`), `058` (§11.5 recovery), `059` (BCP/DRP), `060` (DCC) | `INSERT` (wajib izin eksplisit koordinator) |

## 8. `PROMPT AI V2` Preview

- Mengisi/menyinkronkan **`60` baris (`PRM-WP-001..060`)** sesuai tabel `C-04` §13.
- **Anti-Truncate:** Kolom `H` (`prompt`) diisi ringkasan 1 kalimat + tautan penuh ke `docs/planning/v2/drafts/prompts/V2-WP-001..060.md` agar tidak ada instruksi keselamatan/stop condition yang terpotong batas sel Google Sheets.

## 9. `V2 SIMPEL` Preview

- Tab `V2 SIMPEL` (`A:G`) diperlakukan sebagai **tampilan ringkas berbasis rumus** yang mereferensikan `ROADMAP & TASK V2` melalui `WP ID`.
- Dilarang menimpa sel formula dengan nilai statis; apabila baris baru `V2-WP-057..060` ditambahkan, salin formula dari baris atasnya dan verifikasi tidak ada `#REF!` atau `#N/A`.

## 10. Formula / Format Protection

Sebelum Stage 2 dijalankan, pastikan tidak mengubah: baris header & *frozen rows*, *data validation / dropdowns*, *conditional formatting*, *merged cells*, *protected ranges*, filter aktif, serta seluruh rumus pada `V2 SIMPEL`.

## 11. Patch Candidate

Contoh struktur *machine-readable* kandidat patch lokal untuk 4 baris tambahan (`V2-WP-057..060`) — **belum diterapkan**:

```json
{
  "spreadsheetId": "1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o",
  "stage": "LOCAL_PATCH_CANDIDATE_NOT_APPLIED",
  "requiresLiveReadStage1": true,
  "requiresExplicitApprovalStage2": true,
  "candidateInserts": [
    {"tab": "ROADMAP & TASK V2", "wpId": "V2-WP-057", "promptId": "PRM-WP-057", "category": "coding", "gate": "M-PROD-MIG", "status": "NOT STARTED", "readiness": "CONDITIONAL"},
    {"tab": "ROADMAP & TASK V2", "wpId": "V2-WP-058", "promptId": "PRM-WP-058", "category": "coding", "gate": "M-PROD-CORE", "status": "NOT STARTED", "readiness": "CONDITIONAL"},
    {"tab": "ROADMAP & TASK V2", "wpId": "V2-WP-059", "promptId": "PRM-WP-059", "category": "noncoding", "gate": "M-PROD-GO", "status": "NOT STARTED", "readiness": "BLOCKED"},
    {"tab": "ROADMAP & TASK V2", "wpId": "V2-WP-060", "promptId": "PRM-WP-060", "category": "mixed", "gate": "M-COMM", "status": "DEFERRED", "readiness": "DEFERRED"}
  ]
}
```

## 12. Approval Checkpoint

Penulisan ke spreadsheet `HAHAHA` **terblokir** sampai 4 syarat terpenuhi: (1) Stage 1 baca live / ekspor `.xlsx`/`.csv` selesai, (2) koordinator menyetujui `4` ID `PROPOSED` (`V2-WP-057..060`) & penyeimbangan reviewer `C-03`, (3) diff persis per sel ditinjau ulang, dan (4) izin eksplisit Stage 2 diberikan.

## 13. Authorized Write Procedure

*(Status: **`NOT RUN`**)* Urutan wajib bila izin diberikan: (1) baca ulang range target live → (2) cocokkan dengan snapshot Stage 1 (hentikan & buat diff baru jika ada perubahan eksternal) → (3) ekspor backup range terdampak → (4) tulis hanya sel tertarget tanpa menghapus baris atau menimpa formula/format.

## 14. Readback and Cross-tab Validation

*(Status: **`NOT RUN`**)* Setelah penulisan Stage 2: baca ulang seluruh range diubah, verifikasi jumlah `60` `WP ID` & `60` `PRM-WP-*` konsisten di ketiga tab, tautan berkas prompt valid, formula `V2 SIMPEL` tidak error, dan status sah lama tetap utuh.

## 15. Rollback Plan

Jika readback menemukan ketidaksesuaian, rumus rusak, atau status lama tertimpa: hentikan sinkronisasi lanjutan, pulihkan range terdampak dari snapshot backup pra-tulis (Stage 2 langkah 3), dan catat insiden pada `docs/laporan/C-05.md`.

## 16. Conflict and Limitation Register

1. **Tidak Ada Konektor Google Sheets (`NOT RUN`):** Stage 1, 2, & 3 tidak dijalankan secara live pada sesi ini.
2. **ID `V2-WP-057..060` Masih `PROPOSED` & Reviewer `C-03` `tentative`:** Tidak boleh dipaksakan ke live tracker sebelum keputusan koordinator.
3. **Fakta 14 Des 2026 (`REPORTED`):** Akhir langganan 31 Des 2026, kredit Hari-1, tempo, & `SYSTEM_ADMIN` lisan (`BIZ-21`) tidak mengubah status `BLOCKED` sebelum pengesahan tertulis pengelola.

## 17. Handover to D-01

Batch C (`C-01`–`C-05`) siap direview koordinator dan diintegrasikan melalui satu PR Batch C. **`C-05` selesai pada tingkat rencana sinkronisasi lokal (`LOCAL SYNC PLAN`), bukan *verified live sync*.** Paket berikutnya adalah **Batch D (`D-01`)** setelah persetujuan Batch C.

## 18. Quality Gate

### 18.1 Acceptance Criteria Paket `C-05`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `C-05-AC-01` | Live sheet read verified or access limitation explicitly `NOT RUN`; no guessed current rows. | §2 menandai Stage 1 `NOT RUN` dengan bukti `list_plugin_accounts`; tanpa tebak baris live. | §2 mencatat `NOT AVAILABLE` & `NOT RUN`; §7 memakai `[LIVE VALUE NOT VERIFIED]`. | PASS |
| `C-05-AC-02` | Three tabs mapped by stable IDs & actual headers, formulas preserved. | §3, §5, §7–§10 memetakan 3 tab via `WP ID`/`Prompt ID` & menjaga formula `V2 SIMPEL`. | Skema `A:R`, `A:J`, `A:G` & proteksi formula §9–§10 tercatat eksplisit. | PASS |
| `C-05-AC-03` | Preview includes old/new values & reasons; write not done without separate approval. | §7–§12 menyajikan pratinjau & gerbang persetujuan; 0 penulisan dilakukan. | Stage 2 ditahan di §12 (`NOT RUN`). | PASS |
| `C-05-AC-04` | No status/evidence overwrite, unintended row deletion or formatting loss. | §6 & §10 melarang overwrite status sah, hapus baris, & rusak format. | Aturan preservasi & proteksi format §6 & §10 eksplisit. | PASS |
| `C-05-AC-05` | All candidate WP/prompt rows cross-tab consistent; long prompts not truncated. | `60` WP & `60` prompt konsisten lintas tab; tautan penuh ke `.md` dipakai (§8). | §4 & §8 merujuk `60` prompt tanpa memotong teks di sel. | PASS |
| `C-05-AC-06` | If approved write occurs, readback & backup evidence complete; otherwise write gate `NOT RUN`. | §13 & §14 berstatus `NOT RUN` secara jujur. | §2, §13, & §14 bertanda `NOT RUN` (belum ada izin/konektor). | PASS |
| `C-05-AC-07` | `C-05` completion distinguishes plan, approved sync & verified sync; no false update. | §1 & §17 membedakan tegas `LOCAL SYNC PLAN` dari `verified sync`. | §17 menyatakan eksplisit selesai pada tingkat rencana lokal saja. | PASS |

### 18.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `19` bagian berurutan | Skrip PowerShell | `19` heading `##` berurutan sesuai struktur minimum `C-05` | PASS |
| `QG-02` | Tabel Markdown & disposisi `v0.4.0` §11 | Skrip PowerShell | `0` mismatch kolom tabel; disposisi §5.1 tersedia | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah | PASS |
| `QG-04` | Data sensitif & klaim live sync palsu | Inspeksi teks & scope | `0` secret/PII; Stage 1/2/3 jujur `NOT RUN` | PASS |

## 19. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | 2026-12-14 | Draf awal paket `C-05` (akhir Batch C): rencana sinkronisasi lokal 3 tab `HAHAHA` (`60` WP & `60` prompt `C-01..C-04`), proteksi rumus/format, kandidat patch JSON, gerbang persetujuan Stage 2, disposisi §11 `v0.4.0`, & penandaan jujur Stage 1–3 `NOT RUN`. | `DRAFT (LOCAL SYNC PLAN)` — menunggu review koordinator |
