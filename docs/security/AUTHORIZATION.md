# AUTHORIZATION — SAM Mart POS


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Judul | Authentication, RBAC, ownership dan approval |
| Versi | 0.3.0 |
| Status | DRAFT — review internal; bukan otorisasi produksi |
| Tanggal | 2026-12-03 |
| Lokasi target | docs/security/AUTHORIZATION.md |
| Pengampu | Rahmat; David review; Syafroni UI; Naazmi security QA |
| Baseline sebelumnya | v0.2.0 pada commit referensi |
| Snapshot master | a30b184f8a4eedf10ba465530d3f3e62a089d5a7 |
| Sumber utama | Enam dokumen v0.1.1; master prompt 07–12 |

Keputusan koordinator, status DEC existing, persetujuan SOP pengelola, bukti kode, hasil tes, dan readiness merupakan dimensi terpisah. READY = pekerjaan dengan prasyarat terpenuhi; CONDITIONAL = desain/fixture atau bagian independen saja sampai syarat terpenuhi; BLOCKED = keputusan/kontrak/akses wajib belum tersedia; DEFERRED = di luar scope aktif. Semua tanggal target bersifat bersyarat. Tidak ada pengujian baru, migrasi, observasi, atau perubahan repository dalam penyusunan paket ini.


## 2. Security objectives and existing baseline

Least privilege, deny by default, prevent unauthorized monetary/stock edits, protect sessions and personal/financial data, preserve actor attribution, and keep sandbox isolated. Existing SQLite 0001 `users.role CHECK ('ADMIN','CASHIER')` and frontend `api/types.ts` only ADMIN/CASHIER. `backend/src/http/app.ts` route roles and service ownership enforce server boundaries; checked examples: ADMIN master mutation, receiving, inventory adjustment, reports, integrations and backup; CASHIER open/close shift, prepare/commit checkout and print; some read endpoints both roles, exact ownership needs service review. Auth `password.ts` uses Node crypto scrypt (salted, format validation, timing-safe comparison; min 8, max 1024 characters in code, not a new production policy); `sessions.token_digest` BLOB(32). Rate limiter and route guards present in code/tes; no runtime verification today. ADMIN reset other password handler `auth.resetUserPassword` is present in route lines 796–798, contrary to old BUG-207 addendum; exact behavior, revoke and reset policy require review. Baseline restore only test copy. Do not equate route admission with object-level authorization.

Authentication proves identity/session; authorization decides operation, object, state, context, approval and data fields. Bootstrap ADMIN first-time requires physical/authorized operator; no fixed/master password. Invalid credential response generic; rate limit by relevant scope. Backend rechecks user active and permissions every request; owner derived from session and DB. Session expiry/idle/lockout details to validate; logout/restart revokes/invalidates as existing policy; shift remains persisted. Changing password revokes affected sessions without changing shift ownership. User deactivation or role change must not transfer shift to another user.

## 3. Roles, permission model and semantics

ADMIN and CASHIER existing; STOCK_CREW identifier temporary; new role cannot log in/act until schema and approved matrix. Manajer/Owner separate online profiles, not roles in local users table, no desktop token. Pengelola as business decision maker/maintenance approver does not imply generic superuser. OS operator and integration service account separate non-UI principals; their controls in §8.

`ALLOW` = baseline or target proposed action explicitly within role and general guard; does not certify production. `DENY` = prohibited. `CONDITIONAL` = only within stated scope/ownership/gate; if condition unmet deny. `PENDING` = decision/permission not approved, runtime deny. `NOT APPLICABLE` = role/channel not intended for operation or capability not evidenced baseline; never grants access. Existing columns reflect selected code/route evidence and baseline specifications, not exhaustive runtime audit. In new target, all permission proposals still draft; do not implement target grants before review. All unauthorized writes produce no business mutation.

## 4. Granular permission matrix

92 proposed operation rules, each stable `PERM-xxx`. Existing A/C columns reflect selected baseline; target A/C/S/M/O columns show proposed decision. Online conditional view in local-domain rows means derived approved dataset only, not route access. For any uncertainty the effective permission is deny until human review.

