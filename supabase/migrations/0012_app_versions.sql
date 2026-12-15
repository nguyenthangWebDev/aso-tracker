-- Version history: one row per (app, version) seen on the store page, filled by a trigger whenever the rising-apps
-- jobs write `details`, so no job needs changing. History starts when we first saw the app.
create table public.app_versions (
  platform   text not null check (platform in ('ios','android')),
  app_id     text not null,
  version    text not null,
  updated_on date,
  first_seen date not null default current_date,
  primary key (platform, app_id, version)
);
create index app_versions_app on public.app_versions (platform, app_id, first_seen desc);
alter table public.app_versions enable row level security;
create policy "public read" on public.app_versions for select using (true);
revoke insert, update, delete on public.app_versions from anon, authenticated;

create or replace function public.record_app_version() returns trigger
language plpgsql security definer set search_path = public as $$
declare v text; u date;
begin
  v := nullif(trim(new.details->>'version'), '');
  if v is null then return new; end if;
  begin u := nullif(new.details->>'updated','')::date; exception when others then u := null; end;
  insert into public.app_versions (platform, app_id, version, updated_on)
  values (tg_argv[0], new.app_id, left(v, 40), u)
  on conflict (platform, app_id, version) do update set updated_on = coalesce(excluded.updated_on, public.app_versions.updated_on);
  return new;
end $$;

create trigger ios_apps_version after insert or update of details on public.ios_apps
  for each row execute function public.record_app_version('ios');
create trigger play_apps_version after insert or update of details on public.play_apps
  for each row execute function public.record_app_version('android');

-- Backfill: the version each app shows right now.
insert into public.app_versions (platform, app_id, version, updated_on)
select 'ios', app_id, left(details->>'version', 40), nullif(details->>'updated','')::date from public.ios_apps where nullif(trim(details->>'version'),'') is not null
on conflict do nothing;
insert into public.app_versions (platform, app_id, version, updated_on)
select 'android', app_id, left(details->>'version', 40), nullif(details->>'updated','')::date from public.play_apps where nullif(trim(details->>'version'),'') is not null
on conflict do nothing;
