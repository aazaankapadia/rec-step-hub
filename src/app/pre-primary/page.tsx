import { Suspense } from "react";
import { PageFallback } from "@/components/chrome";
import { LevelView } from "@/components/level-view";

export const metadata = { title: "Pre-Primary" };

export default function PrePrimaryPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <LevelView slug="pre-primary" />
    </Suspense>
  );
}