| Permission ID | Action | Existing ADMIN | Existing CASHIER | Target ADMIN | Target CASHIER | Target STOCK_CREW | Target Manajer | Target Owner | Condition / rule | Requirement |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-001 | AUTHENTICATE | ALLOW | ALLOW | ALLOW | ALLOW | PENDING | NOT APPLICABLE | NOT APPLICABLE | Active account, local session; new role gated | FR-044, NFR-03 |
| PERM-002 | VIEW own session | ALLOW | ALLOW | ALLOW | ALLOW | PENDING | NOT APPLICABLE | NOT APPLICABLE | Own identity only | FR-044, NFR-03 |
| PERM-003 | UPDATE own password | ALLOW | ALLOW | ALLOW | ALLOW | PENDING | NOT APPLICABLE | NOT APPLICABLE | Old password and rate limit, revoke sessions, preserve shift | FR-044, NFR-03 |
| PERM-004 | MANAGE ACCOUNT list | ALLOW | DENY | ALLOW | DENY | DENY | NOT APPLICABLE | NOT APPLICABLE | ADMIN, minimal DTO | FR-044, FR-042 |
| PERM-005 | MANAGE ACCOUNT create | ALLOW | DENY | CONDITIONAL | DENY | DENY | NOT APPLICABLE | NOT APPLICABLE | Existing role only until migration approved; role grant review | FR-043, FR-044, BR-18 |
| PERM-006 | MANAGE ACCOUNT update/deactivate | ALLOW | DENY | CONDITIONAL | DENY | DENY | NOT APPLICABLE | NOT APPLICABLE | Recheck active and invalidate sessions; no removal of owner history | FR-044, BR-18 |
| PERM-007 | MANAGE ACCOUNT reset other password | CONDITIONAL | DENY | PENDING | DENY | DENY | NOT APPLICABLE | NOT APPLICABLE | Handler exists ADMIN; policy conflict CF-13, inspect reset/service and approve | FR-044, NFR-03 |
| PERM-008 | VIEW product/category/supplier lookup | ALLOW | ALLOW | ALLOW | CONDITIONAL | PENDING | NOT APPLICABLE | NOT APPLICABLE | Cashier only fields necessary for checkout; do not expose cost/PII | FR-001, FR-013, FR-023, FR-024 |
| PERM-009 | CREATE product/category | ALLOW | DENY | ALLOW | DENY | PENDING | DENY | DENY | Validated identity; STOCK_CREW draft possibility pending | FR-001, BR-18 |
| PERM-010 | UPDATE product/category | ALLOW | DENY | CONDITIONAL | DENY | PENDING | DENY | DENY | Audit, deactivate not delete history; approved scope | FR-001, FR-010 |
| PERM-011 | CREATE/UPDATE barcode identity | ALLOW | DENY | CONDITIONAL | DENY | PENDING | DENY | DENY | Unique barcode; unit/variant gate | FR-004, FR-023, BR-02 |
| PERM-012 | CREATE/UPDATE unit/variant/package | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | BIZ-01–03 and role permission | FR-002, FR-005, FR-007 |
| PERM-013 | VIEW purchase cost/HPP | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | CONDITIONAL | CONDITIONAL | HPP SOP, dataset scope Manager/Owner aggregates | FR-015, FR-052, BR-04 |
| PERM-014 | CREATE pricing proposal | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Proposal only; BIZ-04–06 | FR-008, FR-009 |
| PERM-015 | APPROVE price change | CONDITIONAL | DENY | PENDING | DENY | DENY | DENY | DENY | Admin review; approval threshold/separation pending | FR-010, BR-05 |
| PERM-016 | UPDATE effective selling price | ALLOW | DENY | CONDITIONAL | DENY | DENY | DENY | DENY | Baseline ADMIN direct audited update; target approved version and policy, no auto update | FR-010, BR-05 |
| PERM-017 | CREATE/UPDATE discount policy | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | BIZ-07 | FR-011, FR-012, BR-07 |
| PERM-018 | APPLY discount at checkout | NOT APPLICABLE | NOT APPLICABLE | DENY | PENDING | DENY | DENY | DENY | Owner checkout, allowlist/limit/approval pending | FR-011, FR-012, BR-07 |
| PERM-019 | APPROVE discount exception | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Approval path and limit pending | FR-011, FR-012, BR-07 |
| PERM-020 | CREATE/UPDATE supplier and product link | ALLOW | DENY | ALLOW | DENY | PENDING | DENY | DENY | Supplier stable ID; no duplicate products | FR-013 |
| PERM-021 | VIEW supplier price history/offers | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | CONDITIONAL | CONDITIONAL | Only approved data, Owner aggregate | FR-015, FR-054 |
| PERM-022 | CREATE receipt draft | ALLOW | DENY | CONDITIONAL | PENDING | PENDING | DENY | DENY | Cashier help and crew rights pending; draft no stock mutation | FR-014, FR-055, BR-08 |
| PERM-023 | UPDATE receipt draft | ALLOW | DENY | CONDITIONAL | PENDING | PENDING | DENY | DENY | Own or assigned draft, version check; approved changes invalidate approval | FR-014, BR-08 |
| PERM-024 | CANCEL receipt draft | CONDITIONAL | DENY | CONDITIONAL | PENDING | PENDING | DENY | DENY | Before commit only, no stock movement | FR-014, BR-08 |
| PERM-025 | APPROVE receipt | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Approver scope, separation and threshold pending | FR-014, BR-08 |
| PERM-026 | COMMIT receipt | ALLOW | DENY | CONDITIONAL | PENDING | PENDING | DENY | DENY | Existing ADMIN only; target approval per SOP, idempotent | FR-014, NFR-02, BR-08 |
| PERM-027 | VIEW receipt history | CONDITIONAL | DENY | ALLOW | PENDING | PENDING | CONDITIONAL | CONDITIONAL | Profile field scope, Owner aggregate | FR-014, FR-015 |
| PERM-028 | CREATE/UPDATE receipt invoice metadata | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Purchase/tax separate; BIZ-10 | FR-017, BR-09 |
| PERM-029 | VIEW invoice and attachment | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | PENDING | DENY | Fiscal docs minimization, explicit grant; no owner raw attachments | FR-017, FR-018, BR-09 |
| PERM-030 | CREATE attachment | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Private path, file type/size and retention | FR-018, NFR-03 |
| PERM-031 | VIEW stock balance/movements | ALLOW | CONDITIONAL | ALLOW | CONDITIONAL | PENDING | CONDITIONAL | CONDITIONAL | Cashier checkout availability only; detailed movement restricted | FR-019, FR-024 |
| PERM-032 | CREATE stocktake session | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | BIZ-11; session and watermark | FR-020, BR-10 |
| PERM-033 | UPDATE count draft | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Own/assigned session; no ledger mutation | FR-020, BR-10 |
| PERM-034 | CANCEL stocktake draft | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Draft only, history preserved | FR-020, FR-021 |
| PERM-035 | APPROVE stocktake difference | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Approval SOP and separation pending | FR-021, BR-10 |
| PERM-036 | COMMIT stock adjustment | ALLOW | DENY | CONDITIONAL | DENY | PENDING | DENY | DENY | Existing ADMIN only; reason and before/after; crew no grant until approval | FR-022, BR-10, BR-18 |
| PERM-037 | VIEW expiry/batch | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | CONDITIONAL | CONDITIONAL | Approved batch scope, aggregate online | FR-016, FR-053 |
| PERM-038 | CREATE batch through receipt | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | PENDING | DENY | DENY | Approved batch policy; no standalone saldo edit | FR-016, BR-08 |
| PERM-039 | CREATE/open shift | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | CASHIER own; one open; modal SOP | FR-031, FR-060, BR-13 |
| PERM-040 | VIEW active shift | CONDITIONAL | CONDITIONAL | CONDITIONAL | CONDITIONAL | DENY | CONDITIONAL | CONDITIONAL | Admin summary only; cashier own; online data derived | FR-031, FR-045, BR-13 |
| PERM-041 | COMMIT close shift | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | Owner only, current shift, closing snapshot, no takeover | FR-032, BR-13 |
| PERM-042 | VIEW close preview/status | DENY | CONDITIONAL | CONDITIONAL | CONDITIONAL | DENY | CONDITIONAL | CONDITIONAL | Admin target summary only; own preview cash; no change shift | FR-032, FR-041 |
| PERM-043 | CREATE checkout draft/prepare | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | Active own shift and valid quote | FR-025, FR-033 |
| PERM-044 | CANCEL checkout draft | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | Before commit, no external unresolved/confirmed payment; otherwise reconcile | FR-025, FR-033 |
| PERM-045 | COMMIT CASH | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | Owner and active shift, valid quote/stock/cash | FR-025, NFR-02 |
| PERM-046 | COMMIT QRIS manual | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | Verified merchant success/amount, server actor/time | FR-026, BR-11 |
| PERM-047 | COMMIT EDC manual | NOT APPLICABLE | NOT APPLICABLE | DENY | PENDING | DENY | DENY | DENY | BIZ-25 SOP, no automatic bank API | FR-027, BR-11 |
| PERM-048 | COMMIT split CASH+QRIS | NOT APPLICABLE | NOT APPLICABLE | DENY | PENDING | DENY | DENY | DENY | BR-12 and approved partial failure protocol | FR-028, BR-12 |
| PERM-049 | VIEW checkout attempt status | CONDITIONAL | CONDITIONAL | PENDING | CONDITIONAL | DENY | DENY | DENY | Route ADMIN/CASHIER; owner service check required, admin lookup pending CF-05 | FR-033, BR-18 |
| PERM-050 | VIEW sale and receipt history | CONDITIONAL | CONDITIONAL | CONDITIONAL | CONDITIONAL | DENY | CONDITIONAL | CONDITIONAL | Cashier own; Admin scoped report; online approved aggregates only | FR-030, FR-049 |
| PERM-051 | PRINT customer receipt | DENY | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | Committed own sale; physical print result separate | FR-029, FR-030 |
| PERM-052 | REPRINT customer receipt | DENY | CONDITIONAL | PENDING | CONDITIONAL | DENY | DENY | DENY | Own receipt same ID; admin permission pending, no new sale | FR-030, BR-18 |
| PERM-053 | VOID committed sale | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | DENY | DENY | DEFERRED until BR-19 SOP; pending fails closed | FR-050, BR-19 |
| PERM-054 | REFUND committed payment | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | DENY | DENY | DEFERRED, external refund evidence and reversal approval | FR-050, BR-19 |
| PERM-055 | CREATE return request | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | DENY | DENY | No active flow until scope/authorization approved | FR-050, BR-19 |
| PERM-056 | VIEW member / identify member | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | CONDITIONAL | CONDITIONAL | Minimum data; cashier lookup only if scope, online aggregates | FR-034, FR-057, NFR-03 |
| PERM-057 | CREATE member | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Eligibility and ID source pending | FR-034, FR-056 |
| PERM-058 | UPDATE member/group/terms | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Versioned approved terms, no retroactive rewrite | FR-034, FR-056, BR-14 |
| PERM-059 | APPROVE member credit terms | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Limit/authority BIZ-12 | FR-035, BR-14 |
| PERM-060 | COMMIT member credit checkout | NOT APPLICABLE | NOT APPLICABLE | DENY | PENDING | DENY | DENY | DENY | Own shift, terms approved, atomic debt and sale | FR-035, BR-14 |
| PERM-061 | CREATE/COMMIT allocation grant | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Period/source and approval pending; no auto calendar grants | FR-038, FR-039, BR-15 |
| PERM-062 | APPROVE allocation adjustment | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Carry-over/reset authority pending | FR-038, FR-039, BR-15 |
| PERM-063 | COMMIT allocation checkout | NOT APPLICABLE | NOT APPLICABLE | DENY | PENDING | DENY | DENY | DENY | Own shift, authorized allocation, separate from debt | FR-038, BR-15 |
| PERM-064 | VIEW allocation/debt outstanding | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | CONDITIONAL | CONDITIONAL | Cashier necessary balance only; Manager/Owner aggregate, no raw payroll | FR-057, FR-058, FR-064, FR-065 |
| PERM-065 | COMMIT receivable settlement | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | DENY | DENY | Proof, actual method, limit overpay, idempotency; SOP | FR-036, FR-037, BR-16 |
| PERM-066 | APPROVE payroll settlement evidence | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | No calendar auto settle; BIZ-15 authority | FR-037, BR-16 |
| PERM-067 | CREATE cash movement request | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | DENY | DENY | Active shift and referential evidence; no write until approved | FR-040, FR-059, BR-17 |
| PERM-068 | APPROVE cash out / supplier payment | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Separation of duty, threshold BIZ-09 | FR-040, BR-17 |
| PERM-069 | COMMIT cash IN/OUT | NOT APPLICABLE | NOT APPLICABLE | PENDING | PENDING | DENY | DENY | DENY | Actual cash, approved object/amount, unique key; no negative sale | FR-040, FR-059, BR-17 |
| PERM-070 | VIEW cash movement/setoran | NOT APPLICABLE | CONDITIONAL | PENDING | CONDITIONAL | DENY | CONDITIONAL | CONDITIONAL | Own shift cashier, online aggregate scope only | FR-041, FR-059, FR-061 |
| PERM-071 | PRINT/REPRINT close shift snapshot | NOT APPLICABLE | CONDITIONAL | PENDING | CONDITIONAL | DENY | DENY | DENY | Format original pending, print only stored close | FR-041, BR-17 |
| PERM-072 | VIEW local dashboard | ALLOW | DENY | ALLOW | DENY | PENDING | NOT APPLICABLE | NOT APPLICABLE | Crew restricted stock dashboard, not admin finances | FR-045, FR-046 |
| PERM-073 | VIEW local reports | ALLOW | CONDITIONAL | ALLOW | CONDITIONAL | PENDING | NOT APPLICABLE | NOT APPLICABLE | Cashier own payment/history, stock crew scope pending; filtered backend | FR-049, FR-062, FR-063 |
| PERM-074 | EXPORT local Excel report | ALLOW | DENY | CONDITIONAL | DENY | DENY | DENY | DENY | ADMIN allowed only owned destination and fixed race; no production until evidence | FR-066, NFR-03 |
| PERM-075 | VIEW audit activity | CONDITIONAL | DENY | PENDING | DENY | DENY | DENY | DENY | Audit view target, redact sensitive; service log != full UI | FR-069, NFR-03 |
| PERM-076 | UPDATE store identity/logo | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Approved branding, local asset validation | FR-029, FR-067 |
| PERM-077 | UPDATE printer settings | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Validated device/config, BIZ-20 | FR-068, DM-05 |
| PERM-078 | PRINT printer test | CONDITIONAL | CONDITIONAL | CONDITIONAL | PENDING | DENY | DENY | DENY | No sale, authorized fixture and hardware; virtual default not real printer | FR-068, DM-05 |
| PERM-079 | BACKUP local create/list | ALLOW | DENY | CONDITIONAL | DENY | DENY | DENY | DENY | ADMIN, confined root, verified snapshot | NFR-06, NFR-05 |
| PERM-080 | RESTORE test copy | ALLOW | DENY | CONDITIONAL | DENY | DENY | DENY | DENY | Verify checksum/integrity, separate root; no active DB overwrite | NFR-06, DM-04 |
| PERM-081 | RESTORE operational database | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Authorized operator OS + pengelola, maintenance stop writer; no generic endpoint | NFR-06, DM-04 |
| PERM-082 | MANAGE INTEGRATION configuration | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | DENY | Explicit opt-in; environment scope CF-07/08; redacted secret | FR-047, NFR-04, NFR-05 |
| PERM-083 | MANAGE INTEGRATION run/ping | CONDITIONAL | DENY | CONDITIONAL | DENY | DENY | DENY | DENY | ADMIN approved target and namespace, no data beyond dataset | FR-047, NFR-04 |
| PERM-084 | VIEW Manager online dataset | NOT APPLICABLE | NOT APPLICABLE | NOT APPLICABLE | NOT APPLICABLE | NOT APPLICABLE | CONDITIONAL | DENY | Manager explicit share on approved detailed dataset, no raw PII default | FR-048, FR-070, FR-071 |
| PERM-085 | VIEW Owner online dataset | NOT APPLICABLE | NOT APPLICABLE | NOT APPLICABLE | NOT APPLICABLE | NOT APPLICABLE | PENDING | CONDITIONAL | Owner aggregate separate ACL; Manager access only if explicitly granted | FR-048, FR-070, FR-072 |
| PERM-086 | EXPORT online raw/detail dataset | NOT APPLICABLE | NOT APPLICABLE | DENY | DENY | DENY | DENY | DENY | No uncontrolled download; if needed review platform control/data scope | FR-048, CT-04, NFR-03 |
| PERM-087 | APPROVE remotely / remote write | NOT APPLICABLE | NOT APPLICABLE | DENY | DENY | DENY | DENY | DENY | Out of scope CT-04, BIZ-22 | CT-04, BR-18 |
| PERM-088 | MANAGE online sharing/grants | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Authorized platform owner separate control-plane; grant/revoke review | FR-048, NFR-03 |
| PERM-089 | MANAGE Telegram notification | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Optional opt-in; no secret/PII | FR-073, NFR-03 |
| PERM-090 | BACKUP encrypted Drive | NOT APPLICABLE | NOT APPLICABLE | PENDING | DENY | DENY | DENY | DENY | Optional owner-approved encryption/key/ACL | FR-074, NFR-06 |
| PERM-091 | UPDATE production/sandbox environment | NOT APPLICABLE | NOT APPLICABLE | DENY | DENY | DENY | DENY | DENY | OS/operator deployment control only; no UI bypass; sandbox REAL denied | NFR-05, CT-01 |
| PERM-092 | DELETE final sale/payment/ledger/audit | DENY | DENY | DENY | DENY | DENY | DENY | DENY | Immutable final; corrections only approved reversal/movement | BR-19, NFR-02, BR-10 |


