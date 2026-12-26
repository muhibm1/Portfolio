-- The visitor-count database (Supabase project portfolio-analytics). See analytics/README.md.
-- Nothing here is reachable from a browser: the tables sit in a schema the public API does not
-- expose, and the one function that writes to them runs only for the collector's server key.

create schema if not exists analytics;
revoke all on schema analytics from public, anon, authenticated;

create table analytics.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  -- A one-day code for "same browser, same day". It cannot be linked across days.
  visitor text not null,
  kind text not null check (kind in ('view', 'click', 'leave')),
  path text not null check (length(path) <= 100),
  target text check (length(target) <= 80),
  seconds integer check (seconds between 0 and 3600),
  scroll integer check (scroll between 0 and 100),
  referrer text check (length(referrer) <= 100),
  device text not null check (device in ('phone', 'tablet', 'computer'))
);
create index events_at on analytics.events (at);
create index events_visitor on analytics.events (visitor, at);

-- One random secret per UTC day, mixed into that day's visitor codes and then deleted.
create table analytics.daily_salt (
  day date primary key,
  salt text not null
);

alter table analytics.events enable row level security;
alter table analytics.daily_salt enable row level security;
revoke all on all tables in schema analytics from public, anon, authenticated;

create or replace function public.record_event(
  p_address text, p_agent text, p_kind text, p_path text, p_target text,
  p_seconds integer, p_scroll integer, p_referrer text, p_device text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'utc')::date;
  todays_salt text;
  code text;
begin
  insert into analytics.daily_salt (day, salt)
  values (today, encode(extensions.gen_random_bytes(32), 'hex'))
  on conflict (day) do nothing;
  select salt into todays_salt from analytics.daily_salt where day = today;

  -- The address and browser name are used on this line only and are never written to a table.
  code := left(encode(extensions.digest(todays_salt || '|' || p_address || '|' || p_agent, 'sha256'), 'hex'), 16);

  -- Ceilings, so a script cannot fill the database: per browser per day, and overall per day.
  if (select count(*) from analytics.events where visitor = code and at >= today) >= 400 then return; end if;
  if (select count(*) from analytics.events where at >= today) >= 20000 then return; end if;

  insert into analytics.events (visitor, kind, path, target, seconds, scroll, referrer, device)
  values (code, p_kind, p_path, p_target, p_seconds, p_scroll, p_referrer, p_device);
end;
$$;
revoke all on function public.record_event from public, anon, authenticated;
grant execute on function public.record_event to service_role;

-- Every night: drop past secrets, and drop events older than a year.
create extension if not exists pg_cron;
select cron.schedule('forget-old-visitor-data', '5 0 * * *', $$
  delete from analytics.daily_salt where day < (now() at time zone 'utc')::date;
  delete from analytics.events where at < now() - interval '12 months';
$$);
