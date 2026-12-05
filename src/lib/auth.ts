import "server-only";

import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { sql } from "@/lib/db";

const COOKIE = "rec_editor";
const MAX_ATTEMPTS = 5;

export type EditorMode = "password" | "locked";

export function editorMode(): EditorMode {
  if (process.env.EDITOR_PASSWORD?.trim()) return "password";
  return "locked";
}

function sessionToken(secret: string): string {
  return createHmac("sha256", secret).update("rec-hub-editor-session-v1").digest("base64url");
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function passwordMatches(input: string): boolean {
  const expected = process.env.EDITOR_PASSWORD?.trim() ?? "";
  if (!expected || input.length === 0 || input.length > 200) return false;
  const salt = "rec-hub-editor";
  const actual = scryptSync(input, salt, 32);
  const wanted = scryptSync(expected, salt, 32);
  return timingSafeEqual(actual, wanted);
}

export async function isEditor(): Promise<boolean> {
  if (editorMode() !== "password") return false;
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  return safeEqual(value, sessionToken(process.env.EDITOR_PASSWORD!.trim()));
}

export async function writeSession(): Promise<void> {
  const value = sessionToken(process.env.EDITOR_PASSWORD!.trim());
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).set(COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

async function clientKey(): Promise<string> {
  const header = await headers();
  const ip =
    header.get("cf-connecting-ip")?.trim() ||
    header.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";
  return createHash("sha256").update(ip).digest("hex");
}

export async function getLockout(): Promise<{ locked: boolean; minutesLeft: number; failures: number }> {
  await connection();
  const key = await clientKey();
  await sql(
    `update editor_attempts
     set failures = 0, locked_until = null
     where client_key = $1 and locked_until is not null and locked_until <= now()`,
    [key],
  );
  const rows = await sql<{ failures: number | string; locked: boolean | string; minutes_left: number | string | null }>(
    `select failures,
            coalesce(locked_until > now(), false) as locked,
            case when locked_until > now()
              then ceil(extract(epoch from (locked_until - now())) / 60.0)::int
              else 0 end as minutes_left
     from editor_attempts
     where client_key = $1`,
    [key],
  );
  const row = rows[0];
  if (!row) return { locked: false, minutesLeft: 0, failures: 0 };
  const locked = row.locked === true || row.locked === "t" || row.locked === "true";
  return {
    locked,
    minutesLeft: Math.max(0, Number(row.minutes_left ?? 0)),
    failures: Number(row.failures ?? 0),
  };
}

export async function recordFailure(): Promise<{ failures: number; locked: boolean }> {
  await connection();
  const key = await clientKey();
  const rows = await sql<{ failures: number | string }>(
    `insert into editor_attempts (client_key, failures, locked_until)
     values ($1, 1, null)
     on conflict (client_key) do update set
       failures = editor_attempts.failures + 1,
       locked_until = case
         when editor_attempts.failures + 1 >= $2 then now() + interval '5 minutes'
         else null
       end
     returning failures`,
    [key, MAX_ATTEMPTS],
  );
  const failures = Number(rows[0]?.failures ?? 1);
  return { failures, locked: failures >= MAX_ATTEMPTS };
}

export async function clearFailures(): Promise<void> {
  await connection();
  await sql("delete from editor_attempts where client_key = $1", [await clientKey()]);
}
