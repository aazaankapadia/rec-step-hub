"use server";

import { redirect } from "next/navigation";
import {
  clearSiteFailures,
  getSiteLockout,
  recordSiteFailure,
  sitePasswordMatches,
  writeSiteSession,
} from "@/lib/site-auth";
import { safeNextPath } from "@/lib/site-token";

export async function enterSite(formData: FormData) {
  const next = safeNextPath(String(formData.get("next") ?? "/"));
  const back = (error: string) => {
    const params = new URLSearchParams({ error });
    if (next !== "/") params.set("next", next);
    redirect(`/enter?${params.toString()}`);
  };
  if (!process.env.SITE_PASSWORD?.trim()) back("locked");
  let lock = { locked: false, minutesLeft: 0, failures: 0 };
  try {
    lock = await getSiteLockout();
  } catch {
    console.error("site lockout unavailable");
  }
  if (lock.locked) back("rate");
  if (!sitePasswordMatches(String(formData.get("site_password") ?? ""))) {
    let result: { failures: number; locked: boolean } | null = null;
    try {
      result = await recordSiteFailure();
    } catch {
      console.error("site lockout unavailable");
    }
    if (!result) {
      back("password");
      return;
    }
    if (result.locked) back("rate");
    const params = new URLSearchParams({ error: "password", left: String(5 - result.failures) });
    if (next !== "/") params.set("next", next);
    redirect(`/enter?${params.toString()}`);
  }
  try {
    await clearSiteFailures();
  } catch {
    console.error("site lockout unavailable");
  }
  await writeSiteSession();
  redirect(next);
}
