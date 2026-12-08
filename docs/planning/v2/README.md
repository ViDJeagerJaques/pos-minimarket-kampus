# SAM Mart POS V2 — Baseline & Master Prompt Library v2.0

> Lokasi terintegrasi: `docs/planning/v2/` (sumber: `README-HANDOVER.md` + `INTEGRATION-BATCH-H.md` dari arsip Master Prompt Library v2.0).  
> Status Batch A: `A-01` diterima; `A-02` dan `A-03` diterima bersyarat sebagai baseline perencanaan; `A-04` (`v0.1.1`) diterima bersyarat untuk perencanaan. **B–D belum dikerjakan.** Arsip ini adalah rencana dan prompt kerja, bukan hasil revisi atau persetujuan go-live.

---

## 1. Struktur Direktori (`docs/planning/v2/`)

| Jalur | Isi | Keterangan |
| --- | --- | --- |
| [README.md](README.md) | Indeks & panduan pemakaian library v2.0 | Diadaptasi dari `README-HANDOVER.md` dengan penyesuaian path repository |
| [MASTER-RESUME-PROMPT.md](MASTER-RESUME-PROMPT.md) | Prompt inisialisasi & handover lintas sesi | Wajib dibaca agent pada awal sesi baru (`H-08` & Batch B–D) |
| [MANIFEST.sha256](MANIFEST.sha256) | Checksum SHA-256 deterministik representasi Git (`LF`) untuk seluruh 29 berkas di `docs/planning/v2/` | Lulus `29/29 PASS` lintas Windows & Linux (normalisasi `LF` / objek blob Git) |
| [MANIFEST.archive.sha256](MANIFEST.archive.sha256) | Arsip checksum SHA-256 asli pra-integrasi Git (dari PR #62) | Bukti integritas sumber arsip asli (`27` berkas `LF` + `2` berkas `CRLF`) |
| `baseline/` (4 dokumen) | [OBSERVATION-RESULTS.md](baseline/OBSERVATION-RESULTS.md) (`v0.1.1`), [FEATURE-INVENTORY.md](baseline/FEATURE-INVENTORY.md) (`v0.1.0`), [GAP-ANALYSIS.md](baseline/GAP-ANALYSIS.md) (`v0.2.0`), [DECISION-REGISTER.md](baseline/DECISION-REGISTER.md) (`v0.1.1`) | Identik *byte-for-byte* dengan arsip konsolidasi Batch A |
| `prompts/` (23 prompt) | [B-01](prompts/B-01.md)–[B-13](prompts/B-13.md), [C-01](prompts/C-01.md)–[C-05](prompts/C-05.md), [D-01](prompts/D-01.md)–[D-05](prompts/D-05.md) | Seluruh 23 prompt v2.0 mandiri (*self-contained*), menggantikan library v1 |

---

## 2. Cara Melanjutkan — Master Prompt Library v2.0

1. **Status Batch H:** `H-01`–`H-04` (memori persisten & tata kelola laporan) serta `H-05`–`H-07` (integrasi 4 baseline, 23 prompt v2.0, sinkronisasi `AGENTS.md` & `HANDOVER.md`) disusun pada branch `docs/agent-memory-workflow` untuk direview koordinator (`REVIEW`).
2. **Langkah Berikutnya (`H-08`):** Setelah review `H-01`–`H-07`, buka sesi agent baru dan minta membaca [AGENTS.md](../../../AGENTS.md), [PROGRESS.md](../../../PROGRESS.md), laporan [BATCH-H.md](../../laporan/BATCH-H.md), indeks ini, dan [MANIFEST.sha256](MANIFEST.sha256); verifikasi bahwa agent menemukan `B-01` dan blocker aktif tanpa memulai eksekusi coding/penulisan. Hanya setelah review H selesai, mulai `B-01` jika ditugaskan secara eksplisit.
3. **Eksekusi Paket B–D:** Gunakan [MASTER-RESUME-PROMPT.md](MASTER-RESUME-PROMPT.md) bersama **satu** prompt paket yang ditugaskan. Baca sumber terkait dan hasil prasyarat, simpan draf bertahap, laporan di `docs/laporan/<PAKET-ID>.md`, dan kandidat checkpoint di `PROGRESS.md`; lakukan review sebelum lanjut ke paket berikutnya.
4. **Batasan B–D & C-05:** B–D adalah pekerjaan perencanaan/dokumentasi, bukan instruksi implementasi semua WP. `C-05` wajib melakukan *read-only preview* tracker terlebih dahulu; penulisan ke tracker hanya setelah izin terpisah dan verifikasi *readback*.
5. **Lokasi Draf & Aturan Git:** Default draf di `docs/planning/v2/drafts/` apabila perubahan lokal diizinkan; jika *read-only*, simpan di luar repository. Koordinator memutuskan integrasi ke dokumen aktif (`docs/product/`, `docs/architecture/`, `docs/security/`). **Dilarang** commit/push/PR/merge otomatis, dan **jangan** memasukkan `audit-input/`, `.ua/`, `dist-demo-release/`, `set-sandi-qa.mjs`, atau foto observasi mentah ke Git.

---

## 3. Identitas & Baseline Repository

- **Repository:** `https://github.com/ViDJeagerJaques/pos-minimarket-kampus`
- **Baseline Audit (`master`):** `09d990f56f157328da40327a3cff90b8c2cf4bc2`
- **Tim:** David (Koordinator / Analisis / DB / Review), Syafroni (FE & UI/UX), Rahmat (BE & Integrasi), Naazmi (QA & Dokumentasi).
- **Arsitektur & Target:** SAM Mart UMRI, offline-first Electron + React/Vite/TypeScript + `node:http` loopback + SQLite lokal, satu PC kasir baseline dan dua shift dilaporkan; target biaya langganan software Rp0 (dalam batas layanan gratis), Demo Sandbox 14 Desember 2026, Produksi Januari 2027 bersyarat.
- **Ringkasan Baseline A-01..A-04:**
  - `A-01`: 114 ID bukti, 86 F, 44 NOT, 30 ADD, 27 U.
  - `A-02`: 201 INV / 20 domain, 112 requirement, 103 FEAT, 24 DEMO, 25 BIZ.
  - `A-03`: 19 `IMPLEMENTED VERIFIED`, 67 `PARTIAL`, 102 `NOT IMPLEMENTED CONFIRMED`, 8 `CONFLICT`, 2 `PLANNED`, 2 `UNKNOWN`, 1 `NOT APPLICABLE`; **509/509 tes terisolasi PASS** (8 desktop, 218 BE, 283 FE — bukti historis pada SHA `09d990f5...`). Demo `CONDITIONAL`, Production `FAIL`, Commercial `FAIL`.
  - `A-04` (`v0.1.1`): 30 `DR-V2-*`, 18/18 gate dokumen PASS, `GAP-V2-001`, `004`, `012` serta `GAP-083` tetap terbuka.
- **Cakupan Wajib Dibawa:** `SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`; Manajer/Owner *read-only* (`CT-04`, tahan `V2-WP-056`); DCC Rp0 terpisah tanpa ketergantungan kasir offline; seluruh `ADD-001`–`030`; `REV-A02-01`–`08` & `REV-A03-01`–`09`; selisih `52` vs `56` WP (`V2-WP-053`–`056`); `REV-A04` catatan konsistensi untuk `B-05`/`B-07`/`B-08`.

---

## 4. Indeks 23 Paket B–D

| ID | Prompt File | Output Target | Prasyarat | Status |
| --- | --- | --- | --- | --- |
| `B-01` | [prompts/B-01.md](prompts/B-01.md) | `PROJECT-CONTEXT.md` | `A-04` | `NOT STARTED` |
| `B-02` | [prompts/B-02.md](prompts/B-02.md) | `REQUIREMENTS.md` | `B-01` | `NOT STARTED` |
| `B-03` | [prompts/B-03.md](prompts/B-03.md) | `FEATURES.md` | `B-02` | `NOT STARTED` |
| `B-04` | [prompts/B-04.md](prompts/B-04.md) | `DECISIONS.md` | `A-04, B-01–03` | `NOT STARTED` |
| `B-05` | [prompts/B-05.md](prompts/B-05.md) | `PRD.md` | `B-01–04` | `NOT STARTED` |
| `B-06` | [prompts/B-06.md](prompts/B-06.md) | `DATABASE.md` | `B-02, B-04, B-05` | `NOT STARTED` |
| `B-07` | [prompts/B-07.md](prompts/B-07.md) | `ARCHITECTURE.md` | `B-04–06` | `NOT STARTED` |
| `B-08` | [prompts/B-08.md](prompts/B-08.md) | `AUTHORIZATION.md` | `B-04–07` | `NOT STARTED` |
| `B-09` | [prompts/B-09.md](prompts/B-09.md) | `ROADMAP.md` | `B-01–08` | `NOT STARTED` |
| `B-10` | [prompts/B-10.md](prompts/B-10.md) | `TASKS.md` | `B-01–09` | `NOT STARTED` |
| `B-11` | [prompts/B-11.md](prompts/B-11.md) | `OBSERVATION-CHECKLIST.md` | `A-01–04, B-02` | `NOT STARTED` |
| `B-12` | [prompts/B-12.md](prompts/B-12.md) | `GAP-ANALYSIS.md` | `A-03, A-04, B-01–11` | `NOT STARTED` |
| `B-13` | [prompts/B-13.md](prompts/B-13.md) | `HANDOVER.md` | `B-01–12` | `NOT STARTED` |
| `C-01` | [prompts/C-01.md](prompts/C-01.md) | `WORK-PACKAGE-CONSOLIDATION.md` | `B-01–13` | `NOT STARTED` |
| `C-02` | [prompts/C-02.md](prompts/C-02.md) | `DEPENDENCY-AND-PRIORITY.md` | `C-01` | `NOT STARTED` |
| `C-03` | [prompts/C-03.md](prompts/C-03.md) | `TEAM-ALLOCATION.md` | `C-02` | `NOT STARTED` |
| `C-04` | [prompts/C-04.md](prompts/C-04.md) | `AI-PROMPT-REGISTER.md` | `C-03` | `NOT STARTED` |
| `C-05` | [prompts/C-05.md](prompts/C-05.md) | `TRACKER-SYNC-PLAN.md` | `C-04` | `NOT STARTED` |
| `D-01` | [prompts/D-01.md](prompts/D-01.md) | `CROSS-DOCUMENT-AUDIT.md` | `C-05` atau preview terverifikasi | `NOT STARTED` |
| `D-02` | [prompts/D-02.md](prompts/D-02.md) | `TRACEABILITY-AUDIT.md` | `D-01` | `NOT STARTED` |
| `D-03` | [prompts/D-03.md](prompts/D-03.md) | `SECURITY-RISK-RELEASE-GATES.md` | `D-01–02` | `NOT STARTED` |
| `D-04` | [prompts/D-04.md](prompts/D-04.md) | `V2-WP-002-OBSERVATION-REPORT.md` | `D-02` | `NOT STARTED` |
| `D-05` | [prompts/D-05.md](prompts/D-05.md) | `FINAL-HANDOVER-BASELINE.md` | `D-01–04` | `NOT STARTED` |

---

## 5. Rujukan Laporan & Tracker

- Panduan pelaporan: [docs/laporan/README.md](../../laporan/README.md)
- Template laporan: [NON-CODING-REPORT.md](../../templates/NON-CODING-REPORT.md) (untuk paket perencanaan B–D / laporan non-coding) & [TASK-REPORT.md](../../templates/TASK-REPORT.md) (untuk WP implementasi coding)
- Tracker tim (eksternal, tidak diubah otomatis): `HAHAHA` (`1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o`, tab `ROADMAP & TASK V2`, `PROMPT AI V2`, `V2 SIMPEL`)
- Penyesuaian path terhadap `README-HANDOVER.md` arsip: `baseline/`, `prompts/`, `MASTER-RESUME-PROMPT.md`, dan `MANIFEST.sha256` dirujuk relatif di dalam `docs/planning/v2/`; dokumen tata kelola dirujuk relatif ke `../../../AGENTS.md`, `../../../PROGRESS.md`, `../../laporan/`, dan `../../templates/`.

---

## 6. Verifikasi Integritas & Manifest Lintas OS (Windows / Linux)

1. **Penyebab Perbedaan Hash Working Tree:** Repository belum memakai `.gitattributes` khusus, sedangkan Git pada Windows umumnya memakai `core.autocrlf=true`. Akibatnya seluruh 29 berkas teks di indeks Git bertipe `i/lf`, namun saat *checkout* di Windows dikonversi ke `w/crlf`. Sementara itu, arsip sumber Batch A memiliki 27 berkas `LF` dan 2 berkas `CRLF` (`baseline/DECISION-REGISTER.md` dan `baseline/GAP-ANALYSIS.md`).
2. **Pemisahan Manifest:**
   - [MANIFEST.archive.sha256](MANIFEST.archive.sha256) menyimpan checksum asli sumber arsip/pra-Git (tetap dipertahankan tanpa diubah sebagai bukti integritas asli).
   - [MANIFEST.sha256](MANIFEST.sha256) menyimpan checksum representasi Git kanonik (`LF`) untuk seluruh 29 berkas terintegrasi agar verifikasi deterministik menghasilkan `29/29 PASS` di Windows maupun Linux.
3. **Metode Verifikasi Deterministik (Lintas OS):**
   - **Linux / macOS / Git Bash:**
     ```bash
     cd docs/planning/v2 && while read -r h f; do actual=$(tr -d '\r' < "$f" | sha256sum | awk '{print $1}'); [ "$actual" = "$h" ] || echo "FAIL: $f"; done < MANIFEST.sha256
     ```
   - **Windows PowerShell (dari working tree dengan normalisasi `LF`, atau langsung dari objek blob Git `HEAD`):**
     ```powershell
     Push-Location docs/planning/v2
     $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
     $sha = [System.Security.Cryptography.SHA256]::Create()
     Get-Content MANIFEST.sha256 | ForEach-Object {
       $h, $f = $_ -split '\s+', 2
       $norm = ([System.IO.File]::ReadAllText((Resolve-Path $f.Trim())) -replace "`r`n", "`n")
       $actual = ([BitConverter]::ToString($sha.ComputeHash($utf8NoBom.GetBytes($norm))) -replace '-', '').ToLower()
       if ($actual -ne $h) { "FAIL: $f" }
     }
     Pop-Location
     ```
