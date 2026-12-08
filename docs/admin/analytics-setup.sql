-- CRT dashboard: the Analytics tab (2026-12-08).
-- Run once in Supabase → SQL Editor → New query → paste this file → Run. Safe to run again.
--
-- 1. Button clicks on crt.rw (Book, WhatsApp, Call, Email): anonymous counts. Only the button, the page and
--    the device type are kept. No cookies, no IP address, nothing that identifies a visitor.
-- 2. Website traffic from Cloudflare Web Analytics, read on the server with a read-only Cloudflare token that the
--    main admin pastes in Dashboard → Analytics → Connect. The token is kept in the locked table app_secrets
--    (only server code can read it) and never reaches the browser.
-- Needs supabase-setup.sql and team-security.sql (is_team, is_owner, app_secrets), which the dashboard already uses.

create extension if not exists http with schema extensions;

-- ---------- 1. Button clicks ----------
create table if not exists public.site_events (
  id     bigint generated always as identity primary key,
  at     timestamptz not null default now(),
  name   text not null check (name ~ '^[a-z0-9_]{2,40}$'),
  path   text check (char_length(path) <= 120),
  device text check (device in ('mobile', 'tablet', 'desktop'))
);
create index if not exists site_events_at on public.site_events (at);
alter table public.site_events enable row level security;
drop policy if exists "team reads site events" on public.site_events;
create policy "team reads site events" on public.site_events for select to authenticated using (public.is_team());

