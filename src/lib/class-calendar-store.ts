import "server-only";

import { sql } from "@/lib/db";
import {
  calendarsForLevel,
  REC_CALENDAR,
  STEP_CALENDAR,
  type CalendarEntry,
  type ClassSchedule,
} from "@/lib/class-calendars";

// Class calendar dates live in the class_calendar_entries table so the
// principals can edit them from the Editor. The rows in class-calendars.ts are
// the starting data and the fallback if the database cannot be read.

export const SCHEDULES: ClassSchedule[] = [...REC_CALENDAR, ...STEP_CALENDAR];
export const SCHEDULE_KEYS = SCHEDULES.map((s) => s.key);

export type CalendarRow = {
  id: string;
  scheduleKey: string;
  date: string;
  kind: "class" | "off" | "event";
  week: number | null;
  unit: string;
  topic: string;
  note: string;
};

function text(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "");
}

export async function readCalendarRows(): Promise<CalendarRow[] | null> {
  try {
    const rows = await sql<Record<string, unknown>>(
      "select id, schedule_key, entry_date::text as entry_date, kind, week, unit, topic, note from class_calendar_entries order by schedule_key asc, entry_date asc",
    );
    return rows.map((row) => {
      const kind = text(row.kind);
      const week = row.week === null || row.week === undefined ? null : Number(row.week);
      return {
        id: text(row.id),
        scheduleKey: text(row.schedule_key),
        date: text(row.entry_date).slice(0, 10),
        kind: kind === "off" || kind === "event" ? kind : "class",
        week: Number.isFinite(week) ? week : null,
        unit: text(row.unit),
        topic: text(row.topic),
        note: text(row.note),
      };
    });
  } catch {
    console.error("class calendars unavailable, using built-in dates");
    return null;
  }
}

export function toEntry(row: CalendarRow): CalendarEntry {
  if (row.kind === "off") return { kind: "off", date: row.date, reason: row.note || row.topic || "No class" };
  if (row.kind === "event") return { kind: "event", date: row.date, title: row.topic || row.note || "Event" };
  return {
    kind: "class",
    date: row.date,
    week: row.week ?? 0,
    unit: row.unit || undefined,
    topic: row.topic || undefined,
    note: row.note || undefined,
  };
}

export async function loadLevelCalendars(slug: string) {
  const base = calendarsForLevel(slug);
  const rows = await readCalendarRows();
  if (!rows || rows.length === 0) return base;
  const schedules = base.schedules.map((schedule) => {
    const mine = rows.filter((row) => row.scheduleKey === schedule.key);
    return { ...schedule, entries: mine.map(toEntry) };
  });
  return { ...base, schedules };
}

// Every schedule (REC and each STEP grade), with the dates from the database.
export async function loadAllSchedules(): Promise<ClassSchedule[]> {
  const rows = await readCalendarRows();
  if (!rows || rows.length === 0) return SCHEDULES;
  return SCHEDULES.map((schedule) => ({
    ...schedule,
    entries: rows.filter((row) => row.scheduleKey === schedule.key).map(toEntry),
  }));
}
