import { cn } from "@/lib/utils";

export function Wordmark({ titleClassName }: { titleClassName?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className={cn("truncate font-display leading-none tracking-tight text-ink", titleClassName)}>
        REC And STEP
      </span>
      <span className="h-3.5 w-px shrink-0 bg-border" aria-hidden="true" />
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">Hub</span>
    </span>
  );
}
