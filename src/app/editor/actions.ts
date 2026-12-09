"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import {
  clearFailures,
  clearSession,
  editorMode,
  getLockout,
  isEditor,
  passwordMatches,
  recordFailure,
  writeSession,
} from "@/lib/auth";
import { sql } from "@/lib/db";
import { WEEKDAY_OPTIONS } from "@/lib/format";
import { cleanDate, cleanOrder, cleanText, readLink, recordId } from "@/lib/guards";
import { levelBySlug } from "@/lib/levels";
import { SCHEDULE_KEYS } from "@/lib/class-calendar-store";
import { isSiteVisitor } from "@/lib/site-auth";

async function requireEditor() {
  if (!(await isSiteVisitor())) redirect("/enter");
  if (!(await isEditor())) redirect("/login");
}

function bail(error: unknown, target: string): never {
  unstable_rethrow(error);
  console.error("editor save failed");
  redirect(target);
}

async function nextSort(table: "classes" | "resources") {
  const query =
    table === "classes"
      ? "select coalesce(max(sort_order), 0)::int as n from classes"
      : "select coalesce(max(sort_order), 0)::int as n from resources";
  const rows = await sql<{ n: number | string }>(query);
  return Math.min(999, Number(rows[0]?.n ?? 0) + 1);
}

async function countRows(table: "announcements" | "calendar_items" | "classes" | "resources") {
  const query =
    table === "announcements"
      ? "select count(*)::int as n from announcements"
      : table === "calendar_items"
        ? "select count(*)::int as n from calendar_items"
        : table === "classes"
          ? "select count(*)::int as n from classes"
          : "select count(*)::int as n from resources";
  const rows = await sql<{ n: number | string }>(query);
  return Number(rows[0]?.n ?? 0);
}

async function hasRow(table: "announcements" | "calendar_items" | "classes" | "resources", id: string) {
  const query =
    table === "announcements"
      ? "select id from announcements where id = $1"
      : table === "calendar_items"
        ? "select id from calendar_items where id = $1"
        : table === "classes"
          ? "select id from classes where id = $1"
          : "select id from resources where id = $1";
  const rows = await sql(query, [id]);
  return rows.length > 0;
}

export async function signIn(formData: FormData) {
  try {
    if (!(await isSiteVisitor())) redirect("/enter");
    if (editorMode() !== "password") redirect("/login?error=locked");
    try {
      if ((await getLockout()).locked) redirect("/login?error=rate");
    } catch {
      console.error("editor lockout unavailable");
    }
    const code = String(formData.get("code") ?? "").trim();
    if (!passwordMatches(code)) {
      try {
        const result = await recordFailure();
        if (result.locked) redirect("/login?error=rate");
        redirect(`/login?error=password&left=${Math.max(0, 5 - result.failures)}`);
      } catch {
        console.error("editor lockout unavailable");
        redirect("/login?error=password");
      }
    }
    try {
      await clearFailures();
    } catch {
      console.error("editor lockout unavailable");
    }
    await writeSession();
    redirect("/editor");
  } catch (error) {
    unstable_rethrow(error);
    console.error("editor sign-in failed");
    redirect("/login?error=password");
  }
}

export async function signOut() {
  if (!(await isSiteVisitor())) redirect("/enter");
  await clearSession();
  redirect("/");
}