## 5. Ownership and approval workflows

Shift and checkout ownership is persisted: CASHIER A opens/owns shift; cashier B, crew and admin cannot claim it via payload. Owner may lookup committed attempt after shift closed, but new commit blocked. Admin may view summary according to authorized read scope; no admin checkout, takeover or direct print by default. If account lost/deactivated while shift active, do not modify cashier_id; escalate BIZ-21/DEC-019, operator-approved recovery procedure. Record actor from session, not `verifiedBy`, `cashierId`, `approvedBy` client input.

Target approval model from DATABASE: draft/proposal → submitted with immutable payload hash/version → approved/rejected by authorized actor → domain commit consumes exact decision. A changed object/amount invalidates approval. Approval alone does not move inventory or cash, does not change price or mark payment; commit revalidates resource, version, current state, actor and amount under writer transaction. Default reject self-approval on sensitive operation until actual separation of duty confirmed; if SOP permits exceptions, explicit reviewed policy and audit. No remote approval initially.

| Operation | Approval input / evidence | Pending rule / failure |
| --- | --- | --- |
| Price | identity, old/new price, cost basis if relevant, reason and proposal version | Admin review; BIZ-04–06; no automatic update; changed proposal requires new approval. |
| Discount | sale/identity, nominal or percentage, limit and stacking policy | BIZ-07; no override by cashier without explicit rule. |
| Receiving | supplier, item/qty/price, documents, receipt draft version | BIZ-08/10; approval authority, cashier assistance pending. |
| Opname/correction | session, watermark, physical count, delta, reason | BIZ-11; before/after audit, recheck if stale; existing correction ADMIN only. |
| Supplier cash out | shift, actual amount, invoice/receipt ref, reason | BIZ-09/17; approver and evidence, no negative sale. |
| Member terms/allocation/settlement | member, period, approved source, limit, proof, nominal | BIZ-12–16; no default limit/carry-over/automatic date. |
| Void/refund/return | original sale and payment, external proof, approved reversal | BR-19 scope pending; no DELETE final. |
| Operational restore | backup hash/schema, stopped writer, planned downtime, reconcile/rollback | Authorized OS operator plus pengelola, not general restore API. |


