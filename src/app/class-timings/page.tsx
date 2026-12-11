import { Suspense } from "react";
import { MapPin } from "lucide-react";
import { EmptyState, ExampleMark, PageFallback, PageIntro } from "@/components/chrome";
import { getContent } from "@/lib/content";
import { meetingSentence } from "@/lib/format";
import { gradesForClassName } from "@/lib/levels";

export const metadata = { title: "Class timings" };

export default function ClassTimingsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ClassTimings />
    </Suspense>
  );
}

async function ClassTimings() {
  const { settings, classes } = await getContent();
  const when = meetingSentence(settings);

  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="The weekly rhythm"
        title="Class timings"
        lede={`Every level meets on ${when} ${settings.doorsNote}`}
        aside={
          <div className="border border-border bg-card p-4 sm:min-w-64">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              <MapPin className="h-3.5 w-3.5 text-ochre" />
              Where to go
            </p>
            <p className="mt-2 text-sm text-ink">{settings.location}</p>
          </div>
        }
      />
      <div className="mt-10">
        {classes.length === 0 ? (
          <EmptyState
            title="Class timings are being updated"
            body="The schedule for this term will appear here shortly. Please check back after the next weekly update."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {classes.map((level) => (
              <article key={level.id} className="border border-border bg-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[1.7rem] tracking-tight">{level.name}</h2>
                    {gradesForClassName(level.name) ? (
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">{gradesForClassName(level.name)}</p>
                    ) : null}
                  </div>
                  {level.isExample ? <ExampleMark /> : null}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-ink">{level.schedule}</p>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Room</p>
                    <p className="mt-1">{level.room || "Not listed yet"}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Teachers</p>
                    <p className="mt-1">{level.teachers || "Not listed yet"}</p>
                  </div>
                </div>
                {level.notes ? <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted">{level.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