export async function saveSettings(formData: FormData) {
  await requireEditor();
  const classDay = cleanText(formData.get("class_day"), 20);
  const classTime = cleanText(formData.get("class_time"), 40);
  const timeOfDay = cleanText(formData.get("time_of_day"), 20);
  const location = cleanText(formData.get("location"), 180);
  const doorsNote = cleanText(formData.get("doors_note"), 400);
  const termLabel = cleanText(formData.get("term_label"), 40);
  const quote = cleanText(formData.get("quote"), 400);
  const quoteAttribution = cleanText(formData.get("quote_attribution"), 80) || "REC Principals";
  const termActive = formData.get("term_active") === "on";
  if (!WEEKDAY_OPTIONS.includes(classDay as (typeof WEEKDAY_OPTIONS)[number])) {
    redirect("/editor?error=day#settings");
  }
  if (!["mornings", "afternoons", "evenings"].includes(timeOfDay) || !classTime || !location || !doorsNote || !termLabel || !quote) {
    redirect("/editor?error=settings#settings");
  }
  try {
    await sql(
      `insert into site_settings (
        id, class_day, class_time, time_of_day, location, doors_note, term_label, term_active, quote, quote_attribution
      ) values (1, $1, $2, $3, $4, $5, $6, $7, $8, $9)
      on conflict (id) do update set
        class_day = excluded.class_day,
        class_time = excluded.class_time,
        time_of_day = excluded.time_of_day,
        location = excluded.location,
        doors_note = excluded.doors_note,
        term_label = excluded.term_label,
        term_active = excluded.term_active,
        quote = excluded.quote,
        quote_attribution = excluded.quote_attribution`,
      [classDay, classTime, timeOfDay, location, doorsNote, termLabel, termActive, quote, quoteAttribution],
    );
  } catch (error) {
    bail(error, "/editor?error=save#settings");
  }
  redirect("/editor?saved=settings#settings");
}

export async function saveAnnouncement(formData: FormData) {
  await requireEditor();
  const title = cleanText(formData.get("title"), 140);
  const body = cleanText(formData.get("body"), 6000);
  const author = cleanText(formData.get("author"), 80) || "REC Principals";
  const publishedOn = cleanDate(formData.get("published_on"));
  const id = recordId(formData.get("id"));
  if (!title || !body) redirect("/editor?error=title#announcements");
  if (!publishedOn) redirect("/editor?error=date#announcements");
  try {
    if (id && (await hasRow("announcements", id))) {
      await sql(
        "update announcements set title = $2, body = $3, author = $4, published_on = $5, is_example = false where id = $1",
        [id, title, body, author, publishedOn],
      );
    } else {
      if ((await countRows("announcements")) >= 200) redirect("/editor?error=limit#announcements");
      await sql(
        "insert into announcements (id, title, body, author, published_on, is_example) values ($1, $2, $3, $4, $5, false)",
        [crypto.randomUUID(), title, body, author, publishedOn],
      );
    }
  } catch (error) {
    bail(error, "/editor?error=save#announcements");
  }
  redirect("/editor?saved=announcement#announcements");
}

export async function saveCalendarItem(formData: FormData) {
  await requireEditor();
  const kind = cleanText(formData.get("kind"), 10);
  const anchor = kind === "trip" ? "trips" : "events";
  if (kind !== "event" && kind !== "trip") redirect("/editor?error=save#events");
  const title = cleanText(formData.get("title"), 140);
  const summary = cleanText(formData.get("summary"), 400);
  const details = cleanText(formData.get("details"), 4000);
  const location = cleanText(formData.get("location"), 180);
  const startsOn = cleanDate(formData.get("starts_on"));
  const startTime = cleanText(formData.get("start_time"), 40);
  const endTime = cleanText(formData.get("end_time"), 40);
  const bring = cleanText(formData.get("bring"), 800);
  const permissionNote = cleanText(formData.get("permission_note"), 800);
  const formUrl = readLink(formData.get("form_url"));
  const id = recordId(formData.get("id"));
  if (!title) redirect(`/editor?error=title#${anchor}`);
  if (!startsOn) redirect(`/editor?error=date#${anchor}`);
  if (formUrl === null) redirect(`/editor?error=url#${anchor}`);
  try {
    if (id && (await hasRow("calendar_items", id))) {
      await sql(
        `update calendar_items set kind = $2, title = $3, summary = $4, details = $5, location = $6,
         starts_on = $7, start_time = $8, end_time = $9, bring = $10, permission_note = $11, form_url = $12, is_example = false
         where id = $1`,
        [id, kind, title, summary, details, location, startsOn, startTime, endTime, bring, permissionNote, formUrl],
      );
    } else {
      if ((await countRows("calendar_items")) >= 400) redirect(`/editor?error=limit#${anchor}`);
      await sql(
        `insert into calendar_items (
          id, kind, title, summary, details, location, starts_on, start_time, end_time, bring, permission_note, form_url, is_example
        ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, false)`,
        [crypto.randomUUID(), kind, title, summary, details, location, startsOn, startTime, endTime, bring, permissionNote, formUrl],
      );
    }
  } catch (error) {
    bail(error, `/editor?error=save#${anchor}`);
  }
  redirect(`/editor?saved=${kind === "trip" ? "trip" : "event"}#${anchor}`);
}

