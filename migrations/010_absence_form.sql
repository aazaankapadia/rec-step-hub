-- Absence Form answers. Each answer is also sent to the "REC Absence Form
-- Responses" Google Sheet; sent_to_sheet stays false until that works, and
-- unsent answers are tried again with the next answer.
create table if not exists absence_reports (
  id text primary key,
  created_at timestamptz not null default now(),
  child_name text not null,
  grade text not null,
  parent_name text not null,
  absence_date date not null,
  reason text not null,
  sent_to_sheet boolean not null default false
);

-- Addresses of outside services, kept out of the code. The Absence Form's
-- Google Sheet address is stored here as 'absence_sheet_url'.
create table if not exists integrations (
  name text primary key,
  value text not null
);
