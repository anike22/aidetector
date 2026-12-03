-- Apply this isolated setup before deploying contact-message.
-- Service-role-only, durable rate limiting; no message content is stored here.
begin;
create table if not exists public.contact_message_rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  attempts integer not null check (attempts >= 1),
  primary key (bucket, window_start)
);
create index if not exists contact_message_rate_window_idx on public.contact_message_rate_limits(window_start);
alter table public.contact_message_rate_limits enable row level security;
revoke all on public.contact_message_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.contact_message_rate_limits to service_role;

create or replace function public.reserve_contact_message(p_sender_hash text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  hour_start timestamptz := date_trunc('hour', now());
  day_start timestamptz := date_trunc('day', now(), 'UTC');
  n integer;
begin
  if p_sender_hash is null or p_sender_hash !~ '^[a-f0-9]{64}$' then return false; end if;
  -- Serialize reservations to avoid races between per-sender and global limits.
  perform pg_advisory_xact_lock(74921501);
  delete from public.contact_message_rate_limits where window_start < now() - interval '2 days';
  if coalesce((select attempts from public.contact_message_rate_limits where bucket = 'global-day' and window_start = day_start), 0) >= 100
     or coalesce((select attempts from public.contact_message_rate_limits where bucket = 'global-hour' and window_start = hour_start), 0) >= 30
     or coalesce((select attempts from public.contact_message_rate_limits where bucket = 'sender:' || p_sender_hash and window_start = hour_start), 0) >= 3 then
    return false;
  end if;
  insert into public.contact_message_rate_limits(bucket, window_start, attempts) values
    ('global-day', day_start, 1), ('global-hour', hour_start, 1), ('sender:' || p_sender_hash, hour_start, 1)
  on conflict (bucket, window_start) do update set attempts = public.contact_message_rate_limits.attempts + 1;
  return true;
end;
$$;
revoke all on function public.reserve_contact_message(text) from public, anon, authenticated;
grant execute on function public.reserve_contact_message(text) to service_role;
commit;
