# ARCHITECTURE — SAM Mart POS


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Judul | Arsitektur aplikasi desktop dan integrasi read-only |
| Versi | 0.3.0 |
| Status | DRAFT — review internal; bukan otorisasi produksi |
| Tanggal | 2026-12-03 |
| Lokasi target | docs/architecture/ARCHITECTURE.md |
| Pengampu | Rahmat; David review data; Syafroni UI; Naazmi QA |
| Baseline sebelumnya | v0.2.1 pada commit referensi |
| Snapshot master | a30b184f8a4eedf10ba465530d3f3e62a089d5a7 |
| Sumber utama | Enam dokumen v0.1.1; master prompt 07–12 |

Keputusan koordinator, status DEC existing, persetujuan SOP pengelola, bukti kode, hasil tes, dan readiness merupakan dimensi terpisah. READY = pekerjaan dengan prasyarat terpenuhi; CONDITIONAL = desain/fixture atau bagian independen saja sampai syarat terpenuhi; BLOCKED = keputusan/kontrak/akses wajib belum tersedia; DEFERRED = di luar scope aktif. Semua tanggal target bersifat bersyarat. Tidak ada pengujian baru, migrasi, observasi, atau perubahan repository dalam penyusunan paket ini.


## 2. Architecture baseline and decision boundaries

Aplikasi monolit modular desktop Windows. Baseline repository root: `.github`, `AGENTS.md`, `CONTEXT.md`, `README.md`, `backend/`, `desktop/`, `frontend/`, `docs/`, `scripts/`, `shared/`. Pemeriksaan direktori backend/src menemukan auth, backup, catalog, checkout, http, inventory, print, receiving, reports, sandbox, security, shift, sync. Tidak ada bukti audit semua file. Stack aktual: Electron 45.4.1 (desktop/package.json), React 19.3.1, Vite 8.3.8, TypeScript (versi manifest), Node >=24 dan SQLite lokal; backend package.json tidak memiliki dependensi Express. `backend/src/http/app.ts` mendefinisikan route dengan regex/handler dan role; CLI server hanya bind loopback. Master prompt menyebut Express sebagai stack baseline, tetapi tidak terbukti pada manifest. Tidak menambah Express atau mengganti HTTP framework tanpa keputusan, lihat CF-04. Versi manifest bukan bukti runtime terpasang di PC toko.

`desktop/main.cjs` spawn child process backend, resolve port lokal (acak untuk sandbox/packaged), menyiapkan userData, menjalankan migrasi/seed sesuai profile, membuka BrowserWindow dengan `nodeIntegration:false`, `contextIsolation:true`, `sandbox:true`, `webSecurity:true`. `desktop/preload.cjs` expose API terbatas `POS_SPIKE` melalui contextBridge: getApiBaseUrl, openExternal, retryStartup, exitApp, chooseExcelFile, openExcelFile. Renderer `frontend/src/main.tsx` mengambil base URL lewat bridge sebelum request dan memilih mock atau HTTP data source. `App.tsx` memilih PageId state dari navigation; bukan wajib URL router. IPC dipakai untuk fungsi desktop yang sempit, CRUD bisnis melalui loopback HTTP `/api/v1`; jangan memindahkan query SQLite ke renderer.

| Keputusan / arah | Status dan konsekuensi |
| --- | --- |
| DEC-002/003/004/006/007 | Baseline satu PC, SQLite/offline-first, shift persisten, commit sale+stok atomik; jaga invariant. |
| DEC-001/019 | Existing ADMIN/CASHIER; target STOCK_CREW arah koordinator, migrasi dan izin pending. |
| DEC-005/010/011 | Electron/React/Node sudah ditemukan, pemilihan produksi/perangkat masih memerlukan review. |
| DEC-008 | Rp0 biaya langganan layanan dalam batas gratis; monitor kuota, hardware terpisah. |
| DEC-016 | QRIS manual; SOP merchant dan EDC BIZ-25 pending; tidak ada API bank. |
| DEC-020 | Supabase usulan lama; arah Sheets/Looker perlu rekonsiliasi formal. |
| CTX arah koordinator | LAN dihentikan; satu PC kasir tidak berarti tiga perangkat; topologi pending BIZ-24. |
| NFR-05 | Sandbox terpisah; tidak gunakan untuk transaksi operasional. |


