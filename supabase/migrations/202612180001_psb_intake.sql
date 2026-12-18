-- Owner-only inbox. No read or direct write permission for site visitors.
create table if not exists public.psb_inquiries (
 id uuid primary key, received_at timestamptz not null default now(),
 kind text not null check (kind in ('catering','careers')),
 details jsonb not null, notification_status text not null default 'pending',
 client_hash text not null
);
alter table public.psb_inquiries enable row level security;
revoke all on public.psb_inquiries from public, anon, authenticated;
create index if not exists psb_inquiries_time on public.psb_inquiries(received_at);
create or replace function public.psb_submit(payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 k text := payload->>'kind';
 fields text[] := array['name','email','phone'];
 f text;
 v text;
 clean jsonb := '{}';
 rid uuid;
 headers jsonb := current_setting('request.headers',true)::jsonb;
 client text;
begin
 if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>24000
    or coalesce(payload->>'website','')<>'' or k is null or k not in ('careers','catering')
    or coalesce(payload->>'request_id','') !~ '^[0-9a-f-]{36}$' then
   raise exception 'Invalid PSB inquiry';
 end if;
 rid := (payload->>'request_id')::uuid;
 if k='catering' then
   fields := fields || array['date','time','address','fulfillment','message'];
   if coalesce(payload->>'fulfillment','') not in ('pickup','delivery')
     or coalesce(payload->>'date','') !~ '^\d{4}-\d{2}-\d{2}$'
     or (payload->>'date')::date < (now() at time zone 'America/Los_Angeles')::date
     or coalesce(payload->>'time','') !~ '^([01]\d|2[0-3]):[0-5]\d$'
   then raise exception 'Check event details'; end if;
   clean := jsonb_build_object('company',left(trim(payload->>'company'),140));
 else
   fields := fields || array['role','reference1','reference2','reference3','resume'];
   if coalesce(payload->>'role','') not in ('Baker & pizza maker','Dishwasher & prep','Cashier & food runner')
      or coalesce(payload->>'resume','') !~ '^https://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}([/?#][^[:space:]]*)?$'
   then raise exception 'Check application details'; end if;
 end if;
 foreach f in array fields loop
   v := trim(payload->>f);
   if jsonb_typeof(payload->f) is distinct from 'string' or v !~ '[^[:space:]]'
      or length(v) > (case f when 'message' then 3000 when 'resume' then 1500 when 'phone' then 32 else 300 end)
      or (f<>'message' and v ~ '[[:cntrl:]]') then raise exception 'Check required fields'; end if;
   clean := clean || jsonb_build_object(f,v);
 end loop;
 if clean->>'email' !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    or length(regexp_replace(clean->>'phone','[^0-9]','','g')) < 7 then raise exception 'Check contact details'; end if;
 client := encode(sha256(convert_to(coalesce(nullif(headers->>'cf-connecting-ip',''),nullif(split_part(headers->>'x-forwarded-for',',',1),''),lower(clean->>'email')) || current_date::text,'UTF8')),'hex');
 perform pg_advisory_xact_lock(67190351);
 if exists(select 1 from public.psb_inquiries where id=rid and details=clean and kind=k) then
   return '{"ok":true}'::jsonb;
 end if;
 if (select count(*) from public.psb_inquiries where received_at>now()-interval '1 hour' and client_hash=client)>=10
   or (select count(*) from public.psb_inquiries where received_at>now()-interval '1 hour')>=200
   then raise exception 'Submission rate exceeded'; end if;
 insert into public.psb_inquiries(id,kind,details,client_hash) values(rid,k,clean,client);
 return '{"ok":true}'::jsonb;
end;
$$;
revoke all on function public.psb_submit(jsonb) from public, anon, authenticated;
grant execute on function public.psb_submit(jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
