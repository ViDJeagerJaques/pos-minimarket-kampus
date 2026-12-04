# DATABASE — SAM Mart POS


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Judul | Rancangan data SQLite target |
| Versi | 0.3.0 |
| Status | DRAFT — review internal; bukan otorisasi produksi |
| Tanggal | 2026-12-03 |
| Lokasi target | docs/architecture/DATABASE.md |
| Pengampu | David (data); Rahmat (transaksi/migrasi); Syafroni dan Naazmi review |
| Baseline sebelumnya | v0.2.1 pada commit referensi |
| Snapshot master | a30b184f8a4eedf10ba465530d3f3e62a089d5a7 |
| Sumber utama | Enam dokumen v0.1.1; master prompt 07–12 |

Keputusan koordinator, status DEC existing, persetujuan SOP pengelola, bukti kode, hasil tes, dan readiness merupakan dimensi terpisah. READY = pekerjaan dengan prasyarat terpenuhi; CONDITIONAL = desain/fixture atau bagian independen saja sampai syarat terpenuhi; BLOCKED = keputusan/kontrak/akses wajib belum tersedia; DEFERRED = di luar scope aktif. Semua tanggal target bersifat bersyarat. Tidak ada pengujian baru, migrasi, observasi, atau perubahan repository dalam penyusunan paket ini.


## 2. Existing database baseline and principles

SQLite lokal tetap sumber kebenaran operasional. Daftar direktori migrasi pada SHA master mengembalikan empat file berikut; DDL 0001 serta 0002/0003/0004 dibaca. Runner memakai checksum, backup pramigrasi dan `BEGIN IMMEDIATE`; tes migrasi mengharapkan versi 4. Ini bukan pemeriksaan database toko/PRAGMA aktual. Daftar di bawah menghitung 18 tabel core + 2 tabel aditif + 1 metadata runner = 21 tabel teridentifikasi, tidak termasuk view `stock_balances`. Rancangan target mempertahankan 21 nama tabel dan menambahkan tabel usulan secara bertahap, tidak semuanya mandatory.

| Migrasi | Perubahan existing |
| --- | --- |
| 0001_core_schema.sql | 18 tabel STRICT, view stock_balances, indeks dan constraint role/metode/shift/ledger. |
| 0002_checkout_attempt_quotes.sql | checkout_attempt_quotes: quote_json, cash_received_rp, change_rp. |
| 0003_inventory_adjustments.sql | inventory_adjustments: identity retry, movement, before/after. |
| 0004_shift_closing_variance_note.sql | ALTER TABLE shift_closings ADD variance_note nullable. |

Prinsip: foreign_keys aktif setiap koneksi, integer rupiah dan kuantitas exact, transaksi final append-only, tidak cascade delete histori, one writer transaction untuk perubahan uang/stok, audit pelaku dari sesi, rollback utuh. DDL aktual harus direview terhadap kebutuhan target, bukan mengganti migrasi immutable. Semua kolom usulan menggunakan SQLite STRICT bila kompatibel runtime, FK NO ACTION kecuali review terpisah; tipe I INTEGER, T TEXT, B BLOB; `?` nullable, selain itu NOT NULL (INTEGER PK secara efektif NN). Default hanya bila eksplisit; jangan beri nilai palsu untuk data tidak diketahui.

## 3. Existing ERD

Diagram menyederhanakan kolom tetapi kamus §4 mencantumkan relasi aktual.

```mermaid
erDiagram
 USERS ||--o{ SESSIONS : has
 USERS ||--o{ SHIFTS : owns
 CATEGORIES ||--o{ PRODUCTS : classifies
 PRODUCTS ||--o{ PRODUCT_BARCODES : identifies
 PRODUCTS ||--o{ PRODUCT_SUPPLIERS : links
 SUPPLIERS ||--o{ PRODUCT_SUPPLIERS : supplies
 SHIFTS ||--o| SHIFT_CLOSINGS : closes
 SHIFT_CLOSINGS ||--o{ SHIFT_CLOSING_TOTALS : snapshots
 SHIFTS ||--o{ CHECKOUT_ATTEMPTS : owns
 CHECKOUT_ATTEMPTS ||--o| CHECKOUT_ATTEMPT_QUOTES : snapshots
 CHECKOUT_ATTEMPTS ||--o| SALES : commits
 SALES ||--o{ SALE_ITEMS : contains
 SALES ||--o{ PAYMENTS : paid_by
 PRODUCTS ||--o{ SALE_ITEMS : references
 SUPPLIERS ||--o{ GOODS_RECEIPTS : provides
 GOODS_RECEIPTS ||--o{ RECEIPT_ITEMS : contains
 PRODUCTS ||--o{ RECEIPT_ITEMS : references
 PRODUCTS ||--o{ INVENTORY_MOVEMENTS : ledger
 SALE_ITEMS o|--o| INVENTORY_MOVEMENTS : source
 RECEIPT_ITEMS o|--o| INVENTORY_MOVEMENTS : source
 INVENTORY_MOVEMENTS ||--o| INVENTORY_ADJUSTMENTS : adjustment
 USERS ||--o{ AUDIT_LOG : acts
```

`stock_balances` adalah view agregasi delta per product, bukan tabel saldo editable. `schema_migrations` adalah metadata runner, tidak berelasi domain. Constraint source nullable bergantung kind. Cardinality SQL sales→items/payments adalah 0..N secara fisik; service wajib memastikan minimal satu item dan payment sah untuk transaksi final.

## 4. Existing data dictionary

