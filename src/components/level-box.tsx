import type { ReactNode } from "react";

// One level's box on the Resources and Forms and Snack Sign Ups tabs.
// A box with nothing in it yet stays empty.
export function LevelBox({
  level,
  children,
}: {
  level: { slug: string; name: string; grades: string };
  children?: ReactNode;
}) {
  return (
    <section id={level.slug} aria-label={level.name} className="scroll-mt-32 border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-3xl tracking-tight">{level.name}</h2>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">{level.grades}</p>
      </div>
      <div className="mt-6 min-h-16">{children}</div>
    </section>
  );
}