## 3. System context and component architecture

```mermaid
flowchart LR
 Cashier[Kasir] --> Desktop[Desktop Windows SAM Mart POS]
 Admin[Admin] --> Desktop
 Crew[Kru Stok target] -. izin/topologi pending .-> Desktop
 Scanner[Scanner keyboard wedge kandidat] --> Desktop
 Desktop --> Printer[Printer lokal]
 Cashier -. verifikasi manusia .-> External[Merchant QRIS / EDC eksternal]
 Desktop --> SQLite[(SQLite operasional lokal)]
 SQLite --> Queue[Worker antrean / outbox kandidat]
 Queue --> Receiver[Apps Script receiver]
 Receiver --> Sheets[(Google Sheets dataset minimal)]
 Sheets --> Looker[Looker Studio]
 Looker --> Manager[Manajer read-only]
 Looker --> Owner[Owner read-only]
 SQLite --> LocalBackup[Backup lokal + manifest]
 LocalBackup -. opsional terenkripsi .-> Drive[Google Drive]
 Queue -. opsional .-> Bot[Telegram notifikasi]
```

```mermaid
flowchart TB
 subgraph Electron[Electron desktop]
  Main[main.cjs lifecycle dan child process]
  Preload[preload.cjs IPC terbatas]
  Renderer[React renderer AppShell dan Pages]
  Source[HTTP data source / mock khusus DEMO]
  Main <--> Preload
  Preload --> Renderer
  Renderer --> Source
 end
 subgraph Local[Backend Node loopback 127.0.0.1]
  Route[HTTP app.ts route guards]
  Auth[Auth / sessions / security]
  Services[Domain services]
  Query[Report read models]
  Worker[Sync worker]
  DB[(SQLite)]
  Route --> Auth
  Route --> Services
  Route --> Query
  Services --> DB
  Query --> DB
  DB --> Worker
 end
 Main -->|spawn / supervise| Local
 Source -->|HTTP /api/v1| Route
 Worker -->|HTTPS outbound| Receiver[Google receiver]
```

Trust boundary: renderer is untrusted input, loopback is not inherently trusted, IPC only allowlisted bridge; backend checks session, origin/transport, role, object ownership, state and business validation; no inbound public listener. Local OS accounts and ACL define filesystem protection, not UI login alone. Online is outbound only and no access to operational DB. No LAN, multi-PC sync or distributed database in scope.

## 4. Module boundaries and responsibilities

| Modul target | Existing component / boundary | Kontrak target / data owner | Gate |
| --- | --- | --- | --- |
| Dashboard | DashboardPage / reports service | Read model aggregate sales/payments/stock/shift, N/A cost unknown; no writes | FR-045, FR-051, FR-052; definitions validated |
| Manajemen Barang | ProductsPage, catalog/service.ts | Identity lookup, versioned price and policy; catalog owns master only | FR-001–012; BIZ-01–07 |
| Supplier/Penerimaan | ReceivingPage, receiving/service.ts | Receipt draft and final commit with inventory; supplier offers vs actual cost | FR-013–018, FR-054, FR-055; BIZ-08/10 |
| Inventaris | inventory/ledger.ts, adjustments.ts, StockAdjustmentPage | Movement ledger, balance and stocktake snapshot; no direct saldo overwrite | FR-019–022, BR-10 |
| Kasir/Pembayaran | CashierPage, checkout/service.ts, shift/service.ts, print/service.ts | Prepare quote, external evidence state, atomic commit and owner lookup; print adapter after commit | FR-025–033, NFR-02 |
| Membership | Tidak ada bukti target lengkap dari GAP | Proposed member, credit terms, allocation and receivable separate; checkout orchestrates one DB transaction | FR-034–039, FR-056–058; BIZ-12–16 |
| Keuangan | ShiftDemoPage, shift/service.ts, reports/service.ts | Cash movements, approvals, closing snapshots and financial read models; no negative sale | FR-032, FR-040, FR-041, FR-059–061; BIZ-09/17 |
| Laporan | ReportsPage, reports/service.ts, excelSync.ts | Filter half-open date/shift; export read-only; Excel race protection | FR-049, FR-052, FR-062–066 |
| Pengaturan/Keamanan | AccountsPage, auth, backup, sandbox, main/preload | Account/permission, settings, backup/test restore, env guard, audit | FR-042–044, FR-067–069; NFR-03/05/06 |
| Monitoring Online | Sheets queue/receiver demo, report configuration | Minimal derived datasets, persistent queue, ack, grants; not authority for transactions | FR-047/048/070–075, NFR-04; CT-03/04 |

