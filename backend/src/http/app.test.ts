import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { request as httpRequest } from "node:http";
import { createServer as createNetServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  createTempDatabase,
  FIXED_NOW,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { createDemoConfigManager } from "../sync/sheetsDemoConfig.ts";
import { createAuthService, type AuthService } from "../auth/service.ts";
import { createSessionStore, type SessionStore } from "../auth/session.ts";
import { hashPassword } from "../auth/password.ts";
import { createCatalogService } from "../catalog/service.ts";
import { createReceivingService } from "../receiving/service.ts";
import {
  createAllocationCandidateService,
  createCheckoutService,
  createCreditCandidateService,
  createMemberCandidateService,
} from "../checkout/service.ts";
import { createPrintService } from "../print/service.ts";
import { createReportService, queryMemberBillingSummary } from "../reports/service.ts";
import { createShiftService } from "../shift/service.ts";
import { createSecurityLogger, type SecurityLogger } from "../security/securityLog.ts";
import {
  createLoginRateLimiter,
  type LoginRateLimiter,
} from "../security/loginRateLimiter.ts";
import { authorizeRoute, isRoleGloballyAllowed, startHttpServer, type RunningServer } from "./app.ts";
import { parseArgs as parseHttpCliArgs } from "./cli.ts";

function makeRuntimePassword(prefix = "pw"): string {
  return `${prefix}-${randomBytes(12).toString("hex")}`;
}

function makeRuntimeSecret(): Buffer {
  return randomBytes(32);
}

const ADMIN_PASSWORD = makeRuntimePassword("admin-http");
const CASHIER_PASSWORD = makeRuntimePassword("cashier-http");
const DEFAULT_SECRET = makeRuntimeSecret();

type ServerHandle = {
  running: RunningServer;
  sessions: SessionStore;
  auth: AuthService;
  securityLines: string[];
};

function startServerFor(
  db: DatabaseSync,
  secret: Buffer = DEFAULT_SECRET,
  options: {
    sheetsConfig?: ReturnType<typeof createDemoConfigManager>;
    maxBodyBytes?: number;
    port?: number;
    loginRateLimiter?: LoginRateLimiter;
    loginIpRateLimiter?: LoginRateLimiter;
    now?: () => number;
  } = {},
): Promise<ServerHandle> {
  const securityLines: string[] = [];
  const sessions = createSessionStore(db, {
    secret,
    ttlMs: 12 * 60 * 60 * 1000,
    now: options.now,
  });
  const securityLog: SecurityLogger = createSecurityLogger({
    sink: (line) => securityLines.push(line),
    now: options.now,
  });
  const auth = createAuthService(db, { sessions, securityLog, now: options.now });
  const catalog = createCatalogService(db, { now: options.now });
  return startHttpServer({
    auth,
    sessions,
    securityLog,
    catalog,
    sheetsConfig: options.sheetsConfig,
    loginRateLimiter: options.loginRateLimiter,
    loginIpRateLimiter: options.loginIpRateLimiter,
    now: options.now,
    maxBodyBytes: options.maxBodyBytes,
    port: options.port,
  }).then((running) => ({ running, sessions, auth, securityLines }));
}

function insertUser(
  db: DatabaseSync,
  user: { id: number; username: string; password: string; role: "ADMIN" | "CASHIER"; active?: number },
): void {
  db.prepare(
    `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(user.id, user.username, hashPassword(user.password), user.role, user.active ?? 1, FIXED_NOW);
}

function createDatabase(): {
  database: ReturnType<typeof createTempDatabase>;
  db: DatabaseSync;
} {
  const database = createTempDatabase("pos-http-test-");
  const db = database.open();
  migrateFresh(database);
  insertUser(db, { id: 1, username: "admin.http", password: ADMIN_PASSWORD, role: "ADMIN" });
  insertUser(db, { id: 2, username: "kasir.http", password: CASHIER_PASSWORD, role: "CASHIER" });
  return { database, db };
}

type CallOptions = {
  method?: string;
  token?: string;
  payload?: string;
  contentType?: string;
  origin?: string;
};

async function call(base: string, path: string, options: CallOptions = {}) {
  const headers: Record<string, string> = {};
  if (options.token !== undefined) {
    headers.authorization = `Bearer ${options.token}`;
  }
  if (options.payload !== undefined) {
    headers["content-type"] = options.contentType ?? "application/json";
  }
  if (options.origin !== undefined) {
    headers.origin = options.origin;
  }
  const method = options.method ?? (options.payload !== undefined ? "POST" : "GET");
  const response = await fetch(`${base}/api/v1${path}`, {
    method,
    headers,
    body: options.payload,
  });
  const text = await response.text();
  let json: unknown = null;
  try {
    json = text.length > 0 ? (JSON.parse(text) as unknown) : null;
  } catch {
    json = null;
  }
  return { status: response.status, headers: response.headers, json, text };
}

async function login(base: string, username: string, password: string) {
  return call(base, "/auth/login", {
    method: "POST",
    payload: JSON.stringify({ username, password }),
  });
}

function rawRequest(
  base: string,
  path: string,
  headers: Record<string, string>,
  method = "GET",
): Promise<{ status: number; body: string }> {
  const url = new URL(`${base}/api/v1${path}`);
  return new Promise((resolve, reject) => {
    const request = httpRequest(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method,
        headers,
      },
      (response) => {
        let body = "";
        response.on("data", (chunk: Buffer) => {
          body += chunk.toString("utf8");
        });
        response.on("end", () => resolve({ status: response.statusCode ?? 0, body }));
      },
    );
    request.on("error", reject);
    request.end();
  });
}

function countRows(db: DatabaseSync, table: string): number {
  return Number(
    (db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total,
  );
}

test("AC-01.01/AC-01.02 via HTTP: login, /auth/me, kegagalan generik, dan transport loopback", async () => {
  const { database, db } = createDatabase();
  const handle = await startServerFor(db);
  try {
    const base = handle.running.url;
    const ok = await login(base, "admin.http", ADMIN_PASSWORD);
    assert.equal(ok.status, 200);
    const loginData = (ok.json as { data: { token: string; user: { role: string } } }).data;
    assert.equal(loginData.user.role, "ADMIN");
    assert.equal(typeof loginData.token, "string");

    const me = await call(base, "/auth/me", { token: loginData.token });
    assert.equal(me.status, 200);
    assert.deepEqual((me.json as { data: { username: string; role: string } }).data, {
      id: 1,
      username: "admin.http",
      role: "ADMIN",
      active: true,
    });

    const expectedMessage =
      "Nama pengguna atau kata sandi salah, atau akun tidak dapat dipakai.";
    for (const attempt of [
      { username: "admin.http", password: makeRuntimePassword("wrong") },
      { username: "tidak.ada", password: ADMIN_PASSWORD },
    ]) {
      const failed = await login(base, attempt.username, attempt.password);
      assert.equal(failed.status, 401);
      const error = (failed.json as { error: { code: string; message: string } }).error;
      assert.equal(error.code, "INVALID_CREDENTIALS");
      assert.equal(error.message, expectedMessage);
    }

    const noToken = await call(base, "/auth/me");
    assert.equal(noToken.status, 401);
    assert.equal((noToken.json as { error: { code: string } }).error.code, "AUTH_REQUIRED");
    const badToken = await call(base, "/auth/me", { token: "token-palsu" });
    assert.equal(badToken.status, 401);

    const badHost = await rawRequest(base, "/auth/me", { host: "evil.example" });
    assert.equal(badHost.status, 403);
    const badOrigin = await call(base, "/auth/me", {
      token: loginData.token,
      origin: "http://evil.example",
    });
    assert.equal(badOrigin.status, 403);
    const unknown = await call(base, "/tidak-ada", { token: loginData.token });
    assert.equal(unknown.status, 404);
    const wrongType = await call(base, "/auth/login", {
      method: "POST",
      payload: JSON.stringify({ username: "admin.http", password: ADMIN_PASSWORD }),
      contentType: "text/plain",
    });
    assert.equal(wrongType.status, 422);
    const badJson = await call(base, "/auth/login", {
      method: "POST",
      payload: "{bukan-json",
    });
    assert.equal(badJson.status, 422);
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("AC-01.03 via HTTP: CASHIER ditolak 403 pada endpoint ADMIN tanpa perubahan DB", async () => {
  const { database, db } = createDatabase();
  const handle = await startServerFor(db);
  try {
    const base = handle.running.url;
    const cashier = await login(base, "kasir.http", CASHIER_PASSWORD);
    const cashierToken = (cashier.json as { data: { token: string } }).data.token;

    const usersBefore = countRows(db, "users");
    const auditBefore = countRows(db, "audit_log");

    const deniedCreate = await call(base, "/users", {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        username: "kasir.hendak.dibuat",
        password: makeRuntimePassword("denied"),
        role: "CASHIER",
      }),
    });
    assert.equal(deniedCreate.status, 403);
    assert.equal((deniedCreate.json as { error: { code: string } }).error.code, "FORBIDDEN");
    const deniedList = await call(base, "/users", { token: cashierToken });
    assert.equal(deniedList.status, 403);
    assert.equal(countRows(db, "users"), usersBefore);
    assert.equal(countRows(db, "audit_log"), auditBefore);
    assert.ok(
      handle.securityLines.some((line) => line.includes("ACCESS_DENIED")),
      "penolakan role dicatat di log keamanan",
    );
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("AC-01.04 via HTTP: ADMIN membuat/menonaktifkan akun; sesi target mati; logout replay 401", async () => {
  const { database, db } = createDatabase();
  const handle = await startServerFor(db);
  try {
    const base = handle.running.url;
    const admin = await login(base, "admin.http", ADMIN_PASSWORD);
    const adminToken = (admin.json as { data: { token: string } }).data.token;

    const createdUserPassword = makeRuntimePassword("baru-http");
    const created = await call(base, "/users", {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({
        username: "kasir.baru.http",
        password: createdUserPassword,
        role: "CASHIER",
      }),
    });
    assert.equal(created.status, 201);
    const newUser = (created.json as { data: { id: number; active: boolean } }).data;
    assert.equal(newUser.active, true);

    const newLogin = await login(base, "kasir.baru.http", createdUserPassword);
    const newToken = (newLogin.json as { data: { token: string } }).data.token;
    assert.equal((await call(base, "/auth/me", { token: newToken })).status, 200);

    const disabled = await call(base, `/users/${newUser.id}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: false }),
    });
    assert.equal(disabled.status, 200);
    assert.equal((disabled.json as { data: { active: boolean } }).data.active, false);
    assert.equal((await call(base, "/auth/me", { token: newToken })).status, 401);

    const reEnabled = await call(base, `/users/${newUser.id}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: true }),
    });
    assert.equal(reEnabled.status, 200);

    const lastAdmin = await call(base, "/users/1", {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: false }),
    });
    assert.equal(lastAdmin.status, 409);

    const missing = await call(base, "/users/9999", {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: false }),
    });
    assert.equal(missing.status, 404);

    const logout = await call(base, "/auth/logout", { method: "POST", token: adminToken });
    assert.equal(logout.status, 200);
    assert.equal((await call(base, "/auth/me", { token: adminToken })).status, 401);
    const replayLogout = await call(base, "/auth/logout", { method: "POST", token: adminToken });
    assert.equal(replayLogout.status, 401);
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("Restart backend: token proses lama tidak valid; sesi tersimpan di SQLite", async () => {
  const { database, db } = createDatabase();
  let handle = await startServerFor(db, makeRuntimeSecret());
  try {
    const first = await login(handle.running.url, "admin.http", ADMIN_PASSWORD);
    const oldToken = (first.json as { data: { token: string } }).data.token;
    assert.equal((await call(handle.running.url, "/auth/me", { token: oldToken })).status, 200);
    await handle.running.close();

    handle = await startServerFor(db, makeRuntimeSecret());
    assert.equal((await call(handle.running.url, "/auth/me", { token: oldToken })).status, 401);
    const sessionsPersisted = countRows(db, "sessions");
    assert.ok(sessionsPersisted >= 1, "baris sesi tetap ada di SQLite");
    const again = await login(handle.running.url, "admin.http", ADMIN_PASSWORD);
    assert.equal(again.status, 200);
    const newToken = (again.json as { data: { token: string } }).data.token;
    assert.equal((await call(handle.running.url, "/auth/me", { token: newToken })).status, 200);
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("Batas ukuran body ditolak; audit/log keamanan tidak bocor sandi/token", async () => {
  const { database, db } = createDatabase();
  const tiny = await startServerFor(db, DEFAULT_SECRET, { maxBodyBytes: 10 });
  try {
    const big = await call(tiny.running.url, "/auth/login", {
      method: "POST",
      payload: JSON.stringify({ username: "admin.http", password: ADMIN_PASSWORD }),
    });
    assert.equal(big.status, 422);
  } finally {
    await tiny.running.close();
  }

  const handle = await startServerFor(db);
  try {
    const base = handle.running.url;
    const failed = await login(base, "kasir.http", makeRuntimePassword("wrong"));
    assert.equal(failed.status, 401);
    const ok = await login(base, "kasir.http", CASHIER_PASSWORD);
    const token = (ok.json as { data: { token: string } }).data.token;
    await call(base, "/auth/logout", { method: "POST", token });

    const auditBlob = JSON.stringify(
      (db.prepare("SELECT * FROM audit_log").all() as Array<Record<string, unknown>>).map(
        (row) => ({ ...row }),
      ),
    );
    const securityBlob = handle.securityLines.join("\n");
    for (const secret of [ADMIN_PASSWORD, CASHIER_PASSWORD, token, "scrypt$"]) {
      assert.equal(auditBlob.includes(secret), false, `audit memuat ${secret}`);
      assert.equal(securityBlob.includes(secret), false, `security log memuat ${secret}`);
    }
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("Rate limiter login: validasi jendela, HTTP 429 generik untuk user terdaftar & tak dikenal, pemulihan setelah cooldown", async () => {
  assert.throws(() => createLoginRateLimiter({ windowMs: 0 }), /windowMs/);
  assert.throws(() => createLoginRateLimiter({ windowMs: 60 * 60 * 1000 + 1 }), /windowMs/);
  assert.throws(() => createLoginRateLimiter({ maxAttempts: 0 }), /maxAttempts/);
  assert.doesNotThrow(() => createLoginRateLimiter({ windowMs: 60 * 60 * 1000, maxAttempts: 5 }));

  const { database, db } = createDatabase();
  let fakeNow = FIXED_NOW;
  const windowMs = 10_000;
  const limiter = createLoginRateLimiter({
    maxAttempts: 3,
    windowMs,
    now: () => fakeNow,
  });
  const handle = await startServerFor(db, DEFAULT_SECRET, {
    loginRateLimiter: limiter,
    now: () => fakeNow,
  });

  try {
    const base = handle.running.url;

    // 1. User terdaftar gagal 3x -> 401; percobaan ke-4 -> 429 dengan Retry-After & retryable=true
    for (let i = 0; i < 3; i += 1) {
      const fail = await login(base, "kasir.http", "sandi-salah");
      assert.equal(fail.status, 401);
    }
    const blockedKnown = await login(base, "kasir.http", CASHIER_PASSWORD);
    assert.equal(blockedKnown.status, 429);
    assert.ok(Number(blockedKnown.headers.get("retry-after")) >= 1);
    const knownErr = (blockedKnown.json as {
      error: { code: string; message: string; retryable: boolean };
    }).error;
    assert.equal(knownErr.code, "LOGIN_RATE_LIMITED");
    assert.equal(knownErr.retryable, true);

    // 2. User tidak terdaftar juga mendapat 401 3x lalu 429 dengan pesan identik (tidak bocor registrasi)
    for (let i = 0; i < 3; i += 1) {
      const failUnknown = await login(base, "tidak.terdaftar.http", "sandi-salah");
      assert.equal(failUnknown.status, 401);
    }
    const blockedUnknown = await login(base, "tidak.terdaftar.http", "sandi-lain");
    assert.equal(blockedUnknown.status, 429);
    assert.ok(Number(blockedUnknown.headers.get("retry-after")) >= 1);
    const unknownErr = (blockedUnknown.json as {
      error: { code: string; message: string; retryable: boolean };
    }).error;
    assert.equal(unknownErr.code, knownErr.code);
    assert.equal(unknownErr.message, knownErr.message);
    assert.equal(unknownErr.retryable, true);

    // 3. Setelah masa tunggu (cooldown) berakhir, login yang benar berhasil (200)
    fakeNow += windowMs + 1;
    const recovered = await login(base, "kasir.http", CASHIER_PASSWORD);
    assert.equal(recovered.status, 200);
    const token = (recovered.json as { data: { token: string } }).data.token;
    assert.ok(token.length > 0);

    // 4. Pastikan password & token tidak pernah bocor ke security log
    const securityBlob = handle.securityLines.join("\n");
    for (const secret of [CASHIER_PASSWORD, "sandi-salah", token]) {
      assert.equal(securityBlob.includes(secret), false, `security log bocor: ${secret}`);
    }
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("Rate limiter per-IP: banyak username berbeda dibatasi 429, cooldown pulih, login normal tidak terganggu", async () => {
  const { database, db } = createDatabase();
  let fakeNow = FIXED_NOW;
  const windowMs = 10_000;
  const userLimiter = createLoginRateLimiter({
    maxAttempts: 5,
    windowMs,
    now: () => fakeNow,
  });
  const ipLimiter = createLoginRateLimiter({
    maxAttempts: 4,
    windowMs,
    now: () => fakeNow,
  });
  const handle = await startServerFor(db, DEFAULT_SECRET, {
    loginRateLimiter: userLimiter,
    loginIpRateLimiter: ipLimiter,
    now: () => fakeNow,
  });

  try {
    const base = handle.running.url;

    // 1. Login normal bergantian dari satu IP (lebih dari maxAttempts=4) tetap selalu 200.
    for (let i = 0; i < 6; i += 1) {
      const ok =
        i % 2 === 0
          ? await login(base, "admin.http", ADMIN_PASSWORD)
          : await login(base, "kasir.http", CASHIER_PASSWORD);
      assert.equal(ok.status, 200);
    }

    // 2. Percobaan gagal dengan 4 username berbeda dari IP yang sama -> semua 401.
    for (let i = 1; i <= 4; i += 1) {
      const fail = await login(base, `spray.user.${i}`, "sandi-salah");
      assert.equal(fail.status, 401);
    }

    // 3. Username ke-5 (termasuk username valid) dari IP yang sama -> ditolak 429 generik.
    const blockedSpray = await login(base, "kasir.http", CASHIER_PASSWORD);
    assert.equal(blockedSpray.status, 429);
    assert.ok(Number(blockedSpray.headers.get("retry-after")) >= 1);
    const err = (blockedSpray.json as {
      error: { code: string; message: string; retryable: boolean };
    }).error;
    assert.equal(err.code, "LOGIN_RATE_LIMITED");
    assert.equal(err.retryable, true);
    assert.equal(err.message, "Terlalu banyak percobaan login. Coba lagi nanti.");

    // 4. Setelah cooldown berakhir, login normal kembali berhasil 200.
    fakeNow += windowMs + 1;
    const recoveredAdmin = await login(base, "admin.http", ADMIN_PASSWORD);
    const recoveredCashier = await login(base, "kasir.http", CASHIER_PASSWORD);
    assert.equal(recoveredAdmin.status, 200);
    assert.equal(recoveredCashier.status, 200);

    const securityBlob = handle.securityLines.join("\n");
    for (const secret of [ADMIN_PASSWORD, CASHIER_PASSWORD, "sandi-salah"]) {
      assert.equal(securityBlob.includes(secret), false, `security log bocor: ${secret}`);
    }
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

function allocateFreeLoopbackPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createNetServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      if (typeof address !== "object" || address === null) {
        probe.close(() => reject(new Error("Gagal membaca port sementara.")));
        return;
      }
      const { port } = address;
      probe.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

test("HTTP CLI port & pembersihan bucket rate-limiter kedaluwarsa", async () => {
  // 1. CLI tanpa --port membiarkan port undefined agar startHttpServer memakai POS_HTTP_PORT.
  const withoutPort = parseHttpCliArgs(["serve"]);
  assert.equal(withoutPort.port, undefined);
  const withPort = parseHttpCliArgs(["serve", "--port", "8787"]);
  assert.equal(withPort.port, 8787);
  const portZero = parseHttpCliArgs(["serve", "--port", "0"]);
  assert.equal(portZero.port, 0);
  assert.throws(() => parseHttpCliArgs(["serve", "--port", ""]), /Port tidak valid/);
  assert.throws(() => parseHttpCliArgs(["serve", "--port", "   "]), /Port tidak valid/);

  const prevEnvPort = process.env.POS_HTTP_PORT;
  const { database, db } = createDatabase();
  let handle: ServerHandle | undefined;
  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const chosenPort = await allocateFreeLoopbackPort();
      process.env.POS_HTTP_PORT = String(chosenPort);
      try {
        handle = await startServerFor(db, DEFAULT_SECRET, { port: withoutPort.port });
        assert.equal(handle.running.port, chosenPort);
        break;
      } catch (error) {
        const code = (error as NodeJS.ErrnoException | undefined)?.code;
        if (code === "EADDRINUSE" && attempt < 2) {
          continue;
        }
        throw error;
      }
    }
    assert.ok(handle, "Server gagal dimulai menggunakan POS_HTTP_PORT dinamis");
  } finally {
    if (prevEnvPort === undefined) {
      delete process.env.POS_HTTP_PORT;
    } else {
      process.env.POS_HTTP_PORT = prevEnvPort;
    }
    await handle?.running.close();
    db.close();
    database.cleanup();
  }

  // 2. Bucket kedaluwarsa untuk key yang tidak dipakai lagi dibersihkan saat sweep.
  let fakeNow = FIXED_NOW;
  const limiter = createLoginRateLimiter({
    maxAttempts: 3,
    windowMs: 5_000,
    now: () => fakeNow,
  });
  limiter.recordFailure("127.0.0.1:lama.1");
  limiter.recordFailure("127.0.0.1:lama.2");
  assert.equal(limiter.size(), 2);

  fakeNow += 5_001;
  limiter.assertAllowed("127.0.0.1:baru");
  assert.equal(limiter.size(), 0);
});

test("AC-02.01/02/03 & AC-03.01 via HTTP: katalog ADMIN, 403 CASHIER, barcode nol awal, audit harga", async () => {
  const { database, db } = createDatabase();
  const handle = await startServerFor(db);
  const base = handle.running.url;
  const dataOf = <T,>(result: { json: unknown }): T =>
    (result.json as { data: T }).data;
  const codeOf = (result: { json: unknown }): string | undefined =>
    (result.json as { error?: { code?: string } }).error?.code;
  const count = (table: string): number =>
    Number((db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total);

  try {
    const adminLogin = await login(base, "admin.http", ADMIN_PASSWORD);
    const cashierLogin = await login(base, "kasir.http", CASHIER_PASSWORD);
    assert.equal(adminLogin.status, 200);
    assert.equal(cashierLogin.status, 200);
    const adminToken = dataOf<{ token: string }>(adminLogin).token;
    const cashierToken = dataOf<{ token: string }>(cashierLogin).token;

    // AC-02.01: ADMIN menyimpan kategori, supplier, produk aktif valid.
    const category = await call(base, "/categories", {
      token: adminToken,
      payload: JSON.stringify({ name: "Kategori HTTP" }),
    });
    assert.equal(category.status, 201);
    const categoryId = dataOf<{ id: number }>(category).id;

    const supplier = await call(base, "/suppliers", {
      token: adminToken,
      payload: JSON.stringify({ name: "Supplier HTTP" }),
    });
    assert.equal(supplier.status, 201);
    const supplierId = dataOf<{ id: number }>(supplier).id;

    const product = await call(base, "/products", {
      token: adminToken,
      payload: JSON.stringify({
        categoryId,
        sku: "HTTP-001",
        name: "Produk HTTP",
        priceRp: 5000,
        barcodes: ["000123"],
        supplierIds: [supplierId],
      }),
    });
    assert.equal(product.status, 201);
    const productData = dataOf<{
      id: number;
      barcodes: string[];
      supplierIds: number[];
      stockOnHand: number;
      active: boolean;
    }>(product);
    assert.deepEqual(productData.barcodes, ["000123"]);
    assert.deepEqual(productData.supplierIds, [supplierId]);
    assert.equal(productData.stockOnHand, 0);
    assert.equal(productData.active, true);

    // AC-02.02: barcode duplikat ditolak server dan produk tidak tersimpan.
    const productsBefore = count("products");
    const duplicate = await call(base, "/products", {
      token: adminToken,
      payload: JSON.stringify({
        categoryId,
        sku: "HTTP-002",
        name: "Produk Duplikat",
        priceRp: 1000,
        barcodes: ["000123"],
      }),
    });
    assert.equal(duplicate.status, 409);
    assert.equal(codeOf(duplicate), "DUPLICATE_BARCODE");
    assert.equal(count("products"), productsBefore);

    const invalidSku = await call(base, "/products", {
      token: adminToken,
      payload: JSON.stringify({
        categoryId,
        sku: "SKU SALAH",
        name: "SKU Tidak Valid",
        priceRp: 1000,
        barcodes: [],
      }),
    });
    assert.equal(invalidSku.status, 422);
    assert.equal(codeOf(invalidSku), "VALIDATION_ERROR");

    // AC-03.01: CASHIER mencari barcode; nol awal tetap akurat.
    const cashierScan = await call(base, "/products?barcode=000123", { token: cashierToken });
    assert.equal(cashierScan.status, 200);
    const scanRows = dataOf<Array<{ id: number }>>(cashierScan);
    assert.equal(scanRows.length, 1);
    assert.equal(scanRows[0]?.id, productData.id);

    const tanpaNol = await call(base, "/products?barcode=123", { token: cashierToken });
    assert.equal(tanpaNol.status, 200);
    assert.equal(dataOf<unknown[]>(tanpaNol).length, 0);

    // AC-02.03: harga master berubah dan audit mencatat harga lama/baru.
    const priceUpdate = await call(base, `/products/${productData.id}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ priceRp: 6000 }),
    });
    assert.equal(priceUpdate.status, 200);
    assert.equal(dataOf<{ priceRp: number }>(priceUpdate).priceRp, 6000);
    const priceAudit = db
      .prepare("SELECT details FROM audit_log WHERE action = 'PRICE_CHANGED' ORDER BY id DESC LIMIT 1")
      .get() as { details: string } | undefined;
    assert.ok(priceAudit, "audit PRICE_CHANGED harus ada");
    const auditDetails = JSON.parse(priceAudit.details) as {
      oldPriceRp: number;
      newPriceRp: number;
      sku: string;
    };
    assert.equal(auditDetails.sku, "HTTP-001");
    assert.equal(auditDetails.oldPriceRp, 5000);
    assert.equal(auditDetails.newPriceRp, 6000);

    // Otorisasi backend: CASHIER tidak boleh menulis atau melihat nonaktif.
    const productsBeforeDenied = count("products");
    const cashierCreate = await call(base, "/products", {
      token: cashierToken,
      payload: JSON.stringify({
        categoryId,
        sku: "CASHIER-001",
        name: "Dilarang",
        priceRp: 1000,
        barcodes: [],
      }),
    });
    assert.equal(cashierCreate.status, 403);
    assert.equal(codeOf(cashierCreate), "FORBIDDEN");
    assert.equal(count("products"), productsBeforeDenied);

    const includeInactive = await call(base, "/products?includeInactive=true", {
      token: cashierToken,
    });
    assert.equal(includeInactive.status, 403);

    const categoriesRead = await call(base, "/categories", { token: cashierToken });
    assert.equal(categoriesRead.status, 200);

    // Produk nonaktif tidak terlihat CASHIER, tetapi ADMIN dapat memeriksanya.
    const deactivate = await call(base, `/products/${productData.id}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: false }),
    });
    assert.equal(deactivate.status, 200);
    assert.equal(dataOf<{ active: boolean }>(deactivate).active, false);

    const cashierAfterDisable = await call(base, "/products?barcode=000123", {
      token: cashierToken,
    });
    assert.equal(cashierAfterDisable.status, 200);
    assert.equal(dataOf<unknown[]>(cashierAfterDisable).length, 0);

    const adminInactive = await call(base, "/products?includeInactive=true&barcode=000123", {
      token: adminToken,
    });
    assert.equal(adminInactive.status, 200);
    assert.equal(dataOf<unknown[]>(adminInactive).length, 1);

    // Katalog tidak boleh membuat penjualan, pembayaran, atau mutasi stok.
    assert.equal(count("sales"), 0);
    assert.equal(count("payments"), 0);
    assert.equal(count("inventory_movements"), 0);
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("BUG-005: POST /products/:id/suppliers menolak body tanpa supplierIds atau null, dan mengizinkan [] eksplisit", async () => {
  const { database, db } = createDatabase();
  const handle = await startServerFor(db);
  const base = handle.running.url;
  const dataOf = <T,>(result: { json: unknown }): T =>
    (result.json as { data: T }).data;
  const codeOf = (result: { json: unknown }): string | undefined =>
    (result.json as { error?: { code?: string } }).error?.code;

  try {
    const adminLogin = await login(base, "admin.http", ADMIN_PASSWORD);
    assert.equal(adminLogin.status, 200);
    const adminToken = dataOf<{ token: string }>(adminLogin).token;

    const category = await call(base, "/categories", {
      token: adminToken,
      payload: JSON.stringify({ name: "Minuman" }),
    });
    const categoryId = dataOf<{ id: number }>(category).id;

    const supplier = await call(base, "/suppliers", {
      token: adminToken,
      payload: JSON.stringify({ name: "PT Supplier Uji" }),
    });
    const supplierId = dataOf<{ id: number }>(supplier).id;

    const product = await call(base, "/products", {
      token: adminToken,
      payload: JSON.stringify({
        categoryId,
        sku: "SUP-001",
        name: "Air Mineral",
        priceRp: 3000,
        barcodes: [],
        supplierIds: [supplierId],
      }),
    });
    assert.equal(product.status, 201);
    const productId = dataOf<{ id: number }>(product).id;

    const auditCountBefore = (
      db.prepare("SELECT COUNT(*) AS c FROM audit_log").get() as { c: number }
    ).c;

    // 1. Body kosong `{}` -> ditolak, relasi supplier & audit tidak berubah
    const missingField = await call(base, `/products/${productId}/suppliers`, {
      token: adminToken,
      payload: JSON.stringify({}),
    });
    assert.equal(missingField.status, 422);
    assert.equal(codeOf(missingField), "VALIDATION_ERROR");

    // 2. `{"supplierIds": null}` -> ditolak, relasi supplier & audit tidak berubah
    const nullField = await call(base, `/products/${productId}/suppliers`, {
      token: adminToken,
      payload: JSON.stringify({ supplierIds: null }),
    });
    assert.equal(nullField.status, 422);
    assert.equal(codeOf(nullField), "VALIDATION_ERROR");

    // 3. Tipe non-array `{"supplierIds": "1"}` -> ditolak
    const nonArrayField = await call(base, `/products/${productId}/suppliers`, {
      token: adminToken,
      payload: JSON.stringify({ supplierIds: "1" }),
    });
    assert.equal(nonArrayField.status, 422);
    assert.equal(codeOf(nonArrayField), "VALIDATION_ERROR");

    const linkedAfterInvalid = db
      .prepare("SELECT supplier_id FROM product_suppliers WHERE product_id = ?")
      .all(productId) as Array<{ supplier_id: number }>;
    assert.deepEqual(
      linkedAfterInvalid.map((r) => Number(r.supplier_id)),
      [supplierId],
    );
    const auditCountAfterInvalid = (
      db.prepare("SELECT COUNT(*) AS c FROM audit_log").get() as { c: number }
    ).c;
    assert.equal(auditCountAfterInvalid, auditCountBefore);

    // 4. `{"supplierIds": []}` eksplisit -> diizinkan untuk menghapus relasi
    const explicitEmpty = await call(base, `/products/${productId}/suppliers`, {
      token: adminToken,
      payload: JSON.stringify({ supplierIds: [] }),
    });
    assert.equal(explicitEmpty.status, 200);
    assert.deepEqual(dataOf<{ supplierIds: number[] }>(explicitEmpty).supplierIds, []);

    const linkedAfterEmpty = db
      .prepare("SELECT supplier_id FROM product_suppliers WHERE product_id = ?")
      .all(productId) as Array<{ supplier_id: number }>;
    assert.deepEqual(linkedAfterEmpty, []);
  } finally {
    await handle.running.close();
    db.close();
    database.cleanup();
  }
});

test("TASK-033 staticDir: menyajikan frontend same-origin, menolak traversal, dan login dengan Origin loopback", async () => {
  const { database, db } = createDatabase();
  const staticDir = mkdtempSync(path.join(tmpdir(), "pos-static-test-"));
  mkdirSync(path.join(staticDir, "assets"), { recursive: true });
  writeFileSync(path.join(staticDir, "index.html"), "<!doctype html><html><body>POS</body></html>", "utf8");
  writeFileSync(path.join(staticDir, "assets", "app.js"), "console.log('ok');", "utf8");

  const securityLog = createSecurityLogger({ sink: () => {} });
  const sessions = createSessionStore(db, { secret: randomBytes(32), ttlMs: 60_000 });
  const auth = createAuthService(db, { sessions, securityLog });
  const running = await startHttpServer({ auth, sessions, securityLog, staticDir });
  try {
    const htmlRes = await fetch(`${running.url}/`);
    assert.equal(htmlRes.status, 200);
    assert.equal(htmlRes.headers.get("x-content-type-options"), "nosniff");
    assert.match(htmlRes.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
    assert.match(await htmlRes.text(), /POS/);

    const jsRes = await fetch(`${running.url}/assets/app.js`);
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers.get("content-type") ?? "", /application\/javascript/);

    const traversal = await fetch(`${running.url}/../package.json`);
    assert.equal(traversal.status, 404);

    // Simulasi request same-origin dari renderer Electron dengan header Origin loopback.
    const loginRes = await fetch(`${running.url}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: running.url,
      },
      body: JSON.stringify({ username: "admin.http", password: ADMIN_PASSWORD }),
    });
    assert.equal(loginRes.status, 200);
  } finally {
    await running.close();
    db.close();
    database.cleanup();
    rmSync(staticDir, { recursive: true, force: true });
  }
});