| Tabel existing | Kolom / PK / FK (tipe dan nullability) | Constraint / validasi | Indeks existing atau usulan ditandai | Sensitivitas | Perubahan target / trace |
| --- | --- | --- | --- | --- | --- |
| users | id I PK; username T UNIQUE COLLATE NOCASE; password_hash T; role T; active I default 1; created_at_ms I | username unique; active 0/1; role ADMIN/CASHIER; time >=0 | username unique | Rahasia (hash), internal | Ubah role CHECK hanya jika STOCK_CREW disahkan; pertahankan ID/hash; FR-042, FR-043, FR-044 |
| sessions | token_digest B PK(32); user_id I FK users.id; expires_at_ms I; revoked_at_ms I? | digest length 32; expiry positif; revoke nullable | user_id | Rahasia sesi | Pertahankan; audit lifecycle dan revoke; NFR-03 |
| categories | id I PK; name T UNIQUE | nama tidak kosong | unique name | Internal | Pertahankan; FR-001 |
| suppliers | id I PK; name T | nama tidak kosong | belum indeks nama khusus pada 0001 | Internal/komersial | Pertahankan ID; active/status opsional setelah review; FR-013 |
| products | id I PK; category_id I FK categories.id; sku T UNIQUE; name T; price_rp I; active I default 1 | sku/name nonkosong; price>=0; active 0/1 | active,name; sku unique | Internal | Harga legacy dan identitas dasar dipertahankan; tambah penjualan per identity tanpa rewrite harga lama; FR-001, FR-002, FR-004 |
| product_barcodes | barcode T PK; product_id I FK products.id | barcode teks unik nonkosong | product_id | Internal | Legacy lookup; target registri barcode tunggal lintas identity, tidak dua namespace aktif; FR-004, FR-023, BR-02 |
| product_suppliers | product_id I FK products.id; supplier_id I FK suppliers.id; PK(product_id,supplier_id) | relasi N:M | PK; usulan index balik supplier_id | Komersial | Reuse; FR-013 |
| shifts | id I PK; cashier_id I FK users.id; opened_at_ms I; closed_at_ms I?; opening_cash_rp I?; UNIQUE(id,cashier_id) | one open shift via partial unique index; close>=open; cash>=0 | ux_shifts_single_open | Finansial/internal | Pertahankan owner; null modal bukan 0 otomatis; FR-031, FR-060 |
| shift_closings | shift_id I PK; close_key T UNIQUE; request_hash B; closed_by I; declared_cash_rp I?; variance_rp I?; variance_note T? (0004); FK(shift_id,closed_by)→shifts(id,cashier_id) | hash32; declared>=0; variance note bila ada trim 1–500; owner | close_key unique | Finansial | Tambah snapshot ekspektasi/formula jika SOP disahkan; FR-032, FR-061 |
| shift_closing_totals | shift_id I FK shift_closings.shift_id; method_code T; amount_rp I; PK(shift_id,method_code) | amount>=0, method nonkosong | PK | Finansial | Perlu definisi komponen noncash dan kas keluar terpisah; FR-041, BR-17 |
| checkout_attempts | attempt_key T PK; shift_id I; cashier_id I; request_hash B; prepared_at_ms I; abandoned_at_ms I?; FK(shift_id,cashier_id)→shifts(id,cashier_id) | hash32, owner, timestamp valid | shift_id,attempt_key | Finansial/internal | Pertahankan identitas; payload contract version dan pending reconcile usulan; FR-033 |
| sales | id I PK; sale_no T UNIQUE; attempt_key T UNIQUE FK checkout_attempts.attempt_key; committed_at_ms I; total_rp I | total>=0; unique attempt/sale_no | committed_at_ms,id | Finansial | Pertahankan histori; optional identity snapshot versi; FR-025, FR-028 |
| sale_items | id I PK; sale_id I FK sales.id; product_id I FK products.id; sku_snapshot T; name_snapshot T; quantity I; unit_price_rp I; line_total_rp I; UNIQUE(id,product_id) | quantity>0; line_total=quantity*unit_price; integer product; nonnegative | sale_id | Finansial | Perlu net/discount/cost/identity snapshot tambahan tanpa ubah makna gross lama; FR-003, FR-006, FR-011, FR-052 |
| payments | id I PK; sale_id I FK sales.id; method_code T; amount_rp I; evidence_ref T?; verified_by I? FK users.id; verified_at_ms I? | CASH atau QRIS_MANUAL; amount>=0; CASH verifier null; QRIS verifier+waktu NN | sale_id | Finansial/sensitif | Perlu migrasi allowlist dan kontrak banyak porsi; jangan simpan PAN/PIN; FR-027, FR-028, FR-035, FR-038 |
| goods_receipts | id I PK; receipt_key T UNIQUE; request_hash B; supplier_id I FK suppliers.id; received_by I FK users.id; committed_at_ms I; supplier_ref T? | key unik/hash32/time valid | supplier_id,committed_at_ms,id | Komersial | Reuse; tambahkan referensi draft/approval dan dokumen secara aditif; FR-014 |
| receipt_items | id I PK; receipt_id I FK goods_receipts.id; product_id I FK products.id; quantity I; UNIQUE(id,product_id) | qty>0 | receipt_id | Komersial | Tambah cost snapshot nullable legacy dan unit snapshot; FR-015, FR-016 |
| inventory_movements | id I PK; product_id I FK products.id; kind T; delta I; sale_item_id I? UNIQUE; receipt_item_id I? UNIQUE; opening_batch_ref T?; adjustment_reason T?; actor_id I FK users.id; created_at_ms I; composite FK sale_item/product dan receipt_item/product | kind OPENING/SALE/RECEIPT/ADJUSTMENT; sumber mutually exclusive; opening per product; delta sign dan reason valid | product_id,id; unique opening | Internal/komersial | Paket multi-komponen/batch memerlukan sumber komponen baru dan CHECK/FK terreview; FR-006, FR-019 |
| audit_log | id I PK; actor_id I FK users.id; action T; entity_type T; entity_id T; details T?; created_at_ms I | actor/time; redaksi detail | entity_type,entity_id,id | Sensitif | Append-only; jangan menyimpan token/hash/PII berlebih; FR-069, NFR-03 |
| checkout_attempt_quotes | attempt_key T PK FK checkout_attempts.attempt_key; quote_json T; cash_received_rp I?; change_rp I? | cash/change nullable atau >=0 | PK | Finansial | 0002; snapshot quote dengan contract_version dan porsi usulan; FR-025, FR-028, FR-033 |
| inventory_adjustments | adjustment_key T PK; request_hash B; movement_id I UNIQUE FK inventory_movements.id; previous_on_hand I; on_hand I | key trim 1–128, hash32; saldo 0..MAX_SAFE_INTEGER; beda | movement_id unique | Internal | 0003; reuse correction; jangan mengganti opname dengan adjustment; FR-022 |
| schema_migrations | version I PK; name T; checksum T; applied_at_ms I (runner) | metadata immutable; checksum diverifikasi runner; verifikasi detail tipe/constraint sebelum migration SQL baru | PK version | Internal | Pertahankan; NFR-06, DM-04 |


