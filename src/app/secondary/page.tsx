import { Suspense } from "react";
import { PageFallback } from "@/components/chrome";
import { LevelView } from "@/components/level-view";

export const metadata = { title: "Secondary" };

export default function SecondaryPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <LevelView slug="secondary" />
    </Suspense>
  );
}