test("BUG-151: database kosong memicu bootstrap admin pertama, sandi lemah ditolak, dan setelah ada user selalu 409", async () => {
  const database = createTempDatabase("pos-bug151-");
  const db = database.open();
  migrateFresh(database);
  const logs: string[] = [];
  const securityLog = createSecurityLogger({ sink: (line) => logs.push(line) });
  const sessions = createSessionStore(db, { secret: randomBytes(32), ttlMs: 60_000 });
  const auth = createAuthService(db, { sessions, securityLog });
  const running = await startHttpServer({ auth, sessions, securityLog });
  const firstPassword = `Adm-${randomBytes(8).toString("hex")}`;
  try {
    const asBody = (res: { json: unknown }) =>
      res.json as { data?: unknown; error?: { code?: string } };

    const statusBefore = await call(running.url, "/auth/bootstrap-status");
    assert.equal(statusBefore.status, 200);
    assert.deepEqual(asBody(statusBefore).data, { needsSetup: true });

    const weakPass = await call(running.url, "/auth/bootstrap-admin", {
      payload: JSON.stringify({ username: "admin.pertama", password: "123" }),
    });
    assert.equal(weakPass.status, 422);
    assert.equal(asBody(weakPass).error?.code, "VALIDATION_ERROR");

    const statusStillNeeds = await call(running.url, "/auth/bootstrap-status");
    assert.deepEqual(asBody(statusStillNeeds).data, { needsSetup: true });

    const created = await call(running.url, "/auth/bootstrap-admin", {
      payload: JSON.stringify({ username: "admin.pertama", password: firstPassword }),
    });
    assert.equal(created.status, 201);
    assert.deepEqual(asBody(created).data, {
      id: 1,
      username: "admin.pertama",
      role: "ADMIN",
      active: true,
    });

    const statusAfter = await call(running.url, "/auth/bootstrap-status");
    assert.equal(statusAfter.status, 200);
    assert.deepEqual(asBody(statusAfter).data, { needsSetup: false });

    const secondBootstrap = await call(running.url, "/auth/bootstrap-admin", {
      payload: JSON.stringify({ username: "admin.kedua", password: firstPassword }),
    });
    assert.equal(secondBootstrap.status, 409);
    assert.equal(asBody(secondBootstrap).error?.code, "CONFLICT");
    const weakAfter = await call(running.url, "/auth/bootstrap-admin", {
      payload: JSON.stringify({ username: "x", password: "x" }),
    });
    assert.equal(weakAfter.status, 409);

    const loginRes = await login(running.url, "admin.pertama", firstPassword);
    assert.equal(loginRes.status, 200);
    assert.equal(logs.join("\n").includes(firstPassword), false);
  } finally {
    await running.close();
    db.close();
    database.cleanup();
  }
});

