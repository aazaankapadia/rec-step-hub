import { Suspense } from "react";
import { PageFallback } from "@/components/chrome";
import { LevelView } from "@/components/level-view";

export const metadata = { title: "Primary" };

export default function PrimaryPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <LevelView slug="primary" />
    </Suspense>
  );
}