Use service functions/repositories within one process; no microservices. Checkout owns orchestration transaction across catalog lookup, stock validation, sale/payment, member and outbox; domain services accept transaction context, do not nested commit. Reports never mutate business rows. Approval service signs/validates payload hash and decision authority, domain service consumes only in same writer transaction. File staging and HTTP side effects separate with recovery protocol. Shared DTOs may use `shared/` after review; avoid duplicate divergent type definitions.

## 5. Frontend/backend contracts

Existing route names below verified on selected `app.ts`, types.ts and page symbols. They are not a complete API audit; review current API_CONTRACT.md and implementation before changes. New path names are candidates, not active endpoints. `requestId` for diagnostics, actor from validated session, never trust IDs of actor/price/total from client. Use versioned DTO, stable machine error code, human-readable UI message; existing code names checked when coding. 401 invalid session; 403 forbidden; 400 invalid payload; conflict for stale quote, ownership/idempotency, or closed shift according to actual API; do not infer HTTP status without contract review.

| Operation | Existing / candidate endpoint | Input / output / guard |
| --- | --- | --- |
| Login/self | POST /auth/login; GET /auth/me; POST /auth/password; POST /auth/logout | username/pass, server session, own account; redact credentials; rate limiter. |
| Products/categories/suppliers | /products, /categories, /suppliers; /products/:id/suppliers and barcodes | lookup/search; ADMIN mutation; string barcode; target /sale-identities candidate behind contract review. |
| Shift | POST /shifts/open, GET /shifts/current, /shifts/:id/close/preview, /shifts/:id/close | owner shift, opening cash per SOP, closeKey/hash; snapshot; ADMIN not owner. |
| Checkout | POST /checkouts/prepare; POST /checkouts/commit; GET /checkouts/:attemptKey | existing items productId/qty, paymentMethod CASH or QRIS_MANUAL; server quote/hash; commit with confirmation; retry/lookup. V2 payment plan candidate requires compatibility and migration. |
| Receiving | POST /goods-receipts | supplier, items actual qty, receiptKey/hash; ADMIN baseline; target draft/approval endpoints pending. |
| Stock adjustment | POST /inventory/adjustments | quantity/reason/key; ADMIN baseline; target stocktake separate, approval pending. |
| Reports/receipt | /reports/daily, /reports/stock, /reports/payments, /reports/excel-sales, /sales/recent, /sales/:id/receipt, /sales/:id/print | owner/role checks in service as applicable; scope and filter; print from committed sale. |
| Integrations | /sync/excel, /sync/excel/config, /sync/excel/run; /sync/sheets/config, /sync/sheets/ping | ADMIN, opt-in env/database; non-sandbox scope review; no secret returned. |
| Backup | GET/POST /backups; POST /backups/restore-test | ADMIN, confined path, valid hash; restore test copy only. |
| Membership/finance (candidate) | /members, /member-allocations, /receivables, /settlements, /cash-movements, /approvals | no route active solely by design; exact DTO, permission, transaction and SOP gate before coding. |
| Monitoring dataset (candidate) | worker outbound receiver only; no public business API | version/namespace/event id/hash, ack; report access via platform ACL. |

