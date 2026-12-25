# DATABASE — SAM Mart POS V2

> **Draf paket `B-06` — bukan dokumen aktif.** Berkas ini disusun dari audit langsung `backend/db/` dan draf prasyarat `B-01`–`B-05` pada `master` `01b3e0a`. Dokumen aktif tetap [`DATABASE.md`](../../../architecture/DATABASE.md) `v0.3.0` sampai koordinator menyetujui integrasi. **Tidak ada file migrasi SQL executable yang dibuat atau dijalankan pada paket ini**, dan desain pending tetap berlabel `PROPOSED`/`CANDIDATE`/`PENDING`.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Database Architecture & Schema Specification — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.4.0-DRAFT` — kandidat pengganti [`DATABASE.md`](../../../architecture/DATABASE.md) `v0.3.0` |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi migrasi produksi |
| Last Updated | 2026-12-14 |
| Document Owner | David (Data & Integrasi) & Rahmat (Backend & Migrasi) |
| Paket | `B-06` — Master Prompt Library v2.0; prasyarat `B-02`, `B-04`, `B-05` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/DATABASE.md` |
| Lokasi target | `docs/architecture/DATABASE.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-06-database`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) (`B-01`), [`REQUIREMENTS.md`](REQUIREMENTS.md) (`B-02`), [`FEATURES.md`](FEATURES.md) (`B-03`), [`DECISIONS.md`](DECISIONS.md) (`B-04`), [`PRD.md`](PRD.md) (`B-05`) |

## 2. Source and Schema Audit

Audit statis langsung pada `backend/db/` dan `backend/src/` pada commit `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` memverifikasi hal berikut:

1. **Konfigurasi Koneksi (`backend/db/src/db.ts`):**
   - `openDatabase()` mengaktifkan `PRAGMA foreign_keys = ON` dan memverifikasi hasilnya (`foreign_keys === 1`), `PRAGMA busy_timeout = 5000`, `PRAGMA journal_mode = WAL` (untuk file writable non-`:memory:`), `PRAGMA synchronous = FULL`, dan `assertFreeDiskSpace()` dengan batas default `100 MB` (hanya saat buka koneksi/migrasi, belum dipantau berkala selama shift — `NFR-12`).
   - `checkIntegrity()` menjalankan `PRAGMA integrity_check` dan `PRAGMA foreign_key_check`.
2. **Migration Runner (`backend/db/src/migrate.ts`):**
   - Menerapkan file `NNNN_name.sql` secara berurutan dalam `BEGIN IMMEDIATE ... COMMIT`, menghitung checksum SHA-256 yang dinormalisasi terhadap CRLF/LF dan BOM, menolak keyword terlarang (`BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`, `VACUUM`, `ATTACH`, `DETACH`, `PRAGMA`), mencatat ke tabel `schema_migrations`, memperbarui `PRAGMA user_version`, dan membuat `createPreMigrationBackup()` sebelum migrasi pada DB berisi skema.
3. **Inventaris Objek Skema Aktual (`4` migrasi + `schema_migrations` = `21` tabel + `1` view):**
   - `0001_core_schema.sql` (`18` tabel `STRICT` + `1` view + `11` indeks eksplisit + `2` partial unique index): `users`, `sessions`, `categories`, `suppliers`, `products`, `product_barcodes`, `product_suppliers`, `shifts`, `shift_closings`, `shift_closing_totals`, `checkout_attempts`, `sales`, `sale_items`, `payments`, `goods_receipts`, `receipt_items`, `inventory_movements`, `audit_log`, serta view `stock_balances`.
   - `0002_checkout_attempt_quotes.sql` (`+1` tabel `STRICT`): `checkout_attempt_quotes`.
   - `0003_inventory_adjustments.sql` (`+1` tabel `STRICT`): `inventory_adjustments`.
   - `0004_shift_closing_variance_note.sql` (`ALTER TABLE`): menambah kolom `variance_note TEXT` nullable ke `shift_closings`.
   - `migrate.ts` (`+1` tabel metadata): `schema_migrations`.
4. **Temuan Defect/Celah Skema & Query Aktual:**
   - **Single-Payment `LIMIT 1` (`backend/src/checkout/service.ts:239`):** Query `SELECT method_code, amount_rp, evidence_ref, verified_by, verified_at_ms FROM payments WHERE sale_id = ? LIMIT 1` memblokir *split payment* (`GAP-V2-003`, `DR-V2-005`).
   - **Cakupan Backup (`backend/src/backup/service.ts:33-45`):** `REQUIRED_BACKUP_TABLES` hanya memvalidasi **11 tabel** (`users`, `products`, `sales`, `sale_items`, `payments`, `shifts`, `checkout_attempts`, `inventory_movements`, `goods_receipts`, `receipt_items`, `audit_log`), belum mencakup 10 tabel existing lain dan view `stock_balances`.
   - **Pencarian Katalog (`backend/src/catalog/service.ts:26-27, 445-447`):** Memakai `DEFAULT_LIMIT = 20`, `MAX_LIMIT = 100`, `OFFSET`, dan `LIKE '%...%' ESCAPE '\\' COLLATE NOCASE` pada `p.name`, `p.sku`, `c.name` (`GAP-V2-002`, `DR-V2-008`).
   - **Role Schema (`0001_core_schema.sql:28`):** `CHECK (role IN ('ADMIN', 'CASHIER'))` menolak `STOCK_CREW` dan `SYSTEM_ADMIN` (`DR-V2-019`).

## 3. AS-IS ERD

Diagram ERD aktual berikut merepresentasikan tepat **21 tabel** (20 tabel domain + `schema_migrations`) dan **1 view** (`stock_balances`) yang terverifikasi pada migrasi `0001`–`0004`:

```mermaid
erDiagram
    users ||--o{ sessions : has
    users ||--o{ shifts : owns
    users ||--o{ audit_log : acts
    categories ||--o{ products : classifies
    products ||--o{ product_barcodes : identifies
    products ||--o{ product_suppliers : links
    suppliers ||--o{ product_suppliers : supplies
    shifts ||--o| shift_closings : closes
    shift_closings ||--o{ shift_closing_totals : snapshots
    shifts ||--o{ checkout_attempts : owns
    checkout_attempts ||--o| checkout_attempt_quotes : snapshots
    checkout_attempts ||--o| sales : commits
    sales ||--o{ sale_items : contains
    sales ||--o{ payments : paid_by
    products ||--o{ sale_items : references
    suppliers ||--o{ goods_receipts : provides
    goods_receipts ||--o{ receipt_items : contains
    products ||--o{ receipt_items : references
    products ||--o{ inventory_movements : ledger
    sale_items o|--o| inventory_movements : source
    receipt_items o|--o| inventory_movements : source
    inventory_movements ||--o| inventory_adjustments : adjustment
```

