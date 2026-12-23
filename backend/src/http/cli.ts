import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openDatabase, readUserVersion } from "../../db/src/db.ts";
import { assertOutsideSourceTree, resolveDatabasePath } from "../../db/src/paths.ts";
import { createAuthService } from "../auth/service.ts";
import { createSessionStore } from "../auth/session.ts";
import { createCatalogService } from "../catalog/service.ts";
import { createSecurityLogger } from "../security/securityLog.ts";
import { createShiftService } from "../shift/service.ts";
import {
  createAllocationCandidateService,
  createCheckoutCandidateService,
  createCheckoutService,
  createCreditCandidateService,
  createMemberCandidateService,
} from "../checkout/service.ts";
import { createPrintService } from "../print/service.ts";
import { createReportService, queryMemberBillingSummary } from "../reports/service.ts";
import { createExcelSync } from "../reports/excelSync.ts";
import { createAdjustmentService, createInventoryCandidateService } from "../inventory/adjustments.ts";
import { createReceivingService } from "../receiving/service.ts";
import { createHash } from "node:crypto";
import { createDemoConfigManager, databaseBinding, readDemoConfig } from "../sync/sheetsDemoConfig.ts";
import { createSheetsSyncService, resolveDefaultSheetsConfigPath } from "../sync/sheetsSync.ts";
import { applySandboxEnvironment, enforceSandboxPath } from "../sandbox/env.ts";
import { startHttpServer } from "./app.ts";

/**
 * Menjalankan server lokal DEMO hanya di 127.0.0.1.
 *
 * Penggunaan:
 *   node src/http/cli.ts serve [--db <file>] [--port <n>] [--session-ttl-ms <n>]
 *
 * Secret sesi dibuat acak setiap proses; restart memerlukan login ulang
 * (AUTHORIZATION.md AUTH-05). Secret tidak disimpan di database/repo.
 */
type Options = {
  command: string;
  dbPath: string;
  port: number | undefined;
  sessionTtlMs: number;
  staticDir: string | undefined;
};

const DEFAULT_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MIN_SESSION_TTL_MS = 5 * 60 * 1000;
const MAX_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function parsePort(value: string | undefined, fallback: number): number {
  if (value === undefined) {
    return fallback;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new Error("Port tidak valid: nilai kosong");
  }
  const parsed = Number(trimmed);
  // 0 = minta OS memilih port bebas; dipakai skrip E2E agar tidak ada race.
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 65535) {
    throw new Error(`Port tidak valid: ${value}`);
  }
  return parsed;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (value === undefined) {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`Nilai bilangan bulat positif diperlukan: ${value}`);
  }
  return parsed;
}

export function parseArgs(argv: string[]): Options {
  const [command, ...rest] = argv;
  const options: Options = {
    command: command ?? "",
    dbPath: resolveDatabasePath(),
    port: undefined,
    sessionTtlMs: DEFAULT_SESSION_TTL_MS,
    staticDir: undefined,
  };
  for (let index = 0; index < rest.length; index += 1) {
    const arg = rest[index];
    if (arg === "--db") {
      const value = rest[index + 1];
      if (!value) {
        throw new Error("--db memerlukan path file.");
      }
      options.dbPath = value;
      index += 1;
    } else if (arg === "--port") {
      options.port = parsePort(rest[index + 1], 0);
      index += 1;
    } else if (arg === "--session-ttl-ms") {
      options.sessionTtlMs = parsePositiveInt(
        rest[index + 1],
        DEFAULT_SESSION_TTL_MS,
      );
      index += 1;
    } else if (arg === "--static-dir") {
      const value = rest[index + 1];
      if (!value) {
        throw new Error("--static-dir memerlukan path direktori.");
      }
      options.staticDir = value;
      index += 1;
    } else {
      throw new Error(`Argumen tidak dikenal: ${arg}`);
    }
  }
  return options;
}

