import { NextResponse } from "next/server";
import { clearSiteFailures, getSiteLockout, recordSiteFailure, sitePasswordMatches } from "@/lib/site-auth";
import { safeNextPath, siteSessionToken } from "@/lib/site-token";

function redirectTo(request: Request, path: string) {
  const current = new URL(request.url);
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || current.host;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || current.protocol.replace(":", "");
  return NextResponse.redirect(new URL(path, `${proto}://${host}`), 303);
}

export async function POST(request: Request) {
  const form = await request.formData();
  const nextPath = safeNextPath(String(form.get("next") ?? "/"));
  const fail = (error: string, left?: number) => {
    const params = new URLSearchParams({ error });
    if (typeof left === "number") params.set("left", String(left));
    if (nextPath !== "/") params.set("next", nextPath);
    return redirectTo(request, `/enter?${params.toString()}`);
  };

  const secret = process.env.SITE_PASSWORD?.trim() ?? "";
  if (!secret) return fail("locked");

  try {
    if ((await getSiteLockout()).locked) return fail("rate");
  } catch {
    console.error("site lockout unavailable");
  }

  if (!sitePasswordMatches(String(form.get("site_password") ?? ""))) {
    try {
      const result = await recordSiteFailure();
      if (result.locked) return fail("rate");
      return fail("password", Math.max(0, 5 - result.failures));
    } catch {
      console.error("site lockout unavailable");
      return fail("password");
    }
  }

  try {
    await clearSiteFailures();
  } catch {
    console.error("site lockout unavailable");
  }

  const response = redirectTo(request, nextPath);
  response.cookies.set("rec_site", await siteSessionToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}