test("BUG-207 HTTP: sesi wajib dan target perubahan sandi selalu pemilik token", async () => {
  const { database, db } = createDatabase();
  const handle = await startServerFor(db);
  try {
    const base = handle.running.url;
    const next = makeRuntimePassword();
    const body = JSON.stringify({ oldPassword: ADMIN_PASSWORD, newPassword: next, userId: 2 });
    assert.equal((await call(base, "/auth/password", { payload: body })).status, 401);
    const session = handle.auth.login({ username: "admin.http", password: ADMIN_PASSWORD });
    assert.equal((await call(base, "/auth/password", { token: session.token, payload: body })).status, 200);
    assert.equal((await call(base, "/auth/me", { token: session.token })).status, 401);
    assert.equal(handle.auth.login({ username: "admin.http", password: next }).user.id, session.user.id);
    assert.ok(handle.auth.login({ username: "kasir.http", password: CASHIER_PASSWORD }));
    assert.equal(handle.securityLines.join("").includes(next), false);
  } finally { await handle.running.close(); db.close(); database.cleanup(); }
});

test("DEMO Sheets konfigurasi hanya ADMIN, respons tanpa secret dan ping tanpa mutasi penjualan", async () => {
 const { database, db } = createDatabase(); const secret = makeRuntimePassword();
 const configPath = path.join(database.dir, "sheets-config.json");
 const mock: typeof fetch = async () => new Response(JSON.stringify({ ok: true, operation: "ping" }), { status: 200 });
 const config = createDemoConfigManager(db, database.dbPath, configPath, null, mock);
 const handle = await startServerFor(db, DEFAULT_SECRET, { sheetsConfig: config });
 try {
  const admin = handle.auth.login({ username: "admin.http", password: ADMIN_PASSWORD }).token;
  const cashier = handle.auth.login({ username: "kasir.http", password: CASHIER_PASSWORD }).token;
  const body = JSON.stringify({ webhookUrl: "https://script.google.com/macros/s/test/exec", secret, futureSalesOnly: true });
  assert.equal((await call(handle.running.url, "/sync/sheets/config", { token: cashier, payload: body })).status, 403);
  assert.equal((await call(handle.running.url, "/sync/sheets/ping", { token: cashier, payload: body })).status, 403);
  assert.equal((await call(handle.running.url, "/sync/sheets/config", { token: cashier })).status, 403);
  const ping = await call(handle.running.url, "/sync/sheets/ping", { token: admin, payload: body });
  assert.equal(ping.status, 200); assert.equal((ping.json as { data: { connected: boolean } }).data.connected, true);
  const saved = await call(handle.running.url, "/sync/sheets/config", { token: admin, payload: body });
  assert.equal(saved.status, 200); assert.equal(saved.text.includes(secret), false); assert.equal(saved.text.includes("script.google.com"), false);
  const status = await call(handle.running.url, "/sync/sheets/config", { token: admin });
  assert.equal(status.status, 200); assert.equal(status.text.includes(secret), false); assert.equal(status.text.includes("script.google.com"), false);
  assert.equal(countRows(db, "sales"), 0); assert.equal(handle.securityLines.join("").includes(secret), false);
 } finally { await handle.running.close(); db.close(); database.cleanup(); }
});