## 5. Target domain model and ERD

Target terdiri dari 55 tabel logis kandidat: 21 existing dipertahankan (sebagian perlu perubahan) + 34 entitas baru usulan. Jumlah tidak termasuk view, manifest backup di filesystem, atau konfigurasi eksternal. Bukan jumlah tabel produksi; scope dipilih per fase dan tidak ada migrasi dijalankan. Nama final, representasi kolom dan indeks tunduk pada review API, migrasi, dan SOP.

### Identity, katalog dan harga

```mermaid
erDiagram
 PRODUCTS ||--o{ SALE_IDENTITIES : offers
 SALE_IDENTITIES ||--o{ IDENTITY_BARCODES : identified_by
 SALE_IDENTITIES ||--o{ PACKAGE_COMPONENTS : composed_of
 PRODUCTS ||--o{ PACKAGE_COMPONENTS : component
 SALE_IDENTITIES ||--o{ IDENTITY_PRICES : versioned
 SALE_IDENTITIES ||--o{ PRICING_PROPOSALS : proposes
 SALE_IDENTITIES o|--o{ DISCOUNT_POLICIES : eligible
 APPROVALS o|--o{ PRICING_PROPOSALS : authorizes
 APPROVALS o|--o{ IDENTITY_PRICES : authorizes
 APPROVALS ||--o{ DISCOUNT_POLICIES : authorizes
```

### Supplier, faktur dan persediaan

```mermaid
erDiagram
 SUPPLIERS ||--o{ SUPPLIER_OFFERS : quotes
 SALE_IDENTITIES ||--o{ SUPPLIER_OFFERS : priced_as
 SUPPLIERS ||--o{ RECEIPT_DRAFTS : source
 APPROVALS o|--o{ RECEIPT_DRAFTS : authorizes
 RECEIPT_DRAFTS o|--o| GOODS_RECEIPTS : commits
 GOODS_RECEIPTS ||--o{ RECEIPT_DOCUMENTS : documents
 RECEIPT_DOCUMENTS ||--o{ DOCUMENT_ATTACHMENTS : has
 PRODUCTS ||--o{ INVENTORY_BATCHES : tracks
 RECEIPT_ITEMS o|--o{ INVENTORY_BATCHES : supplies
 INVENTORY_MOVEMENTS ||--o{ MOVEMENT_BATCH_ALLOCATIONS : allocates
 INVENTORY_BATCHES ||--o{ MOVEMENT_BATCH_ALLOCATIONS : allocated
 STOCKTAKE_SESSIONS ||--o{ STOCKTAKE_COUNTS : counts
 PRODUCTS ||--o{ STOCKTAKE_COUNTS : counted
 INVENTORY_BATCHES o|--o{ STOCKTAKE_COUNTS : counted_lot
 INVENTORY_ADJUSTMENTS o|--o| STOCKTAKE_COUNTS : reconciles
```

### Checkout, komponen stok dan pembayaran

```mermaid
erDiagram
 CHECKOUT_ATTEMPTS ||--o{ EXTERNAL_PAYMENT_CLAIMS : observes
 CHECKOUT_ATTEMPTS ||--o| SALES : commits
 SALES ||--o{ SALE_ITEMS : contains
 SALE_IDENTITIES o|--o{ SALE_ITEMS : sold_as
 SALE_ITEMS ||--o{ SALE_STOCK_COMPONENTS : consumes
 PRODUCTS ||--o{ SALE_STOCK_COMPONENTS : component
 INVENTORY_MOVEMENTS ||--o| SALE_STOCK_COMPONENTS : movement
 SALES ||--o{ PAYMENTS : allocations
 SALE_ITEMS ||--o| COST_SNAPSHOTS : cost
```

### Membership, alokasi dan piutang

```mermaid
erDiagram
 MEMBER_GROUPS o|--o{ MEMBERS : categorizes
 MEMBERS ||--o{ MEMBER_CREDIT_TERMS : terms
 MEMBERS ||--o{ MEMBER_SALE_LINKS : purchases
 SALES ||--o| MEMBER_SALE_LINKS : identifies
 MEMBERS ||--o{ ALLOCATION_PERIODS : allocated
 ALLOCATION_PERIODS ||--o{ ALLOCATION_ENTRIES : ledger
 PAYMENTS o|--o| ALLOCATION_ENTRIES : usage
 MEMBERS ||--o{ MEMBER_RECEIVABLES : owes
 PAYMENTS ||--o| MEMBER_RECEIVABLES : credit
 MEMBERS ||--o{ RECEIVABLE_SETTLEMENTS : settles
 RECEIVABLE_SETTLEMENTS ||--o{ RECEIVABLE_SETTLEMENT_ITEMS : apportions
 MEMBER_RECEIVABLES ||--o{ RECEIVABLE_SETTLEMENT_ITEMS : reduces
```

### Shift, kas dan kontrol

```mermaid
erDiagram
 SHIFTS ||--o{ CASH_MOVEMENTS : owns
 APPROVALS o|--o{ CASH_MOVEMENTS : approves
 RECEIVABLE_SETTLEMENTS o|--o| CASH_MOVEMENTS : actual_cash
 CASH_MOVEMENTS ||--o{ SUPPLIER_PAYMENT_LINKS : applies
 RECEIPT_DOCUMENTS ||--o{ SUPPLIER_PAYMENT_LINKS : pays
 SHIFTS ||--o| SHIFT_CLOSINGS : freezes
 SHIFT_CLOSINGS ||--o{ SHIFT_CLOSING_TOTALS : summarizes
 USERS ||--o{ APPROVALS : requests
 USERS o|--o{ APPROVALS : decides
 USERS ||--o{ STORE_SETTINGS_VERSIONS : changes
 MIGRATION_BATCHES ||--o{ MIGRATION_ROW_MAP : maps
```

