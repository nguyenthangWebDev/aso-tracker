-- ASO Tracker — initial schema
-- Tables: profiles, apps, keywords, rankings
-- All timestamps are UTC. Users can only see their own rows (RLS).
-- Writes to profiles.plan / rankings are done with the service role (worker, webhook).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, created automatically on sign-up
-- Personal data is kept to the minimum (email only) and lives ONLY here,
-- so it can be moved to another server later if the law requires it.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                     uuid primary key references auth.users (id) on delete cascade,
  email                  text not null,
  plan                   text not null default 'free' check (plan in ('free', 'pro')),
  alerts_enabled         boolean not null default true,
  ls_customer_id         text,
  ls_subscription_id     text,
  ls_subscription_status text,
  ls_customer_portal_url text,
  plan_renews_at         timestamptz,
  plan_ends_at           timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- apps: main apps (parent_app_id is null) and competitors (parent_app_id set)
-- store_id: iOS = numeric id ("310633997"), Android = package ("com.whatsapp")
-- country: storefront used to look up metadata (name, icon, developer)
-- ---------------------------------------------------------------------------
create table public.apps (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  platform      text not null check (platform in ('ios', 'android')),
  store_id      text not null check (length(store_id) between 1 and 255),
  country       text not null default 'us' check (country ~ '^[a-z]{2}$'),
  name          text,
  icon_url      text,
  developer     text,
  parent_app_id uuid references public.apps (id) on delete cascade,
  created_at    timestamptz not null default now(),
  constraint apps_unique_per_parent unique nulls not distinct (user_id, platform, store_id, parent_app_id),
  constraint apps_not_own_parent check (parent_app_id is null or parent_app_id <> id)
);

create index apps_user_id_idx on public.apps (user_id);
create index apps_parent_app_id_idx on public.apps (parent_app_id);

-- ---------------------------------------------------------------------------
-- keywords: attached to MAIN apps only. term is normalized (trim, collapse
-- spaces, lowercase) before insert.
-- ---------------------------------------------------------------------------
create table public.keywords (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  app_id     uuid not null references public.apps (id) on delete cascade,
  term       text not null check (
               length(term) between 1 and 100
               and term = lower(term)
               and term = btrim(term)
               and term !~ '\s{2,}'
             ),
  country    text not null check (country ~ '^[a-z]{2}$'),
  created_at timestamptz not null default now(),
  constraint keywords_unique unique (app_id, term, country)
);

create index keywords_user_id_idx on public.keywords (user_id);

-- ---------------------------------------------------------------------------
-- rankings: one row per keyword / app / day. rank null = not in top results.
-- ---------------------------------------------------------------------------
create table public.rankings (
  id         bigint generated always as identity primary key,
  keyword_id uuid not null references public.keywords (id) on delete cascade,
  app_id     uuid not null references public.apps (id) on delete cascade,
  rank       integer check (rank is null or rank > 0),
  checked_on date not null default ((now() at time zone 'utc')::date),
  created_at timestamptz not null default now(),
  constraint rankings_unique unique (keyword_id, app_id, checked_on)
);

create index rankings_keyword_checked_idx on public.rankings (keyword_id, checked_on desc);
create index rankings_app_id_idx on public.rankings (app_id);

-- ---------------------------------------------------------------------------
-- Integrity triggers
-- ---------------------------------------------------------------------------

-- A competitor must point at a MAIN app of the same user and same platform.
create or replace function public.check_app_parent()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  p record;
begin
  if new.parent_app_id is null then
    return new;
  end if;
  select user_id, platform, parent_app_id into p
  from public.apps where id = new.parent_app_id;
  if not found then
    raise exception 'parent app not found';
  end if;
  if p.parent_app_id is not null then
    raise exception 'competitors can only be attached to a main app';
  end if;
  if p.user_id <> new.user_id then
    raise exception 'parent app belongs to another user';
  end if;
  if p.platform <> new.platform then
    raise exception 'competitor must be on the same platform as the main app';
  end if;
  return new;
