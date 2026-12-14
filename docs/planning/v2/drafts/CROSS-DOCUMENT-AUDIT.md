# CROSS-DOCUMENT-AUDIT.md

## 1. Document Control

| Field | Nilai |
| --- | --- |
| Document ID | `D-01` |
| Title | Cross-Document Consistency & Release Governance Audit — SAM Mart POS V2 |
| Version | `0.1.0-DRAFT` |
| Status | `REVIEW` (kandidat audit Batch D; belum ada revisi otomatis lintas dokumen) |
| Author / Role | Independent Technical Documentation Auditor & Release Governance Reviewer (AI Agent) |
| Reviewer | David (Koordinator), Naazmi (QA/Dokumentasi), Rahmat (Backend), Syafroni (Frontend) |
| Branch | `docs/d-01-cross-audit` |
| Baseline Audit SHA | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` perubahan kode aplikasi hingga `HEAD`) |
| Current Master / HEAD SHA | `12de6c89dbca573f8255e73f18643a8ca6fc69f6` (`origin/master`, pasca squash-merge PR #64 Batch B & PR #65 Batch C) |
| Audit Date | `2026-12-14` |
| Prerequisites | `B-01..B-13`, `C-01..C-05` (beserta `60` file prompt `V2-WP-001..060.md`), `A-01..A-04` |
| Next Package | `D-02` (hanya dimulai setelah review koordinator) |

> **Prinsip Audit:** Dokumen ini bersifat **audit read-only** terhadap seluruh artefak aktif, baseline `Batch A`, draf `Batch B` (`13` dokumen), dan draf `Batch C` (`5` dokumen + `60` prompt). Sesuai kontrak `D-01`, temuan tidak disembunyikan, dokumen lain tidak direvisi diam-diam, dan status `BLOCKED`/`NOT RUN`/`REPORTED` tetap dipertahankan sampai ada bukti verifikasi atau pengesahan tertulis.

---

## 2. Audit Scope and Source Inventory

Audit mencakup **4 lapisan artefak** pada checkout `12de6c89dbca573f8255e73f18643a8ca6fc69f6`:

| Lapisan | Artefak yang Diperiksa | Jumlah | Versi / Status Terverifikasi | Keterbatasan Akses |
| --- | --- | --- | --- | --- |
| Baseline `Batch A` | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md), [`FEATURE-INVENTORY.md`](../baseline/FEATURE-INVENTORY.md), [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md), [`DECISION-REGISTER.md`](../baseline/DECISION-REGISTER.md), [`MANIFEST.sha256`](../MANIFEST.sha256), [`MANIFEST.archive.sha256`](../MANIFEST.archive.sha256) | `4` dok + `2` manifest | `0.1.1`, `0.1.0`, `0.2.0`, `0.1.1` | Dibaca/diverifikasi via checksum & metadata |
| Dokumen Aktif Repo | [`AGENTS.md`](../../../../AGENTS.md), [`PROGRESS.md`](../../../../PROGRESS.md), [`PROJECT-CONTEXT.md`](../../../../PROJECT-CONTEXT.md), [`CONTEXT.md`](../../../../CONTEXT.md), [`HANDOVER.md`](../../../HANDOVER.md), `docs/product/*`, `docs/architecture/*`, `docs/security/*`, `docs/research/*` | `15` dok aktif | `PROGRESS.md` `0.4.0`, `PRD.md` `v0.4.0`, `DECISIONS.md` `v0.2.3`, `TASKS.md` `v0.4.0`, `HANDOVER.md` `0.1.1`, `ARCHITECTURE.md` `v0.3.0`, `DATABASE.md` `v0.3.0`, `AUTHORIZATION.md` `v0.3.0` | `docs/product/PROJECT-CONTEXT.md` tidak ada (`MISSING` di folder tersebut; file aktif berada di root `PROJECT-CONTEXT.md`) |
| Draf `Batch B` (`B-01..B-13`) | `13` draf di `docs/planning/v2/drafts/` (`PROJECT-CONTEXT`, `REQUIREMENTS`, `FEATURES`, `DECISIONS`, `PRD`, `DATABASE`, `ARCHITECTURE`, `AUTHORIZATION`, `ROADMAP`, `TASKS`, `OBSERVATION-CHECKLIST`, `GAP-ANALYSIS`, `HANDOVER`) | `13` draf + `13` laporan `docs/laporan/B-01..13.md` | `0.2.0-DRAFT` – `0.5.0-DRAFT` (seluruhnya sudah merge ke `master` via PR #64) | Audit dilakukan terhadap isi aktual file pasca PR #64 |
| Draf `Batch C` (`C-01..C-05`) | [`WORK-PACKAGE-CONSOLIDATION.md`](./WORK-PACKAGE-CONSOLIDATION.md), [`DEPENDENCY-AND-PRIORITY.md`](./DEPENDENCY-AND-PRIORITY.md), [`TEAM-ALLOCATION.md`](./TEAM-ALLOCATION.md), [`AI-PROMPT-REGISTER.md`](./AI-PROMPT-REGISTER.md), [`TRACKER-SYNC-PLAN.md`](./TRACKER-SYNC-PLAN.md), `prompts/V2-WP-001..060.md` | `5` draf + `60` prompt + `5` laporan `C-01..05.md` | `0.1.0-DRAFT` (sudah merge ke `master` via PR #65) | `TRACKER-SYNC-PLAN.md` hanya preview lokal; konektor Google Sheets live tidak tersedia |

---

## 3. Version / SHA Consistency

1. **Perbandingan SHA:**
   - Baseline audit `A-03` dan seluruh draf `Batch B` (`B-01..B-13`) merujuk commit `09d990f56f157328da40327a3cff90b8c2cf4bc2`.
   - `HEAD` saat audit adalah `12de6c89dbca573f8255e73f18643a8ca6fc69f6` (`origin/master` setelah squash-merge PR #64 Batch B pada `959babe` dan PR #65 Batch C pada `12de6c8`).
   - Hasil `git diff --name-only 09d990f56f157328da40327a3cff90b8c2cf4bc2..HEAD -- backend frontend electron package.json package-lock.json` menghasilkan **`0` file berubah**. Artinya, **tidak ada perubahan kode aplikasi, skema SQLite, maupun dependensi** sejak baseline audit `09d990f`.
2. **Inkonsistensi Versi & Status Checkpoint:**
   - [`PROGRESS.md`](../../../../PROGRESS.md) masih versi `0.4.0` (referensi PR #62 @ `487839e`) dan belum mencerminkan integrasi Batch B (PR #64 @ `959babe`) maupun Batch C (PR #65 @ `12de6c8`) — dicatat sebagai **`FND-01` (`HIGH`)**.
   - `8` draf utama Batch B (`REQUIREMENTS`, `FEATURES`, `DECISIONS`, `PRD`, `GAP-ANALYSIS`, `TASKS`, `OBSERVATION-CHECKLIST`, `HANDOVER`) hanya mencatat `09d990f` dan belum mencantumkan `959babe`/`12de6c8` karena ditulis sebelum PR #64/#65 merged — dicatat sebagai **`FND-11` (`MEDIUM`)**.
   - Metadata dokumen aktif pada draf sudah konsisten dengan baseline aktual: `PRD.md` `v0.4.0` (rekonsiliasi `REV-A04-01`), `DECISIONS.md` `v0.2.3` (`REV-A03-01`), `TASKS.md` `v0.4.0`, `ARCHITECTURE.md` `v0.3.0`, `DATABASE.md` `v0.3.0`, `AUTHORIZATION.md` `v0.3.0`, `HANDOVER.md` `0.1.1`.
   - [`PROJECT-CONTEXT.md`](../../../../PROJECT-CONTEXT.md) berada di root repository (`v0.1.1`), tidak berada di `docs/product/PROJECT-CONTEXT.md` — dicatat sebagai **`FND-09` (`MEDIUM`)**.
3. **Verifikasi Manifest Baseline:**
   - `docs/planning/v2/MANIFEST.sha256` (`29` entri): `0/29` pada byte mentah Windows (akibat konversi `CRLF` oleh Git) dan **`29/29` PASS** dengan normalisasi `LF` sesuai [`docs/planning/v2/README.md`](../README.md).
   - `docs/planning/v2/MANIFEST.archive.sha256` (`29` entri): `2/29` byte mentah, `26/29` LF-normalized. Ketiga entri yang berbeda pada LF-normalized adalah: (a) `baseline/DECISION-REGISTER.md` (`b421b6750fa3`) dan (b) `baseline/GAP-ANALYSIS.md` (`9efb5f3aaf9b`) yang merupakan variasi historis `CRLF` pra-integrasi Git (byte mentah cocok `100%`, telah dinormalisasi LF di `MANIFEST.sha256` sesuai [`README.md`](../README.md)), serta (c) `README.md` (`97179589a456` di arsip vs `c0f8e8601684` LF di repo) karena `README.md` diperbarui sah saat integrasi Batch H PR #63 (`FND-12` `INFO`).

---

## 4. Product Scope Consistency

1. **Identitas & Konteks Operasi:** Konsisten di seluruh dokumen (`SAM Mart POS` UMRI; target biaya langganan Rp0; 1 PC kasir baseline; 2 shift berurutan; arsitektur lokal offline-first).
2. **Kandidat P0 (`118 P0`) vs Paket Kerja (`60 WP`):**
   - `A-04` (`DECISION-REGISTER.md`) dan `B-03` (`FEATURES.md`) konsisten memperlakukan `118 P0`, `65 P1`, `16 P2`, `2 P3` (`201 INV`) sebagai **kandidat disposisi kapabilitas**, bukan 118 task implementasi terpisah.
   - `C-01` (`WORK-PACKAGE-CONSOLIDATION.md`) memetakan ulang menjadi `52` WP repo + `4` kandidat tracker (`V2-WP-053..056`) + `4` paket baru (`V2-WP-057..060`) = `60` WP total.
3. **Fakta Baru `14 Desember 2026` (`REPORTED`):**
   - `HANDOVER.md` (`0.2.0-DRAFT`), `C-01..C-04` mencatat 8 fakta yang dilaporkan koordinator `David` (`14 Des 2026`): langganan `RitelTeam` habis `31 Des 2026` tanpa perpanjangan, kredit member hari pertama, pembelian tempo + peringatan jatuh tempo di dashboard admin, HP kasir cek `QRIS BRI`, pajak `11%`, kas keluar supplier dari laci, backup Google Drive otomatis, dan monitoring read-only full offline.
   - Seluruh draf konsisten memberi label `REPORTED` (bukan pengesahan resmi pengelola), namun tekanan jadwal `31 Des 2026` memperbesar risiko terhadap blocker produksi yang belum tutup (`FND-08` `CRITICAL`).
4. **Cakupan `REQUIREMENTS.md` (`0.2.0-DRAFT`):** Terdapat `8` baris kebutuhan fungsional (`FR-019`, `FR-029`, `FR-034`, `FR-040`, `FR-041`, `FR-059`, `FR-073`, `FR-075`) dan `4` baris SHA-256 sumber yang terpotong dengan elipsis (`…`) pada tabel — dicatat sebagai **`FND-03` (`HIGH`)**.

---

## 5. Decision and Policy Consistency

1. **Keputusan `§11.5` Koordinator:** Pemulihan produksi wajib siap sebelum produksi — tercatat konsisten di `DECISIONS.md` (`0.2.0-DRAFT`), `PRD.md` (`0.5.0-DRAFT`), `HANDOVER.md` (`0.2.0-DRAFT`), dan `C-01..C-05`.
2. **Keputusan `BIZ-21` (`SYSTEM_ADMIN`):** Di Batch B–C tercatat bahwa pengelola setuju secara lisan menurut laporan `David` (`14 Des 2026`), namun **belum ada pengesahan tertulis**. Status wajib tetap `CONDITIONAL` / menunggu pengesahan tertulis (`FND-08`).
3. **Placeholder Audit di `DECISIONS.md`:** Baris 295 [`DECISIONS.md`](./DECISIONS.md#L295) memuat token `AUD-...` yang belum merujuk ID audit spesifik (`GAP-V2-012` / `GAP-096`) — dicatat dalam **`FND-03` (`HIGH`)**.
4. **Pemisahan Blokir Hari-1 vs Aktivasi Fitur (`REV-A04-06`):** Konsisten dijaga antara `DECISIONS.md` (`0.2.0-DRAFT`), `PRD.md` (`0.5.0-DRAFT`), dan `ROADMAP.md` (`0.2.0-DRAFT`): tidak ada aturan bisnis `PENDING` yang di-hardcode sebagai keputusan final.

---

## 6. Architecture / Database Consistency

1. **Backend HTTP (`node:http` vs `Express`):**
   - [`ARCHITECTURE.md`](./ARCHITECTURE.md) (`0.4.0-DRAFT`) dan [`DECISIONS.md`](./DECISIONS.md) (`0.2.0-DRAFT`) konsisten menyatakan backend aktual memakai **native Node.js `node:http`** (`backend/src/http/app.ts`) dan keputusan `DR-V2-001` merekomendasikan mempertahankan `node:http`.
   - Kata `Express` masih muncul di `6` draf (`DECISIONS.md` 10x, `PROJECT-CONTEXT.md` 5x, `ARCHITECTURE.md` 2x, `GAP-ANALYSIS.md` 2x, `PRD.md` 2x, `HANDOVER.md` 1x) khusus dalam konteks jejak historis `DEC-010` (`SUPERSEDED` / usulan awal) — konsisten secara historis, tetap perlu dijaga agar tidak dibaca sebagai stack aktif (`FND-10` `LOW`).
2. **Skema SQLite & Migrasi:**
   - [`DATABASE.md`](./DATABASE.md) (`0.4.0-DRAFT`) menjaga integritas 4 migrasi aktual, prosedur rebuild tabel `users` dengan kontrol `PRAGMA foreign_keys` di luar transaksi migrasi + `PRAGMA foreign_key_check` di dalam transaksi, serta mencegah duplikasi transaksi pada retry.
   - `0` perubahan executable migration pada `master` `12de6c8`.

---

## 7. Authorization Consistency

1. **Role Aktual vs Target:**
   - Seluruh draf (`AUTHORIZATION.md` `0.4.0-DRAFT`, `DATABASE.md` `0.4.0-DRAFT`, `PRD.md` `0.5.0-DRAFT`, `ARCHITECTURE.md` `0.4.0-DRAFT`) konsisten membedakan **2 role aktual** (`ADMIN`, `CASHIER`) dari **4 role desktop target** (`SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`), plus profil online read-only (`Manajer`, `Owner`) dan portal autentikasi terpisah untuk developer (`SYSTEM_ADMIN`).
2. **Batasan Hak Akses Teknis:**
   - `SYSTEM_ADMIN` dibatasi pada pemeliharaan teknis/diagnostik berizin dan **tidak** diberi akses mengubah uang/stok secara bebas atau melakukan remote write tanpa keputusan.
   - Prosedur `emergency_recovery_tokens` di [`AUTHORIZATION.md`](./AUTHORIZATION.md) (`0.4.0-DRAFT`) sudah memuat jalur penerbitan/pembaruan offline saat akun terkunci.
   - Persetujuan tertulis pengelola untuk `BIZ-21` (`SYSTEM_ADMIN`) tetap `PENDING` (`FND-08`).

---

## 8. Financial / Inventory Consistency

1. **Representasi Uang & Presisi (`REV-A04-05`):**
   - `DATABASE.md` (`0.4.0-DRAFT`), `DECISIONS.md` (`0.2.0-DRAFT`), `PRD.md` (`0.5.0-DRAFT`), dan `GAP-ANALYSIS.md` (`0.3.0-DRAFT`) konsisten menempatkan fixed-point skala `100` sebagai **`CANDIDATE`** (bukan keputusan final) sebelum evaluasi presisi harga satuan pecahan, HPP, konversi kemasan, pembulatan, dan batas safe integer.
2. **Integritas Checkout & Stok:**
   - `ARCHITECTURE.md` (`0.4.0-DRAFT`) dan `PRD.md` (`0.5.0-DRAFT`) selaras: `POST /checkout/commit` hanya dijalankan setelah verifikasi pembayaran berhasil; status `UNKNOWN/PENDING` menahan commit (`FLOW-04` / `DB-INV-07`).
   - `GAP-V2-001` (ketidaksesuaian harga UI/backend) dan `GAP-V2-003` (`LIMIT 1`/`MIN(id)` single-payment) tetap berstatus **`OPEN`** sampai regression test dan perbaikan terverifikasi.
   - Pajak `11%`, kredit member hari-1, pembayaran supplier tempo, dan kas keluar supplier dari laci tetap berstatus `REPORTED` / menunggu pengesahan SOP pengelola (`FND-08`).

---

## 9. Reliability and Support Consistency

1. **Minimum Pemulihan Produksi (`§11.5` & Residual `A-04`):**
   - `HANDOVER.md` (`0.2.0-DRAFT`), `ARCHITECTURE.md` (`0.4.0-DRAFT`), `AUTHORIZATION.md` (`0.4.0-DRAFT`), dan `DECISIONS.md` (`0.2.0-DRAFT`) selaras mempertahankan: (a) emergency account recovery, (b) restore teruji (`docs/security/BACKUP_RECOVERY.md` §6 dengan batas validasi), dan (c) petugas cadangan sebagai syarat sebelum produksi, tanpa melemahkan minimum pemulihan.
2. **Support Bundle (`REV-A04-03`):** Diagnostik dasar dipisahkan sebagai kandidat subset produksi, sementara Support Bundle komprehensif (`INV-DOM20-003`) tetap pada fase komersial.
3. **Kesenjangan Prosedur Operator (`FR-077`):** [`HANDOVER.md`](./HANDOVER.md) §13 masih berstatus `INCOMPLETE` (`B-13-AC-03` `PARTIAL`) karena langkah operator belum tervalidasi pada PC/perangkat toko (`FND-06` `MEDIUM`).
4. **Blocker Keandalan Terbuka:** `GAP-V2-004` (close guard & graceful shutdown), `GAP-V2-012` (BCP/DRP), dan `GAP-083` (race condition sinkronisasi Excel) tetap `OPEN`.

---

## 10. Release Gate Consistency

| Gate Rilis | Status di Audit A-03 (`09d990f`) | Status di Draf Batch B–C (`12de6c8`) | Keterangan Konsistensi |
| --- | --- | --- | --- |
| Demo Sandbox (`14 Des 2026`) | `CONDITIONAL` | `CONDITIONAL` | Konsisten; bukti demo sandbox aktual tetap memerlukan verifikasi perangkat/eksekusi |
| Produksi (`Jan 2027` bersyarat / tekanan `31 Des 2026` `REPORTED`) | `FAIL` | `FAIL` (`BLOCKED`) | Konsisten; terblokir oleh `GAP-V2-001`, `GAP-V2-004`, `GAP-V2-012`, `GAP-083`, migrasi `RitelTeam`, uji hardware fisik, dan pengesahan tertulis `BIZ` |
| Komersial | `FAIL` | `FAIL` (`BLOCKED`) | Konsisten; membutuhkan Support Bundle komprehensif (`INV-DOM20-003`), multi-outlet (`GAP-V2-016B`), dan validasi ToS/biaya |

> **Penegasan Audit:** Tidak ada dokumen Batch B maupun Batch C yang menyatakan `PASS` atau `GO` produksi secara palsu. Tekanan tanggal `31 Des 2026` (`REPORTED`) tidak menurunkan syarat gate produksi.

---

## 11. Backlog and Tracker Consistency

1. **Konsolidasi `60` Work Package (`C-01`–`C-04`):**
   - `52` WP repo (`V2-WP-001..052`) + `4` kandidat tracker (`V2-WP-053..056`) + `4` paket usulan baru (`V2-WP-057..060`) = **`60` WP unik** terverifikasi identik pada [`WORK-PACKAGE-CONSOLIDATION.md`](./WORK-PACKAGE-CONSOLIDATION.md), [`DEPENDENCY-AND-PRIORITY.md`](./DEPENDENCY-AND-PRIORITY.md), [`TEAM-ALLOCATION.md`](./TEAM-ALLOCATION.md), [`AI-PROMPT-REGISTER.md`](./AI-PROMPT-REGISTER.md), dan `60` file di `docs/planning/v2/drafts/prompts/`.
   - `V2-WP-057..060` tetap berstatus `PROPOSED` menunggu persetujuan ID oleh koordinator (`FND-07` `MEDIUM`).
   - `TASKS.md` (`0.5.0-DRAFT`) mencatat `B-10-AC-05` `PARTIAL (PENDING C-01)` hingga integrasi final `C-01` ke dokumen aktif (`FND-07`).
2. **Readiness `C-02` (`DEPENDENCY-AND-PRIORITY.md`):**
   - Hitungan terkoreksi dan konsisten: **`5` `READY` + `16` `CONDITIONAL` + `35` `BLOCKED` + `4` `DEFERRED` = `60` WP**.
3. **Ketimpangan Reviewer `C-03` (`TEAM-ALLOCATION.md`):**
   - Temuan terbuka tercatat konsisten di `C-03` dan `C-04`: `Naazmi` memegang `24` reviewer + `23` backup (`9` owner), sedangkan `Syafroni` hanya `3` reviewer (`13` owner). Status alokasi tetap `tentative` menunggu rebalancing koordinator (`FND-04` `HIGH`).
4. **Sinkronisasi Tracker `C-05` (`TRACKER-SYNC-PLAN.md`):**
   - Hanya berisi `LOCAL SYNC PLAN`; Stage 1 (`readback` spreadsheet live `HAHAHA`), Stage 2 (`targeted cell edit`), dan Stage 3 (`verifikasi readback`) seluruhnya **`NOT RUN`** (`FND-05` `HIGH`).

---

## 12. Test Evidence Review

1. **Bukti Historis vs Kondisi Saat Ini:**
   - Seluruh draf (`B-01..B-13` dan `C-01..C-05`) secara jujur memisahkan hasil tes historis **`509/509 PASS`** (`8` desktop, `218` backend, `283` frontend + typecheck PASS) pada baseline commit `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`8 Desember 2026`) dari eksekusi baru.
   - Tidak ada klaim tes aplikasi baru (`PASS` fiktif) pada Batch B, Batch C, maupun Batch D (`0` perubahan kode).
2. **Pengujian yang Masih `NOT RUN` / `BLOCKED`:**
   - Uji migrasi data `RitelTeam`, uji hardware fisik (scanner, printer thermal, laci kasir, PC target toko), benchmark performa offline, uji restore database pada PC target, serta UAT kasir/pengelola seluruhnya **`NOT RUN`** / **`BLOCKED`**.
3. **Keterlacakan Review `REV-A02` / `REV-A03` / `REV-A04`:**
   - `REV-A02-01..08`, `REV-A03-01..09`, dan `REV-A04-01..08` tetap terlacak pada draf `FEATURES.md`, `DECISIONS.md`, `GAP-ANALYSIS.md`, `ARCHITECTURE.md`, dan `PRD.md` (termasuk pemisahan `GAP-V2-016A/B`, `40/41` gate, `197` file teridentifikasi, dan regression test mitigasi `GAP-V2-001`).

---

## 13. Agent Governance Review

1. **Kepatuhan Batch H (`AGENTS.md` & `PROGRESS.md`):**
   - Seluruh draf Batch B dan Batch C menggunakan folder staging `docs/planning/v2/drafts/` dan laporan `docs/laporan/` tanpa menimpa dokumen aktif (`docs/product/*`, `docs/architecture/*`, `docs/security/*`, `docs/research/*`, `docs/HANDOVER.md`) maupun spreadsheet `HAHAHA`.
   - Perubahan lokal user (`.ua/`, `audit-input/`, `dist-demo-release/`, `set-sandi-qa.mjs`) terjaga aman.
2. **Kesenjangan Checkpoint `PROGRESS.md`:**
   - [`PROGRESS.md`](../../../../PROGRESS.md) belum diperbarui sejak `0.4.0` (`487839e`), sehingga tidak mencerminkan status `master` aktual (`12de6c8`) untuk Batch B dan Batch C (`FND-01` `HIGH`).

---

## 14. Structural Validation

Pemeriksaan terprogram (Python) pada `18` draf `docs/planning/v2/drafts/*.md` dan `60` prompt `docs/planning/v2/drafts/prompts/*.md` menghasilkan:

| Pemeriksaan | Lingkup | Hasil Aktual | Catatan |
| --- | --- | --- | --- |
| Validitas kolom tabel Markdown | `18` draf + `60` prompt | **`0` mismatch kolom** | Seluruh baris tabel memiliki jumlah kolom sesuai header |
| Tautan relatif draf utama | `18` draf `docs/planning/v2/drafts/*.md` | **`0` broken link** | Seluruh tautan relatif antar-draf dan ke dokumen aktif resolve |
| Tautan relatif `60` file prompt | `60` file `docs/planning/v2/drafts/prompts/*.md` | **`53` broken link** (`FAIL`) | `53` file memakai `../../../templates/...` (seharusnya `../../../../templates/...`) — **`FND-02`** |
| Pemotongan sel / elipsis | `18` draf `docs/planning/v2/drafts/*.md` | **`13` baris** (`12` di `REQUIREMENTS.md`, `1` di `DECISIONS.md`) | `8` kebutuhan `FR-*` & `4` SHA di `REQUIREMENTS.md` terpotong `…`; `1` token `AUD-...` di `DECISIONS.md:295` — **`FND-03`** |
| Verifikasi `MANIFEST.sha256` | `29` file baseline & prompt v2.0 | **`29/29` PASS** (LF-normalized) | `0/29` raw di Windows karena `CRLF`; konsisten dengan metode `docs/planning/v2/README.md` |

---

## 15. Findings Register

| Finding ID | Severity | File / Lokasi / ID Terdampak | Expected | Actual | Dampak | Owner | Remediasi yang Diperlukan | Bukti / Verifikasi | Konsekuensi Gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `FND-01` | `HIGH` | [`PROGRESS.md`](../../../../PROGRESS.md) (`0.4.0` @ `487839e`) | Mencerminkan merge PR #64 Batch B (`959babe`) & PR #65 Batch C (`12de6c8`) | Masih berhenti di `0.4.0` (`487839e`, Batch H DONE) | Agent sesi baru bisa salah membaca status Batch B & C | David | Perbarui `PROGRESS.md` ke status terbaru saat integrasi D-02/penutupan Batch D | `0.4.0` pada `PROGRESS.md` vs `HEAD` `12de6c8` | Menahan klaim sinkronisasi governance `Batch D` |
| `FND-02` | `HIGH` | `53` file di `docs/planning/v2/drafts/prompts/V2-WP-*.md` | Tautan template mengarah ke `../../../../templates/(TASK\|NON-CODING)-REPORT.md` | Memakai `../../../templates/...` (mengarah ke `docs/planning/templates/` yang tidak ada) | Agent eksekutor WP gagal membuka template laporan dari link relatif | Rahmat / Naazmi | Perbaiki prefix `../../../templates/` menjadi `../../../../templates/` pada 53 prompt | Script audit tautan: `53` broken links | Memblokir finalisasi paket prompt `C-04` sebelum integrasi |
| `FND-03` | `HIGH` | [`REQUIREMENTS.md`](./REQUIREMENTS.md) (§2 SHA & `FR-019, 029, 034, 040, 041, 059, 073, 075`); [`DECISIONS.md`](./DECISIONS.md#L295) (`AUD-...`) | Teks lengkap tanpa elipsis `…` dan ID audit spesifik | `12` baris tabel `REQUIREMENTS.md` terpotong `…`; `DECISIONS.md:295` berisi `AUD-...` | Risiko hilangnya detail acceptance/scope saat migrasi ke dokumen aktif | David / Naazmi | Pulihkan teks utuh 8 `FR-*` & 4 SHA penuh di `REQUIREMENTS.md` serta ganti `AUD-...` dengan ID gap valid | Script audit elipsis & baris 295 `DECISIONS.md` | Menahan integrasi final `B-02` & `B-04` |
| `FND-04` | `HIGH` | [`TEAM-ALLOCATION.md`](./TEAM-ALLOCATION.md), [`AI-PROMPT-REGISTER.md`](./AI-PROMPT-REGISTER.md) | Beban reviewer seimbang antar 4 anggota tim | `Naazmi` 24 reviewer / 23 backup vs `Syafroni` 3 reviewer; status `tentative` | Bottleneck review QA & risiko keterlambatan eksekusi | David | Rebalance penugasan reviewer sebelum mengunci eksekusi WP | Tercatat terbuka di `C-03` & `C-04` | Memblokir penguncian baseline final & jadwal eksekusi |
| `FND-05` | `HIGH` | [`TRACKER-SYNC-PLAN.md`](./TRACKER-SYNC-PLAN.md) | Readback & sinkronisasi live spreadsheet `HAHAHA` terverifikasi | Stage 1–3 berstatus `NOT RUN`; hanya `LOCAL SYNC PLAN` | Tracker eksternal tim belum sinkron dengan 60 WP konsolidasi | David | Jalankan Stage 1–3 dengan izin koordinator saat konektor tersedia | `TRACKER-SYNC-PLAN.md` | Memblokir rekomendasi baseline final & klaim sinkronisasi live |
| `FND-06` | `MEDIUM` | [`HANDOVER.md`](./HANDOVER.md) §13 (`FR-077`, `B-13-AC-03`) | Prosedur operator harian lengkap & terverifikasi | Status `INCOMPLETE` (`PARTIAL`), menunggu verifikasi perangkat toko | Risiko miskomunikasi operasional kasir saat serah terima | Naazmi / David | Lengkapi & uji prosedur operator pada perangkat target sebelum pilot | `HANDOVER.md` §13 & `B-13.md` | Syarat sebelum uji pilot / produksi |
| `FND-07` | `MEDIUM` | `V2-WP-057..060` (`C-01`–`C-04`), [`TASKS.md`](./TASKS.md) (`B-10-AC-05`) | Seluruh ID WP disetujui & crosswalk `TASKS.md` final | `V2-WP-057..060` `PROPOSED`; `B-10-AC-05` `PARTIAL (PENDING C-01)` | 4 paket baru belum resmi masuk backlog aktif | David | Sahkan ID `V2-WP-057..060` dan gabungkan crosswalk `C-01` ke `TASKS.md` | `C-01`–`C-04` & `TASKS.md` | Menahan integrasi final `TASKS.md` |
| `FND-08` | `CRITICAL` | [`DECISIONS.md`](./DECISIONS.md) (`BIZ-21`), [`HANDOVER.md`](./HANDOVER.md), `C-01`–`C-04` | Pengesahan tertulis pengelola untuk `14 BIZ` pemblokir produksi Hari-1, `BIZ-21`, & `8` fakta `14 Des 2026` | `BIZ-21` baru persetujuan lisan (`David`); 8 fakta berstatus `REPORTED`; tekanan `RitelTeam` habis `31 Des 2026` | Risiko implementasi aturan bisnis/keamanan tanpa otorisasi resmi & tekanan cutover | David (eskalasi ke Pengelola SAM Mart) | Dapatkan pengesahan tertulis pengelola untuk `14 BIZ` pemblokir produksi Hari-1 (`BIZ-01, 02, 04..08, 17..21, 23, 24`, plus `BIZ-12/13` bila kredit Hari-1 diaktifkan); fitur opsional (`BIZ-03, 09..11, 14..16, 22, 25`) ditangani pada gerbang aktivasi terpisah | Tercatat di `HANDOVER.md`, `DECISIONS.md`, & `C-01..04` | **`BLOCKER` mutlak untuk Produksi (`FAIL`)** |
| `FND-09` | `MEDIUM` | Referensi path `docs/product/PROJECT-CONTEXT.md` | Path menunjuk dokumen aktif yang benar | `docs/product/PROJECT-CONTEXT.md` tidak ada (`MISSING`); file aktif ada di root [`PROJECT-CONTEXT.md`](../../../../PROJECT-CONTEXT.md) | Tautan atau acuan path bisa membingungkan saat integrasi | David / Naazmi | Pastikan integrasi `B-01` menargetkan root `PROJECT-CONTEXT.md` (atau mendokumentasikan pemindahan folder secara eksplisit) | Cek keberadaan file OS: `False` di `docs/product/` vs `True` di root | Perlu klarifikasi path sebelum integrasi `Batch B` |
| `FND-10` | `LOW` | `6` draf (`DECISIONS`, `PROJECT-CONTEXT`, `ARCHITECTURE`, `GAP-ANALYSIS`, `PRD`, `HANDOVER`) | `node:http` sebagai stack aktif; `Express` hanya histori `DEC-010` | Sudah dibedakan sebagai histori, namun `Express` masih muncul `22` kali lintas 6 draf | Potensi salah tafsir jika dibaca terpotong tanpa konteks `DR-V2-001` | Rahmat / David | Pertahankan catatan eksplisit bahwa `Express` `SUPERSEDED` oleh `node:http` aktual | Audit istilah `Express` vs `node:http` | Non-blocking (editorial) |
| `FND-11` | `MEDIUM` | `8+` draf Batch B (`REQUIREMENTS`, `FEATURES`, `DECISIONS`, `PRD`, `GAP-ANALYSIS`, `TASKS`, `OBSERVATION-CHECKLIST`, `HANDOVER`) | Mencatat baseline SHA terbaru saat integrasi final | Hanya merujuk `09d990f` (belum mencatat `959babe` / `12de6c8`) | Jejak histori SHA antara Batch B dan Batch C terputus jika tidak diselaraskan saat integrasi | David | Perbarui metadata baseline SHA saat rekonsiliasi integrasi `D-02` / Batch akhir | Audit SHA pada 8 draf Batch B | Non-blocking untuk audit; wajib saat integrasi |
| `FND-12` | `INFO` | [`MANIFEST.sha256`](../MANIFEST.sha256) & [`MANIFEST.archive.sha256`](../MANIFEST.archive.sha256) | Verifikasi deterministik lintas OS & klasifikasi `26/29` arsip | `MANIFEST.sha256` `29/29` PASS LF-normalized (`0/29` raw CRLF); `MANIFEST.archive.sha256` `26/29` LF (`2` variasi CRLF historis + `1` `README.md` diperbarui di PR #63) | Tidak ada kerusakan isi; perbedaan arsip terdokumentasi di `README.md` | Naazmi | Gunakan `MANIFEST.sha256` (LF-normalized) sesuai [`README.md`](../README.md) | Script checksum Python | `PASS` (`MANIFEST.sha256` `29/29`; arsip `3` selisih terdokumentasi) |

---

## 16. Remediation Plan

Urutan remediasi yang direkomendasikan sebelum rekomendasi baseline final (`D-02` & integrasi dokumen aktif):

| Urutan | Paket / Pemilik | Aksi Remediasi | Finding Terkait | Kriteria Re-Review |
| --- | --- | --- | --- | --- |
| `1` | `C-04` prompts (`Rahmat` / `Naazmi`) | Perbaiki `53` tautan relatif template pada `docs/planning/v2/drafts/prompts/V2-WP-*.md` (`../../../templates/` -> `../../../../templates/`). | `FND-02` | Script link check menghasilkan `0` broken link pada 60 prompt. |
| `2` | `B-02` & `B-04` (`David` / `Naazmi`) | Pulihkan teks utuh `8` `FR-*` & `4` SHA penuh di `REQUIREMENTS.md` serta ganti `AUD-...` di `DECISIONS.md:295`. | `FND-03` | `0` elipsis pemotongan tabel dan ID audit terverifikasi. |
| `3` | `C-01`–`C-03` & `B-10` (`David`) | Putuskan ID `V2-WP-057..060`, seimbangkan beban reviewer `C-03`, dan selaraskan crosswalk `TASKS.md`. | `FND-04`, `FND-07` | Tidak ada paket berstatus `PROPOSED`/`tentative` pada alokasi final. |
| `4` | `Batch D` / `D-02` (`David`) | Tetapkan target path `PROJECT-CONTEXT.md`, perbarui referensi SHA ke `12de6c8`+, dan perbarui `PROGRESS.md`. | `FND-01`, `FND-09`, `FND-11` | `PROGRESS.md` sinkron dengan `HEAD` dan seluruh path target integrasi valid. |
| `5` | Tracker & Operasional (`David` / `Naazmi`) | Eksekusi Stage 1–3 `TRACKER-SYNC-PLAN.md`, lengkapi `HANDOVER.md` §13 (`FR-077`), dan kejar pengesahan tertulis pengelola (`BIZ-21` & 8 fakta `14 Des 2026`). | `FND-05`, `FND-06`, `FND-08` | Bukti readback spreadsheet + dokumen pengesahan tertulis tersimpan. |

---

## 17. Limitations

1. **Tidak Ada Eksekusi Runtime Aplikasi:** Audit hanya memeriksa dokumen, metadata Git, dan integritas struktural Markdown; tidak menjalankan `npm test`, build Electron, atau uji perangkat toko (`NOT RUN` di paket ini).
2. **Tidak Ada Akses Google Sheets Live:** Status kesesuaian dengan spreadsheet eksternal `HAHAHA` tetap mengacu pada preview lokal `TRACKER-SYNC-PLAN.md` (`C-05`).
3. **Tidak Ada Pengesahan Tertulis Pengelola:** Seluruh item `BIZ-*` dan fakta baru `14 Des 2026` tetap bergantung pada validasi formal pengelola SAM Mart UMRI.

---

## 18. Quality Gate

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `D-01-AC-01` | Seluruh 13 dokumen Batch B dan artefak Batch C direview atau sumber hilang dicatat eksplisit. | `13` draf `B-01..13`, `5` draf `C-01..05`, `60` prompt, `15` dok aktif, `4` baseline `A-01..04` diaudit. | Seluruh artefak terinventarisasi pada §2; `docs/product/PROJECT-CONTEXT.md` dicatat `MISSING` di folder tersebut (`FND-09`). | `PASS` |
| `D-01-AC-02` | Kontradiksi dikutip dengan path/bagian/ID dan expected vs actual yang presisi. | Setiap temuan memuat lokasi, expected, actual, dan bukti. | `12` temuan (`FND-01..12`) terdokumentasi lengkap pada §15 dengan path, ID, baris/hitungan aktual. | `PASS` |
| `D-01-AC-03` | Bukti historis vs kondisi saat ini dipisahkan; tidak ada PASS atau GO palsu. | `509/509` di `09d990f` terpisah dari `NOT RUN`; produksi tetap `FAIL`. | §10 dan §12 memisahkan bukti historis `09d990f` dari uji `NOT RUN`; gate produksi tetap `FAIL` (`BLOCKED`). | `PASS` |
| `D-01-AC-04` | Kebijakan, izin, dan presisi finansial yang belum disahkan ditandai. | `BIZ-21`, 8 fakta `14 Des 2026`, role target, dan fixed-point skala 100 ditandai `PENDING`/`CANDIDATE`. | Tercatat eksplisit pada §5, §7, §8, dan `FND-08`. | `PASS` |
| `D-01-AC-05` | Preview tracker vs sinkronisasi live dibedakan secara akurat. | `C-05` Stage 1–3 dicatat `NOT RUN`. | §11 & `FND-05` menegaskan `LOCAL SYNC PLAN` (`NOT RUN` tanpa konektor live). | `PASS` |
| `D-01-AC-06` | Temuan memiliki severity, owner, remediasi, dan bukti re-review; tidak ada edit diam-diam. | Register `FND-01..12` lengkap; `0` file lain diubah. | §15–§16 lengkap; hanya `CROSS-DOCUMENT-AUDIT.md` dan `D-01.md` yang dibuat pada branch ini. | `PASS` |
| `D-01-AC-07` | Isu kritis yang belum selesai memblokir rekomendasi baseline final sebagaimana mestinya. | Seluruh temuan `CRITICAL`/`HIGH` (`FND-01..05`, `FND-08`) menahan rekomendasi baseline final tanpa menyembunyikan risiko. | §10, §15, §16 secara tegas menegaskan seluruh temuan `CRITICAL`/`HIGH` terbuka (`FND-01..05`, `FND-08`) memblokir rekomendasi baseline final/integrasi/produksi sebelum remediasi. | `PASS` |

---

## 19. Revision History

| Versi | Tanggal | Penulis | Ringkasan Perubahan |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | `2026-12-14` | AI Agent (Batch D Auditor) | Penyusunan awal `CROSS-DOCUMENT-AUDIT.md` (`19` bagian) berdasarkan audit lintas dokumen terhadap `master` `12de6c8` (pasca merge Batch B PR #64 & Batch C PR #65). |
