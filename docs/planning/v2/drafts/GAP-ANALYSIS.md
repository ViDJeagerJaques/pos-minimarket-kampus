# GAP-ANALYSIS — SAM Mart POS V2

> **Draf paket `B-12` — bukan dokumen aktif.** Berkas ini adalah lapisan rekonsiliasi atas [`GAP-ANALYSIS.md`](../../../research/GAP-ANALYSIS.md) `v0.1.1` (historis), [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) `v0.2.0` (`A-03` pada commit `09d990f56f157328da40327a3cff90b8c2cf4bc2`), [`DECISION-REGISTER.md`](../baseline/DECISION-REGISTER.md) `v0.1.1` (`A-04`), serta draf `B-01`–`B-11` pada `master` `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc`. Dokumen aktif `docs/research/GAP-ANALYSIS.md` `v0.1.1` tetap dipertahankan sampai review dan instruksi integrasi koordinator. **Revisi dokumen tidak menutup gap implementasi; `GAP-V2-001`, `GAP-V2-004`, `GAP-V2-012`, dan `GAP-083` tetap berstatus `OPEN`.**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Gap Analysis & Technical Audit Reconciliation — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.3.0-DRAFT` — kandidat pembaruan [`GAP-ANALYSIS.md`](../../../research/GAP-ANALYSIS.md) `v0.1.1` & [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) `v0.2.0` |
| Status | `DRAFT` — menunggu review koordinator |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & Naazmi (QA/Dokumentasi) |
| Paket | `B-12` — Master Prompt Library v2.0; prasyarat `A-03`, `A-04`, `B-01`–`B-11` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/GAP-ANALYSIS.md` |
| Lokasi target | `docs/research/GAP-ANALYSIS.md` (setelah review & persetujuan integrasi; snapshot `A-03` tetap di `docs/planning/v2/baseline/`) |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-12-gap-analysis`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (8 Desember 2026) |
| Prasyarat | `A-03` (`v0.2.0`), `A-04` (`v0.1.1`), & `B-01`–`B-11` (`docs/planning/v2/drafts/`) |

## 2. Audit Baseline and Delta

Perbandingan terprogram (`git diff --stat 09d990f56f157328da40327a3cff90b8c2cf4bc2..01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc`) antara commit audit `A-03` dan `HEAD` `master` saat ini:

| Komponen Repository | Perubahan `09d990f` → `01b3e0a` | Dampak terhadap Status Audit `A-03` |
| --- | --- | --- |
| `backend/`, `frontend/`, `electron/`, `package.json`, `package-lock.json` | **`0` file berubah** (`0` penambahan, `0` penghapusan) | Seluruh temuan kode, status implementasi (`19/67/102/8/2/2/1`), & bukti uji historis `509/509 PASS` pada `09d990f` **tetap sah sebagai kondisi kode aktual**, tanpa mengklaim uji baru di sesi `B-12`. |
| Dokumentasi & Tata Kelola (`AGENTS.md`, `PROGRESS.md`, `docs/HANDOVER.md`, `docs/laporan/BATCH-H.md`, `docs/laporan/README.md`, `docs/templates/TASK-REPORT.md`, `docs/planning/v2/`) | `37` file berubah (`9.609` baris tambah, `4` baris hapus) | Menambah memori agent persisten (`Batch H`) & menyatukan `4` baseline `A-01..A-04` serta `23` prompt `v2.0`; **tidak menutup satu pun gap teknis/operasional**. |

## 3. Method and Source Coverage

- **Pembedaan Ruang Lingkup File (`REV-A03-04`):** Audit `A-03` mengidentifikasi total **`197` file sumber** di repository pada SHA `09d990f`, namun inspeksi baris-per-baris dilakukan terarah pada modul kritis (skema & migrasi `0001..0004`, `backend/src/http/app.ts`, service checkout/shift/inventory/catalog/backup/sync/auth, `desktop/`, `frontend/src/pages/CashierPage.tsx`, `ProductsPage.tsx`, `domain/cart.ts`, `domain/iposFeatures.ts`). Tidak ada klaim audit mendalam atas `100%` seluruh `197` file apabila hanya diperiksa indeks atau sebagiannya.
- **Koreksi Metadata Dokumen & Stack (`REV-A03-01`, `REV-A03-07`, `REV-A04-01`):**
  - `DECISIONS.md` aktif di `docs/product/DECISIONS.md` adalah **`v0.2.3`** (bukan `v0.1.0` seperti tercatat di tabel sumber `A-03`).
  - `PRD.md` aktif di `docs/product/PRD.md` adalah **`v0.4.0`**.
  - Backend HTTP lokal menggunakan **native Node.js (`node:http`)** di `backend/src/http/app.ts` (`DR-V2-001`), bukan `Express`.
- **Koreksi Hitungan Quality Gate `A-03` (`REV-A03-05`):** Dalam `baseline/GAP-ANALYSIS.md` `v0.2.0` §6 tertulis *"Quality Gate 41 butir"*, sedangkan §36 aktual memuat **`40` butir** (`#1`–`#40`: `39` `PASS`, `1` `PARTIAL`). Draf ini menetapkan hitungan resmi audit `A-03` sebagai **`40` butir**.

## 4. Historical Audit Preservation

Seluruh catatan historis pada [`GAP-ANALYSIS.md`](../../../research/GAP-ANALYSIS.md) `v0.1.1` dan snapshot [`GAP-ANALYSIS.md`](../baseline/GAP-ANALYSIS.md) `v0.2.0` (`38` bagian) dipertahankan utuh.

### 4.1 Disposisi Isi `GAP-ANALYSIS.md` Aktif `v0.1.1` (§1–§17)

