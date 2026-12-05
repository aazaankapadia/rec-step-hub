import { Suspense } from "react";
import { PageFallback, PageIntro } from "@/components/chrome";
import { ResourceBoard } from "@/components/resource-board";
import { getContent } from "@/lib/content";

export const metadata = { title: "Resources" };

export default function ResourcesPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Resources />
    </Suspense>
  );
}

async function Resources() {
  const { resources } = await getContent();
  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="The filing cabinet"
        title="Resources & forms"
        lede="Everything you may need to print, sign, or read at home. If a form is missing, ask your class teacher and it will be added within the week."
      />
      <div className="mt-10">
        <ResourceBoard resources={resources} />
      </div>
      <aside className="mt-8 border border-border bg-secondary/70 px-5 py-4 text-sm leading-6 text-ink/80">
        <span className="font-semibold text-ink">A note on printing: </span>
        permission forms must be signed by a parent or guardian and returned to the class teacher. Digital signatures are not accepted for off-site trips.
      </aside>
    </main>
  );
}