*Catatan AS-IS:* `stock_balances` adalah view agregasi (`COALESCE(SUM(delta), 0)`) dari `inventory_movements`; `schema_migrations` adalah tabel metadata runner tanpa relasi FK domain.

## 4. Design Principles

1. **SQLite `STRICT` & Single-Writer Offline-First (`DEC-003`, `DEC-004`, `DR-V2-003`):** Seluruh tabel baru memakai `STRICT`, `PRAGMA foreign_keys = ON` diverifikasi per koneksi, `WAL` + `synchronous = FULL`, dan transaksi tulis atomik memakai `BEGIN IMMEDIATE`.
2. **Append-Only & Immutability (`POS-03.08`, `NFR-02`):** `sales`, `sale_items`, `payments`, `goods_receipts`, `receipt_items`, `inventory_movements`, `audit_log`, dan `shift_closings` tidak boleh dihapus atau di-`UPDATE` setelah final. Koreksi dilakukan lewat entri pembalik/koreksi berjejak (`NO ACTION` FK, tanpa `ON DELETE CASCADE` pada histori).
3. **Snapshot Historis (`FR-010`, `BIZ-04`):** Perubahan harga jual, rasio satuan, atau identitas toko tidak pernah mengubah histori transaksi atau faktur lama.
4. **Identitas Stabil & Migrasi Aditif:** File migrasi `0001`–`0004` bersifat immutable. Perubahan skema V2 memakai file `0005+` yang aditif atau *table rebuild* aman tanpa menimpa data lama.
5. **Tidak Mengarang Kebijakan Pending:** Aturan pajak (`BIZ-06`), metode HPP (`BIZ-04`), limit kredit (`BIZ-12`), rasio satuan (`BIZ-01`), retur (`BR-19`), dan tempo/konsinyasi (`V2-WP-054`, `V2-WP-055`) tidak di-*hardcode* sebelum disahkan pengelola.

## 5. Precision and Rounding Analysis

Evaluasi alternatif representasi nilai uang dan kuantitas (menindaklanjuti `REV-A04-05`, `U-06`, `C-A02-19`, dan `B-06-AC-02`):

| Alternatif Representasi | Cakupan & Batas Aman (`MAX_SAFE_INTEGER = 9.007.199.254.740.991`) | Kelebihan | Risiko / Kekurangan | Status |
| --- | --- | --- | --- | --- |
| **Opsi A:** `INTEGER` rupiah untuk total transaksi/pembayaran + `INTEGER` skala `100` (`CANDIDATE` sen-perseratus) untuk `unit_cost` pecahan / HPP | Maksimum nilai pada skala 100 di JS safe integer ≈ `Rp90.071.992.547.409` (~Rp90 triliun) | Kompatibel dengan kolom `_rp INTEGER` existing; bebas galat biner IEEE-754 | Masih ada sisa pembulatan saat pembagian tak habis (mis. `/24`, `/12`); butuh aturan pembulatan resmi (`BIZ-04/05/06`) | **`CANDIDATE`** (menunggu `A-B04-41`) |
| **Opsi B:** Rasional eksak `(numerator INTEGER, denominator INTEGER)` untuk konversi satuan (`base_num`, `base_den`) & biaya unit | Tidak ada kehilangan presisi pada pecahan seperti `49.300 / 24` sebelum langkah pembulatan akhir | Eksak untuk konversi kemasan (`1 DUS = 24 PCS` atau `40 PCS`) dan total baris `qty * num / den` | Lebih kompleks untuk agregasi SQL langsung (`SUM`); membutuhkan fungsi pembulatan tunggal di backend | **`CANDIDATE`** (diusulkan untuk konversi satuan) |
| **Opsi C:** `BigInt` / `TEXT` desimal (`decimal.js`) | Presisi arbitrer tanpa batas 53-bit JS | Bebas overflow JS 53-bit | Mengubah kontrak JSON & SQLite `INTEGER` existing; tidak efisien untuk indeks SQLite | `ALTERNATIVE` (jika nilai melampaui safe integer) |
| **Opsi D:** `REAL` / floating point IEEE-754 | Ditolak | — | Galat biner `0.1 + 0.2 !== 0.3` merusak rekonsiliasi uang & stok | **DITOLAK** |

### Uji Kasus Observasi (`49.300 / 24` dan `15` Unit) & Kasus Batas
- **Kasus Observasi (`U-06`):** Harga beli 1 dus = `Rp49.300` isi `24` PCS, dibeli/dihitung `15` unit PCS. Nilai eksak matematis = `15 × (49.300 / 24) = Rp30.812,50`:
  - Jika unit cost dibulatkan ke integer rupiah terdekat lebih dulu (`round(49.300 / 24) = 2.054`), maka `15 × 2.054 = Rp30.810` (**selisih `-Rp2,50`**).
  - Jika memakai skala `100` (`round(49.300 × 100 / 24) = 205.417`), maka `15 × 205.417 / 100 = 30.812,55` → dibulatkan akhir = `Rp30.813` (**selisih `+Rp0,50`**).
  - Jika memakai rasional eksak sampai total baris (`round(15 × 49.300 / 24) = Rp30.813` atau `floor = Rp30.812`).
  - *Catatan Audit:* Perbedaan ini membuktikan mengapa **metode pembulatan (per-baris vs per-unit, *half-up* vs *half-even* vs *floor*) tidak boleh ditebak** dan wajib disahkan melalui `BIZ-04`, `BIZ-05`, `BIZ-06`, dan `A-B04-41` sebelum migrasi HPP/faktur diterapkan.
- **Kasus Batas (`Edge Cases`):**
  1. **Nilai Nol (`0`):** Harga/diskon/qty `0` valid hanya pada tempat yang diizinkan (mis. `opening_cash_rp >= 0`, `line_total_rp >= 0`, sedangkan `quantity > 0` wajib positif). Data biaya historis yang tidak diketahui disimpan **`NULL` (`unknown`)**, **bukan `0`**.
  2. **Overflow (`MAX_SAFE_INTEGER`):** Validasi `Number.isSafeInteger()` wajib sebelum dan sesudah `quantity * unit_price_rp` di JS dan dijaga oleh `CHECK (typeof(quantity * unit_price_rp) = 'integer')` di SQLite.
  3. **Diskon, Retur & PPN (`included` vs `excluded`):** Diskon berlapis, PPN *included* (`dpp = total / (1 + tarif)`), dan retur parsial wajib menyimpan snapshot `gross_rp`, `discount_rp`, `tax_rp`, `net_rp` secara eksplisit di `sale_items`/`receipt_items` sehingga penjumlahan baris selalu cocok dengan header tanpa penghitungan ulang.

