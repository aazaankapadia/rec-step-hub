import { Suspense } from "react";
import { LockKeyhole } from "lucide-react";
import { PageFallback } from "@/components/chrome";
import { EditorForm } from "@/components/editor-form";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { connection } from "next/server";
import { getSiteLockout } from "@/lib/site-auth";
import { safeNextPath } from "@/lib/site-token";
import { enterSite } from "@/app/enter/actions";

export const metadata = {
  title: "Private site",
  description: "This site is private.",
  robots: { index: false, follow: false, nocache: true, noarchive: true, nosnippet: true },
};

function gateMessage(errorKey: string, attemptsLeft: number | null, minutesLeft: number) {
  if (errorKey === "password") {
    if (attemptsLeft === 1) return "That password does not match. 1 attempt left before a 5 minute pause.";
    if (attemptsLeft !== null) return `That password does not match. ${attemptsLeft} attempts left before a 5 minute pause.`;
    return "That password does not match.";
  }
  if (errorKey === "rate") {
    const minutes = minutesLeft > 0 ? minutesLeft : 5;
    return `Too many tries. The site is paused for ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
  }
  if (errorKey === "locked") return "The site password is not set yet.";
  return "";
}

export default function EnterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Gate searchParams={searchParams} />
    </Suspense>
  );
}

async function Gate({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const configured = Boolean(process.env.SITE_PASSWORD?.trim());
  const lock = await getSiteLockout().catch(() => ({ locked: false, minutesLeft: 0, failures: 0 }));
  const params = await searchParams;
  const errorKey = lock.locked ? "rate" : typeof params.error === "string" ? params.error : "";
  const left = Number(params.left);
  const attemptsLeft = Number.isInteger(left) && left >= 1 && left <= 4 ? left : null;
  const next = safeNextPath(typeof params.next === "string" ? params.next : "/");
  const message = gateMessage(errorKey, attemptsLeft, lock.minutesLeft);

  return (
    <main className="shell flex min-h-full flex-1 flex-col py-8">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center py-8">
      <div className="w-full max-w-md">
        <Wordmark titleClassName="text-[1.45rem]" />
        <span className="mt-8 flex h-11 w-11 items-center justify-center rounded-[4px] bg-ink text-cream">
          <LockKeyhole className="h-4 w-4" />
        </span>
        <h1 className="mt-6 font-display text-4xl tracking-tight">This site is private</h1>
        <p className="mt-3 text-muted">Enter the password to open REC And STEP.</p>
        {message ? <p className="mt-6 border border-[#8d3a32]/30 bg-[#8d3a32]/5 px-4 py-3 text-sm">{message}</p> : null}
        {lock.locked ? (
          <p className="mt-6 border border-border bg-card px-4 py-4 text-sm leading-6">Guessing is paused. Come back after the pause.</p>
        ) : !configured ? (
          <p className="mt-6 border border-border bg-card px-4 py-4 text-sm leading-6">The site password is not configured yet.</p>
        ) : (
          <EditorForm action={enterSite} className="mt-8 grid gap-4 border border-border bg-card p-6">
            <input type="hidden" name="next" value={next} />
            <div className="grid gap-2">
              <Label htmlFor="site-password">Password</Label>
              <Input
                id="site-password"
                name="site_password"
                type="password"
                autoComplete="current-password"
                autoCapitalize="off"
                spellCheck={false}
                required
                maxLength={200}
              />
            </div>
            <SubmitButton pendingLabel="Checking…">Continue</SubmitButton>
          </EditorForm>
        )}
      </div>
      </div>
    </main>
  );
}
