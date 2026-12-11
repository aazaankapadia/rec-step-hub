import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

// DATABASE_URL: any Postgres you point it at. Otherwise, on Netlify, the
// project's Netlify Database (NETLIFY_DB_URL). With neither, a throwaway local
// PGlite is used, which only suits development.
function databaseUrl(): string {
  const netlify = (globalThis as { Netlify?: { env?: { get(name: string): string | undefined } } }).Netlify;
  return (
    process.env.DATABASE_URL ||
    process.env.NETLIFY_DB_URL ||
    netlify?.env?.get("NETLIFY_DB_URL") ||
    ""
  ).trim();
}
let pool: pg.Pool | undefined;
let local: Promise<{ query: <T>(text: string, params: unknown[]) => Promise<{ rows: T[] }> }> | undefined;
let queue: Promise<unknown> = Promise.resolve();

export function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const run = queue.then(() => query<T>(text, params));
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function query<T>(text: string, params: unknown[]): Promise<T[]> {
  const url = databaseUrl();
  if (url !== "") {
    pool ??= new pg.Pool({ connectionString: url, max: 5 });
    return (await pool.query(text, params)).rows as T[];
  }
  local ??= startLocal().catch((error: unknown) => {
    local = undefined;
    throw error;
  });
  return (await (await local).query<T>(text, params)).rows;
}

async function startLocal() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  const dir = path.join(process.cwd(), "netlify", "database", "migrations");
  const files = (await readdir(dir).catch(() => [])).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(await readFile(path.join(dir, file), "utf8"));
  }
  return db;
}