| Bagian `v0.1.1` | Isi Utama `v0.1.1` | Disposisi | Padanan di Draf `0.3.0-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.1.1` (`a30b184`) | **Diganti draf ini** | §1 Document Control | Diperbarui ke `0.3.0-DRAFT` (`01b3e0a` / `09d990f`). |
| §2 Purpose and Scope | Ruang lingkup audit pra-observasi | **Diganti draf ini** | §2 & §3 | Diselaraskan dengan delta `09d990f..01b3e0a` & `B-01..B-11`. |
| §3 Audit Methodology | Metode audit statis awal | **Dipertahankan** (diperluas) | §3 Method and Source Coverage | Metode statis dipertahankan + dipisah dari runtime & `REV-A03-04`. |
| §4 Repository Snapshot | Snapshot commit `a30b184` | **Dipertahankan** (historis) | §2 & §4 | Jejak historis `a30b184` dilestarikan; baseline aktif `09d990f`/`01b3e0a`. |
| §5 Current Architecture Evidence | Bukti arsitektur awal | **Diganti draf ini** | §3, §6, §7, §8 | Diperbarui ke temuan `node:http`, `4` migrasi, & sandbox `8/8`. |
| §6 Module-by-module Gap Analysis | Analisis `10` modul awal | **Diganti draf ini** | §5 (`20` domain / `201 INV`) | Diperluas dari `10` modul ke `20` domain kanonis `A-02`/`A-03`. |
| §7 Historical Findings Revalidation | Revalidasi temuan awal | **Dipertahankan** | §11 & §14 | Disatukan dengan rekonsiliasi `107 GAP` & `114 OBS` / `86 F`. |
| §8 Security and Data Integrity Gaps | Celah keamanan & integritas | **Diganti draf ini** | §6 & §7 | Diperbarui dengan `GAP-V2-001`, `004`, `005`, `010`, `B-06..B-08`. |
| §9 Test Coverage and Hardware Gaps | Celah uji & hardware | **Diganti draf ini** | §8 & §10 | Diperbarui dengan hasil `509/509` (`09d990f`) & `REL-01..25` `NOT RUN`. |
| §10 Documentation Conflicts | Konflik dokumentasi awal | **Diganti draf ini** | §3 & §13 | Direkonsiliasi melalui `REV-A02/A03/A04` & `30 C-A02`. |
| §11 Gap Register | `GAP-001`..`GAP-107` | **Dipertahankan** (direkonsiliasi) | §11 (`107 GAP`) & §12 (`16 GAP-V2`) | Seluruh `107` ID lama dipertahankan tanpa penomoran ulang. |
| §12 Prioritized Remediation | Prioritas awal | **Diganti draf ini** | §16, §17, §18 | Diselaraskan dengan `A-04`, `B-09`, & `B-10`. |
| §13 Pre-observation Work | Kerja pra-observasi | **Dipertahankan** (historis) | §14 & §16 | Status historis sebelum `A-01` & `B-11`. |
| §14 Blocked Work | Pekerjaan terblokir awal | **Dipertahankan** (diperluas) | §15, §17, §18 | Diperbarui dengan blokir Hari-1 vs aktivasi fitur (`REV-A04-06`). |
| §15 Audit Limitations | Keterbatasan awal | **Dipertahankan** (diperluas) | §19 Limitations | Ditambah batasan `REV-A03-04`, `ToS Rp0`, & foto asli `A-01`. |
| §16 References | Rujukan `v0.1.1` | **Dipertahankan** | §1 & §3 | Diperbarui dengan referensi `A-01..A-04` & `B-01..B-11`. |
| §17 Revision History | Riwayat `0.1.0`–`0.1.1` | **Dipertahankan** | §21 Revision History | Seluruh baris historis dilestarikan di §21. |

*(Ringkasan disposisi `v0.1.1`: `9` bagian **Dipertahankan**, `8` bagian **Diganti draf ini**, `0` bagian **Dibuang**.)*

## 5. 201 INV Audit Dispositions

Rekonsiliasi **`20` domain (`DOM-01`..`DOM-20`)** dan **`201` kemampuan kanonis (`INV-DOM01-001`..`INV-DOM20-008`, terpetakan `AUD-001`..`AUD-201`)** pada `baseline/GAP-ANALYSIS.md` `v0.2.0` §10–§11:

- **Distribusi Status Implementasi (`201 INV` pada `09d990f`):** `IMPLEMENTED VERIFIED` = **`19`**, `PARTIAL` = **`67`**, `NOT IMPLEMENTED CONFIRMED` = **`102`**, `CONFLICT` = **`8`**, `PLANNED` = **`2`**, `UNKNOWN` = **`2`**, `NOT APPLICABLE` = **`1`**.
- **Distribusi Kandidat Prioritas & Rilis (`A-04` / `B-04`, bukan keputusan bisnis final):** Prioritas **`118 P0 / 65 P1 / 16 P2 / 2 P3`**; Target **`12` Demo Wajib, `6` Demo Opsional, `81` Kandidat Day-One, `66` Kondisional Produksi, `3` Post-Launch, `10` Commercial, `18` Future, `5` Pending**.
- **Catatan Audit:** Seluruh `19` `IMPLEMENTED VERIFIED` wajib tetap dijaga untuk produksi agar tidak terjadi regresi; `102` `NOT IMPLEMENTED CONFIRMED` tidak otomatis menjadi `102` WP baru, melainkan ditriase via `B-05`..`B-10` dan pengesahan Hari-1 pengelola.

## 6. Financial and Data Integrity

Audit terhadap rancangan [`PRD.md`](PRD.md) (`B-05`) dan [`DATABASE.md`](DATABASE.md) (`B-06`):
- **Ketidaksesuaian Harga UI vs Backend (`GAP-V2-001` — `OPEN` / `CRITICAL`):** `frontend/src/domain/cart.ts`, `iposFeatures.ts`, dan `CashierPage.tsx` menghitung diskon baris (%) dan promo lokal DEMO, sedangkan `backend/src/checkout/service.ts` menagih `price_rp * qty` bruto. Mitigasi demo sementara (menyembunyikan/menonaktifkan simulasi tak didukung & regression test, `REV-A04-08`) maupun *pricing engine* server-side produksi **belum terverifikasi di kode**.
- **Presisi Keuangan & Pecahan (`REV-A04-05`, `U-06`):** Representasi `fixed-point` skala `100` berstatus **`CANDIDATE`** (bukan final) sampai evaluasi harga satuan pecahan (`49.300/24`), HPP, konversi multi-satuan, pembulatan nota, & batas `Number.MAX_SAFE_INTEGER` disahkan (`BIZ-04..06`).
- **Pembayaran `1:N`, HPP, Retur, & Piutang:** Skema existing `sale_payments` masih dibatasi `LIMIT 1` (`GAP-046`); EDC/Transfer (`GAP-045`), split payment (`GAP-046`), kredit/alokasi member (`GAP-047`, `053`..`063`), retur jual/beli (`GAP-048`), dan pembelian tempo/konsinyasi (`WP-054`/`055`) belum terimplementasi.
- **Audit Log & Tutup Shift:** Mutasi wajib append-only (`B-06`); pengurutan atomik penutupan shift dengan checkout paralel (`GAP-V2-004` / `REL-04`) belum diuji stress/power-off.

