/**
 * Database client. Opens the libSQL database (a local file in development, hosted Turso in production), applies
 * migrations once per process, and seeds demo data in development only, so `npm run dev` works with no setup.
 */

import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import * as schema from "./schema";

const isProduction = Boolean(process.env.VERCEL) || process.env.NODE_ENV === "production";

/**
 * The database URL. In production it must be set (a hosted libSQL/Turso URL): the serverless
 * filesystem is read-only, so the local file fallback only exists for development. Resolved lazily,
 * so importing this module (for example during `next build`) never throws.
 */
function databaseUrl(): string {
  const configured = process.env.DATABASE_URL;
  if (configured) return configured;
  if (isProduction) {
    const message = "DATABASE_URL is not set. Add your Turso database URL (libsql://...) and DATABASE_AUTH_TOKEN to the environment variables.";
    console.error(`[db] ${message}`);
    throw new Error(message);
  }
  return `file:${path.join(process.cwd(), ".data", "superbeing.db").replace(/\\/g, "/")}`;
}

const g = globalThis as unknown as { __sbDb?: ReturnType<typeof make>; __sbReady?: Promise<void> };

function make() {
  const url = databaseUrl();
  if (url.startsWith("file:")) mkdirSync(path.dirname(url.slice(5)), { recursive: true });
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  return drizzle(client, { schema });
}

function instance() {
  return (g.__sbDb ??= make());
}

/** The Drizzle database. Connects on first use, not at import. */
export const db: ReturnType<typeof make> = new Proxy({} as ReturnType<typeof make>, {
  get(_target, prop) {
    const real = instance() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});
export type Db = typeof db;

/** Await before any query. Runs migrations and the demo seed once per server process. */
export function ready(): Promise<void> {
  g.__sbReady ??= (async () => {
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    // Demo rows are for development only. Production never gets them unless SEED_DEMO=true is set on purpose.
    if (!isProduction || process.env.SEED_DEMO === "true") {
      const { seedIfEmpty } = await import("./seed");
      await seedIfEmpty(db);
    }
  })();
  return g.__sbReady;
}

export { schema };
