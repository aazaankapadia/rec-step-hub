import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { ExampleMark, PageIntro } from "@/components/chrome";
import { LEVELS, levelBySlug } from "@/lib/levels";
import { getContent } from "@/lib/content";
import { ClassCalendar } from "@/components/class-calendar";
import { RichText } from "@/components/rich-text";
import { loadLevelCalendars } from "@/lib/class-calendar-store";
import { formatLongDate, todayISO } from "@/lib/format";
import { safeHttpUrl } from "@/lib/guards";
import { upcomingHighlights, whoFor } from "@/lib/highlights";
import { STEP_BOOKS } from "@/lib/step-extras";
import type { Resource } from "@/lib/types";

const LEVEL_NAMES = ["pre-primary", "primary", "step", "secondary"];

// A resource whose category names a level shows on that level only;
// any other category (Forms, General, ...) shows on every level.
function resourcesFor(resources: Resource[], levelName: string, slug: string): Resource[] {
  const own = new Set([levelName.toLowerCase(), slug === "secondary" ? "secondary" : ""]);
  return resources.filter((item) => {
    const category = item.category.trim().toLowerCase();
    return own.has(category) || !LEVEL_NAMES.includes(category);
  });
}

export async function LevelView({ slug }: { slug: string }) {
  const level = levelBySlug(slug);
  if (!level) return null;
  const { levels, classes, resources } = await getContent();
  const page = levels.find((item) => item.slug === level.slug);
  const body = page?.body.trim() ?? "";
  const calendar = await loadLevelCalendars(level.slug);
  const names = level.slug === "secondary" ? ["step", "secondary"] : [level.name.toLowerCase()];
  const match = classes.find((item) => names.includes(item.name.trim().toLowerCase()));
  const today = todayISO();
  const upcoming = upcomingHighlights(calendar.schedules, today).slice(0, 5);
  const isStep = level.slug === "secondary";
  const levelResources = resourcesFor(resources, level.name, level.slug);

  return (
    <main className="shell py-14 lg:py-20">
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Levels">
        {LEVELS.map((item) => {
          const current = item.slug === level.slug;
          return (
            <Link
              key={item.slug}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={`inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium ${
                current ? "bg-ink text-cream" : "border border-border bg-card text-ink hover:border-ochre hover:text-ochre"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
      <PageIntro
        eyebrow={`Level notes · ${level.grades}`}
        title={level.name}
        lede={`Specific notes for ${level.name}. The principal team writes them, and this is where families read them.`}
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <article className="border border-border bg-card p-6 sm:p-8">
          {body ? (
            <div className="whitespace-pre-wrap break-words text-[17px] leading-8">
              <RichText text={body} />
            </div>
          ) : null}
          <div className={body ? "mt-8 border-t border-border pt-6" : ""}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">Upcoming events</p>
            {upcoming.length === 0 ? (
              <p className="mt-3 text-muted">No events or field trips are on the {level.name} calendar yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {upcoming.map((item) => (
                  <li key={`${item.date}-${item.title}`} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="w-44 shrink-0 text-sm font-semibold text-ink">{formatLongDate(item.date)}</span>
                    <span className="min-w-0 text-[15px] leading-6">
                      {item.trip ? <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sage">Field trip</span> : null}
                      {item.title}
                      {isStep && item.scheduleKeys.length < 4 ? (
                        <span className="ml-2 text-sm text-muted">{whoFor(item.scheduleKeys).replace(/^STEP /, "")}</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
        {match ? (
          <aside className="border border-border bg-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Class time</p>
              {match.isExample ? <ExampleMark /> : null}
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{match.schedule}</p>
            <p className="mt-3 text-sm text-muted">{match.room || "Room not listed yet"}</p>
            <p className="mt-1 text-sm text-muted">{match.teachers || "Teachers not listed yet"}</p>
          </aside>
        ) : (
          <aside className="border border-dashed border-border p-5 text-sm leading-6 text-muted">
            A class time for {level.name} can be added from the editor. This page still keeps its own notes.
          </aside>
        )}
      </div>
      <ClassCalendar program={calendar.program} schedules={calendar.schedules} staff={calendar.staff} />

      <section id="resources" className="mt-16 scroll-mt-32 border-t border-border pt-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">{level.name} resources</p>
        <h2 className="mt-3 font-display text-3xl tracking-tight">Resources & forms</h2>
        {isStep ? (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {STEP_BOOKS.map((book) => (
                <article key={book.short} className="flex gap-5 border border-border bg-card p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={book.image}
                    alt={`Cover of ${book.title}`}
                    width={104}
                    height={147}
                    className="h-[147px] w-[104px] shrink-0 border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ochre">Ta&apos;lim book · {book.grades}</p>
                    <h3 className="mt-2 font-display text-xl leading-snug tracking-tight">{book.title}</h3>
                    <p className="mt-1 text-sm text-muted">{book.short}</p>
                  </div>
                </article>
              ))}
            </div>
            <Link
              href="/step/snacks"
              className="group mt-4 flex items-center justify-between gap-4 border border-border bg-card p-5 hover:border-ochre"
            >
              <span>
                <span className="block font-display text-xl tracking-tight">Snack sign-ups</span>
                <span className="mt-1 block text-sm text-muted">Sign up to bring snacks for your grade on SignUpGenius.</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-ochre" />
            </Link>
          </>
        ) : null}
        {levelResources.length === 0 ? (
          isStep ? null : <p className="mt-6 text-muted">No resources have been added for {level.name} yet.</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {levelResources.map((item) => {
              const href = safeHttpUrl(item.url);
              return (
                <article key={item.id} className="border border-border bg-card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-sage/10 text-sage">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{item.category}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl tracking-tight">{item.title}</h3>
                    {item.isExample ? <ExampleMark /> : null}
                  </div>
                  {item.description ? <p className="mt-2 whitespace-pre-wrap text-[15px] leading-6 text-muted">{item.description}</p> : null}
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-medium text-ochre hover:underline">
                      Open document
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