## 7. Security and Authorization

Audit terhadap [`ARCHITECTURE.md`](ARCHITECTURE.md) (`B-07`) dan [`AUTHORIZATION.md`](AUTHORIZATION.md) (`B-08`):
- **RBAC Target vs Aktual:** Kode aktual hanya memiliki `ADMIN` & `CASHIER` (`0001_core_schema.sql` `CHECK (role IN ('ADMIN', 'CASHIER'))`); `SYSTEM_ADMIN` & `STOCK_CREW` belum ada (`GAP-V2-005`).
- **`SYSTEM_ADMIN` & Pemulihan Produksi (`§11.5`):** Koordinator mengajukan `SYSTEM_ADMIN` dipegang tim pengembang untuk disahkan pengelola (`BIZ-21`) tanpa hak ubah uang/stok dan tanpa backdoor. Penyelarasan **`A-04` Residual**: `emergency account recovery` (`INV-DOM01-003`, `ADD-026`), prosedur restore, & penunjukan petugas cadangan **wajib siap sebelum produksi** (bukan opsional/kondisional).
- **Akses Online Read-Only & Portal Teknis (`CT-04`):** Manajer/Owner ditahan read-only (`BIZ-22`); remote support wajib *opt-in* per sesi dengan pencabutan akses lokal; Windows NTFS ACL & enkripsi backup eksternal masih `NOT RUN`.
- **Sandbox Isolation:** Terverifikasi **`8/8 PASS`** (`desktop/sandbox-env.test.cjs` pada `09d990f`), memisahkan `%LOCALAPPDATA%\PosMinimarketKampus-SANDBOX` dari direktori demo/produksi.

## 8. Reliability / Hardware / Performance

- **Skalabilitas & Performa (`GAP-V2-002` — `OPEN` / `HIGH`):** `ProductsPage.tsx` memuat penuh katalog secara berulang (`limit=100`), `listProducts` memakai `LIKE '%query%'` + subquery, dan `getDailyReport` memakai `LIMIT 101` + N+1 query. Benchmark target `50.000`–`100.000` SKU, `200.000` barcode, `5.000.000` baris transaksi berstatus **`NOT RUN`** (`scripts/task-031_catalog_bench.mjs` baru `1.000` SKU).
- **Close Guard & Graceful Shutdown (`GAP-V2-004` — `OPEN` / `CRITICAL`):** Belum ada guard penutupan aplikasi Electron (`before-quit`) saat checkout/cetak/sync/opname berjalan, maupun penyimpanan draft pra-prepare tahan *crash*.
- **Backup, Restore, & BCP/DRP (`GAP-V2-012`, `GAP-V2-017` — `OPEN` / `CRITICAL`/`HIGH`):** `VACUUM INTO` & `restoreBackupToTestCopy` tersedia untuk `11` tabel awal (`GAP-V2-017` perlu cakupan penuh tabel V2), namun belum ada jadwal otomatis, salinan eksternal otomatis, restore operasional teruji, maupun dokumen BCP/DRP/RPO/RTO (`REL-17` `NOT RUN`).
- **Hardware & Migrasi (`V2-WP-048` regresi `3f0f66f`):** Suite terisolasi kandidat rilis `654/654 PASS` (`292` backend + `354` frontend + `8` desktop sandbox-env), namun scanner USB HID, printer ESC/POS fisik, cash drawer (`VAL-04`), sampel ekspor nyata (`VAL-03`), uji interaktif close guard X/Alt+F4, UAT (`REL-24`), & pilot (`REL-25`) seluruhnya tetap **`NOT RUN`** sehingga **`REL-24` ditahan (`NEG-01`/`NEG-02`)**.

## 9. Sync / DCC / Update

- **Excel Sync Race Condition (`GAP-083` — `OPEN` / `HIGH`):** Antrean & penulisan sinkronisasi Excel lokal belum bebas *race condition* & belum diuji kegagalan disk/lock (`REL-07`, `REL-09`).
- **Developer Control Center (`DCC`):** Kandidat `Electron -> Apps Script -> Google Sheets -> Portal & Telegram` baru memiliki outbox `sheetsSync.ts` demo (`Penjualan`). Kelayakan tier gratis `Rp0` (`ToS`, kuota eksekusi, batas sel) berstatus **`UNKNOWN` / `PENDING VALIDATION`**; paket `INV-DOM20-003` komprehensif tetap `COMMERCIAL`, sedangkan diagnostik dasar adalah kandidat produksi (`REV-A04-03`).
- **Safe Updater (`GAP-V2-007` — `OPEN` / `HIGH`):** Konfigurasi NSIS aktif memakai `signExecutable: false` & `--publish never`; belum ada kanal update, verifikasi tanda tangan, blokir update saat shift terbuka, maupun rollback atomik biner + snapshot DB (`REL-18`, `REL-19` `NOT RUN`).

## 10. Test Evidence Register

Seluruh bukti runtime di bawah berasal dari snapshot **`09d990f56f157328da40327a3cff90b8c2cf4bc2`** (8 Desember 2026) dalam lingkungan terisolasi Windows (Node `v24.18.0`, npm `11.16.0`); **tidak ada eksekusi tes ulang pada `B-12`** karena `0` file kode berubah hingga `01b3e0a`:

| Suite / Skenario | Perintah / Referensi Aktual (`09d990f`) | Hasil Tercatat | Tingkat Bukti | Catatan Batas Bukti |
| --- | --- | --- | --- | --- |
| Desktop Sandbox Env | `npm --prefix desktop run test:sandbox-env` (`desktop/sandbox-env.test.cjs`) | `8/8 PASS` | `RUNTIME VERIFIED (unit)` | Isolasi path/env sandbox; instalasi NSIS VM bersih `NOT RUN`. |
| Backend Typecheck | `npm --prefix backend run typecheck` | `0 error (PASS)` | `STATIC VERIFIED` | Pemeriksaan tipe TypeScript saja. |
| Backend Sandbox Suite | `npm --prefix backend run sandbox:test` | `218/218 PASS` | `RUNTIME VERIFIED (unit/service)` | DB sementara sintetis; `failure.test.ts` & `backup/service.test.ts` teruji terisolasi. |
| Frontend Typecheck | `npm --prefix frontend run typecheck` | `0 error (PASS)` | `STATIC VERIFIED` | Pemeriksaan tipe TypeScript saja. |
| Frontend UI/Unit Suite | `npm --prefix frontend run test` (`25` file test) | `283/283 PASS` | `RUNTIME VERIFIED (jsdom)` | Lingkungan `jsdom`, bukan Electron renderer nyata. |
| **Total Suite Terisolasi** | **5 perintah terisolasi (`09d990f`)** | **`509/509 PASS`** | `RUNTIME VERIFIED (isolated)` | **Bukan bukti kesiapan produksi atau bebas bug.** |
| E2E / Bench / Installer | `task-018_offline_slice_e2e.mjs`, `task-031_catalog_bench.mjs`, `task-033_installer_check.mjs` | — | **`NOT RUN`** | Baru `task-031` `1.000` SKU sebelumnya; `50k`/`100k` SKU `NOT RUN`. |
| Uji Keandalan & Lapangan | `REL-01`..`REL-25` (`baseline/GAP-ANALYSIS.md` §24) | — | **`NOT RUN` / `PARTIAL` unit** | Power-off, disk penuh, printer/scanner fisik, restore operasional, UAT, & pilot belum dijalankan. |

## 11. 107 Historical GAP Reconciliation

Seluruh **`107` GAP historis (`GAP-001`..`GAP-107`)** dari `docs/research/GAP-ANALYSIS.md` `v0.1.1` dipertahankan tanpa penomoran ulang. Status rekonsiliasi pada kode aktual (`09d990f` / `01b3e0a`, tidak berubah karena `0` diff kode):

| Klaster Status Rekonsiliasi | Jumlah | Daftar ID Eksplisit (`GAP-001`..`GAP-107`) | Status & Gate |
| --- | ---: | --- | --- |
| **Preserved / Verified Baseline** (terimplementasi di kode baseline, dijaga dari regresi) | `12` | `GAP-008`, `GAP-009`, `GAP-010`, `GAP-020`, `GAP-021`, `GAP-035`, `GAP-040`, `GAP-043`, `GAP-044`, `GAP-069`, `GAP-081`, `GAP-085` | `VERIFIED BASELINE` (`READY` untuk demo dasar; tetap terikat syarat `M-PROD-CORE`) |
| **Confirmed Partial** (berjalan sebagian, celah integritas/skema/UI masih terbuka) | `19` | `GAP-001`, `GAP-002`, `GAP-005`, `GAP-025`, `GAP-030`, `GAP-032`, `GAP-036`, `GAP-037`, `GAP-038`, `GAP-056`, `GAP-066`, `GAP-067`, `GAP-068`, `GAP-070`, `GAP-082`, `GAP-083`, `GAP-096`, `GAP-100`, `GAP-101` | `OPEN (PARTIAL)` — termasuk **`GAP-083`** (Excel race) wajib ditutup sebelum produksi |
| **Confirmed Conflict** (UI simulasi bertentangan dengan backend/skema) | `2` | `GAP-019`, `GAP-042` | `OPEN (CONFLICT)` — terhubung langsung ke **`GAP-V2-001`** |
| **Still Missing / Unverified** (belum ada di kode atau belum terverifikasi uji/SOP/perangkat) | `74` | `GAP-003`, `GAP-004`, `GAP-006`, `GAP-007`, `GAP-011`, `GAP-012`, `GAP-013`, `GAP-014`, `GAP-015`, `GAP-016`, `GAP-017`, `GAP-018`, `GAP-022`, `GAP-023`, `GAP-024`, `GAP-026`, `GAP-027`, `GAP-028`, `GAP-029`, `GAP-031`, `GAP-033`, `GAP-034`, `GAP-039`, `GAP-041`, `GAP-045`, `GAP-046`, `GAP-047`, `GAP-048`, `GAP-049`, `GAP-050`, `GAP-051`, `GAP-052`, `GAP-053`, `GAP-054`, `GAP-055`, `GAP-057`, `GAP-058`, `GAP-059`, `GAP-060`, `GAP-061`, `GAP-062`, `GAP-063`, `GAP-064`, `GAP-065`, `GAP-071`, `GAP-072`, `GAP-073`, `GAP-074`, `GAP-075`, `GAP-076`, `GAP-077`, `GAP-078`, `GAP-079`, `GAP-080`, `GAP-084`, `GAP-086`, `GAP-087`, `GAP-088`, `GAP-089`, `GAP-090`, `GAP-091`, `GAP-092`, `GAP-093`, `GAP-094`, `GAP-095`, `GAP-097`, `GAP-098`, `GAP-099`, `GAP-102`, `GAP-103`, `GAP-104`, `GAP-105`, `GAP-106`, `GAP-107` | `OPEN` (`BLOCKED`/`CONDITIONAL` tergantung pengesahan Hari-1 vs aktivasi fitur) |

## 12. 16 New GAP and Sub-dispositions

Seluruh **`16` gap baru (`GAP-V2-001`..`GAP-V2-016`)** dipertahankan dengan pemisahan sub-disposisi **`GAP-V2-016A`** & **`GAP-V2-016B`** (`REV-A03-02`, `REV-A03-09`):

