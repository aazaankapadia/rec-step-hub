import Link from "next/link";
import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="shell py-24">
      <p className="font-display text-7xl tracking-tight">404</p>
      <p className="mt-4 text-muted">The page you are looking for does not exist.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <BackButton />
        <Button asChild>
          <Link href="/">Start over</Link>
        </Button>
      </div>
    </main>
  );
}