test("V2-WP-015: global role check menolak STOCK_CREW meski route mengizinkan atau tanpa daftar role", () => {
  // Route yang mencantumkan STOCK_CREW di level route tetap ditolak oleh guard global.
  assert.equal(authorizeRoute({ role: "STOCK_CREW" }, { roles: ["STOCK_CREW"] }), "FORBIDDEN");
  assert.equal(authorizeRoute({ role: "SYSTEM_ADMIN" as "ADMIN" }, { roles: ["ADMIN"] }), "FORBIDDEN");
  assert.equal(isRoleGloballyAllowed("STOCK_CREW"), false);

  // Route authenticated tanpa daftar role (roles: null, authenticated: true) tetap wajib melewati guard global.
  assert.equal(authorizeRoute(null, { roles: null, authenticated: true }), "AUTH_REQUIRED");
  assert.equal(authorizeRoute({ role: "STOCK_CREW" }, { roles: null, authenticated: true }), "FORBIDDEN");
  assert.equal(authorizeRoute({ role: "MANAGER" as "ADMIN" }, { roles: null, authenticated: true }), "FORBIDDEN");
  assert.equal(authorizeRoute({ role: "CASHIER" }, { roles: null, authenticated: true }), "ALLOW");
  // SYSTEM_ADMIN aktif untuk pemulihan, tetapi ditolak pada route bisnis.
  assert.equal(authorizeRoute({ role: "SYSTEM_ADMIN" }, { roles: ["ADMIN", "CASHIER"] }), "FORBIDDEN");

  // Kontrol: peran aktif yang diizinkan route tetap lolos.
  assert.equal(authorizeRoute({ role: "CASHIER" }, { roles: ["CASHIER"] }), "ALLOW");
  assert.equal(authorizeRoute({ role: "ADMIN" }, { roles: ["ADMIN"] }), "ALLOW");
});

