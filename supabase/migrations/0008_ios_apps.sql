-- App Store "rising apps": details of iOS apps seen in the daily top charts. Public read, service-role write.
-- iTunes has no install counts: `ratings` (user rating count) is the traction signal.

create table public.ios_apps (
  app_id            text primary key check (app_id ~ '^[0-9]{3,15}$'),
  name              text,
  developer         text,
  icon              text,
  genre             text,
  released          date,
  first_seen        date not null default ((now() at time zone 'utc')::date),
  ratings           integer not null default 0,
  score             numeric(3,2),
  free              boolean not null default true,
  last_checked      date not null default ((now() at time zone 'utc')::date),
  pain              jsonb,
  pain_checked_on   date
);

create index ios_apps_released_idx on public.ios_apps (released desc nulls last);

alter table public.ios_apps enable row level security;
create policy ios_apps_public_read on public.ios_apps for select to anon, authenticated using (true);
revoke insert, update, delete on public.ios_apps from anon, authenticated;
grant select on public.ios_apps to anon, authenticated;
