create extension if not exists pg_cron; create extension if not exists pg_net with schema extensions;
-- Only wake the sender when a device may have a due event. All times are Korea time.
create function jeolgi_push_private.run_schedule()
returns void language plpgsql security invoker set search_path = '' as $$
declare
  kst timestamp := now() at time zone 'Asia/Seoul';
  minute_of_day integer := extract(hour from kst)::int*60 + extract(minute from kst)::int;
  weekday integer := extract(dow from kst)::int;
begin
  if exists(
    select 1 from public.jeolgi_push_devices d where d.active and (
      (d.preferences->'daily'->>'enabled'='true' and
        mod(minute_of_day - (extract(hour from (d.preferences->'daily'->>'time')::time)::int*60 + extract(minute from (d.preferences->'daily'->>'time')::time)::int) + 1440,1440) between 0 and 10)
      or (d.preferences->'season'->>'enabled'='true' and
        mod(minute_of_day - (extract(hour from (d.preferences->'season'->>'time')::time)::int*60 + extract(minute from (d.preferences->'season'->>'time')::time)::int) + 1440,1440) between 0 and 10)
      or (d.preferences->'sunday'->>'enabled'='true' and weekday=0 and minute_of_day - (660-(d.preferences->'sunday'->>'leadMinutes')::int) between 0 and 10)
      or (d.preferences->'meeting'->>'enabled'='true' and weekday in (4,6) and minute_of_day - (1200-(d.preferences->'meeting'->>'leadMinutes')::int) between 0 and 10)
      or (d.preferences->'bulletin'->>'enabled'='true' and exists(select 1 from public.bulletins b where b.created_at>=greatest(d.activated_at,now()-interval '10 minutes') and b.created_at<=now()))
    )
  ) then
    perform net.http_post(
      url:='https://zxcxbdqusuwjetkgopet.supabase.co/functions/v1/jeolgi-push',
      headers:=jsonb_build_object('Content-Type','application/json','x-jeolgi-dispatch',(select v.decrypted_secret from jeolgi_push_private.keys k join vault.decrypted_secrets v on v.id=k.dispatch_secret_id where k.singleton)),
      body:='{"action":"dispatch"}'::jsonb,
      timeout_milliseconds:=55000
    );
  end if;
end; $$;
revoke all on function jeolgi_push_private.run_schedule() from public,anon,authenticated,service_role;
select cron.schedule('jeolgi-push-schedule-v1','* * * * *',$cron$select jeolgi_push_private.run_schedule();$cron$);
select cron.schedule('jeolgi-push-cleanup-v1','20 19 * * *',$cron$
  delete from public.jeolgi_push_deliveries where scheduled_at<now()-interval '30 days';
  delete from cron.job_run_details where jobid in (select jobid from cron.job where jobname in ('jeolgi-push-schedule-v1','jeolgi-push-cleanup-v1')) and end_time<now()-interval '7 days';
$cron$);