Contract v2 checkout candidate: `prepare {attemptKey, shiftId, items:[{identityId, quantity}], paymentPlan:[{method, appliedRp}]}`; server resolves identity/version, canonical quote and hash, returns snapshot and required confirmation fields. For single method v1 preserve behavior. For split cash+QRIS only, sum applied equals total; received/change cash separate from applied; external evidence per porsi from human verification. `commit {attemptKey, requestHash, confirmations:[...]}`; backend ignores caller-supplied actor, price, role, computed total; checks claim, recheck prices/stock/shift. Result `{saleId,saleNo,status,committedAtMs,totalRp}` plus approved breakdown. Rejected definite vs outcome UNKNOWN explicit; lookup stable key even shift closed for original owner. Contract names/fields usulan, not current. Member methods/EDC not enabled by enum until SOP and tests. `approval {id,objectRef,payloadHash,state}` candidate; cannot approve from client-supplied role or modify approved payload.

## 6. Critical sequence diagrams

### Checkout normal, external ambiguity and retry

```mermaid
sequenceDiagram
 actor C as Kasir
 participant UI as Renderer
 participant API as Backend local
 participant DB as SQLite
 participant EXT as Merchant/EDC manual
 participant P as Printer
 C->>UI: Scan and choose method
 UI->>API: prepare(attemptKey, items, method/plan)
 API->>DB: Persist quote and hash, validate shift
 API-->>UI: Quote and requestHash
 alt External method
  C->>EXT: Check real payment result outside POS
  C->>UI: Record verified amount/reference
  UI->>API: Persist claim (target design)
  API->>DB: Store evidence state, no sale yet
 else Cash
  C->>UI: Record received cash
 end
 UI->>API: commit(same attemptKey/hash)
 API->>DB: BEGIN IMMEDIATE; lookup owner/result; revalidate price/stock
 alt Valid, no prior sale
  API->>DB: Sale/items/payment/movements/audit/outbox in one commit
  DB-->>API: COMMITTED
  API-->>UI: Final receipt ID
  UI->>P: Print from saved receipt
  alt Printer fails
   P-->>UI: Retry print only
  end
 else Conflict or ambiguous response
  API-->>UI: Recheck status; reconcile external evidence
  UI->>API: GET attempt status (same owner)
  API->>DB: Lookup persisted result
  API-->>UI: Original result or unresolved status
  Note over C,EXT: No second charge or automatic refund
 end
```

### Receiving and stocktake approval

```mermaid
sequenceDiagram
 actor S as Staff authorized
 participant UI as Desktop
 participant API as Backend
 participant DB as SQLite
 S->>UI: Draft receipt/count and evidence
 UI->>API: Validate draft (target)
 API->>DB: Save draft/version, no stock movement
 actor A as Approver authorized
 A->>API: Approve exact payload hash (if SOP)
 API->>DB: Record decision
 S->>API: Commit stable key and version
 API->>DB: BEGIN IMMEDIATE; verify approval, stock watermark, identity
 alt Valid receipt or approved adjustment
  API->>DB: Receipt/correction + movement + audit in one commit
  API-->>UI: Saved identity and balance
 else Changed or invalid
  API->>DB: Rollback
  API-->>UI: Re-review; no mutation
 end
```

### Shift close vs checkout

```mermaid
sequenceDiagram
 actor C as Cashier owner
 participant API as Local backend
 participant DB as SQLite
 C->>API: Preview close
 API->>DB: Read committed totals
 C->>API: close(closeKey, declared cash, reason)
 API->>DB: BEGIN IMMEDIATE; validate owner and current shift
 Note over API,DB: Re-read all committed payment/cash components; SOP version
 alt Checkout committed first
  API->>DB: Include it in closing snapshot
 else Close wins
  API->>DB: Mark closed; future new checkout denied
 end
 API->>DB: COMMIT closing and audit
 API-->>C: Original snapshot on retry
 Note over C,DB: Print failure does not reopen shift
```

### Member credit and settlement

