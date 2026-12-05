import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ExampleMark } from "@/components/chrome";
import { excerpt, formatLongDateWithYear, formatMonthShort, formatWeekdayShort, timeRange } from "@/lib/format";
import type { Announcement, CalendarItem } from "@/lib/types";

export function ItemCard({ item }: { item: CalendarItem }) {
  const href = item.kind === "trip" ? `/field-trips/${item.id}` : `/events/${item.id}`;
  const parsedDay = Number(item.startsOn.slice(8, 10));
  const day = Number.isInteger(parsedDay) ? parsedDay : "";
  return (
    <Link
      href={href}
      className="group grid grid-cols-[4.25rem_1fr_auto] items-start gap-4 border border-border bg-card p-5 transition-colors hover:border-ochre/60 sm:gap-6"
    >
      <div className="pt-1 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ochre">
          {formatMonthShort(item.startsOn)}
        </p>
        <p className="font-display text-3xl leading-none text-ink">{day}</p>
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          <span className={item.kind === "trip" ? "text-ink" : "text-ochre"}>
            {item.kind === "trip" ? "Field trip" : "Event"}
          </span>
          {item.isExample ? <ExampleMark /> : null}
        </p>
        <h3 className="mt-1 font-display text-[1.35rem] leading-tight tracking-tight text-ink">{item.title}</h3>
        <p className="mt-1 text-sm text-muted">
          {formatWeekdayShort(item.startsOn)}
          {timeRange(item.startTime, item.endTime) ? ` · ${timeRange(item.startTime, item.endTime)}` : ""}
          {item.location ? ` · ${item.location}` : ""}
        </p>
        {item.summary ? <p className="mt-2 whitespace-pre-wrap text-[15px] leading-6 text-ink/80">{item.summary}</p> : null}
      </div>
      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ochre" />
    </Link>
  );
}

export function AnnouncementCard({ item }: { item: Announcement }) {
  return (
    <article className="border-b border-border py-8">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">
          {formatLongDateWithYear(item.publishedOn)}
        </p>
        {item.isExample ? <ExampleMark /> : null}
      </div>
      <h2 className="mt-2 font-display text-3xl tracking-tight">
        <Link href={`/announcements/${item.id}`} className="hover:text-ochre">
          {item.title}
        </Link>
      </h2>
      <p className="mt-3 max-w-2xl text-[16px] leading-7 text-muted">{excerpt(item.body, 280)}</p>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{item.author}</p>
    </article>
  );
}
