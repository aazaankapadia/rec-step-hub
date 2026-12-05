import { BackLink, ExampleMark } from "@/components/chrome";
import { formatLongDateWithYear, timeRange } from "@/lib/format";
import { safeHttpUrl } from "@/lib/guards";
import type { CalendarItem } from "@/lib/types";

export function ItemDetail({ item }: { item: CalendarItem }) {
  const form = safeHttpUrl(item.formUrl);
  const back = item.kind === "trip"
    ? { href: "/field-trips", label: "Field trips" }
    : { href: "/events", label: "Events" };
  const when = timeRange(item.startTime, item.endTime);

  return (
    <article className="shell max-w-3xl py-14 lg:py-20">
      <BackLink href={back.href} label={back.label} />
      <p className="mt-8 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">
        {item.kind === "trip" ? "Field trip" : "Event"}
        {item.isExample ? <ExampleMark /> : null}
      </p>
      <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{item.title}</h1>
      <p className="mt-4 text-muted">
        {formatLongDateWithYear(item.startsOn)}
        {when ? ` · ${when}` : ""}
        {item.location ? ` · ${item.location}` : ""}
      </p>
      {item.summary ? <p className="mt-8 text-lg leading-8">{item.summary}</p> : null}
      {item.details ? <p className="mt-4 whitespace-pre-wrap leading-7 text-ink/85">{item.details}</p> : null}
      {item.bring ? (
        <section className="mt-8 border border-border bg-card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">What to bring</p>
          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-6">{item.bring}</p>
        </section>
      ) : null}
      {item.permissionNote || form ? (
        <section className="mt-4 border border-border bg-secondary/60 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Permission</p>
          {item.permissionNote ? <p className="mt-2 text-[15px] leading-6">{item.permissionNote}</p> : null}
          {form ? (
            <a href={form} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-ochre hover:underline">
              Open the permission form
            </a>
          ) : (
            <p className="mt-3 text-sm text-muted">The permission form is being uploaded. Please check back soon.</p>
          )}
        </section>
      ) : null}
    </article>
  );
}
