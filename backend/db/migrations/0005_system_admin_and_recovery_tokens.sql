-- ===========================================================================
-- Migrasi    : 0005_system_admin_and_recovery_tokens.sql
-- Deskripsi  : Tambah role STOCK_CREW dan SYSTEM_ADMIN pada users.role serta
--              tabel emergency_recovery_tokens (§11.5, FR-077, V2-WP-058).
-- Aturan     :
--   * Jangan ubah migrasi lama 0001..0004.
--   * Runner menonaktifkan foreign_keys sementara hanya untuk rebuild tabel
--     users lalu menyalakan kembali dan menjalankan foreign_key_check.
-- ===========================================================================

CREATE TABLE users_new (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (length(trim(username)) > 0),
    password_hash TEXT NOT NULL CHECK (length(password_hash) > 0),
    role TEXT NOT NULL CHECK (role IN ('ADMIN', 'CASHIER', 'STOCK_CREW', 'SYSTEM_ADMIN')),
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0)
) STRICT;

INSERT INTO users_new (id, username, password_hash, role, active, created_at_ms)
SELECT id, username, password_hash, role, active, created_at_ms FROM users;

DROP TABLE users;
ALTER TABLE users_new RENAME TO users;

CREATE TABLE emergency_recovery_tokens (
    id INTEGER PRIMARY KEY,
    token_hash BLOB NOT NULL UNIQUE CHECK (length(token_hash) = 32),
    target_user_id INTEGER NOT NULL REFERENCES users(id),
    issued_by INTEGER REFERENCES users(id),
    expires_at_ms INTEGER NOT NULL CHECK (expires_at_ms > 0),
    consumed_at_ms INTEGER CHECK (consumed_at_ms >= 0),
    revoked_at_ms INTEGER CHECK (revoked_at_ms >= 0),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0)
) STRICT;

CREATE INDEX ix_recovery_target ON emergency_recovery_tokens (target_user_id);