```mermaid
sequenceDiagram
 actor C as Authorized operator
 participant API as Checkout/member service
 participant DB as SQLite
 C->>API: Member identity and credit or allocation
 API->>DB: BEGIN IMMEDIATE; verify terms/balance/limit
 alt Credit approved
  API->>DB: Sale/payment/receivable/movement atomically
 else Allocation approved
  API->>DB: Sale/payment/allocation debit/movement atomically
 end
 API-->>C: Receipt
 C->>API: Settlement with actual confirmed evidence
 API->>DB: New idempotent settlement tx; apply to receivable, actual cash if any
 API-->>C: Outstanding balance
 Note over C,DB: No settlement by date alone
```

### Online delivery and recovery

```mermaid
sequenceDiagram
 participant DB as SQLite committed
 participant W as Worker
 participant Q as Persistent queue
 participant R as Apps Script receiver
 participant S as Sheets
 participant L as Looker read-only
 DB->>Q: Event created/reconciled from committed source
 W->>Q: Read pending event
 W->>R: HTTPS namespace/event/hash/version
 alt Accepted or exact duplicate
  R->>S: Verify or append minimal row under lock
  R-->>W: Ack identity
  W->>Q: Mark ACKED / last successful sync
  S-->>L: Derived reports
 else Network/quota or permanent conflict
  R-->>W: Failure or timeout
  W->>Q: Backoff retry or quarantine with reason
  Note over W,DB: Checkout stays local, never waits
 end
```

### Migration and restore test

```mermaid
sequenceDiagram
 actor O as Authorized operator
 participant App as Maintenance workflow
 participant DB as Active DB
 participant Copy as Separate test copy
 O->>App: Authorize backup / rehearsal
 App->>DB: Consistent snapshot under safe boundary
 App->>Copy: Verify checksum, integrity, schema
 alt Valid copy
  App->>Copy: Run candidate migrations and reconcile
  App-->>O: Evidence and GO/NO-GO recommendation
 else Invalid
  App-->>O: Refuse and preserve original
 end
 Note over O,DB: Operational recovery requires approved runbook, stopped writer and reconciliation
```


## 7. Offline-first, crash recovery and transaction integrity

Local auth, master, shift, checkout, stock and reports run without internet; test offline from cold start. QRIS/EDC external channel may need connectivity, so do not promise external payment availability offline. Cash remains local. Keep assets/font bundled and no runtime CDN. On startup main obtains local backend URL only after readiness; if startup fails show retry/exit, do not seed/reset existing DB to recover. Backend failure before commit rollback; failure after commit may lose response; persisted attempt+hash and owner lookup before any new checkout. State design: PREPARED → COMMITTED or definite REJECTED/ABANDONED only when no unresolved payment; ambiguous external claim → RECONCILE, never infer unpaid from local absence. Physical cash/QRIS/EDC cannot rollback with SQLite. If confirmed external and local write fails, keep evidence and stable attempt; authorized operator checks merchant and persisted status, reattempt local record only according to SOP and valid quote/stock; no duplicate charge. Missing reconciliation authority blocks shift closure when required by validated SOP.

Transaction boundaries follow DATABASE §9; SQLite one writer, short transactions, FK and safe integer, no external calls inside write transaction. Race price/stock rechecked at commit, immutable historical snapshots, idempotency same key/hash returns original result, conflict hash differs. Sync and print cannot alter final sale. Separate printer job status from sale state. Retur/void/refund reversal only after scope and approval; do not delete records.

## 8. Environment and sandbox isolation

| Boundary | Existing evidence / target control |
| --- | --- |
| Installer | desktop/builder-sandbox.json appId id.kampus.pos.sandbox; output dist-electron-sandbox; artifact POS-Minimarket-SANDBOX-*; normal demo id.kampus.pos.demo / dist-electron; no production ID decided. |
| Root | %LOCALAPPDATA%\PosMinimarketKampus-SANDBOX; POS_SANDBOX=1, optional validated absolute POS_SANDBOX_ROOT. mkdir userData before setPath; protect existing paths, canonical realpath, junction/symlink. |
| Child backend | desktop/sandbox-env.cjs allowlist system env; set DB, backup, restore, log, Sheets config explicitly; reject REAL mode, avoid inherited production endpoints. |
| Network | loopback port separate; no LAN. Mock/DEMO clearly labeled; Sheets disabled by default without config, separate namespace/spreadsheet. |
| Data | DB, logs, backup/restore, config, artifacts separated. Use synthetic fixtures and verify effective paths before any seed/migration. Windows ACL still pending. |
| Build and upgrade | Only sandbox build for demos; signed production distribution strategy pending. Existing build has signExecutable false; check OS policy and integrity before production. |