## 6. Target Domain Model

Model target V2 terdiri dari **21 entitas existing** (`EXISTING` / `EXTEND`) + **38 entitas usulan/kandidat** (`PROPOSED` / `DEFERRED` / `COMMERCIAL`) — mencakup 34 entitas domain inti dari `DATABASE.md` `v0.3.0` ditambah 4 entitas tata kelola & pemulihan baru hasil `B-02`–`B-05` (`roles`/`role_permissions`, `emergency_recovery_tokens`, `feature_flags`, `device_registrations`):

| Kelompok | Entitas (`EXISTING` / `EXTEND`) | Entitas (`PROPOSED` / `DEFERRED` / `COMMERCIAL`) |
| --- | --- | --- |
| **Auth, RBAC & Sistem** | `users` (`EXTEND` 4 role), `sessions` (`EXISTING`), `audit_log` (`EXISTING`), `schema_migrations` (`EXISTING`) | `approvals` (`PROPOSED`), `emergency_recovery_tokens` (`PROPOSED` wajib hari-1, `FR-077`, `ADD-026`), `feature_flags` (`PROPOSED` `POST-LAUNCH`, `ADD-019`), `store_settings_versions` (`PROPOSED`, `FR-067`), `device_registrations` (`COMMERCIAL`, `ADD-023`, `DR-V2-022`) |
| **Katalog & Harga** | `categories` (`EXISTING`), `products` (`EXTEND`), `product_barcodes` (`EXTEND`→transisi ke `identity_barcodes`), `product_suppliers` (`EXISTING`) | `sale_identities` (`PROPOSED`, `BIZ-01`), `identity_barcodes` (`PROPOSED`, `BIZ-02`), `package_components` (`PROPOSED`, `BIZ-03`), `identity_prices` (`PROPOSED`, `FR-010`), `pricing_proposals` (`PROPOSED`, `FR-008`), `discount_policies` (`PROPOSED`, `BIZ-07`) |
| **Supplier & Pembelian** | `suppliers` (`EXTEND` active/kode), `goods_receipts` (`EXTEND`), `receipt_items` (`EXTEND` cost & unit snapshot) | `supplier_offers` (`PROPOSED`, `FR-054`), `receipt_documents` (`PROPOSED`, `FR-017`), `document_attachments` (`PROPOSED`, `FR-018`), `receipt_drafts` (`PROPOSED`, `FR-087`), `purchase_orders` (`DEFERRED`/`CONDITIONAL`, `FR-084`), `supplier_payables` (`DEFERRED`, `V2-WP-055`, `BIZ-10`) |
| **Inventaris & Opname** | `inventory_movements` (`EXTEND` komponen paket/retur), `inventory_adjustments` (`EXISTING`), `stock_balances` (`EXISTING` view) | `inventory_batches` (`PROPOSED`, `FR-016`), `movement_batch_allocations` (`PROPOSED`, `FR-016`), `stocktake_sessions` (`PROPOSED`, `FR-020`), `stocktake_counts` (`PROPOSED`, `FR-020`), `sale_stock_components` (`PROPOSED`, `FR-006`) |
| **Kasir, Retur & Keuangan** | `shifts` (`EXISTING`), `shift_closings` (`EXTEND`), `shift_closing_totals` (`EXTEND`), `checkout_attempts` (`EXTEND`), `checkout_attempt_quotes` (`EXTEND`), `sales` (`EXTEND`), `sale_items` (`EXTEND`), `payments` (`EXTEND` 1:N & allowlist) | `external_payment_claims` (`PROPOSED`, `FR-026/027`), `cash_movements` (`PROPOSED`, `FR-040/059`), `supplier_payment_links` (`PROPOSED`, `FR-040`), `cost_snapshots` (`PROPOSED`, `FR-052`), `sale_returns` (`DEFERRED`, `FR-050`, `FR-092`), `sale_return_items` (`DEFERRED`, `FR-092`) |
| **Member, Kredit & Alokasi** | — | `member_groups` (`PROPOSED`, `FR-056`), `members` (`PROPOSED`, `FR-034`), `member_credit_terms` (`PROPOSED`, `BIZ-12`), `member_sale_links` (`PROPOSED`, `FR-034`), `allocation_periods` (`PROPOSED`, `FR-038`), `allocation_entries` (`PROPOSED`, `FR-038`), `member_receivables` (`PROPOSED`, `FR-035`), `receivable_settlements` (`PROPOSED`, `FR-036`), `receivable_settlement_items` (`PROPOSED`, `FR-036`) |
| **Notifikasi, Sync & Migrasi** | — | `notifications` (`PROPOSED`, `ADD-009`), `sync_outbox` (`PROPOSED`, `DR-V2-030`), `migration_batches` (`PROPOSED`, `DM-01..06`), `migration_row_map` (`PROPOSED`, `DM-02`) |

## 7. TO-BE ERD

Diagram ERD target lintas domain berikut menegaskan relasi `1:N` pada `sales ||--o{ payments`, pemisahan mutlak `allocation_entries` vs `member_receivables`, serta entitas pemulihan darurat:

```mermaid
erDiagram
    users ||--o{ sessions : authenticates
    users ||--o{ emergency_recovery_tokens : recovers
    users ||--o{ approvals : decides
    users ||--o{ shifts : operates
    products ||--o{ sale_identities : defines
    sale_identities ||--o{ identity_barcodes : maps_barcode
    sale_identities ||--o{ package_components : bundles
    sale_identities ||--o{ identity_prices : prices
    shifts ||--o{ checkout_attempts : owns
    checkout_attempts ||--o{ external_payment_claims : tracks_pending
    checkout_attempts ||--o| sales : commits
    sales ||--o{ sale_items : contains
    sales ||--o{ payments : paid_by_1_to_N
    sales ||--o| member_sale_links : links_member
    sale_items ||--o| cost_snapshots : snapshots_hpp
    sale_items ||--o{ sale_stock_components : deducts
    sale_stock_components ||--|| inventory_movements : records
    members ||--o{ allocation_periods : has_periods
    allocation_periods ||--o{ allocation_entries : ledger_alokasi
    members ||--o{ member_receivables : ledger_piutang
    members ||--o{ receivable_settlements : settles
    receivable_settlements ||--o{ receivable_settlement_items : allocates
    member_receivables ||--o{ receivable_settlement_items : reduced_by
    shifts ||--o{ cash_movements : tracks_cash
    goods_receipts ||--o{ receipt_documents : attaches_invoice
    receipt_documents ||--o{ supplier_payment_links : paid_via
    cash_movements ||--o{ supplier_payment_links : pays
    migration_batches ||--o{ migration_row_map : maps_rows
```