Sync outbox dan notifikasi menggunakan source_ref/event_key stabil dari domain, bukan foreign key polymorphic yang dipercaya dari client. Worker memvalidasi reference terhadap event committed. Backup berupa snapshot SQLite + manifest/sidecar yang diotorisasi, bukan tabel backup wajib.

## 6. Proposed data dictionary

| Entitas usulan | Kolom / PK / FK | Constraint / index / validasi | Sensitivitas | Requirement |
| --- | --- | --- | --- | --- |
| sale_identities | Master | id I PK; product_id I FK products.id; kind T; code T UNIQUE; label T; base_num I?; base_den I?; active I; version I | BASE/UNIT/VARIANT/PACKAGE; BASE 1/1; rational positive and reduced when applicable; package components separate; index(product_id,active) | Internal | FR-002, FR-003, FR-004, FR-005, FR-007, BR-01, BR-03 |
| identity_barcodes | Master | barcode T PK; identity_id I FK sale_identities.id | single active registry; migrate legacy product_barcodes preserving leading zero; no ambiguous fallback; index(identity_id) | Internal | FR-004, FR-023, BR-02 |
| package_components | Master | package_identity_id I FK sale_identities.id; component_product_id I FK products.id; composition_version I; qty_base I; PK(package_identity_id,composition_version,component_product_id) | qty>0; package kind only; no nested/cyclic package initially unless approved; unique version | Internal | FR-005, FR-006, BR-03 |
| identity_prices | Master | id I PK; identity_id I FK sale_identities.id; price_rp I; effective_at_ms I; changed_by I FK users.id; reason T; approval_id I? FK approvals.id | nonnegative, immutable versions; unique(identity_id,effective_at_ms,id) concept; active price resolved by ordering; index(identity_id,effective_at_ms) | Komersial | FR-004, FR-007, FR-010, BR-05 |
| pricing_proposals | Master | id I PK; identity_id I FK sale_identities.id; proposed_rp I; cost_basis_rp I?; policy_ref T?; state T; requested_by I FK users.id; approval_id I? FK approvals.id; created_at_ms I | draft/simulation cannot set price; version/hash checked approval; index(identity_id,state) | Komersial | FR-008, FR-009, FR-010, BR-04, BR-05, BR-06 |
| discount_policies | Master | id I PK; identity_id I? FK sale_identities.id; kind T; amount_rp I?; rate_bps I?; valid_from_ms I; valid_until_ms I?; approval_id I FK approvals.id; version I | exactly one nominal/rate; 0..10000 bps candidate; limit/stacking per SOP, total not negative; index(identity_id,valid_from_ms) | Komersial | FR-011, FR-012, BR-07 |
| supplier_offers | Supply | id I PK; supplier_id I FK suppliers.id; identity_id I FK sale_identities.id; quoted_rp I; observed_at_ms I; reference T? | nonnegative; compare same unit/time, never actual HPP; index(identity_id,supplier_id,observed_at_ms) | Komersial | FR-054, FR-013, BR-04 |
| receipt_documents | Supply | id I PK; receipt_id I FK goods_receipts.id; kind T; reference T; document_date T?; created_by I FK users.id; created_at_ms I | PURCHASE_INVOICE/TAX_INVOICE separated; unique supplier/ref policy pending; index(receipt_id,kind) | Sensitif fiskal | FR-017, BR-09 |
| document_attachments | Supply | id I PK; document_id I FK receipt_documents.id; relative_path T UNIQUE; content_sha256 B; mime T; size_bytes I; created_by I FK users.id | allowlist JPEG/PNG/PDF candidate, no executable; canonical private path, max size/retention pending; hash32; index(document_id) | Sensitif fiskal | FR-018, NFR-03 |
| receipt_drafts | Supply | id I PK; supplier_id I FK suppliers.id; created_by I FK users.id; version I; payload_json T; state T; approval_id I? FK approvals.id; committed_receipt_id I? UNIQUE FK goods_receipts.id | state DRAFT/SUBMITTED/APPROVED/REJECTED/COMMITTED/CANCELLED; immutable approved hash; validated payload; index(state) | Komersial | FR-014, FR-055, BR-08, BR-09 |
| inventory_batches | Inventory | id I PK; product_id I FK products.id; receipt_item_id I? FK receipt_items.id; lot_code T?; expiry_date T?; created_at_ms I | date valid ISO YYYY-MM-DD if available; opening batch requires explicit source; batch identity and expiry policy pending; index(product_id,expiry_date) | Internal | FR-016, FR-053 |
| movement_batch_allocations | Inventory | movement_id I FK inventory_movements.id; batch_id I FK inventory_batches.id; delta_base I; PK(movement_id,batch_id) | same product; sum delta exact when batch-tracked; nonnegative per batch under SOP; index(batch_id) | Internal | FR-016, FR-019, FR-053 |
| stocktake_sessions | Inventory | id I PK; started_by I FK users.id; started_at_ms I; state T; ledger_watermark I; version I; approval_id I? FK approvals.id; closed_at_ms I? | no stock mutation at count; freeze/rebase SOP pending; index(state,started_at_ms) | Internal | FR-020, FR-021, BR-10 |
| stocktake_counts | Inventory | id I PK; session_id I FK stocktake_sessions.id; product_id I FK products.id; batch_id I? FK inventory_batches.id; expected_base I; counted_base I; counted_by I FK users.id; counted_at_ms I; adjustment_key T? UNIQUE FK inventory_adjustments.adjustment_key | quantity>=0; unique scope product/batch via partial indexes for NULL; stale watermark requires review | Internal | FR-020, FR-021, FR-022, BR-10 |
| sale_stock_components | Sales | id I PK; sale_item_id I FK sale_items.id; component_product_id I FK products.id; qty_base I; identity_version I; movement_id I UNIQUE FK inventory_movements.id | qty>0; unique item/component/version; movement product equals component; preserve original item ref and source kind | Finansial | FR-003, FR-006, FR-007, NFR-02 |
| external_payment_claims | Sales | id I PK; attempt_key T FK checkout_attempts.attempt_key; method T; planned_rp I; state T; evidence_ref T?; observed_rp I?; observed_by I? FK users.id; observed_at_ms I?; resolved_by I? FK users.id; resolution_ref T? | QRIS_MANUAL/EDC_MANUAL only; state PREPARED/UNKNOWN/CONFIRMED/RECONCILE/RESOLVED; no card number; unique(attempt_key,method); evidence uniqueness depends on provider reference reliability; index(state) | Finansial/sensitif | FR-026, FR-027, FR-028, FR-033, BR-11, BR-12 |
| member_groups | Member | id I PK; code T UNIQUE; name T; active I | category terms validated; no assumptions dosen/karyawan required | Internal | FR-056 |
| members | Member | id I PK; member_code T UNIQUE; group_id I? FK member_groups.id; display_name T; active I; external_ref T? | minimal data; no payroll details beyond approved ref; index(group_id,active) | PII | FR-034, FR-056 |
| member_credit_terms | Member | id I PK; member_id I FK members.id; limit_rp I; effective_from_ms I; effective_to_ms I?; due_rule_ref T; approval_id I FK approvals.id | limit>=0, no overlapping active version; no default limit; index(member_id,effective_from_ms) | PII/finansial | BR-14, FR-034, FR-035 |
| member_sale_links | Member | sale_id I PK FK sales.id; member_id I FK members.id; terms_id I? FK member_credit_terms.id | nonmember no row; no implicit allocation; index(member_id,sale_id) | PII/finansial | FR-034, FR-035, FR-038, FR-057 |
| allocation_periods | Member | id I PK; member_id I FK members.id; period_key T; policy_ref T; start_ms I; end_ms I; approval_id I FK approvals.id | UNIQUE(member_id,period_key); no automatic carry-over/reset; interval nonoverlap; index(member_id,start_ms) | PII/finansial | FR-038, FR-039, BR-15 |
| allocation_entries | Member | id I PK; period_id I FK allocation_periods.id; event_key T UNIQUE; kind T; delta_rp I; payment_id I? UNIQUE FK payments.id; source_ref T?; actor_id I FK users.id; created_at_ms I; approval_id I? FK approvals.id | GRANT/USE/ADJUST/REVERSAL; use negative; no overdraft without authorized policy; index(period_id,id) | PII/finansial | FR-038, FR-039, FR-064, BR-15 |
| member_receivables | Member | id I PK; member_id I FK members.id; payment_id I UNIQUE FK payments.id; principal_rp I; due_at_ms I?; terms_id I FK member_credit_terms.id | principal>0, due policy approved; index(member_id,due_at_ms) | PII/finansial | FR-035, FR-058, BR-14 |
| receivable_settlements | Member | id I PK; settlement_key T UNIQUE; member_id I FK members.id; amount_rp I; method T; evidence_ref T; actor_id I FK users.id; settled_at_ms I; approval_id I? FK approvals.id | positive; no calendar-only settlement; actual method; idempotent, overpayment SOP; index(member_id,settled_at_ms) | PII/finansial | FR-036, FR-037, BR-16 |
| receivable_settlement_items | Member | settlement_id I FK receivable_settlements.id; receivable_id I FK member_receivables.id; amount_rp I; PK(settlement_id,receivable_id) | positive; sum items=settlement total; member matches; outstanding=principal minus valid applied; index(receivable_id) | PII/finansial | FR-036, FR-058, FR-065 |
| approvals | Control | id I PK; operation T; object_type T; object_ref T; payload_hash B; requested_by I FK users.id; requested_at_ms I; state T; decided_by I? FK users.id; decided_at_ms I?; reason T? | PENDING/APPROVED/REJECTED/CANCELLED/CONSUMED; role and separation of duty per SOP; hash32, immutable decision, unique consumption by domain; index(object_type,object_ref,state) | Sensitif | FR-010, FR-021, FR-040, BR-07, BR-08, BR-10, BR-18 |
| cash_movements | Finance | id I PK; shift_id I FK shifts.id; event_key T UNIQUE; direction T; amount_rp I; category T; actor_id I FK users.id; occurred_at_ms I; reason T; approval_id I? FK approvals.id; settlement_id I? UNIQUE FK receivable_settlements.id | IN/OUT; actual cash only; >0; not cash sales duplicated; shift open and approval per SOP; index(shift_id,id) | Finansial | FR-040, FR-059, BR-17 |
| supplier_payment_links | Finance | movement_id I FK cash_movements.id; receipt_document_id I FK receipt_documents.id; applied_rp I; PK(movement_id,receipt_document_id) | cash out only; sum applied <= movement; payable/remainder rules pending; index(receipt_document_id) | Finansial | FR-040, BR-17, BR-09 |
| cost_snapshots | Finance | sale_item_id I PK FK sale_items.id; cost_total_rp I?; policy_ref T?; calculated_at_ms I; source_version T? | NULL when unknown, never default zero; immutable once validated; recomputation policy pending; no WAC final | Komersial | FR-052, BR-04, BR-06 |
| store_settings_versions | Control | id I PK; name T; tagline T?; logo_relative_path T?; effective_at_ms I; changed_by I FK users.id; approval_ref T? | asset local validated; effective version; index(effective_at_ms) | Internal | FR-029, FR-067 |
| notifications | Control | id I PK; event_key T UNIQUE; kind T; object_ref T; created_at_ms I; read_at_ms I?; acknowledged_by I? FK users.id | no automatic price/stock changes; recipient permissions in service; index(kind,read_at_ms) | Internal | FR-009, FR-053, FR-073 |
| sync_outbox | Sync | id I PK; event_id T UNIQUE; dataset T; schema_version I; namespace T; source_ref T; payload_hash B; payload_json T; state T; attempt_count I; next_retry_ms I?; acked_at_ms I?; error_code T? | no secret; state QUEUED/SENDING/ACKED/QUARANTINED; scoped dataset, idempotent ack; index(state,next_retry_ms) | Minimal financial | FR-047, NFR-04, NFR-05 |
| migration_batches | Control | id I PK; batch_key T UNIQUE; source_hash B; mapping_version T; state T; created_at_ms I; created_by I FK users.id; reconciliation_ref T? | staging only; no automatic posting before approval; no raw PII in logs; index(state) | Sensitif | DM-01, DM-02, DM-03, DM-04 |
| migration_row_map | Control | batch_id I FK migration_batches.id; source_entity T; source_id T; target_entity T; target_id T?; row_hash B; state T; PK(batch_id,source_entity,source_id) | duplicate/missing mismatch quarantine; idempotency scoped batch/source; target reference resolved by service, not generic unchecked FK | Sensitif | DM-02, DM-03, DM-04 |


