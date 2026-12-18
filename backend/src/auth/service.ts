import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { readUserVersion } from "../../db/src/db.ts";
import { writeAuthAudit } from "./audit.ts";
import { bootstrapFirstAdmin, issueOfflineRecoveryToken, needsFirstAdminSetup } from "./bootstrap.ts";
import {
  AuthRequiredError,
  ConflictError,
  ForbiddenError,
  InvalidCredentialsError,
  NotFoundError,
  ValidationError,
} from "./errors.ts";
import {
  hashPassword,
  spendUnknownUsernameCost,
  verifyPassword,
} from "./password.ts";
import { assertId, assertPassword, assertRole, assertUsername } from "./validation.ts";
import { ACTIVE_ROLES, LOGIN_ROLES, type ActiveRole, type LoginRole, type SessionStore, type SessionUser } from "./session.ts";
import type { SecurityLogger } from "../security/securityLog.ts";

export type UserDto = {
  id: number;
  username: string;
  role: ActiveRole;
  active: boolean;
};

export type CreateUserInput = {
  username: string;
  password: string;
  /** Hanya peran aktif yang dapat dibuat; runtime assertRole tetap memeriksa payload. */
  role: LoginRole;
};

export type UpdateUserInput = {
  active?: boolean;
  role?: LoginRole;
};

export type LoginResult = {
  token: string;
  user: UserDto;
};

export type AuthServiceDeps = {
  sessions: SessionStore;
  securityLog: SecurityLogger;
  now?: () => number;
};

export type AuthService = ReturnType<typeof createAuthService>;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isUniqueConstraint(message: string, column: string): boolean {
  return message.includes("UNIQUE constraint failed") && message.includes(column);
}