Test clean install temporary root, existing data unchanged before/after, inherited env, junction, collision, wrong path, wrong target namespace, REAL rejection and uninstall/reinstall retaining intended data. Never share installer or secret tied to actual store database.

## 9. Monitoring, retry, privacy and cost

Existing Sheets config v2 binds database namespace/target, JSON queue and ack log, receiver `.gs` receives CASH/QRIS_MANUAL and dedupes by saleNo with second precision limitation (GAP H04/H05/H07). Target outbox optional enhancement in SQLite, atomically tied to committed sale when approved; migrate existing queue only after reconciliation. Worker bounded exponential backoff and jitter, distinguish transient from permanent (payload size, namespace, invalid/authorization): quarantine permanent rejection with actionable status, continue other permitted events after reviewed ordering policy; never silently drop. Use event id and immutable payload hash including exact epoch ms, version, namespace; receiver ack must match identity. No secret in logs or spreadsheet; enforce HTTPS and redirect safety, deploy receiver version explicitly, compare actual deployment; one namespace per receiver unless formally redesigned. Receiver .gs not bundled in installer; documented separate deployment and rollback. Formatter present source but deployment UNVERIFIED.

Dataset Manajer approved detailed aggregate and relevant operational data; Owner aggregate only. Use separate datasets/views and share permission/grant, no public link or filter-as-security. Minimize member identifiers/receipt details; never sync passwords, hash, full payment credentials or raw payroll. Use test accounts and negative access verification; revoke access when role leaves. Show last successful ACK timestamp, source period, data freshness and stale/partial message. Looker PoC reported by coordinator, not production tested. Quota/refresh limits and price plans require evaluation using actual account and workload; Rp0 is target within free limits; if limits reached, reduce scope/refresh or get explicit approval, not paid upgrade automatic. Telegram optional notifications redacted and rate-limited; encrypted Drive backup optional with key recovery; custom dashboard distinct from receiver and DEFERRED.

## 10. Security, hardware, deployment, logging

Use AUTHORIZATION granular matrix; session token digest/hash never exposed; Electron CSP/origin and IPC sender/arguments validation review; parameterized SQL, safe paths, allowlisted file type/size, error sanitization, rate limiting. Request ID and domain audit separate; logs record timestamps, operation, error code, attempt correlation without secret, member identity or raw payload; redaction and retention pending. Audit unauthorized actions and critical money/stock/approval mutations; failure logs not business confirmation.

Hardware: scanner keyboard wedge candidate, preserve barcode zero prefix and focus; physical scanner, printer, drawer model/driver/connection unknown. Print service defaults virtual; test print adapter on PC target, spooler failures, repeated print and drawer behavior with operator consent; no cash drawer auto trigger until hardware/SOP. EDC independent; do not store PAN/PIN. Windows startup, memory, disk, offline, installer upgrade/rollback and printer compatibility need tests. Use build artifacts pinned SHA/version/hash, review installer identity and no secret; one PC baseline, Admin/Crew schedule/topology BIZ-24 pending. Production package identity/signature/update mechanism not finalized.

## 11. Backup, disaster recovery, migration and rollout

NFR-06: consistent SQLite snapshot and verified checksum, restore to test copy. Existing backup service and invalid backup tests found; no new execution. Operational restore is not exposed via UI; authorized operator runbook requires stop writer, preserve DB and sidecar evidence, verify source/target, compatible binary/schema, restore copy then reconcile and reopen only after approval. Include separate config/queue/ack, namespace, attachment and keys in recovery inventory; backup of DB alone not enough for integration recovery. RPO/RTO, retention, off-device backup pending. Cloud backup opt-in/encryption/key recovery before use.