## 7. Change register for existing entities

| Tabel | Usulan perubahan (bukan SQL final) | Alasan dan kompatibilitas |
| --- | --- | --- |
| users | Rebuild CHECK role bila persetujuan STOCK_CREW; copy ID/hash/active, revoke affected sessions | Schema 0001 dua role; jangan memperluas hak hanya karena migrasi. |
| products / product_barcodes | Backfill BASE identity per produk; pindahkan barcode ke registri tunggal dengan mapping; legacy tetap read-only atau compatibility view setelah cutover | Cegah barcode ganda antar tabel; harga legacy kompatibel sampai transisi. |
| sale_items | Tambah identity_id?, identity_label_snapshot?, conversion_snapshot?, discount_rp?, net_line_total_rp?, pricing_policy_ref?, store settings snapshot reference pada sale. Legacy gross line_total tetap, net legacy= gross bila tanpa diskon | 0001 CHECK gross; laporan/checkout/print v2 baca net yang didefinisikan. Snapshot tidak berubah saat harga berubah. |
| receipt_items | Tambah unit/qty_base snapshot dan purchase_unit_cost_rp?, purchase_total_rp?, tax_policy_ref?; null untuk legacy biaya tak diketahui | Jangan isi HPP dari harga jual atau penawaran termurah. |
| payments | Rebuild CHECK allowlist dan verifier per metode ketika EDC/kredit/alokasi masuk scope; cash received/change per payment atau snapshot quote versi baru; unique(sale_id,method_code) kandidat awal | Metode baru tidak boleh lolos schema/API lama. Split hanya CASH+QRIS; sum applied=total; legacy row tetap asli. |
| inventory_movements | Pertahankan semua legacy source; untuk v2 usulkan kind SALE_COMPONENT dengan delta negatif dan reference melalui sale_stock_components (movement inserted bersama component); update CHECK/FK via rebuild setelah review. Alternatif lebih disukai jika constraint sumber dapat diikat dengan FK nullable baru, tanpa circular insert. | Existing composite FK sale_item/product dan UNIQUE sale_item_id tidak cocok paket banyak produk. Jangan menggandakan movement atau merusak ledger historis. Service dan rekonsiliasi wajib memastikan satu movement per komponen. |
| shift_closings | Tambah expected_cash_rp?, formula_version?, store snapshot?, closing totals component definitions; simpan nilai final dan variance_note | Rumus tidak ditetapkan sebelum BIZ-17; legacy closing tetap utuh. |
| checkout_attempt_quotes | Contract version, payment plan/hash canonical; external claims terpisah dari quote | Perubahan payload harga/metode memerlukan hash baru; jangan ubah attempt yang sudah dibayar/committed. |
| sales | Tambah settings_version_id? FK, sale_contract_version kandidat dan metadata reversal hanya jika SOP | Nonmember no link; final tidak dihapus. |