## 6. Backend enforcement and frontend navigation

Pseudocode for every protected request (design, not code change):

```text
actor = authenticate(sessionToken)
if actor missing/revoked/inactive: deny 401
policy = permissionFor(actor.role, requestedOperation, environment)
if policy absent / DENY / PENDING / NOT_APPLICABLE: deny 403
resource = loadServerSide(request.resourceId)
validateOwnershipAndFieldScope(actor, resource)
validatePayloadAndBusinessPolicy(request, approvedContract)
if writes: begin writer transaction; recheck actor/resource/state/version/approval
  apply authorized operation; append audit; commit
return minimal permitted DTO
```

For retry, lookup persisted original by stable key plus owner/hash before requiring active shift; unauthorized lookup denied. Data layer methods not directly exposed to renderer; restrict IPC sender/argument, no generic FS or raw SQL. Use parameterized SQL and canonical path checks. On error return generic authorization response with request ID; no data leaks (including timing/resource existence where possible). Test HTTP directly even if UI hides button.

| Role | Menu target (count) | Guard note |
| --- | --- | --- |
| ADMIN | Dashboard, Barang, Supplier, Inventaris, Member, Keuangan, Laporan, Pengaturan (8) | Menu not proof of CRUD; sensitive action gated. |
| CASHIER | Transaksi, Riwayat, Member, Operasional, Shift (5) | Profile ganti sandi; member/operasional disabled until scope. |
| STOCK_CREW | Dashboard, Barang, Penerimaan, Inventaris (4) | Role/menu target only, no login until approval. |
| Manajer | Dashboard, Keuangan, Inventaris, Member, Laporan (5 report groups) | No desktop token; read-only approved detailed dataset. |
| Owner | Dashboard, Performa, Ringkasan (3 report groups) | Separate aggregate dataset; no raw member data. |