Rollout order: PH-00/01 parallel, PH-02 contracts, PH-03 identity/price, PH-04 ledger, PH-05 checkout, PH-06 member if required, PH-07 finance, PH-08 reports/sync if required, PH-09 migration/UAT/GO, PH-10 maintenance. Use small feature branches and additive migrations, test on copies, rollback strategy for new writes; no commit/push/merge without explicit instruction per AGENTS. January conditional, postpone or reduce optional scope with approval. No LAN.

## 12. Testing architecture

| Layer | Minimum evidence |
| --- | --- |
| Unit | Pure price/qty/rounding, state machine, validation, exact arithmetic; only approved fixture |
| SQLite integration | Migrations empty/v4, FK, checksum, rollback, unique/idempotency, parallel commit and reconciliation |
| HTTP | Direct API authorization/ownership negative, invalid body, replay, quote/hash, closed shift |
| Renderer | Mock/HTTP data source, loading/empty/error, focus barcode, price dialog, receipt retry, roles |
| Electron | Fresh sandbox path, isolated config, IPC sender, child readiness, upgrade, installer smoke |
| External mock | QRIS/EDC evidence states only; Sheets offline/backoff, oversized and duplicate payload, namespace, Excel race |
| Hardware/UAT | PC target cold offline, scanner, real print, merchant/EDC authorized scenario, two shifts, migration rehearsal, approval |
| Release | SHA/environment/test command/result + sanitized evidence; historical PR59 not current pass |


## 13. Architecture risks and decisions pending

| Conflict / risk | Action / gate |
| --- | --- |
| CF-01 DEC-001/019, skema role dua nilai vs tiga role target | Pengelola + David: setujui matriks/topologi; migrasi role terpisah, jangan aktifkan STOCK_CREW sebelum disahkan. |
| CF-02 DEC-020 Supabase kandidat vs arah Sheets/Looker | David: rekonsiliasi register; tidak gunakan Supabase/LAN/remote write di scope awal. |
| CF-03 DEC-011 Electron kandidat vs desktop sudah ada | Rahmat/Naazmi: catat status implementasi; uji installer/PC sebelum keputusan produksi. |
| CF-04 Master prompt mencantumkan Express; backend package.json hanya devDependencies, native HTTP loopback existing | Rahmat: pertahankan HTTP Node existing; Express bukan dependensi terbukti; perubahan framework perlu keputusan. |
| CF-05 AUTHORIZATION lama menyebut admin cetak/shift konflik API; route diperiksa CASHIER untuk open/close/print | David/Rahmat: konservatif owner-only; recheck API_CONTRACT dan service; admin tidak diberi override. |
| CF-06 HPP/pajak/markup contoh, aturan member, kas dan diskon belum disahkan | Pengelola: BIZ-01–17/25; tidak gunakan angka contoh sebagai SOP. |
| CF-07 Excel overwrite: ownership check terpisah dari rename | Rahmat: reproduksi fixture, perbaiki publication race, disable penggunaan workbook bersama sampai bukti. |
| CF-08 Restore uji tersedia; restore operasional dan identitas queue belum terbukti | Rahmat/Naazmi: runbook latihan, rekonsiliasi DB/config/queue sebelum resume. |
| CF-09 Target November historis vs Januari 2027 bersyarat; subscription end tidak terkonfirmasi | David/pengelola: review scope, fallback dan GO/NO-GO. |
| CF-10 ROADMAP contoh TASK-V2/PROMPT-V2 dan kolom berbeda dari master prompt | TASKS menggunakan V2-TASK/V2-P sesuai master; pertahankan kolom master plus kolom opsional fase, legacy, gap, versi, tanggal update. Sinkronkan ROADMAP setelah persetujuan. |
| CF-11 GAP §7 H09 DEFECT statis vs ROADMAP §4 semua historis UNVERIFIED | Gunakan bukti statis GAP; reproduce baru tetap pending, bukan insiden produksi. |
| CF-12 Inter target vs Segoe UI token aktual | Syafroni: Inter lokal hanya setelah review dan uji; jangan redesign massal. |
| CF-13 AUTHORIZATION addendum BUG-207 menyatakan tidak ada reset sandi akun lain; UI AccountsPage mempunyai resetAccountPassword | Rahmat: periksa handler dan policy reset; jangan mengaktifkan hak baru dari UI. |
| CF-14 Sumber lama memakai CONTEXT dan SCOPE/AC; PROJECT-CONTEXT dan register baru masih draft | David: rekonsiliasi AGENTS/DEC/SCOPE/API_CONTRACT, tanpa mengganti histori. |

