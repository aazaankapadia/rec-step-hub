create table if not exists editor_attempts (
  client_key text primary key,
  failures integer not null default 0,
  locked_until timestamptz
);
