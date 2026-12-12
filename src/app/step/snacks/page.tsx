import { ArrowUpRight } from "lucide-react";
import { BackLink, PageIntro } from "@/components/chrome";
import { STEP_SNACK_SIGNUPS } from "@/lib/step-extras";

export const metadata = { title: "STEP snack sign-ups" };

export default function StepSnacksPage() {
  return (
    <main className="shell py-14 lg:py-20">
      <div className="mb-8">
        <BackLink href="/step" label="STEP" />
      </div>
      <PageIntro
        eyebrow="STEP · Grades 7–12"
        title="Snack sign-ups"
        lede="Pick your child's grade to sign up for a snack date on SignUpGenius. The sign-up opens in a new tab."
      />
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {STEP_SNACK_SIGNUPS.map((item) => (
          <a
            key={item.grade}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 border border-border bg-card p-6 hover:border-ochre"
          >
            <span>
              <span className="block font-display text-2xl tracking-tight">{item.grade}</span>
              <span className="mt-1 block text-sm text-muted">Snack sign-up on SignUpGenius</span>
            </span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-muted group-hover:text-ochre" />
          </a>
        ))}
      </div>
    </main>
  );
}
