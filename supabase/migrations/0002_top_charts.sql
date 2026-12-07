-- Public top charts (App Store / Google Play), one row per chart per day.
-- items = ordered array of { id, name, developer, icon } (position = index + 1).
-- Written by the worker (service role); readable by everyone (landing page).

create table public.top_charts (
  id         bigint generated always as identity primary key,
  platform   text not null check (platform in ('ios', 'android')),
  country    text not null check (country ~ '^[a-z]{2}$'),
  category   text not null check (length(category) between 1 and 40),
  chart      text not null check (chart in ('free', 'paid', 'grossing')),
  checked_on date not null default ((now() at time zone 'utc')::date),
  items      jsonb not null check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now(),
  constraint top_charts_unique unique (platform, country, category, chart, checked_on)
);

create index top_charts_lookup_idx
  on public.top_charts (platform, country, category, chart, checked_on desc);

alter table public.top_charts enable row level security;

create policy top_charts_public_read on public.top_charts
  for select to anon, authenticated using (true);

revoke insert, update, delete on public.top_charts from anon, authenticated;
grant select on public.top_charts to anon, authenticated;