| Gap ID | Ringkasan Celah | Severity | Status | INV / Sumber Terkait | Gate & Tindak Lanjut |
| --- | --- | --- | --- | --- | --- |
| `GAP-V2-001` | Ketidaksesuaian harga UI vs backend (diskon, promo, poin DEMO) | `CRITICAL` | **`OPEN`** | `INV-DOM03-005/007`, `INV-DOM08-006`, `GAP-019/042` | `M-DEMO` (mitigasi + regression test) & `M-PROD-CORE` (pricing engine backend) |
| `GAP-V2-002` | Bottleneck performa katalog penuh, query non-indeks (50k–100k SKU), & `getDailyReport` `LIMIT 101` + N+1 | `HIGH` | `OPEN` | `INV-DOM02-010`, `INV-DOM13-002/011`, `INV-DOM19-001..004`, `ProductsPage.tsx`, `reports/service.ts` | `M-PROD-CORE` (`task-031` 50k/100k benchmark & agregasi SQL penuh) |
| `GAP-V2-003` | Asumsi *single-payment* (`LIMIT 1` / `MIN(id)`) pada `checkout/service.ts`, `print/service.ts`, & `reports/service.ts` | `HIGH` | `OPEN` | `INV-DOM08-011/013/018`, `INV-DOM11-006`, `INV-DOM13-002/014`, `DR-V2-005` | `M-PROD-CORE` (refaktor agregasi `1:N` `payments` sebelum split payment & rekonsiliasi keuangan) |
| `GAP-V2-004` | Tidak ada close guard (`before-quit`) & graceful shutdown saat proses kritis | `CRITICAL` | **`OPEN`** | `INV-DOM16-009`, `DR-V2-006`, `V2-WP-053` | `M-PROD-CORE` (close guard, recovery attempt/draft, uji power-off) |
| `GAP-V2-005` | Belum ada `SYSTEM_ADMIN`, `STOCK_CREW`, emergency recovery, & audit pemeliharaan | `HIGH` | `OPEN` | `INV-DOM01-002/003`, `INV-DOM17-001..005`, §11.5 | `M-PROD-CORE` (`BIZ-21`; recovery wajib siap sebelum produksi) |
| `GAP-V2-006` | Belum ada registrasi instalasi unik, kredensial perangkat, portal DCC, & validasi `ToS Rp0` | `MEDIUM` | `OPEN` | `INV-DOM01-012`, `INV-DOM20-005..007`, `DR-V2-022` | `M-COMM` (diagnostik dasar kandidat `M-PROD-CORE`, `REV-A04-03`) |
| `GAP-V2-007` | Updater tidak bertanda tangan (`signExecutable: false`) & tanpa rollback otomatis | `HIGH` | `OPEN` | `INV-DOM16-010`, `desktop/package.json` | `M-PROD-CORE` / `M-COMM` |
| `GAP-V2-008` | Tidak ada hierarki departemen (`OBS2-015`), hanya kategori datar, & endpoint rename kategori/supplier | `MEDIUM` | `OPEN` | `INV-DOM02-002`, `INV-DOM04-001`, `OBS2-015`, `VAL-07` | `M-PROD-DOC` (konfirmasi kebutuhan pengelola) |
| `GAP-V2-009` | Modul pengadaan/penerimaan (`supplier_id` FK, `unit_cost_rp`, faktur, tempo `WP-055`, konsinyasi `WP-054`, laporan pembelian `OBS1-012..014`, `OBS2-010`) | `HIGH` | `OPEN` | `INV-DOM05-004..009`, `INV-DOM11-008`, `INV-DOM13-004/005`, `DR-V2-014` | `M-PROD-CORE` / `M-PROD-DOC` (`U-09` konfirmasi tempo/konsinyasi & `VAL-07`) |
| `GAP-V2-010` | Audit log belum append-only & belum ada API/UI penelusuran; laporan penjualan/QRIS masih `LIMIT 100/101` | `MEDIUM` | `OPEN` | `INV-DOM01-008`, `INV-DOM06-003`, `INV-DOM13-002/007/009`, `INV-DOM16-003` | `M-PROD-CORE` |
| `GAP-V2-011` | Antrean `sheetsSync.ts#drainQueue` tersumbat error permanen (`SALE_CONFLICT`, `NAMESPACE_MISMATCH`, `REJECTED`), `sheetsReceiver.gs` O(N), & log/ack belum dirotasi | `HIGH` | `OPEN` | `INV-DOM17-001/002/007`, `INV-DOM20-002/003`, `DR-V2-030` | `M-PROD-CORE` / `M-DEMO` (`V2-WP-007`: `sync_outbox` + *dead-letter* & rotasi log) |
| `GAP-V2-012` | Belum ada BCP/DRP, target RPO/RTO, petugas cadangan, & drill pemulihan | `CRITICAL` | **`OPEN`** *(V2-WP-059 `SEBAGIAN`: SOP BCP/DRP kandidat, tugas teknisi cadangan, & drill restore sandbox selesai; drill PC target/media USB `VAL-04/06` dan pengesahan tertulis Pengelola masih `PENDING`)* | `INV-DOM16-012`, `ADD-026`, §11.5 | `M-PROD-GO` (wajib siap sebelum produksi) |
| `GAP-V2-013` | Format struk & label rak/harga hardcoded DEMO; driver printer/drawer fisik belum diuji | `LOW` | `OPEN` | `INV-DOM15-002..005`, `receipt.ts`, `VAL-04` | `M-PROD-CORE` / `M-PROD-GO` |
| `GAP-V2-014` | Manajemen shortcut keyboard & draft keranjang pra-prepare (`App.tsx`) masih di memori React | `MEDIUM` | `OPEN` | `INV-DOM08-004/017`, `INV-DOM15-007`, `INV-DOM16-001`, `CashierPage.tsx` | `M-PROD-CORE` / `Post-Launch` |
| `GAP-V2-015` | Kontrol akses & keamanan lokal (`loginRateLimiter.ts` in-memory, `ADMIN` `GET /checkouts/:attemptKey` `CF-05`, NTFS ACL Windows, `npm audit`) | `MEDIUM` | `OPEN` | `INV-DOM01-006/009`, `INV-DOM19-006` | `M-PROD-CORE` (rate limiter persisten, scoping read `CF-05`, audit ACL & dependensi) |
| `GAP-V2-016` | Induk gabungan Pareto & Multi-Outlet (dipertahankan sebagai parent ID; lihat `016A`/`016B`) | `MIXED` | `OPEN` | `INV-DOM07-001..005`, `INV-DOM14-001..004` | Dipisah ke `GAP-V2-016A` & `GAP-V2-016B` (`REV-A03-02/09`) |
| `GAP-V2-016A` | Sub-disposisi `GAP-V2-016`: Analitik Pareto / ABC & Last Pareto (`U-16`) | `MEDIUM` | `OPEN` | `INV-DOM14-001..004`, `DR-V2-027` | `Post-Launch` / `M-PROD-CORE` (menunggu rumus resmi pengelola) |
| `GAP-V2-016B` | Sub-disposisi `GAP-V2-016`: Multi-outlet, transfer antar-toko, & konsolidasi | `LOW` (Hari-1) / `HIGH` (`M-COMM`) | `OPEN` (`DEFERRED` Hari-1) | `INV-DOM07-001..005`, `DR-V2-028` | `M-COMM` / `FUTURE` (tidak masuk baseline 1 PC kasir UMRI) |
| `GAP-V2-017` | *Split-out* pasca-`B-06`: `REQUIRED_BACKUP_TABLES` baru mencakup `11` tabel & `restoreBackupToTestCopy` belum mencakup tabel V2 / restore operasional | `HIGH` | `OPEN` | `INV-DOM16-006/007`, `GAP-096/100`, `backup/service.ts` | `M-PROD-CORE` (perluasan daftar tabel V2 + restore operasional §11.5) |

