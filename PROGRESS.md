# PROGRESS — SAM Mart POS V2

> Checkpoint dinamis dan ringkasan kesinambungan konteks lintas AI coding agent (Antigravity, Codex, dan agent lainnya).  
> File ini **bukan** pengganti [TASKS.md](docs/product/TASKS.md), [DECISIONS.md](docs/product/DECISIONS.md), maupun dokumen arsitektur.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.4.0` (Batch H `DONE` — PR #62 merged ke `master` @ `487839e`) |
| Last Updated | `2026-12-08` |
| Active Branch | `docs/batch-h-done` (pembaruan status `Batch H -> DONE`; `master` berada pada `487839e3e9693136e0bb1e5ef7b7850d767a4e5e`) |
| Maintained By | Koordinator (David) & seluruh tim melalui PR terstruktur; lihat [AGENTS.md](AGENTS.md) |
| Scope Note | Ringkasan operasional lintas sesi tanpa menyalin seluruh backlog/inventaris |

---

## 2. Current Project State

- **Ringkasan Kondisi:** Aplikasi existing MVP (Electron + React + Vite + TypeScript + `node:http` loopback + SQLite lokal) telah berjalan untuk demonstrasi terbatas pada PR #59. Proyek sedang dalam fase **persiapan & konsolidasi V2** menuju target **Demo Sandbox (14 Desember 2026)** dan **Go-Live Produksi bersyarat (Januari 2027)** dengan target biaya langganan software **Rp0**.
- **Fokus Aktif:** **Batch H (`H-01`..`H-08`) telah `DONE`** dan di-*squash merge* ke `master` melalui **PR #62** (`487839e3e9693136e0bb1e5ef7b7850d767a4e5e`). Pekerjaan berikutnya yang siap ditugaskan adalah **`B-01` (`PROJECT-CONTEXT.md`)**. **Batch B–D (`B-01`..`D-05`) dan WP coding lainnya belum dimulai.**

---

## 3. Latest Verified Repository Baseline

| Pemeriksaan Git | Nilai Aktual |
| --- | --- |
| Repository Remote (`origin`) | `https://github.com/ViDJeagerJaques/pos-minimarket-kampus` |
| Branch Utama | `master` (`HEAD` == `origin/master`) |
| Commit SHA Baseline (`master`) | `487839e3e9693136e0bb1e5ef7b7850d767a4e5e` (Squash Merge PR #62: `docs: Batch H — Persistent Agent Memory, Task Reporting Workflow & Planning Library v2.0`, dari HEAD PR `91c5f0388e66fc525dbac367923c637fb21af778`) |
| Commit Penting Sebelumnya | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (PR #61: `docs/non-coding-report-template`), `d9db43b` (PR #60: `V2-WP-001`), `a30b184f8a4eedf10ba465530d3f3e62a089d5a7` (PR #59: `sandbox/production-redesign`) |
| Working Tree Saat Ini | Branch kerja `docs/batch-h-done` (dari `master` `487839e`); mempertahankan item untracked pengguna (`.ua/`, `audit-input/`, `dist-demo-release/`, `set-sandi-qa.mjs`) |

---

## 4. Current Development Phase

- **Fase Aktif:** `PH-00` (Persiapan & Konsolidasi Dokumen V2; **Batch H `DONE`** via PR #62 @ `487839e`, siap lanjut ke `B-01` setelah penugasan eksplisit).
- **Status Fase Berikutnya:** `PH-01` s/d `PH-10` belum dieksekusi penuh; sebagian besar paket implementasi V2 masih berstatus `BLOCKED` / `CONDITIONAL` di [TASKS.md](docs/product/TASKS.md) menunggu pengesahan aturan bisnis pengelola dan penyelesaian Batch A–C.

---

## 5. Batch Progress

| Batch | Progres Dilaporkan | Status & Catatan |
| --- | --- | --- |
| **Batch A** (A-01..A-04) | `4/4` (diterima bersyarat untuk perencanaan; sudah tersedia di `master`) | Keempat dokumen (`OBSERVATION-RESULTS.md` v0.1.1, `FEATURE-INVENTORY.md` v0.1.0, `GAP-ANALYSIS.md` v0.2.0, `DECISION-REGISTER.md` v0.1.1) sudah tersedia pada `master` di [docs/planning/v2/baseline/](docs/planning/v2/README.md) melalui PR #62 (`487839e`). |
| **Batch B** (Dokumentasi Teknis V2) | `0/13` (`B-01`..`B-13`) | Prompt v2.0 tersedia pada `master` di [docs/planning/v2/prompts/](docs/planning/v2/README.md); Batch H sudah `DONE`, **`B-01` siap dimulai** setelah penugasan eksplisit. |
| **Batch C** (Konsolidasi Backlog & DAG) | `0/5` (`C-01`..`C-05`) | Prompt v2.0 tersedia; menunggu selesainya Batch B. Rekonsiliasi 52 WP `TASKS.md` vs 56 WP tracker ditangani di Batch C. |
| **Batch D** (Finalisasi & Gate Rilis) | `0/5` (`D-01`..`D-05`) | Prompt v2.0 tersedia; menunggu implementasi, uji fisik perangkat, migrasi RitelTeam, UAT, & pilot. |
| **Batch H** (Agent Memory & Workflow) | `H-01..H-08: DONE` | Disetujui koordinator dan di-*squash merge* ke `master` melalui PR #62 (`487839e3e9693136e0bb1e5ef7b7850d767a4e5e`, dari HEAD PR `91c5f0388e66fc525dbac367923c637fb21af778`). Status keseluruhan Batch H: **`DONE`**. |

---

## 6. Active Work Packages

| Work Package | PIC | Branch | Status Kerja | Catatan |
| --- | --- | --- | --- | --- |
| *(Belum ada WP aktif)* | — | — | — | `BATCH-H` telah `DONE` via PR #62 (`487839e`); pekerjaan berikutnya yang siap ditugaskan adalah **`B-01` (`PROJECT-CONTEXT.md`)**. |

*(Tidak ada WP coding V2 atau Batch B–D yang aktif dikerjakan pada branch ini.)*

---

## 7. Recently Completed Work Packages

| Work Package | Status Dilaporkan | Referensi | Catatan Verifikasi |
| --- | --- | --- | --- |
| `BATCH-H` (`H-01`..`H-08`) | **`DONE`** (PR #62 squash merged ke `master` @ `487839e3e9693136e0bb1e5ef7b7850d767a4e5e`) | [docs/laporan/BATCH-H.md](docs/laporan/BATCH-H.md) | `36` berkas terintegrasi, CI `ubuntu-latest` & `windows-latest` `PASS`, `H-08` `PASS` (12 kriteria), `REV-H-01`–`03` selesai, serta manifest lintas OS `29/29 PASS` (`MANIFEST.sha256` + `MANIFEST.archive.sha256`). |
| `V2-WP-001` | Dilaporkan selesai melalui PR #60 (`d9db43b` / `b05cae6`) | [TASKS.md](docs/product/TASKS.md) | Pembaruan 12 dokumen proyek; laporan formal terpisah `docs/laporan/V2-WP-001.md` belum tersedia di folder laporan. |

---

## 8. Work Awaiting Review

| Item | Status Dilaporkan / Aktual | Keterangan |
| --- | --- | --- |
| `V2-WP-002` | Observasi & konsolidasi telah dilakukan; laporan formal & validasi bisnis masih perlu ditinjau | Keempat dokumen Batch A (termasuk `OBSERVATION-RESULTS.md`) **sudah tersedia pada `master`** (`docs/planning/v2/baseline/`, PR #62 @ `487839e`). `V2-WP-002` masih memerlukan laporan formal (`docs/laporan/V2-WP-002.md`) serta validasi aturan bisnis pengelola (`BIZ-01..25`), dan integrasi dokumentasi ini tidak berarti keputusan bisnis telah disahkan. |
| `V2-WP-003` | Disposisi koordinator 2026-12-16: **Selesai** | Spreadsheet ROADMAP & TASK V2 mengalahkan catatan lama; laporan QA pada tab V2-WP-003. |
| `V2-WP-053` | **`REVIEW`** (kandidat pembaruan pada branch `task/v2-wp-053`) | Close guard terpasang; 4 perintah wajib PASS; uji X/Alt+F4 & NEG-01/02 masih NOT RUN. Lihat `docs/laporan/V2-WP-053.md`. |
| `V2-WP-015` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-015`) | Pagar akses RBAC backend saja (`STOCK_CREW` belum bisa disimpan, migrasi `0005` belum dibuat, `NEG-01` `NOT RUN`). `V2-TASK-029` selesai, `V2-TASK-031` sebagian, `NEG-02` `PASS`. Lihat `docs/laporan/V2-WP-015.md`. |
| `V2-WP-016` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-016`) | Shell/menu Kru Stok (5 entri termasuk `Ganti Sandi`), guard UI, `ProductsPage` & `InventoryViewPage` read-only, parser `httpDataSource` (`STOCK_CREW` & `roleSupported`), dan `AccountsPage` selesai. Menu Penerimaan masih memakai halaman admin apa adanya (riwayat/draft/izin submit kru belum dirancang). Login kru stok & UAT `NOT RUN` (migrasi `0005` belum ada); `BIZ-21/24` tertulis pending. Lihat `docs/laporan/V2-WP-016.md`. |
| `V2-WP-018` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-018`) | Panel kandidat menu Barang untuk ADMIN (`UNIT`/`VARIANT`/`PACKAGE`, rasio mentah ke backend, barcode string nol awal, harga snapshot + draft konflik `409`, komposisi paket & persetujuan versi tanpa aktivasi), tampilan read-only `STOCK_CREW` tanpa `includeInactive`, dan prop opsional `ProductSearch.lookupSaleIdentity` selesai. Route HTTP/data source konkret dan integrasi `CashierPage` belum ada karena batas C-04; `NEG-01`/`NEG-02` `PASS`, tes fokus `33/33 PASS`, suite frontend `302/302 PASS`, build sukses. `BIZ-01..03` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`, status `REVIEW` bukan Selesai. Lihat `docs/laporan/V2-WP-018.md`. |
| `V2-WP-017` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-017`) | Domain kandidat multi-satuan, barcode, harga per identitas, varian, paket berversi, persetujuan komposisi eksplisit, dan konversi exact di backend + migrasi aditif `0006`/`0007` (semua identitas default nonaktif/`UNVERIFIED`); temuan CodeRabbit PR #77 diperbaiki (temuan nama kosong dilewati karena `CHECK` 0001); `NEG-01` & `NEG-02` `PASS`, produk lama tetap dapat dijual, histori tidak berubah; `sandbox:test` 245/245 `PASS`. `BIZ-01..03` masih `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`, aktivasi/UI/route belum dibuat. Lihat `docs/laporan/V2-WP-017.md`. |
| `V2-WP-058` | **`SEBAGIAN`** (kandidat pembaruan pada branch `feat/v2-wp-058`) | Izin tertulis David 17 Des 2026 WIB: migrasi `0005` (rebuild tabel `users` untuk `SYSTEM_ADMIN` & `STOCK_CREW`, + `emergency_recovery_tokens`), guard fail-closed `SYSTEM_ADMIN` (`AUTH-V2-18/19`), `GET /system/health`, CLI, dan `emergency_recovery_tokens` offline selesai di sandbox; `BIZ-21` tertulis pengelola masih pending (gate `SYSTEM_ADMIN` fail-closed tanpa `POS_BIZ_21_APPROVED=1`). Lihat `docs/laporan/V2-WP-058.md`. |
| `V2-WP-059` | **`SEBAGIAN`** (kandidat pembaruan pada branch `docs/v2-wp-059`) | Izin koordinator David 18 Des 2026: SOP BCP/DRP kandidat (`ADD-024/025/029/030`, `FR-107`, `FR-110`, `NFR-13`, §11.5), target RPO/RTO & retensi kandidat, tugas teknisi cadangan, serta drill restore sandbox (`integrity_check=ok`, `foreign_key_check=0`, SHA-256 & row count cocok, uji negatif file korup ditolak exit 1) dan berita acara kolom tanda tangan kosong selesai. Drill perangkat fisik (`VAL-04`), media eksternal USB (`VAL-06`), dan pengesahan tertulis `BIZ`/`VAL` masih `NOT RUN` / `PENDING`. Lihat `docs/laporan/V2-WP-059.md`. |
| `V2-WP-023` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-023`) | Izin koordinator David 18 Des 2026: domain kandidat penerimaan & faktur pembelian (`V2-TASK-059/060/064/066/068/070/071`): scan barcode draft tanpa commit, harga beli terpisah atomik dengan mutasi `RECEIPT`, workflow `DRAFT -> SUBMITTED -> APPROVED -> COMMITTED` + invalidasi approval saat edit + tahan selisih, faktur pembelian vs faktur pajak terpisah & terbatas izin, lampiran PDF/foto tervalidasi (tolak `.exe`/traversal), riwayat penerimaan, tolak tempo/konsinyasi; `NEG-01` & `NEG-02` `PASS`, `sandbox:test` `248/248 PASS`. `BIZ-04/06/08/10/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-023.md`. |
| `V2-WP-019` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-019`) | Izin koordinator David 19 Des 2026: domain kandidat HPP/pajak/harga/approval/diskon (`V2-TASK-043/045/047/049/051`): simulasi markup vs margin tanpa simpan, perlakuan pajak tervalidasi tanpa hardcode 11%, proposal harga dengan cek konflik, approval ADMIN + audit + histori penjualan tetap, aturan diskon nominal/persen dengan batas/penumpukan/izin/tolak total negatif, serta `checkout` tolak override harga/diskon klien (`NEG-01`/`GAP-V2-001`) dan `NEG-02`; `sandbox:test` `253/253 PASS`. `BIZ-04..07` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-019.md`. |
| `V2-WP-020` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-020`) | Izin koordinator David 19 Des 2026: UI kandidat harga, perlakuan pajak, usulan/approval harga, & aturan/evaluasi diskon (`V2-TASK-044/046/048/050/052`) via `PricingCandidatePanel`, `ProductsPage`, `httpDataSource`, & route `/pricing/*` tanpa hardcode 11% dan tanpa mengaktifkan fitur ke toko; `STOCK_CREW` read-only, menu harga lama tetap jalan; perbaikan CodeRabbit PR #84 ronde 1–3 (gate `POS_DB_PROFILE=operational`/`NODE_ENV=production` fail-closed, konsistensi `demoPriceOverrides`, gating role `ADMIN`/`CASHIER`/`STOCK_CREW`, guard race `loadGenRef` + `loadInFlightRef` / `reconcileAfterMutation` + `upsertById` & `401` basi, cakupan `allActiveProducts`); `NEG-01` & `NEG-02` `PASS`, `frontend run test` `312/312 PASS`, `sandbox:test` `254/254 PASS`. `BIZ-04..07` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-020.md`. |
| `V2-WP-021` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-021`) | Izin koordinator David 19 Des 2026: backend kandidat perbandingan penawaran supplier immutable (`supplier_quotations` + trigger anti-`UPDATE`/`DELETE`, `recordSupplierQuotation`, `listSupplierQuotationHistory`, `compareSupplierQuotations`, `deleteSupplier` hapus asosiasi `product_suppliers` atomik dengan rollback saat masih dirujuk penerimaan/penawaran) & riwayat harga beli aktual berbasis `receipt_item_costs` (`listPurchasePriceHistory` tanpa tebak biaya lama) + route HTTP dengan gate produksi fail-closed (termasuk `DELETE /suppliers/:id`); tanpa UI baru & tanpa tempo/konsinyasi; `NEG-01` & `NEG-02` `PASS`, `receiving+catalog` `32/32 PASS`, `sandbox:test` `256/256 PASS`. `BIZ-04/05/06/08` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-021.md`. |
| `V2-WP-022` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-022`) | Izin koordinator David 19 Des 2026: UI Admin kandidat perbandingan penawaran supplier (`V2-TASK-056`), riwayat harga beli aktual (`V2-TASK-058`, legacy `N/A`), & notifikasi perubahan harga beli deduped tanpa auto-update (`V2-TASK-148`) lewat `SupplierPricingPanel`, `ProductsPage`, `ReceivingPage`, & `httpDataSource`; perbaikan CodeRabbit PR #86 ronde 1 & 2 (flag capability method hilang, reset `cmpLoading`, tolak harga kosong & terima `0` eksplisit, `cmpSelectionRef` termasuk `asOfDate`/`fromDate`, kondisi tunggal `showSupplierPricing`, `pricingProducts` independen dengan error/retry & set loaded hanya setelah sukses `!cancelled`); tanpa ubah backend & tanpa utang/tempo; `NEG-01` & `NEG-02` `PASS`, `typecheck` `PASS`, tes tertarget `25/25 PASS`, `sandbox:test` `256/256 PASS`. `BIZ-04/05/06/08` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-022.md`. |
| `V2-WP-029` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-029`) | Izin koordinator David 20 Des 2026: kandidat identitas toko tervalidasi (`validateStoreIdentity`, `store_identity_config`, `getStoreIdentity`, `setStoreIdentity` khusus `ADMIN`, anti-placeholder `NEG-02`, anti-path traversal logo) & dukungan header tervalidasi pada `formatReceiptText`/`getReceipt`/`print` tanpa mengubah transaksi lama; perbaikan CodeRabbit PR #87 ronde 1 & 2 (`printer.print` teruskan `StoreIdentity`, `assertActiveActor` verifikasi `row.role === actor.role`, JSDoc `formatReceiptText` batasi jaminan cetak ulang ke snapshot transaksi, DDL `store_identity_config` dipindah ke init `createPrintService` agar jalur baca/cetak murni read-only, laporan full-suite frontend dipisah dari rerun terisolasi); cetak ulang pasca gagal printer tetap memakai `saleNo` sama tanpa mutasi uang/stok (`NEG-01`); `ReceiptPanel` menegaskan printer thermal belum diuji (`VAL-04`/`V2-WP-045`); print tests `12/12 PASS`, `sandbox:test` `258/258 PASS`, `ReceiptPanel+ReceiptPage` `18/18 PASS`, frontend full-suite `28/29` (`315/317`, 2 timeout `App.receivingAttempt.test.tsx`; re-run terisolasi `6/6 PASS`). `BIZ-20`/`BIZ-21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-029.md`. |
| `V2-WP-035` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-035`) | Izin koordinator David 20 Des 2026: domain kandidat kas masuk/keluar operasional (`V2-TASK-127`), hubungan pembayaran & faktur/penerimaan (`V2-TASK-133` via `verifySupplierPayableReference`), persetujuan pengeluaran terpisah pemohon/approver tanpa mencatat uang (`V2-TASK-131`), & pembayaran supplier dari kas laci idempoten dan bukan penjualan negatif (`V2-TASK-129`) pada `backend/src/shift/service.ts` + `backend/src/receiving/service.ts`; perbaikan CodeRabbit PR #88 (tolak faktur draft `receipt_id IS NULL`, rekonsiliasi saldo payable lintas `receipt_id` & `invoice_id`, `calculateCashLedgerDelta` di `closeShift`/`getClosePreview`/`loadClosing` agar variance nol cocok ledger); trigger immutability `UPDATE`/`DELETE` pada `cash_movements` & `supplier_payment_allocations`, serta gate `BIZ-09` fail-closed; `NEG-01` & `NEG-02` `PASS`, `shift+http/shift` `15/15 PASS`, `sandbox:test` `262/262 PASS`, `backend typecheck` `PASS`. `BIZ-09/10/17/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-035.md`. |
| `V2-WP-036` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-036`) | Izin koordinator David 20 Des 2026: UI kandidat operasional kas & persetujuan (`V2-TASK-128/130/132/134`) di `ShiftDemoPage.tsx` + `httpDataSource.ts` + `types.ts` (pisah kas fisik `CASH` vs `QRIS_MANUAL`, tanpa tombol edit/hapus histori, sembunyi kontrol approve untuk `CASHIER`, validasi `NEG-01` di UI) serta wiring 4 route HTTP minimal di `backend/src/http/app.ts` karena `V2-WP-035` belum punya route; `NEG-01` & `NEG-02` `PASS`, `ShiftDemoPage+AdminOperations` `27/27 PASS`, `frontend typecheck`/`build` `PASS`, `backend typecheck` `PASS`, `sandbox:test` `263/263 PASS`, frontend full-suite `FAIL (2 gagal di App.receivingAttempt.test.tsx)`. `BIZ-09/10/17/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-036.md`. |
| `V2-WP-037` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-037`) | Izin koordinator David 20 Des 2026: audit & reuse modal awal (`V2-TASK-135`), rekap `CASH` vs `QRIS_MANUAL` (`V2-TASK-137`), selisih kas + catatan wajib (`V2-TASK-139`), closing atomik/idempoten (`V2-TASK-141`), dan tambah `ShiftClosingReceiptDto` / `formatClosingReceiptText` / `getClosingReceipt` read-only dari snapshot closing tersimpan (`V2-TASK-143`, `formulaStatus: CANDIDATE_PENDING_BIZ17_VAL05`, `demo: true`); `NEG-01` & `NEG-02` `PASS`, `closing+shift+http` `28/28 PASS`, `backend typecheck` `PASS`, `sandbox:test` `264/264 PASS`. `BIZ-09/17/25` & `VAL-05` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-037.md`. |
| `V2-WP-038` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-038`) | Izin koordinator David 21 Des 2026: tampilan kandidat tutup shift & struk setoran (`V2-TASK-136/138/140/142/144`) di `ShiftDemoPage.tsx` + `httpDataSource.ts` + `types.ts` serta wiring route HTTP minimal `GET /shifts/:id/close/receipt` di `backend/src/http/app.ts` (gate operasional `BIZ-17` fail-closed); `NEG-01` (konteks shift/pending pulih) & `NEG-02` (pemulihan pengambilan struk via `getShiftClosingReceipt`, bukan cetak fisik printer) `PASS`, `ShiftDemoPage+ShiftQris` `20/20 PASS`, `frontend typecheck`/`build` `PASS`, `backend typecheck` `PASS`, `sandbox:test` `264/264 PASS`. `BIZ-09/17/25` & `VAL-05` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-038.md`. |
| `V2-WP-024` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-024`) | Izin koordinator David 21 Des 2026: panel kandidat penerimaan & faktur (`V2-TASK-061/065/067/069/072`) di `ReceivingPage.tsx` (`PURCHASE_INVOICE` vs `TAX_INVOICE` terpisah, tolak lampiran `.exe`, workflow `DRAFT -> SUBMITTED -> APPROVED` & edit batalkan approval, tombol approve hanya `ADMIN`), persistensi metadata draft lintas reload di `receivingAttempt.ts` (`NEG-01`), dan wiring route HTTP minimal ke `V2-WP-023` di `backend/src/http/app.ts` (gate operasional `BIZ-08` fail-closed); `NEG-01` & `NEG-02` `PASS`, `ReceivingPage+receivingAttempt+App.receivingAttempt` `19/19 PASS`, `frontend typecheck`/`build` `PASS`, `backend typecheck` `PASS`, `sandbox:test` `264/264 PASS`. `BIZ-04/06/08/10/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-024.md`. |
| `V2-WP-025` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-025`) | Izin koordinator David 21 Des 2026: domain kandidat batch/lot/expiry (`V2-TASK-062`), query pemantauan kedaluwarsa read-only (`V2-TASK-082`), dan sesi stock opname ber-watermark (`V2-TASK-076`) pada `backend/src/inventory/{adjustments,audit,ledger}.ts` dengan gate `BIZ-11` fail-closed (tanpa ubah migrasi `0001`–`0007`, tanpa kunci FEFO/FIFO final, tanpa UI/route baru); `NEG-01` & `NEG-02` `PASS`, tes tertarget C-04 `38/38 PASS`, `backend typecheck` `PASS`, `sandbox:test` `270/270 PASS`. `BIZ-01/04/08/10/11/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-025.md`. |
| `V2-WP-026` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-026`) | Izin koordinator David 21 Des 2026: UI kandidat batch/kedaluwarsa (`V2-TASK-063`), peringatan expiry read-only (`V2-TASK-083/150` via `ExpiryBadge` & `StockReportPanel`), dan sesi stock opname ber-watermark (`V2-TASK-077` di `StockAdjustmentPage`) + wiring HTTP/datasource minimal ke domain `V2-WP-025` dengan gate `BIZ-11` fail-closed (tanpa ubah kontrak domain `V2-WP-025`, tanpa kunci ambang expiry/alokasi final); `NEG-01` & `NEG-02` `PASS`, `StockReportPanel+AdminOperations` `19/19 PASS`, `frontend typecheck`/`build` `PASS`, `backend typecheck` `PASS`, `sandbox:test` `270/270 PASS`. `BIZ-01..06/08/10/11/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-026.md`. |
| `V2-WP-027` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-027`) | Izin koordinator David 21 Des 2026: hapus `LIMIT 1` & cek `SUM(payments) === sales.total_rp` di `loadCommittedResult` (`NEG-01`/`NEG-02`), tambah helper kandidat multi-satuan (`V2-TASK-085`), diskon item (`V2-TASK-087`), validator EDC manual anti-PAN/PIN/UNKNOWN (`V2-TASK-091`), serta split payment atomik `CASH` + `QRIS_MANUAL` (`V2-TASK-093`) dengan idempotensi ketat (`NEG-03`) & gate `BIZ-25` fail-closed pada `backend/src/checkout/{service,types}.ts` (tanpa ubah migrasi `0001`–`0007`, tanpa split bill terpisah); `NEG-01/02/03` `PASS`, tes checkout C-04 `19/19 PASS`, `backend typecheck` `PASS`, `sandbox:test` `274/274 PASS`. `BIZ-01..07/12..16/25` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-027.md`. |
| `V2-WP-028` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-028`) | Izin koordinator David 21 Des 2026: wiring HTTP tipis (`POST /checkouts/split`, `POST /checkouts/edc/validate`, gate `BIZ-25` fail-closed), helper draft/sync harga `cart.ts` (`NEG-01`), dan panel kandidat split `CASH`+`QRIS_MANUAL` + validasi EDC manual anti-`UNKNOWN`/PAN/PIN (`NEG-02`) di `CashierPage.tsx` (tanpa ubah kontrak domain `V2-WP-027`); `NEG-01` & `NEG-02` `PASS`, `cart+CashierPage` `59/59 PASS`, `frontend typecheck`/`build` `PASS`, `backend typecheck` `PASS`, `sandbox:test` `275/275 PASS`. `BIZ-01..07/12..16/25` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-028.md`. |
| `V2-WP-030` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-030`) | Izin koordinator David 22 Des 2026: domain kandidat master member & identifikasi (`V2-TASK-103/105/107`, `OBS-15` leading zero & disambiguasi nama, kelompok `DOSEN`/`KARYAWAN`/`UMUM_PENDING_BIZ12`) di `backend/src/checkout/service.ts` + `backend/src/auth/audit.ts` + route opsional `/members*` di `backend/src/http/app.ts` dengan gate operasional `BIZ-12` fail-closed (tanpa ubah migrasi `0001`–`0007`, tanpa kunci kebijakan poin/utang final); `NEG-01` (identitas duplikat `409` & member nonaktif ditolak kredit) & `NEG-02` (nol PII di `audit_log` & `MemberPublicSummary`) `PASS`, `backend typecheck` `PASS`, `sandbox:test` `277/277 PASS`. `BIZ-12..16` `PENDING`, `VAL-02`/`VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-030.md`. |
| `V2-WP-031` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-031`) | Izin koordinator David 22 Des 2026: UI kandidat master member (`AccountsPage.tsx`, khusus `ADMIN`) dan lookup terintegrasi (`CashierPage.tsx`, `OBS-15` leading zero & nama kembar tanpa tab tambahan) terhubung ke endpoint `/members*` (`V2-WP-030`) melalui `httpDataSource.ts` & `types.ts` tanpa menyimpan PII di `localStorage`; `NEG-01` (member nonaktif/ineligible ditolak) & `NEG-02` (input member tidak menimpa scan barcode) `PASS`, `frontend typecheck` `PASS`, `frontend test` `334/334 PASS`, `frontend build` `PASS`. `BIZ-12..16` `PENDING`, `VAL-02`/`VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-031.md`. |
| `V2-WP-032` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-032`) | Izin koordinator David 22 Des 2026: domain kandidat ledger alokasi bulanan member (`V2-TASK-109/111/113/101`: `member_allocation_entries` terpisah dari piutang/kas, `topUpAllocation` idempoten berizin, `getAllocationBalance`, `commitAllocationCheckout` atomik dengan gate `BIZ-13` fail-closed pada `backend/src/checkout/service.ts` tanpa ubah migrasi `0001`–`0007` & tanpa hardcode plafon/reset); `NEG-01` (saldo tidak negatif & rollback utuh saat stok gagal) & `NEG-02` (retry idempoten tidak mendebit dua kali) `PASS`, `service+checkout.test` `18/18 PASS`, `backend typecheck` `PASS`, `sandbox:test` `278/278 PASS`. `BIZ-01/12/13/14/16` `PENDING`, `VAL-02`/`VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-032.md`. |
| `V2-WP-034` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-034`) | Izin koordinator David 22 Des 2026 (kandidat sandbox setelah PR #100 merged; wiring HTTP minimal diizinkan): UI kandidat workspace member kasir (`CashierPage.tsx`) & tab `Tagihan Member` (`ReportsPage.tsx`) untuk alokasi, kredit, pelunasan tunai/transfer, potongan gaji berbukti, rekap tagihan, dan riwayat (`V2-TASK-110/112/114/102/122/116/118/100/120/124/126`), `MemberFundingProofNotice` (`ReceiptPanel.tsx`, `NEG-02`), wiring HTTP kandidat + gate `BIZ-13`/`BIZ-15` fail-closed (`app.ts`, `cli.ts`), fail-closed flag `candidateMemberEnabled` (`httpDataSource.ts`, `types.ts`); perbaikan CodeRabbit ronde 1 & 2 (klasifikasi `ALLOCATION`/`CREDIT` terpisah dari `CASH` di struk/recent/daily/UI, `SheetsSyncService` tidak menghitung `cashRemainderRp === 0` sebagai tunai, `Map` retry key stabil, guard `draftIdRef` & `operatingTargetGenRef`); `NEG-01` & `NEG-02` `PASS`, `OBS-15` `PASS`; `frontend typecheck`/`test` `347/347`/`build` `PASS`, `backend typecheck` `PASS`, `sandbox:test` `281/281 PASS`. `BIZ-12..16` `PENDING`, `VAL-02` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-034.md`. |
| `V2-WP-033` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-033`) | Izin koordinator David 22 Des 2026 (koreksi): domain kandidat kredit member, piutang, pelunasan tunai ke `cash_movements` (`shift/service.ts`), potongan gaji berbukti (`settlementProofConfirmed=true`), rekap tagihan (`reports/service.ts`), & riwayat lintas ledger (`V2-TASK-121/115/117/099/123/125/119`) dengan gate `BIZ-15` fail-closed (tanpa ubah migrasi `0001`–`0007`); `NEG-01` (limit ditolak 409) & `NEG-02` (pelunasan tunai catat `CASH_IN` atomik, shift invalid rollback, overpay ditolak 409) `PASS`, `backend typecheck` `PASS`, `sandbox:test` `279/279 PASS`. `BIZ-01/12/13/15/16` `PENDING`, `VAL-02`/`VAL-03`/`VAL-04` `NOT RUN`. Lihat `docs/laporan/V2-WP-033.md`. |
| `V2-WP-040` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-040`) | Izin koordinator David 23 Des 2026 (kandidat sandbox setelah PR #101 merged): lapisan query & route HTTP `/reports/desktop/*` lintas domain (`V2-TASK-153/155/158/160/162/164/166`: laba/HPP diketahui tanpa `0` palsu, pembelian per supplier, produk terlaris, membership alokasi khusus `ADMIN` dengan ringkasan identitas `memberId/memberCode/fullName/memberGroup` tanpa kontak/alamat/email, piutang/pelunasan, keuangan fisik vs non-kas, setoran shift) dengan gate `ADMIN` + `POS_BIZ_04_APPROVED` fail-closed; perbaikan `NEG-01` (keyset pagination >100 baris via `getDesktopSalesHistory`) & `NEG-02` (`payments` 1:N split tender pada `getDailyReport` & desktop history); perbaikan CodeRabbit (helper `requiredBound` di `app.ts`, fallback alokasi/kredit sebagian, dedup `cash_movement_id` pelunasan dari `op_in`, validasi `cursorCommittedAtMs` kosong, `GROUP BY product_id`, filter `shiftId` pada alokasi/piutang); `reportQueries+http/reportQueries` `13/13 PASS`, `backend typecheck` `PASS`, `sandbox:test` `285/285 PASS`. `BIZ-04..06/08/09/12..17` `PENDING`, `VAL-03`/`VAL-04`/`V2-WP-039` `NOT RUN`. Lihat `docs/laporan/V2-WP-040.md`. |
| `V2-WP-041` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-041`) | Izin koordinator David 24 Des 2026 (kandidat sandbox setelah PR #102 merged): UI kandidat dashboard & laporan desktop Admin (`DashboardPage.tsx` rata-rata transaksi dengan `N/A` saat nol, drill-down laporan, kartu laba/margin kandidat `N/A` saat HPP belum valid; `ReportsPage.tsx` tab `Laporan Desktop` khusus `ADMIN` fail-closed `candidateDesktopReportsEnabled`, paginasi keyset >100 transaksi bebas duplikat `NEG-01`, non-`ADMIN` ditolak `NEG-02`, pencarian member dalam halaman `OBS-15` nol awal, serta 7 dataset `V2-WP-040`); `DashboardPage+ReportsPage+DailyReportPanel+StockReportPanel` `51/51 PASS`, `frontend typecheck` `PASS`, `frontend build` `PASS`. `BIZ-04..06/08/09/12..17/21` `PENDING`, `VAL-03`/`VAL-04`/`V2-WP-039` `NOT RUN`. Lihat `docs/laporan/V2-WP-041.md`. |
| `V2-WP-042` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-042`) | Izin koordinator David 24 Des 2026 (kandidat sandbox setelah PR #103 merged): persistensi `lastAckAtMs`, `lastFailure`, `lastFailureAtMs`, `oldestPendingAtMs`, `rejectedCount` & `getStatus()` di `sheetsSync.ts` + `/sync/sheets/status` (`app.ts`), serta tampilan freshness & waktu ack terakhir di `DashboardPage.tsx` (`V2-TASK-169/170/172/184`); `NEG-01` (endpoint lambat/offline tidak menahan checkout) & `NEG-02` (whitelist payload bebas PII member/kredensial) `PASS`, `sheetsSync+sheetsProtocol` `23/23 PASS`, `backend typecheck` `PASS`, `frontend typecheck` `PASS`, `sandbox:test` `287/287 PASS`, `frontend test` `353/353 PASS`. `BIZ-01..25` `PENDING`, `VAL-03`/`VAL-04`/deployment receiver produksi `NOT RUN`. Lihat `docs/laporan/V2-WP-042.md`. |
| `V2-WP-043` | **`SEBAGIAN`** (kandidat pembaruan pada branch `task/v2-wp-043`) | Izin koordinator David 24 Des 2026 (kandidat sandbox setelah PR #104 merged): audit kontrak kolom `sheetsReceiver.gs` (6 kolom bebas PII) vs kebutuhan 5 kelompok Manajer & 3 kelompok agregat Owner, verifikasi akses read-only `PERM-087 = DENY` (`NEG-01`), penahanan klaim kuota gratis/ToS `PENDING VALIDATION` (`NEG-02`), serta penyelarasan kandidat pada `ARCHITECTURE.md` §11, `AUTHORIZATION.md` §11, & `docs/laporan/V2-WP-043.md`. Link dashboard Looker Studio aktual, tab agregat Owner, uji akun berizin, `BIZ-21/22`, & `VAL-03/04` masih `NOT RUN` / `PENDING`. Lihat `docs/laporan/V2-WP-043.md`. |

---

## 9. Known Blockers

Blocker utama menuju **Production Ready** (berdasarkan hasil audit historis A-03 pada SHA `09d990f56f157328da40327a3cff90b8c2cf4bc2`):
1. **`GAP-V2-001` (Critical):** Ketidaksesuaian harga frontend (`CashierPage` promo DEMO/diskon/`localStorage` poin) vs perhitungan bruto backend checkout.
2. **`GAP-V2-004` (Critical):** Penutupan aplikasi (`before-quit` di `desktop/main.cjs`) langsung memanggil `backend.kill()` tanpa *close guard* dan *graceful shutdown* saat checkout/receiving/shift/sync aktif.
3. **`GAP-V2-012` (Critical):** Belum memadainya Business Continuity Plan (BCP), Disaster Recovery Plan (DRP), backup eksternal terenkripsi, teknisi cadangan, dan restore operasional teruji.
4. **`GAP-083` (Conflict):** Race condition TOCTOU pada sinkronisasi/ekspor file Excel lokal (`backend/src/reports/excelSync.ts`).
5. **Migrasi Data RitelTeam (`VAL-03`):** Format ekspor resmi sistem lama belum diperoleh; importer & rehearsal saldo awal belum dibangun.
6. **Pengujian Hardware Fisik (`VAL-04`):** Scanner USB HID, printer thermal ESC/POS, cash drawer, dan PC kasir target belum diuji fisik (`NOT RUN`).
7. **Persetujuan Aturan Bisnis Pengelola:** `BIZ-01..25`, `VAL-01..08`, `U-01..27`, serta cakupan hari-pertama vs pasca-rilis belum disahkan pengelola SAM Mart UMRI.

---

## 10. Open Decisions

- **Keputusan Historis (`DECISIONS.md` v0.2.3):** `DEC-001..008` dan sebagian `DEC-016`/`DEC-023` (`QRIS_MANUAL`) berstatus `ACCEPTED`; `DEC-009..021` masih `PROPOSED`/`PENDING` (termasuk `DEC-010` yang menyebut usulan Express sementara implementasi aktual memakai `node:http`).
- **Keputusan Terbuka Batch A:** `25 BIZ`, `9 VAL`, `27 U`, `30 C-A02`/`OD-A02`, `30 DR-V2-*`, dan disposisi `52 vs 56 WP` (`V2-WP-053..056`, dengan akses tulis Manajer/`V2-WP-056` tetap ditahan sesuai `CT-04`). Keempat dokumen Batch A sudah tersedia pada `master` (`docs/planning/v2/baseline/`, PR #62 @ `487839e`), namun integrasi dokumentasi tidak berarti seluruh keputusan bisnis telah disahkan.

---

## 11. Latest Test Evidence

> **Catatan Penting:** Angka di bawah ini adalah **bukti historis** hasil pengujian terisolasi pada audit **A-03** (commit baseline `09d990f56f157328da40327a3cff90b8c2cf4bc2`), **bukan** pengujian baru pada Batch H, dan **tidak** membuktikan kesiapan produksi fisik.

| Suite | Hasil Historis (Audit A-03) | Catatan |
| --- | --- | --- |
| Desktop Sandbox (`npm --prefix desktop run test:sandbox-env`) | `8/8 PASS` (0 fail, 0 skip) | Terisolasi |
| Backend Sandbox (`npm --prefix backend run sandbox:test`) | `218/218 PASS` (0 fail, 0 skip) | Terisolasi (`typecheck` `PASS`) |
| Frontend UI/Unit (`npm --prefix frontend run test`) | `283/283 PASS` (0 fail, 0 skip) | Terisolasi (`typecheck` `PASS`) |
| **Total Suite Terisolasi (A-03)** | **`509/509 PASS`** | `task-018/031/033`, benchmark 50k/100k SKU, perangkat fisik, power-off, UAT, & pilot berstatus **`NOT RUN`**. |

---

## 12. Release Readiness

| Gate | Status | Alasan Ringkas |
| --- | --- | --- |
| **Demo Ready** (Target 14 Des 2026) | **`CONDITIONAL`** | Isolasi sandbox & 509/509 tes terisolasi lulus; mensyaratkan mitigasi UI promo/poin `GAP-V2-001` dan *smoke test* installer sandbox. |
| **Production Ready** (Target Jan 2027 bersyarat) | **`FAIL`** | Terblokir `GAP-V2-001`, `004`, `012`, `GAP-083`, migrasi RitelTeam, hardware fisik, BCP/DRP, UAT, pilot, & persetujuan `BIZ-01..25`. |
| **Commercial Ready** | **`FAIL`** | Belum ada `SYSTEM_ADMIN` + Control Center, Developer Control Center, *code signing*, updater/rollback teruji, kajian ToS Rp0, dan teknisi cadangan. |

---

## 13. Next Eligible Tasks

1. **Pekerjaan Perencanaan Berikutnya — `B-01` (`PROJECT-CONTEXT.md`):** Batch H telah **`DONE`** dan terintegrasi pada `master` (PR #62 @ `487839e3e9693136e0bb1e5ef7b7850d767a4e5e`). Pekerjaan berikutnya yang siap dijalankan setelah mendapat penugasan eksplisit adalah **`B-01`** menggunakan [MASTER-RESUME-PROMPT.md](docs/planning/v2/MASTER-RESUME-PROMPT.md) dan [prompts/B-01.md](docs/planning/v2/prompts/B-01.md). Jangan memulai `B-01` atau WP implementasi lain secara otomatis.
2. **Penutupan Review Existing:** Verifikasi laporan formal/uji fisik `V2-WP-002` & `V2-WP-003` di `docs/laporan/` serta penjadwalan pengesahan aturan bisnis `BIZ-01..25` oleh pengelola.

---

## 14. Agent Continuation Instructions

Sebelum mengambil atau melanjutkan pekerjaan apa pun, setiap AI agent (Antigravity, Codex, atau lainnya) wajib:
1. Membaca [AGENTS.md](AGENTS.md) dan `PROGRESS.md` ini sampai penuh.
2. Menjalankan pemeriksaan Git (`git status --short`, `git branch`, `git rev-parse HEAD` vs `origin/master`).
3. Memastikan task sudah ditugaskan, membuat/berada pada branch fitur/dokumentasi terpisah (bukan langsung mengubah `master`), dan membaca kartu terkait di [TASKS.md](docs/product/TASKS.md) + laporan sebelumnya di [docs/laporan/](docs/laporan/README.md) bila tersedia.
4. Menggunakan [docs/templates/TASK-REPORT.md](docs/templates/TASK-REPORT.md) untuk task *coding* atau [docs/templates/NON-CODING-REPORT.md](docs/templates/NON-CODING-REPORT.md) untuk task *non-coding*.
5. Memperbarui laporan task dan kandidat checkpoint `PROGRESS.md` secara bertahap sebelum sesi berakhir atau sebelum *handover*.

---

## 15. Recent Activity Log

| Tanggal | Aktivitas | Branch / SHA | Status |
| --- | --- | --- | --- |
| `2026-12-19` | V2-WP-019 domain kandidat HPP, pajak tervalidasi, proposal/approval harga, & diskon (izin David 19 Des 2026; `NEG-01`/`NEG-02` `PASS`, `sandbox:test` `253/253 PASS`; `BIZ-04..07` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`): kandidat `PROGRESS.md` + `docs/laporan/V2-WP-019.md`. | `task/v2-wp-019` (base `d2f92f1`) | `SEBAGIAN` |
| `2026-12-18` | V2-WP-023 domain kandidat penerimaan & faktur pembelian (izin David 18 Des 2026; barcode draft, harga beli terpisah, approval `DRAFT->SUBMITTED->APPROVED->COMMITTED`, faktur pembelian vs pajak terpisah, lampiran aman, riwayat, tolak tempo/konsinyasi; `NEG-01`/`NEG-02` `PASS`, `sandbox:test` `248/248 PASS`; `BIZ-04/06/08/10/21` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`): kandidat `PROGRESS.md` + `docs/laporan/V2-WP-023.md`. | `task/v2-wp-023` (base `eedb4f9`) | `SEBAGIAN` |
| `2026-12-18` | V2-WP-018 UI kandidat menu Barang (satuan/varian/paket, barcode string nol awal, harga snapshot, komposisi berversi & persetujuan kandidat tanpa aktivasi, read-only `STOCK_CREW`, prop opsional scan `ProductSearch`); izin David 18 Des 2026, batas C-04 5 berkas; `NEG-01`/`NEG-02` `PASS`, tes fokus `33/33`, frontend `302/302`, build sukses; `BIZ-01..03` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`, route HTTP belum ada: kandidat `PROGRESS.md` + `docs/laporan/V2-WP-018.md`. | `task/v2-wp-018` (base `e90c841`) | `SEBAGIAN` |
| `2026-12-18` | V2-WP-059 SOP BCP/DRP kandidat, target RPO/RTO & retensi kandidat, tugas teknisi cadangan, drill restore sandbox terisolasi, & berita acara tanpa tanda tangan fiktif (izin David 18 Des 2026; `VAL-04`/`VAL-06` fisik/media `NOT RUN`; `BIZ`/`VAL` tertulis masih pending): kandidat `PROGRESS.md` + `docs/laporan/V2-WP-059.md` + `docs/security/BACKUP_RECOVERY.md` + `docs/planning/v2/drafts/GAP-ANALYSIS.md`. | `docs/v2-wp-059` (base `a97d308`) | `SEBAGIAN` |
| `2026-12-18` | V2-WP-017 domain kandidat multi-satuan, barcode, harga identitas, varian, paket berversi, persetujuan komposisi eksplisit, konversi exact, & migrasi aditif `0006`/`0007`; perbaikan temuan CodeRabbit PR #77 (izin David 18 Des 2026; `NEG-01`/`NEG-02` `PASS`, `sandbox:test` 245/245 `PASS`; `BIZ-01..03` `PENDING`, `VAL-03`/`VAL-04` `NOT RUN`, tanpa UI/route aktivasi): kandidat `PROGRESS.md` + `docs/laporan/V2-WP-017.md`. | `task/v2-wp-017` (base `e1e2b94`) | `SEBAGIAN` |
| `2026-12-17` | V2-WP-058 akses minimum `SYSTEM_ADMIN`, health lokal, migrasi `0005`, & `emergency_recovery_tokens` offline (izin David 17 Des 2026 WIB; `BIZ-21` tertulis masih pending): kandidat `PROGRESS.md` + `docs/laporan/V2-WP-058.md`. | `feat/v2-wp-058` (base `9d81097`) | `SEBAGIAN` |
| `2026-12-17` | V2-WP-016 perbaikan review Badouka & CodeRabbit PR #74 (parser `STOCK_CREW`/`roleSupported`, `ProductsPage` read-only kru, `Ganti Sandi` di nav kru, catatan jujur menu Penerimaan belum selesai): kandidat `PROGRESS.md` + `docs/laporan/V2-WP-016.md`; `BIZ-21/24` tertulis pending, migrasi `0005` belum ada. | `task/v2-wp-016` (base `b5ffec8`) | `SEBAGIAN` |
| `2026-12-17` | V2-WP-015 pagar akses RBAC backend (role belum bisa disimpan, migrasi 0005 belum dibuat, NEG-01 NOT RUN): kandidat `PROGRESS.md` + laporan `docs/laporan/V2-WP-015.md`; BIZ-21/24 lisan 14 Des, tertulis masih pending. | `task/v2-wp-015` (base `9e7dcdb`) | `SEBAGIAN` |
| `2026-12-16` | V2-WP-053 close guard: kandidat `PROGRESS.md` + laporan `docs/laporan/V2-WP-053.md`; gate dibuka David (WP-003 selesai, BIZ/VAL lisan, GAP-083 di PR #70). | `task/v2-wp-053` (worktree, base `efc83ec`) | `REVIEW` |
| `2026-12-08` | Finalisasi Batch H (PR #63): investigasi LF/CRLF (`core.autocrlf=true`, tanpa `.gitattributes`), pemisahan `MANIFEST.archive.sha256` & `MANIFEST.sha256` (`LF` kanonik), dokumentasi metode verifikasi di `docs/planning/v2/README.md` §6 (`29/29 PASS` lintas OS), dan penetapan status `BATCH-H -> DONE` (`B-01` berikutnya). | `docs/batch-h-done` (PR #63) | `DONE` (PR #63 siap merge) |
| `2026-12-08` | PR #62 (`BATCH-H` `H-01`..`H-08` & `REV-H-01`–`03`) di-*squash merge* ke `master` (CI `ubuntu-latest` & `windows-latest` `PASS`); pembaruan status `BATCH-H -> DONE` dan penandaan pekerjaan berikutnya `B-01`. | `master` @ `487839e3...` / `docs/batch-h-done` | `DONE` (merged PR #62) |
| `2026-12-08` | Batch H Final Remediation (`H-08` & `REV-H-01`–`03`): uji orientasi sesi baru `H-08` `PASS` (12 kriteria), remediasi `PROGRESS.md` (§8/§10), `BATCH-H.md` (§7), dan `AGENTS.md` (§2/§3 `DECISIONS` v0.2.3, `PRD` v0.4.0, `node:http` aktual), serta staging terkontrol 7 target pada `docs/agent-memory-workflow`. | `docs/agent-memory-workflow` (`91c5f038...`) | `DONE` (merged via PR #62) |
| `2026-12-08` | Batch H Part 02 (`H-05`–`H-07`): integrasi 4 baseline Batch A + 23 master prompt v2.0 + `MASTER-RESUME-PROMPT.md` + `README.md` + `MANIFEST.sha256` (29 berkas) ke `docs/planning/v2/`, sinkronisasi `AGENTS.md` & `docs/HANDOVER.md`, serta pembaruan `PROGRESS.md` & `BATCH-H.md`. | `docs/agent-memory-workflow` (dari `09d990f5...`) | `REVIEW` (`H-08` belum dijalankan) |
| `2026-12-08` | Batch H Part 01 (`H-01`..`H-04`): penyusunan `PROGRESS.md`, revisi `AGENTS.md`, `TASK-REPORT.md`, `docs/laporan/README.md`, dan `docs/laporan/BATCH-H.md`. | `docs/agent-memory-workflow` (dari `09d990f5...`) | `REVIEW` (menunggu review koordinator) |
| `2026-12-08` | Batch A (`A-03` & `A-04`): audit repository read-only (`GAP-ANALYSIS.md` v0.2.0) dan konsolidasi keputusan (`DECISION-REGISTER.md` v0.1.1) di luar repo. | `master` @ `09d990f5...` | `REVIEW` (menunggu integrasi `H-05`) |
| `2026-12-05` | PR #61: Penambahan template laporan non-coding (`docs/templates/NON-CODING-REPORT.md`). | `master` @ `09d990f5...` | `DONE` (merged) |
| `2026-12-05` | PR #60: `V2-WP-001` rekonsiliasi 12 dokumen proyek dan `TASKS.md` v0.4.0. | `master` @ `d9db43b` | Dilaporkan selesai (merged) |

---

## 16. Source of Truth References

| Artefak / Jalur | Peran Resmi |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Aturan kerja agent, inisialisasi sesi, checkpoint, pelaporan, & keamanan |
| [PROGRESS.md](PROGRESS.md) | Checkpoint progres dinamis & kesinambungan konteks lintas sesi |
| [TASKS.md](docs/product/TASKS.md) | Kontrak & spesifikasi Work Package (`V2-WP-001`..`052`), AC, dependensi |
| [DECISIONS.md](docs/product/DECISIONS.md) | Register keputusan yang berlaku (`DEC-*`, `VAL-*`) |
| [ROADMAP.md](docs/product/ROADMAP.md) | Arah fase pengembangan & prinsip rilis |
| [HANDOVER.md](docs/HANDOVER.md) | Panduan serah terima, setup perintah, & template prompt |
| [PROJECT-CONTEXT.md](PROJECT-CONTEXT.md) & [CONTEXT.md](CONTEXT.md) | Latar belakang bisnis, konteks lapangan, & batasan awal |
| [docs/laporan/README.md](docs/laporan/README.md) | Panduan pengelolaan laporan & bukti pekerjaan di `docs/laporan/` |
| [docs/planning/v2/README.md](docs/planning/v2/README.md) | Indeks & panduan Master Prompt Library v2.0 (4 baseline Batch A + 23 prompt B–D) |
| [docs/planning/v2/MASTER-RESUME-PROMPT.md](docs/planning/v2/MASTER-RESUME-PROMPT.md) | Prompt inisialisasi & *resume* sesi baru (`H-08` & Batch B–D) |
| [docs/templates/TASK-REPORT.md](docs/templates/TASK-REPORT.md) & [NON-CODING-REPORT.md](docs/templates/NON-CODING-REPORT.md) | Template laporan *coding* dan *non-coding* |
| Spreadsheet HAHAHA (eksternal) | Monitoring harian tim (tidak diubah langsung oleh agent tanpa instruksi) |
| Git & Pull Request | Bukti perubahan kode/dokumen aktual yang telah direview |
