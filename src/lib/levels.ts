export const LEVELS = [
  { slug: "pre-primary", name: "Pre-Primary", href: "/pre-primary" },
  { slug: "primary", name: "Primary", href: "/primary" },
  { slug: "secondary", name: "Secondary", href: "/secondary" },
] as const;

export type LevelSlug = (typeof LEVELS)[number]["slug"];

export function levelBySlug(slug: string) {
  return LEVELS.find((level) => level.slug === slug) ?? null;
}
