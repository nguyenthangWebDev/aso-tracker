-- App ideas / niche opportunities, refreshed weekly by the worker.
-- One row per (platform, country, keyword); only the latest snapshot is kept.

create table public.app_ideas (
  id         bigint generated always as identity primary key,
  platform   text not null check (platform in ('ios', 'android')),
  country    text not null check (country ~ '^[a-z]{2}$'),
  keyword    text not null check (length(keyword) between 1 and 100),
  category   text not null,
  pitch      text not null,
  score      integer not null check (score between 0 and 100),
  metrics    jsonb not null,
  top_apps   jsonb not null check (jsonb_typeof(top_apps) = 'array'),
  checked_on date not null default ((now() at time zone 'utc')::date),
  constraint app_ideas_unique unique (platform, country, keyword)
);

create index app_ideas_rank_idx on public.app_ideas (platform, country, score desc);

alter table public.app_ideas enable row level security;
create policy app_ideas_public_read on public.app_ideas for select to anon, authenticated using (true);
revoke insert, update, delete on public.app_ideas from anon, authenticated;
grant select on public.app_ideas to anon, authenticated;
