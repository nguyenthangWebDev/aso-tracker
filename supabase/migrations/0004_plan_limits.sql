-- Enforce plan limits in the database, not only in server actions: inserting
-- straight through the REST API with a user JWT must not bypass them.
-- KEEP IN SYNC with packages/shared/src/plans.ts (BETA free plan: 50 / 3 / 5).

create or replace function public.plan_limits(p text)
returns table (max_keywords int, max_apps int, max_competitors int)
language sql immutable set search_path = ''
as $$
  select case when p = 'pro' then 200 else 50 end,
         case when p = 'pro' then 10 else 3 end,
         5;
$$;

create or replace function public.enforce_plan_limits()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_plan text;
  lim record;
  n int;
begin
  -- Service role (worker, webhook) has no auth.uid(): trusted, skip.
  if auth.uid() is null then
    return new;
  end if;
  -- Lock the profile row so concurrent inserts by the same user are serialized.
  select plan into v_plan from public.profiles where id = new.user_id for update;
  select * into lim from public.plan_limits(coalesce(v_plan, 'free'));

  if tg_table_name = 'keywords' then
    select count(*) into n from public.keywords where user_id = new.user_id;
    if n >= lim.max_keywords then
      raise exception 'plan_limit:keywords' using errcode = 'P0001';
    end if;
  elsif new.parent_app_id is null then
    select count(*) into n from public.apps where user_id = new.user_id and parent_app_id is null;
    if n >= lim.max_apps then
      raise exception 'plan_limit:apps' using errcode = 'P0001';
    end if;
  else
    select count(*) into n from public.apps where parent_app_id = new.parent_app_id;
    if n >= lim.max_competitors then
      raise exception 'plan_limit:competitors' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger apps_enforce_plan_limits
before insert on public.apps
for each row execute function public.enforce_plan_limits();

create trigger keywords_enforce_plan_limits
before insert on public.keywords
for each row execute function public.enforce_plan_limits();
