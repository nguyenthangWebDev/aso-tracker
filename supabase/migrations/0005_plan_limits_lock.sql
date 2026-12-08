-- Serialize concurrent inserts per user even when the profile row is missing
-- (FOR UPDATE on a non-existent row locks nothing).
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
  if auth.uid() is null then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('plan_limits:' || new.user_id::text));
  select plan into v_plan from public.profiles where id = new.user_id;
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
