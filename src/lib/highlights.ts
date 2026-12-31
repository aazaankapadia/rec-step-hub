import type { CalendarEntry, ClassSchedule } from "@/lib/class-calendars";

// What the Announcements page and each level page pull out of the class
// calendars: the next class for a schedule, and upcoming events.
// An "event" is an Event row, a class marked as a field trip (its unit says
// "Field Trip"), or a class with a note (assemblies, parent sessions, last day).

export type NextClass = {
  date: string;
  label: string;
  detail: string;
};

export type Highlight = {
  date: string;
  title: string;
  trip: boolean;
  scheduleKeys: string[];
  href?: string;
};

const STEP_KEYS = ["grade-7", "grade-8", "grade-9-10", "grade-11-12"];
const STEP_NAMES: Record<string, string> = {
  "grade-7": "7th",
  "grade-8": "8th",
  "grade-9-10": "9th–10th",
  "grade-11-12": "11th–12th",
};

export function nextClass(schedule: ClassSchedule, today: string): NextClass | null {
  const entry = schedule.entries
    .filter((item): item is Extract<CalendarEntry, { kind: "class" }> => item.kind === "class" && item.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!entry) return null;
  const label = [entry.week ? `Week ${entry.week}` : "", entry.unit ?? ""].filter(Boolean).join(" · ") || "Class";
  return { date: entry.date, label, detail: entry.topic || entry.note || "" };
}

function highlightOf(entry: CalendarEntry): { title: string; trip: boolean } | null {
  if (entry.kind === "event") return entry.title ? { title: entry.title, trip: false } : null;
  if (entry.kind !== "class") return null;
  if (entry.unit && /field\s*trip/i.test(entry.unit)) {
    return { title: entry.note || entry.topic || entry.unit, trip: true };
  }
  if (entry.note) return { title: entry.note, trip: /field\s*trip/i.test(entry.note) };
  return null;
}

export function upcomingHighlights(schedules: ClassSchedule[], today: string): Highlight[] {
  const merged = new Map<string, Highlight>();
  for (const schedule of schedules) {
    for (const entry of schedule.entries) {
      if (entry.date < today) continue;
      const found = highlightOf(entry);
      if (!found) continue;
      const id = `${entry.date}|${found.title.trim().toLowerCase()}`;
      const existing = merged.get(id);
      if (existing) {
        if (!existing.scheduleKeys.includes(schedule.key)) existing.scheduleKeys.push(schedule.key);
      } else {
        merged.set(id, { date: entry.date, title: found.title, trip: found.trip, scheduleKeys: [schedule.key] });
      }
    }
  }
  return [...merged.values()].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

// "Pre-Primary · Primary", "Secondary", "Secondary 7th & 8th Grade", "All levels"
export function whoFor(keys: string[]): string {
  if (keys.includes("all")) return "All levels";
  const parts: string[] = [];
  if (keys.includes("rec")) parts.push("Pre-Primary", "Primary");
  const step = STEP_KEYS.filter((key) => keys.includes(key));
  if (step.length === STEP_KEYS.length) parts.push("Secondary");
  else if (step.length > 0) {
    const names = step.map((key) => STEP_NAMES[key]);
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
    parts.push(`Secondary ${list} Grade`);
  }
  return parts.join(" · ");
}