## 13. Review Finding Disposition

Disposisi seluruh temuan review **`REV-A02-01`..`08`**, **`REV-A03-01`..`09`**, **`REV-A04-01`..`08`**, serta **residual `A-04`**:

| ID Temuan | Ringkasan Temuan | Disposisi & Lokasi Rekonsiliasi | Pemilik |
| --- | --- | --- | --- |
| `REV-A02-01` | Validasi `118` kandidat P0 | Disahkan hanya sebagai kandidat awal; ditriase via `A-04`, `B-04`, `B-09`, `B-10` | David |
| `REV-A02-02` | Validasi `153` kandidat produksi | Dipilah menjadi `81` Day-One + `66` Kondisional + `6` lainnya di `A-04` | David |
| `REV-A02-03` | `6 OBS` belum terpetakan di `A-02` | Direkonsiliasi di `B-11` §9 & §14 (`OBS1-012..014`, `OBS2-010/015/079`) | Naazmi |
| `REV-A02-04` | Status `UNKNOWN` `A-02` (`130`) | Digantikan bukti kode `A-03` (sisa `2` `UNKNOWN` di `09d990f`) | Rahmat |
| `REV-A02-05` | Pembacaan sumber parsial `A-02` | Dilengkapi di `A-03`/`A-04`, dengan batas `REV-A03-04` tercatat eksplisit (§3) | David |
| `REV-A02-06` | Pemetaan aktor terlalu luas | Dipersempit ke 4 role desktop + Manajer/Owner read-only + portal teknis (`B-08`) | David |
| `REV-A02-07` | Siklus konseptual vs dependensi implementasi | Dipisahkan di `B-09` & `B-10` | David |
| `REV-A02-08` | `52` WP repo vs `56` tracker | Dipertahankan terbuka untuk konsolidasi final Batch `C-01..03` | David |
| `REV-A03-01` | Versi `DECISIONS.md` tercatat `v0.1.0` | Dikoreksi ke `v0.2.3` (§3) | David |
| `REV-A03-02` | `GAP-V2-016` menggabungkan Pareto & multi-outlet | Dipisah ke `GAP-V2-016A` & `GAP-V2-016B` tanpa menghapus parent ID (§12) | David |
| `REV-A03-03` | Klaim `RUNTIME VERIFIED` perlu jejak tes | Direkonsiliasi ke 5 perintah & file uji persis pada `09d990f` (§10) | Naazmi |
| `REV-A03-04` | `197` file teridentifikasi vs deep-read | Dibedakan tegas di §3; tidak diklaim audit mendalam seluruh `197` file | Rahmat |
| `REV-A03-05` | Penyebutan `40` vs `41` quality gate | Dikoreksi menjadi `40` butir resmi sesuai §36 `A-03` (§3 & §20) | David |
| `REV-A03-06` | Klaim reliabilitas tanpa bukti | Dibatasi ke bukti terisolasi `509/509`; `REL-01..25` tetap `NOT RUN` (§10) | Naazmi |
| `REV-A03-07` | Backend memakai `node:http`, bukan Express | Dikonfirmasi memakai `node:http` (`DR-V2-001`, §3) | Rahmat |
| `REV-A03-08` | Prioritas produksi kandidat belum final | Ditandai `CANDIDATE`/`PENDING VALIDATION` sampai pengesahan UMRI | David |
| `REV-A03-09` | Severity campuran pada `GAP-V2-016` | Dipisah severity independen pada `016A` (`MEDIUM`) & `016B` (`LOW`/`HIGH`) (§12) | David |
| `REV-A04-01` | Metadata `PRD.md` (`v0.2.0` vs `v0.4.0`) | Ditetapkan `v0.4.0` sebagai baseline aktif (`B-05`, §3) | David |
| `REV-A04-02` | Validitas tabel Markdown | Diverifikasi `0` mismatch kolom oleh skrip Quality Gate (§20) | Naazmi |
| `REV-A04-03` | Support Bundle dasar vs komprehensif | Diagnostik dasar kandidat produksi; bundle komprehensif `M-COMM` (§9) | Rahmat |
| `REV-A04-04` | Referensi close guard `DR-V2-006` | Dikoreksi ke `DR-V2-006` (§12 `GAP-V2-004`) | David |
| `REV-A04-05` | Fixed-point skala `100` belum final | Ditandai `CANDIDATE` menunggu evaluasi pecahan/HPP (`B-06`, §6) | Rahmat |
| `REV-A04-06` | Blokir Hari-1 vs blokir aktivasi fitur | Dipisahkan `14 BIZ + 8 VAL` Hari-1 vs `11 BIZ + 1 VAL` aktivasi (`B-11`) | David |
| `REV-A04-07` | `13` paket Batch B & ripple impact | Seluruh `B-01..B-12` terhubung; dokumen pendukung dicatat sebagai ripple impact | David |
| `REV-A04-08` | Regression test mitigasi `GAP-V2-001` | Wajib ada bukti regression test sebelum demo/produksi (§6, `OPEN`) | Syafroni, Naazmi |
| `Residual A-04` | Pemulihan produksi (`INV-DOM01-003`, `ADD-026`, §11.5) | Diselaraskan sebagai **wajib siap sebelum produksi** (bukan opsional, §7 & §12) | David, Rahmat |

