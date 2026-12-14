-- In-app purchase rows scraped from the App Store page: {checked_on, items:[{title, price, n}]}.
alter table public.ios_apps add column if not exists iap jsonb;
