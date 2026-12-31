import { Suspense } from "react";
import { FileText } from "lucide-react";
import { ExampleMark, PageFallback, PageIntro } from "@/components/chrome";
import { LevelBox } from "@/components/level-box";
import { getContent } from "@/lib/content";
import { safeHttpUrl } from "@/lib/guards";
import { LEVELS } from "@/lib/levels";
import { STEP_BOOKS } from "@/lib/step-extras";
import type { Resource } from "@/lib/types";

export const metadata = { title: "Resources and Forms" };

// Which box an Editor resource goes in: a category that names a level puts it in
// that level's box; any other category (Forms, General, ...) is for all levels.
function boxFor(category: string): string {
  const key = category.trim().toLowerCase();
  if (key === "pre-primary") return "pre-primary";
  if (key === "primary") return "primary";
  if (key === "secondary" || key === "step") return "secondary";
  return "all";
}

function ResourceCard({ item }: { item: Resource }) {
  const href = safeHttpUrl(item.url);
  return (
    <article className="border border-border bg-background p-5">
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
}

async function ResourcesBody() {
  const { resources } = await getContent();
  const inBox = (box: string) => resources.filter((item) => boxFor(item.category) === box);
  const general = inBox("all");

  return (
    <>
      <div className="mt-10 grid gap-6">
        {LEVELS.map((level) => {
          const items = inBox(level.slug);
          const isSecondary = level.slug === "secondary";
          return (
            <LevelBox key={level.slug} level={level}>
              {isSecondary ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {STEP_BOOKS.map((book) => (
                    <article key={book.short} className="flex gap-5 border border-border bg-background p-5">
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
              ) : null}
              {items.length > 0 ? (
                <div className={`grid gap-4 md:grid-cols-2 ${isSecondary ? "mt-4" : ""}`}>
                  {items.map((item) => (
                    <ResourceCard key={item.id} item={item} />
                  ))}
                </div>
              ) : null}
            </LevelBox>
          );
        })}
      </div>
      {general.length > 0 ? (
        <section className="mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">For all levels</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {general.map((item) => (
              <ResourceCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

export default function ResourcesPage() {
  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="Pre-Primary · Primary · Secondary"
        title="Resources and Forms"
        lede="Books, documents and forms for each level."
      />
      <Suspense fallback={<PageFallback />}>
        <ResourcesBody />
      </Suspense>
    </main>
  );
}
