import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { PageFallback } from "@/components/chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { editorMode, isEditor } from "@/lib/auth";
import { signIn } from "@/app/editor/actions";

export const metadata = {
  title: "Editor sign in",
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  password: "That password does not match. Try again.",
  locked: "The editor password is not set on this site yet.",
  rate: "Too many attempts. Wait a few minutes and try again.",
};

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
  if (await isEditor()) redirect("/editor");
  const mode = editorMode();
  const params = await searchParams;
  const errorKey = typeof params.error === "string" ? params.error : "";
  const message = errors[errorKey];

  return (
    <main className="shell flex justify-center py-16 lg:py-24">
      <div className="w-full max-w-md">
        <span className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-ink text-cream">
          <LogIn className="h-4 w-4" />
        </span>
        <h1 className="mt-6 font-display text-4xl tracking-tight">Editor sign in</h1>
        <p className="mt-3 text-muted">
          Families can read REC Hub without signing in. This page is for the volunteer who publishes the weekly update.
        </p>
        {message ? <p className="mt-6 border border-[#8d3a32]/30 bg-[#8d3a32]/5 px-4 py-3 text-sm">{message}</p> : null}
        {mode === "locked" ? (
          <p className="mt-6 border border-border bg-card px-4 py-4 text-sm leading-6">
            Editor access is not configured yet. Add a secret named <span className="font-semibold">EDITOR_PASSWORD</span> for this app, then come back and sign in. Until then, the public pages stay readable.
          </p>
        ) : (
          <form action={signIn} className="mt-8 grid gap-4 border border-border bg-card p-6">
            {mode === "password" ? (
              <div className="grid gap-2">
                <Label htmlFor="password">Editor password</Label>
                <Input id="password" name="password" type="password" autoComplete="current-password" required maxLength={200} />
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted">
                This preview is open on this computer only. The published site will ask for the editor password instead.
              </p>
            )}
            <Button type="submit">{mode === "dev-open" ? "Continue as local editor" : "Sign in"}</Button>
          </form>
        )}
      </div>
    </main>
  );
}