Existing PageId and 2 roles remain until phased migration. Recheck navigation defaultPage/isPageAllowed and AppShell with new role once approved. Frontend state disabled/hidden is usability only.

## 7. Session, data and audit controls

Session token random/digest at rest; no token in logs, URL, screenshot or exports. Role update and deactivation revoke/revalidate token atomically; restart requires login and shift remains owner. Password reset other user policy pending despite existing route; require explicit approval and negative tests (self, last admin, inactive owner, wrong role). Recovery no universal password. Audit for create/update account, login failures (security log redacted), price approval, receipt commit, stock movement, checkout, payment evidence, member grants/settlements, cash out, close, backup/restore, integration config changes and data grants. Record action, actor, object, timestamp, before/after safe fields, reason, request ID and approval ID where relevant. Do not audit full sensitive payload. Append-only; redact in view/export; retention and privacy approval.

## 8. Online access and sandbox security

Manajer/Owner grant via explicit named platform accounts/data sources; no public link, owner data source separate from detailed Manager view, filters are not authorization. Default no export of raw data; if platform cannot enforce download/reshare constraints, minimize dataset to safe aggregates or do not enable report. Test direct dataset URL and unauthorized account, account revoke, sharing/embedding/export. Integration writer credential held in backend private config/Apps Script properties, never renderer, Git, logs or sheet. Namespace binds database and target; least privilege and opt-in per environment. Target Rp0 within free quotas, no silent upgrade.

