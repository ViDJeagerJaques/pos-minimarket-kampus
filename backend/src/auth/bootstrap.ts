import { createHash, randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { writeAuthAudit } from "./audit.ts";
import { ConflictError, NotFoundError, ValidationError } from "./errors.ts";
import { hashPassword } from "./password.ts";
import type { UserDto } from "./service.ts";
import { assertPassword, assertUsername } from "./validation.ts";

export function hasAnyUser(db: DatabaseSync): boolean {
  const row = db
    .prepare("SELECT EXISTS(SELECT 1 FROM users) AS has_users")
    .get() as { has_users: number } | undefined;
  return Number(row?.has_users ?? 0) === 1;
}

const RESERVED_DEMO_USERNAMES = new Set([
  "demo.admin",
  "demo.kasir.pagi",
  "demo.kasir.sore",
]);

function hasDemoSeedRun(db: DatabaseSync): boolean {
  const seedTable = db
    .prepare("SELECT 1 AS found FROM sqlite_master WHERE type = 'table' AND name = 'demo_seed_runs'")
    .get() as { found: number } | undefined;
  if (!seedTable) {
    return false;
  }
  const run = db
    .prepare("SELECT 1 AS found FROM demo_seed_runs WHERE run_key = 'demo-synthetic-v1'")
    .get() as { found: number } | undefined;
  return Boolean(run);
}

function countRealUsers(db: DatabaseSync): number {
  const seededDemo = hasDemoSeedRun(db);
  const existing = db
    .prepare(
      seededDemo
        ? `SELECT COUNT(*) AS total FROM users
           WHERE NOT (
             (id = 1 AND username = 'demo.admin' AND role = 'ADMIN')
             OR (id = 2 AND username = 'demo.kasir.pagi' AND role = 'CASHIER')
             OR (id = 3 AND username = 'demo.kasir.sore' AND role = 'CASHIER')
           )`
        : "SELECT COUNT(*) AS total FROM users",
    )
    .get() as { total: number };
  return Number(existing.total);
}

export function needsFirstAdminSetup(db: DatabaseSync): boolean {
  const table = db
    .prepare("SELECT 1 AS found FROM sqlite_master WHERE type = 'table' AND name = 'users'")
    .get() as { found: number } | undefined;
  if (!table) {
    return false;
  }
  if (countRealUsers(db) > 0) {
    return false;
  }
  const usable = db
    .prepare(
      "SELECT EXISTS(SELECT 1 FROM users WHERE active = 1 AND password_hash != 'DEMO_LOCKED_NO_LOGIN') AS has_usable",
    )
    .get() as { has_usable: number } | undefined;
  return Number(usable?.has_usable ?? 0) === 0;
}

/**
 * Membuat akun ADMIN pertama secara atomik hanya ketika belum ada akun asli.
 * Dipakai bersama oleh CLI `bootstrap-admin` dan endpoint setup awal `POST /auth/bootstrap-admin`.
 */
export function bootstrapFirstAdmin(
  db: DatabaseSync,
  input: { username?: unknown; password?: unknown; nowMs?: number },
): UserDto {
  const nowMs = input?.nowMs ?? Date.now();

  db.exec("BEGIN IMMEDIATE");
  try {
    const table = db
      .prepare("SELECT 1 AS found FROM sqlite_master WHERE type = 'table' AND name = 'users'")
      .get() as { found: number } | undefined;
    if (!table) {
      throw new Error("Tabel users tidak tersedia.");
    }
    if (!needsFirstAdminSetup(db)) {
      throw new ConflictError(
        "Bootstrap ADMIN hanya berlaku saat belum ada akun asli. Buat akun tambahan lewat endpoint ADMIN.",
        "username",
      );
    }
    const username = assertUsername(input?.username);
    if (RESERVED_DEMO_USERNAMES.has(username.toLowerCase())) {
      throw new ConflictError(
        "Username demo dicadangkan untuk seed DEMO; gunakan username admin asli.",
        "username",
      );
    }
    const password = assertPassword(input?.password);
    const result = db
      .prepare(
        `INSERT INTO users (username, password_hash, role, active, created_at_ms)
         VALUES (?, ?, 'ADMIN', 1, ?)`,
      )
      .run(username, hashPassword(password), nowMs);
    const adminId = Number(result.lastInsertRowid);
    writeAuthAudit(db, {
      actorId: adminId,
      action: "ACCOUNT_CREATED",
      entityType: "users",
      entityId: adminId,
      details: { username, role: "ADMIN", active: true, bootstrap: true },
      nowMs,
    });
    db.exec("COMMIT");
    return { id: adminId, username, role: "ADMIN", active: true };
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Error asli tetap dilempar.
    }
    throw error;
  }
}

const DEFAULT_RECOVERY_TTL_MS = 15 * 60_000;
const MIN_RECOVERY_TTL_MS = 60_000;
const MAX_RECOVERY_TTL_MS = 60 * 60_000;

export type IssuedRecoveryToken = {
  tokenId: number;
  token: string;
  targetUserId: number;
  expiresAtMs: number;
};

/**
 * Menerbitkan emergency_recovery_tokens secara offline (hanya hash SHA-256 yang
 * disimpan di SQLite, sekali pakai, kedaluwarsa singkat, teraudit).
 */
export function issueOfflineRecoveryToken(
  db: DatabaseSync,
  input: { targetUserId: number; issuedBy?: number | null; ttlMs?: number; nowMs?: number },
): IssuedRecoveryToken {
  const nowMs = input.nowMs ?? Date.now();
  const ttlMs = input.ttlMs ?? DEFAULT_RECOVERY_TTL_MS;
  if (!Number.isSafeInteger(ttlMs) || ttlMs < MIN_RECOVERY_TTL_MS || ttlMs > MAX_RECOVERY_TTL_MS) {
    throw new ValidationError(
      `ttlMs harus antara ${MIN_RECOVERY_TTL_MS} dan ${MAX_RECOVERY_TTL_MS} ms.`,
      "ttlMs",
    );
  }
  const target = db
    .prepare("SELECT id, username, role FROM users WHERE id = ?")
    .get(input.targetUserId) as { id: number; username: string; role: string } | undefined;
  if (!target || target.role !== "ADMIN") {
    throw new NotFoundError("Akun ADMIN target tidak ditemukan.");
  }
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest();
  const expiresAtMs = nowMs + ttlMs;
  const auditActorId = input.issuedBy ?? target.id;

  const result = db
    .prepare(
      `INSERT INTO emergency_recovery_tokens
         (token_hash, target_user_id, issued_by, expires_at_ms, created_at_ms)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(tokenHash, target.id, input.issuedBy ?? null, expiresAtMs, nowMs);
  const tokenId = Number(result.lastInsertRowid);
  writeAuthAudit(db, {
    actorId: auditActorId,
    action: "EMERGENCY_RECOVERY_ISSUED",
    entityType: "emergency_recovery_tokens",
    entityId: tokenId,
    details: {
      targetUserId: target.id,
      issuedBy: input.issuedBy ?? null,
      expiresAtMs,
    },
    nowMs,
  });
  return { tokenId, token, targetUserId: target.id, expiresAtMs };
}