Performance measurements from PR59 are historic, not current PC target benchmark. Inspect oversized queue rejection, attempt key contract, legacy Excel binding, barcode focus and unresolved thread state per GAP §7. Do not interpret unresolved threads as seven active bugs. Topology, business authorization, approval, tax, cost, member and shift rules remain pending. All 112 requirements trace through PRD RTM and TASKS, the domain map in §4, and DATABASE/ AUTHORIZATION; no separate cloud product or mobile app introduced.

## 14. References


Sumber lokal dibaca kembali dari file aktual (v0.1.1):

- `PROJECT-CONTEXT.md` (SHA-256 `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f`).
- `REQUIREMENTS.md` (SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740`).
- `FEATURES.md` (SHA-256 `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d`).
- `ROADMAP.md` (SHA-256 `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170`).
- `OBSERVATION-CHECKLIST.md` (SHA-256 `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e`).
- `GAP-ANALYSIS.md` (SHA-256 `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7`).

Dokumen paket desain (versi draft): `PRD.md` v0.4.0; `DATABASE.md` v0.3.0; `AUTHORIZATION.md` v0.3.0; `TASKS.md` v0.3.0; `HANDOVER.md` v0.1.0.

- [AGENTS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).
- [README.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md).
- [docs/product/DECISIONS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).
- [docs/product/PRD.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).
- [docs/architecture/DATABASE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md).
- [docs/architecture/ARCHITECTURE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md).
- [docs/security/AUTHORIZATION.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md).
- [docs/product/TASKS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md).
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint demo; 507/507 dilaporkan, bukan tes baru.
- [desktop/main.cjs](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/main.cjs)
- [desktop/preload.cjs](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/preload.cjs)
- [desktop/package.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/package.json)
- [desktop/builder-sandbox.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/builder-sandbox.json)
- [frontend/package.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/package.json)
- [frontend/src/main.tsx](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/main.tsx)
- [frontend/src/app/navigation.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/app/navigation.ts)
- [backend/package.json](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/package.json)
- [backend/src/http/app.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/http/app.ts)
- [backend/src/http/cli.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/http/cli.ts)
- [backend/src/sync/sheetsSync.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/sync/sheetsSync.ts)
- [backend/src/sync/sheetsReceiver.gs](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/sync/sheetsReceiver.gs)
- [backend/src/reports/excelSync.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/reports/excelSync.ts)
- [docs/architecture/SANDBOX.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/SANDBOX.md)
- [docs/architecture/GOOGLE_SHEETS_DEMO.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/GOOGLE_SHEETS_DEMO.md)

GLOBAL DOCUMENTATION INSTRUCTIONS dan teks terpisah PROMPT 07–12 tidak ditemukan melalui pemeriksaan konteks; master prompt yang dilampirkan menjadi spesifikasi pengganti. ChatPRD template mengembalikan FORBIDDEN, sehingga penyusunan Markdown dilakukan langsung. HEAD diverifikasi via GitHub pada tanggal dokumen; file/simbol terpilih serta seluruh empat file migrasi yang terdaftar diperiksa; bukan audit rekursif atau runtime.

## 15. Revision History

| Versi | Tanggal / sumber | Perubahan |
| --- | --- | --- |
| 0.2.1 | 11 Nov 2026 | Baseline desktop kandidat, local HTTP/IPC, addendum penyelarasan product; persetujuan wrapper belum final. |
| 0.3.0 | 3 Des 2026 | Arsitektur existing terpin dan target modular; offline recovery, kontrak, sandbox, reporting read-only dan risiko explicit. |

Versi lama tetap tersedia pada permalink commit di References; tidak dihapus atau ditimpa pada repository.
