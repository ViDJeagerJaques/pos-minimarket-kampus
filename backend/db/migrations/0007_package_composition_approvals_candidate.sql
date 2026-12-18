-- ===========================================================================
-- Migrasi    : 0007_package_composition_approvals_candidate.sql
-- Deskripsi  : Persetujuan eksplisit versi komposisi paket kandidat untuk
--              V2-WP-017. Dampak stok paket hanya boleh memakai versi yang
--              tercatat di sini, bukan versi terbaru secara implisit.
-- Aturan     :
--   * Aditif; tidak mengubah migrasi 0001..0006.
--   * Baris persetujuan tidak mengaktifkan identitas jual. Aktivasi toko tetap
--     menunggu penerimaan dan keputusan BIZ-01..03.
--   * Satuan dasar, rasio, dan kebijakan pembulatan disimpan bersama versi
--     komposisi agar persetujuan terikat ke konversi yang persis.
-- ===========================================================================

CREATE TABLE package_composition_approvals (
    package_identity_id INTEGER PRIMARY KEY REFERENCES sale_identities(id),
    composition_version INTEGER NOT NULL CHECK (composition_version > 0),
    base_num INTEGER NOT NULL CHECK (base_num = 1),
    base_den INTEGER NOT NULL CHECK (base_den = 1),
    rounding_policy TEXT NOT NULL CHECK (rounding_policy = 'EXACT'),
    approved_by INTEGER NOT NULL REFERENCES users(id),
    approved_at_ms INTEGER NOT NULL CHECK (approved_at_ms >= 0)
) STRICT;