-- The website calls this (no direct writes to the table). At most 120 clicks a minute are kept, so it can't be flooded.
create or replace function public.track_click(e text, p text default null, d text default null)
returns void language plpgsql security definer set search_path = public as $fn$
begin
  if e is null or e !~ '^[a-z0-9_]{2,40}$' then return; end if;
  if (select count(*) from public.site_events where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into public.site_events (name, path, device)
  values (e, left(regexp_replace(coalesce(p, ''), '[?#].*$', ''), 120), case when d in ('mobile', 'tablet', 'desktop') then d end);
  if random() < 0.002 then delete from public.site_events where at < now() - interval '400 days'; end if;   -- keep about 13 months
end $fn$;
revoke all on function public.track_click(text, text, text) from public;
grant execute on function public.track_click(text, text, text) to anon, authenticated;

-- ---------- 2. Cloudflare Web Analytics ----------
-- Is it connected? (never returns the token)
create or replace function public.analytics_status()
returns jsonb language plpgsql stable security definer set search_path = public as $fn$
begin
  if not public.is_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return jsonb_build_object(
    'connected', exists (select 1 from public.app_secrets where name = 'CF_ANALYTICS_TOKEN'),
    'account',   (select value from public.app_secrets where name = 'CF_ACCOUNT_ID'),
    'site',      (select value from public.app_secrets where name = 'CF_SITE_TAG'),
    'owner',     public.is_owner());
end $fn$;

-- Save the keys (main admin only). An empty token keeps the one already saved.
create or replace function public.save_analytics_keys(token text, account text, site text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
begin
  if not public.is_owner() then raise exception 'owner_only' using errcode = '42501'; end if;
  token := btrim(coalesce(token, '')); account := lower(btrim(coalesce(account, ''))); site := lower(btrim(coalesce(site, '')));
  if account !~ '^[0-9a-f]{32}$' then raise exception 'bad_account'; end if;
  if site <> '' and site !~ '^[0-9a-f]{32}$' then raise exception 'bad_site'; end if;
  if token <> '' then
    if token !~ '^[A-Za-z0-9_-]{30,100}$' then raise exception 'bad_token'; end if;
    insert into public.app_secrets (name, value, updated_at) values ('CF_ANALYTICS_TOKEN', token, now())
      on conflict (name) do update set value = excluded.value, updated_at = now();
  end if;
  insert into public.app_secrets (name, value, updated_at) values ('CF_ACCOUNT_ID', account, now())
    on conflict (name) do update set value = excluded.value, updated_at = now();
  if site <> '' then
    insert into public.app_secrets (name, value, updated_at) values ('CF_SITE_TAG', site, now())
      on conflict (name) do update set value = excluded.value, updated_at = now();
  else delete from public.app_secrets where name = 'CF_SITE_TAG'; end if;
  return public.analytics_status();
end $fn$;

-- Remove the Cloudflare connection (main admin only).
create or replace function public.remove_analytics_keys()
returns jsonb language plpgsql security definer set search_path = public as $fn$
begin
  if not public.is_owner() then raise exception 'owner_only' using errcode = '42501'; end if;
  delete from public.app_secrets where name in ('CF_ANALYTICS_TOKEN', 'CF_ACCOUNT_ID', 'CF_SITE_TAG');
  return public.analytics_status();
end $fn$;

-- Traffic for the last N days (1 to 90; Cloudflare's free plan allows up to about 90 days per question).
create or replace function public.site_traffic(days int default 30)
returns jsonb language plpgsql security definer set search_path = public, extensions as $fn$
declare
  tok text; acct text; site text; d int; t1 timestamptz := now(); t0 timestamptz; f jsonb; q text;
  res extensions.http_response;
begin
  if not public.is_team() then raise exception 'not_team' using errcode = '42501'; end if;
  select value into tok  from public.app_secrets where name = 'CF_ANALYTICS_TOKEN';
  select value into acct from public.app_secrets where name = 'CF_ACCOUNT_ID';
  select value into site from public.app_secrets where name = 'CF_SITE_TAG';
  if tok is null or acct is null then return jsonb_build_object('error', 'not_connected'); end if;
  d := greatest(1, least(coalesce(days, 30), 90));
  t0 := t1 - make_interval(days => d);
  f := jsonb_build_object('AND',
         jsonb_build_array(
           jsonb_build_object('datetime_geq', to_char(t0 at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
                              'datetime_leq', to_char(t1 at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')),
           jsonb_build_object('bot', 0))
         || case when site is not null then jsonb_build_array(jsonb_build_object('siteTag', site)) else '[]'::jsonb end);
  q := 'query($a: String!, $f: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject, $w: AccountRumWebVitalsEventsAdaptiveGroupsFilter_InputObject) { viewer { accounts(filter: {accountTag: $a}) {'
    || ' total: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 1) { count sum { visits } }'
    || ' days: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 100, orderBy: [date_ASC]) { count sum { visits } dimensions { date } }'
    || ' pages: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 40, orderBy: [count_DESC]) { count sum { visits } dimensions { k: requestPath } }'
    || ' refs: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 25, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { k: refererHost } }'
    || ' countries: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 10, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { k: countryName } }'
    || ' devices: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 5, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { k: deviceType } }'
    || ' vitals: rumWebVitalsEventsAdaptiveGroups(filter: $w, limit: 1) { count quantiles { largestContentfulPaintP75 interactionToNextPaintP75 cumulativeLayoutShiftP75 } }'
    || ' } } }';
  res := extensions.http((
    'POST', 'https://api.cloudflare.com/client/v4/graphql',
    array[extensions.http_header('Authorization', 'Bearer ' || tok)],
    'application/json',
    jsonb_build_object('query', q, 'variables', jsonb_build_object('a', acct, 'f', f, 'w', f))::text
  )::extensions.http_request);
  if res.status <> 200 then
    return jsonb_build_object('error', 'cloudflare', 'status', res.status, 'detail', left(coalesce(res.content, ''), 300));
  end if;
  return jsonb_build_object('days', d, 'from', t0, 'to', t1, 'cf', res.content::jsonb);
end $fn$;

revoke all on function public.analytics_status() from public, anon;
revoke all on function public.save_analytics_keys(text, text, text) from public, anon;
revoke all on function public.remove_analytics_keys() from public, anon;
revoke all on function public.site_traffic(int) from public, anon;
grant execute on function public.analytics_status() to authenticated;
grant execute on function public.save_analytics_keys(text, text, text) to authenticated;
grant execute on function public.remove_analytics_keys() to authenticated;
grant execute on function public.site_traffic(int) to authenticated;

notify pgrst, 'reload schema';
