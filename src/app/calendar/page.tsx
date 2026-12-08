import { redirect } from "next/navigation";

// The Calendar tab was replaced by the class calendars on each level page.
export default function CalendarPage() {
  redirect("/pre-primary#class-calendar");
}