## 8. Data Dictionary

### 8.1 Entitas Existing & Perluasan (`21` Tabel + `1` View)

Seluruh `21` tabel existing (`0001`–`0004` + `schema_migrations`) dan `1` view (`stock_balances`) pada `DATABASE.md` `v0.3.0` §4 dipertahankan dengan perubahan V2 berikut:

| Tabel / View | Status V2 | PK / FK & Constraint Kunci | Indeks & Retensi | Sensitivitas & Asal Migrasi |
| --- | --- | --- | --- | --- |
| `users` | `EXTEND` | `id` I PK; `username` T UNIQUE NOCASE; `password_hash` T; `role` T (rebuild `CHECK` ke `SYSTEM_ADMIN`/`ADMIN`/`CASHIER`/`STOCK_CREW` hanya setelah `BIZ-21`); `active` I 0/1; `created_at_ms` I | `username` UNIQUE; retensi permanen (nonaktif via `active=0`) | Rahasia (`password_hash`); `0001` |
| `sessions` | `EXISTING` | `token_digest` B(32) PK; `user_id` I FK `users.id`; `expires_at_ms` I >0; `revoked_at_ms` I? | `ix_sessions_user`; hapus/arsip berkala pasca-kedaluwarsa | Rahasia sesi; `0001` |
| `categories` | `EXISTING` | `id` I PK; `name` T UNIQUE | `name` UNIQUE; permanen | Internal; `0001` |
| `suppliers` | `EXTEND` | `id` I PK; `name` T; kandidat aditif: `code` T? UNIQUE, `active` I default 1 | Tambah indeks `(active, name)`; permanen (jangan hapus jika ada histori) | Komersial; `0001` |
| `products` | `EXTEND` | `id` I PK; `category_id` I FK `categories.id`; `sku` T UNIQUE; `name` T; `price_rp` I >=0; `active` I 0/1; kandidat `min_stock_base` I?, `shelf_location` T? | `ix_products_active_name` + FTS5/prefix kandidat; permanen | Internal; `0001` |
| `product_barcodes` | `EXTEND` | `barcode` T PK; `product_id` I FK `products.id` | `ix_barcodes_product`; transisi ke `identity_barcodes` (`BIZ-02`) | Internal; `0001` |
| `product_suppliers` | `EXISTING` | PK(`product_id`, `supplier_id`) FK `products.id`, `suppliers.id` | PK + tambah indeks balik `supplier_id` | Komersial; `0001` |
| `shifts` | `EXISTING` | `id` I PK; `cashier_id` I FK `users.id`; `opened_at_ms` I; `closed_at_ms` I? >=open; `opening_cash_rp` I? >=0; `UNIQUE(id, cashier_id)` | `ux_shifts_single_open`; retensi permanen | Finansial; `0001` |
| `shift_closings` | `EXTEND` | `shift_id` I PK; `close_key` T UNIQUE; `request_hash` B(32); `closed_by` I; `declared_cash_rp` I?; `variance_rp` I?; `variance_note` T? (`0004`); FK(`shift_id`, `closed_by`); kandidat `expected_cash_rp`, `formula_version` | `close_key` UNIQUE; permanen | Finansial; `0001` + `0004` |
| `shift_closing_totals` | `EXISTING` | PK(`shift_id`, `method_code`); `amount_rp` I >=0 | PK; permanen | Finansial; `0001` |
| `checkout_attempts` | `EXTEND` | `attempt_key` T PK; `shift_id`, `cashier_id`; `request_hash` B(32); `prepared_at_ms` I; `abandoned_at_ms` I?; kandidat `contract_version` | `ix_attempts_shift`; retensi audit penuh | Finansial; `0001` |
| `checkout_attempt_quotes` | `EXISTING` | `attempt_key` T PK FK `checkout_attempts`; `quote_json` T; `cash_received_rp` I?; `change_rp` I? | PK; permanen | Finansial; `0002` |
| `sales` | `EXTEND` | `id` I PK; `sale_no` T UNIQUE; `attempt_key` T UNIQUE; `committed_at_ms` I; `total_rp` I >=0; kandidat `settings_version_id` FK | `ix_sales_committed`; **append-only permanen** | Finansial; `0001` |
| `sale_items` | `EXTEND` | `id` I PK; `sale_id` FK; `product_id` FK; `sku_snapshot`, `name_snapshot`; `quantity` >0; `unit_price_rp`, `line_total_rp`; `UNIQUE(id, product_id)`; kandidat `identity_id`?, `discount_rp`?, `tax_rp`?, `net_line_total_rp`? | `ix_sale_items_sale`; **append-only permanen** | Finansial; `0001` |
| `payments` | `EXTEND` | `id` I PK; `sale_id` FK; `method_code` T (rebuild `CHECK` untuk `EDC_MANUAL`/`TRANSFER`/`CREDIT`/`ALLOCATION`); `amount_rp` >=0; `evidence_ref`?; `verified_by`?; `verified_at_ms`? | `ix_payments_sale`; **append-only permanen** (wajib hapus `LIMIT 1` di service) | Finansial/sensitif; `0001` |
| `goods_receipts` | `EXTEND` | `id` I PK; `receipt_key` T UNIQUE; `request_hash` B(32); `supplier_id` FK; `received_by` FK; `committed_at_ms`; `supplier_ref`?; kandidat `draft_id`?, `approval_id`? | `ix_receipts_supplier_time`; **append-only permanen** | Komersial; `0001` |
| `receipt_items` | `EXTEND` | `id` I PK; `receipt_id` FK; `product_id` FK; `quantity` >0; `UNIQUE(id, product_id)`; kandidat `unit_cost_scale100`? / `purchase_total_rp`? (`NULL` untuk legacy) | `ix_receipt_items_receipt`; **append-only permanen** | Komersial; `0001` |
| `inventory_movements` | `EXTEND` | `id` I PK; `product_id` FK; `kind` (`OPENING`/`SALE`/`RECEIPT`/`ADJUSTMENT` + kandidat `SALE_COMPONENT`/`RETURN`); `delta` !=0; mutually exclusive source FK; `actor_id` FK; `created_at_ms` | `ix_movements_product`, `ux_movements_opening_product`; **append-only permanen** | Internal/finansial; `0001` |
| `inventory_adjustments` | `EXISTING` | `adjustment_key` T PK; `request_hash` B(32); `movement_id` I UNIQUE FK; `previous_on_hand`, `on_hand` (0..`MAX_SAFE_INTEGER`, !=) | PK + `movement_id` UNIQUE; **append-only permanen** | Internal; `0003` |
| `audit_log` | `EXISTING` | `id` I PK; `actor_id` FK; `action`, `entity_type`, `entity_id`, `details`?; `created_at_ms` | `ix_audit_entity`; **append-only permanen** (dilarang catat sandi/token) | Sensitif; `0001` |
| `schema_migrations` | `EXISTING` | `version` I PK; `name` T; `checksum` T; `applied_at_ms` I | PK; immutable metadata runner | Internal; `migrate.ts` |
| `stock_balances` (view) | `EXISTING` | View `SELECT product_id, COALESCE(SUM(delta),0) AS on_hand FROM products LEFT JOIN inventory_movements GROUP BY p.id` | Turunan ledger; tidak boleh di-edit langsung | Internal; `0001` |

