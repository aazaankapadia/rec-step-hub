import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/chrome";
import { LevelBox } from "@/components/level-box";
import { LEVELS } from "@/lib/levels";
import { STEP_SNACK_SIGNUPS } from "@/lib/step-extras";

export const metadata = { title: "Snack Sign Ups" };

export default function SnackSignUpsPage() {
  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="Pre-Primary · Primary · Secondary"
        title="Snack Sign Ups"
        lede="Pick your child's level and grade to sign up for a snack date on SignUpGenius. Each sign-up opens in a new tab."
      />
      <div className="mt-10 grid gap-6">
        {LEVELS.map((level) => (
          <LevelBox key={level.slug} level={level}>
            {level.slug === "secondary" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {STEP_SNACK_SIGNUPS.map((item) => (
                  <a
                    key={item.grade}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 border border-border bg-background p-5 hover:border-ochre"
                  >
                    <span>
                      <span className="block font-display text-2xl tracking-tight">{item.grade}</span>
                      <span className="mt-1 block text-sm text-muted">Snack sign-up on SignUpGenius</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-muted group-hover:text-ochre" />
                  </a>
                ))}
              </div>
            ) : null}
          </LevelBox>
        ))}
      </div>
    </main>
  );
}
