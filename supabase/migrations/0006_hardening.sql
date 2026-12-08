-- Security review 08/12/2026 (minor hardening).

-- plan_limits() is only used by the enforce_plan_limits trigger; don't expose it via RPC.
revoke execute on function public.plan_limits(text) from public, anon;
grant execute on function public.plan_limits(text) to authenticated; -- the trigger runs as the user

-- Users insert their own apps through PostgREST; keep stored metadata sane even
-- if someone bypasses the web app (icons are rendered as <img src>).
alter table public.apps
  add constraint apps_icon_url_https check (icon_url is null or (icon_url ~ '^https://' and length(icon_url) <= 1000)) not valid,
  add constraint apps_name_len check (name is null or length(name) <= 300) not valid,
  add constraint apps_developer_len check (developer is null or length(developer) <= 300) not valid,
  add constraint apps_store_id_format check (
    (platform = 'ios' and store_id ~ '^[0-9]{1,15}$') or
    (platform = 'android' and store_id ~ '^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$' and length(store_id) <= 150)
  ) not valid;

alter table public.apps validate constraint apps_icon_url_https;
alter table public.apps validate constraint apps_name_len;
alter table public.apps validate constraint apps_developer_len;
alter table public.apps validate constraint apps_store_id_format;
