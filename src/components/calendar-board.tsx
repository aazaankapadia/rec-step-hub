"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ExampleMark } from "@/components/chrome";
import { Button } from "@/components/ui/button";
import { formatLongDate, formatMonthYear, timeRange, weekdayOf } from "@/lib/format";

type DayItem = {
  id: string;
  kind: "event" | "trip";
  title: string;
  startsOn: string;
  startTime: string;
  endTime: string;
  location: string;
  href: string;
  isExample: boolean;
};

type ClassMark = {
  id: string;
  name: string;
  schedule: string;
  room: string;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarBoard({
  today,
  classWeekday,
  classes,
  items,
}: {
  today: string;
  classWeekday: number | null;
  classes: ClassMark[];
  items: DayItem[];
}) {
  const todayYear = Number(today.slice(0, 4));
  const todayMonth = Number(today.slice(5, 7)) - 1;
  const [cursor, setCursor] = useState({ year: todayYear, month: todayMonth });
  const [selected, setSelected] = useState(today);

  const cells = useMemo(() => buildMonth(cursor.year, cursor.month), [cursor]);
  const byDate = useMemo(() => {
    const map = new Map<string, DayItem[]>();
    for (const item of items) {
      const list = map.get(item.startsOn) ?? [];
      list.push(item);
      map.set(item.startsOn, list);
    }
    return map;
  }, [items]);

  const selectedItems = byDate.get(selected) ?? [];
  const selectedIsClass = classWeekday !== null && classes.length > 0 && weekdayOf(selected) === classWeekday;

  function shift(delta: number) {
    const date = new Date(Date.UTC(cursor.year, cursor.month + delta, 1));
    setCursor({ year: date.getUTCFullYear(), month: date.getUTCMonth() });
  }

  return (
    <div>
      <div className="border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
          <h2 className="font-display text-2xl tracking-tight">{formatMonthYear(cursor.year, cursor.month)}</h2>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCursor({ year: todayYear, month: todayMonth });
                setSelected(today);
              }}
            >
              Today
            </Button>
            <Button type="button" variant="outline" size="sm" className="w-8 px-0" aria-label="Previous month" onClick={() => shift(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="sm" className="w-8 px-0" aria-label="Next month" onClick={() => shift(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-7 border-b border-border/70">
          {WEEKDAYS.map((day) => (
            <div key={day} className="px-2 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((cell, index) => {
            if (!cell.iso) {
              return <div key={`empty-${index}`} className="min-h-[74px] border-r border-b border-border/40 bg-secondary/30 lg:min-h-[104px]" />;
            }
            const dayItems = byDate.get(cell.iso) ?? [];
            const isClass = classWeekday !== null && classes.length > 0 && weekdayOf(cell.iso) === classWeekday;
            const isToday = cell.iso === today;
            const isSelected = cell.iso === selected;
            const hasEvent = dayItems.some((item) => item.kind === "event");
            const hasTrip = dayItems.some((item) => item.kind === "trip");
            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelected(cell.iso!)}
                aria-pressed={isSelected}
                aria-label={formatLongDate(cell.iso)}
                className={`min-h-[74px] border-r border-b border-border/40 p-2 text-left transition-colors lg:min-h-[104px] ${
                  isToday ? "bg-ochre/6" : "bg-card hover:bg-secondary/40"
                } ${isSelected ? "ring-1 ring-inset ring-ochre/50" : ""}`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    isToday ? "bg-ink text-cream" : "text-ink"
                  }`}
                >
                  {cell.day}
                </span>
                <span className="mt-3 flex gap-1">
                  {isClass ? <span className="h-1.5 w-1.5 rounded-full bg-sage" /> : null}
                  {hasEvent ? <span className="h-1.5 w-1.5 rounded-full bg-ochre" /> : null}
                  {hasTrip ? <span className="h-1.5 w-1.5 rounded-full bg-ink" /> : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <section className="mt-6 border border-border bg-card p-6" aria-live="polite">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">{formatLongDate(selected)}</p>
        {selectedIsClass ? (
          <div className="mt-4">
            <p className="text-sm font-medium text-ink">Class evening</p>
            <ul className="mt-2 space-y-2">
              {classes.map((level) => (
                <li key={level.id} className="text-sm text-muted">
                  <span className="text-ink">{level.name}</span>
                  {" · "}
                  {level.schedule}
                  {level.room ? ` · ${level.room}` : ""}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {selectedItems.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {selectedItems.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="block hover:text-ochre">
                  <span className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {item.kind === "trip" ? "Field trip" : "Event"}
                    {item.isExample ? <ExampleMark /> : null}
                  </span>
                  <span className="mt-1 block font-display text-xl text-ink">{item.title}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {timeRange(item.startTime, item.endTime)}
                    {item.location ? ` · ${item.location}` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {!selectedIsClass && selectedItems.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nothing is published for this date.</p>
        ) : null}
      </section>
      <p className="mt-4 text-sm text-muted">Class days repeat weekly. Event and trip details are published by the principal team.</p>
    </div>
  );
}

function buildMonth(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const pad = first.getUTCDay();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<{ iso: string | null; day: number | null }> = [];
  for (let index = 0; index < pad; index += 1) cells.push({ iso: null, day: null });
  for (let day = 1; day <= days; day += 1) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push({ iso, day });
  }
  while (cells.length % 7 !== 0) cells.push({ iso: null, day: null });
  return cells;
}