Sandbox app ID `id.kampus.pos.sandbox`, data root and config/backup/log/namespace separated; mode REAL rejected and canonical paths checked. Windows ACL test required; secret file mode 0600 not proof of Windows protection. OS operator access may bypass application DB guard, so restrict Windows accounts, media and physical device. No production data in synthetic fixtures, no deployment URL/secret in doc. Backup encrypted to Drive only when FR-074 approved.

## 9. Security test matrix

| Test ID | Negative/positive scenario | Expected (not executed) |
| --- | --- | --- |
| AUTH-01 | Valid/invalid/nonactive login offline | Only active valid account session; no account existence leakage |
| AUTH-02 | CASHIER direct POST catalog, adjustment, backup | 403; DB unchanged |
| AUTH-03 | Cashier B uses A shift/sale/attempt resource ID | Denied; no A private data |
| AUTH-04 | Logout then replay old token | 401; shift unchanged |
| AUTH-05 | Restart backend, old token, relogin owner | Old session invalid according to baseline; same shift ID |
| AUTH-06 | Deactivate/change role while token active | Permission revoked/rechecked; no unauthorized mutation |
| AUTH-07 | ADMIN open/close shift, checkout, print | Denied baseline; no transfer ownership |
| AUTH-08 | Spoof verifier/actor in QRIS payload | Server actor/time; amount mismatch rejected |
| AUTH-09 | Audit account or stock change | Actor/object/time; no password/token |
| AUTH-10 | Open shift concurrently from two accounts | One active, owner preserved |
| AUTH-V2-01 | No token on all protected endpoints | 401, no write or PII |
| AUTH-V2-02 | STOCK_CREW role input before approval; invalid role string | Deny; no schema/role escalation |
| AUTH-V2-03 | Crew uses direct checkout/cash/membership mutation | 403 even after permitted read; no DB mutation |
| AUTH-V2-04 | Pending approval, wrong actor/hash, stale draft or self approval | Deny; approval not consumed and no movement |
| AUTH-V2-05 | Duplicate approval/commit key with changed payload | Conflict; one original result |
| AUTH-V2-06 | Cashier discount above approved limit, spoofed admin | Denied or reviewed approval only |
| AUTH-V2-07 | Owner reads Manager dataset/direct URL, exports raw data | Denied; no personal detail exposure |
| AUTH-V2-08 | Manager/Owner attempt remote approve/write or local API | Denied; no public business endpoint |
| AUTH-V2-09 | Untrusted IPC sender or traversal/file link | Deny, no arbitrary filesystem access |
| AUTH-V2-10 | Sandbox path collision, env REAL, wrong namespace | Fail closed; operational data untouched |
| AUTH-V2-11 | Backup invalid/restore active path | Reject, DB untouched |
| AUTH-V2-12 | Excel workbook swapped after ownership check | Foreign file preserved; fail safely |
| AUTH-V2-13 | Role reset password attempt by nonadmin/invalid last admin operation | Denied; valid reset only after policy approved, sessions revoked |
| AUTH-V2-14 | Audit/export with token, member private or card data | Redacted; no PAN/PIN/secret |
| AUTH-V2-15 | Member wrong ID/limit; settlement evidence reuse | Deny/one original; separate ledger balances |
| AUTH-V2-16 | Cash out unauthorized, stale approval, shift closed | No new movement; audit attempt per policy |
| AUTH-V2-17 | Void/refund without approved scope | Denied without deletion or reversal |

