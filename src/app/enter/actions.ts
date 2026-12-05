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
  if ((await getSiteLockout()).locked) back("rate");
  if (!sitePasswordMatches(String(formData.get("site_password") ?? ""))) {
    const result = await recordSiteFailure();
    if (result.locked) back("rate");
    const params = new URLSearchParams({ error: "password", left: String(5 - result.failures) });
    if (next !== "/") params.set("next", next);
    redirect(`/enter?${params.toString()}`);
  }
  await clearSiteFailures();
  await writeSiteSession();
  redirect(next);
}
