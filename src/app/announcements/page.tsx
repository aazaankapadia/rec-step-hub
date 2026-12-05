import { Suspense } from "react";
import { AnnouncementCard } from "@/components/cards";
import { EmptyState, PageFallback, PageIntro } from "@/components/chrome";
import { getContent } from "@/lib/content";

export const metadata = { title: "Announcements" };

export default function AnnouncementsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Announcements />
    </Suspense>
  );
}

async function Announcements() {
  const { announcements } = await getContent();
  const count = announcements.length;

  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="The archive"
        title="Announcements"
        lede="The weekly note from the principals, newest first. Every update stays here, dated, so you can always catch up on what you missed."
        aside={
          <p className="text-right text-sm leading-6 text-muted">
            Updated every week
            <br />
            {count} {count === 1 ? "update" : "updates"} on file
          </p>
        }
      />
      <div className="mt-4">
        {announcements.length === 0 ? (
          <EmptyState
            title="No announcements yet"
            body="The first weekly update will appear here as soon as an editor publishes it."
          />
        ) : (
          announcements.map((item) => <AnnouncementCard key={item.id} item={item} />)
        )}
      </div>
    </main>
  );
}