Evidence: SHA, role/fixture, API request sanitized, status, DB before/after, audit and reviewer. Existing `backend/src/http/app.test.ts` includes login, 403, inactive accounts, rate limit and body limits; test file presence is not pass. Test own and other resource across each permitted route, session revocation and field-level projection.

## 10. Migration and pending decisions

1. Approve BIZ-21/24 and reconcile DEC-001/019; define exact STOCK_CREW scope with no implicit grants. 2. Review schema migration role CHECK and session model; copy current users and revoke sessions safely, test on sandbox/v4 copy, no broad default role. 3. Add role in backend enum, permission registry and route/service guards first; update frontend navigation after guard tests. 4. Test direct API and object scope before exposing menus. 5. Online accounts remain external dataset grants; no local migration creates Manager/Owner. 6. Rollback preserve historical actor IDs and disable new role through approved procedure, not deleting users.

Pending: role access/topology, approver and separation of duty, thresholds, reset/timeout, account recovery and takeover, invoice/attachment rights, member field scope, export and online grants, QRIS/EDC evidence, restore operational, retention, Windows ACL. All PENDING deny at runtime. CF-01, CF-05, CF-06, CF-08, CF-13 are explicit conflicts.

## 11. References


Sumber lokal dibaca kembali dari file aktual (v0.1.1):

