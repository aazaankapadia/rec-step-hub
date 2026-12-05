export type Settings = {
  classDay: string;
  classTime: string;
  timeOfDay: string;
  location: string;
  doorsNote: string;
  termLabel: string;
  termActive: boolean;
  quote: string;
  quoteAttribution: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  author: string;
  publishedOn: string;
  isExample: boolean;
};

export type CalendarItem = {
  id: string;
  kind: "event" | "trip";
  title: string;
  summary: string;
  details: string;
  location: string;
  startsOn: string;
  startTime: string;
  endTime: string;
  bring: string;
  permissionNote: string;
  formUrl: string;
  isExample: boolean;
};

export type ClassLevel = {
  id: string;
  name: string;
  schedule: string;
  room: string;
  teachers: string;
  notes: string;
  sortOrder: number;
  isExample: boolean;
};

export type LevelPage = {
  slug: string;
  name: string;
  body: string;
};

export type Resource = {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  isExample: boolean;
  sortOrder: number;
};

export type HubContent = {
  settings: Settings;
  announcements: Announcement[];
  items: CalendarItem[];
  classes: ClassLevel[];
  resources: Resource[];
  levels: LevelPage[];
};