export function createAuthService(db: DatabaseSync, deps: AuthServiceDeps) {
  const now = deps.now ?? (() => Date.now());

  function withTransaction<T>(operation: () => T): T {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = operation();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch {
        // Error asli tetap dilempar.
      }
      throw error;
    }
  }

  function requireAdmin(actor: SessionUser): void {
    if (actor.role !== "ADMIN") {
      throw new ForbiddenError();
    }
  }

  /** Pemeriksaan ulang di transaksi agar penonaktifan/perpindahan role tidak lewat. */
  function assertActiveAdmin(actor: SessionUser): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1 || String(row.role) !== "ADMIN") {
      throw new AuthRequiredError("Sesi ADMIN tidak lagi valid.");
    }
  }

  function requireSystemAdmin(actor: SessionUser): void {
    if (actor.role !== "SYSTEM_ADMIN") {
      throw new ForbiddenError("Hanya SYSTEM_ADMIN yang boleh mengakses pemulihan teknis.");
    }
  }

  function assertActiveSystemAdmin(actor: SessionUser): void {
    const row = db
      .prepare("SELECT role, active FROM users WHERE id = ?")
      .get(actor.userId) as { role: string; active: number } | undefined;
    if (!row || Number(row.active) !== 1 || String(row.role) !== "SYSTEM_ADMIN") {
      throw new AuthRequiredError("Sesi SYSTEM_ADMIN tidak lagi valid.");
    }
  }

  function findUserRow(userId: number): {
    id: number;
    username: string;
    role: LoginRole;
    active: boolean;
  } {
    const row = db
      .prepare("SELECT id, username, role, active FROM users WHERE id = ?")
      .get(userId) as
      | { id: number; username: string; role: string; active: number }
      | undefined;
    if (!row) {
      throw new NotFoundError("Akun tidak ditemukan.");
    }
    if (!LOGIN_ROLES.includes(row.role as LoginRole)) {
      throw new NotFoundError("Akun tidak ditemukan.");
    }
    return {
      id: Number(row.id),
      username: String(row.username),
      role: row.role as LoginRole,
      active: Number(row.active) === 1,
    };
  }

  function toDto(user: { id: number; username: string; role: LoginRole; active: boolean }): UserDto {
    return {
      id: user.id,
      username: user.username,
      role: user.role,
      active: user.active,
    };
  }

  return {
    getBootstrapStatus(): { needsSetup: boolean } {
      return { needsSetup: needsFirstAdminSetup(db) };
    },

    bootstrapAdmin(input: { username?: unknown; password?: unknown }): UserDto {
      return bootstrapFirstAdmin(db, {
        username: input?.username,
        password: input?.password,
        nowMs: now(),
      });
    },

    resolveToken(token: string): SessionUser | null {
      return deps.sessions.verify(token);
    },

    /**
     * Login generik: pesan dan status sama untuk username tidak dikenal,
     * sandi salah, dan akun nonaktif (AC-01.02). Biaya komputasi juga serupa.
     */
    login(input: { username?: unknown; password?: unknown }): LoginResult {
      const username = assertUsername(input?.username);
      // Sandi pendek/kosong tetap diproses sebagai kredensial salah (401
      // generik), bukan 422, agar tidak menjadi oracle aturan sandi.
      if (
        typeof input?.password !== "string" ||
        input.password.length === 0 ||
        input.password.length > 1024
      ) {
        throw new ValidationError("password harus berupa teks.", "password");
      }
      const password = input.password;

      const row = db
        .prepare(
          "SELECT id, username, password_hash, role, active FROM users WHERE username = ? COLLATE NOCASE",
        )
        .get(username) as
        | {
            id: number;
            username: string;
            password_hash: string;
            role: string;
            active: number;
          }
        | undefined;

      if (!row) {
        spendUnknownUsernameCost(password);
        deps.securityLog.log({
          action: "LOGIN_FAILED",
          username,
          result: "FAILED",
        });
        throw new InvalidCredentialsError();
      }

      const hashMatches = verifyPassword(password, String(row.password_hash));
      if (!hashMatches || Number(row.active) !== 1) {
        deps.securityLog.log({
          action: "LOGIN_FAILED",
          username,
          userId: Number(row.id),
          result: "FAILED",
        });
        throw new InvalidCredentialsError();
      }

      // V2-WP-015 / V2-WP-058 (fail-closed): SYSTEM_ADMIN diblokir apa pun NODE_ENV-nya
      // kecuali BIZ-21 disetujui eksplisit (POS_BIZ_21_APPROVED=1).
      if (!ACTIVE_ROLES.includes(row.role as ActiveRole)) {
        deps.securityLog.log({
          action: "LOGIN_FAILED",
          username,
          userId: Number(row.id),
          result: "FAILED",
        });
        throw new InvalidCredentialsError();
      }
      if (row.role === "SYSTEM_ADMIN" && process.env.POS_BIZ_21_APPROVED !== "1") {
        deps.securityLog.log({
          action: "LOGIN_FAILED",
          username,
          userId: Number(row.id),
          result: "FAILED",
        });
        throw new InvalidCredentialsError();
      }
      const role: ActiveRole = row.role as ActiveRole;
      const session = deps.sessions.create(Number(row.id));
      return {
        token: session.token,
        user: {
          id: Number(row.id),
          username: String(row.username),
          role,
          active: true,
        },
      };
    },

    logout(actor: SessionUser, token: string): { loggedOut: boolean } {
      const revoked = deps.sessions.revoke(token);
      if (!revoked) {
        throw new AuthRequiredError("Sesi tidak valid atau sudah berakhir.");
      }
      deps.securityLog.log({
        action: "LOGOUT",
        username: actor.username,
        userId: actor.userId,
        result: "OK",
      });
      return { loggedOut: true };
    },

    me(actor: SessionUser): UserDto {
      return {
        id: actor.userId,
        username: actor.username,
        role: actor.role,
        active: true,
      };
    },

    changePassword(actor: SessionUser, input: { oldPassword?: unknown; newPassword?: unknown }): { changed: true } {
      const next = assertPassword(input?.newPassword);
      if (typeof input?.oldPassword !== "string" || input.oldPassword.length === 0 || input.oldPassword.length > 1024) {
        throw new ValidationError("Sandi lama harus diisi.", "oldPassword");
      }
      const old = input.oldPassword;
      return withTransaction(() => {
        if (readUserVersion(db) < 5) {
          throw new ConflictError("Skema database belum mutakhir; jalankan migrasi 0005 terlebih dahulu.");
        }
        const row = db.prepare("SELECT password_hash, active FROM users WHERE id = ?").get(actor.userId) as { password_hash: string; active: number } | undefined;
        if (!row || row.active !== 1) throw new AuthRequiredError();
        if (!verifyPassword(old, row.password_hash)) throw new ValidationError("Sandi lama tidak cocok.", "oldPassword");
        const changedAt = now();
        db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(next), actor.userId);
        // Pensiunkan token recovery yang belum dipakai saat sandi normal diubah.
        db.prepare(
          `UPDATE emergency_recovery_tokens
           SET revoked_at_ms = ?
           WHERE target_user_id = ? AND consumed_at_ms IS NULL AND revoked_at_ms IS NULL`,
        ).run(changedAt, actor.userId);
        writeAuthAudit(db, { actorId: actor.userId, action: "PASSWORD_CHANGED", entityType: "users", entityId: actor.userId, details: {}, nowMs: changedAt });
        deps.sessions.revokeAllForUser(actor.userId);
        return { changed: true };
      });
    },

    resetUserPassword(actor: SessionUser, userId: unknown, input: { newPassword?: unknown }): { changed: true } {
      requireAdmin(actor);
      const id = assertId(userId, "userId");
      const next = assertPassword(input?.newPassword);
      if (id === actor.userId) {
        throw new ValidationError("Gunakan formulir ubah sandi sendiri untuk mengubah sandi Anda.", "userId");
      }
      return withTransaction(() => {
        if (readUserVersion(db) < 5) {
          throw new ConflictError("Skema database belum mutakhir; jalankan migrasi 0005 terlebih dahulu.");
        }
        assertActiveAdmin(actor);
        const target = findUserRow(id);
        const resetAt = now();
        db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(next), target.id);
        db.prepare(
          `UPDATE emergency_recovery_tokens
           SET revoked_at_ms = ?
           WHERE target_user_id = ? AND consumed_at_ms IS NULL AND revoked_at_ms IS NULL`,
        ).run(resetAt, target.id);
        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "PASSWORD_CHANGED",
          entityType: "users",
          entityId: target.id,
          details: { resetByAdmin: true },
          nowMs: resetAt,
        });
        deps.sessions.revokeAllForUser(target.id);
        return { changed: true };
      });
    },

    listUsers(actor: SessionUser): UserDto[] {
      requireAdmin(actor);
      const rows = db
        .prepare("SELECT id, username, role, active FROM users ORDER BY username COLLATE NOCASE")
        .all() as Array<{ id: number; username: string; role: string; active: number }>;
      // Keluarkan baris dengan role di luar LOGIN_ROLES (mis. STOCK_CREW) dari DTO
      // sampai WP-016 agar tidak terjebak di admin/frontend, tanpa menyamarkannya ke CASHIER.
      return rows
        .filter((row) => LOGIN_ROLES.includes(row.role as LoginRole))
        .map((row) =>
          toDto({
            id: Number(row.id),
            username: String(row.username),
            role: row.role as LoginRole,
            active: Number(row.active) === 1,
          }),
        );
    },

    createUser(actor: SessionUser, input: CreateUserInput): UserDto {
      requireAdmin(actor);
      const username = assertUsername(input?.username);
      const password = assertPassword(input?.password);
      const role = assertRole(input?.role);

      return withTransaction(() => {
        if (readUserVersion(db) < 5) {
          throw new ConflictError("Skema database belum mutakhir; jalankan migrasi 0005 terlebih dahulu.");
        }
        assertActiveAdmin(actor);
        const existing = db
          .prepare("SELECT 1 AS found FROM users WHERE username = ? COLLATE NOCASE")
          .get(username) as { found: number } | undefined;
        if (existing) {
          throw new ConflictError("Nama pengguna sudah dipakai.", "username");
        }
        let userId: number;
        try {
          const result = db
            .prepare(
              `INSERT INTO users (username, password_hash, role, active, created_at_ms)
               VALUES (?, ?, ?, 1, ?)`,
            )
            .run(username, hashPassword(password), role, now());
          userId = Number(result.lastInsertRowid);
        } catch (error) {
          if (isUniqueConstraint(errorMessage(error), "users.username")) {
            throw new ConflictError("Nama pengguna sudah dipakai.", "username");
          }
          throw error;
        }
        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "ACCOUNT_CREATED",
          entityType: "users",
          entityId: userId,
          details: { username, role, active: true },
          nowMs: now(),
        });
        return toDto({ id: userId, username, role, active: true });
      });
    },

    updateUser(actor: SessionUser, userId: unknown, input: UpdateUserInput): UserDto {
      requireAdmin(actor);
      const id = assertId(userId, "userId");
      const hasActive = input?.active !== undefined;
      const hasRole = input?.role !== undefined;
      if (!hasActive && !hasRole) {
        throw new ValidationError("Tidak ada perubahan akun.", "patch");
      }
      if (hasActive && typeof input.active !== "boolean") {
        throw new ValidationError("active harus boolean.", "active");
      }
      const nextRole = hasRole ? assertRole(input.role, "role") : null;

      return withTransaction(() => {
        if (readUserVersion(db) < 5) {
          throw new ConflictError("Skema database belum mutakhir; jalankan migrasi 0005 terlebih dahulu.");
        }
        assertActiveAdmin(actor);
        const current = findUserRow(id);
        const nextActive = hasActive ? (input.active as boolean) : current.active;

        // Jangan hilangkan satu-satunya ADMIN aktif (AUTHORIZATION.md §3).
        const demotingOrDisabling =
          !nextActive || (nextRole !== null && nextRole !== "ADMIN");
        if (current.active && current.role === "ADMIN" && demotingOrDisabling) {
          const admins = db
            .prepare("SELECT COUNT(*) AS total FROM users WHERE role = 'ADMIN' AND active = 1")
            .get() as { total: number };
          if (Number(admins.total) <= 1) {
            throw new ConflictError(
              "Tidak dapat menonaktifkan atau menurunkan admin terakhir.",
              "active",
            );
          }
        }

        if (hasActive && nextActive !== current.active) {
          db.prepare("UPDATE users SET active = ? WHERE id = ?").run(
            nextActive ? 1 : 0,
            id,
          );
          writeAuthAudit(db, {
            actorId: actor.userId,
            action: nextActive ? "ACCOUNT_ENABLED" : "ACCOUNT_DISABLED",
            entityType: "users",
            entityId: id,
            details: { username: current.username, active: nextActive },
            nowMs: now(),
          });
        }
        if (nextRole !== null && nextRole !== current.role) {
          db.prepare("UPDATE users SET role = ? WHERE id = ?").run(nextRole, id);
          writeAuthAudit(db, {
            actorId: actor.userId,
            action: "ROLE_CHANGED",
            entityType: "users",
            entityId: id,
            details: {
              username: current.username,
              oldRole: current.role,
              newRole: nextRole,
            },
            nowMs: now(),
          });
        }

        // Sesi target dicabut saat status/role berubah agar izin lama tidak menetap.
        if (
          (hasActive && nextActive !== current.active) ||
          (nextRole !== null && nextRole !== current.role)
        ) {
          deps.sessions.revokeAllForUser(id);
        }

        return findUserRow(id);
      });
    },

    getSystemHealth(actor: SessionUser) {
      if (actor.role !== "ADMIN" && actor.role !== "SYSTEM_ADMIN") {
        throw new ForbiddenError("Hanya ADMIN atau SYSTEM_ADMIN yang boleh memeriksa kesehatan lokal.");
      }
      // Pemeriksaan ringan (tanpa full table/FK scan pada request POS aktif).
      const ping = db.prepare("SELECT 1 AS ok").get() as { ok: number } | undefined;
      const quick = db.prepare("PRAGMA quick_check(1)").get() as { quick_check?: string } | undefined;
      const integrity = quick?.quick_check ?? "unknown";
      const schemaVersion = readUserVersion(db);
      return {
        status: ping?.ok === 1 && integrity === "ok" && schemaVersion >= 5 ? "ok" : "degraded",
        offlineReady: true,
        timestampMs: now(),
        db: {
          integrity,
          schemaVersion,
        },
      };
    },

    issueRecoveryToken(
      actor: SessionUser,
      input: { targetUserId?: unknown; ttlMs?: unknown },
    ) {
      requireSystemAdmin(actor);
      const targetUserId = assertId(input?.targetUserId, "targetUserId");
      let ttlMs: number | undefined;
      if (input?.ttlMs !== undefined) {
        if (typeof input.ttlMs !== "number" || !Number.isSafeInteger(input.ttlMs)) {
          throw new ValidationError("ttlMs harus berupa bilangan bulat.", "ttlMs");
        }
        ttlMs = input.ttlMs;
      }
      return withTransaction(() => {
        assertActiveSystemAdmin(actor);
        return issueOfflineRecoveryToken(db, {
          targetUserId,
          issuedBy: actor.userId,
          ttlMs,
          nowMs: now(),
        });
      });
    },

    revokeRecoveryToken(actor: SessionUser, tokenIdInput: unknown): { revoked: boolean } {
      requireSystemAdmin(actor);
      const tokenId = assertId(tokenIdInput, "tokenId");
      return withTransaction(() => {
        assertActiveSystemAdmin(actor);
        const existing = db
          .prepare(
            "SELECT id, target_user_id, consumed_at_ms, revoked_at_ms FROM emergency_recovery_tokens WHERE id = ?",
          )
          .get(tokenId) as
          | {
              id: number;
              target_user_id: number;
              consumed_at_ms: number | null;
              revoked_at_ms: number | null;
            }
          | undefined;
        if (!existing) {
          throw new NotFoundError("Token pemulihan tidak ditemukan.");
        }
        if (existing.consumed_at_ms !== null || existing.revoked_at_ms !== null) {
          throw new ConflictError("Token pemulihan sudah dipakai atau dicabut.", "tokenId");
        }
        const revokedAt = now();
        db.prepare("UPDATE emergency_recovery_tokens SET revoked_at_ms = ? WHERE id = ?").run(
          revokedAt,
          tokenId,
        );
        writeAuthAudit(db, {
          actorId: actor.userId,
          action: "EMERGENCY_RECOVERY_REVOKED",
          entityType: "emergency_recovery_tokens",
          entityId: tokenId,
          details: { targetUserId: Number(existing.target_user_id) },
          nowMs: revokedAt,
        });
        return { revoked: true };
      });
    },

    consumeRecoveryToken(input: { token?: unknown; newPassword?: unknown }): {
      recovered: boolean;
      userId: number;
      username: string;
    } {
      if (typeof input?.token !== "string" || input.token.trim().length === 0) {
        throw new ValidationError("Token pemulihan wajib diisi.", "token");
      }
      const rawToken = input.token.trim();
      const newPassword = assertPassword(input?.newPassword, "newPassword");
      const tokenHash = createHash("sha256").update(rawToken).digest();
      const currentMs = now();

      return withTransaction(() => {
        const record = db
          .prepare(
            `SELECT id, target_user_id, expires_at_ms, consumed_at_ms, revoked_at_ms
             FROM emergency_recovery_tokens
             WHERE token_hash = ?`,
          )
          .get(tokenHash) as
          | {
              id: number;
              target_user_id: number;
              expires_at_ms: number;
              consumed_at_ms: number | null;
              revoked_at_ms: number | null;
            }
          | undefined;

        if (
          !record ||
          record.consumed_at_ms !== null ||
          record.revoked_at_ms !== null ||
          currentMs >= Number(record.expires_at_ms)
        ) {
          deps.securityLog.log({
            action: "ACCESS_DENIED",
            result: "DENIED",
          });
          throw new InvalidCredentialsError(
            "Token pemulihan tidak valid, sudah dipakai, dicabut, atau kedaluwarsa.",
          );
        }

        const targetId = Number(record.target_user_id);
        const target = db
          .prepare("SELECT id, username, role, active FROM users WHERE id = ?")
          .get(targetId) as { id: number; username: string; role: string; active: number } | undefined;
        if (!target || target.role !== "ADMIN") {
          throw new NotFoundError("Akun ADMIN target tidak ditemukan.");
        }
        // Bedakan ADMIN terkunci (active=1) vs ADMIN sengaja dinonaktifkan (active=0).
        if (Number(target.active) !== 1) {
          deps.securityLog.log({
            action: "ACCESS_DENIED",
            username: String(target.username),
            userId: targetId,
            result: "DENIED",
          });
          throw new ForbiddenError(
            "Akun ADMIN ini dinonaktifkan secara administratif dan tidak dapat diaktifkan ulang lewat token pemulihan.",
          );
        }

        db.prepare("UPDATE emergency_recovery_tokens SET consumed_at_ms = ? WHERE id = ?").run(
          currentMs,
          Number(record.id),
        );
        db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
          hashPassword(newPassword),
          targetId,
        );
        writeAuthAudit(db, {
          actorId: targetId,
          action: "EMERGENCY_RECOVERY_CONSUMED",
          entityType: "emergency_recovery_tokens",
          entityId: Number(record.id),
          details: { targetUserId: targetId, unlocked: true },
          nowMs: currentMs,
        });
        writeAuthAudit(db, {
          actorId: targetId,
          action: "PASSWORD_CHANGED",
          entityType: "users",
          entityId: targetId,
          details: { emergencyRecovery: true },
          nowMs: currentMs,
        });
        deps.sessions.revokeAllForUser(targetId);
        return {
          recovered: true,
          userId: targetId,
          username: String(target.username),
        };
      });
    },
  };
}
