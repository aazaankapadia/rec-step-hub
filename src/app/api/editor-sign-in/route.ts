import { NextResponse } from "next/server";
import { clearFailures, editorMode, editorSessionValue, getLockout, passwordMatches, recordFailure } from "@/lib/auth";
import { isSiteVisitor } from "@/lib/site-auth";

function redirectTo(request: Request, path: string) {
  const current = new URL(request.url);
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || current.host;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || current.protocol.replace(":", "");
  const response = NextResponse.redirect(new URL(path, `${proto}://${host}`), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export async function POST(request: Request) {
  let visitor = false;
  try {
    visitor = await isSiteVisitor();
  } catch {
    console.error("site session unavailable");
  }
  if (!visitor) return redirectTo(request, "/enter?next=%2Flogin");

  const form = await request.formData();
  const secret = process.env.EDITOR_PASSWORD?.trim() ?? "";
  if (!secret || editorMode() !== "password") return redirectTo(request, "/login?error=locked");

  try {
    if ((await getLockout()).locked) return redirectTo(request, "/login?error=rate");
  } catch {
    console.error("editor lockout unavailable");
  }

  const code = String(form.get("code") ?? "").trim();
  if (!passwordMatches(code)) {
    try {
      const result = await recordFailure();
      if (result.locked) return redirectTo(request, "/login?error=rate");
      return redirectTo(request, `/login?error=password&left=${Math.max(0, 5 - result.failures)}`);
    } catch {
      console.error("editor lockout unavailable");
      return redirectTo(request, "/login?error=password");
    }
  }

  try {
    await clearFailures();
  } catch {
    console.error("editor lockout unavailable");
  }

  const response = redirectTo(request, "/editor");
  response.cookies.set("rec_editor", editorSessionValue(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}
