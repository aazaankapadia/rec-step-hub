import { Suspense } from "react";
import { PageFallback } from "@/components/chrome";
import { LevelView } from "@/components/level-view";

export const metadata = { title: "STEP" };

export default function StepPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <LevelView slug="secondary" />
    </Suspense>
  );
}