export async function saveClass(formData: FormData) {
  await requireEditor();
  const name = cleanText(formData.get("name"), 80);
  const schedule = cleanText(formData.get("schedule"), 120);
  const room = cleanText(formData.get("room"), 120);
  const teachers = cleanText(formData.get("teachers"), 180);
  const notes = cleanText(formData.get("notes"), 800);
  const order = cleanOrder(formData.get("sort_order"));
  const id = recordId(formData.get("id"));
  if (!name || !schedule) redirect("/editor?error=title#classes");
  if (!order.ok) redirect("/editor?error=order#classes");
  try {
    const sortOrder = order.value ?? (await nextSort("classes"));
    if (id && (await hasRow("classes", id))) {
      await sql(
        "update classes set name = $2, schedule = $3, room = $4, teachers = $5, notes = $6, sort_order = $7, is_example = false where id = $1",
        [id, name, schedule, room, teachers, notes, sortOrder],
      );
    } else {
      if ((await countRows("classes")) >= 40) redirect("/editor?error=limit#classes");
      await sql(
        "insert into classes (id, name, schedule, room, teachers, notes, sort_order, is_example) values ($1, $2, $3, $4, $5, $6, $7, false)",
        [crypto.randomUUID(), name, schedule, room, teachers, notes, sortOrder],
      );
    }
  } catch (error) {
    bail(error, "/editor?error=save#classes");
  }
  redirect("/editor?saved=class#classes");
}

export async function saveResource(formData: FormData) {
  await requireEditor();
  const title = cleanText(formData.get("title"), 140);
  const description = cleanText(formData.get("description"), 800);
  const category = cleanText(formData.get("category"), 40) || "Forms";
  const url = readLink(formData.get("url"));
  const order = cleanOrder(formData.get("sort_order"));
  const id = recordId(formData.get("id"));
  if (!title) redirect("/editor?error=title#resources");
  if (url === null) redirect("/editor?error=url#resources");
  if (!order.ok) redirect("/editor?error=order#resources");
  try {
    const sortOrder = order.value ?? (await nextSort("resources"));
    if (id && (await hasRow("resources", id))) {
      await sql(
        "update resources set title = $2, description = $3, category = $4, url = $5, sort_order = $6, is_example = false where id = $1",
        [id, title, description, category, url, sortOrder],
      );
    } else {
      if ((await countRows("resources")) >= 100) redirect("/editor?error=limit#resources");
      await sql(
        "insert into resources (id, title, description, category, url, sort_order, is_example) values ($1, $2, $3, $4, $5, $6, false)",
        [crypto.randomUUID(), title, description, category, url, sortOrder],
      );
    }
  } catch (error) {
    bail(error, "/editor?error=save#resources");
  }
  redirect("/editor?saved=resource#resources");
}

export async function removeRecord(formData: FormData) {
  await requireEditor();
  const table = cleanText(formData.get("table"), 40);
  const id = recordId(formData.get("id"));
  const anchor = cleanText(formData.get("anchor"), 40) || "announcements";
  if (!id || !/^[a-z]+$/.test(anchor)) redirect("/editor?error=save");
  try {
    if (table === "announcements") await sql("delete from announcements where id = $1", [id]);
    else if (table === "calendar_items") await sql("delete from calendar_items where id = $1", [id]);
    else if (table === "classes") await sql("delete from classes where id = $1", [id]);
    else if (table === "resources") await sql("delete from resources where id = $1", [id]);
    else if (table === "class_calendar_entries") await sql("delete from class_calendar_entries where id = $1", [id]);
    else redirect("/editor?error=save");
  } catch (error) {
    bail(error, `/editor?error=save#${anchor}`);
  }
  redirect(`/editor?saved=deleted#${anchor}`);
}

