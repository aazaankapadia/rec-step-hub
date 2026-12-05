"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="shell py-24">
      <h1 className="font-display text-4xl tracking-tight">This page did not load</h1>
      <p className="mt-3 max-w-md text-muted">Refresh and try again. The rest of REC And STEP HUB is still available from the menu.</p>
      <Button type="button" className="mt-8" onClick={() => reset()}>
        Try again
      </Button>
    </main>
  );
}