- `PROJECT-CONTEXT.md` (SHA-256 `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f`).
- `REQUIREMENTS.md` (SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740`).
- `FEATURES.md` (SHA-256 `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d`).
- `ROADMAP.md` (SHA-256 `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170`).
- `OBSERVATION-CHECKLIST.md` (SHA-256 `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e`).
- `GAP-ANALYSIS.md` (SHA-256 `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7`).

Dokumen paket desain (versi draft): `PRD.md` v0.4.0; `DATABASE.md` v0.3.0; `ARCHITECTURE.md` v0.3.0; `TASKS.md` v0.3.0; `HANDOVER.md` v0.1.0.

- [AGENTS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).
- [README.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md).
- [docs/product/DECISIONS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).
- [docs/product/PRD.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).
- [docs/architecture/DATABASE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md).
- [docs/architecture/ARCHITECTURE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md).
- [docs/security/AUTHORIZATION.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md).
- [docs/product/TASKS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md).
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint demo; 507/507 dilaporkan, bukan tes baru.
- [backend/src/http/app.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/http/app.ts)
- [backend/src/http/app.test.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/http/app.test.ts)
- [backend/src/auth/service.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/auth/service.ts)
- [backend/src/auth/password.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/auth/password.ts)
- [backend/db/migrations/0001_core_schema.sql](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/migrations/0001_core_schema.sql)
- [frontend/src/api/types.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/api/types.ts)
- [frontend/src/app/navigation.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/src/app/navigation.ts)
- [desktop/main.cjs](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/main.cjs)
- [desktop/preload.cjs](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/preload.cjs)
- [docs/architecture/SANDBOX.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/SANDBOX.md)

GLOBAL DOCUMENTATION INSTRUCTIONS dan teks terpisah PROMPT 07–12 tidak ditemukan melalui pemeriksaan konteks; master prompt yang dilampirkan menjadi spesifikasi pengganti. ChatPRD template mengembalikan FORBIDDEN, sehingga penyusunan Markdown dilakukan langsung. HEAD diverifikasi via GitHub pada tanggal dokumen; file/simbol terpilih serta seluruh empat file migrasi yang terdaftar diperiksa; bukan audit rekursif atau runtime.

## 12. Revision History

| Versi | Tanggal / sumber | Perubahan |
| --- | --- | --- |
| 0.1.0 | Riwayat sumber | Draft lama sebagaimana disebut v0.2.0. |
| 0.2.0 | Baseline review; addendum 24 Nov 2026 | Dua role, backend guard, AUTH-01–10, BUG-207 perubahan sandi sendiri; konflik admin print/shift dicatat. |
| 0.3.0 | 3 Des 2026 | Matriks granular existing/target, tiga role desktop dan dua profil online, pending deny, approval dan negative tests. |

Versi lama tetap tersedia pada permalink commit di References; tidak dihapus atau ditimpa pada repository.