test("NEG-02: STOCK_CREW/SYSTEM_ADMIN ditolak 403 pada endpoint kasir/uang/stok tanpa mutasi", async () => {
  const { database, db } = createDatabase();
  const now = () => FIXED_NOW;
  db.prepare("INSERT INTO categories (id, name) VALUES (1, 'Kategori NEG02')").run();
  db.prepare(
    "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (1, 1, 'NEG02-001', 'Produk NEG02', 5000, 1)",
  ).run();
  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (1, 'OPENING', 10, 'neg02-open', 1, ?)`,
  ).run(FIXED_NOW);

  const realSessions = createSessionStore(db, { secret: makeRuntimeSecret(), ttlMs: 60_000, now });
  const securityLines: string[] = [];
  const securityLog = createSecurityLogger({ sink: (line) => securityLines.push(line), now });
  const auth = createAuthService(db, { sessions: realSessions, securityLog, now });
  // Stub verify hanya untuk fixture: peran gated tidak bisa dibuat lewat skema aktif.
  const sessions: SessionStore = {
    ...realSessions,
    verify(token) {
      if (token === "crew") {
        return { userId: 9, username: "crew", role: "STOCK_CREW" as "ADMIN" };
      }
      if (token === "sysadmin") {
        return { userId: 10, username: "sysadmin", role: "SYSTEM_ADMIN" as "ADMIN" };
      }
      return realSessions.verify(token);
    },
  };
  let running: RunningServer | undefined;
  try {
    // port 0 agar fixture tidak mewarisi POS_HTTP_PORT dari lingkungan.
    running = await startHttpServer({
      auth,
      sessions,
      securityLog,
      catalog: createCatalogService(db, { now }),
      receiving: createReceivingService(db),
      checkout: createCheckoutService(db),
      shift: createShiftService(db),
      now,
      port: 0,
    });
    const base = running.url;
    const cashierLogin = await login(base, "kasir.http", CASHIER_PASSWORD);
    assert.equal(cashierLogin.status, 200);
    const cashierToken = (cashierLogin.json as { data: { token: string } }).data.token;
    const opened = await call(base, "/shifts/open", {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({ openingCashRp: 50_000 }),
    });
    assert.equal(opened.status, 200);
    const shiftId = (opened.json as { data: { id: number } }).data.id;
    const prepared = await call(base, "/checkouts/prepare", {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        attemptKey: "neg02-valid",
        shiftId,
        items: [{ productId: 1, quantity: 1 }],
        payment: { method: "CASH" },
      }),
    });
    assert.equal(prepared.status, 200);
    const requestHash = (prepared.json as { data: { requestHash: string } }).data.requestHash;

    const tables = ["users", "audit_log", "checkout_attempts", "sales", "payments", "inventory_movements", "sessions"];
    const before = Object.fromEntries(tables.map((table) => [table, countRows(db, table)]));
    const preparedAttemptBefore = db
      .prepare(
        "SELECT attempt_key, shift_id, cashier_id, hex(request_hash) AS request_hash_hex, prepared_at_ms, abandoned_at_ms FROM checkout_attempts WHERE attempt_key = 'neg02-valid'",
      )
      .get();
    assert.ok(preparedAttemptBefore);
    const attempts: Array<{ method: string; path: string; payload?: string }> = [
      { method: "GET", path: "/products" },
      { method: "GET", path: "/users" },
      {
        method: "POST",
        path: "/goods-receipts",
        payload: JSON.stringify({
          receiptKey: "crew-attempt",
          supplierId: 1,
          items: [{ productId: 1, quantity: 5 }],
        }),
      },
      {
        method: "POST",
        path: "/checkouts/prepare",
        payload: JSON.stringify({
          attemptKey: "crew-attempt",
          shiftId,
          items: [{ productId: 1, quantity: 1 }],
          payment: { method: "CASH" },
        }),
      },
      {
        method: "POST",
        path: "/checkouts/commit",
        payload: JSON.stringify({
          attemptKey: "neg02-valid",
          requestHash,
          paymentConfirmation: { method: "CASH", cashReceivedRp: 10_000 },
        }),
      },
    ];
    for (const token of ["crew", "sysadmin"]) {
      for (const attempt of attempts) {
        const response = await call(base, attempt.path, {
          method: attempt.method,
          token,
          payload: attempt.payload,
        });
        assert.equal(response.status, 403, `${token} ${attempt.path} wajib 403`);
      }
    }
    for (const table of tables) {
      assert.equal(countRows(db!, table), before[table], `${table} tidak boleh berubah`);
    }
    const preparedAttemptAfter = db
      .prepare(
        "SELECT attempt_key, shift_id, cashier_id, hex(request_hash) AS request_hash_hex, prepared_at_ms, abandoned_at_ms FROM checkout_attempts WHERE attempt_key = 'neg02-valid'",
      )
      .get();
    assert.deepEqual(preparedAttemptAfter, preparedAttemptBefore, "checkout_attempts yang sudah disiapkan tidak boleh berubah");
    assert.ok(securityLines.join("").includes("ACCESS_DENIED"));
  } finally {
    await running?.close();
    db.close();
    database.cleanup();
  }
});

test("NEG-01 (AUTH-V2-18/19): SYSTEM_ADMIN hanya health/backup/recovery dan wajib 403 pada uang/stok/bisnis", async () => {
  const prevBiz21 = process.env.POS_BIZ_21_APPROVED;
  let database: ReturnType<typeof createDatabase>["database"] | undefined;
  let db: ReturnType<typeof createDatabase>["db"] | undefined;
  let running: RunningServer | undefined;
  try {
    process.env.POS_BIZ_21_APPROVED = "1";
    const created = createDatabase();
    database = created.database;
    db = created.db;
    const now = () => FIXED_NOW;
    const sysPassword = makeRuntimePassword("syshttp");
    db.prepare(
      `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
       VALUES (50, 'sys.http', ?, 'SYSTEM_ADMIN', 1, ?)`,
    ).run(hashPassword(sysPassword), FIXED_NOW);
    db.prepare("INSERT INTO categories (id, name) VALUES (1, 'Kategori WP58')").run();
    db.prepare(
      "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (1, 1, 'WP58-001', 'Produk WP58', 5000, 1)",
    ).run();
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
       VALUES (1, 'OPENING', 10, 'wp58-open', 1, ?)`,
    ).run(FIXED_NOW);

    const sessions = createSessionStore(db, { secret: makeRuntimeSecret(), ttlMs: 60_000, now });
    const securityLines: string[] = [];
    const securityLog = createSecurityLogger({ sink: (line) => securityLines.push(line), now });
    const auth = createAuthService(db, { sessions, securityLog, now });
    const env = {
      ...process.env,
      POS_DB_PATH: database.dbPath,
      POS_BACKUP_DIR: path.join(database.dir, "backups"),
      POS_RESTORE_TEST_DIR: path.join(database.dir, "restore-test"),
    };

    running = await startHttpServer({
      auth,
      sessions,
      securityLog,
      backupDbPath: database.dbPath,
      backupEnv: env,
      catalog: createCatalogService(db, { now }),
      receiving: createReceivingService(db),
      checkout: createCheckoutService(db),
      shift: createShiftService(db),
      now,
      port: 0,
    });
    const base = running.url;
    const sysLogin = await login(base, "sys.http", sysPassword);
    assert.equal(sysLogin.status, 200);
    const sysToken = (sysLogin.json as { data: { token: string } }).data.token;

    // 1. SYSTEM_ADMIN boleh mengakses GET /system/health & GET/POST /backups.
    const health = await call(base, "/system/health", { method: "GET", token: sysToken });
    assert.equal(health.status, 200);
    assert.equal((health.json as { data: { status: string; offlineReady: boolean } }).data.status, "ok");
    assert.equal((health.json as { data: { offlineReady: boolean } }).data.offlineReady, true);

    const backup = await call(base, "/backups", { method: "POST", token: sysToken, payload: JSON.stringify({}) });
    assert.equal(backup.status, 200);

    // 2. NEG-01 (AUTH-V2-18/19): SYSTEM_ADMIN ditolak 403 pada semua endpoint uang/stok/bisnis.
    const tables = ["sales", "payments", "inventory_movements", "checkout_attempts", "shifts", "users"];
    const before = Object.fromEntries(tables.map((t) => [t, countRows(db!, t)]));
    for (const attempt of [
      { method: "GET", path: "/products" },
      { method: "GET", path: "/users" },
      { method: "POST", path: "/shifts/open", payload: JSON.stringify({ openingCashRp: 50_000 }) },
      {
        method: "POST",
        path: "/goods-receipts",
        payload: JSON.stringify({ receiptKey: "sys-rcv", supplierId: 1, items: [{ productId: 1, quantity: 2 }] }),
      },
      {
        method: "POST",
        path: "/checkouts/prepare",
        payload: JSON.stringify({
          attemptKey: "sys-co",
          shiftId: 1,
          items: [{ productId: 1, quantity: 1 }],
          payment: { method: "CASH" },
        }),
      },
    ]) {
      const res = await call(base, attempt.path, { method: attempt.method, token: sysToken, payload: attempt.payload });
      assert.equal(res.status, 403, `SYSTEM_ADMIN ${attempt.path} wajib 403`);
    }
    for (const table of tables) {
      assert.equal(countRows(db!, table), before[table], `${table} tidak boleh berubah`);
    }

    // 3. Emergency recovery end-to-end via HTTP offline untuk ADMIN aktif yang terkunci sandinya.
    const issued = await call(base, "/system/recovery-tokens", {
      method: "POST",
      token: sysToken,
      payload: JSON.stringify({ targetUserId: 1, ttlMs: 120_000 }),
    });
    assert.equal(issued.status, 201);
    const rawToken = (issued.json as { data: { token: string } }).data.token;

    const newAdminPassword = makeRuntimePassword("adminrec");
    const consumed = await call(base, "/auth/recovery/consume", {
      method: "POST",
      payload: JSON.stringify({ token: rawToken, newPassword: newAdminPassword }),
    });
    assert.equal(consumed.status, 200);
    assert.equal((consumed.json as { data: { recovered: boolean; username: string } }).data.recovered, true);
    assert.equal((consumed.json as { data: { recovered: boolean; username: string } }).data.username, "admin.http");

    const adminLogin = await login(base, "admin.http", newAdminPassword);
    assert.equal(adminLogin.status, 200);

    const replay = await call(base, "/auth/recovery/consume", {
      method: "POST",
      payload: JSON.stringify({ token: rawToken, newPassword: makeRuntimePassword("replay") }),
    });
    assert.equal(replay.status, 401);

    // 4. Uji HTTP issue lalu revoke dengan ID numerik di URL.
    const issuedToRevoke = await call(base, "/system/recovery-tokens", {
      method: "POST",
      token: sysToken,
      payload: JSON.stringify({ targetUserId: 1, ttlMs: 120_000 }),
    });
    assert.equal(issuedToRevoke.status, 201);
    const revokeId = (issuedToRevoke.json as { data: { tokenId: number; token: string } }).data.tokenId;
    const revokeTokenStr = (issuedToRevoke.json as { data: { tokenId: number; token: string } }).data.token;
    const revokedRes = await call(base, `/system/recovery-tokens/${revokeId}/revoke`, {
      method: "POST",
      token: sysToken,
      payload: JSON.stringify({}),
    });
    assert.equal(revokedRes.status, 200);
    assert.equal((revokedRes.json as { data: { revoked: boolean } }).data.revoked, true);
    const revokedConsume = await call(base, "/auth/recovery/consume", {
      method: "POST",
      payload: JSON.stringify({ token: revokeTokenStr, newPassword: makeRuntimePassword("revhttp") }),
    });
    assert.equal(revokedConsume.status, 401);
    assert.ok(securityLines.join("").includes("ACCESS_DENIED"));
  } finally {
    if (prevBiz21 === undefined) {
      delete process.env.POS_BIZ_21_APPROVED;
    } else {
      process.env.POS_BIZ_21_APPROVED = prevBiz21;
    }
    await running?.close();
    db?.close();
    database?.cleanup();
  }
});

