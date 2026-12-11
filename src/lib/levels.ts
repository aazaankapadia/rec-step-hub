export const LEVELS = [
  { slug: "pre-primary", name: "Pre-Primary", grades: "Kindergarten", href: "/pre-primary" },
  { slug: "primary", name: "Primary", grades: "Grades 1–6", href: "/primary" },
  { slug: "secondary", name: "STEP", grades: "Grades 7–12", href: "/step" },
] as const;

export type LevelSlug = (typeof LEVELS)[number]["slug"];

export function levelBySlug(slug: string) {
  return LEVELS.find((level) => level.slug === slug) ?? null;
}

// Grades for a class level typed in the Editor, matched by name ("Secondary" is
// the old name for STEP). Null for any other name.
export function gradesForClassName(name: string): string | null {
  const key = name.trim().toLowerCase();
  const level = LEVELS.find((item) => item.name.toLowerCase() === key || (key === "secondary" && item.slug === "secondary"));
  return level ? level.grades : null;
}
