import { openDatabase, readUserVersion } from "../../db/src/db.ts";
import { assertOutsideSourceTree, resolveDatabasePath } from "../../db/src/paths.ts";
import { applySandboxEnvironment, enforceSandboxPath } from "../sandbox/env.ts";
import { bootstrapFirstAdmin, bootstrapSystemAdmin, issueOfflineRecoveryToken } from "./bootstrap.ts";

/**
 * Bootstrap ADMIN pertama, terpisah dari alur kasir dan dari seed DEMO.
 * Sandi dibaca dari environment `POS_BOOTSTRAP_PASSWORD` (tidak pernah dari
 * argv/repo/log). Perintah hanya berlaku saat tabel users masih kosong.
 *
 * Penggunaan:
 *   POS_BOOTSTRAP_PASSWORD=... node src/auth/cli.ts bootstrap-admin \
 *     --username admin --db <file>
 */
type Options = {
  command: string;
  dbPath: string;
  username: string;
  ttlMs?: number;
  json: boolean;
};

function parseArgs(argv: string[]): Options {
  const [command, ...rest] = argv;
  const options: Options = {
    command: command ?? "",
    dbPath: resolveDatabasePath(),
    username: "",
    json: false,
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
    } else if (arg === "--username") {
      const value = rest[index + 1];
      if (!value) {
        throw new Error("--username memerlukan nilai.");
      }
      options.username = value;
      index += 1;
    } else if (arg === "--ttl-ms") {
      if (options.command !== "issue-recovery-token") {
        throw new Error("--ttl-ms hanya berlaku untuk perintah issue-recovery-token.");
      }
      const value = rest[index + 1];
      if (!value || !/^\d+$/.test(value)) {
        throw new Error("--ttl-ms memerlukan angka bulat positif.");
      }
      options.ttlMs = Number(value);
      index += 1;
    } else if (arg === "--json") {
      options.json = true;
    } else {
      throw new Error(`Argumen tidak dikenal: ${arg}`);
    }
  }
  return options;
}

function usage(): string {
  return [
    "Penggunaan:",
    "  POS_BOOTSTRAP_PASSWORD=... node src/auth/cli.ts bootstrap-admin --username <nama> [--db <file>] [--json]",
    "  POS_BOOTSTRAP_PASSWORD=... node src/auth/cli.ts bootstrap-system-admin --username <nama> [--db <file>] [--json]",
    "  node src/auth/cli.ts issue-recovery-token --username <admin> [--ttl-ms <ms>] [--db <file>] [--json]",
    "",
    "Sandi tidak pernah dicetak.",
  ].join("\n");
}

export function main(argv: string[]): number {
  try {
    applySandboxEnvironment();
    const options = parseArgs(argv);
    enforceSandboxPath(options.dbPath, "database");
    if (
      options.command !== "bootstrap-admin" &&
      options.command !== "bootstrap-system-admin" &&
      options.command !== "issue-recovery-token"
    ) {
      process.stderr.write(`${usage()}\n`);
      return 2;
    }
    assertOutsideSourceTree(options.dbPath);

    const db = openDatabase(options.dbPath);
    try {
      const version = readUserVersion(db);
      if (version < 1) {
        throw new Error("Skema belum diterapkan. Jalankan `npm run db:migrate` terlebih dahulu.");
      }
      if (options.command === "bootstrap-admin") {
        const created = bootstrapFirstAdmin(db, {
          username: options.username,
          password: process.env.POS_BOOTSTRAP_PASSWORD,
        });
        if (options.json) {
          process.stdout.write(
            `${JSON.stringify({ created: true, username: created.username, role: "ADMIN" }, null, 2)}\n`,
          );
        } else {
          process.stdout.write(`Akun ADMIN dibuat: ${created.username}\n`);
        }
        return 0;
      }
      if (version < 5) {
        throw new Error("Skema versi >= 5 diperlukan (jalankan migrasi 0005 terlebih dahulu).");
      }
      if (options.command === "bootstrap-system-admin") {
        const created = bootstrapSystemAdmin(db, {
          username: options.username,
          password: process.env.POS_BOOTSTRAP_PASSWORD,
        });
        if (options.json) {
          process.stdout.write(
            `${JSON.stringify({ created: true, username: created.username, role: "SYSTEM_ADMIN" }, null, 2)}\n`,
          );
        } else {
          process.stdout.write(`Akun SYSTEM_ADMIN dibuat: ${created.username}\n`);
        }
        return 0;
      }
      const target = db
        .prepare("SELECT id, username FROM users WHERE username = ? COLLATE NOCASE")
        .get(options.username.trim()) as { id: number; username: string } | undefined;
      if (!target) {
        throw new Error("Akun ADMIN target tidak ditemukan.");
      }
      const issued = issueOfflineRecoveryToken(db, {
        targetUserId: Number(target.id),
        issuedBy: null,
        ttlMs: options.ttlMs,
      });
      if (options.json) {
        process.stdout.write(`${JSON.stringify(issued, null, 2)}\n`);
      } else {
        process.stdout.write(
          `Token pemulihan darurat #${issued.tokenId} untuk ${target.username}: ${issued.token}\n`,
        );
      }
      return 0;
    } finally {
      db.close();
    }
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("auth/cli.ts") ||
    process.argv[1].endsWith("auth\\cli.ts"));

if (invokedDirectly) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`GAGAL: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
