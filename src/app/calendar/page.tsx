import { Suspense } from "react";
import { CalendarBoard } from "@/components/calendar-board";
import { Legend, PageFallback, PageIntro } from "@/components/chrome";
import { getContent } from "@/lib/content";
import { todayISO, weekdayIndex } from "@/lib/format";

export const metadata = { title: "Calendar" };

export default function CalendarPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Calendar />
    </Suspense>
  );
}

async function Calendar() {
  const { settings, classes, items } = await getContent();
  const today = todayISO();
  const classWeekday = classes.length > 0 ? weekdayIndex(settings.classDay) : null;

  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="The chronological nexus"
        title="Calendar"
        lede="Every class day, event, and field trip in one grid. Choose a date to see what is happening, with times and locations."
        aside={<Legend />}
      />
      <div className="mt-10">
        <CalendarBoard
          today={today}
          classWeekday={classWeekday}
          classes={classes.map((level) => ({ id: level.id, name: level.name, schedule: level.schedule, room: level.room }))}
          items={items.map((item) => ({
            id: item.id,
            kind: item.kind,
            title: item.title,
            startsOn: item.startsOn,
            startTime: item.startTime,
            endTime: item.endTime,
            location: item.location,
            href: item.kind === "trip" ? `/field-trips/${item.id}` : `/events/${item.id}`,
            isExample: item.isExample,
          }))}
        />
      </div>
    </main>
  );
}
