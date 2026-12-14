-- Daily position of each app in the "All apps" Top Free / Top Grossing charts, for the rank history chart on app pages.
create table public.app_rank_history (
  platform   text not null check (platform in ('ios','android')),
  country    text not null,
  chart      text not null check (chart in ('free','grossing')),
  app_id     text not null,
  checked_on date not null,
  rank       smallint not null check (rank between 1 and 200),
  primary key (platform, app_id, country, chart, checked_on)
);
create index app_rank_history_day on public.app_rank_history (checked_on);
alter table public.app_rank_history enable row level security;
create policy "public read" on public.app_rank_history for select using (true);
revoke insert, update, delete on public.app_rank_history from anon, authenticated;
