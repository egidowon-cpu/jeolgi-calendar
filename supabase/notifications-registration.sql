begin;
create schema jeolgi_push_private;
revoke all on schema jeolgi_push_private from public, anon, authenticated;
grant usage on schema jeolgi_push_private to service_role;
create table jeolgi_push_private.keys (
  singleton boolean primary key default true check (singleton),
  public_key text,
  private_secret_id uuid,
  dispatch_secret_id uuid not null
);
alter table jeolgi_push_private.keys enable row level security;
revoke all on jeolgi_push_private.keys from public, anon, authenticated, service_role;
insert into jeolgi_push_private.keys (dispatch_secret_id)
values (vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'jeolgi_push_dispatch_v1','Credential for the internal notification scheduler'));
create table public.jeolgi_push_devices (
  id uuid primary key,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  endpoint text not null unique check (length(endpoint) between 1 and 2048),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth_key text not null check (auth_key ~ '^[A-Za-z0-9_-]{22}$'),
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  calendar_settings jsonb not null default '{}'::jsonb check (jsonb_typeof(calendar_settings) = 'object'),
  active boolean not null default false,
  activated_at timestamptz,
  last_test_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jeolgi_push_devices_active_idx on public.jeolgi_push_devices (id) where active;
alter table public.jeolgi_push_devices enable row level security;
revoke all on public.jeolgi_push_devices from public, anon, authenticated;
grant select, insert, update, delete on public.jeolgi_push_devices to service_role;
create table public.jeolgi_push_deliveries (
  device_id uuid not null references public.jeolgi_push_devices(id) on delete cascade,
  event_key text not null check (length(event_key) between 1 and 100),
  scheduled_at timestamptz not null,
  state text not null default 'sending' check (state in ('sending','sent','failed')),
  attempts smallint not null default 1 check (attempts between 1 and 3),
  updated_at timestamptz not null default now(),
  primary key (device_id, event_key)
);
create index jeolgi_push_deliveries_age_idx on public.jeolgi_push_deliveries (scheduled_at);
alter table public.jeolgi_push_deliveries enable row level security;
revoke all on public.jeolgi_push_deliveries from public, anon, authenticated;
grant select, insert, update, delete on public.jeolgi_push_deliveries to service_role;
-- Only service_role can invoke these APIs; keys are encrypted in Vault.
create function jeolgi_push_private.get_keys(candidate_public text, candidate_private text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  k jeolgi_push_private.keys%rowtype;
  secret_value text;
begin
  select * into k from jeolgi_push_private.keys where singleton for update;
  if k.public_key is null then
    if candidate_public is null or candidate_private is null then return null; end if;
    if candidate_public !~ '^[A-Za-z0-9_-]{87}$' or candidate_private !~ '^[A-Za-z0-9_-]{43}$' then raise exception 'Invalid key format'; end if;
    k.private_secret_id := vault.create_secret(candidate_private,'jeolgi_push_vapid_v1','Web Push VAPID private key');
    update jeolgi_push_private.keys set public_key = candidate_public, private_secret_id = k.private_secret_id where singleton;
    k.public_key := candidate_public;
  end if;
  select decrypted_secret into secret_value from vault.decrypted_secrets where id = k.private_secret_id;
  return jsonb_build_object('publicKey',k.public_key,'privateKey',secret_value);
end; $$;
revoke all on function jeolgi_push_private.get_keys(text,text) from public,anon,authenticated;
grant execute on function jeolgi_push_private.get_keys(text,text) to service_role;
create function public.jeolgi_push_get_keys(candidate_public text default null, candidate_private text default null)
returns jsonb language sql security invoker set search_path = '' as $$
select jeolgi_push_private.get_keys(candidate_public, candidate_private);
$$;
revoke all on function public.jeolgi_push_get_keys(text,text) from public,anon,authenticated;
grant execute on function public.jeolgi_push_get_keys(text,text) to service_role;
create function jeolgi_push_private.dispatch_ok(candidate text)
returns boolean language sql security definer set search_path = '' as $$
select coalesce(candidate ~ '^[0-9a-f]{64}$' and candidate = (select v.decrypted_secret from jeolgi_push_private.keys k join vault.decrypted_secrets v on v.id=k.dispatch_secret_id where k.singleton),false);
$$;
revoke all on function jeolgi_push_private.dispatch_ok(text) from public,anon,authenticated;
grant execute on function jeolgi_push_private.dispatch_ok(text) to service_role;
create function public.jeolgi_push_dispatch_ok(candidate text)
returns boolean language sql security invoker set search_path = '' as $$
select jeolgi_push_private.dispatch_ok(candidate);
$$;
revoke all on function public.jeolgi_push_dispatch_ok(text) from public,anon,authenticated;
grant execute on function public.jeolgi_push_dispatch_ok(text) to service_role;
-- Registration is bounded and existing devices can only be updated with their secret.
create function public.jeolgi_push_register(p_id uuid,p_token_hash text,p_endpoint text,p_p256dh text,p_auth text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  old_token text;
begin
  perform pg_advisory_xact_lock(724068920);
  select token_hash into old_token from public.jeolgi_push_devices where id=p_id;
  if found then
    if old_token <> p_token_hash then return 'unauthorized'; end if;
    if exists(select 1 from public.jeolgi_push_devices where endpoint=p_endpoint and id<>p_id) then return 'conflict'; end if;
    update public.jeolgi_push_devices set endpoint=p_endpoint,p256dh=p_p256dh,auth_key=p_auth,updated_at=now() where id=p_id;
    return 'registered';
  end if;
  if exists(select 1 from public.jeolgi_push_devices where endpoint=p_endpoint) then return 'conflict'; end if;
  if (select count(*) from public.jeolgi_push_devices)>=500 or
     (select count(*) from public.jeolgi_push_devices where created_at>now()-interval '1 hour')>=100 then
    return 'limited';
  end if;
  insert into public.jeolgi_push_devices(id,token_hash,endpoint,p256dh,auth_key) values(p_id,p_token_hash,p_endpoint,p_p256dh,p_auth);
  return 'registered';
end; $$;
revoke all on function public.jeolgi_push_register(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.jeolgi_push_register(uuid,text,text,text,text) to service_role;
create function public.jeolgi_push_claim(p_id uuid,p_event_key text,p_scheduled_at timestamptz)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare claimed integer;
begin
  insert into public.jeolgi_push_deliveries(device_id,event_key,scheduled_at)
  select id,p_event_key,p_scheduled_at from public.jeolgi_push_devices where id=p_id and active and activated_at<=p_scheduled_at
  on conflict (device_id,event_key) do update
    set state='sending', attempts=public.jeolgi_push_deliveries.attempts+1, updated_at=now()
    where public.jeolgi_push_deliveries.state='failed' and public.jeolgi_push_deliveries.attempts<3;
  get diagnostics claimed = row_count;
  return claimed=1;
end; $$;
revoke all on function public.jeolgi_push_claim(uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.jeolgi_push_claim(uuid,text,timestamptz) to service_role;
commit;