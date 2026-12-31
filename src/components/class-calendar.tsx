"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CalendarEntry, ClassSchedule } from "@/lib/class-calendars";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return { month: MONTHS[m - 1], day: d, year: y, weekday: DAYS[date.getDay()] };
}

function localToday() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}

const noopSubscribe = () => () => {};
const serverToday = () => null;

function weekLabel(entry: Extract<CalendarEntry, { kind: "class" }>) {
  const parts = [entry.week ? `Week ${entry.week}` : "", entry.unit ?? ""].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Class";
}

function DateBlock({ iso, muted = false }: { iso: string; muted?: boolean }) {
  const p = parts(iso);
  return (
    <div className="w-14 shrink-0 text-center sm:w-16">
      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${muted ? "text-muted" : "text-ochre"}`}>
        {p.month}
      </p>
      <p className={`font-display text-3xl leading-none ${muted ? "text-muted" : "text-ink"}`}>{p.day}</p>
      <p className="mt-1 text-xs text-muted">
        {p.year} {p.weekday}
      </p>
    </div>
  );
}

function NextBadge() {
  return (
    <span className="rounded-full bg-ochre px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream">
      Next class
    </span>
  );
}

function Row({ entry, isNext }: { entry: CalendarEntry; isNext: boolean }) {
  if (entry.kind === "off") {
    return (
      <li className="flex items-center gap-4 border border-dashed border-border bg-secondary/40 p-4 sm:gap-6">
        <DateBlock iso={entry.date} muted />
        <p className="text-[15px] text-muted">No class: {entry.reason}</p>
      </li>
    );
  }
  if (entry.kind === "event") {
    return (
      <li className="flex items-center gap-4 border border-border bg-card p-4 sm:gap-6">
        <DateBlock iso={entry.date} />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">Event</p>
          <p className="mt-1 text-[16px] font-medium text-ink">{entry.title}</p>
        </div>
      </li>
    );
  }
  return (
    <li
      className={`flex items-start gap-4 p-4 sm:gap-6 ${
        isNext ? "border-2 border-ochre bg-ochre/5" : "border border-border bg-card"
      }`}
      aria-current={isNext ? "date" : undefined}
    >
      <DateBlock iso={entry.date} />
      <div className="min-w-0 pt-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage">{weekLabel(entry)}</p>
          {isNext ? <NextBadge /> : null}
        </div>
        {entry.topic ? <p className="mt-1 text-[16px] font-medium leading-snug text-ink">{entry.topic}</p> : null}
        {entry.note ? <p className="mt-1 text-[15px] leading-6 text-ink/80">📌 {entry.note}</p> : null}
      </div>
    </li>
  );
}

export function ClassCalendar({
  program,
  schedules,
  staff,
  today: serverDay,
}: {
  program: "REC" | "Secondary";
  schedules: ClassSchedule[];
  staff?: string;
  // Today on the server. The browser's own date takes over once the page loads.
  today: string;
}) {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  // The calendar streams in after the page starts loading, so the browser's own
  // jump to #class-calendar happens too early. Jump once it is on the page.
  useEffect(() => {
    if (window.location.hash === "#class-calendar") sectionRef.current?.scrollIntoView();
  }, []);
  // Today is read in the browser after the page loads, so the server and
  // browser render the same markup first (no hydration mismatch).
  const today = useSyncExternalStore(noopSubscribe, localToday, serverToday) ?? serverDay;

  const schedule = schedules[active] ?? schedules[0];
  // Dates that have passed drop off the calendar by themselves.
  const upcoming = useMemo(() => schedule.entries.filter((e) => e.date >= today), [schedule, today]);
  const classCount = upcoming.filter((e) => e.kind === "class").length;
  const next = useMemo(() => upcoming.find((e) => e.kind === "class") ?? null, [upcoming]);

  return (
    <section ref={sectionRef} id="class-calendar" className="mt-14 scroll-mt-40" aria-label={`${program} class calendar`}>
      <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">{program} calendar 2026–27</p>
          <h2 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">Class schedule</h2>
          <p className="mt-2 text-[15px] text-muted">
            {schedule.meta} · {classCount} {classCount === 1 ? "class" : "classes"} to go
          </p>
        </div>
        {staff ? <p className="text-sm text-muted">{staff}</p> : null}
      </div>

      {schedules.length > 1 ? (
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Grades">
          {schedules.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActive(i)}
                className={`inline-flex h-10 items-center rounded-full px-4 text-[13.5px] font-medium transition-colors ${
                  on ? "bg-ink text-cream" : "border border-border bg-card text-ink hover:border-ochre hover:text-ochre"
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      ) : null}

      {next && next.kind === "class" ? (
        <div className="mt-6 flex items-center gap-5 border-2 border-ochre bg-ochre/10 p-5 sm:gap-8 sm:p-6">
          <DateBlock iso={next.date} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-sage">{weekLabel(next)}</p>
              <NextBadge />
            </div>
            <p className="mt-1 font-display text-2xl leading-tight tracking-tight sm:text-[1.7rem]">
              {next.topic ?? next.note ?? `${schedule.name} class`}
            </p>
            {next.topic && next.note ? <p className="mt-1 text-[15px] text-ink/80">📌 {next.note}</p> : null}
          </div>
        </div>
      ) : (
        <p className="mt-6 border border-dashed border-border p-5 text-sm text-muted">
          No more classes on this calendar. See you next year.
        </p>
      )}

      <ol className="mt-6 grid gap-3">
        {upcoming.map((entry) => (
          <Row key={`${schedule.key}-${entry.date}`} entry={entry} isNext={next === entry} />
        ))}
      </ol>
    </section>
  );
}
