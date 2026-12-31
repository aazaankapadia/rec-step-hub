import { ExampleMark, PageIntro } from "@/components/chrome";
import { levelBySlug } from "@/lib/levels";
import { getContent } from "@/lib/content";
import { ClassCalendar } from "@/components/class-calendar";
import { RichText } from "@/components/rich-text";
import { loadLevelCalendars } from "@/lib/class-calendar-store";
import { formatLongDate, todayISO } from "@/lib/format";
import { upcomingHighlights, whoFor } from "@/lib/highlights";

// The class time typed in the Editor, one line per group. "Grade 7: Saturday
// 3:30–6:00 pm" shows the part before the colon as a label.
function ClassTimes({ text }: { text: string }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  return (
    <ul className="mt-3 space-y-2.5">
      {lines.map((line, index) => {
        // A label is text before ": " (a colon then a space), so "3:30" is never cut.
        const cut = line.indexOf(": ");
        const label = cut > 0 && cut < 24 ? line.slice(0, cut) : "";
        if (!label) {
          return (
            <li key={index} className="text-sm leading-6 text-ink">
              {line}
            </li>
          );
        }
        return (
          <li key={index} className="text-sm leading-6">
            <span className="block font-semibold text-ink">{label}</span>
            <span className="block text-ink/80">{line.slice(cut + 1).trim()}</span>
          </li>
        );
      })}
    </ul>
  );
}

export async function LevelView({ slug }: { slug: string }) {
  const level = levelBySlug(slug);
  if (!level) return null;
  const { levels, classes } = await getContent();
  const page = levels.find((item) => item.slug === level.slug);
  const body = page?.body.trim() ?? "";
  const calendar = await loadLevelCalendars(level.slug);
  const names = level.slug === "secondary" ? ["step", "secondary"] : [level.name.toLowerCase()];
  const match = classes.find((item) => names.includes(item.name.trim().toLowerCase()));
  const today = todayISO();
  const upcoming = upcomingHighlights(calendar.schedules, today).slice(0, 5);
  const isStep = level.slug === "secondary";

  return (
    <main className="shell py-14 lg:py-20">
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
                        <span className="ml-2 text-sm text-muted">{whoFor(item.scheduleKeys).replace(/^Secondary /, "")}</span>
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
            <ClassTimes text={match.schedule} />
            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Room</dt>
                <dd className="mt-0.5 text-ink">{match.room || "Not listed yet"}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Teachers</dt>
                <dd className="mt-0.5 text-ink">{match.teachers || "Not listed yet"}</dd>
              </div>
            </dl>
          </aside>
        ) : (
          <aside className="border border-dashed border-border p-5 text-sm leading-6 text-muted">
            A class time for {level.name} can be added from the editor. This page still keeps its own notes.
          </aside>
        )}
      </div>
      <ClassCalendar program={calendar.program} schedules={calendar.schedules} staff={calendar.staff} today={today} />

    </main>
  );
}
