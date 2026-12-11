import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bus,
  CalendarDays,
  Clock,
  FileText,
  Megaphone,
  PartyPopper,
  Quote,
  Sparkles,
} from "lucide-react";
import { ItemCard } from "@/components/cards";
import { EmptyState, ExampleMark, PageFallback } from "@/components/chrome";
import { Button } from "@/components/ui/button";
import { exampleCount, getContent } from "@/lib/content";
import { addDays, excerpt, formatLongDate, meetingSentence, todayISO } from "@/lib/format";
import { gradesForClassName } from "@/lib/levels";

const features = [
  {
    href: "/pre-primary#class-calendar",
    title: "Class calendars",
    body: "REC dates on the Pre-Primary and Primary pages, STEP dates by grade on the STEP page.",
    icon: CalendarDays,
  },
  {
    href: "/announcements",
    title: "Announcements",
    body: "The weekly note from the principals, newest first, always dated.",
    icon: Megaphone,
  },
  {
    href: "/class-timings",
    title: "Class timings",
    body: "Each class level, its schedule, its room, and its teachers.",
    icon: Clock,
  },
  {
    href: "/events",
    title: "Events",
    body: "Assemblies, family evenings, and everything in between.",
    icon: PartyPopper,
  },
  {
    href: "/field-trips",
    title: "Field trips",
    body: "Destinations, schedules, what to bring, and permission forms.",
    icon: Bus,
  },
  {
    href: "/resources",
    title: "Resources & forms",
    body: "Permission slips, term calendars, and class materials to download.",
    icon: FileText,
  },
];

export default function HomePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const content = await getContent();
  const { settings, announcements, items, classes } = content;
  const today = todayISO();
  const latest = announcements[0];
  const horizon = items.filter((item) => item.startsOn >= today && item.startsOn <= addDays(today, 7));
  const when = meetingSentence(settings);
  const examples = exampleCount(content);
  const recent = latest ? latest.publishedOn >= addDays(today, -7) : false;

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
              Class timings, events, field trips, and the weekly note from the principals. No more
              scrolling through long group chats to find out what time class starts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/announcements">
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
                <Link href={latest ? `/announcements/${latest.id}` : "/announcements"} className="text-sm font-medium text-ink hover:text-ochre">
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
            Replace them from the editor before sharing the link. The snack volunteers note is already a real post.
          </p>
        </div>
      ) : null}

      <section className="shell py-16 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">On the horizon</p>
            <h2 className="mt-3 font-display text-4xl tracking-tight">This week at REC</h2>
            <p className="mt-3 max-w-xl text-muted">
              A short look ahead. Your level page has the full class calendar. Open any card for the complete details.
            </p>
          </div>
          <Link href="/events" className="text-sm font-medium hover:text-ochre">
            All events →
          </Link>
        </div>
        <div className="mt-8 grid gap-4">
          {horizon.length === 0 ? (
            <EmptyState
              dashed={false}
              title="Nothing scheduled just yet"
              body="Upcoming events appear here as soon as the principal team adds them to the calendar."
            />
          ) : (
            horizon.map((item) => <ItemCard key={item.id} item={item} />)
          )}
        </div>
      </section>

      <section className="border-y border-border bg-secondary/70">
        <div className="shell py-16 lg:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">The one-stop shop</p>
          <h2 className="mt-3 max-w-xl font-display text-4xl tracking-tight">Everything, in the place you expect it</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Six sections, one link. Share it with grandparents, carpool drivers, and anyone helping get your children to class.
          </p>
          <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Link key={feature.href} href={feature.href} className="group bg-card p-7 transition-colors hover:bg-secondary/50">
                <span className="flex items-start justify-between">
                  <feature.icon className="h-5 w-5 text-ochre" />
                  <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ochre" />
                </span>
                <h3 className="mt-8 font-display text-2xl tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-[15px] leading-6 text-muted">{feature.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="shell grid items-start gap-10 py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">
            {settings.classDay} {settings.timeOfDay}
          </p>
          <h2 className="mt-3 font-display text-4xl tracking-tight">Class timings, without the guesswork</h2>
          <p className="mt-4 max-w-md whitespace-pre-wrap text-muted">
            {when} {settings.doorsNote}
          </p>
          <Button asChild variant="outline" className="mt-8">
            <Link href="/class-timings">See all class levels →</Link>
          </Button>
        </div>
        {classes.length === 0 ? (
          <EmptyState
            title="Class timings are being updated"
            body="The schedule for this term will appear here shortly."
          />
        ) : (
          <div className="border border-border bg-card">
            {classes.slice(0, 4).map((level) => (
              <div key={level.id} className="border-b border-border px-5 py-4 last:border-b-0">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl">
                    {level.name}
                    {gradesForClassName(level.name) ? (
                      <span className="ml-2 align-middle font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">
                        {gradesForClassName(level.name)}
                      </span>
                    ) : null}
                  </h3>
                  {level.isExample ? <ExampleMark /> : null}
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-muted">
                  {level.schedule}
                  {level.room ? ` · ${level.room}` : ""}
                </p>
              </div>
            ))}
            {classes.length > 4 ? (
              <div className="px-5 py-4 text-sm">
                <Link href="/class-timings" className="font-medium hover:text-ochre">
                  {classes.length - 4} more class {classes.length - 4 === 1 ? "level" : "levels"}
                </Link>
              </div>
            ) : null}
          </div>
        )}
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