export async function saveLevelNote(formData: FormData) {
  await requireEditor();
  const level = levelBySlug(cleanText(formData.get("slug"), 40));
  if (!level) redirect("/editor?error=save#levels");
  const body = cleanText(formData.get("body"), 8000);
  try {
    await sql(
      `insert into level_pages (slug, name, body) values ($1, $2, $3)
       on conflict (slug) do update set name = excluded.name, body = excluded.body`,
      [level.slug, level.name, body],
    );
  } catch (error) {
    bail(error, "/editor?error=save#levels");
  }
  redirect(`/editor?saved=level#levels`);
}

export async function deleteEvents() {
  await requireEditor();
  try {
    await sql("delete from calendar_items where kind = 'event'");
  } catch (error) {
    bail(error, "/editor?error=save#events");
  }
  redirect("/editor?saved=events#events");
}

export async function clearExamples() {
  await requireEditor();
  try {
    await sql("delete from announcements where is_example = true");
    await sql("delete from calendar_items where is_example = true");
    await sql("delete from classes where is_example = true");
    await sql("delete from resources where is_example = true");
  } catch (error) {
    bail(error, "/editor?error=save");
  }
  redirect("/editor?saved=examples");
}

export async function saveCalendarEntry(formData: FormData) {
  await requireEditor();
  const scheduleKey = cleanText(formData.get("schedule_key"), 40);
  const anchor = `cal-${scheduleKey}`;
  if (!SCHEDULE_KEYS.includes(scheduleKey)) redirect("/editor?error=save#calendars");
  const date = cleanDate(formData.get("entry_date"));
  if (!date) redirect(`/editor?error=date#${anchor}`);
  const kindRaw = cleanText(formData.get("kind"), 10);
  const kind = kindRaw === "off" || kindRaw === "event" ? kindRaw : "class";
  const weekText = cleanText(formData.get("week"), 3);
  if (weekText && !/^\d{1,2}$/.test(weekText)) redirect(`/editor?error=week#${anchor}`);
  const week = kind === "class" && weekText ? Number(weekText) : null;
  const unit = kind === "class" ? cleanText(formData.get("unit"), 60) : "";
  const topic = kind === "off" ? "" : cleanText(formData.get("topic"), 200);
  const note = cleanText(formData.get("note"), 200);
  if (kind === "off" && !note) redirect(`/editor?error=reason#${anchor}`);
  if (kind === "event" && !topic) redirect(`/editor?error=title#${anchor}`);
  const id = recordId(formData.get("id"));
  try {
    const existing = id ? await sql("select id from class_calendar_entries where id = $1", [id]) : [];
    if (id && existing.length > 0) {
      await sql(
        "update class_calendar_entries set entry_date = $2, kind = $3, week = $4, unit = $5, topic = $6, note = $7 where id = $1",
        [id, date, kind, week, unit, topic, note],
      );
    } else {
      const count = await sql<{ n: number | string }>("select count(*)::int as n from class_calendar_entries");
      if (Number(count[0]?.n ?? 0) >= 600) redirect(`/editor?error=limit#${anchor}`);
      await sql(
        "insert into class_calendar_entries (id, schedule_key, entry_date, kind, week, unit, topic, note) values ($1, $2, $3, $4, $5, $6, $7, $8)",
        [crypto.randomUUID(), scheduleKey, date, kind, week, unit, topic, note],
      );
    }
  } catch (error) {
    bail(error, `/editor?error=save#${anchor}`);
  }
  redirect(`/editor?saved=calendar#${anchor}`);
}