## 8. Money, quantity, history and integrity

Rupiah disimpan INTEGER tanpa float; validate safe integer pada boundary JS (`Number.isSafeInteger`) dan overflow sebelum perkalian/penjumlahan; jika kebutuhan di luar rentang, review BigInt/serialization. Persentase kandidat basis point integer; formula dan rounding harus punya versi serta SOP, termasuk pajak. Markup = (harga jual − biaya)/biaya; margin = (harga jual − biaya)/harga jual, penyebut positif. Ilustrasi 11% dan 20% bukan kebijakan; HPP WAC belum dipilih. Harga beli unknown tidak sama dengan 0. Unit conversion rational num/den diusulkan; hasil qty dasar harus exact atau rounding yang disahkan; jangan gunakan float. Kuantitas fractional/scale pending BIZ-01, jangan aktifkan asumsi 1 dus = n. Paket komponen versi, varian dan satuan berbeda; penawaran supplier bukan cost actual.

Timestamp integer UTC epoch ms; zona filter setengah terbuka [start,end) sesuai SOP, tanggal expiry sebagai tanggal lokal tervalidasi, jangan pakai waktu untuk urutan commit. Gunakan snapshot SKU/nama/unit/rasio/harga/diskon/cost policy untuk histori; jangan recalculasi transaksi lama dari master baru. Data legacy yang tidak punya biaya, member, atau unit ditandai unknown; backfill BASE hanya jika identitas dapat dipastikan.

| Invariant | Enforcement | Uji minimum |
| --- | --- | --- |
| DB-INV-01 | FK aktif + CHECK + immutable final domain service; validasi hasil lintas tabel | FK salah, actor salah, update final ditolak |
| DB-INV-02 | Unique attempt dan request hash; lookup owner sebelum status shift baru | double click, concurrent retry, restart |
| DB-INV-03 | sum applied payment=total sale; sum net lines=total; total nonnegatif | mismatch/split over/under → rollback |
| DB-INV-04 | Saldo ledger tidak negatif pada baseline konservatif; policy baru menunggu SOP | stok kurang, paket komponen kurang, transaksi serial |
| DB-INV-05 | Unique satu shift open; close vs sale writer serialized | dua open, logout, close-race |
| DB-INV-06 | Koreksi alasan, before/after, actor; hanya ADMIN baseline | cashier/crew tanpa izin ditolak, retry tidak ganda |
| DB-INV-07 | QRIS/EDC verifikasi manusia, actor/waktu server; eksternal tidak atomik | nominal salah/pending, crash setelah eksternal |
| DB-INV-08 | Backup integrity check + checksum + restore test copy | valid/rusak/tujuan tidak sah |
| DB-INV-09 | Saldo alokasi dan piutang dihitung ledger terpisah, member/limit dicek saat write | credit tidak debit allocation, overpay, duplicate evidence |
| DB-INV-10 | Kas keluar actual cash dan settlement terhubung tanpa double count | supplier cash, noncash, closing reconciliation |
| DB-INV-11 | Satu event outbox per sumber/dataset/version; ack hash/namespace tepat | offline/restart/quarantine, namespace mismatch |


