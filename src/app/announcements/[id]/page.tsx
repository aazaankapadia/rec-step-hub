import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink, ExampleMark, PageFallback } from "@/components/chrome";
import { getContent } from "@/lib/content";
import { formatLongDateWithYear } from "@/lib/format";

export default function AnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Announcement params={params} />
    </Suspense>
  );
}

async function Announcement({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { announcements } = await getContent();
  const item = announcements.find((entry) => entry.id === id);
  if (!item) notFound();

  return (
    <main>
      <article className="shell max-w-3xl py-14 lg:py-20">
        <BackLink href="/announcements" label="Announcements" />
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">
            {formatLongDateWithYear(item.publishedOn)}
          </p>
          {item.isExample ? <ExampleMark /> : null}
        </div>
        <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{item.title}</h1>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{item.author}</p>
        <div className="mt-8 whitespace-pre-wrap text-[17px] leading-8">{item.body}</div>
      </article>
    </main>
  );
}