### 8.2 Entitas Usulan (`PROPOSED` / `DEFERRED` / `COMMERCIAL`)

Seluruh **34 entitas domain pada `DATABASE.md` `v0.3.0` §6** (`sale_identities`, `identity_barcodes`, `package_components`, `identity_prices`, `pricing_proposals`, `discount_policies`, `supplier_offers`, `receipt_documents`, `document_attachments`, `receipt_drafts`, `inventory_batches`, `movement_batch_allocations`, `stocktake_sessions`, `stocktake_counts`, `sale_stock_components`, `external_payment_claims`, `member_groups`, `members`, `member_credit_terms`, `member_sale_links`, `allocation_periods`, `allocation_entries`, `member_receivables`, `receivable_settlements`, `receivable_settlement_items`, `approvals`, `cash_movements`, `supplier_payment_links`, `cost_snapshots`, `store_settings_versions`, `notifications`, `sync_outbox`, `migration_batches`, `migration_row_map`) **wajib dipertahankan definisi lengkapnya saat draf ini menggantikan `docs/architecture/DATABASE.md` `v0.3.0`** (termasuk aturan persetujuan dan batas non-overlapping pada `member_credit_terms`). **7 entitas baru** di bawah ini adalah **penambahan aditif**, bukan pengganti definisi 34 entitas tersebut:

| Entitas Baru | Status | Kolom Kunci & Constraint | Indeks & Sensitivitas | Requirement / Sumber |
| --- | --- | --- | --- | --- |
| `emergency_recovery_tokens` | `PROPOSED` (wajib hari-1, §11.5) | `id` I PK; `token_hash` B(32) UNIQUE; `target_user_id` I FK `users.id`; `issued_by` I FK `users.id`; `expires_at_ms` I; `consumed_at_ms` I?; `revoked_at_ms` I? | `ix_recovery_target(target_user_id)`; Rahasia (hanya hash, satu kali pakai, dicatat di `audit_log`) | `FR-077`, `INV-DOM01-003`, `ADD-026`, `DR-V2-020` |
| `feature_flags` | `PROPOSED` (`POST-LAUNCH`) | `flag_key` T PK; `enabled` I 0/1; `updated_by` I FK `users.id`; `updated_at_ms` I; `reason` T | PK; Internal | `ADD-019`, `INV-DOM20-004` |
| `device_registrations` | `COMMERCIAL` | `installation_id` T PK; `device_label` T; `token_digest` B(32); `registered_at_ms` I; `revoked_at_ms` I? | PK; Rahasia perangkat (dilarang di log/telemetri) | `ADD-023`, `INV-DOM20-005`, `DR-V2-022`, `CT-06` |
| `purchase_orders` | `DEFERRED` / `CONDITIONAL` | `id` I PK; `po_no` T UNIQUE; `supplier_id` I FK `suppliers.id`; `state` T (`DRAFT`/`APPROVED`/`PARTIAL`/`CLOSED`/`CANCELLED`); `created_by` I FK `users.id`; `approval_id` I? FK `approvals.id` | `ix_po_supplier_state(supplier_id, state)`; Komersial | `FR-084`, `INV-DOM05-001`, `DR-V2-014` |
| `supplier_payables` | `DEFERRED` (`V2-WP-055`) | `id` I PK; `receipt_document_id` I UNIQUE FK `receipt_documents.id`; `supplier_id` I FK `suppliers.id`; `principal_rp` I >0; `due_at_ms` I?; `state` T | `ix_payables_supplier_due(supplier_id, due_at_ms)`; Finansial | `FR-086`, `FR-094`, `INV-DOM05-006`, `INV-DOM11-003` |
| `sale_returns` | `DEFERRED` (`FR-050`, `VAL-02`) | `id` I PK; `return_key` T UNIQUE; `original_sale_id` I FK `sales.id`; `shift_id` I FK `shifts.id`; `total_refund_rp` I >=0; `approval_id` I FK `approvals.id`; `committed_at_ms` I | `ix_returns_sale(original_sale_id)`; Finansial | `FR-050`, `FR-092`, `INV-DOM09-002`, `DR-V2-015` |
| `sale_return_items` | `DEFERRED` (`FR-050`, `VAL-02`) | `id` I PK; `return_id` I FK `sale_returns.id`; `original_sale_item_id` I FK `sale_items.id`; `quantity` I >0; `refund_rp` I >=0; `movement_id` I? UNIQUE FK `inventory_movements.id` | `ix_return_items_sale_item(original_sale_item_id)`; Finansial (sum `quantity` <= `sale_items.quantity`) | `FR-092`, `INV-DOM09-002`, `AC-B02-09` |

## 9. Financial Invariants

Seluruh `DB-INV-01..11` dari `DATABASE.md` `v0.3.0` §8 dipertahankan dan diperjelas untuk V2:
- **`DB-INV-01` (Integritas Referensial & Immutability):** `PRAGMA foreign_keys = ON` diverifikasi setiap koneksi; transaksi final (`sales`, `payments`, `inventory_movements`, `audit_log`) immutable.
- **`DB-INV-02` (Idempotensi Attempt & Hash):** `attempt_key` / `receipt_key` / `close_key` / `adjustment_key` + `request_hash` (32 byte SHA-256). Payload berbeda pada kunci sama ditolak (`CONFLICT`).
- **`DB-INV-03` (Keseimbangan Pembayaran 1:N):** `SUM(payments.amount_rp) == sales.total_rp`, `SUM(sale_items.net_line_total_rp) == sales.total_rp`, seluruh nominal `>= 0`. Query `LIMIT 1` di `checkout/service.ts` wajib dihapus (`DR-V2-005`).
- **`DB-INV-07` (Pembayaran Eksternal Ambigu):** `external_payment_claims` berstatus `UNKNOWN`/`RECONCILE` tidak pernah men-commit `sales` atau memotong stok otomatis tanpa verifikasi operator (`verified_by`, `verified_at_ms`).
- **`DB-INV-09` (Pemisahan Mutlak Alokasi vs Piutang):** Kredit menambah `member_receivables`; alokasi mendebit `allocation_entries`. Pelunasan piutang hanya lewat `receivable_settlements` berbasis bukti sah, bukan tanggal kalender (`BR-16`).
- **`DB-INV-10` (Rekonsiliasi Shift & Kas Keluar):** `cash_movements` memisahkan kas keluar supplier dari penjualan negatif; `shift_closings` menserialisasi penutupan shift dengan checkout (`ux_shifts_single_open` + `BEGIN IMMEDIATE`).
- **`DB-INV-11` (Integritas Outbox Sinkronisasi V2):** `sync_outbox` (`QUEUED`, `SENDING`, `ACKED`, `QUARANTINED`) wajib menjaga tepat **satu event per `(source, dataset, version)`** (UNIQUE), menyertakan pemeriksaan *acknowledgement hash* dan *namespace* saat ack/reconcile, serta mengkarantina error permanen tanpa mengganggu transaksi lokal maupun memicu duplikasi kirim.

