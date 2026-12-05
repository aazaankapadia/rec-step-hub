import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageFallback } from "@/components/chrome";
import { ItemDetail } from "@/components/item-detail";
import { getContent } from "@/lib/content";

export default function TripPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Trip params={params} />
    </Suspense>
  );
}

async function Trip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { items } = await getContent();
  const item = items.find((entry) => entry.id === id && entry.kind === "trip");
  if (!item) notFound();
  return (
    <main>
      <ItemDetail item={item} />
    </main>
  );
}