test("HTTP V2-WP-030 kandidat member: RBAC, OBS-15 lookup, NEG-01 nonaktif ditolak, gate BIZ-12 fail-closed", async () => {
  let database: ReturnType<typeof createTempDatabase> | undefined;
  let db: DatabaseSync | undefined;
  let running: RunningServer | undefined;
  const prevProfile = process.env.POS_DB_PROFILE;
  const prevBiz12 = process.env.POS_BIZ_12_APPROVED;
  try {
    database = createTempDatabase();
    db = database.open();
    migrateFresh(database);
    const now = () => FIXED_NOW;
    const adminPassword = makeRuntimePassword("admin-m");
    const cashierPassword = makeRuntimePassword("cashier-m");
    db.prepare(
      `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
       VALUES (1, 'admin.m', ?, 'ADMIN', 1, ?),
              (2, 'cashier.m', ?, 'CASHIER', 1, ?)`,
    ).run(hashPassword(adminPassword), FIXED_NOW, hashPassword(cashierPassword), FIXED_NOW);

    const sessions = createSessionStore(db, { secret: makeRuntimeSecret(), ttlMs: 60_000, now });
    const securityLog = createSecurityLogger({ sink: () => {}, now });
    const auth = createAuthService(db, { sessions, securityLog, now });
    const memberCandidate = createMemberCandidateService(db, { now });

    running = await startHttpServer({
      auth,
      sessions,
      securityLog,
      memberCandidate,
      now,
      port: 0,
    });
    const base = running.url;
    const adminToken = ((await login(base, "admin.m", adminPassword)).json as { data: { token: string } }).data.token;
    const cashierToken = ((await login(base, "cashier.m", cashierPassword)).json as { data: { token: string } }).data.token;

    // CASHIER dilarang membuat master member -> 403
    const forbiddenCreate = await call(base, "/members", {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        memberKey: "http-mem-forbid",
        memberCode: "007",
        fullName: "Kasir Coba",
        memberGroup: "KARYAWAN",
      }),
    });
    assert.equal(forbiddenCreate.status, 403);

    // ADMIN buat member -> 201, PII tidak ada di response
    const createdRes = await call(base, "/members", {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({
        memberKey: "http-mem-1",
        memberCode: "0077",
        identityNo: "19900077",
        fullName: "Siti Aminah",
        memberGroup: "KARYAWAN",
        phone: "0899999999",
      }),
    });
    assert.equal(createdRes.status, 201);
    const createdMember = (createdRes.json as { data: { id: number; memberCode: string } }).data;
    assert.equal(createdMember.memberCode, "0077");
    assert.equal("phone" in createdMember, false);

    // CASHIER lookup pakai leading zero -> ketemu 1
    const lookupRes = await call(base, "/members/lookup?code=0077", { token: cashierToken });
    assert.equal(lookupRes.status, 200);
    assert.equal((lookupRes.json as { data: unknown[] }).data.length, 1);

    // ADMIN nonaktifkan -> CASHIER credit-eligibility ditolak 409
    const deactivateRes = await call(base, `/members/${createdMember.id}/status`, {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({ active: false, reasonCode: "ADMIN_DEACTIVATED" }),
    });
    assert.equal(deactivateRes.status, 200);
    const creditCheck = await call(base, `/members/${createdMember.id}/credit-eligibility`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({}),
    });
    assert.equal(creditCheck.status, 409);

    // Gate BIZ-12 fail-closed pada profil operasional
    process.env.POS_DB_PROFILE = "operational";
    delete process.env.POS_BIZ_12_APPROVED;
    const blockedLookup = await call(base, "/members/lookup?code=0077", { token: cashierToken });
    assert.equal(blockedLookup.status, 403);
  } finally {
    if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
    else process.env.POS_DB_PROFILE = prevProfile;
    if (prevBiz12 === undefined) delete process.env.POS_BIZ_12_APPROVED;
    else process.env.POS_BIZ_12_APPROVED = prevBiz12;
    await running?.close();
    db?.close();
    database?.cleanup();
  }
});

test("HTTP V2-WP-034 kandidat alokasi, piutang, pelunasan & tagihan: RBAC, validasi, refresh saldo, gate BIZ-13/15", async () => {
  let database: ReturnType<typeof createTempDatabase> | undefined;
  let db: DatabaseSync | undefined;
  let running: RunningServer | undefined;
  const prevProfile = process.env.POS_DB_PROFILE;
  const prevBiz13 = process.env.POS_BIZ_13_APPROVED;
  const prevBiz15 = process.env.POS_BIZ_15_APPROVED;
  try {
    database = createTempDatabase();
    db = database.open();
    const activeDb = db;
    migrateFresh(database);
    insertBaseFixture(activeDb);
    const now = () => FIXED_NOW;
    const adminPassword = makeRuntimePassword("admin-wp34");
    const cashierPassword = makeRuntimePassword("cashier-wp34");
    activeDb
      .prepare("UPDATE users SET password_hash = ? WHERE id = 1")
      .run(hashPassword(adminPassword));
    activeDb
      .prepare("UPDATE users SET password_hash = ? WHERE id = 2")
      .run(hashPassword(cashierPassword));
    activeDb
      .prepare(
        `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
         VALUES (1, 'OPENING', 5, 'OPEN-WP034', 1, ?)`,
      )
      .run(FIXED_NOW);

    const shiftService = createShiftService(activeDb, { now });
    const shift = shiftService.openShift(
      { userId: 2, username: "kasir.fixture", role: "CASHIER" },
      { openingCashRp: 50_000 },
    );

    const sessions = createSessionStore(activeDb, { secret: makeRuntimeSecret(), ttlMs: 60_000, now });
    const securityLog = createSecurityLogger({ sink: () => {}, now });
    const auth = createAuthService(activeDb, { sessions, securityLog, now });
    const memberCandidate = createMemberCandidateService(activeDb, { now });
    const allocationCandidate = createAllocationCandidateService(activeDb, { now });
    const creditCandidate = createCreditCandidateService(activeDb, { now });
    const memberBillingSummary = (
      actor: Parameters<typeof queryMemberBillingSummary>[1],
      filter: Parameters<typeof queryMemberBillingSummary>[2],
    ) => queryMemberBillingSummary(activeDb, actor, filter);

    running = await startHttpServer({
      auth,
      sessions,
      securityLog,
      memberCandidate,
      allocationCandidate,
      creditCandidate,
      memberBillingSummary,
      now,
      port: 0,
    });
    const base = running.url;
    const adminToken = ((await login(base, "admin.fixture", adminPassword)).json as {
      data: { token: string };
    }).data.token;
    const cashierToken = ((await login(base, "kasir.fixture", cashierPassword)).json as {
      data: { token: string };
    }).data.token;

    const created = await call(base, "/members", {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({
        memberKey: "http-wp34-mem-1",
        memberCode: "0077",
        fullName: "Dosen Alokasi",
        memberGroup: "DOSEN",
        creditEligible: true,
      }),
    });
    assert.equal(created.status, 201);
    const memberId = (created.json as { data: { id: number } }).data.id;

    // RBAC: CASHIER dilarang top-up alokasi (403), ADMIN berhasil 201
    const topUpPayload = JSON.stringify({
      topUpKey: "topup-http-wp34-1",
      periodKey: "2026-12",
      amountRp: 10_000,
      fundingSource: "SUBSIDI_KAMPUS",
      approvalRef: "APP-2026-12-01",
    });
    const forbiddenTopUp = await call(base, `/members/${memberId}/allocation/top-up`, {
      method: "POST",
      token: cashierToken,
      payload: topUpPayload,
    });
    assert.equal(forbiddenTopUp.status, 403);
    const topUp = await call(base, `/members/${memberId}/allocation/top-up`, {
      method: "POST",
      token: adminToken,
      payload: topUpPayload,
    });
    assert.equal(topUp.status, 201);
    assert.equal((topUp.json as { data: { balanceAfterRp: number } }).data.balanceAfterRp, 10_000);

    const balanceRes = await call(
      base,
      `/members/${memberId}/allocation-balance?periodKey=2026-12`,
      { token: cashierToken },
    );
    assert.equal(balanceRes.status, 200);
    const balanceData = (balanceRes.json as {
      data: { balanceRp: number; receivableCreated: boolean };
    }).data;
    assert.equal(balanceData.balanceRp, 10_000);
    assert.equal(balanceData.receivableCreated, false);

    // Checkout alokasi penuh: bukan piutang, saldo alokasi berkurang
    const allocationCheckout = await call(base, `/members/${memberId}/allocation-checkouts`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        attemptKey: "alc-http-wp34-1",
        shiftId: shift.id,
        periodKey: "2026-12",
        items: [{ productId: 1, quantity: 1 }],
        allocationAmountRp: 2_500,
        approvedTotalRp: 2_500,
      }),
    });
    assert.equal(allocationCheckout.status, 201);
    const allocationData = (allocationCheckout.json as {
      data: {
        receivableCreated: boolean;
        allocationDebitedRp: number;
        allocationBalanceAfterRp: number;
      };
    }).data;
    assert.equal(allocationData.receivableCreated, false);
    assert.equal(allocationData.allocationDebitedRp, 2_500);
    assert.equal(allocationData.allocationBalanceAfterRp, 7_500);

    // Kebijakan kredit ADMIN lalu checkout kredit CASHIER: piutang, bukan kas masuk
    const policyRes = await call(base, `/members/${memberId}/credit-policy`, {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({ creditLimitRp: 5_000, dueDays: 30 }),
    });
    assert.equal(policyRes.status, 200);
    assert.equal((policyRes.json as { data: { creditLimitRp: number } }).data.creditLimitRp, 5_000);

    const creditCheckout = await call(base, `/members/${memberId}/credit-checkouts`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        attemptKey: "crd-http-wp34-1",
        shiftId: shift.id,
        periodKey: "2026-12",
        items: [{ productId: 1, quantity: 2 }],
        creditAmountRp: 5_000,
        approvedTotalRp: 5_000,
      }),
    });
    assert.equal(creditCheckout.status, 201);
    const creditData = (creditCheckout.json as {
      data: { cashInflowFromCreditRp: number; receivableBalanceAfterRp: number };
    }).data;
    assert.equal(creditData.cashInflowFromCreditRp, 0);
    assert.equal(creditData.receivableBalanceAfterRp, 5_000);

    // Pelunasan tunai sebagian mengurangi piutang & mencatat kas masuk shift
    const cashRepay = await call(base, `/members/${memberId}/receivable-repayments`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        repaymentKey: "rep-http-wp34-1",
        periodKey: "2026-12",
        amountRp: 2_000,
        paymentChannel: "CASH",
        shiftId: shift.id,
      }),
    });
    assert.equal(cashRepay.status, 201);
    const repayData = (cashRepay.json as {
      data: { receivableBalanceAfterRp: number; cashMovementId: number | null };
    }).data;
    assert.equal(repayData.receivableBalanceAfterRp, 3_000);
    assert.notEqual(repayData.cashMovementId, null);

    // NEG-01: overpay ditolak 409, saldo piutang tidak negatif
    const overpay = await call(base, `/members/${memberId}/receivable-repayments`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        repaymentKey: "rep-http-wp34-overpay",
        periodKey: "2026-12",
        amountRp: 4_000,
        paymentChannel: "CASH",
        shiftId: shift.id,
      }),
    });
    assert.equal(overpay.status, 409);

    // Potongan gaji tanpa bukti terkonfirmasi ditolak; dengan bukti ADMIN berhasil
    const unconfirmedSalary = await call(
      base,
      `/members/${memberId}/salary-deduction-settlements`,
      {
        method: "POST",
        token: adminToken,
        payload: JSON.stringify({
          settlementKey: "sal-http-wp34-unconfirmed",
          periodKey: "2026-12",
          amountRp: 3_000,
          documentRef: "SK-POTONG-001",
          settlementProofConfirmed: false,
        }),
      },
    );
    assert.equal(unconfirmedSalary.status, 422);
    const salaryRes = await call(base, `/members/${memberId}/salary-deduction-settlements`, {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({
        settlementKey: "sal-http-wp34-1",
        periodKey: "2026-12",
        amountRp: 3_000,
        documentRef: "SK-POTONG-001",
        settlementProofConfirmed: true,
      }),
    });
    assert.equal(salaryRes.status, 201);
    assert.equal(
      (salaryRes.json as { data: { receivableBalanceAfterRp: number } }).data
        .receivableBalanceAfterRp,
      0,
    );

    const statementRes = await call(
      base,
      `/members/${memberId}/billing-statement?periodKey=2026-12`,
      { token: cashierToken },
    );
    assert.equal(statementRes.status, 200);
    const statement = (statementRes.json as {
      data: {
        creditTotalRp: number;
        repaymentTotalRp: number;
        salaryDeductionTotalRp: number;
        cashRepaidRp: number;
        outstandingRp: number;
      };
    }).data;
    assert.equal(statement.creditTotalRp, 5_000);
    assert.equal(statement.repaymentTotalRp, 2_000);
    assert.equal(statement.salaryDeductionTotalRp, 3_000);
    assert.equal(statement.cashRepaidRp, 2_000);
    assert.equal(statement.outstandingRp, 0);

    const summaryRes = await call(
      base,
      `/reports/member-billing?memberId=${memberId}&periodKey=2026-12`,
      { token: adminToken },
    );
    assert.equal(summaryRes.status, 200);
    const rows = (summaryRes.json as {
      data: Array<{
        memberId: number;
        outstandingRp: number;
        cashRepaidRp: number;
        salaryDeductionTotalRp: number;
      }>;
    }).data;
    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.memberId, memberId);
    assert.equal(rows[0]!.outstandingRp, 0);
    assert.equal(rows[0]!.cashRepaidRp, 2_000);
    assert.equal(rows[0]!.salaryDeductionTotalRp, 3_000);

    const historyRes = await call(base, `/members/${memberId}/transaction-history`, {
      token: cashierToken,
    });
    assert.equal(historyRes.status, 200);
    const history = (historyRes.json as {
      data: { sales: unknown[]; allocations: unknown[]; receivables: unknown[] };
    }).data;
    assert.equal(history.sales.length, 2);
    // Dua mutasi alokasi (TOP_UP, CHECKOUT_DEBIT) dan tiga mutasi piutang
    // (CREDIT_SALE, REPAYMENT, SALARY_DEDUCTION_SETTLEMENT)
    assert.equal(history.allocations.length, 2);
    assert.equal(history.receivables.length, 3);

    // Gate BIZ-13/15 fail-closed pada profil operasional tanpa persetujuan tertulis
    process.env.POS_DB_PROFILE = "operational";
    delete process.env.POS_BIZ_13_APPROVED;
    delete process.env.POS_BIZ_15_APPROVED;
    const blockedBalance = await call(
      base,
      `/members/${memberId}/allocation-balance?periodKey=2026-12`,
      { token: cashierToken },
    );
    assert.equal(blockedBalance.status, 403);
    const blockedStatement = await call(
      base,
      `/members/${memberId}/billing-statement?periodKey=2026-12`,
      { token: cashierToken },
    );
    assert.equal(blockedStatement.status, 403);
    const blockedSummary = await call(
      base,
      `/reports/member-billing?memberId=${memberId}&periodKey=2026-12`,
      { token: adminToken },
    );
    assert.equal(blockedSummary.status, 403);
  } finally {
    if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
    else process.env.POS_DB_PROFILE = prevProfile;
    if (prevBiz13 === undefined) delete process.env.POS_BIZ_13_APPROVED;
    else process.env.POS_BIZ_13_APPROVED = prevBiz13;
    if (prevBiz15 === undefined) delete process.env.POS_BIZ_15_APPROVED;
    else process.env.POS_BIZ_15_APPROVED = prevBiz15;
    await running?.close();
    db?.close();
    database?.cleanup();
  }
});

