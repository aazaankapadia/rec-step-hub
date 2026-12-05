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
  const headers = new Headers(request.headers);
  headers.set("x-rec-path", pathname);

  if (pathname === "/robots.txt") {
    return withPrivacy(NextResponse.next({ request: { headers } }));
  }

  if (pathname === "/enter") {
    if (authed) {
      const next = safeNextPath(request.nextUrl.searchParams.get("next") ?? "/");
      return withPrivacy(NextResponse.redirect(new URL(next, request.url), 303));
    }
    return withPrivacy(NextResponse.next({ request: { headers } }));
  }

  if (!authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/enter";
    url.search = "";
    const next = safeNextPath(`${pathname}${search}`);
    if (next !== "/") url.searchParams.set("next", next);
    return withPrivacy(NextResponse.redirect(url, 303));
  }

  return withPrivacy(NextResponse.next({ request: { headers } }));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