## 10. Stock and Procurement Invariants

- **`DB-INV-04` (Ledger Tunggal & Non-Negatif):** `stock_balances` diturunkan hanya dari `inventory_movements`. Pada baseline konservatif, penjualan tidak boleh membuat saldo negatif (`BR-20`).
- **`DB-INV-06` (Koreksi & Opname Berjejak):** `inventory_adjustments` append-only dengan `previous_on_hand`, `on_hand`, alasan, dan aktor. `stocktake_counts` memakai `ledger_watermark`; perubahan stok di tengah opname memicu *rebase*/review.
- **Paket & Konversi (`FR-003`, `FR-006`):** Penjualan paket menulis `sale_stock_components` dan mutasi `SALE_COMPONENT` per komponen secara atomik bersama `sale_items`.
- **Penerimaan & Faktur (`FR-014`, `FR-017`):** `receipt_documents` memisahkan `PURCHASE_INVOICE` dari `TAX_INVOICE`; biaya historis yang tidak diketahui disimpan `NULL`, bukan `0`.

## 11. Auth and Audit Model

- **Role Desktop (`DR-V2-019`):** Migrasi `users.role` ke `SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW` hanya dilakukan setelah `BIZ-21` disahkan (`0001` hanya mengizinkan `ADMIN`/`CASHIER`).
- **Rate Limiter Persisten (`NFR-03`):** Target V2 memindahkan state percobaan login gagal ke SQLite (atau tabel khusus `login_rate_limits` aditif) agar bertahan lintas restart.
- **Pemulihan Darurat Tanpa Backdoor (`FR-077`, `ADD-026`, §11.5):** Memakai `emergency_recovery_tokens` (hash SHA-256, masa berlaku singkat, sekali pakai, teraudit di `audit_log`); dilarang keras *password universal* atau akun tersembunyi.
- **Audit Trail (`audit_log`):** Mencatat `actor_id`, `action`, `entity_type`, `entity_id`, `created_at_ms`, tanpa menyimpan sandi, token sesi, atau PII berlebih.

## 12. Draft/Recovery/Outbox Model

- **Durable Drafts (`FR-087`, `DR-V2-025`):** Draft keranjang, `receipt_drafts`, dan draft opname dipersistensikan secara lokal per user/shift sehingga selamat dari crash/restart, namun **tidak** mengunci stok atau memicu pembayaran.
- **Outbox & Dead-Letter (`DR-V2-030`):** `sync_outbox` (`QUEUED`, `SENDING`, `ACKED`, `QUARANTINED`) memisahkan antrean dari transaksi lokal; error permanen dikarantina agar tidak menyumbat baris berikutnya (`GAP-V2-011`). Cloud bukan sumber kebenaran.
- **Backup Manifest (`DB-INV-08`):** Snapshot `VACUUM INTO` disertai manifest SHA-256, `schema_version`, dan identitas database di luar direktori repo/aplikasi.

## 13. Index and Query Plan

- **Indeks Existing (`11` indeks eksplisit):** `ix_products_active_name`, `ix_barcodes_product`, `ix_sessions_user`, `ix_attempts_shift`, `ix_sales_committed`, `ix_sale_items_sale`, `ix_payments_sale`, `ix_receipts_supplier_time`, `ix_receipt_items_receipt`, `ix_movements_product`, `ix_audit_entity`, plus `ux_shifts_single_open` & `ux_movements_opening_product`.
- **Target Optimasi `50.000` SKU (`NFR-09` `CANDIDATE`, `GAP-V2-002`, `DR-V2-008`):**
  1. Lookup barcode eksak pada PK `identity_barcodes(barcode)` → `O(log N)` (`< 100 ms` `CANDIDATE`).
  2. Pencarian nama/SKU tanpa *full-table scan* `LIKE '%...%'` (`catalog/service.ts:445`) → ganti dengan **FTS5** (`products_fts`) atau *prefix index* + *keyset pagination* (`< 300 ms` cari nama, `< 500 ms` halaman katalog `CANDIDATE`).
  3. Laporan periode & Pareto (`DOM-14`, `< 3 detik` `CANDIDATE`) → indeks komposit `sales(committed_at_ms, id)` + `sale_items(product_id, sale_id)` + *keyset pagination* (hilangkan batas diam-diam 100 transaksi).
  4. **Status Uji:** Benchmark `100.000` produk / `200.000` barcode / `5.000.000` detail transaksi sintetis berstatus **`NOT RUN`**.

## 14. Incremental Migration Plan

