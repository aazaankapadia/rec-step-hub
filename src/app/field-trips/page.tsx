import { Suspense } from "react";
import { ItemCard } from "@/components/cards";
import { EmptyState, PageFallback, PageIntro } from "@/components/chrome";
import { getContent } from "@/lib/content";
import { todayISO } from "@/lib/format";

export const metadata = { title: "Field trips" };

export default function FieldTripsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Trips />
    </Suspense>
  );
}

async function Trips() {
  const { items } = await getContent();
  const today = todayISO();
  const trips = items.filter((item) => item.kind === "trip");
  const upcoming = trips.filter((item) => item.startsOn >= today);
  const past = trips.filter((item) => item.startsOn < today).reverse();

  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="Expedition dossiers"
        title="Field trips"
        lede="Everything a family needs before a trip: where we are going, when we leave, what to pack, and the form to sign. No questions left for the morning of."
      />
      <div className="mt-10 grid gap-4">
        {upcoming.length === 0 ? (
          <EmptyState
            title="No trips announced yet"
            body="When the next field trip is confirmed, its full dossier will appear here with the permission form."
          />
        ) : (
          upcoming.map((item) => <ItemCard key={item.id} item={item} />)
        )}
      </div>
      {past.length > 0 ? (
        <section className="mt-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Earlier trips</p>
          <div className="mt-4 grid gap-4">
            {past.map((item) => <ItemCard key={item.id} item={item} />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
