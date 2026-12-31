import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Quote, Sparkles } from "lucide-react";
import { AnnouncementCard } from "@/components/cards";
import { EmptyState, ExampleMark, PageFallback } from "@/components/chrome";
import { Button } from "@/components/ui/button";
import { loadAllSchedules } from "@/lib/class-calendar-store";
import { exampleCount, getContent } from "@/lib/content";
import { addDays, excerpt, formatLongDate, todayISO } from "@/lib/format";
import { nextClass, upcomingHighlights, whoFor, type Highlight } from "@/lib/highlights";
import { LEVELS } from "@/lib/levels";

export const metadata = { title: { absolute: "Announcements · REC And STEP" } };

export default function HomePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const content = await getContent();
  const { settings, announcements, items } = content;
  const schedules = await loadAllSchedules();
  const today = todayISO();
  const latest = announcements[0];
  const examples = exampleCount(content);
  const recent = latest ? latest.publishedOn >= addDays(today, -7) : false;

  const rec = schedules.find((schedule) => schedule.key === "rec");
  const recNext = rec ? nextClass(rec, today) : null;
  const stepGrades = schedules
    .filter((schedule) => schedule.key !== "rec")
    .map((schedule) => ({ name: schedule.name, meta: schedule.meta, next: nextClass(schedule, today) }));

  // Calendar events and field trips, plus real (non-example) events added in the Editor.
  const editorItems: Highlight[] = items
    .filter((item) => !item.isExample && item.startsOn >= today)
    .map((item) => ({
      date: item.startsOn,
      title: item.title,
      trip: item.kind === "trip",
      scheduleKeys: ["all"],
      href: item.kind === "trip" ? `/field-trips/${item.id}` : `/events/${item.id}`,
    }));
  const upcoming = [...upcomingHighlights(schedules, today), ...editorItems]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8);

  const levelCards = [
    { level: LEVELS[0], next: recNext },
    { level: LEVELS[1], next: recNext },
  ];

  return (
    <main>
      <section className="grain border-b border-border">
        <div className="shell grid items-start gap-12 py-14 lg:grid-cols-[0.86fr_1.14fr] lg:py-20">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">
              Religious Education Centre
            </p>
            <h1 className="mt-4 font-display text-[3.15rem] leading-[0.98] tracking-[-0.03em] text-ink sm:text-[4.35rem]">
              One calm place
              <br />
              for every <span className="italic text-ochre">REC</span>
              <br />
              update.
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-7 text-muted">
              The next class for every level, what is coming up, and the weekly note from the
              principals. No more scrolling through long group chats to find out what time class starts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={latest ? `/announcements/${latest.id}` : "#announcements"}>
                  Read this week&apos;s update
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/pre-primary#class-calendar">
                  <CalendarDays className="h-4 w-4" />
                  Class calendars
                </Link>
              </Button>
            </div>
            <div className="mt-8 max-w-sm border border-border bg-card/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Today</p>
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    settings.termActive ? "bg-sage/10 text-sage" : "bg-secondary text-muted"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${settings.termActive ? "bg-sage" : "bg-muted"}`} />
                  {settings.termLabel}
                </span>
              </div>
              <p className="mt-3 font-display text-2xl tracking-tight">{formatLongDate(today)}</p>
            </div>
          </div>
          <div className="relative lg:mt-4 lg:ml-4">
            <div className="absolute top-3 left-3 hidden h-full w-full bg-ochre/10 lg:block" />
            <article className="relative flex min-h-[340px] flex-col bg-card p-7 shadow-[var(--card-shadow)] sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">
                  <Sparkles className="h-3.5 w-3.5" />
                  Weekly proclamation
                </p>
                <p className="text-sm text-muted">{recent ? "This week" : latest ? formatLongDate(latest.publishedOn) : "This week"}</p>
              </div>
              <div className="mt-4 h-px w-16 bg-ochre" />
              {latest ? (
                <div className="mt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-3xl tracking-tight">{latest.title}</h2>
                    {latest.isExample ? <ExampleMark /> : null}
                  </div>
                  <p className="mt-4 text-[16px] leading-7 text-ink/80">{excerpt(latest.body, 280)}</p>
                </div>
              ) : (
                <p className="mt-8 max-w-sm text-muted">
                  The weekly note will appear here as soon as an editor publishes it.
                </p>
              )}
              <div className="mt-auto flex items-center justify-between gap-4 pt-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  {latest?.author ?? "REC Principals"}
                </p>
                <Link href={latest ? `/announcements/${latest.id}` : "#announcements"} className="text-sm font-medium text-ink hover:text-ochre">
                  Full update →
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {examples > 0 ? (
        <div className="shell pt-8">
          <p className="border border-ochre/30 bg-ochre/5 px-4 py-3 text-sm leading-6 text-ink/80">
            Items marked <span className="font-semibold">Example</span> are placeholders so the pages are not blank.
            Replace them from the editor before sharing the link.
          </p>
        </div>
      ) : null}


      <section className="shell py-16 lg:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">Next class</p>
        <h2 className="mt-3 font-display text-4xl tracking-tight">When each level meets next</h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {levelCards.map(({ level, next }) => (
            <Link key={level.slug} href={level.href} className="group border border-border bg-card p-6 hover:border-ochre">
              <span className="flex items-start justify-between gap-3">
                <span>
                  <span className="block font-display text-2xl tracking-tight">{level.name}</span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">{level.grades}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-ochre" />
              </span>
              {next ? (
                <>
                  <span className="mt-6 block font-display text-[1.6rem] leading-tight tracking-tight">{formatLongDate(next.date)}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {settings.classTime ? `Starts ${settings.classTime} · ` : ""}
                    {next.label}
                  </span>
                  {next.detail ? <span className="mt-2 block text-sm text-ink/80">{next.detail}</span> : null}
                </>
              ) : (
                <span className="mt-6 block text-muted">No more classes on this year&apos;s calendar.</span>
              )}
            </Link>
          ))}
          <Link href="/secondary" className="group border border-border bg-card p-6 hover:border-ochre">
            <span className="flex items-start justify-between gap-3">
              <span>
                <span className="block font-display text-2xl tracking-tight">Secondary</span>
                <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">Grades 7–12</span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-ochre" />
            </span>
            <span className="mt-5 block divide-y divide-border">
              {stepGrades.map((grade) => (
                <span key={grade.name} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="whitespace-nowrap text-sm font-semibold">{grade.name}</span>
                  <span className="text-right text-sm text-muted">
                    {grade.next ? `${formatLongDate(grade.next.date)} · ${grade.meta.split(" · ")[0].replace(/^\w+day /, "")}` : "No more classes"}
                  </span>
                </span>
              ))}
            </span>
          </Link>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/70">
        <div className="shell py-16 lg:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">Coming up</p>
          <h2 className="mt-3 font-display text-4xl tracking-tight">Upcoming events</h2>
          <p className="mt-3 max-w-xl text-muted">
            Events and field trips from the Pre-Primary, Primary, and Secondary calendars. Each level page has its full calendar.
          </p>
          {upcoming.length === 0 ? (
            <div className="mt-8">
              <EmptyState dashed={false} title="Nothing scheduled just yet" body="Events appear here as soon as they are added to a class calendar." />
            </div>
          ) : (
            <ul className="mt-8 divide-y divide-border border border-border bg-card">
              {upcoming.map((item) => {
                const inner = (
                  <>
                    <span className="w-52 shrink-0 text-sm font-semibold text-ink">{formatLongDate(item.date)}</span>
                    <span className="min-w-0 flex-1 text-[15px] leading-6">
                      {item.trip ? <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sage">Field trip</span> : null}
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{whoFor(item.scheduleKeys)}</span>
                  </>
                );
                const cls = "flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-4";
                return (
                  <li key={`${item.date}-${item.title}`}>
                    {item.href ? (
                      <Link href={item.href} className={`${cls} hover:bg-secondary/50`}>
                        {inner}
                      </Link>
                    ) : (
                      <div className={cls}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section id="announcements" className="shell scroll-mt-32 py-16 lg:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">From the principals</p>
        <h2 className="mt-3 font-display text-4xl tracking-tight">All announcements</h2>
        <div className="mt-4">
          {announcements.length === 0 ? (
            <EmptyState title="No announcements yet" body="The first weekly update will appear here as soon as an editor publishes it." />
          ) : (
            announcements.map((item) => <AnnouncementCard key={item.id} item={item} />)
          )}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="shell py-20 text-center">
          <Quote className="mx-auto h-5 w-5 text-ochre/70" />
          <blockquote className="mx-auto mt-6 max-w-3xl whitespace-pre-wrap font-display text-[1.7rem] leading-snug tracking-tight sm:text-[1.9rem]">
            “{settings.quote}”
          </blockquote>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            {settings.quoteAttribution}
          </p>
        </div>
      </section>
    </main>
  );
}