## 14. Observation Traceability

Rekonsiliasi artefak `A-01`: **`114 OBS`**, **`86 F`** (termasuk `F55` & `F69` yang di `A-02` berstatus `MAPPING PENDING` dan di `A-03` terkonfirmasi `NOT IMPLEMENTED CONFIRMED`), **`44 NOT`**, **`30 ADD-001..030`**, **`27 U`**. Enam `OBS` yang belum terpetakan di `A-02` (`REV-A02-03`) + `OBS2-063` telah direkonsiliasi:
- `OBS1-012` (ekspor laporan pembelian Excel) → `NOT IMPLEMENTED CONFIRMED` (`INV-DOM13-004/013`, `GAP-V2-009`).
- `OBS1-013` (laporan barang dibeli tanpa nilai beli) → `PARTIAL` (`INV-DOM13-004`, `INV-DOM05-009`, `GAP-V2-009`).
- `OBS1-014` (rincian kuantitas pembelian tanpa satuan/cost) → `PARTIAL` (`INV-DOM05-004`, `INV-DOM13-004`, `GAP-V2-009`).
- `OBS2-010` (laporan barang dibeli tanpa hasil) → `NOT IMPLEMENTED CONFIRMED` (`INV-DOM13-004`, `GAP-V2-009`).
- `OBS2-015` (pemilihan departemen) → `NOT IMPLEMENTED CONFIRMED` (`INV-DOM02-002`, `GAP-V2-008`).
- `OBS2-079` (detail transaksi kredit member) → `NOT IMPLEMENTED CONFIRMED` (`INV-DOM10-006`, `INV-DOM13-007`, `GAP-061/063`).
- `OBS2-063` → **`EXTERNAL REFERENCE`** di luar sistem RitelTeam (tidak diklaim sebagai fitur RitelTeam).

## 15. Risk Register

| Risk ID | Area Risiko | Gap Terkait | Dampak | Status Mitigasi |
| --- | --- | --- | --- | --- |
| `RSK-01` | Selisih tagihan UI vs backend | `GAP-V2-001`, `GAP-019`, `GAP-042` | Kerugian finansial / komplain pelanggan | `OPEN` — mitigasi demo & engine backend belum terbukti |
| `RSK-02` | Korupsi draft/state saat tutup paksa | `GAP-V2-004`, `GAP-V2-012` | Transaksi menggantung, stok tak sinkron | `OPEN` — close guard & uji power-off `NOT RUN` |
| `RSK-03` | Kegagalan pemulihan DB / BCP | `GAP-V2-012`, `GAP-V2-017` | Henti operasional toko pasca-insiden | `OPEN` — restore operasional & SOP darurat `NOT RUN` |
| `RSK-04` | Race condition Excel sync & antrean Sheets | `GAP-083`, `GAP-V2-011` | Data ekspor korup / terlewat / tersumbat | `OPEN` — perbaikan, *dead-letter*, & uji lock `NOT RUN` |
| `RSK-05` | Degradasi skala 50k+ SKU & rekonsiliasi 1:N | `GAP-V2-002`, `GAP-V2-003` | Kasir/katalog lambat atau pembayaran ke-2 hilang | `OPEN` — benchmark 50k/100k & refaktor `LIMIT 1` `NOT RUN` |
| `RSK-06` | Ketidakpastian ToS `Rp0` & updater | `GAP-V2-006`, `GAP-V2-007` | Gangguan monitoring/update komersial | `OPEN` — validasi ToS & signing tertunda |

## 16. WP Crosswalk

Crosswalk dari **`123` parent gap (`107` historis + `16` `GAP-V2`) + `GAP-V2-017`** menuju **`52` WP repository (`V2-WP-001`..`052`)** dan **`4` kandidat spreadsheet (`V2-WP-053`..`056`)** dirinci operasionalnya di [`TASKS.md`](TASKS.md) (`B-10`) dan akan dikonsolidasikan final pada **Batch `C-01..03`**:
- `V2-WP-053` (close guard & shutdown) → terikat ke `GAP-V2-004` (`M-PROD-CORE`, prioritas tinggi).
- `V2-WP-054` (evaluasi konsinyasi) & `V2-WP-055` (pembelian tempo & utang supplier) → terikat ke `GAP-V2-009` (`U-09`, menunggu keputusan Hari-1).
- `V2-WP-056` (akses tulis Manajer) → **ditahan/ditolak** sesuai `CT-04` (`B-08`).

## 17. Release Readiness

| Release Target | Status Saat Ini | Syarat / Blocker Terbuka |
| --- | --- | --- |
| **Demo Sandbox** (target historis 14 Des 2026) | **`CONDITIONAL`** | Wajib menutup/memitigasi `GAP-V2-001` + regression test, serta menjaga isolasi sandbox (`8/8 PASS`). |
| **Production Go-Live** (target bersyarat Jan 2027) | **`FAIL`** | Terblokir oleh `GAP-V2-001`, `GAP-V2-002/003`, `GAP-V2-004`, `GAP-V2-005/015/017`, `GAP-V2-011/012` (§11.5 pemulihan wajib siap), `GAP-083`, `14 BIZ + 8 VAL` Hari-1, `VAL-03/04` migrasi & perangkat, serta `REL-01..25` (`UAT` & `pilot`). |
| **Commercial Release** | **`FAIL`** | Terblokir seluruh syarat produksi ditambah `GAP-V2-006` (`ToS Rp0` & Support Bundle komprehensif), `GAP-V2-007` (signing & updater), serta `GAP-V2-016B` (multi-outlet). |

## 18. Remediation Strategy

