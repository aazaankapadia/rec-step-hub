import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PageFallback } from "@/components/chrome";
import { isEditor } from "@/lib/auth";
import { exampleCount, getContent } from "@/lib/content";
import { todayISO } from "@/lib/format";
import { EditorBoard } from "@/app/editor/board";
import { readCalendarRows } from "@/lib/class-calendar-store";

export const metadata = {
  title: "Editor",
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  title: "Add a title, and a note, before saving.",
  date: "Use a real date.",
  url: "Links need to start with http:// or https://.",
  save: "That change could not be saved. Try again.",
  limit: "This section is full. Remove something before adding more.",
  day: "Choose a weekday for class.",
  settings: "Fill in the class time, location, and doors note.",
  order: "Order needs to be a whole number from 0 to 999.",
  week: "Week needs to be a number, like 8. Leave it empty if there is none.",
  reason: "Add a reason for the day off, like Winter Break.",
};

const saved: Record<string, string> = {
  announcement: "The weekly note is published.",
  settings: "Site details are updated.",
  event: "The event is on the calendar.",
  trip: "The field trip is on the calendar.",
  class: "Class timings are updated.",
  level: "That level note is saved.",
  resource: "The resource is updated.",
  calendar: "The class calendar is updated.",
  deleted: "Removed.",
  events: "Events are deleted. Field trips stay.",
  examples: "Example items are removed. The snack volunteers note stays.",
};

export default function EditorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Editor searchParams={searchParams} />
    </Suspense>
  );
}

async function Editor({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!(await isEditor())) redirect("/login");
  const content = await getContent();
  const params = await searchParams;
  const errorKey = typeof params.error === "string" ? params.error : "";
  const savedKey = typeof params.saved === "string" ? params.saved : "";
  const notice = errors[errorKey] ?? saved[savedKey] ?? "";
  const tone = errorKey ? "error" : "saved";
  const calendarRows = (await readCalendarRows()) ?? [];

  return (
    <EditorBoard
      content={content}
      calendarRows={calendarRows}
      today={todayISO()}
      examples={exampleCount(content)}
      notice={notice}
      tone={tone}
    />
  );
}
