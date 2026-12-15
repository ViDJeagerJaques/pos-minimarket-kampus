# DEPENDENCY-AND-PRIORITY — SAM Mart POS V2

> **Draf paket `C-02` — bukan dokumen aktif.** Dokumen ini membangun *Directed Acyclic Graph (DAG)* implementasi, memisahkan tipe ketergantungan, mengaudit siklus, dan menyusun prioritas serta gelombang paralel berbasis [`WORK-PACKAGE-CONSOLIDATION.md`](WORK-PACKAGE-CONSOLIDATION.md) (`C-01`, `60` WP `V2-WP-001..060`) pada `master` `959babe8a258fed7b1a849cfd60b0b8f6d03815b`. **Durasi tugas berstatus `UNKNOWN` (menunggu input kapasitas `C-03`); tidak ada tanggal kalender yang dikarang.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Implementation Dependency Graph & Priority Plan — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.1.0-DRAFT` |
| Status | `DRAFT` — menunggu review koordinator sebelum `C-03` |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & seluruh tim (`Syafroni`, `Rahmat`, `Naazmi`) |
| Paket | `C-02` — Master Prompt Library v2.0; prasyarat `C-01` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/DEPENDENCY-AND-PRIORITY.md` |
| Baseline HEAD | `959babe8a258fed7b1a849cfd60b0b8f6d03815b` (`master` == `origin/master`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` diff kode hingga `959babe`) |
| Prasyarat | [`WORK-PACKAGE-CONSOLIDATION.md`](WORK-PACKAGE-CONSOLIDATION.md) (`C-01`), `B-01`–`B-13`, `A-04` |

## 2. Graph Methodology

- **Arah Edge:** Seluruh edge berarah **`Prerequisite → Dependent`** (`A -> B` berarti `A` harus memenuhi syarat tipe edge-nya sebelum `B` dapat lulus/selesai).
- **Aturan Integritas:** Tidak ada *self-edge* (`A -> A`), tidak ada referensi ke ID di luar Node Register (§3), tidak ada penghapusan ketergantungan secara diam-diam, dan hubungan konseptual lintas-domain **tidak** dimodelkan sebagai `HARD_CODE` tanpa alasan teknis eksplisit.
- **Urutan Kontrak Standar:** `Keputusan Bisnis (BIZ/VAL) → Requirements (B-02) → Kontrak Skema/API/RBAC (PH-02) → Backend (BE) → Frontend (FE) → Integrasi → QA/Regresi → Migrasi/Hardware → UAT/Pilot → Cutover`.

## 3. Node Register

Graf memuat tepat **`70` node**: **`60` Work Package (`V2-WP-001`..`V2-WP-060` dari `C-01`)** dan **`10` External / Release Gate Node (`GATE-*`)**:

| Kelompok Node | Jumlah | Daftar ID Eksplisit |
| --- | ---: | --- |
| WP Repository (`v0.4.0`) | `52` | `V2-WP-001`, `V2-WP-002`, `V2-WP-003`, `V2-WP-004`, `V2-WP-005`, `V2-WP-006`, `V2-WP-007`, `V2-WP-008`, `V2-WP-009`, `V2-WP-010`, `V2-WP-011`, `V2-WP-012`, `V2-WP-013`, `V2-WP-014`, `V2-WP-015`, `V2-WP-016`, `V2-WP-017`, `V2-WP-018`, `V2-WP-019`, `V2-WP-020`, `V2-WP-021`, `V2-WP-022`, `V2-WP-023`, `V2-WP-024`, `V2-WP-025`, `V2-WP-026`, `V2-WP-027`, `V2-WP-028`, `V2-WP-029`, `V2-WP-030`, `V2-WP-031`, `V2-WP-032`, `V2-WP-033`, `V2-WP-034`, `V2-WP-035`, `V2-WP-036`, `V2-WP-037`, `V2-WP-038`, `V2-WP-039`, `V2-WP-040`, `V2-WP-041`, `V2-WP-042`, `V2-WP-043`, `V2-WP-044`, `V2-WP-045`, `V2-WP-046`, `V2-WP-047`, `V2-WP-048`, `V2-WP-049`, `V2-WP-050`, `V2-WP-051`, `V2-WP-052` |
| Kandidat Tracker (`HAHAHA`) | `4` | `V2-WP-053` (Close Guard), `V2-WP-054` (Evaluasi Konsinyasi), `V2-WP-055` (Evaluasi Tempo), `V2-WP-056` (Evaluasi Tulis Manajer) |
| Usulan Baru (`PROPOSED` `C-01`) | `4` | `V2-WP-057` (`CAND-WP-PERF-50K`), `V2-WP-058` (`CAND-WP-SYSADMIN-REC`), `V2-WP-059` (`CAND-WP-BCP-DRP`), `V2-WP-060` (`CAND-WP-DCC`) |
| Gerbang Eksternal & Rilis | `10` | `GATE-BIZ-DAY1`, `GATE-BIZ-21`, `GATE-VAL-03`, `GATE-VAL-04`, `GATE-RESTORE-11.5`, `GATE-DEMO`, `GATE-PROD-CORE`, `GATE-PROD-MIG`, `GATE-PROD-GO`, `GATE-COMM` |

## 4. Edge Register

Audit terprogram memverifikasi **`139` edge berarah** pada `70` node. Edge kunci (seluruh gerbang eksternal, defect kritis, kontrak `PH-02`, jalur rilis, & rantai kritis) disajikan di bawah; ketergantungan intra-domain BE→FE (`V2-WP-015→016`, `017→018`, `019→020`, `021→022`, `023→024`, `025→026`, `027→028`, `030→031`, `032→034`, `033→034`, `035→036`, `037→038`, `040→041`) bertipe `HARD_CODE`:

| Source ID | Prerequisite | Dependent | Type | Reason & Evidence | Status | Release Impact |
| --- | --- | --- | --- | --- | --- | --- |
| `DR-V2-004` | `V2-WP-003` | `V2-WP-009` | `HARD_CODE` | Baseline HEAD & regresi kasir sebelum tambah regression test `GAP-V2-001` | `ACTIVE` | `M-DEMO` |
| `DR-V2-004` | `V2-WP-009` | `GATE-DEMO` | `RELEASE_GATE` | Mitigasi promo/poin DEMO + regression test wajib (`REV-A04-08`) | `OPEN` | `M-DEMO` |
| `DR-V2-006` | `V2-WP-003` | `V2-WP-053` | `HARD_CODE` | Baseline Electron `main.cjs` sebelum IPC close guard | `ACTIVE` | `M-PROD-CORE` |
| `DR-V2-006` | `V2-WP-053` | `GATE-PROD-CORE` | `RELEASE_GATE` | Menutup `GAP-V2-004` (shutdown aman) | `OPEN` | `M-PROD-CORE` |
| `DR-V2-007` | `V2-WP-003` | `V2-WP-006` | `HARD_CODE` | Baseline `excelSync.ts` | `ACTIVE` | `M-DEMO` / `M-PROD` |
| `DR-V2-007` | `V2-WP-006` | `GATE-PROD-CORE` | `RELEASE_GATE` | Menutup TOCTOU `GAP-083` | `OPEN` | `M-PROD-CORE` |
| `DR-V2-030` | `V2-WP-007` | `GATE-PROD-CORE` | `RELEASE_GATE` | Menutup `GAP-V2-011` (`sync_outbox` + dead-letter & rotasi log) | `OPEN` | `M-PROD-CORE` |
| `DR-V2-005` | `V2-WP-012` | `V2-WP-027` | `CONTRACT` | Kontrak `1:N` `payments` & hapus `LIMIT 1` (`GAP-V2-003`) | `BLOCKED` | `M-PROD-CORE` |
| `DR-V2-005` | `V2-WP-027` | `GATE-PROD-CORE` | `RELEASE_GATE` | Menutup `GAP-V2-001` (pricing backend) & `GAP-V2-003` (`1:N`) | `OPEN` | `M-PROD-CORE` |
| `BIZ-01..11` | `GATE-BIZ-DAY1` | `V2-WP-011` | `BUSINESS_APPROVAL` | Pengesahan tertulis aturan satuan, HPP, pajak, opname | `PENDING` | `M-PROD-CORE` |
| `BIZ-12..17/25` | `GATE-BIZ-DAY1` | `V2-WP-012` | `BUSINESS_APPROVAL` | Pengesahan tertulis kredit, setoran, QRIS/EDC | `PENDING` | `M-PROD-CORE` |
| `BIZ-21/24` | `GATE-BIZ-21` | `V2-WP-013` | `BUSINESS_APPROVAL` | Pengesahan tertulis `SYSTEM_ADMIN` (baru lisan 14 Des) & topologi | `PENDING` | `M-PROD-CORE` |
| `DR-V2-019` | `V2-WP-013` | `V2-WP-015` | `CONTRACT` | Matriks RBAC 4 role sebelum migrasi `users` | `BLOCKED` | `M-PROD-CORE` |
| `FR-077` | `V2-WP-015` | `V2-WP-058` | `HARD_CODE` | Skema role & token recovery `emergency_recovery_tokens` | `BLOCKED` | `M-PROD-CORE` |
| `§11.5` | `V2-WP-058` | `GATE-RESTORE-11.5` | `RELEASE_GATE` | Emergency recovery wajib siap sebelum produksi | `OPEN` | `M-PROD-GO` |
| `§11.5` | `V2-WP-059` | `GATE-RESTORE-11.5` | `RELEASE_GATE` | Restore operasional, BCP/DRP (`GAP-V2-012`), drill, & teknisi cadangan | `OPEN` | `M-PROD-GO` |
| `DR-V2-008` | `V2-WP-017` | `V2-WP-057` | `HARD_CODE` | Skema `identity_barcodes` untuk indeks 50k–100k SKU | `BLOCKED` | `M-PROD-MIG` |
| `DR-V2-008` | `V2-WP-057` | `GATE-PROD-MIG` | `RELEASE_GATE` | Lulus benchmark 100k SKU / 5M baris (`GAP-V2-002`) | `OPEN` | `M-PROD-MIG` |
| `VAL-03` | `GATE-VAL-03` | `V2-WP-046` | `DATA` | Sampel ekspor RitelTeam sebelum rehearsal migrasi | `PENDING` | `M-PROD-MIG` |
| `VAL-04` | `GATE-VAL-04` | `V2-WP-045` | `HARDWARE` | Model printer, scanner, cash drawer, HP QRIS BRI | `PENDING` | `M-PROD-GO` |
| `REL-24/25` | `V2-WP-048` | `V2-WP-049` | `RELEASE_GATE` | UAT teknis (`048`) sebelum UAT pengelola & pilot (`049`) | `BLOCKED` | `M-PROD-GO` |
| `M-PROD-GO` | `GATE-PROD-CORE`, `GATE-PROD-MIG`, `GATE-RESTORE-11.5`, `V2-WP-049` | `GATE-PROD-GO` | `RELEASE_GATE` | Seluruh gerbang produksi lulus tanpa menurunkan standar | `FAIL` | `M-PROD-GO` |
| `M-COMM` | `GATE-PROD-GO`, `V2-WP-060` | `GATE-COMM` | `RELEASE_GATE` | Gerbang produksi + DCC Rp0 & Support Bundle penuh (`GAP-V2-006`) | `FAIL` | `M-COMM` |

## 5. Dependency Type Model

Delapan tipe dependensi dibedakan agar tim tetap dapat bergerak paralel pada jalur yang aman:
1. `HARD_CODE`: ketergantungan skema SQLite, endpoint HTTP, atau modul kode langsung (tidak bisa dikerjakan tanpa stub/kontrak).
2. `CONTRACT`: ketergantungan pada spesifikasi API/skema/RBAC yang sudah direview (`PH-02` → `PH-03..08`).
3. `DATA`: ketergantungan pada sampel ekspor RitelTeam (`VAL-03`) atau dataset Sheets (`V2-WP-042 → 043`).
4. `BUSINESS_APPROVAL`: ketergantungan pada keputusan tertulis pengelola (`BIZ-01..25`, `VAL-01..08`).
5. `HARDWARE`: ketergantungan pada perangkat fisik toko (`VAL-04`).
6. `RESOURCE`: ketergantungan kapasitas antar-PIC (diatur final di `C-03`).
7. `OPTIONAL`: fitur pascarilis (`V2-WP-044/050/052`) atau evaluasi (`V2-WP-054..056`).
8. `RELEASE_GATE`: syarat gerbang rilis (`M-DEMO`, `M-PROD-*`, `M-COMM`).

## 6. Cycle and Invalid Edge Audit

Hasil eksekusi **Kahn's Topological Sort** pada seluruh graf (`70` node, `139` edge):
- **`SelfEdges = 0`**, **`InvalidRefs = 0`**, **`TopoOrderCount = 70 / 70`**, **`Cycles = 0` (`ACYCLIC`)**.
- **Pencegahan Siklus UI ↔ BE:** Potensi siklus antara `V2-WP-019` (pricing BE) ↔ `V2-WP-023` (penerimaan `unit_cost_rp`) diputus secara eksplisit dengan mengarahkan **`V2-WP-023 → V2-WP-019`** (penerimaan memasok biaya perolehan ke HPP) dan memisahkan kontrak awal (`V2-WP-011`) sebelum implementasi keduanya.

## 7. Staged Contract Strategy

1. **Tahap 1 (Sudah / Berjalan Independen):** Audit, regresi baseline (`V2-WP-003`, `008`, `009`, `039`), dan remediasi teknis terisolasi (`V2-WP-006` `GAP-083`, `V2-WP-007` `GAP-V2-011`, `V2-WP-053` `GAP-V2-004`).
2. **Tahap 2 (Kunci Kontrak `PH-02`):** `V2-WP-010..014` dikunci berdasarkan keputusan tertulis `GATE-BIZ-DAY1` & `GATE-BIZ-21`.
3. **Tahap 3 (BE → FE → Integrasi):** Backend domain dikerjakan setelah kontrak direview, diikuti Frontend setelah DTO/API stabil.

### 7.1 Disposisi Isi `TASKS.md` Aktif `v0.4.0` (§6 Dependency Graph)

| Bagian `TASKS.md` `v0.4.0` | Disposisi | Padanan di `C-02` | Alasan |
| --- | --- | --- | --- |
| §6 Dependency graph dan perubahan edge | **Diganti draf ini** | §2–§7 (`70` node, `139` edge, `0` siklus) | Diperluas dari grafik `52` WP awal menjadi `60` WP + `10` gerbang eksternal & audit topologis. |

*(Ringkasan disposisi bagian §6 `v0.4.0`: `0` dipertahankan mentah, `1` **Diganti draf ini**, `0` dibuang; 13 bagian lain `v0.4.0` telah didisposisikan pada `B-10` §18.1 & `C-01` §14.1.)*

## 8. Priority Reconciliation

Kandidat **`118` `P0`** dari `A-04` **tidak** disamakan dengan "wajib demo" maupun `118` task baru; seluruhnya dipilah menurut peran dalam graf:
- **P0 Preserve (`READY`):** `V2-WP-001`, `008`, `009`, `039`.
- **P0 Fix Kritis (Demo/Produksi):** `V2-WP-009` (`GAP-V2-001` mitigasi demo), `V2-WP-006` (`GAP-083`), `V2-WP-007` (`GAP-V2-011`), `V2-WP-053` (`GAP-V2-004`).
- **P0 Extend & Recovery (§11.5 Wajib Sebelum Produksi):** `V2-WP-005` (`GAP-V2-017`), `V2-WP-027` (`GAP-V2-003`), `V2-WP-058` (`FR-077` recovery), `V2-WP-059` (`GAP-V2-012` BCP/DRP), `V2-WP-057` (`GAP-V2-002` 50k SKU).
- **P0 Awaiting Business Approval:** `V2-WP-015..049` yang bergantung pada `14 BIZ + 8 VAL` & `BIZ-21`.

## 9. Release-specific Subgraphs

```mermaid
flowchart LR
  WP03["V2-WP-003 (Sandbox)"] --> WP09["V2-WP-009 (GAP-V2-001 Demo)"] --> GD["GATE-DEMO"]
  WP03 --> WP53["V2-WP-053 (GAP-V2-004)"] --> GPC["GATE-PROD-CORE"]
  WP03 --> WP06["V2-WP-006 (GAP-083)"] --> GPC
  WP03 --> WP07["V2-WP-007 (GAP-V2-011)"] --> GPC
  BIZ["GATE-BIZ-DAY1 / BIZ-21"] --> CON["V2-WP-011..013"] --> WP27["V2-WP-027 (GAP-V2-003)"] --> GPC
  WP08["V2-WP-008"] --> WP57["V2-WP-057 (50k SKU)"] --> GPM["GATE-PROD-MIG"]
  VAL3["GATE-VAL-03 (RitelTeam)"] --> WP46["V2-WP-046"] --> WP47["V2-WP-047"] --> GPM
  WP58["V2-WP-058 (Recovery)"] --> GR["GATE-RESTORE-11.5"]
  WP59["V2-WP-059 (BCP/DRP)"] --> GR
  GPC --> GPG["GATE-PROD-GO"]
  GPM --> GPG
  GR --> GPG
  WP49["V2-WP-049 (UAT/Pilot)"] --> GPG
  GPG --> GC["GATE-COMM"]
  WP60["V2-WP-060 (DCC)"] --> GC
```

- **Demo Sandbox (`GATE-DEMO`):** `V2-WP-001`, `003`, `006`, `008`, `009`, `039` (kemampuan demo tetap menjadi fondasi produksi).
- **Production Day-One (`GATE-PROD-GO`):** Seluruh inti di atas + `V2-WP-004`, `005`, `007`, `010..029`, `035..043`, `045..049`, `051`, `053`, `057`, `058`, `059` (+ `030..034` jika kredit Hari-1 disahkan tertulis).
- **Post-Launch / Deferred:** `V2-WP-044`, `050`, `052`, serta evaluasi tertahan `V2-WP-054..056`.
- **Commercial / Future:** `V2-WP-060` (`DCC`), `GAP-V2-016B` (Multi-Outlet).

## 10. Ready / Conditional / Blocked Matrix

Readiness dihitung dari bukti & dependensi aktual (bukan prioritas semata):
- **`READY` (`5` WP):** `V2-WP-001`, `V2-WP-008`, `V2-WP-009`, `V2-WP-039`, `V2-WP-051`.
- **`CONDITIONAL` (`16` WP — hanya bagian independen/sintetis yang boleh jalan; wajib berhenti jika butuh pengesahan `BIZ`/data riil):** `V2-WP-002`, `003`, `004`, `005`, `006`, `007`, `010`, `011`, `012`, `013`, `014`, `029`, `042`, `053`, `057`, `058` *(catatan: `057`/`058` `PROPOSED` menunggu konfirmasi ID C-01)*.
- **`BLOCKED` (`35` WP):** `V2-WP-015..028`, `030..038`, `040`, `041`, `043`, `045..049`, `054..056`, `059`.
- **`DEFERRED` (`4` WP):** `V2-WP-044`, `050`, `052`, `060`.

## 11. Critical Path

Karena durasi tugas & kapasitas riil belum diestimasi (`C-03`), **durasi seluruh jalur kritis berstatus `UNKNOWN`** (tidak ada tanggal kalender fiktif):
1. **Rantai Struktural Terpanjang (`9` node, `8` edge):** `V2-WP-003 -> V2-WP-004 -> V2-WP-013 -> V2-WP-029 -> V2-WP-045 -> V2-WP-048 -> V2-WP-049 -> GATE-PROD-GO -> GATE-COMM`.
2. **Jalur Kritis Demo (`GATE-DEMO`):** `V2-WP-003 -> V2-WP-009 -> GATE-DEMO` (menunggu regression test `GAP-V2-001`).
3. **Jalur Kritis Pemulihan §11.5 (`GATE-PROD-GO`):** `V2-WP-003 -> V2-WP-005 -> V2-WP-059 -> GATE-RESTORE-11.5 -> GATE-PROD-GO` (berjalan paralel dengan `GATE-BIZ-21 -> V2-WP-013 -> V2-WP-015 -> V2-WP-058 -> GATE-RESTORE-11.5`).

## 12. Parallel Execution Waves

| Gelombang | WP Paralel yang Aman Dikerjakan (Total `60/60`) | Slot Review & Handoff | Risiko Merge |
| --- | --- | --- | --- |
| **Wave 0 (`10` WP — Selesai/Independen/Regresi Awal)** | `V2-WP-001` (selesai PR #60, lengkapi `.md`), `V2-WP-003` (`Naazmi`), `V2-WP-004` (`Rahmat`, setelah `003`), `V2-WP-006` (`Rahmat`), `V2-WP-007` (`Rahmat`), `V2-WP-008` (`Naazmi`), `V2-WP-009` (`Naazmi`/`Syafroni`), `V2-WP-039` (`Naazmi`), `V2-WP-051` (`Naazmi`), `V2-WP-053` (`Syafroni`/`Rahmat`, setelah `003`) | Review silang per PR; checkpoint `PROGRESS.md` di branch masing-masing | Konflik `PROGRESS.md` & `desktop/main.cjs` |
| **Wave 1 (`6` WP — Validasi & Kontrak `PH-02`)** | `V2-WP-002` (validasi pengelola `VAL-01..08`), `V2-WP-010`, `V2-WP-011`, `V2-WP-012`, `V2-WP-013` (`David`), `V2-WP-014` (`Rahmat`) | Pengesahan tertulis UMRI → kunci `DATABASE`/`API`/`AUTHORIZATION` | Kontrak berubah sebelum BE/FE |
| **Wave 2 (`11` WP — Fondasi Inti, UI Terkait & Pemulihan)** | `V2-WP-005` (`Naazmi`), `V2-WP-015` (`Rahmat`) → `V2-WP-016` (`Syafroni`), `V2-WP-017` (`Rahmat`) → `V2-WP-018` (`Syafroni`), `V2-WP-019` (`Rahmat`) → `V2-WP-020` (`Syafroni`), `V2-WP-021` (`Rahmat`) → `V2-WP-022` (`Syafroni`), `V2-WP-058` (`Rahmat`/`David`), `V2-WP-059` (`David`/`Naazmi`) | Migrasi SQLite berurutan lewat review `David`; UI mengikuti API BE | Benturan nomor migrasi `0005+` |
| **Wave 3 (`21` WP — Transaksi, Kasir, Struk & Laporan)** | `V2-WP-023`, `V2-WP-024`, `V2-WP-025`, `V2-WP-026`, `V2-WP-027`, `V2-WP-028`, `V2-WP-029` (`Syafroni`, mengikuti kontrak/checkout `012`/`013`), `V2-WP-030`, `V2-WP-031`, `V2-WP-032`, `V2-WP-033`, `V2-WP-034` (jika kredit Hari-1 sah), `V2-WP-035`, `V2-WP-036`, `V2-WP-037`, `V2-WP-038`, `V2-WP-040`, `V2-WP-041`, `V2-WP-042` (`Rahmat`) → `V2-WP-043` (`Naazmi`, Looker Studio), `V2-WP-057` (`50k` SKU) | Regression test keuangan Rp0 selisih | Konflik DTO frontend–backend |
| **Wave 4 (`5` WP — Migrasi, Hardware, UAT, Pilot)** | `V2-WP-045` (hardware `VAL-04`), `V2-WP-046`, `V2-WP-047` (rehearsal `VAL-03`), `V2-WP-048` (UAT teknis), `V2-WP-049` (pilot & `GO/NO-GO`) | Berita acara tertulis `Naazmi` & pengelola UMRI | Tekanan 31 Des 2026 |
| **Wave 5 (`7` WP — Post-Launch, Evaluasi & Commercial)** | `V2-WP-044`, `V2-WP-050`, `V2-WP-052`, `V2-WP-054`, `V2-WP-055`, `V2-WP-056` (evaluasi tertahan), `V2-WP-060` (`DCC`) | Audit `ToS Rp0` & keputusan tertulis | Scope creep sebelum produksi |

*(Rekap jumlah paket per gelombang: `Wave 0 = 10` + `Wave 1 = 6` + `Wave 2 = 11` + `Wave 3 = 21` + `Wave 4 = 5` + `Wave 5 = 7` = **`60 / 60` WP unik**.)*

## 13. External Gate Dependencies

Gerbang eksternal di luar kontrol kode: `GATE-BIZ-DAY1` (`14 BIZ + 8 VAL`), `GATE-BIZ-21` (pengesahan tertulis `SYSTEM_ADMIN`), `GATE-VAL-03` (sampel RitelTeam sebelum 31 Des 2026), `GATE-VAL-04` (perangkat fisik toko), `GATE-RESTORE-11.5` (drill restore & teknisi cadangan), `REL-24` (UAT), dan `REL-25` (pilot paralel).

## 14. Scenario Checks

1. **Skenario `BIZ` Kredit Belum Disahkan:** Desain kontrak pembayaran `V2-WP-012` dan *stub* terisolasi tetap dapat dirancang (`CONDITIONAL`), namun `V2-WP-030..034` (aktivasi kredit member Hari-1) tetap **`BLOCKED`** — tidak boleh diaktifkan ke produksi tanpa SOP tertulis.
2. **Skenario Hardware Toko Belum Tersedia:** Kerja statis/unit (`V2-WP-003/009/053`) dapat berjalan pada data sintetis, tetapi `V2-WP-045` & `GATE-PROD-GO` tetap **`NOT RUN` / `FAIL`**.
3. **Skenario `GAP-V2-001` Terbuka Meski Unit Test Lulus:** Meskipun `509/509` unit test historis lulus, `GATE-DEMO` tetap **`CONDITIONAL` / `NO-GO`** sampai simulasi diskon/promo UI dimitigasi atau disinkronkan dengan regression test.
4. **Skenario Sampel Ekspor RitelTeam Tidak Tersedia:** `V2-WP-046/047` & `GATE-PROD-MIG` tetap **`BLOCKED`** dan `GATE-PROD-GO` tetap **`FAIL`**.

## 15. Priority Change Register

- **Naik Prioritas ke Wajib Sebelum Produksi (§11.5):** `V2-WP-053` (`GAP-V2-004` close guard), `V2-WP-058` (`FR-077` emergency recovery & akses minimum `SYSTEM_ADMIN`), `V2-WP-059` (`GAP-V2-012` BCP/DRP & drill restore).
- **Tetap Tertahan / Evaluasi:** `V2-WP-054` (konsinyasi), `V2-WP-055` (tempo — meski diminta di info 14 Des 2026, tetap menunggu aturan tertulis), dan `V2-WP-056` (akses tulis Manajer ditahan `CT-04`).

## 16. Handover to C-03

Paket **`C-03` (`TEAM-ALLOCATION.md`)** menerima `60` paket (`V2-WP-001..060`), `Wave 0`–`Wave 5`, dan `LongestStructuralChain` (durasi `UNKNOWN`) untuk memetakan kapasitas `4` mahasiswa (`David`, `Syafroni`, `Rahmat`, `Naazmi`), slot review, dan kalender riil tanpa mengorbankan buffer `30%` & gerbang keselamatan.

## 17. Quality Gate

### 17.1 Acceptance Criteria Paket `C-02`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `C-02-AC-01` | Graph covers candidate WP/subtask IDs; no invalid reference or self-edge. | `60` WP + `10` gate tercakup; `0` invalid ref, `0` self-edge. | Skrip Python memverifikasi `70` node, `139` edge, `0` self-edge, `0` invalid ref (§3–§6). | PASS |
| `C-02-AC-02` | Hard dependency graph is acyclic or unresolved cycles explicitly `BLOCKED`. | `0` siklus pada Kahn's topological sort. | `TopoOrderCount = 70 / 70`, `Cycles = 0` (§6). | PASS |
| `C-02-AC-03` | No conceptual dependency converted to hard edge without rationale. | `8` tipe dependensi dipisahkan di §5; edge non-kode bertipe `CONTRACT`/`BUSINESS_APPROVAL`/`DATA`/`HARDWARE`. | §4 & §5 memisahkan 8 tipe edge secara eksplisit. | PASS |
| `C-02-AC-04` | Critical defects and external approvals are explicit gates. | `GAP-V2-001/004/012`, `GAP-083`, & `GATE-*` tercatat eksplisit. | §3, §4, §9, & §13 memodelkan seluruhnya sebagai gate eksplisit. | PASS |
| `C-02-AC-05` | Readiness computed from current evidence, not priority alone. | §8 & §10 memisahkan `118 P0` dari readiness aktual (`5 READY`, `16 CONDITIONAL`, `35 BLOCKED`, `4 DEFERRED`). | Readiness dihitung dari bukti & dependensi aktual, bukan label P0. | PASS |
| `C-02-AC-06` | Critical path duration not invented without estimate inputs; parallel waves include review handoffs. | Durasi `UNKNOWN` di §11; §12 menyertakan review & risiko merge. | Durasi ditandai `UNKNOWN` (menunggu `C-03`); `Wave 0`–`5` menyertakan slot review. | PASS |
| `C-02-AC-07` | Release scopes and conditional stop conditions agree with `A-04` and `B-09`. | §9, §10, & §14 selaras dengan `A-04` & `B-09`. | Subgraf rilis & 4 skenario uji §14 selaras penuh dengan `A-04` & `B-09`. | PASS |

### 17.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `18` bagian berurutan | Skrip PowerShell | `18` heading `##` berurutan sesuai struktur minimum `C-02` | PASS |
| `QG-02` | Audit DAG, tabel Markdown, & disposisi | Skrip Python + PowerShell | `70` node, `139` edge, `0` siklus, `0` self-edge, `0` mismatch kolom tabel | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah | PASS |
| `QG-04` | Data sensitif & uji fiktif | Inspeksi teks & scope | `0` secret/PII; `0` tanggal/durasi fiktif | PASS |

## 18. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | 2026-12-14 | Draf awal paket `C-02`: DAG `70` node (`60` WP + `10` gate) & `139` edge (`0` siklus, `0` self-edge), 8 tipe dependensi, subgraf rilis, gelombang paralel `Wave 0`–`5`, 4 uji skenario, disposisi §6 `v0.4.0`, & `C-02-AC-01..07`. | `DRAFT` — menunggu review koordinator |
