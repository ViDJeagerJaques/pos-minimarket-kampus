# TRACEABILITY-AUDIT.md

## 1. Document Control

| Field | Nilai |
| --- | --- |
| Document ID | `D-02` |
| Title | End-to-End Requirements & Artifact Traceability Audit — SAM Mart POS V2 |
| Version | `0.1.0-DRAFT` |
| Status | `REVIEW` (draf audit Batch D; belum ada revisi otomatis dokumen sumber) |
| Author / Role | Requirements Traceability Auditor & Data Quality Engineer (AI Agent) |
| Reviewer | David (Koordinator), Naazmi (QA/Dokumentasi), Rahmat (Backend), Syafroni (Frontend) |
| Branch | `docs/d-02-traceability` |
| Baseline Audit SHA | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` perubahan kode aplikasi hingga `HEAD`) |
| Current Master / HEAD SHA | `e8aeba7934465ecd5cf3dcd98f681f297494fdb1` (`origin/master`, pasca merge PR #64, PR #65, & PR #67) |
| Audit Date | `2026-12-14` |
| Prerequisites | `D-01` (`CROSS-DOCUMENT-AUDIT.md` lokal `FND-01..12`), `A-01..A-04`, `B-01..B-13`, `C-01..C-05`, `60` prompt `V2-WP-001..060.md` |
| Disposisi Dokumen Aktif | Dokumen baru Batch D (`0` dokumen aktif terdahulu pada `docs/` yang diganti langsung) |
| Next Package | `D-03` (hanya dimulai setelah review koordinator) |

---

## 2. Source Register Inventory

Audit mengekstrak ID langsung dari baris tabel sumber aktual pada `HEAD` `e8aeba7934465ecd5cf3dcd98f681f297494fdb1`:

| Register / Sumber | Path Aktual | Versi | Hitungan Baseline | Hitungan Ekstrak Baris Aktual | Selisih & Penjelasan |
| --- | --- | --- | --- | --- | --- |
| Observasi (`OBS`) | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | `0.1.1` | `114` | `114` unik (`229` kemunculan baris) | `0` selisih; `OBS1` + `OBS2-063` |
| Temuan (`F`) | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | `0.1.1` | `86` | `86` unik (`F01..F86`) | `0` selisih |
| Notulensi (`NOT`) | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | `0.1.1` | `44` | `44` unik | `0` selisih |
| Tambahan (`ADD`) | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | `0.1.1` | `30` | `30` unik (`ADD-001..030`) | `0` selisih |
| Aturan Bisnis (`BIZ`) | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | `0.1.1` | `25` | `25` unik (`BIZ-01..25`) | `0` selisih |
| Ketidakpastian (`U`) | [`OBSERVATION-RESULTS.md`](../baseline/OBSERVATION-RESULTS.md) | `0.1.1` | `27` | `27` unik (`U-01..27`) | `0` selisih |
| Inventory (`INV`) | [`FEATURE-INVENTORY.md`](../baseline/FEATURE-INVENTORY.md) | `0.1.0` | `201` | `201` unik (`20` domain, `876` baris lintas tabel) | `0` selisih |
| Demo (`DEMO`) | [`FEATURE-INVENTORY.md`](../baseline/FEATURE-INVENTORY.md) | `0.1.0` | `24` | `24` unik (`DEMO-01..24`) | `0` selisih |
| Requirements (`REQ`) | [`REQUIREMENTS.md`](../../../product/REQUIREMENTS.md) / [`drafts/REQUIREMENTS.md`](./REQUIREMENTS.md) | `0.1.1` / `0.2.0-DRAFT` | `112` | `112` aktif (`75 FR, 19 BR, 5 CT, 5 DM, 8 NFR`) -> `157` draf (`110 FR, 21 BR, 6 CT, 6 DM, 14 NFR`) | `+45` tambahan V2; `0` ID lama dihapus |
| Features (`FEAT`) | [`FEATURES.md`](./FEATURES.md) | `0.2.0-DRAFT` | `103` | `103` unik (`CS:13, DB:7, FN:9, IV:8, MB:12, ON:9, PD:12, RP:11, SE:10, SP:12`) | `0` selisih |
| Gap Historis (`GAP`) | [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) & [`drafts/GAP-ANALYSIS.md`](./GAP-ANALYSIS.md) | `0.2.0` / `0.3.0-DRAFT` | `107` | `107` unik (`GAP-001..107`) | `0` selisih |
| Gap V2 (`GAP-V2`) | [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) & [`drafts/GAP-ANALYSIS.md`](./GAP-ANALYSIS.md) | `0.2.0` / `0.3.0-DRAFT` | `16` | `16` induk (`GAP-V2-001..016`) + subdisposisi `016A`/`016B` + `GAP-V2-017` | `016A/B` menjaga `16` induk tanpa ganda; `+1` `GAP-V2-017` dari B-12 |
| Keputusan (`DEC`, `VAL`, `DR-V2`, `C-A02`, `OD-A02`) | [`DECISION-REGISTER.md`](../baseline/DECISION-REGISTER.md) | `0.1.1` | `23 DEC, 9 VAL, 30 DR-V2, 30 C-A02, 30 OD-A02` | `23`, `9`, `30`, `30`, `30` | `0` selisih |
| Work Packages (`WP`) & Subtasks | [`TASKS.md`](../../../product/TASKS.md) & [`WORK-PACKAGE-CONSOLIDATION.md`](./WORK-PACKAGE-CONSOLIDATION.md) | `v0.4.0` / `0.1.0-DRAFT` | `52` repo + `4` tracker | `52` repo (`200 V2-TASK`, `41 TASK`) + `4` (`V2-WP-053..056`) + `4 PROPOSED` (`V2-WP-057..060`) = `60` | `+4` `PROPOSED` menunggu pengesahan ID koordinator |

---

## 3. Traceability Model

Rantai keterlacakan dua arah dimodelkan sebagai graf berarah tanpa penghapusan ID historis:
`OBS / F / NOT` -> `ADD / BIZ / U` -> `Requirement (FR/NFR/BR/CT/DM)` -> `FEAT / INV / DEMO` -> `GAP / GAP-V2` -> `Decision (DEC/VAL/DR-V2)` -> `WP (V2-WP-001..060) & Subtask (V2-TASK-001..200)` -> `AC & Test Evidence` -> `Release Gate (M-DEMO, M-PROD-CORE, M-PROD-MIG, M-PROD-GO, M-COMM)`.

Pemetaan dibedakan menjadi **7 status semantik**: `VERIFIED` (terbukti kode/uji/dokumen), `CANDIDATE` (pemetaan perencanaan belum dikunci), `PARTIAL` (sebagian syarat/bukti tersedia), `UNMAPPED` (belum memiliki target langsung), `EXTERNAL` (rujukan/perangkat di luar repo), `NOT APPLICABLE` (dikecualikan eksplisit), dan `SUPERSEDED` (digantikan dengan jejak histori utuh).

---

## 4. ID and Namespace Validation

- **Keunikan Primary ID:** `0` duplikat pada `OBS` (`114`), `F01..F86` (`86`), `NOT` (`44`), `ADD-001..030` (`30`), `BIZ-01..25` (`25`), `U-01..27` (`27`), `INV` (`201`), `DEMO` (`24`), `GAP-001..107` (`107`), `GAP-V2-001..017` (`17` induk + `016A/B`), `DR-V2-001..030` (`30`), `V2-WP-001..060` (`60`), dan `V2-TASK-001..200` (`200`).
- **Rekonsiliasi Namespace:** `V2-WP-057..060` menggantikan alias `CAND-WP-PERF-50K/SYSADMIN-REC/BCP-DRP/DCC` tanpa benturan pada `V2-WP-001..056`, namun berstatus `PROPOSED` (`FND-07`).
- **Tindak Lanjut Temuan `D-01`:** `FND-02` (`53` tautan template pada `prompts/`) **sudah diperbaiki** pada `master` `e8aeba7` (PR #67). `FND-03` (`12` sel elipsis `REQUIREMENTS.md` & `AUD-...` pada `DECISIONS.md:295`) tetap **terbuka**.

---

## 5. Forward Crosswalk

| Rantai Sumber | Target Utama di Batch B–C | Status Semantik | Catatan |
| --- | --- | --- | --- |
| `OBS` (`114`), `F01..F86` (`86`), `NOT` (`44`) | `OBSERVATION-CHECKLIST.md` (`B-11`), `REQUIREMENTS.md` (`B-02`) | `PARTIAL` / `CANDIDATE` | Foto lapangan asli belum diverifikasi independen; `6 OBS` ditandai eksplisit di §7 |
| `ADD-001..030` (`30`) | `FEATURES.md`, `C-01` §10, `V2-WP-003..060` | `CANDIDATE` | `30/30` terpetakan ke WP & gate (§8) |
| `BIZ-01..25`, `U-01..27`, `VAL-01..09` | `DECISIONS.md` (`B-04`), `C-02` `GATE-*` | `PARTIAL` / `BLOCKED` | `14 BIZ + 8 VAL` memblokir Hari-1; `BIZ-21` baru lisan (`FND-08`) |
| `112` Req + `45` V2 -> `103 FEAT` + `201 INV` | `GAP-ANALYSIS.md` (`B-12`), `C-01` | `CANDIDATE` / `PARTIAL` | `19 INV` `VERIFIED`; tautan multi-hop mengandung tepi `CANDIDATE` (mis. `GAP-083` / `V2-WP-006` berasal dari `FR-066 -> FEAT-RP-10 -> INV-DOM17-003`, terpisah dari `FR-049 -> FEAT-RP-01/DB-01 -> INV-DOM13-002`) |
| `107 GAP` + `16 GAP-V2` + `GAP-V2-017` | `V2-WP-003..060` & `prompts/V2-WP-*.md` | `CANDIDATE` | `GAP-V2-001/004/012` & `GAP-083` tetap **`OPEN`** |
| `60 WP` + `200 V2-TASK` + `41 TASK` | `60` prompt `prompts/V2-WP-*.md` & `TRACKER-SYNC-PLAN.md` | `CANDIDATE` / `NOT RUN` | Live sync `HAHAHA` Stage 1–3 **`NOT RUN`** (`FND-05`) |

---

## 6. Reverse Crosswalk

Audit balik memastikan tidak ada WP atau tes tanpa alasan sumber:
- **`V2-WP-001..052` (`52` WP):** Seluruhnya memiliki sumber `FR`/`BR`/`CT`/`DM`/`NFR`/`FEAT`/`GAP` pada kartu `TASKS.md` `v0.4.0` §4 dan `200` `V2-TASK-*`.
- **`V2-WP-053..056` (`4` Kandidat Tracker):**
  - `V2-WP-053` <- `GAP-V2-004` (`CANDIDATE` — defect terbuka pada `A-03`/`B-12`), `DR-V2-006` (`CANDIDATE` — keputusan close guard pada `B-04`), `FR-109` (`CANDIDATE` — requirement baru V2 pada `B-02` `0.2.0-DRAFT`);
  - `V2-WP-054` <- `BIZ-10` (`PARTIAL` — menunggu pengesahan tertulis), `DR-V2-014` (`CANDIDATE` — evaluasi saja);
  - `V2-WP-055` <- `U-09` (`PARTIAL` — evaluasi tempo + info `REPORTED` 14 Des 2026), `GAP-V2-009` (`CANDIDATE`);
  - `V2-WP-056` <- `CT-04` (`VERIFIED` — aturan mutlak read-only), `DR-V2-021` (`CANDIDATE` — ditahan).
- **`V2-WP-057..060` (`4` `PROPOSED`):** `V2-WP-057` <- `GAP-V2-002`/`NFR-09`/`ADD-006`; `V2-WP-058` <- `GAP-V2-005`/`FR-077`/`FR-108`/`ADD-010/017/018/026`/§11.5; `V2-WP-059` <- `GAP-V2-012`/`FR-107/110`/`ADD-024/025/029/030`/§11.5; `V2-WP-060` <- `GAP-V2-006`/`ADD-021/023`/`DR-V2-022`.

---

## 7. Observation Coverage

- **114 `OBS`:** `108` terpetakan langsung ke domain/kebutuhan/check `OBSERVATION-CHECKLIST.md` (`0.2.1-DRAFT`), sementara **`6` `OBS` belum terpetakan secara langsung** (dicatat eksplisit di `B-11` & `A-03` untuk tindak lanjut observasi lapangan, bukan dihapus).
- **Foto & Bukti Lapangan:** Seluruh foto asli observasi berstatus **`EXTERNAL` / `NOT INDEPENDENTLY VERIFIED`** pada repository.
- **69 Butir Cek (`A-01..I-05`) & 30 Pertanyaan (`18 Q` lama + `12 Q-V2`):** Tercatat pada `B-11` `0.2.1-DRAFT`, dengan `V2-TASK-003..006` tetap `BLOCKED`/`PENDING VALIDATION`.

---

## 8. ADD / BIZ / U / VAL Coverage

- **30 `ADD` (`ADD-001`..`ADD-030`):** `30/30` (`100%`) terpetakan di `C-01` §10:
  - `ADD-001..005, 010..011, 017..018, 022, 026` -> `M-PROD-CORE` (`V2-WP-015, 024, 027, 028, 040, 045, 058`);
  - `ADD-006, 007, 020` -> `M-PROD-MIG` (`V2-WP-046, 047, 057`);
  - `ADD-009, 012..015, 024..025, 027..030` -> `M-PROD-GO` (`V2-WP-003, 005, 029, 045, 048, 049, 051, 059`);
  - `ADD-008, 016, 021, 023` -> `M-COMM` (`V2-WP-045, 060`);
  - `ADD-019` -> `Post-Launch` (`V2-WP-052`).
- **25 `BIZ` (`BIZ-01..25`), 27 `U` (`U-01..27`), 9 `VAL` (`VAL-01..09`):** Seluruhnya terhubung ke gate aktivasi `GATE-BIZ-DAY1`, `GATE-BIZ-21`, `GATE-VAL-03`, `GATE-VAL-04` di `C-02`. Status tetap **`PENDING`** (termasuk `BIZ-21` lisan & 8 fakta `REPORTED` 14 Des 2026).

---

## 9. Requirement / Feature / INV Coverage

- **Requirements (`112` -> `157`):** Seluruh `112` kebutuhan aktif (`75 FR, 19 BR, 5 CT, 5 DM, 8 NFR`) dipertahankan pada `B-02`; `45` tambahan V2 tercatat sebagai `CANDIDATE`. `8` baris `FR-*` pada `B-02` (`FR-019, 029, 034, 040, 041, 059, 073, 075`) masih terpotong elipsis (`FND-03`).
- **Features (`103 FEAT` + `24 DEMO`):** `103/103` `FEAT-*` dan `24/24` `DEMO-*` terpetakan ke `201 INV` dan `V2-WP-*`.
- **201 `INV` (`DOM-01`..`DOM-20`):** `19` `IMPLEMENTED VERIFIED` dijaga via regresi (`V2-WP-003/008/009/039`); `67` `PARTIAL` + `8` `CONFLICT` + `102` `NOT IMPLEMENTED CONFIRMED` + `2` `PLANNED` + `2` `UNKNOWN` + `1` `NOT APPLICABLE` memiliki disposisi WP atau `DEFERRED`/`FUTURE`. **Pemetaan `201/201` bukan berarti implementasi selesai.**

---

## 10. GAP and Decision Coverage

- **107 Gap Historis (`GAP-001..107`):** `12` berstatus `VERIFIED BASELINE` (`GAP-008, 009, 010, 020, 021, 035, 040, 043, 044, 069, 081, 085`) dijaga di `V2-WP-008/009/039`; `GAP-083` (`HIGH`) -> `V2-WP-006`; `94` sisanya terdistribusi ke `V2-WP-004..060`.
- **16 `GAP-V2` + `016A/B` + `GAP-V2-017`:**
  - `GAP-V2-001` -> `V2-WP-009/019/027/028`; `GAP-V2-002` -> `V2-WP-057/040`; `GAP-V2-003` -> `V2-WP-027/037/040`; `GAP-V2-004` -> `V2-WP-053`; `GAP-V2-005` -> `V2-WP-015/058`; `GAP-V2-006` -> `V2-WP-060`; `GAP-V2-007` -> `V2-WP-045/060`; `GAP-V2-008` -> `V2-WP-021/046`; `GAP-V2-009` -> `V2-WP-023/040/054/055`; `GAP-V2-010` -> `V2-WP-040/041`; `GAP-V2-011` -> `V2-WP-007/042`; `GAP-V2-012` -> `V2-WP-059`; `GAP-V2-013` -> `V2-WP-029`; `GAP-V2-014` -> `V2-WP-024/028`; `GAP-V2-015` -> `V2-WP-004/015`; `GAP-V2-016A` -> `V2-WP-040/052`; `GAP-V2-016B` -> `DEFERRED (FUTURE)`; `GAP-V2-017` -> `V2-WP-005`.
- **Keputusan (`23 DEC`, `9 VAL`, `30 DR-V2`, `30 C-A02`, `30 OD-A02`):** Seluruh `30` `DR-V2-001..030` terpetakan di `B-04`; `1` placeholder `AUD-...` pada `DECISIONS.md:295` tetap terbuka (`FND-03`).

---

## 11. WP / Subtask / Prompt Coverage

- **`60` WP & `200` `V2-TASK`:** `52` WP repo + `4` tracker + `4` `PROPOSED` = `60` WP unik; `200/200` `V2-TASK-001..200` dan `41/41` `TASK-001..041` terlacak utuh.
- **`60` Prompt Eksekusi (`prompts/V2-WP-001..060.md`):** Terverifikasi pada `master` `e8aeba7` dengan gaya Spreadsheet V2 + 3 blok detail C-04 + perintah tes persis; `200/200` `V2-TASK-*` tercakup di dalam berkas prompt; `0` broken link; `0` hash mismatch pada `AI-PROMPT-REGISTER.md`.
- **Readiness & Reviewer (`C-02` / `C-03`):** `5 READY`, `16 CONDITIONAL`, `35 BLOCKED`, `4 DEFERRED`; ketimpangan reviewer (`Naazmi` 24 reviewer / 23 backup vs `Syafroni` 3 reviewer) tetap terbuka (`tentative`).
- **Tracker Live (`HAHAHA`):** `TRACKER-SYNC-PLAN.md` (`C-05`) Stage 1–3 masih **`NOT RUN`**.

---

## 12. AC and Test Evidence Coverage

- **Bukti Historis (`09d990f`, `8 Des 2026`):** `509/509 PASS` (`8` desktop, `218` backend, `283` frontend + typecheck PASS) adalah snapshot historis sebelum revisi V2.
- **Bukti Paket Ini (`e8aeba7`):** `0` perubahan kode aplikasi (`backend/`, `frontend/`, `electron/`). Tidak ada tes runtime baru yang dijalankan di Batch D (`NOT RUN` untuk runtime toko, migrasi `RitelTeam`, perangkat fisik `VAL-04`, dan drill restore `§11.5`).

---

## 13. Release Gate Traceability

| Gate Rilis | WP & Gap Kritis Pengunci | Status Saat Ini |
| --- | --- | --- |
| `M-DEMO` (`14 Des 2026` historis/sandbox) | `V2-WP-001, 003, 006, 008, 009, 039`; regression test `GAP-V2-001` | `CONDITIONAL` |
| `M-PROD-CORE` | `V2-WP-004, 006 (GAP-083), 007 (GAP-V2-011), 010..029, 035..043, 053 (GAP-V2-004), 058 (§11.5)` + `GATE-BIZ-DAY1` + `GATE-BIZ-21` | `FAIL` (`BLOCKED`) |
| `M-PROD-MIG` | `V2-WP-046, 047, 057 (GAP-V2-002)` + `GATE-VAL-03` (sampel RitelTeam) | `FAIL` (`BLOCKED`) |
| `M-PROD-GO` | `V2-WP-005, 045 (VAL-04), 048 (REL-24), 049 (REL-25), 051, 059 (GAP-V2-012 / §11.5)` + pengesahan tertulis pengelola | `FAIL` (`BLOCKED`) |
| `M-COMM` | `M-PROD-GO` + `V2-WP-060` (`GAP-V2-006`, `INV-DOM20-003`) + `GAP-V2-016B` | `FAIL` (`BLOCKED`) |

---

## 14. Orphan / Duplicate / Invalid Reference Report

| Kategori Temuan | Jumlah | Rincian & Status | Owner | Disposisi |
| --- | ---: | --- | --- | --- |
| Orphan ID | `6` OBS | `6` `OBS` belum terpetakan langsung di `B-11` (`NOT DELETED`) | Naazmi / David | Tindak lanjut observasi lapangan `V2-WP-002` |
| Duplikat Primary ID | `0` | `0` duplikat lintas seluruh register setelah konsolidasi | — | `CLEAN` |
| Tautan Rusak (`prompts/`) | `0` | `53` tautan rusak (`D-01` `FND-02`) sudah diperbaiki via PR #67 (`e8aeba7`) | Rahmat / Naazmi | `RESOLVED` |
| Sel Terpotong / Placeholder | `13` baris | `12` baris elipsis di `B-02` `REQUIREMENTS.md` + `AUD-...` di `B-04` `DECISIONS.md:295` (`FND-03`) | David / Naazmi | `OPEN` — wajib diperbaiki sebelum integrasi |
| Path Drift Dokumen Aktif | `1` path | `docs/product/PROJECT-CONTEXT.md` tidak ada; file aktif berada di root `PROJECT-CONTEXT.md` (`FND-09`) | David / Naazmi | `OPEN` — klarifikasi target integrasi `B-01` |

---

## 15. Semantic Sampling

Selain ekstraksi otomatis `100%` ID register, dilakukan **sampling semantik manual pada `5` jalur berisiko tinggi** (disclosed: *targeted manual sampling*, bukan baca ulang baris-per-baris seluruh 201 INV):
1. **Uang & Harga (`GAP-V2-001`, `GAP-V2-003`):** `PRD` -> `V2-WP-009` (regression test demo), `V2-WP-019` (pricing BE), `V2-WP-027` (`1:N` `payments`, larangan `LIMIT 1`). Konsisten; `GAP-V2-001/003` tetap `OPEN`.
2. **Stok & Excel (`GAP-083`):** `FR-049/066` -> `V2-WP-006` (`excelSync.ts`, `excel.ts`, skenario gagal lock/foreign workbook). Konsisten di `C-01` & prompt `V2-WP-006.md`.
3. **Keamanan & RBAC (`BIZ-21`, `SYSTEM_ADMIN`):** `AUTHORIZATION.md` (`0.4.0-DRAFT`) -> `V2-WP-013/015/058` (`AUTH-V2-18/19` tolak mutasi uang/stok `403`, `emergency_recovery_tokens` offline). Konsisten; `BIZ-21` tertulis tetap `PENDING`.
4. **Pemulihan §11.5 (`GAP-V2-012`, `GAP-V2-017`):** `DECISIONS.md` / `HANDOVER.md` -> `V2-WP-005`, `058`, `059` sebagai syarat wajib sebelum `M-PROD-GO`. Konsisten; drill restore & `FR-077` belum teruji di PC toko.
5. **Migrasi RitelTeam (`VAL-03`):** `DATABASE.md` -> `V2-WP-046` (staging) -> `V2-WP-047` (rehearsal/rollback). Konsisten; `VAL-03` sampel ekspor masih `PENDING`.

---

## 16. Coverage Metrics

> **Peringatan:** Persentase di bawah adalah **cakupan pemetaan dokumentasi (*traceability coverage*)**, **BUKAN** persentase penyelesaian implementasi atau kesiapan produksi.

| Register | Numerator / Denominator | Coverage Pemetaan | Unresolved / Catatan |
| --- | --- | --- | --- |
| `OBS` | `108 / 114` | `94,7%` | `6` `OBS` belum terpetakan langsung (`B-11`); foto asli `EXTERNAL` |
| `F01..F86` & `NOT` | `86 / 86` & `44 / 44` | `100,0%` | Seluruhnya terlacak ke kebutuhan/checklist |
| `ADD-001..030` | `30 / 30` | `100,0%` | Seluruhnya terpetakan ke WP & gate (`C-01` §10) |
| `BIZ` / `U` / `VAL` | `25 / 25`, `27 / 27`, `9 / 9` | `100,0%` | Terpetakan ke gate; mayoritas `PENDING` pengesahan tertulis pengelola |
| `Requirements` (`112` aktif + `45` V2) | `157 / 157` | `100,0%` | `8` baris `FR-*` di `B-02` masih elipsis (`FND-03`) |
| `FEAT` & `DEMO` | `103 / 103` & `24 / 24` | `100,0%` | Terpetakan ke `201 INV` & WP |
| `201 INV` | `201 / 201` | `100,0%` | Hanya `19/201` (`9,5%`) `IMPLEMENTED VERIFIED` pada audit `09d990f` |
| `GAP` (`107` + `16` + `1`) | `124 / 124` | `100,0%` | `GAP-V2-001/004/012` & `GAP-083` tetap **`OPEN`** |
| `WP` & `V2-TASK` & `Prompts` | `60 / 60`, `200 / 200`, `60 / 60` | `100,0%` | `4` `PROPOSED` (`V2-WP-057..060`); `C-05` live tracker `NOT RUN` |

---

## 17. Remediation Register

| ID | Sumber Temuan | Severity | Pemilik | Remediasi Wajib Sebelum Baseline Final |
| --- | --- | --- | --- | --- |
| `TRC-REM-01` | `D-01` `FND-03` | `HIGH` | David / Naazmi | Lengkapi `12` sel elipsis di `B-02` `REQUIREMENTS.md` & ganti `AUD-...` di `DECISIONS.md:295`. |
| `TRC-REM-02` | `D-01` `FND-01, 09, 11` | `HIGH` / `MEDIUM` | David | Sinkronkan `PROGRESS.md` ke `HEAD`, klarifikasi target `PROJECT-CONTEXT.md`, & perbarui SHA Batch B saat integrasi. |
| `TRC-REM-03` | `D-01` `FND-04, 07` | `HIGH` / `MEDIUM` | David | Seimbangkan beban reviewer `C-03` (`Naazmi` 24 vs `Syafroni` 3) dan sahkan ID `V2-WP-057..060`. |
| `TRC-REM-04` | `D-01` `FND-05` | `HIGH` | David | Jalankan Stage 1–3 `TRACKER-SYNC-PLAN.md` (`C-05`) dengan izin koordinator. |
| `TRC-REM-05` | `D-01` `FND-06, 08` | `CRITICAL` | David -> Pengelola | Dapatkan pengesahan tertulis `BIZ-01..25` (termasuk `BIZ-21` & 8 fakta `REPORTED` 14 Des 2026), sampel `VAL-03`, & uji `FR-077`. |

---

## 18. Limitations

1. **Snapshot Tanpa Eksekusi Runtime:** Audit ini memverifikasi keterlacakan ID dan dokumen pada `e8aeba7`; tidak menjalankan `npm test`, build `.exe`, maupun uji perangkat toko (`NOT RUN`).
2. **Akses Eksternal:** Tracker live `HAHAHA` dan foto asli observasi lapangan tetap di luar verifikasi langsung.
3. **Status Pengesahan:** Persetujuan lisan `SYSTEM_ADMIN` dan `8` fakta `14 Des 2026` tetap diperlakukan sebagai `REPORTED`, bukan keputusan resmi pengelola.

---

## 19. Quality Gate

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `D-02-AC-01` | Counts derived from actual rows; all discrepancies explained. | Hitungan diekstrak dari baris tabel aktual; selisih dijelaskan. | §2 mencatat hitungan ekstraksi aktual (`114 OBS, 86 F, 44 NOT, 30 ADD, 25 BIZ, 27 U, 201 INV, 24 DEMO, 112->157 REQ, 103 FEAT, 107+16+1 GAP, 60 WP, 200 V2-TASK`) & selisihnya. | `PASS` |
| `D-02-AC-02` | Historical IDs retained and parent/subdisposition counts correct. | ID historis utuh; `GAP-V2-016A/B` tidak menggandakan induk. | §2, §4, §10 menjaga `16` induk `GAP-V2` + `016A/B` + `GAP-V2-017` dan `0` ID dihapus. | `PASS` |
| `D-02-AC-03` | Forward/reverse mapping has explicit semantic status; no fabricated links. | Status semantik eksplisit (`VERIFIED`/`CANDIDATE`/`PARTIAL`/`UNMAPPED`/`EXTERNAL`). | §3, §5, §6, §7 memisahkan status semantik tanpa tautan fiktif (`6 OBS` tetap dicatat belum terpetakan). | `PASS` |
| `D-02-AC-04` | Critical money/stock/security/recovery/migration mappings manually checked and method disclosed. | Sampling manual 5 jalur kritis & metode diungkap. | §15 mendokumentasikan sampling manual pada uang/harga, Excel/stok, RBAC, §11.5, dan migrasi RitelTeam. | `PASS` |
| `D-02-AC-05` | Every orphan/invalid reference has disposition and owner. | Setiap orphan/elipsis/path drift punya pemilik & disposisi. | §14 & §17 menetapkan pemilik dan remediasi untuk `6 OBS`, `FND-03`, `FND-09`, serta mencatat `FND-02` `RESOLVED`. | `PASS` |
| `D-02-AC-06` | Test evidence distinguished from mapping and implementation status. | `509/509` historis `09d990f` terpisah dari `NOT RUN` & `19/201` verified. | §9, §12, §16 memisahkan keterlacakan, status implementasi A-03, dan bukti uji `NOT RUN`. | `PASS` |
| `D-02-AC-07` | Coverage metrics not advertised as completion; all critical unresolved gaps visible. | Persentase hanya pemetaan; blocker kritis tetap terlihat. | §13 & §16 menegaskan coverage ≠ completion dan gate produksi tetap `FAIL` (`BLOCKED`). | `PASS` |

---

## 20. Revision History

| Versi | Tanggal | Penulis | Ringkasan Perubahan |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | `2026-12-14` | AI Agent (Batch D Traceability Auditor) | Penyusunan awal `TRACEABILITY-AUDIT.md` (`20` bagian) berbasis ekstraksi terprogram & sampling semantik manual pada `master` `e8aeba7`. |
