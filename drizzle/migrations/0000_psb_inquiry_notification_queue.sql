-- Pizza Supreme Being: notification queue support for public.psb_inquiries.
-- Additive only. public.psb_submit and the existing columns, RLS and grants are untouched.

alter table public.psb_inquiries
  add column if not exists notification_attempts integer not null default 0,
  add column if not exists notification_next_attempt_at timestamptz not null default now(),
  add column if not exists staff_notified_at timestamptz,
  add column if not exists receipt_sent_at timestamptz,
  add column if not exists notification_error text;

comment on column public.psb_inquiries.notification_status is 'pending | sent | failed';
comment on column public.psb_inquiries.notification_next_attempt_at is 'Earliest time the worker may pick the row up again; also acts as the lease while a worker holds it.';
comment on column public.psb_inquiries.notification_error is 'Short error code from the last failed attempt. Never contains visitor data.';

create index if not exists psb_inquiries_pending_idx
  on public.psb_inquiries (notification_next_attempt_at)
  where notification_status = 'pending';

-- Claims due rows for one worker. SKIP LOCKED plus the 10 minute lease keeps two
-- workers from sending the same inquiry; a crashed worker's rows come back after the lease.
create or replace function public.psb_claim_inquiries(batch_size integer default 10)
returns table (
  inquiry_id uuid,
  inquiry_kind text,
  inquiry_details jsonb,
  staff_done boolean,
  receipt_done boolean,
  attempt integer
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  with picked as (
    select i.id
    from public.psb_inquiries i
    where i.notification_status = 'pending'
      and i.notification_next_attempt_at <= now()
    order by i.notification_next_attempt_at
    limit least(greatest(coalesce(batch_size, 10), 1), 25)
    for update skip locked
  )
  update public.psb_inquiries u
  set notification_attempts = u.notification_attempts + 1,
      notification_next_attempt_at = now() + interval '10 minutes'
  from picked
  where u.id = picked.id
  returning u.id, u.kind, u.details,
            u.staff_notified_at is not null,
            u.receipt_sent_at is not null,
            u.notification_attempts;
end;
$$;

-- Records the outcome of one attempt. Each email is marked done once and never reset.
-- Unfinished rows back off 2, 4, 8 ... minutes (capped at 6 hours) and fail after 8 attempts.
create or replace function public.psb_finish_inquiry(
  p_id uuid,
  p_staff_sent boolean,
  p_receipt_sent boolean,
  p_error text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  result text;
begin
  update public.psb_inquiries u
  set staff_notified_at = coalesce(u.staff_notified_at, case when p_staff_sent then now() end),
      receipt_sent_at = coalesce(u.receipt_sent_at, case when p_receipt_sent then now() end),
      notification_error = case
        when (u.staff_notified_at is not null or p_staff_sent)
         and (u.receipt_sent_at is not null or p_receipt_sent) then null
        else left(regexp_replace(coalesce(p_error, 'unknown'), '[^a-zA-Z0-9_:. -]', '', 'g'), 120)
      end,
      notification_status = case
        when (u.staff_notified_at is not null or p_staff_sent)
         and (u.receipt_sent_at is not null or p_receipt_sent) then 'sent'
        when u.notification_attempts >= 8 then 'failed'
        else 'pending'
      end,
      notification_next_attempt_at = case
        when (u.staff_notified_at is not null or p_staff_sent)
         and (u.receipt_sent_at is not null or p_receipt_sent) then u.notification_next_attempt_at
        else now() + least(interval '1 minute' * power(2, u.notification_attempts), interval '6 hours')
      end
  where u.id = p_id and u.notification_status = 'pending'
  returning u.notification_status into result;
  return result;
end;
$$;

revoke all on function public.psb_claim_inquiries(integer) from public, anon, authenticated;
revoke all on function public.psb_finish_inquiry(uuid, boolean, boolean, text) from public, anon, authenticated;
grant execute on function public.psb_claim_inquiries(integer) to service_role;
grant execute on function public.psb_finish_inquiry(uuid, boolean, boolean, text) to service_role;
