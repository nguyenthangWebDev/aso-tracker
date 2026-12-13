-- Google Play "rising apps": details of Android apps seen in the daily top charts,
-- refreshed by the worker. Public read, service-role write.

create table public.play_apps (
  app_id            text primary key check (length(app_id) between 3 and 200),
  name              text,
  developer         text,
  icon              text,
  genre             text,
  released          date,
  first_seen        date not null default ((now() at time zone 'utc')::date),
  min_installs      bigint not null default 0,
  max_installs      bigint not null default 0,
  score             numeric(3,2),
  ratings           integer,
  free              boolean not null default true,
  last_checked      date not null default ((now() at time zone 'utc')::date),
  pain              jsonb,
  pain_checked_on   date
);

create index play_apps_released_idx on public.play_apps (released desc nulls last);
create index play_apps_first_seen_idx on public.play_apps (first_seen desc);

alter table public.play_apps enable row level security;
create policy play_apps_public_read on public.play_apps for select to anon, authenticated using (true);
revoke insert, update, delete on public.play_apps from anon, authenticated;
grant select on public.play_apps to anon, authenticated;
