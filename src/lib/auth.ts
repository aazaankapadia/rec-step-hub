import "server-only";

import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const COOKIE = "rec_editor";
const DEV_VALUE = "dev";

export type EditorMode = "password" | "dev-open" | "locked";

export function editorMode(): EditorMode {
  if (process.env.EDITOR_PASSWORD?.trim()) return "password";
  if (
    process.env.REC_HUB_DEV_EDITOR === "1" &&
    !process.env.CURSOR_APP_ID &&
    !process.env.VERCEL
  ) {
    return "dev-open";
  }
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
  const mode = editorMode();
  if (mode === "locked") return false;
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  if (mode === "dev-open") return value === DEV_VALUE;
  return safeEqual(value, sessionToken(process.env.EDITOR_PASSWORD!.trim()));
}

export async function writeSession(): Promise<void> {
  const mode = editorMode();
  const value = mode === "dev-open" ? DEV_VALUE : sessionToken(process.env.EDITOR_PASSWORD!.trim());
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

const attempts = new Map<string, { count: number; reset: number }>();

async function clientKey(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function loginBlocked(): Promise<boolean> {
  const row = attempts.get(await clientKey());
  return Boolean(row && row.reset > Date.now() && row.count >= 12);
}

export async function recordFailure(): Promise<void> {
  const key = await clientKey();
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || row.reset < now) {
    attempts.set(key, { count: 1, reset: now + 15 * 60 * 1000 });
    return;
  }
  row.count += 1;
}