test("HTTP V2-WP-034 CodeRabbit: RBAC pelunasan per channel, persetujuan harga, struk/recent/daily/tutup shift Rp52.000, dan antrean sync", async () => {
  let database: ReturnType<typeof createTempDatabase> | undefined;
  let db: DatabaseSync | undefined;
  let running: RunningServer | undefined;
  const syncedSales: Array<{ saleNo: string; totalRp: number }> = [];
  try {
    database = createTempDatabase();
    db = database.open();
    migrateFresh(database);
    const now = () => FIXED_NOW;
    const adminPassword = makeRuntimePassword("admin-wp34");
    const cashierPassword = makeRuntimePassword("cashier-wp34");
    db.prepare(
      `INSERT INTO users (id, username, password_hash, role, active, created_at_ms)
       VALUES (1, 'admin.wp34', ?, 'ADMIN', 1, ?),
              (2, 'cashier.wp34', ?, 'CASHIER', 1, ?)`,
    ).run(hashPassword(adminPassword), FIXED_NOW, hashPassword(cashierPassword), FIXED_NOW);
    db.prepare("INSERT INTO categories (id, name) VALUES (1, 'Minuman')").run();
    db.prepare(
      "INSERT INTO products (id, category_id, sku, name, price_rp, active) VALUES (1, 1, 'SKU-2500', 'Air Mineral', 2500, 1)",
    ).run();
    db.prepare(
      `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
       VALUES (1, 'OPENING', 20, 'OPEN-WP34', 1, ?)`,
    ).run(FIXED_NOW);

    const sessions = createSessionStore(db, { secret: makeRuntimeSecret(), ttlMs: 60_000, now });
    const securityLog = createSecurityLogger({ sink: () => {}, now });
    const auth = createAuthService(db, { sessions, securityLog, now });
    const shift = createShiftService(db, { now });
    const checkout = createCheckoutService(db, { now });
    const print = createPrintService(db, { now });
    const reports = createReportService(db);
    const memberCandidate = createMemberCandidateService(db, { now });
    const allocationCandidate = createAllocationCandidateService(db, { now });
    const creditCandidate = createCreditCandidateService(db, { now });
    const sheetsSync = {
      enabled: true,
      notifySaleCommitted(result: { saleNo: string; totalRp: number }) {
        syncedSales.push({ saleNo: result.saleNo, totalRp: result.totalRp });
      },
      async flush() {},
      async syncNow() {
        return { enabled: true, sentCount: syncedSales.length, pendingCount: 0 };
      },
      stop() {},
      getPendingCount() {
        return 0;
      },
    };

    running = await startHttpServer({
      auth,
      sessions,
      securityLog,
      shift,
      checkout,
      print,
      reports,
      memberCandidate,
      allocationCandidate,
      creditCandidate,
      sheetsSync,
      now,
      port: 0,
    });
    const base = running.url;
    const adminToken = ((await login(base, "admin.wp34", adminPassword)).json as { data: { token: string } }).data.token;
    const cashierToken = ((await login(base, "cashier.wp34", cashierPassword)).json as { data: { token: string } }).data.token;

    // 1. Setup member, top-up alokasi 2.500, kebijakan kredit 10.000, dan buka shift modal 50.000
    const createdMember = await call(base, "/members", {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({
        memberKey: "wp34-m1",
        memberCode: "00341",
        fullName: "Member Uji WP34",
        memberGroup: "KARYAWAN",
        creditEligible: true,
      }),
    });
    assert.equal(createdMember.status, 201);
    const memberId = (createdMember.json as { data: { id: number } }).data.id;

    assert.equal(
      (
        await call(base, `/members/${memberId}/allocation/top-up`, {
          method: "POST",
          token: adminToken,
          payload: JSON.stringify({
            topUpKey: "wp34-topup-1",
            periodKey: "2026-12",
            amountRp: 2500,
            fundingSource: "SUBSIDI",
            approvalRef: "APP-34",
          }),
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await call(base, `/members/${memberId}/credit-policy`, {
          method: "POST",
          token: adminToken,
          payload: JSON.stringify({ creditLimitRp: 10000, dueDays: 30, active: true }),
        })
      ).status,
      200,
    );
    const openShiftRes = await call(base, "/shifts/open", {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({ openingCashRp: 50_000 }),
    });
    assert.equal(openShiftRes.status, 200);
    const shiftId = (openShiftRes.json as { data: { id: number } }).data.id;

    // 2. Temuan #2: checkout tanpa approvedTotalRp ditolak 422, mismatch ditolak 409
    assert.equal(
      (
        await call(base, `/members/${memberId}/allocation-checkouts`, {
          method: "POST",
          token: cashierToken,
          payload: JSON.stringify({
            attemptKey: "wp34-alc-no-app",
            shiftId,
            periodKey: "2026-12",
            items: [{ productId: 1, quantity: 1 }],
            allocationAmountRp: 2500,
          }),
        })
      ).status,
      422,
    );
    assert.equal(
      (
        await call(base, `/members/${memberId}/credit-checkouts`, {
          method: "POST",
          token: cashierToken,
          payload: JSON.stringify({
            attemptKey: "wp34-crd-mismatch",
            shiftId,
            periodKey: "2026-12",
            items: [{ productId: 1, quantity: 2 }],
            creditAmountRp: 5000,
            approvedTotalRp: 4000,
          }),
        })
      ).status,
      409,
    );

    // 3. Temuan #3 & #4: penjualan alokasi 2.500 dan kredit 5.000 + pelunasan tunai 2.000
    const alcRes = await call(base, `/members/${memberId}/allocation-checkouts`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        attemptKey: "wp34-alc-ok",
        shiftId,
        periodKey: "2026-12",
        items: [{ productId: 1, quantity: 1 }],
        allocationAmountRp: 2500,
        approvedTotalRp: 2500,
      }),
    });
    assert.equal(alcRes.status, 201);
    const alcSaleId = (alcRes.json as { data: { saleId: number } }).data.saleId;

    const crdRes = await call(base, `/members/${memberId}/credit-checkouts`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        attemptKey: "wp34-crd-ok",
        shiftId,
        periodKey: "2026-12",
        items: [{ productId: 1, quantity: 2 }],
        creditAmountRp: 5000,
        approvedTotalRp: 5000,
      }),
    });
    assert.equal(crdRes.status, 201);
    const crdSaleId = (crdRes.json as { data: { saleId: number } }).data.saleId;
    assert.equal(syncedSales.length, 0);

    // Temuan #1: CASHIER ditolak BANK_PROOF_MANUAL (403) & ADMIN ditolak CASH (403) sebelum utang berkurang
    assert.equal(
      (
        await call(base, `/members/${memberId}/receivable-repayments`, {
          method: "POST",
          token: cashierToken,
          payload: JSON.stringify({
            repaymentKey: "wp34-rep-forbid-bank",
            periodKey: "2026-12",
            amountRp: 2000,
            paymentChannel: "BANK_PROOF_MANUAL",
            evidenceRef: "TRF-1",
          }),
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await call(base, `/members/${memberId}/receivable-repayments`, {
          method: "POST",
          token: adminToken,
          payload: JSON.stringify({
            repaymentKey: "wp34-rep-forbid-cash",
            periodKey: "2026-12",
            amountRp: 2000,
            paymentChannel: "CASH",
            shiftId,
          }),
        })
      ).status,
      403,
    );

    // Pelunasan tunai sah oleh CASHIER Rp2.000
    assert.equal(
      (
        await call(base, `/members/${memberId}/receivable-repayments`, {
          method: "POST",
          token: cashierToken,
          payload: JSON.stringify({
            repaymentKey: "wp34-rep-cash-ok",
            periodKey: "2026-12",
            amountRp: 2000,
            paymentChannel: "CASH",
            shiftId,
          }),
        })
      ).status,
      201,
    );

    // Struk & recent-sales terbaca untuk kedua penjualan dana tanpa label CASH/TUNAI
    const alcReceiptRes = await call(base, `/sales/${alcSaleId}/receipt`, { token: cashierToken });
    assert.equal(alcReceiptRes.status, 200);
    const alcReceipt = (alcReceiptRes.json as { data: { receipt: { payment: { method: string; amountRp: number } }; text: string } }).data;
    assert.equal(alcReceipt.receipt.payment.method, "ALLOCATION");
    assert.equal(alcReceipt.receipt.payment.amountRp, 2500);
    assert.equal(alcReceipt.text.includes("METODE: TUNAI"), false);
    assert.equal(alcReceipt.text.includes("ALOKASI MEMBER"), true);

    const crdReceiptRes = await call(base, `/sales/${crdSaleId}/receipt`, { token: cashierToken });
    assert.equal(crdReceiptRes.status, 200);
    const crdReceipt = (crdReceiptRes.json as { data: { receipt: { payment: { method: string; amountRp: number } }; text: string } }).data;
    assert.equal(crdReceipt.receipt.payment.method, "CREDIT");
    assert.equal(crdReceipt.receipt.payment.amountRp, 5000);
    assert.equal(crdReceipt.text.includes("METODE: TUNAI"), false);
    assert.equal(crdReceipt.text.includes("KREDIT MEMBER"), true);

    const recentRes = await call(base, "/sales/recent?limit=10", { token: cashierToken });
    assert.equal(recentRes.status, 200);
    const recentRows = (recentRes.json as { data: Array<{ saleId: number; method: string; totalRp: number }> }).data;
    assert.equal(recentRows.length, 2);
    assert.equal(recentRows.find((r) => r.saleId === alcSaleId)?.method, "ALLOCATION");
    assert.equal(recentRows.find((r) => r.saleId === crdSaleId)?.method, "CREDIT");

    // Daily report memuat total 7.500 (2.500 + 5.000) dengan klasifikasi ALLOCATION/CREDIT tanpa menambah cash.totalRp (tetap 0)
    const dailyRes = await call(
      base,
      `/reports/daily?start=0&end=${FIXED_NOW + 1000}`,
      { token: adminToken },
    );
    assert.equal(dailyRes.status, 200);
    const daily = (dailyRes.json as {
      data: {
        totalRp: number;
        saleCount: number;
        cash: { totalRp: number };
        sales: Array<{ saleId: number; method: string; amountRp: number }>;
      };
    }).data;
    assert.equal(daily.saleCount, 2);
    assert.equal(daily.totalRp, 7500);
    assert.equal(daily.cash.totalRp, 0);
    assert.equal(daily.sales.find((s) => s.saleId === alcSaleId)?.method, "ALLOCATION");
    assert.equal(daily.sales.find((s) => s.saleId === crdSaleId)?.method, "CREDIT");

    // Penjualan dana penuh (cashRemainderRp === 0) tidak dihitung tunai ke SheetsSyncService
    const syncResult = await sheetsSync.syncNow();
    assert.equal(syncResult.enabled, true);
    assert.equal(syncedSales.length, 0);

    // Top-up tambahan 3.000 untuk uji penjualan alokasi sebagian (total 5.000, alokasi 3.000, sisa tunai 2.000):
    // detail laporan harian memakai s.total_rp (5.000), cash.totalRp terpisah (2.000),
    // dan SheetsSync hanya menerima sisa tunai 2.000.
    assert.equal(
      (
        await call(base, `/members/${memberId}/allocation/top-up`, {
          method: "POST",
          token: adminToken,
          payload: JSON.stringify({
            topUpKey: "wp34-topup-2",
            periodKey: "2026-12",
            amountRp: 3000,
            fundingSource: "SUBSIDI",
            approvalRef: "APP-34-2",
          }),
        })
      ).status,
      201,
    );
    const partialRes = await call(base, `/members/${memberId}/allocation-checkouts`, {
      method: "POST",
      token: cashierToken,
      payload: JSON.stringify({
        attemptKey: "wp34-alc-partial",
        shiftId,
        periodKey: "2026-12",
        items: [{ productId: 1, quantity: 2 }],
        allocationAmountRp: 3000,
        cashReceivedRp: 2000,
        approvedTotalRp: 5000,
      }),
    });
    assert.equal(partialRes.status, 201);
    const partialSaleId = (partialRes.json as { data: { saleId: number } }).data.saleId;
    await sheetsSync.syncNow();
    assert.equal(syncedSales.length, 1);
    assert.equal(syncedSales[0]?.totalRp, 2000);

    const dailyAfterPartialRes = await call(
      base,
      `/reports/daily?start=0&end=${FIXED_NOW + 1000}`,
      { token: adminToken },
    );
    assert.equal(dailyAfterPartialRes.status, 200);
    const dailyAfterPartial = (dailyAfterPartialRes.json as {
      data: {
        totalRp: number;
        cash: { totalRp: number };
        sales: Array<{ saleId: number; method: string; amountRp: number }>;
      };
    }).data;
    assert.equal(dailyAfterPartial.totalRp, 12_500);
    assert.equal(dailyAfterPartial.cash.totalRp, 2_000);
    assert.equal(dailyAfterPartial.sales.find((s) => s.saleId === partialSaleId)?.amountRp, 5_000);

    // Tutup shift preview: expectedCashRp = 50.000 (modal) + 2.000 (pelunasan tunai) + 2.000 (sisa tunai alokasi sebagian) = 54.000
    const previewRes = await call(base, `/shifts/${shiftId}/close/preview`, { token: cashierToken });
    assert.equal(previewRes.status, 200);
    assert.equal((previewRes.json as { data: { expectedCashRp: number } }).data.expectedCashRp, 54_000);
  } finally {
    await running?.close();
    db?.close();
    database?.cleanup();
  }
});