1. **Inspeksi Pra-Migrasi:** Cek `PRAGMA user_version`, `schema_migrations`, `integrity_check`, dan `foreign_key_check` pada salinan terotorisasi. **Jangan mengubah `0001`–`0004`.**
2. **Backup Otomatis:** `createPreMigrationBackup()` membuat snapshot `VACUUM INTO` terverifikasi sebelum menerapkan migrasi baru (`0005+`).
3. **Tahap Aditif (`0005+`):** Tambah tabel baru (`sale_identities`, `identity_barcodes`, `approvals`, `emergency_recovery_tokens`, `sync_outbox`, dll.) dan kolom nullable pada tabel existing.
4. **Rebuild Aman untuk `CHECK`/`FK` (Batas Transaksi Runner `migrate.ts`):** Karena `backend/db/src/migrate.ts` melarang `PRAGMA` / `BEGIN` / `COMMIT` di dalam berkas `.sql`, seluruh kontrol `PRAGMA` dilakukan oleh *runner* `migrate.ts`, bukan `.sql`: (1) sebelum `BEGIN IMMEDIATE`, runner menonaktifkan `PRAGMA foreign_keys = OFF`; (2) di dalam transaksi `BEGIN IMMEDIATE`, jalankan rebuild `users_v2` → salin kolom eksplisit → `DROP TABLE users` → `ALTER TABLE users_v2 RENAME TO users` → verifikasi `COUNT(*)`, `SUM(...)`, & `PRAGMA foreign_key_check` (`0` pelanggaran); (3) jika seluruhnya valid, `COMMIT`, lalu aktifkan kembali `PRAGMA foreign_keys = ON`; (4) **apabila terjadi kegagalan**, lakukan `ROLLBACK` transaksi dan **tetap aktifkan kembali `PRAGMA foreign_keys = ON`** (blok `finally` di runner).
5. **Kompatibilitas Rollback (`V2-WP-047` kandidat):** Biner lama tidak boleh berjalan pada skema baru yang tidak kompatibel; rollback biner **wajib** dipasangkan dengan snapshot DB pra-migrasi yang sesuai (`DR-V2-023`) apabila belum ada transaksi baru, atau rekonsiliasi bukti transaksi terlebih dahulu jika sudah ada transaksi produksi pasca-cutover (`NEG-01`: `live.counts.sales > backup.counts.sales`). Rehearsal `50k` SKU (`NEG-02`) pada salinan sandbox wajib memverifikasi `integrity_check = ok`, `foreign_key_check = 0`, dan ketiadaan lock error dalam jendela cutover.

## 15. Backfill and Reconciliation

- **Backfill `BASE` Identity:** Setiap baris `products` memperoleh 1 `sale_identities` bertipe `BASE` (`1/1`), dan `product_barcodes` dipetakan ke `identity_barcodes` dengan menjaga `leading zero` sebagai `TEXT`.
- **Legacy Cost (`NULL`):** Kolom `cost_snapshot` / `purchase_unit_cost_rp` pada `receipt_items`/`sale_items` lama diisi `NULL` jika biaya historis tidak tersedia (tidak pernah diisi `0`).
- **Staging RitelTeam (`DM-01..06`, `VAL-03`, `V2-WP-046` kandidat):** Impor melalui `migration_batches` dan `migration_row_map` (dengan helper *dry-run* `stageRitelteamExport` pada `backend/src/inventory/openingFixture.ts`) dengan *dry-run*, log penolakan/karantina per baris (menolak barcode tipe numerik `NEG-01` agar *leading zero* tetap `TEXT`, menolak duplikat/FK hilang, menjaga `costRp` tak diketahui sebagai `NULL` alih-alih `0`), dukungan kolom opsional ekspor pembelian `OBS-12` (menunggu file asli `VAL-03`), serta rekonsiliasi 100% jumlah SKU, total stok awal, total nilai stok diketahui, dan total piutang (`NEG-02`) sebelum aktivasi.

## 16. Backup and Restore Compatibility

- **Celah `REQUIRED_BACKUP_TABLES` (`backend/src/backup/service.ts:33-45`):** Saat ini hanya memeriksa **11 tabel**, belum memeriksa 10 tabel lain (`sessions`, `categories`, `suppliers`, `product_barcodes`, `product_suppliers`, `shift_closings`, `shift_closing_totals`, `checkout_attempt_quotes`, `inventory_adjustments`, `schema_migrations`) maupun tabel V2 baru dan view `stock_balances`. Wajib diperluas saat implementasi backup V2.
- **Restore Uji vs Restore Operasional (`FR-107`, `GAP-V2-012`):** `inspectBackup()` saat ini hanya untuk salinan uji; produksi mewajibkan alur restore operasional terotorisasi yang menolak berkas rusak (`fail-closed`), membuat cadangan darurat atas DB yang akan diganti, serta menyertakan prosedur pemulihan config/outbox/attachments.

## 17. Failure and Negative Test Matrix

| Skenario Negatif / Kegagalan | Mekanisme Penjagaan DB / Service | Hasil Diharapkan (`NOT RUN` pada paket ini) |
| --- | --- | --- |
| Oversell / stok kurang | Validasi saldo `stock_balances` dalam `BEGIN IMMEDIATE` | Transaksi ditolak, 0 baris `sales`/`inventory_movements` |
| Retry identik & payload beda | `attempt_key` PK + `request_hash` BLOB(32) | Retry identik return hasil asli; payload beda ditolak (`409 Conflict`) |
| Split payment + `LIMIT 1` | Hapus `LIMIT 1` (`DR-V2-005`), cek `SUM(payments) == total_rp` | 2 pembayaran (`CASH + QRIS_MANUAL`) keduanya tersimpan & tampil |
| Barcode duplikat / ambigu | `barcode TEXT PRIMARY KEY` pada `identity_barcodes` | Insert duplikat ditolak constraint PK |
| Stale quote (harga berubah) | Hash/versi quote di `checkout_attempt_quotes` | Commit ditolak, minta konfirmasi total baru (`POS-03.03`) |
| Over-return | `SUM(sale_return_items.quantity) <= sale_items.quantity` | Retur berlebih ditolak tanpa mutasi |
| Shift concurrency | `ux_shifts_single_open` partial unique index | Pembukaan shift kedua ditolak SQLite |
| Crash sebelum/sesudah commit & printer gagal | `BEGIN IMMEDIATE`, `FULL` + `WAL`, print pasca-commit | Sebelum commit rollback utuh; sesudah commit sale tetap sah & dapat reprint |
| Disk penuh (`< 100 MB`) / backup korup | `assertFreeDiskSpace` berkala + `integrity_check` | Commit/restore ditolak utuh tanpa merusak DB operasional |

## 18. Decision and Contract Dependencies

Perubahan skema V2 bergantung pada persetujuan keputusan dan kontrak berikut (tidak ada yang disahkan oleh dokumen ini):
- **Keputusan Bisnis Blocking (`BIZ`):** `BIZ-01`, `BIZ-02`, `BIZ-03`, `BIZ-04`, `BIZ-05`, `BIZ-06`, `BIZ-07`, `BIZ-08`, `BIZ-09`, `BIZ-10`, `BIZ-11`, `BIZ-12`, `BIZ-13`, `BIZ-14`, `BIZ-15`, `BIZ-16`, `BIZ-17`, `BIZ-18`, `BIZ-19`, `BIZ-20`, `BIZ-21`, `BIZ-24`, `BIZ-25`.
- **Validasi Lapangan (`VAL`):** `VAL-01`, `VAL-02`, `VAL-03`, `VAL-04`, `VAL-05`, `VAL-06`, `VAL-07`, `VAL-08`.
- **Keputusan Teknis (`DR-V2`):** `DR-V2-003`, `DR-V2-005`, `DR-V2-008`, `DR-V2-009`, `DR-V2-010`, `DR-V2-011`, `DR-V2-013`, `DR-V2-014`, `DR-V2-015`, `DR-V2-016`, `DR-V2-017`, `DR-V2-018`, `DR-V2-019`, `DR-V2-020`, `DR-V2-023`, `DR-V2-024`, `DR-V2-025`, `DR-V2-029`, `DR-V2-030`.
- **Dampak Kontrak Lain:** `ARCHITECTURE.md` (`B-07`), `AUTHORIZATION.md` (`B-08`), `API_CONTRACT.md` (paginasi, 1:N payments, recovery), `BACKUP_RECOVERY.md`, dan `TASKS.md` (`B-10`, termasuk penahanan `V2-WP-054`, `V2-WP-055`, `V2-WP-056`).