Urutan remediasi disusun berdasarkan **integritas uang, stok, & keselamatan data** (bukan mengejar tanggal dengan menurunkan standar):
1. **Gelombang 1 (Demo & Harga):** Tutup konflik `GAP-V2-001` (UI/backend konsisten + regression test) dan stabilkan `GAP-083` (Excel sync lock) & `GAP-V2-011` (outbox dead-letter).
2. **Gelombang 2 (Keselamatan Data & Pemulihan §11.5):** Implementasi `GAP-V2-004` (close guard & graceful shutdown), `GAP-V2-005` (`SYSTEM_ADMIN` & emergency recovery), `GAP-V2-015` (keamanan akses lokal), `GAP-V2-017` (backup/restore penuh V2), dan `GAP-V2-012` (SOP BCP/DRP & drill restore).
3. **Gelombang 3 (Skala, Keuangan Hari-1, & Validasi Lapangan):** Optimasi `GAP-V2-002/003` + benchmark 50k/100k SKU, fitur keuangan yang disahkan pengelola (`BIZ-01..25`), migrasi sampel RitelTeam (`VAL-03`), uji hardware fisik (`VAL-04`), UAT (`REL-24`), dan pilot (`REL-25`).

## 19. Limitations

- Tidak ada perubahan atau pengujian kode baru pada `B-12` (`0` diff kode `09d990f..01b3e0a`).
- `14` foto tahap-1 dan `99` foto tahap-2 `A-01` belum tersedia aslinya di repository.
- Pengukuran skala `50k`/`100k` SKU, uji *power-off*, perangkat fisik toko, sampel ekspor RitelTeam, dan verifikasi `ToS Rp0` Google/GitHub berstatus `NOT RUN` / `UNKNOWN`.

## 20. Quality Gate

### 20.1 Acceptance Criteria Paket `B-12`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-12-AC-01` | `201 INV` and `123` gap parent IDs remain traceable; no silent status change. | §5, §11, & §12 melestarikan `201 INV`, `107 GAP-001..107`, & `16 GAP-V2-001..016`. | Seluruh `107` `GAP-001..107` & `16` `GAP-V2-001..016` terenumerasi eksplisit; `201 INV` terrekonsiliasi di §5. | PASS |
| `B-12-AC-02` | Snapshot and new evidence distinguished by SHA, date and method. | §2 & §10 memisahkan snapshot `09d990f` (8 Des 2026) dari `01b3e0a` (14 Des 2026). | §2 membuktikan `0` diff kode antara `09d990f` dan `01b3e0a`; §10 menandai tes `09d990f` sebagai historis. | PASS |
| `B-12-AC-03` | All `REV-A02/A03/A04` and residual recovery issues have disposition. | §13 mencakup `REV-A02-01..08`, `REV-A03-01..09`, `REV-A04-01..08`, & residual §11.5. | Seluruh `26` baris temuan review memiliki disposisi, lokasi rekonsiliasi, & pemilik di §13. | PASS |
| `B-12-AC-04` | Runtime claim includes specific evidence or is downgraded/marked reported. | §10 mencantumkan 5 perintah persis, durasi/hasil `509/509`, & status `NOT RUN`. | Seluruh klaim runtime merujuk perintah persis pada `09d990f`; benchmark/E2E/hardware tetap `NOT RUN`. | PASS |
| `B-12-AC-05` | `GAP-V2-016` sub-dispositions have separate risk without parent ID loss. | §12 memuat `GAP-V2-016`, `GAP-V2-016A`, & `GAP-V2-016B` dengan severity/gate terpisah. | `GAP-V2-016` dipertahankan; `016A` (`MEDIUM`) & `016B` (`LOW`/`HIGH`) dipisah eksplisit di §12. | PASS |
| `B-12-AC-06` | No untested hardware/production claims; release gates remain evidence-based. | §17 menetapkan `Demo: CONDITIONAL`, `Production: FAIL`, `Commercial: FAIL`. | Tidak ada klaim lulus hardware/produksi; release gate §17 berbasis bukti terbuka. | PASS |
| `B-12-AC-07` | Critical gaps not closed based on documentation alone. | `GAP-V2-001`, `004`, `012`, & `GAP-083` tetap `OPEN`. | Seluruhnya tetap `OPEN` di §6, §8, §9, §11, §12, & §15. | PASS |
| `B-12-AC-08` | Historical file not overwritten without approval. | `docs/research/GAP-ANALYSIS.md` `v0.1.1` & `baseline/GAP-ANALYSIS.md` `v0.2.0` utuh. | `git diff --stat` kosong (`0` file tracked berubah). | PASS |

### 20.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `21` bagian berurutan | Skrip PowerShell | `21` heading `##` berurutan sesuai struktur minimum `B-12` | PASS |
| `QG-02` | Kelengkapan ID & tabel Markdown | Skrip PowerShell | `107` unik `GAP-001..107`, `16` unik `GAP-V2-001..016` (+`016A/B`), `17` baris disposisi `v0.1.1`, `0` mismatch kolom | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah | PASS |
| `QG-04` | Data sensitif & uji fiktif | Inspeksi teks & scope | `0` secret/PII; tidak ada klaim tes baru | PASS |

## 21. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | 2026-12-03 | Audit statis awal `10` modul, `103` fitur, risiko PR #59, dan gap lintas fitur. | `HISTORICAL` |
| `0.1.1` | 2026-12-03 | Revisi terkoordinasi (`docs/research/GAP-ANALYSIS.md` aktif saat ini). | `DRAFT` (dokumen aktif) |
| `0.2.0` | 2026-12-08 | Audit teknis komprehensif `A-03` pada commit `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`docs/planning/v2/baseline/GAP-ANALYSIS.md`). | `BASELINE A-03` |
| `0.3.0-DRAFT` | 2026-12-14 | Rekonsiliasi paket `B-12`: delta `09d990f..01b3e0a` (`0` diff kode), koreksi `DECISIONS v0.2.3`/`PRD v0.4.0`/`node:http`/`40` gate, sub-disposisi `GAP-V2-016A/B`, disposisi `REV-A02/03/04` + §11.5, disposisi `v0.1.1` §4.1, serta `107 + 16` gap eksplisit. | `DRAFT` — menunggu review koordinator |
| `0.3.0-DRAFT+WP052` | 2026-12-26 | Catatan evaluasi `V2-WP-052` (`V2-TASK-200`) atas kelengkapan indikator `ADD-019` (`feature_flags`) dan `GAP-V2-016A` (Pareto): tanpa klaim benchmark pascarilis (`NOT RUN` sebelum `GO`) dan tetap terpisah dari ruang lingkup Hari-1. | `SEBAGIAN` — fitur nonaktif |
