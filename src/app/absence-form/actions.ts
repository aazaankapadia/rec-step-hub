"use server";

import { sql } from "@/lib/db";
import { cleanDate, cleanText } from "@/lib/guards";
import { isSiteVisitor } from "@/lib/site-auth";
import { ABSENCE_GRADES, type AbsenceState } from "@/lib/absence";

type Report = {
  id: string;
  child_name: string;
  grade: string;
  parent_name: string;
  absence_date: string;
  reason: string;
};

async function sheetUrl(): Promise<string> {
  const rows = await sql<{ value: string }>("select value from integrations where name = 'absence_sheet_url'");
  const url = rows[0]?.value.trim() ?? "";
  return url.startsWith("https://script.google.com/") ? url : "";
}

// Adds one row to the Google Sheet. True when the sheet says it saved it.
async function sendToSheet(url: string, report: Report): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        child: report.child_name,
        grade: report.grade,
        parent: report.parent_name,
        date: report.absence_date,
        reason: report.reason,
      }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const body = (await response.json().catch(() => null)) as { ok?: boolean } | null;
    return body?.ok === true;
  } catch {
    return false;
  }
}

export async function submitAbsence(_previous: AbsenceState, formData: FormData): Promise<AbsenceState> {
  if (!(await isSiteVisitor())) return { ok: false, message: "Please open the site again and enter the site password." };

  const child = cleanText(formData.get("child_name"), 120);
  const grade = cleanText(formData.get("grade"), 40);
  const parent = cleanText(formData.get("parent_name"), 120);
  const date = cleanDate(formData.get("absence_date"));
  const reason = cleanText(formData.get("reason"), 1000);
  if (!child || !parent || !reason || !date || !ABSENCE_GRADES.includes(grade)) {
    return { ok: false, message: "Please answer all five questions." };
  }

  const report: Report = {
    id: crypto.randomUUID(),
    child_name: child,
    grade,
    parent_name: parent,
    absence_date: date,
    reason,
  };
  try {
    await sql(
      "insert into absence_reports (id, child_name, grade, parent_name, absence_date, reason) values ($1, $2, $3, $4, $5, $6)",
      [report.id, report.child_name, report.grade, report.parent_name, report.absence_date, report.reason],
    );
  } catch {
    return { ok: false, message: "That didn't send. Please try again in a minute." };
  }

  // The answer is saved. Now copy it, and any earlier answer that didn't get
  // there, to the Google Sheet.
  const url = await sheetUrl().catch(() => "");
  if (url) {
    const waiting = await sql<Report>(
      "select id, child_name, grade, parent_name, to_char(absence_date, 'YYYY-MM-DD') as absence_date, reason from absence_reports where sent_to_sheet = false order by created_at limit 20",
    ).catch(() => [] as Report[]);
    for (const item of waiting) {
      if (await sendToSheet(url, item)) {
        await sql("update absence_reports set sent_to_sheet = true where id = $1", [item.id]).catch(() => undefined);
      }
    }
  }

  return { ok: true, message: `Thank you. ${child}'s absence on ${formatDate(date)} has been sent to the principals.` };
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