## 19. Open Issues

1. **`A-B04-41` (Representasi Presisi `U-06`):** Skala `100` vs rasional eksak untuk HPP & harga satuan pecahan (`49.300/24`) menunggu pengesahan pengelola & Rahmat.
2. **`inventory_movements` FK `SALE_COMPONENT`:** Memilih antara *table rebuild* menambah `sale_stock_component_id` FK nullable vs mempertahankan trigger/check tanpa circular insert.
3. **`REQUIRED_BACKUP_TABLES` (`11` vs `21`):** Daftar tabel verifikasi backup di `backend/src/backup/service.ts` belum mencakup seluruh tabel existing maupun tabel V2.
4. **`RPO/RTO` (`A-B04-39`) & Salinan Eksternal (`A-B04-42`):** Nilai target pemulihan dan media eksternal minimum produksi masih `PENDING`.
5. **Uji Benchmark & Fisik (`NOT RUN`):** Uji `100k` SKU / `5M` baris dan uji `power-off` fisik pada PC kasir target belum dijalankan.

## 20. Quality Gate

### 20.1 Acceptance Criteria Paket `B-06`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-06-AC-01` | AS-IS schema matches actual migration evidence; target clearly labeled candidate. | 21 tabel + 1 view terverifikasi dari `0001`–`0004` + `migrate.ts`; target berlabel `PROPOSED`/`DEFERRED`/`COMMERCIAL`. | §2 & §3 mencatat 18 + 1 + 1 + 1 (`schema_migrations`) = 21 tabel + 1 view `stock_balances` dari file SQL aktual; §6 & §8.2 melabeli seluruh target. | PASS |
| `B-06-AC-02` | Money/quantity precision alternatives and bounds are evaluated; no unapproved scale/tax. | Evaluasi skala 100 vs rasional vs BigInt vs float, `MAX_SAFE_INTEGER`, kasus `49.300/24` & 15 unit. | §5 mengevaluasi 4 opsi, menghitung selisih kasus `49.300/24` × 15 (`Rp30.810` vs `Rp30.812,50` vs `Rp30.813`), dan tidak menetapkan skala/tarif final. | PASS |
| `B-06-AC-03` | Every target entity has constraints, ownership, source and lifecycle. | Kamus data §8.1 & §8.2 mencakup PK/FK, constraint, sensitivitas, retensi, dan asal requirement. | §8.1 (21 tabel + 1 view) & §8.2 (7 entitas baru + referensi 34 entitas v0.3.0 §6) lengkap dengan constraint, sensitivitas, & sumber. | PASS |
| `B-06-AC-04` | Transaction/payment/stock/ledger invariants cover retry, refund and external ambiguity. | §9 & §10 mencakup `DB-INV-01..11`, `LIMIT 1`, `pending/unknown`, retur, & ledger. | §9 mencakup `DB-INV-01..10`, refaktor `LIMIT 1`, & `external_payment_claims`; §10 mencakup ledger, komponen paket, & opname. | PASS |
| `B-06-AC-05` | Migration has backup, reconciliation and safe rollback plan; no executable migration created. | §14, §15, §16 lengkap; 0 file `.sql` baru di `backend/db/migrations/`. | §14–§16 mendefinisikan migrasi aditif/rebuild aman, backfill, rekonsiliasi, & celah 11 vs 21 tabel backup; `0` migrasi executable dibuat. | PASS |
| `B-06-AC-06` | ERD cardinality and dictionary are consistent; no dangling FK or impossible lifecycle. | AS-IS ERD (§3) & TO-BE ERD (§7) konsisten dengan §8. | Kedua diagram Mermaid `erDiagram` valid dan selaras dengan PK/FK di §8.1–§8.2. | PASS |
| `B-06-AC-07` | Index/performance plan includes data volume and hardware test design, not invented results. | §13 mencantumkan target 50k/100k/200k/5M sebagai `CANDIDATE` & `NOT RUN`. | §13 mencatat temuan `catalog/service.ts` `LIKE` + `OFFSET`, usulan FTS5/keyset, & status `NOT RUN`. | PASS |
| `B-06-AC-08` | BIZ and security decisions remain pending where necessary. | §18 & §19 mempertahankan `BIZ`, `VAL`, `U`, dan `DR-V2` pending. | §18 mengenumerasi seluruh `BIZ`, `VAL`, & `DR-V2` blocking; §19 mencatat 5 isu terbuka. | PASS |

### 20.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 21 bagian berurutan | Skrip PowerShell | 21 heading `##` berurutan sesuai struktur wajib B-06 | PASS |
| `QG-02` | Tabel Markdown & Mermaid valid | Skrip PowerShell | Seluruh tabel valid (`0` mismatch); 2 diagram Mermaid `erDiagram` valid | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | Tautan lokal valid (`0` broken); `0` file terlacak berubah; `0` file migrasi SQL baru | PASS |
| `QG-04` | Data sensitif & uji aplikasi | Inspeksi teks & scope | 0 secret/PII; uji migrasi/benchmark/fisik tetap `NOT RUN` | PASS |

## 21. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | Historis | Rancangan awal SQLite. | `HISTORICAL` |
| `0.2.1` | 2026-11-11 | Baseline desain SQLite, ledger, transaksi, `DB-INV`, addendum `0003`. | `HISTORICAL` |
| `0.3.0` | 2026-12-03 | Rancangan target per domain, 21 tabel existing teridentifikasi; dokumen aktif saat ini di `docs/architecture/DATABASE.md`. | `DRAFT` (dokumen aktif) |
| `0.4.0-DRAFT` | 2026-12-14 | Draf paket `B-06`: audit `0001`–`0004`, `db.ts`, `migrate.ts`, `backup.ts`, `LIMIT 1`, `LIKE`, analisis presisi `49.300/24`, entitas pemulihan hari-1 & `COMMERCIAL`/`DEFERRED`, rencana migrasi/rekonsiliasi, & quality gate. | `DRAFT` — menunggu review koordinator |
