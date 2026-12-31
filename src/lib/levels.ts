export const LEVELS = [
  { slug: "pre-primary", name: "Pre-Primary", grades: "Kindergarten", href: "/pre-primary" },
  { slug: "primary", name: "Primary", grades: "Grades 1–6", href: "/primary" },
  { slug: "secondary", name: "Secondary", grades: "Grades 7–12", href: "/secondary" },
] as const;

export type LevelSlug = (typeof LEVELS)[number]["slug"];

export function levelBySlug(slug: string) {
  return LEVELS.find((level) => level.slug === slug) ?? null;
}

// Grades for a class level typed in the Editor, matched by name ("STEP" was the
// old name for Secondary). Null for any other name.
export function gradesForClassName(name: string): string | null {
  const key = name.trim().toLowerCase();
  const level = LEVELS.find((item) => item.name.toLowerCase() === key || (key === "step" && item.slug === "secondary"));
  return level ? level.grades : null;
}
