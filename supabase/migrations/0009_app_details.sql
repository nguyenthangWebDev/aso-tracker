-- Per-app detail blob for the rising-apps detail pages (screenshots, short description, histogram, monetization signals).
alter table public.play_apps add column details jsonb;
alter table public.ios_apps  add column details jsonb;
