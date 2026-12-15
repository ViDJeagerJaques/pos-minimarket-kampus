# TEAM-ALLOCATION — SAM Mart POS V2

> **Draf paket `C-03` — bukan dokumen aktif.** Dokumen ini memetakan pembagian tugas, reviewer independen, antrean kerja, skenario kapasitas kandidat, DoR/DoD, serta pemetaan kolom tracker untuk **`60` paket (`V2-WP-001`..`V2-WP-060`)** berdasarkan [`WORK-PACKAGE-CONSOLIDATION.md`](WORK-PACKAGE-CONSOLIDATION.md) (`C-01`) dan [`DEPENDENCY-AND-PRIORITY.md`](DEPENDENCY-AND-PRIORITY.md) (`C-02`) pada `master` `959babe8a258fed7b1a849cfd60b0b8f6d03815b`. **Ketersediaan jam riil anggota tim berstatus `UNKNOWN`; tidak ada tanggal selesai maupun klaim progres fiktif.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Team Capacity, Ownership & Allocation Plan — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.1.0-DRAFT` |
| Status | `DRAFT` — menunggu review koordinator sebelum `C-04` |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & seluruh tim (`Syafroni`, `Rahmat`, `Naazmi`) |
| Paket | `C-03` — Master Prompt Library v2.0; prasyarat `C-01`, `C-02` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/TEAM-ALLOCATION.md` |
| Baseline HEAD | `959babe8a258fed7b1a849cfd60b0b8f6d03815b` (`master` == `origin/master`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` diff kode hingga `959babe`) |
| Prasyarat | [`WORK-PACKAGE-CONSOLIDATION.md`](WORK-PACKAGE-CONSOLIDATION.md) (`C-01`), [`DEPENDENCY-AND-PRIORITY.md`](DEPENDENCY-AND-PRIORITY.md) (`C-02`), `B-04`, `B-08`, `B-09`, `B-13` |

## 2. Team Roles and Skills

| Anggota | Peran Utama (`AGENTS.md` §4) | Fokus Teknis & Review | Batas Kewenangan |
| --- | --- | --- | --- |
| **David** | Koordinator, Requirement, Desain DB, Review Integrasi | Skema SQLite, kontrak domain (`PH-02`), konsolidasi `PROGRESS.md`, fasilitasi pengelola UMRI | Tidak menyetujui SOP toko sendiri; wajib mendapat pengesahan pengelola UMRI |
| **Syafroni** | Frontend & UI/UX | React/Vite/TypeScript, kasir/admin UI, kontrak DTO frontend, Electron renderer | Dilarang coding fitur API yang kontraknya belum direview |
| **Rahmat** | Backend, Electron, SQLite, & Integrasi | `node:http`, transaksi/migrasi SQLite, close guard, sync outbox, backup/recovery | Perubahan skema/uang/izin wajib review silang `David` & QA `Naazmi` |
| **Naazmi** | QA, Dokumentasi, & Uji Perangkat | Regresi otomatis, uji sandbox/installer, hardware fisik, UAT, pilot, `docs/laporan/` | Tidak meluluskan hardware/UAT tanpa bukti uji aktual |

## 3. Availability Evidence and Assumptions

- **Status Ketersediaan Aktual (`UNKNOWN`):** Jadwal kuliah, ujian, dan jam kerja mingguan aktual keempat mahasiswa **belum tersedia/terverifikasi** pada repository. Tidak ada klaim jam harian atau tanggal selesai pasti.
- **Skenario Kapasitas Kandidat (`CANDIDATE`):**
  - *Skenario A (Baseline `ROADMAP.md` §11):* `10`–`15` jam/minggu per anggota, dengan **cadangan wajib `30%`** untuk review silang, perbaikan regresi, dan QA fisik.
  - *Skenario B (Beban Padat Akademik/Libur):* `6`–`9` jam/minggu per anggota; hanya irisan inti Hari-1 & pemulihan §11.5 yang dapat berjalan, dengan risiko penundaan cutover apabila `VAL-01..08` terlambat.

## 4. Assignment Principles

1. **Satu Owner Akuntabel + Reviewer Independen:** Setiap WP memiliki 1 *accountable owner* dan 1 *independent reviewer* yang berbeda dari penulis. **Dilarang** *author-only review* untuk modul uang, stok, autentikasi/izin, dan migrasi DB; bila risiko melebihi kapasitas mahasiswa, eskalasikan ke review eksternal/pembimbing.
2. **Pemeliharaan PIC & Status Sah:** Seluruh PIC pada `V2-WP-001..052` dipertahankan kecuali ada justifikasi eksplisit. `V2-WP-001` (dilaporkan PR #60), `V2-WP-002` (observasi, `V2-TASK-003..006` `BLOCKED`), & `V2-WP-003` (`REVIEW` historis) tidak di-reset statusnya.
3. **Batas WIP (`CANDIDATE`):** Maksimal **`2` WP aktif (`IN PROGRESS`) per anggota** pada satu waktu, dengan irama review maksimal 48 jam agar tidak menumpuk bottleneck.

## 5. WP Owner/Reviewer Matrix

Matriks lengkap **`60` paket (`V2-WP-001`..`V2-WP-060`)** beserta owner, reviewer independen, backup, tingkat risiko, readiness aktual (`C-02`), status kerja jujur, dan band estimasi kompleksitas (`O/L/P` `CANDIDATE` dalam jam):

| WP ID | Owner (PIC) | Reviewer Independen | Backup | Risiko | Readiness (`C-02`) | Work Status | Kompleksitas (`O/L/P` jam `CANDIDATE`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `V2-WP-001` | David | Naazmi | Rahmat | Rendah | `READY` | `REVIEW` (PR #60, perlu `.md`) | `2/3/4` |
| `V2-WP-002` | David | Naazmi | Rahmat | Tinggi | `CONDITIONAL` | `PARTIAL` (`TASK-003..006` blocked) | `6/10/16` |
| `V2-WP-003` | Naazmi | Rahmat | David | Tinggi | `CONDITIONAL` | `REVIEW` (historis) | `4/6/10` |
| `V2-WP-004` | Rahmat | Naazmi | David | Tinggi (Auth) | `CONDITIONAL` | `NOT STARTED` | `6/10/14` |
| `V2-WP-005` | Naazmi | Rahmat | David | Kritis (DR) | `CONDITIONAL` | `NOT STARTED` | `8/12/18` |
| `V2-WP-006` | Rahmat | Naazmi | David | Tinggi (`GAP-083`) | `CONDITIONAL` | `NOT STARTED` | `4/8/12` |
| `V2-WP-007` | Rahmat | Naazmi | David | Tinggi (`GAP-V2-011`) | `CONDITIONAL` | `NOT STARTED` | `6/10/16` |
| `V2-WP-008` | Naazmi | Rahmat | Syafroni | Rendah | `READY` | `NOT STARTED` | `4/6/8` |
| `V2-WP-009` | Naazmi | Syafroni | Rahmat | Kritis (`GAP-V2-001`) | `READY` | `NOT STARTED` | `4/8/12` |
| `V2-WP-010` | David | Naazmi | Rahmat | Sedang | `CONDITIONAL` | `NOT STARTED` | `4/6/10` |
| `V2-WP-011` | David | Rahmat | Naazmi | Tinggi (Kontrak) | `CONDITIONAL` | `NOT STARTED` | `6/10/14` |
| `V2-WP-012` | David | Rahmat | Naazmi | Kritis (Keuangan) | `CONDITIONAL` | `NOT STARTED` | `8/12/18` |
| `V2-WP-013` | David | Rahmat | Naazmi | Tinggi (RBAC) | `CONDITIONAL` | `NOT STARTED` | `6/8/12` |
| `V2-WP-014` | Rahmat | David | Naazmi | Sedang | `CONDITIONAL` | `NOT STARTED` | `4/6/10` |
| `V2-WP-015` | Rahmat | David | Naazmi | Tinggi (Migrasi Role) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-016` | Syafroni | Naazmi | David | Sedang | `BLOCKED` | `NOT STARTED` | `6/10/14` |
| `V2-WP-017` | Rahmat | David | Naazmi | Tinggi (Satuan) | `BLOCKED` | `NOT STARTED` | `10/14/20` |
| `V2-WP-018` | Syafroni | Naazmi | David | Sedang | `BLOCKED` | `NOT STARTED` | `8/12/16` |
| `V2-WP-019` | Rahmat | David | Naazmi | Kritis (HPP/Harga) | `BLOCKED` | `NOT STARTED` | `10/16/24` |
| `V2-WP-020` | Syafroni | Naazmi | Rahmat | Tinggi | `BLOCKED` | `NOT STARTED` | `8/12/16` |
| `V2-WP-021` | Rahmat | David | Naazmi | Sedang | `BLOCKED` | `NOT STARTED` | `6/8/12` |
| `V2-WP-022` | Syafroni | Naazmi | David | Sedang | `BLOCKED` | `NOT STARTED` | `6/8/12` |
| `V2-WP-023` | Rahmat | David | Naazmi | Tinggi (Receiving) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-024` | Syafroni | Naazmi | Rahmat | Sedang | `BLOCKED` | `NOT STARTED` | `6/10/14` |
| `V2-WP-025` | Rahmat | David | Naazmi | Tinggi (Opname) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-026` | Syafroni | Naazmi | Rahmat | Sedang | `BLOCKED` | `NOT STARTED` | `6/10/14` |
| `V2-WP-027` | Rahmat | David | Naazmi | Kritis (`1:N` Checkout) | `BLOCKED` | `NOT STARTED` | `10/16/24` |
| `V2-WP-028` | Syafroni | Naazmi | Rahmat | Kritis (Kasir UI) | `BLOCKED` | `NOT STARTED` | `8/14/20` |
| `V2-WP-029` | Syafroni | Rahmat | Naazmi | Sedang (Struk) | `CONDITIONAL` | `NOT STARTED` | `6/8/12` |
| `V2-WP-030` | Rahmat | David | Naazmi | Tinggi (Member) | `BLOCKED` | `NOT STARTED` | `6/10/14` |
| `V2-WP-031` | Syafroni | Naazmi | David | Sedang | `BLOCKED` | `NOT STARTED` | `6/8/12` |
| `V2-WP-032` | Rahmat | David | Naazmi | Tinggi (Alokasi) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-033` | Rahmat | David | Naazmi | Kritis (Piutang) | `BLOCKED` | `NOT STARTED` | `10/14/22` |
| `V2-WP-034` | Syafroni | Naazmi | Rahmat | Tinggi | `BLOCKED` | `NOT STARTED` | `8/12/16` |
| `V2-WP-035` | Rahmat | David | Naazmi | Tinggi (Kas Laci) | `BLOCKED` | `NOT STARTED` | `6/10/14` |
| `V2-WP-036` | Syafroni | Naazmi | Rahmat | Sedang | `BLOCKED` | `NOT STARTED` | `6/8/12` |
| `V2-WP-037` | Rahmat | David | Naazmi | Kritis (Setoran) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-038` | Syafroni | Naazmi | Rahmat | Tinggi | `BLOCKED` | `NOT STARTED` | `6/10/14` |
| `V2-WP-039` | Naazmi | Syafroni | David | Rendah | `READY` | `NOT STARTED` | `4/6/8` |
| `V2-WP-040` | Rahmat | David | Naazmi | Tinggi (Laporan) | `BLOCKED` | `NOT STARTED` | `8/14/20` |
| `V2-WP-041` | Syafroni | Naazmi | David | Sedang | `BLOCKED` | `NOT STARTED` | `6/10/16` |
| `V2-WP-042` | Rahmat | David | Naazmi | Sedang | `CONDITIONAL` | `NOT STARTED` | `6/10/14` |
| `V2-WP-043` | Naazmi | Rahmat | David | Sedang | `BLOCKED` | `NOT STARTED` | `6/8/12` |
| `V2-WP-044` | David | Rahmat | Naazmi | Rendah (`DEFER`) | `DEFERRED` | `DEFERRED` | `4/6/10` |
| `V2-WP-045` | Naazmi | Syafroni | Rahmat | Kritis (Hardware) | `BLOCKED` | `NOT STARTED` | `8/12/20` |
| `V2-WP-046` | David | Rahmat | Naazmi | Kritis (Migrasi) | `BLOCKED` | `NOT STARTED` | `10/16/24` |
| `V2-WP-047` | Rahmat | Naazmi | David | Kritis (Rehearsal) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-048` | Naazmi | Rahmat | David | Tinggi (UAT Teknis) | `BLOCKED` | `NOT STARTED` | `8/12/16` |
| `V2-WP-049` | David | Naazmi | Rahmat | Kritis (Pilot/GO) | `BLOCKED` | `NOT STARTED` | `10/16/24` |
| `V2-WP-050` | David | Rahmat | Naazmi | Rendah (`DEFER`) | `DEFERRED` | `DEFERRED` | `4/6/10` |
| `V2-WP-051` | Naazmi | David | Rahmat | Tinggi (§11.5) | `READY` | `NOT STARTED` | `4/6/10` |
| `V2-WP-052` | David | Naazmi | Syafroni | Rendah (`DEFER`) | `DEFERRED` | `DEFERRED` | `4/6/8` |
| `V2-WP-053` | Syafroni & Rahmat | David | Naazmi | Kritis (`GAP-V2-004`) | `CONDITIONAL` | `NOT STARTED` | `8/12/18` |
| `V2-WP-054` | David | Pengelola | Rahmat | Sedang (Evaluasi) | `BLOCKED` | `NOT STARTED` | `2/4/6` |
| `V2-WP-055` | David | Pengelola | Rahmat | Sedang (Evaluasi) | `BLOCKED` | `NOT STARTED` | `2/4/6` |
| `V2-WP-056` | David | Pengelola | Rahmat | Sedang (Ditahan) | `BLOCKED` | `NOT STARTED` | `1/2/4` |
| `V2-WP-057` | Rahmat & Syafroni | Naazmi | David | Tinggi (`50k` SKU) | `CONDITIONAL` | `NOT STARTED` | `10/16/24` |
| `V2-WP-058` | Rahmat & David | Naazmi | Syafroni | Kritis (§11.5 Rec) | `CONDITIONAL` | `NOT STARTED` | `8/14/20` |
| `V2-WP-059` | David & Naazmi | Rahmat | Syafroni | Kritis (`GAP-V2-012`) | `BLOCKED` | `NOT STARTED` | `8/12/18` |
| `V2-WP-060` | David & Rahmat | Naazmi | Syafroni | Rendah (`M-COMM`) | `DEFERRED` | `DEFERRED` | `10/16/24` |

## 6. Capacity and Estimation Method

Estimasi memakai rentang `Optimistic / Likely / Pessimistic` (`O/L/P`) berbasis **kompleksitas & ketidakpastian** (bukan jumlah baris kode), sudah termasuk riset, implementasi, pengujian, review silang, *rework*, penyusunan bukti `docs/laporan/`, dan handover. Durasi kalender tetap **`UNKNOWN`** hingga ketersediaan riil tim dikonfirmasi.

## 7. Parallel Work Waves

Mengikuti `C-02` §12 (`60/60` WP terpetakan):
- **Wave 0 (`10` WP — Selesai/Independen/Regresi Awal):** `David` (`V2-WP-001` selesai PR #60, lengkapi `.md`), `Naazmi` (`V2-WP-003/008/009/039/051`), `Rahmat` (`V2-WP-004/006/007`), `Syafroni & Rahmat` (`V2-WP-053`). FE tidak menyentuh API baru yang belum dikontrak.
- **Wave 1 (`6` WP — `PH-02` & Validasi):** `David` (`V2-WP-002` + `010..013`), `Rahmat` (`V2-WP-014`).
- **Wave 2 (`11` WP — Fondasi, UI Terkait & Pemulihan §11.5):** `Rahmat` (`V2-WP-015/017/019/021/058`), `Syafroni` (`V2-WP-016/018/020/022` mengikuti BE), `Naazmi` (`V2-WP-005`), `David` (`V2-WP-059`).
- **Wave 3 (`21` WP — Transaksi, Kasir, Struk & Laporan):** `Rahmat` (BE `023/025/027/030/032/033/035/037/040/042/057`), `Syafroni` (FE `024/026/028/029/031/034/036/038/041` setelah kontrak/DTO reviewed), `Naazmi` (`V2-WP-043` Looker setelah `042` & QA integrasi).
- **Wave 4–5 (`5` + `7` = `12` WP — Migrasi, Hardware, UAT, Pilot, & Post-Launch):** Wave 4 (`V2-WP-045..049`) dan Wave 5 (`V2-WP-044/050/052/054..056/060`).

## 8. Individual Queues

| Anggota | Antrean Awal (`Wave 0` → `Wave 2`) | Prasyarat | Artefak Diharapkan | Reviewer | Handoff Berikutnya |
| --- | --- | --- | --- | --- | --- |
| **David** | 1. `V2-WP-001` (lengkapi `.md`) → 2. `V2-WP-002` (kejar pengesahan tertulis `14 BIZ + 8 VAL` & `BIZ-21`) → 3. `V2-WP-010..013` → 4. `V2-WP-059` (`BCP/DRP`) | Akses pengelola UMRI | `docs/laporan/V2-WP-001/002.md`, kontrak `PH-02`, dokumen BCP/DRP | `Naazmi` / `Rahmat` | Kunci kontrak untuk `Rahmat` & `Syafroni` |
| **Syafroni** | 1. Review `V2-WP-009` (mitigasi UI `GAP-V2-001`) → 2. `V2-WP-053` (UI close guard bersama `Rahmat`) → 3. `V2-WP-029` (struk) → 4. `V2-WP-016/018/020/028` (setelah API BE) | `V2-WP-003`; kontrak `PH-02` | PR UI, regression test Vitest, `V2-WP-053.md` | `David` / `Naazmi` | Serahkan ke QA `Naazmi` untuk E2E |
| **Rahmat** | 1. `V2-WP-006` (`GAP-083`) → 2. `V2-WP-007` (`GAP-V2-011`) → 3. `V2-WP-053` (BE shutdown) → 4. `V2-WP-015/017/019/027/058` (setelah `PH-02`) | `V2-WP-003`; kontrak `PH-02` | PR BE/migrasi, `node:test`, `V2-WP-006/007/053.md` | `Naazmi` / `David` | Serahkan DTO ke `Syafroni` & uji ke `Naazmi` |
| **Naazmi** | 1. `V2-WP-003` (tutup review & `task-033`) → 2. `V2-WP-009` (regression `GAP-V2-001`) → 3. `V2-WP-008` & `039` → 4. `V2-WP-005` & `051` → 5. `V2-WP-045/048` | Sandbox terisolasi, perangkat uji (`VAL-04`) | `docs/laporan/V2-WP-003/005/008/009/039/051.md`, berita acara fisik | `Rahmat` / `Syafroni` / `David` | Masukan `GO/NO-GO` `V2-WP-049` |

## 9. Candidate Schedule

- **Tidak Ada Tanggal Kalender Fiktif:** Jadwal diurutkan per gerbang (`M-DEMO` → `M-PROD-CORE` → `M-PROD-MIG` → `M-PROD-GO` → `M-COMM`) dengan **buffer 30%**.
- **Tekanan 31 Des 2026 (`REPORTED` 14 Des 2026):** Meski langganan RitelTeam dilaporkan habis 31 Des 2026 tanpa perpanjangan, jadwal **tidak menjanjikan** selesai Januari/Desember apabila `VAL-01..08`, migrasi 50k SKU, uji hardware, restore drill §11.5, UAT, dan pilot belum lulus.

## 10. Review and Integration Plan

- Satu PR per WP/perubahan terfokus; **dilarang** push langsung ke `master`.
- Perubahan pada `PROGRESS.md` dicatat sebagai kandidat pada branch kerja dan direkonsiliasi oleh `David` saat review integrasi tanpa menimpa status anggota lain.

## 11. Backup and Escalation

- **Backup Wajib:** Setiap WP kritis (`GAP-V2-001/004/012`, `GAP-083`, `015`, `019`, `027`, `033`, `037`, `046`, `049`, `058`, `059`) memiliki backup pada §5 agar ketidakhadiran satu anggota tidak menghentikan seluruh tim.
- **Eskalasi:** Jika ditemukan risiko hukum/pajak (`BIZ-06`), sengketa SOP uang/kredit, atau keterbatasan kapasitas teknis mahasiswa, eskalasikan ke `David` + Pengelola UMRI / dosen pembimbing.

## 12. Reporting Workflow

- **Non-coding:** Gunakan [`NON-CODING-REPORT.md`](../../../templates/NON-CODING-REPORT.md) (+ Google Docs bila disyaratkan koordinator).
- **Coding:** Gunakan [`TASK-REPORT.md`](../../../templates/TASK-REPORT.md) & PR terfokus.
- **Mixed:** Gunakan keduanya; wajib memperbarui laporan `docs/laporan/V2-WP-XXX.md` setiap akhir sesi sebelum menutup pekerjaan.

## 13. DoR / DoD

- **Definition of Ready (DoR):** Owner jelas, source ID & kontrak 16-field tersedia, lingkungan sandbox aman (data sintetis), keputusan/kontrak prasyarat siap, dan rencana uji terdefinisi.
- **Definition of Done (DoD):** Seluruh AC lulus pada jalur normal + gagal, bukti perintah/tes nyata dicatat (bukan klaim), review silang independen lulus, laporan `docs/laporan/` & kandidat `PROGRESS.md` diperbarui, status `REVIEW` oleh agent → `DONE` hanya oleh reviewer manusia.

## 14. Tracker Field Mapping

Pemetaan kolom stabil untuk 3 tampilan tracker eksternal `HAHAHA` (**tanpa mengubah tracker live**; eksekusi penulisan menjadi tugas **`C-05`** setelah persetujuan terpisah):

| Tampilan Tracker | Kolom Kunci & Pemetaan dari `C-01`–`C-03` |
| --- | --- |
| **`ROADMAP & TASK V2`** | `WP ID` (`V2-WP-001..060`), `Fase` (`PH-00..10`), `PIC`, `Reviewer`, `Readiness` (`READY`/`CONDITIONAL`/`BLOCKED`/`DEFERRED`), `Work Status` (`NOT STARTED..DONE`), `Target Gate` (`M-DEMO`/`M-PROD-CORE`/`M-PROD-MIG`/`M-PROD-GO`/`M-COMM`) |
| **`PROMPT AI V2`** | `Paket/Prompt ID` (`A-01..04`, `B-01..13`, `C-01..05`, `D-01..05`, `H-01..08`), `Prasyarat`, `Status Review`, `Output Path` |
| **`V2 SIMPEL`** | `WP ID`, `Ringkasan Tugas`, `PIC`, `Status Kerja`, `Blocker Utama` |

## 15. Delivery Risks and Fallbacks

- **Risiko Utama:** Keterlambatan pengesahan tertulis `14 BIZ + 8 VAL` & `BIZ-21`, keterlambatan sampel ekspor RitelTeam sebelum 31 Des 2026, & ketiadaan jam kerja riil.
- **Fallback (`ROADMAP.md` §13):** `Plan B1` (tunda cutover terkendali) atau `Plan B2` (staged rollout inti dengan persetujuan tertulis pengelola & tetap wajib lulus migrasi, hardware, UAT, pilot, & pemulihan §11.5).

### 15.1 Disposisi Isi `TASKS.md` Aktif `v0.4.0` (§9 Kapasitas & PIC)

| Bagian `TASKS.md` `v0.4.0` | Disposisi | Padanan di `C-03` | Alasan |
| --- | --- | --- | --- |
| §9 Kapasitas, PIC dan pelaksanaan | **Diganti draf ini** | §2–§13 (`60` WP Owner/Reviewer/Backup, `O/L/P`, antrean, DoR/DoD) | Diperluas mencakup `V2-WP-053..060`, pemisahan reviewer independen, & skenario kapasitas jujur. |

## 16. Handover to C-04

Paket **`C-04` (`AI-PROMPT-REGISTER.md`)** menerima matriks `60` paket (`V2-WP-001..060`), penugasan PIC & reviewer (yang masih perlu diseimbangkan koordinator), DoR/DoD, serta alur pelaporan `TASK-REPORT`/`NON-CODING-REPORT` untuk menyusun `60` prompt eksekusi individual.

## 17. Quality Gate

### 17.1 Acceptance Criteria Paket `C-03`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `C-03-AC-01` | Each candidate WP has owner/reviewer or clearly unassigned blocker. | `60` baris di §5 memiliki Owner, Reviewer, & Backup. | §5 memuat tepat `60` baris (`V2-WP-001..060`) dengan Owner, Reviewer berbeda, & Backup. | PASS |
| `C-03-AC-02` | Assignments respect role, dependency, actual status & availability; assumptions labeled. | §3 melabeli ketersediaan `UNKNOWN`; §5/§8 menjaga status `V2-WP-001..003`. | Ketersediaan berlabel `UNKNOWN`/`CANDIDATE`; status PR #60 / `002` / `003` dijaga. | PASS |
| `C-03-AC-03` | Independent review for high-risk tasks or explicit escalation. | Reviewer ≠ Owner di seluruh paket berisiko tinggi & eskalasi §11. | §4, §5, & §11 melarang *author-only review* pada uang/stok/auth/migrasi. | PASS |
| `C-03-AC-04` | No fabricated dates, hours, completed status or test evidence. | Tidak ada tanggal kalender fiktif; `O/L/P` berlabel `CANDIDATE`. | §3, §6, & §9 menjaga durasi kalender `UNKNOWN` tanpa klaim selesai palsu. | PASS |
| `C-03-AC-05` | Schedule includes review/QA & external gates; not a guarantee of January delivery. | §9 menyertakan buffer `30%`, gate eksternal, & fallback §15. | §9 menegaskan tekanan 31 Des 2026 tidak menjamin jadwal jika gate gagal. | PASS |
| `C-03-AC-06` | All three tracker views can map by stable ID; no live mutation. | §14 memetakan `ROADMAP & TASK V2`, `PROMPT AI V2`, & `V2 SIMPEL`. | §14 memetakan ketiga tampilan via ID stabil tanpa menyentuh tracker live. | PASS |
| `C-03-AC-07` | Report/checkpoint & parallel merge responsibilities explicit. | §10, §12, & §13 menetapkan aturan laporan, PR, & `PROGRESS.md`. | Alur `TASK-REPORT`/`NON-CODING-REPORT` & rekonsiliasi `PROGRESS.md` eksplisit. | PASS |

### 17.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `18` bagian berurutan | Skrip PowerShell | `18` heading `##` berurutan sesuai struktur minimum `C-03` | PASS |
| `QG-02` | Kelengkapan `60` WP & tabel Markdown | Skrip PowerShell | `60` baris unik `V2-WP-001..060` di §5; `0` mismatch kolom tabel | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah | PASS |
| `QG-04` | Data sensitif & uji fiktif | Inspeksi teks & scope | `0` secret/PII; `0` jam/tanggal selesai fiktif | PASS |

## 18. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | 2026-12-14 | Draf awal paket `C-03`: matriks `60` WP Owner/Reviewer/Backup (`V2-WP-001..060`), skenario kapasitas `UNKNOWN`/`CANDIDATE`, `Wave 0`–`5`, antrean individual 4 anggota, DoR/DoD, pemetaan 3 tampilan tracker, disposisi §9 `v0.4.0`, & `C-03-AC-01..07`. | `DRAFT` — menunggu review koordinator |
