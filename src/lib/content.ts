import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { sql } from "@/lib/db";
import { isSiteVisitor } from "@/lib/site-auth";
import { LEVELS } from "@/lib/levels";
import type { Announcement, CalendarItem, ClassLevel, HubContent, LevelPage, Resource, Settings } from "@/lib/types";

type SettingsRow = {
  class_day: string;
  class_time: string;
  time_of_day: string;
  location: string;
  doors_note: string;
  term_label: string;
  term_active: boolean | string;
  quote: string;
  quote_attribution: string;
};

const fallbackSettings: Settings = {
  classDay: "Saturday",
  classTime: "6:30 p.m.",
  timeOfDay: "evenings",
  location: "In classes out in the main lobby",
  doorsNote:
    "Doors open ten minutes before class so teachers can take attendance before the opening assembly.",
  termLabel: "Term in session",
  termActive: true,
  quote:
    "The goal is simple: one link that always tells you what is happening, what to bring, and when to be there.",
  quoteAttribution: "REC Principals",
};

function flag(value: boolean | string | number | null | undefined): boolean {
  return value === true || value === "t" || value === "true" || value === 1;
}

function text(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "");
}

export async function getContent(): Promise<HubContent> {
  if (!(await isSiteVisitor())) redirect("/enter");
  return loadContent();
}

const loadContent = cache(async (): Promise<HubContent> => {
  await connection();
  const settingsRows = await sql<SettingsRow>(
    "select class_day, class_time, time_of_day, location, doors_note, term_label, term_active, quote, quote_attribution from site_settings where id = 1",
  );
  const announcementRows = await sql<Record<string, unknown>>(
    "select id, title, body, author, published_on::text as published_on, is_example from announcements order by published_on desc, created_at desc",
  );
  const itemRows = await sql<Record<string, unknown>>(
    "select id, kind, title, summary, details, location, starts_on::text as starts_on, start_time, end_time, bring, permission_note, form_url, is_example from calendar_items order by starts_on asc, title asc",
  );
  const classRows = await sql<Record<string, unknown>>(
    "select id, name, schedule, room, teachers, notes, sort_order, is_example from classes order by sort_order asc, name asc",
  );
  const resourceRows = await sql<Record<string, unknown>>(
    "select id, title, description, category, url, is_example, sort_order from resources order by sort_order asc, title asc",
  );
  const levelRows = await sql<Record<string, unknown>>("select slug, name, body from level_pages");

  const row = settingsRows[0];
  const settings: Settings = row
    ? {
        classDay: row.class_day,
        classTime: row.class_time,
        timeOfDay: row.time_of_day,
        location: row.location,
        doorsNote: row.doors_note,
        termLabel: row.term_label,
        termActive: flag(row.term_active),
        quote: row.quote,
        quoteAttribution: row.quote_attribution,
      }
    : fallbackSettings;

  const announcements: Announcement[] = announcementRows.map((item) => ({
    id: text(item.id),
    title: text(item.title),
    body: text(item.body),
    author: text(item.author),
    publishedOn: text(item.published_on).slice(0, 10),
    isExample: flag(item.is_example as boolean),
  }));

  const items: CalendarItem[] = itemRows.map((item) => ({
    id: text(item.id),
    kind: text(item.kind) === "trip" ? "trip" : "event",
    title: text(item.title),
    summary: text(item.summary),
    details: text(item.details),
    location: text(item.location),
    startsOn: text(item.starts_on).slice(0, 10),
    startTime: text(item.start_time),
    endTime: text(item.end_time),
    bring: text(item.bring),
    permissionNote: text(item.permission_note),
    formUrl: text(item.form_url),
    isExample: flag(item.is_example as boolean),
  }));

  const classes: ClassLevel[] = classRows.map((item) => ({
    id: text(item.id),
    name: text(item.name),
    schedule: text(item.schedule),
    room: text(item.room),
    teachers: text(item.teachers),
    notes: text(item.notes),
    sortOrder: Number(item.sort_order ?? 0),
    isExample: flag(item.is_example as boolean),
  }));

  const levels: LevelPage[] = LEVELS.map((level) => {
    const row = levelRows.find((item) => text(item.slug) === level.slug);
    return {
      slug: level.slug,
      name: level.name,
      body: row ? text(row.body) : "",
    };
  });

  const resources: Resource[] = resourceRows.map((item) => ({
    id: text(item.id),
    title: text(item.title),
    description: text(item.description),
    category: text(item.category) || "Forms",
    url: text(item.url),
    isExample: flag(item.is_example as boolean),
    sortOrder: Number(item.sort_order ?? 0),
  }));

  return { settings, announcements, items, classes, resources, levels };
});

export function exampleCount(content: HubContent): number {
  return (
    content.announcements.filter((item) => item.isExample).length +
    content.items.filter((item) => item.isExample).length +
    content.classes.filter((item) => item.isExample).length +
    content.resources.filter((item) => item.isExample).length
  );
}
