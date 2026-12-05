import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ItemDetail } from "@/components/item-detail";
import { PageFallback } from "@/components/chrome";
import { getContent } from "@/lib/content";

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Event params={params} />
    </Suspense>
  );
}

async function Event({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { items } = await getContent();
  const item = items.find((entry) => entry.id === id && entry.kind === "event");
  if (!item) notFound();
  return (
    <main>
      <ItemDetail item={item} />
    </main>
  );
}
