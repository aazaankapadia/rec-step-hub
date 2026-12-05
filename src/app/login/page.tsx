import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { PageFallback } from "@/components/chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { connection } from "next/server";
import { editorMode, getLockout, isEditor } from "@/lib/auth";
import { signIn } from "@/app/editor/actions";

export const metadata = {
  title: "Editor sign in",
  robots: { index: false, follow: false },
};

function loginMessage(errorKey: string, attemptsLeft: number | null, minutesLeft: number) {
  if (errorKey === "password") {
    if (attemptsLeft === 1) return "That code does not match. 1 attempt left before a 5 minute pause.";
    if (attemptsLeft !== null) return `That code does not match. ${attemptsLeft} attempts left before a 5 minute pause.`;
    return "That code does not match.";
  }
  if (errorKey === "rate") {
    const minutes = minutesLeft > 0 ? minutesLeft : 5;
    return `Too many tries. The editor is paused for ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
  }
  if (errorKey === "locked") return "The editor code is not set on this site yet.";
  return "";
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  if (await isEditor()) redirect("/editor");
  const mode = editorMode();
  const lock = await getLockout().catch(() => ({ locked: false, minutesLeft: 0, failures: 0 }));
  const params = await searchParams;
  const errorKey = lock.locked ? "rate" : typeof params.error === "string" ? params.error : "";
  const left = Number(params.left);
  const attemptsLeft = Number.isInteger(left) && left >= 1 && left <= 4 ? left : null;
  const message = loginMessage(errorKey, attemptsLeft, lock.minutesLeft);

  return (
    <main className="shell flex justify-center py-16 lg:py-24">
      <div className="w-full max-w-md">
        <span className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-ink text-cream">
          <LogIn className="h-4 w-4" />
        </span>
        <h1 className="mt-6 font-display text-4xl tracking-tight">Editor sign in</h1>
        <p className="mt-3 text-muted">
          This code is only for the volunteer who publishes the weekly update. Families use the site password, not this code.
        </p>
        {message ? <p className="mt-6 border border-[#8d3a32]/30 bg-[#8d3a32]/5 px-4 py-3 text-sm">{message}</p> : null}
        {lock.locked ? (
          <p className="mt-6 border border-border bg-card px-4 py-4 text-sm leading-6">
            The code box comes back after that pause. Anyone who already entered the site password can still read the pages.
          </p>
        ) : mode === "locked" ? (
          <p className="mt-6 border border-border bg-card px-4 py-4 text-sm leading-6">
            Editor access is not configured yet. People who entered the site password can still read the pages.
          </p>
        ) : (
          <form action={signIn} className="mt-8 grid gap-4 border border-border bg-card p-6">
            <div className="grid gap-2">
              <Label htmlFor="code">Editor code</Label>
              <Input id="code" name="code" type="password" autoComplete="off" autoCapitalize="off" spellCheck={false} required maxLength={200} />
            </div>
            <Button type="submit">Sign in</Button>
          </form>
        )}
      </div>
    </main>
  );
}
