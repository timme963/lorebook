-- Cloud storage per account is limited; a trigger keeps the counter so no write has to sum all rows.
create table public.record_usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  bytes bigint not null default 0
);
alter table public.record_usage enable row level security;
revoke all on public.record_usage from anon, authenticated;

create function public.records_track_usage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  quota constant bigint := 20 * 1024 * 1024;
  delta bigint;
  total bigint;
begin
  if tg_op = 'DELETE' then
    -- update only: when an account is deleted, its usage row may already be gone
    update public.record_usage set bytes = bytes - octet_length(old.data::text) where user_id = old.user_id;
    return null;
  end if;
  delta := octet_length(new.data::text);
  if tg_op = 'UPDATE' then
    delta := delta - octet_length(old.data::text);
  end if;
  insert into public.record_usage as u (user_id, bytes) values (new.user_id, delta)
  on conflict (user_id) do update set bytes = u.bytes + excluded.bytes
  returning u.bytes into total;
  if delta > 0 and total > quota then
    raise exception 'storage quota exceeded' using detail = format('%s of %s bytes used', total, quota);
  end if;
  return null;
end;
$$;
revoke execute on function public.records_track_usage() from public, anon, authenticated;

create trigger records_usage
after insert or update or delete on public.records
for each row execute function public.records_track_usage();

insert into public.record_usage (user_id, bytes)
select user_id, sum(octet_length(data::text)) from public.records group by user_id;
