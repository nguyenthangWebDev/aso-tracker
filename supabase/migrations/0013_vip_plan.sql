-- 'vip' plan (granted by hand) + beta free plan raised to 15 apps.
-- KEEP IN SYNC with packages/shared/src/plans.ts (free beta 50 / 15 / 5, pro 200 / 10 / 5, vip 1000 / 100 / 5).
alter table public.profiles drop constraint if exists profiles_plan_check;
alter table public.profiles add constraint profiles_plan_check check (plan in ('free', 'pro', 'vip'));

create or replace function public.plan_limits(p text)
returns table (max_keywords int, max_apps int, max_competitors int)
language sql immutable set search_path = ''
as $$
  select case p when 'vip' then 1000 when 'pro' then 200 else 50 end,
         case p when 'vip' then 100 when 'pro' then 10 else 15 end,
         5;
$$;
