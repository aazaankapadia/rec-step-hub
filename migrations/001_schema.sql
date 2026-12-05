create table if not exists site_settings (
  id integer primary key,
  class_day text not null,
  class_time text not null,
  time_of_day text not null,
  location text not null,
  doors_note text not null,
  term_label text not null,
  term_active boolean not null default true,
  quote text not null,
  quote_attribution text not null,
  constraint site_settings_singleton check (id = 1)
);

create table if not exists announcements (
  id text primary key,
  title text not null,
  body text not null,
  author text not null,
  published_on date not null,
  is_example boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists calendar_items (
  id text primary key,
  kind text not null,
  title text not null,
  summary text not null default '',
  details text not null default '',
  location text not null default '',
  starts_on date not null,
  start_time text not null default '',
  end_time text not null default '',
  bring text not null default '',
  permission_note text not null default '',
  form_url text not null default '',
  is_example boolean not null default false,
  created_at timestamptz not null default now(),
  constraint calendar_items_kind check (kind in ('event', 'trip'))
);

create table if not exists classes (
  id text primary key,
  name text not null,
  schedule text not null,
  room text not null,
  teachers text not null,
  notes text not null default '',
  sort_order integer not null default 0,
  is_example boolean not null default false
);

create table if not exists resources (
  id text primary key,
  title text not null,
  description text not null default '',
  category text not null default 'Forms',
  url text not null default '',
  is_example boolean not null default false,
  sort_order integer not null default 0
);

create index if not exists announcements_published_idx on announcements (published_on desc);
create index if not exists calendar_items_starts_idx on calendar_items (starts_on);