## 9. Transaction boundaries, concurrency and idempotency

| Operasi | Isi write transaction / invariant | Di luar transaksi |
| --- | --- | --- |
| Master/price | Validasi owner/approval/version, append price + audit; tidak ubah sale final | Preview simulasi; penerimaan notifikasi setelah commit |
| Receiving | receiptKey/hash, supplier/qty, receipt/items + movements + cost/batch bila scope + audit | Foto/PDF staging; finalisasi attachment aman/cleanup orphan; bukan pembayaran supplier otomatis |
| Checkout | Lookup existing result dengan owner & hash; validasi shift/harga/stock/payment; write sale + items + payments + movements + member entries + audit + outbox jika schema baru; commit satu kali | Pembayaran eksternal dan print tidak di dalam transaksi SQLite; status bukti disimpan sebelum commit sebagai claim, rekonsiliasi jika gagal |
| Stocktake | Simpan hitung sebagai draft; approval memeriksa snapshot hash; saat apply validasi watermark/current balance dan write correction + link + audit | Fisik counting; SOP freeze/rebase pending |
| Settlement | settlementKey dan bukti, member/cap/outstanding, item allocations + actual cash movement bila ada + audit | Bukti gaji/transfer eksternal harus sudah dikonfirmasi; tidak auto by date |
| Cash out | Approval payload exact, shift open, unique event; cash movement + supplier links + audit | Uang fisik diserahkan sesuai SOP; tidak klaim atomic dengan kas fisik |
| Shift closing | BEGIN IMMEDIATE, owner, check pending ambiguity, re-read committed totals, snapshot formula version, insert closing and mark closed; same closeKey/hash returns result | Print, deposit physical dan reconciliation external terpisah |
| Sync | Outbox state/ack update transaksi pendek; reconcile committed sources on startup | HTTP ke Sheets di luar writer; exponential backoff capped, permanent rejection quarantine; never wait checkout |

SQLite single writer dengan `BEGIN IMMEDIATE`, transaksi sesingkat mungkin; jangan menunggu jaringan, printer atau approval manusia saat lock. Uji SQLITE_BUSY dan retry bounded; jika outcome tidak diketahui lookup idempotent. Kunci yang sama dengan payload berbeda → conflict; actor/ownership dari sesi, hash server canonical versi. Perubahan quote sebelum pembayaran dapat menghasilkan attempt baru setelah abandon sah; setelah external confirmed/unknown tidak boleh abandon tanpa resolusi.

## 10. Migration strategy and recovery

1. Inventarisasi aktual schema_migrations, `PRAGMA user_version`, foreign_keys dan integrity_check pada copy terotorisasi; bandingkan checksum 0001–0004. Tidak menyimpulkan DB toko versi 4 dari tes.
2. Review BIZ/DEC dan kontrak API per irisan; backup pramigrasi konsisten beserta identitas config/queue, checksum, jumlah tabel dan total uang/stok.
3. Aditif: buat tabel master baru, nullable fields dan backfill BASE dari identitas legacy; dry-run mapping, barcodes leading zero, unknown cost; quarantine konflik.
4. Untuk CHECK/PK/FK yang perlu rebuild, buat tabel baru di transaksi migrasi yang direview, copy kolom eksplisit, verify row counts, totals, FK dan histori; rename sesuai prosedur SQLite aman; tidak menonaktifkan constraint tanpa strategi verifikasi. Jangan edit 0001–0004.
5. Aktivasi versi kontrak dan fitur hanya setelah kompatibilitas UI/backend/print/report/restore diuji; migrasi dan enable flag dipisahkan. Satu sumber barcode aktif, tidak dual-write tanpa kontrol.
6. Import Ritelteam melalui staging dan row map: izin, source hash, data dictionary, mapping barcode/satuan/supplier/harga/member/receivable, validation report; duplicate key, missing FK, unknown qty/price dipisahkan; opening stock dan saldo awal hanya sekali setelah reconciliation. Histori lama opsional read-only terpisah jika scope; jangan replay sebagai sale aktif.
7. Rehearsal salinan, restart, integrity_check, foreign_key_check, compare row counts/SUM sales/payments/movements dan alokasi/piutang; approval pengelola dan laporan selisih. Jika gagal, hentikan writer, preserve DB gagal dan bukti, restore snapshot kompatibel dengan binary lama sesuai runbook. Jangan downgrade user_version manual atau hapus queue untuk mengatasi mismatch.
8. Cutover hanya setelah GO; jika transaksi produksi sudah berlangsung, rollback harus memperhitungkan transaksi baru (ekspor/reconcile terotorisasi), bukan restore buta. Tentukan RPO/RTO, downtime, retensi dan media dengan pengelola.

## 11. Indexing, data protection and sync

Indeks existing tercantum §4; tambahkan indeks target sesuai query yang benar-benar dipakai (EXPLAIN QUERY PLAN dan fixture volume). Hindari N+1 dan indeks berlebih pada writer. Gunakan keyset/pagination untuk ledger besar, filter half-open timestamp; query snapshot konsisten. Audit actor dan object ref; redaksi data member, secret, bukti kartu. Backup dan attachment privat di root data; Windows ACL wajib diuji. File backup termasuk DB konsisten, manifest hash, versi, identitas database, schema; config/queue/ack dan attachment perlu kebijakan pemulihan terpisah, bukan diasumsikan tercakup. Enkripsi cloud sebelum upload hanya FR-074 jika disetujui; kunci di luar backup dan spreadsheet.

