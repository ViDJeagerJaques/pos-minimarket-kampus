-- ===========================================================================
-- Migrasi    : 0006_catalog_sale_identities_candidate.sql
-- Deskripsi  : Tabel domain kandidat multi-satuan, varian, paket, barcode, dan
--              harga per identitas (V2-WP-017 / kandidat DATABASE.md §6).
-- Aturan     :
--   * Aditif; tidak mengubah tabel atau migrasi 0001..0005.
--   * Semua identitas kandidat default nonaktif dan rasionya UNVERIFIED;
--     aktivasi menunggu acceptance/ keputusan bisnis BIZ-01..03.
--   * Backfill BASE 1/1 nonaktif untuk produk lama; jalur jual lama tidak
--     bergantung pada tabel ini.
-- ===========================================================================

CREATE TABLE sale_identities (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id),
    kind TEXT NOT NULL CHECK (kind IN ('BASE', 'UNIT', 'VARIANT', 'PACKAGE')),
    code TEXT NOT NULL UNIQUE CHECK (length(trim(code)) > 0 AND length(code) <= 64),
    label TEXT NOT NULL CHECK (length(trim(label)) > 0),
    base_num INTEGER NOT NULL CHECK (base_num BETWEEN 1 AND 9007199254740991),
    base_den INTEGER NOT NULL CHECK (base_den BETWEEN 1 AND 9007199254740991),
    active INTEGER NOT NULL DEFAULT 0 CHECK (active IN (0, 1)),
    ratio_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
        CHECK (ratio_status IN ('UNVERIFIED', 'APPROVED')),
    version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
    CHECK (kind NOT IN ('BASE', 'PACKAGE') OR (base_num = 1 AND base_den = 1)),
    CHECK (ratio_status = 'APPROVED' OR active = 0)
) STRICT;

CREATE INDEX ix_sale_identities_product ON sale_identities (product_id, kind, active);
CREATE INDEX ix_sale_identities_active_code ON sale_identities (active, code);

CREATE TABLE identity_barcodes (
    barcode TEXT NOT NULL PRIMARY KEY CHECK (length(trim(barcode)) > 0),
    identity_id INTEGER NOT NULL REFERENCES sale_identities(id)
) STRICT;

CREATE INDEX ix_identity_barcodes_identity ON identity_barcodes (identity_id);

CREATE TABLE identity_prices (
    id INTEGER PRIMARY KEY,
    identity_id INTEGER NOT NULL REFERENCES sale_identities(id),
    price_rp INTEGER NOT NULL CHECK (price_rp >= 0),
    effective_at_ms INTEGER NOT NULL CHECK (effective_at_ms >= 0),
    changed_by INTEGER NOT NULL REFERENCES users(id),
    reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
    UNIQUE (identity_id, effective_at_ms)
) STRICT;

CREATE INDEX ix_identity_prices_identity_time
    ON identity_prices (identity_id, effective_at_ms, id);

CREATE TABLE package_components (
    package_identity_id INTEGER NOT NULL REFERENCES sale_identities(id),
    composition_version INTEGER NOT NULL CHECK (composition_version > 0),
    component_product_id INTEGER NOT NULL REFERENCES products(id),
    qty_base INTEGER NOT NULL CHECK (qty_base BETWEEN 1 AND 9007199254740991),
    PRIMARY KEY (package_identity_id, composition_version, component_product_id)
) STRICT;

CREATE INDEX ix_package_components_product ON package_components (component_product_id);

INSERT INTO sale_identities (
    product_id, kind, code, label, base_num, base_den, active, ratio_status, version
)
SELECT p.id, 'BASE', 'BASE-P-' || p.id, p.name, 1, 1, 0, 'UNVERIFIED', 1
FROM products p;
