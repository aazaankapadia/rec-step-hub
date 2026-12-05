create table if not exists level_pages (
  slug text primary key,
  name text not null,
  body text not null default '',
  constraint level_pages_slug check (slug in ('pre-primary', 'primary', 'secondary'))
);

insert into level_pages (slug, name, body) values
  ('pre-primary', 'Pre-Primary', ''),
  ('primary', 'Primary', ''),
  ('secondary', 'Secondary', '')
on conflict (slug) do nothing;
