import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { safeNextPath, siteSessionToken, tokensMatch } from "@/lib/site-token";

const COOKIE = "rec_site";

function withPrivacy(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Vary", "Cookie");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const secret = process.env.SITE_PASSWORD?.trim() ?? "";
  const cookie = request.cookies.get(COOKIE)?.value ?? "";
  const authed = secret !== "" && cookie !== "" && tokensMatch(cookie, await siteSessionToken(secret));
  // Rewriting request headers on a POST drops the server-action body on the hosted runtime.
  const next = () => withPrivacy(NextResponse.next());

  if (
    pathname === "/robots.txt" ||
    (pathname === "/api/unlock" && request.method === "POST") ||
    (pathname === "/api/editor-sign-in" && request.method === "POST")
  ) {
    return next();
  }

  if (pathname === "/enter") {
    if (authed) {
      const nextPath = safeNextPath(request.nextUrl.searchParams.get("next") ?? "/");
      return withPrivacy(NextResponse.redirect(new URL(nextPath, request.url), 303));
    }
    return next();
  }

  if (!authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/enter";
    url.search = "";
    const nextPath = safeNextPath(`${pathname}${search}`);
    if (nextPath !== "/") url.searchParams.set("next", nextPath);
    return withPrivacy(NextResponse.redirect(url, 303));
  }

  return next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|api/unlock|api/editor-sign-in).*)"],
};