test("PR #119 CodeRabbit: PATCH /suppliers/:id dan PATCH /pricing/discount-rules/:id (ADMIN 200, CASHIER 403, missing 404)", async () => {
  const { database, db } = createDatabase();
  let handle: ServerHandle | undefined;
  try {
    handle = await startServerFor(db);
    const adminRes = await login(handle.running.url, "admin.http", ADMIN_PASSWORD);
    const cashierRes = await login(handle.running.url, "kasir.http", CASHIER_PASSWORD);
    const adminToken = (adminRes.json as { data: { token: string } }).data.token;
    const cashierToken = (cashierRes.json as { data: { token: string } }).data.token;

    const createSup = await call(handle.running.url, "/suppliers", {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({ name: "PT Lama" }),
    });
    assert.equal(createSup.status, 201);
    const supId = (createSup.json as { data: { id: number } }).data.id;

    const cashierPatchSup = await call(handle.running.url, `/suppliers/${supId}`, {
      method: "PATCH",
      token: cashierToken,
      payload: JSON.stringify({ name: "PT Ditolak" }),
    });
    assert.equal(cashierPatchSup.status, 403);

    const renameSup = await call(handle.running.url, `/suppliers/${supId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ name: "PT Baru" }),
    });
    assert.equal(renameSup.status, 200);
    assert.equal((renameSup.json as { data: { name: string } }).data.name, "PT Baru");

    const missingSup = await call(handle.running.url, "/suppliers/999999", {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ name: "PT Tidak Ada" }),
    });
    assert.equal(missingSup.status, 404);

    const createRule = await call(handle.running.url, "/pricing/discount-rules", {
      method: "POST",
      token: adminToken,
      payload: JSON.stringify({
        code: "HEMAT10",
        name: "Diskon Awal",
        kind: "NOMINAL",
        value: 2000,
        maxDiscountRp: null,
        minSubtotalRp: 10000,
        stackable: false,
        allowedRoles: ["ADMIN", "CASHIER"],
        active: true,
      }),
    });
    assert.equal(createRule.status, 201);
    const ruleId = (createRule.json as { data: { id: number } }).data.id;

    const cashierPatchRule = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: cashierToken,
      payload: JSON.stringify({
        code: "HEMAT10",
        name: "Ubah Ditolak",
        kind: "NOMINAL",
        value: 2500,
        maxDiscountRp: null,
        minSubtotalRp: 10000,
        stackable: false,
        allowedRoles: ["ADMIN", "CASHIER"],
        active: false,
      }),
    });
    assert.equal(cashierPatchRule.status, 403);

    const updateRule = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({
        code: "HEMAT10",
        name: "Diskon Diperbarui",
        kind: "NOMINAL",
        value: 3000,
        maxDiscountRp: null,
        minSubtotalRp: 10000,
        stackable: false,
        allowedRoles: ["ADMIN", "CASHIER"],
        active: false,
      }),
    });
    assert.equal(updateRule.status, 200);
    const updatedRule = (updateRule.json as { data: { name: string; value: number; active: boolean } }).data;
    assert.equal(updatedRule.name, "Diskon Diperbarui");
    assert.equal(updatedRule.value, 3000);
    assert.equal(updatedRule.active, false);

    const statusOnlyRule = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: true }),
    });
    assert.equal(statusOnlyRule.status, 200);
    const statusUpdated = (
      statusOnlyRule.json as { data: { name: string; value: number; active: boolean; version: string } }
    ).data;
    assert.equal(statusUpdated.name, "Diskon Diperbarui");
    assert.equal(statusUpdated.value, 3000);
    assert.equal(statusUpdated.active, true);
    assert.equal(typeof statusUpdated.version, "string");

    const stalePartial = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ name: "Stale Name", expectedVersion: "stale-version" }),
    });
    assert.equal(stalePartial.status, 409);

    const staleStatus = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: false, expectedVersion: "stale-version" }),
    });
    assert.equal(staleStatus.status, 409);

    const partialUpdate = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ name: "Nama Parsial Baru", expectedVersion: statusUpdated.version }),
    });
    assert.equal(partialUpdate.status, 200);
    const partialData = (partialUpdate.json as { data: { name: string; value: number } }).data;
    assert.equal(partialData.name, "Nama Parsial Baru");
    assert.equal(partialData.value, 3000);

    const invalidBoolStatus = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ active: "true" }),
    });
    assert.equal(invalidBoolStatus.status, 422);

    const invalidBoolStackable = await call(handle.running.url, `/pricing/discount-rules/${ruleId}`, {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({ stackable: 1 }),
    });
    assert.equal(invalidBoolStackable.status, 422);

    const missingRule = await call(handle.running.url, "/pricing/discount-rules/999999", {
      method: "PATCH",
      token: adminToken,
      payload: JSON.stringify({
        code: "NOPE",
        name: "Tidak Ada",
        kind: "NOMINAL",
        value: 1000,
        maxDiscountRp: null,
        minSubtotalRp: null,
        stackable: false,
        allowedRoles: ["ADMIN"],
        active: true,
      }),
    });
    assert.equal(missingRule.status, 404);
  } finally {
    await handle?.running.close();
    db.close();
    database.cleanup();
  }
});