end;
$$;

create trigger apps_check_parent
before insert or update of parent_app_id, platform, user_id on public.apps
for each row execute function public.check_app_parent();

-- A keyword must belong to a MAIN app of the same user.
create or replace function public.check_keyword_app()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  a record;
begin
  select user_id, parent_app_id into a from public.apps where id = new.app_id;
  if not found then
    raise exception 'app not found';
  end if;
  if a.parent_app_id is not null then
    raise exception 'keywords can only be attached to a main app';
  end if;
  if a.user_id <> new.user_id then
    raise exception 'app belongs to another user';
  end if;
  return new;
end;
$$;

create trigger keywords_check_app
before insert or update of app_id, user_id on public.keywords
for each row execute function public.check_keyword_app();

-- updated_at on profiles
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

-- Create a profile when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Keep profiles.email in sync if the user changes it.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
after update of email on auth.users
for each row when (old.email is distinct from new.email)
execute function public.handle_user_email_change();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.apps     enable row level security;
alter table public.keywords enable row level security;
alter table public.rankings enable row level security;

-- profiles: read own row; the only column a user may change is alerts_enabled.
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (alerts_enabled) on public.profiles to authenticated;

-- apps
create policy apps_select_own on public.apps
  for select to authenticated using (user_id = (select auth.uid()));
create policy apps_insert_own on public.apps
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy apps_update_own on public.apps
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy apps_delete_own on public.apps
  for delete to authenticated using (user_id = (select auth.uid()));

-- Users may not edit metadata filled by the worker / lookup through UPDATE
-- (name/icon are set on insert by the server action). Keep update narrow.
revoke update on public.apps from anon, authenticated;
grant update (country) on public.apps to authenticated;

-- keywords
create policy keywords_select_own on public.keywords
  for select to authenticated using (user_id = (select auth.uid()));
create policy keywords_insert_own on public.keywords
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy keywords_delete_own on public.keywords
  for delete to authenticated using (user_id = (select auth.uid()));

revoke update on public.keywords from anon, authenticated;

-- rankings: read-only for users (through the keywords they own)
create policy rankings_select_own on public.rankings
  for select to authenticated using (
    exists (
      select 1 from public.keywords k
      where k.id = rankings.keyword_id and k.user_id = (select auth.uid())
    )
  );

revoke insert, update, delete on public.rankings from anon, authenticated;

-- anon role gets nothing on our tables
revoke all on public.profiles, public.apps, public.keywords, public.rankings from anon;

-- ---------------------------------------------------------------------------
-- rank_summary(app): latest + previous rank for every (keyword, app) pair of
-- a main app and its competitors. SECURITY INVOKER → RLS still applies.
-- ---------------------------------------------------------------------------
create or replace function public.rank_summary(p_app_id uuid)
returns table (
  keyword_id  uuid,
  app_id      uuid,
  latest_rank integer,
  latest_on   date,
  prev_rank   integer,
  prev_on     date
)
language sql
stable
security invoker
set search_path = ''
as $$
  with r as (
    select r.keyword_id, r.app_id, r.rank, r.checked_on,
           row_number() over (
             partition by r.keyword_id, r.app_id order by r.checked_on desc
           ) as rn
    from public.rankings r
    join public.keywords k on k.id = r.keyword_id
    where k.app_id = p_app_id
      and r.checked_on >= ((now() at time zone 'utc')::date - 60)
  )
  select a.keyword_id, a.app_id, a.rank, a.checked_on, b.rank, b.checked_on
  from r a
  left join r b
    on b.keyword_id = a.keyword_id and b.app_id = a.app_id and b.rn = 2
  where a.rn = 1
  order by a.keyword_id, a.app_id;
$$;

revoke execute on function public.rank_summary(uuid) from public, anon;
grant execute on function public.rank_summary(uuid) to authenticated;
