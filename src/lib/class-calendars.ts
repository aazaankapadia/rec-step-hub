// Class calendars for 2026–27.
// REC (Pre-Primary & Primary): "Rec 2026-2027 calendar" sheet from Mr. Faheem.
// STEP (Secondary): "DC STEP Schedule 2026-27" sheet, one schedule per grade tab.
// To change a date or topic, edit the rows below. Dates are YYYY-MM-DD.

export type CalendarEntry =
  | { kind: "class"; date: string; week: number; unit?: string; topic?: string; note?: string }
  | { kind: "off"; date: string; reason: string }
  | { kind: "event"; date: string; title: string };

export type ClassSchedule = {
  key: string;
  name: string;
  meta: string;
  entries: CalendarEntry[];
};

const c = (date: string, week: number, unit?: string, topic?: string, note?: string): CalendarEntry => ({
  kind: "class",
  date,
  week,
  unit,
  topic,
  note,
});
const off = (date: string, reason: string): CalendarEntry => ({ kind: "off", date, reason });
const ev = (date: string, title: string): CalendarEntry => ({ kind: "event", date, title });

/* ---------- REC: Pre-Primary & Primary ---------- */

const REC_ENTRIES: CalendarEntry[] = [
  ev("2026-08-23", "Virtual Back to REC"),
  c("2026-08-29", 1, undefined, undefined, "Teacher Meet and Greet"),
  off("2026-09-05", "Labor Day (in-service week)"),
  c("2026-09-12", 2, undefined, undefined, "Rites and Ceremonies Kickoff"),
  c("2026-09-19", 3),
  c("2026-09-26", 4),
  c("2026-10-03", 5),
  c("2026-10-10", 6, undefined, undefined, "Salgirah Assembly"),
  c("2026-10-17", 7),
  c("2026-10-24", 8),
  c("2026-10-31", 9),
  c("2026-11-07", 10),
  c("2026-11-14", 11),
  c("2026-11-21", 12),
  off("2026-11-28", "Thanksgiving Break"),
  c("2026-12-05", 13),
  c("2026-12-12", 14, undefined, undefined, "Ginan / Qasidah Mehfil"),
  c("2026-12-19", 15),
  off("2026-12-26", "Winter Break"),
  off("2027-01-02", "Winter Break"),
  c("2027-01-09", 16),
  c("2027-01-16", 17),
  c("2027-01-23", 18),
  c("2027-01-30", 19),
  c("2027-02-06", 20, undefined, undefined, "Imamat Day Assembly"),
  c("2027-02-13", 21),
  c("2027-02-20", 22),
  c("2027-02-27", 23),
  c("2027-03-06", 24, undefined, undefined, "Eid Assembly"),
  c("2027-03-13", 25),
  c("2027-03-20", 26),
  off("2027-03-27", "Spring Break"),
  c("2027-04-03", 27),
  c("2027-04-10", 28),
  c("2027-04-17", 29),
  c("2027-04-24", 30),
  c("2027-05-01", 31),
  c("2027-05-08", 32),
  c("2027-05-15", 33),
  off("2027-05-22", "Memorial Day"),
  c("2027-05-29", 34),
  c("2027-06-05", 35, undefined, undefined, "Come See Us Shine · Last Day of REC"),
];

export const REC_CALENDAR: ClassSchedule[] = [
  {
    key: "rec",
    name: "REC",
    meta: "Pre-Primary & Primary · Saturdays",
    entries: REC_ENTRIES,
  },
];

/* ---------- STEP: Secondary, by grade ---------- */

const GRADE_7_8: CalendarEntry[] = [
  c("2026-08-29", 1, "Introduction", "Class Welcome and Culture"),
  off("2026-09-05", "Labor Day"),
  c("2026-09-19", 2, "1.1", "The significance of faith in human culture"),
  c("2026-10-03", 3, "1.2", "Faith and revelation"),
  c("2026-10-17", 4, "1.3", "Conceptions of faith"),
  c("2026-10-31", 5, "SLC/Review", undefined, "Parent Teacher Individual SLC"),
  c("2026-11-14", 6, "2.1", "Belief in the One God"),
  off("2026-11-28", "Thanksgiving Break"),
  c("2026-12-05", 7, "2.2", "The Prophet (s.a.s.) in Muslim belief"),
  c("2026-12-19", 8, "2.3", "The principle of Imamat in the Shia tradition"),
  off("2026-12-26", "Winter Break"),
  off("2027-01-02", "Winter Break"),
  c("2027-01-16", 9, "SLC2/Review", undefined, "Parent Teacher Group Presentation"),
  c("2027-01-30", 10, "3.1", "Understandings of ibadat"),
  c("2027-02-13", 11, "3.2", "Divine love in Islamic traditions"),
  c("2027-02-27", 12, "3.3", "Zahir and batin"),
  c("2027-03-13", 13, "Field Trip A", undefined, "Smithsonian"),
  off("2027-03-27", "Spring Break"),
  c("2027-04-03", 14, "COL Prep"),
  c("2027-04-17", 15, "Final Review/Prep"),
  c("2027-05-01", 16, "COL"),
  c("2027-05-15", 17, "Fun Day", undefined, "Last Day of Class"),
];

