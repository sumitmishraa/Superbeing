/**
 * Database client. Opens the libSQL file, applies migrations once per process, and seeds demo data
 * when the database is empty, so `npm run dev` works with no setup steps.
 */

import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? `file:${path.join(process.cwd(), ".data", "superbeing.db").replace(/\\/g, "/")}`;
if (url.startsWith("file:")) mkdirSync(path.dirname(url.slice(5)), { recursive: true });

const g = globalThis as unknown as { __sbDb?: ReturnType<typeof make>; __sbReady?: Promise<void> };

function make() {
  const client = createClient({ url });
  return drizzle(client, { schema });
}

export const db = (g.__sbDb ??= make());
export type Db = typeof db;

/** Await before any query. Runs migrations and the demo seed once per server process. */
export function ready(): Promise<void> {
  g.__sbReady ??= (async () => {
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    const { seedIfEmpty } = await import("./seed");
    await seedIfEmpty(db);
  })();
  return g.__sbReady;
}

export { schema };
