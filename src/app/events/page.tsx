import { Suspense } from "react";
import { ItemCard } from "@/components/cards";
import { EmptyState, Legend, PageFallback, PageIntro } from "@/components/chrome";
import { getContent } from "@/lib/content";
import { todayISO } from "@/lib/format";

export const metadata = { title: "Events" };

export default function EventsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Events />
    </Suspense>
  );
}

async function Events() {
  const { items } = await getContent();
  const today = todayISO();
  const events = items.filter((item) => item.kind === "event");
  const upcoming = events.filter((item) => item.startsOn >= today);
  const past = events.filter((item) => item.startsOn < today).reverse();

  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="On the calendar"
        title="Events"
        lede="Everything coming up at REC, from the opening assembly to the family potluck. Open any card for the full details, including what to bring."
        aside={<Legend />}
      />
      <section className="mt-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Coming up</p>
        <div className="mt-4 grid gap-4">
          {upcoming.length === 0 ? (
            <EmptyState
              title="Nothing scheduled yet"
              body="New events appear here as soon as the principal team publishes them."
            />
          ) : (
            upcoming.map((item) => <ItemCard key={item.id} item={item} />)
          )}
        </div>
      </section>
      {past.length > 0 ? (
        <section className="mt-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Already happened</p>
          <div className="mt-4 grid gap-4">
            {past.map((item) => <ItemCard key={item.id} item={item} />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