const GRADE_9_10: CalendarEntry[] = [
  c("2026-08-29", 1, "Introduction", "Welcome and Class Culture"),
  off("2026-09-05", "Labor Day"),
  c("2026-09-19", 2, "Unit 1", "Revelation and Prophecy"),
  c("2026-10-03", 3, "Unit 1"),
  c("2026-10-17", 4, "Unit 2", "Glimpses from the Lives of the Imams"),
  c("2026-10-31", 5, "Unit 2"),
  c("2026-11-14", 6, "SLC/Review", "Parent Student Individual Presentation"),
  off("2026-11-28", "Thanksgiving Break"),
  c("2026-12-05", 7, "Unit 3", "Moral and Ethical Conduct"),
  c("2026-12-19", 8, "Field Trip A", undefined, "Human Rights / Social Activism Museum"),
  off("2026-12-26", "Winter Break"),
  off("2027-01-02", "Winter Break"),
  c("2027-01-16", 9, "Unit 4", "Travel Journey Search"),
  c("2027-01-30", 10, "Unit 4"),
  c("2027-02-13", 11, "Unit 5", "Poems of Praise and Lament"),
  c("2027-02-27", 12, "Unit 6", "Prayers and Devotional Literature"),
  c("2027-03-13", 13, "SLC/Review", "Parent Student Group Presentations"),
  off("2027-03-27", "Spring Break"),
  c("2027-04-03", 14, "Unit 6", "Prayers and Devotional Literature"),
  c("2027-04-17", 15, "COL Prep/Final Review"),
  c("2027-05-01", 16, "COL"),
  c("2027-05-15", 17, "Fun Day", undefined, "Last Day of Class"),
];

const GRADE_11_12: CalendarEntry[] = [
  c("2026-08-28", 1, "Introduction", "Welcome and Class Culture"),
  off("2026-09-04", "Labor Day"),
  c("2026-09-18", 2, "1.1", "Understanding Sacred Scripture: Exploring the Qur’an as a Source of Guidance"),
  c("2026-10-02", 3, "1.2", "From Text to Meanings: Exploring Interpretive Traditions (Tafsir and Tawil)"),
  c("2026-10-16", 4, "1.3", "Understanding Tawhid: Revelation, Reason, and Human Understanding"),
  c("2026-10-30", 5, "1.4", "Expressions: Devotion to God"),
  c("2026-11-13", 6, "SLC/Review", "Parent Student Individual Presentation"),
  off("2026-11-27", "Thanksgiving Break"),
  c("2026-12-04", 7, "2.1", "Prophethood in the Qur’an"),
  c("2026-12-18", 8, "Field Trip A", undefined, "Human Rights / Social Activism Museum"),
  off("2026-12-25", "Winter Break"),
  off("2027-01-01", "Winter Break"),
  c("2027-01-15", 9, "2.2", "Models of authority after the Prophet"),
  c("2027-01-29", 10, "2.3", "The Principle of Imamat in Shia Islam"),
  c("2027-02-12", 11, "2.4", "Expressions: Devotion to the Prophet and the Imams"),
  c("2027-02-26", 12, "3.1", "Ethics in the Qur’an: Character, Responsibility, and Relationships"),
  c("2027-03-12", 13, "SLC/Review", "Parent Student Group Presentations", "Potential Field Trip: AKF / World Bank Tour"),
  off("2027-03-26", "Spring Break"),
  c("2027-04-02", 14, "3.2", "Ethical Decision-Making in a Changing World"),
  c("2027-04-16", 15, "3.3", "Ethical Leadership and Service", "COL Prep"),
  c("2027-04-30", 16, "3.4", "Expressions: Living our Ethics", "COL Presentations"),
  c("2027-05-14", 17, "Fun Day", undefined, "Last Day of Class"),
];

export const STEP_CALENDAR: ClassSchedule[] = [
  {
    key: "grade-7",
    name: "7th Grade",
    meta: "Saturday 3:30–6:00 pm · Faith and Practice in Islamic Traditions",
    entries: GRADE_7_8,
  },
  {
    key: "grade-8",
    name: "8th Grade",
    meta: "Saturday 12:30–3:00 pm · Faith and Practice in Islamic Traditions",
    entries: GRADE_7_8,
  },
  {
    key: "grade-9-10",
    name: "9th–10th Grade",
    meta: "Saturday 9:30 am–12:00 pm · Muslim Devotional and Ethical Literature",
    entries: GRADE_9_10,
  },
  {
    key: "grade-11-12",
    name: "11th–12th Grade",
    meta: "Friday 7:30–9:45 pm · Integrated Curriculum",
    entries: GRADE_11_12,
  },
];

export const LEVEL_STAFF: Record<string, string> = {
  "pre-primary": "Principal: Alia Mullani",
  primary: "Principals: Ali Melad and Mina Qulizada",
  secondary: "Teacher: Mr. Ali · Principal: Faheem Chunara",
};

export function calendarsForLevel(slug: string): {
  program: "REC" | "STEP";
  schedules: ClassSchedule[];
  staff: string;
} {
  const staff = LEVEL_STAFF[slug] ?? "";
  if (slug === "secondary") return { program: "STEP", schedules: STEP_CALENDAR, staff };
  return { program: "REC", schedules: REC_CALENDAR, staff };
}