Existing Sheets menggunakan queue JSON/ack NDJSON dan config namespace/target per DB (GAP E19–E21/E44); target `sync_outbox` merupakan usulan penguatan atomisitas, bukan penggantian langsung. Rekonsiliasi existing queue dan ack sebelum migrasi; jangan reset namespace. Payload v2 harus membawa event id, timestamp ms lossless (integer/string terpisah), hash, versi dan namespace; receiver tidak boleh hanya membandingkan detik; no private raw data. Permanent rejection quarantine dengan bukti/operator resolution, retry bounded; ack tidak menandai local sale gagal. Excel hanya laporan, bukan backup; race overwrite harus ditangani sebelum penggunaan workbook bersama.

## 12. Test strategy and traceability

| Domain | Requirement / fixture | Bukti |
| --- | --- | --- |
| Migrasi | DM-01, DM-02, DM-03, DM-04; empty/v4 copy, failure halfway, hash modified, duplicates | backup before; PRAGMA checks, counts and totals |
| Katalog | FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007; leading zero, wrong ratio, package rollback | read model + ledger before/after |
| Checkout | NFR-02, FR-025, FR-026, FR-027, FR-028, FR-033; price change, crash, parallel commit | one sale, valid sum, external claim state |
| Member | FR-034, FR-035, FR-036, FR-038, FR-039; limit, period, settlement duplicate | two ledgers reconciled |
| Shift | FR-032, FR-040, FR-041, FR-059, FR-061; close-race and cash out | closing snapshots match sources |
| Security and backup | NFR-03, NFR-05, NFR-06; role/ownership, wrong root, corrupt file | denial no mutation, test restore |
| Sync | FR-047, NFR-04; namespace, overflow, permanent error, restore | ack and data reconciliation, no duplicate |

Existing files `backend/db/test/migrate.test.ts`, `constraints.test.ts`, `failure.test.ts`, `backend/src/http/checkout.test.ts`, `backend/src/backup/service.test.ts` dan scripts tercantum di GAP/manifest. Tidak dijalankan di pekerjaan dokumentasi. Semua requirement nondata ditelusuri melalui PRD RTM dan boundary architecture, bukan dipaksa menjadi tabel.

## 13. Pending decisions

BIZ-01–03: satuan/paket/varian; BIZ-04–06: HPP/markup/pajak; BIZ-07–11: diskon, penerimaan, faktur, kas supplier, opname; BIZ-12–16: member; BIZ-17: setoran; BIZ-18–20: ekspor/migrasi/perangkat; BIZ-21–24: RBAC/topologi, remote approval (out of scope awal), GO; BIZ-25: EDC. Semua PENDING. Retur/refund reversal dan approval model masih desain kandidat; tidak menambah entitas/endpoint produksi sebelum scope. Konflik CF-01, CF-04, CF-06, CF-07, CF-08 dan CF-14 pada PRD harus direview.

## 14. References


Sumber lokal dibaca kembali dari file aktual (v0.1.1):

- `PROJECT-CONTEXT.md` (SHA-256 `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f`).
- `REQUIREMENTS.md` (SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740`).
- `FEATURES.md` (SHA-256 `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d`).
- `ROADMAP.md` (SHA-256 `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170`).
- `OBSERVATION-CHECKLIST.md` (SHA-256 `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e`).
- `GAP-ANALYSIS.md` (SHA-256 `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7`).

Dokumen paket desain (versi draft): `PRD.md` v0.4.0; `ARCHITECTURE.md` v0.3.0; `AUTHORIZATION.md` v0.3.0; `TASKS.md` v0.3.0; `HANDOVER.md` v0.1.0.

- [AGENTS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).
- [README.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md).
- [docs/product/DECISIONS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).
- [docs/product/PRD.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).
- [docs/architecture/DATABASE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md).
- [docs/architecture/ARCHITECTURE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md).
- [docs/security/AUTHORIZATION.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md).
- [docs/product/TASKS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md).
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint demo; 507/507 dilaporkan, bukan tes baru.
- [backend/db/migrations/0001_core_schema.sql](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/migrations/0001_core_schema.sql)
- [backend/db/migrations/0002_checkout_attempt_quotes.sql](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/migrations/0002_checkout_attempt_quotes.sql)
- [backend/db/migrations/0003_inventory_adjustments.sql](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/migrations/0003_inventory_adjustments.sql)
- [backend/db/migrations/0004_shift_closing_variance_note.sql](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/migrations/0004_shift_closing_variance_note.sql)
- [backend/db/src/migrate.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/src/migrate.ts)
- [backend/db/test/migrate.test.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/db/test/migrate.test.ts)
- [backend/src/checkout/service.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/checkout/service.ts)
- [backend/src/inventory/ledger.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/inventory/ledger.ts)
- [backend/src/backup/service.ts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/src/backup/service.ts)
- [docs/architecture/GOOGLE_SHEETS_DEMO.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/GOOGLE_SHEETS_DEMO.md)

GLOBAL DOCUMENTATION INSTRUCTIONS dan teks terpisah PROMPT 07–12 tidak ditemukan melalui pemeriksaan konteks; master prompt yang dilampirkan menjadi spesifikasi pengganti. ChatPRD template mengembalikan FORBIDDEN, sehingga penyusunan Markdown dilakukan langsung. HEAD diverifikasi via GitHub pada tanggal dokumen; file/simbol terpilih serta seluruh empat file migrasi yang terdaftar diperiksa; bukan audit rekursif atau runtime.

## 15. Revision History

| Versi | Tanggal / sumber | Perubahan |
| --- | --- | --- |
| 0.1.0 | Riwayat sumber | Rancangan awal; tidak dianggap keputusan terbaru. |
| 0.2.1 | 11 Nov 2026 | Baseline desain SQLite, ledger, transaksi, DB-INV; addendum TASK-039 / 0003 aditif. DDL desain bukan migrasi produksi. |
| 0.3.0 | 3 Des 2026 | Rancangan target per domain, 21 tabel existing teridentifikasi, target bertahap, migrasi dan invariant; bukan DDL final. |

Versi lama tetap tersedia pada permalink commit di References; tidak dihapus atau ditimpa pada repository.
