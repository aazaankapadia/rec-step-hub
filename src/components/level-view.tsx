import Link from "next/link";
import { ExampleMark, PageIntro } from "@/components/chrome";
import { LEVELS, levelBySlug } from "@/lib/levels";
import { getContent } from "@/lib/content";
import { ClassCalendar } from "@/components/class-calendar";
import { loadLevelCalendars } from "@/lib/class-calendar-store";

export async function LevelView({ slug }: { slug: string }) {
  const level = levelBySlug(slug);
  if (!level) return null;
  const { levels, classes } = await getContent();
  const page = levels.find((item) => item.slug === level.slug);
  const body = page?.body.trim() ?? "";
  const calendar = await loadLevelCalendars(level.slug);
  const names = level.slug === "secondary" ? ["step", "secondary"] : [level.name.toLowerCase()];
  const match = classes.find((item) => names.includes(item.name.trim().toLowerCase()));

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
        <article className="min-h-80 border border-border bg-card p-6 sm:p-8">
          {body ? (
            <div className="whitespace-pre-wrap break-words text-[17px] leading-8">{body}</div>
          ) : (
            <p className="text-muted">Nothing specific has been posted for {level.name} yet.</p>
          )}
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
    </main>
  );
}