function usage(): string {
  return [
    "Penggunaan:",
    "  node src/http/cli.ts serve [--db <file>] [--port <n>] [--session-ttl-ms <n>]",
    "",
    "Server hanya bind 127.0.0.1. Base API: /api/v1.",
  ].join("\n");
}

async function main(argv: string[]): Promise<number> {
  applySandboxEnvironment();
  const options = parseArgs(argv);
  enforceSandboxPath(options.dbPath, "database");
  if (options.command !== "serve") {
    process.stderr.write(`${usage()}\n`);
    return 2;
  }
  if (options.sessionTtlMs < MIN_SESSION_TTL_MS || options.sessionTtlMs > MAX_SESSION_TTL_MS) {
    throw new Error(
      `session-ttl-ms harus ${MIN_SESSION_TTL_MS}-${MAX_SESSION_TTL_MS}.`,
    );
  }
  assertOutsideSourceTree(options.dbPath);

  const db = openDatabase(options.dbPath);
  try {
    if (readUserVersion(db) < 5) {
      throw new Error("Skema belum mutakhir (versi < 5). Jalankan `npm run db:migrate` terlebih dahulu.");
    }
    const sessions = createSessionStore(db, {
      secret: randomBytes(32),
      ttlMs: options.sessionTtlMs,
    });
    const securityLog = createSecurityLogger({
      sink: (line) => process.stderr.write(`${line}\n`),
    });
    const auth = createAuthService(db, { sessions, securityLog });
    const catalog = createCatalogService(db);
    const shift = createShiftService(db);
    const checkout = createCheckoutService(db);
    const reports = createReportService(db);
    const receiving = createReceivingService(db);
    // DEMO: adapter virtual (pratinjau), bukan printer fisik/ESC-POS.
    const print = createPrintService(db);
    const sandbox = process.env.POS_SANDBOX === "1";
    const legacyPath = resolveDefaultSheetsConfigPath();
    const configPath = process.env.POS_SHEETS_SYNC_CONFIG || (existsSync(legacyPath) ? legacyPath : path.join(path.dirname(options.dbPath), "config", "sheets-sync.json"));
    const existingConfig = readDemoConfig(configPath);
    let versionedConfig = false;
    if (existingConfig === null && existsSync(configPath)) {
      try {
        const parsed = JSON.parse(readFileSync(configPath, "utf8")) as unknown;
        versionedConfig = Boolean(parsed && typeof parsed === "object" && !Array.isArray(parsed) && "version" in parsed && (parsed as { version?: unknown }).version !== undefined);
      } catch {
        versionedConfig = true;
      }
    }
    const demoOnly = sandbox || existingConfig !== null || versionedConfig;
    const sheetsSync = createSheetsSyncService({ db, dbPath: options.dbPath, configPath, demoOnly });
    const fingerprint = existingConfig && sheetsSync.enabled ? createHash("sha256").update(JSON.stringify(existingConfig)).digest("hex") : null;
    const sheetsConfig = createDemoConfigManager(db, options.dbPath, configPath, fingerprint);
    const excelDbBinding = databaseBinding(options.dbPath);
    const excelConfigDir = path.join(path.dirname(options.dbPath), "config");
    const legacyExcelConfigPath = path.join(excelConfigDir, "excel-sync.json");
    const excelConfigPath = path.join(excelConfigDir, `excel-sync-${excelDbBinding.slice(0, 16)}.json`);
    enforceSandboxPath(excelConfigPath, "excel config");
    if (!existsSync(excelConfigPath) && existsSync(legacyExcelConfigPath)) {
      enforceSandboxPath(legacyExcelConfigPath, "excel config");
      try {
        const legacyRaw = JSON.parse(readFileSync(legacyExcelConfigPath, "utf8")) as Record<string, unknown>;
        if (
          legacyRaw &&
          typeof legacyRaw === "object" &&
          !Array.isArray(legacyRaw) &&
          typeof legacyRaw.file === "string" &&
          typeof legacyRaw.marker === "string" &&
          typeof legacyRaw.dbBinding === "string" &&
          legacyRaw.dbBinding === excelDbBinding
        ) {
          mkdirSync(excelConfigDir, { recursive: true });
          writeFileSync(
            excelConfigPath,
            JSON.stringify({ ...legacyRaw, dbBinding: excelDbBinding }),
            { encoding: "utf8", mode: 0o600, flag: "wx" },
          );
        }
      } catch {
      }
    }
    const isOperational =
      process.env.POS_DB_PROFILE === "operational" || process.env.NODE_ENV === "production";
    const inventoryCandidate =
      isOperational && process.env.POS_BIZ_11_APPROVED !== "1"
        ? undefined
        : createInventoryCandidateService(db);
    const checkoutCandidate =
      isOperational && process.env.POS_BIZ_25_APPROVED !== "1"
        ? undefined
        : createCheckoutCandidateService(db);
    // Kandidat V2-WP-030/032/033 (V2-WP-034): tetap fail-closed pada profil operasional.
    const memberCandidate =
      isOperational && process.env.POS_BIZ_12_APPROVED !== "1"
        ? undefined
        : createMemberCandidateService(db);
    const allocationCandidate =
      isOperational && process.env.POS_BIZ_13_APPROVED !== "1"
        ? undefined
        : createAllocationCandidateService(db);
    const creditCandidate =
      isOperational && process.env.POS_BIZ_15_APPROVED !== "1"
        ? undefined
        : createCreditCandidateService(db);
    const memberBillingSummary =
      isOperational && process.env.POS_BIZ_15_APPROVED !== "1"
        ? undefined
        : (actor: Parameters<typeof queryMemberBillingSummary>[1], filter: Parameters<typeof queryMemberBillingSummary>[2]) =>
            queryMemberBillingSummary(db, actor, filter);
    const running = await startHttpServer({
      backupDbPath: options.dbPath,
      auth,
      sessions,
      securityLog,
      catalog,
      shift,
      checkout,
      checkoutCandidate,
      memberCandidate,
      allocationCandidate,
      creditCandidate,
      memberBillingSummary,
      reports,
      excelSync: createExcelSync(reports, excelConfigPath, undefined, excelDbBinding),
      receiving,
      adjustments: createAdjustmentService(db),
      inventoryCandidate,
      print,
      sheetsSync,
      sheetsConfig,
      staticDir: options.staticDir,
      port: options.port,
    });
    void sheetsSync.flush();
    process.stdout.write(
      `Server DEMO berjalan di ${running.url} (base /api/v1).\n` +
        `Login: POST /api/v1/auth/login. Secret sesi hanya di memori proses ini.\n`,
    );

    // V2-WP-053: SIGTERM dari Electron adalah permintaan drain, bukan kill.
    // Antrean Sheets tetap ringkas (best effort, dibatasi waktu), server
    // menunggu request aktif selesai, baru DB ditutup dan proses keluar.
    let shuttingDown = false;
    const shutdown = () => {
      if (shuttingDown) return;
      shuttingDown = true;
      void (async () => {
        try {
          await Promise.race([
            sheetsSync.flush(),
            new Promise<void>((resolve) => setTimeout(resolve, 3_000)),
          ]);
        } catch {
          // Flush gagal tidak boleh menggantung shutdown; antrean lokal tetap tersimpan.
        }
        sheetsSync.stop();
        try {
          await running.close();
        } catch {
          // Server sudah tertutup atau gagal menutup; lanjut ke penutupan DB.
        }
        try {
          db.close();
        } catch {
          // DB sudah tertutup.
        }
        process.exit(0);
      })();
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
    process.on("message", (message: unknown) => {
      if (message && typeof message === "object" && (message as { type?: unknown }).type === "pos:shutdown") shutdown();
    });
    return 0;
  } catch (error) {
    db.close();
    throw error;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("http/cli.ts") ||
    process.argv[1].endsWith("http\\cli.ts"));

if (invokedDirectly) {
  try {
    process.exitCode = await main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`GAGAL: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
