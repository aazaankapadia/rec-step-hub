import { Suspense } from "react";
import { MapPin } from "lucide-react";
import { EmptyState, ExampleMark, PageFallback, PageIntro } from "@/components/chrome";
import { getContent } from "@/lib/content";
import { meetingSentence } from "@/lib/format";

export const metadata = { title: "Class timings" };

const notes = [
  {
    title: "Arrive ten minutes early",
    body: "Attendance is taken before the opening assembly. Arriving early gives your child time to settle and greet their teacher.",
  },
  {
    title: "Snacks are provided",
    body: "Please tell the class teacher about any allergies on the first day so we can plan an alternative.",
  },
  {
    title: "Pick up at the classroom",
    body: "Pre-Primary students are signed out by name. For older levels, students are released from the Main Hall door.",
  },
];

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
          <div className="grid gap-px bg-border md:grid-cols-2">
            {classes.map((level) => (
              <article key={level.id} className="bg-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-[1.7rem] tracking-tight">{level.name}</h2>
                  {level.isExample ? <ExampleMark /> : null}
                </div>
                <p className="mt-3 text-ink">{level.schedule}</p>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Room</p>
                    <p className="mt-1">{level.room}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Teachers</p>
                    <p className="mt-1">{level.teachers}</p>
                  </div>
                </div>
                {level.notes ? <p className="mt-4 text-sm leading-6 text-muted">{level.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </div>
      <div className="mt-14 grid gap-8 border-t border-border pt-10 md:grid-cols-3">
        {notes.map((note) => (
          <div key={note.title}>
            <h2 className="font-display text-xl tracking-tight">{note.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{note.body}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
