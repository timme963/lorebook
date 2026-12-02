-- Each record counts with its id and a fixed overhead, so many tiny rows cannot bypass the limit.
-- Deletions of records the server never had arrive as new rows; they may overshoot the limit a little,
-- so a full account can always delete.
lock table public.records in share row exclusive mode;

create or replace function public.records_track_usage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  quota constant bigint := 20 * 1024 * 1024;
  deletion_slack constant bigint := 1024 * 1024;
  row_overhead constant bigint := 100;
  old_size bigint := 0;
  new_size bigint;
  allowed bigint := quota;
  total bigint;
begin
  if tg_op <> 'INSERT' then
    old_size := octet_length(old.data::text) + octet_length(old.id) + row_overhead;
  end if;
  if tg_op = 'DELETE' then
    -- update only: when an account is deleted, its usage row may already be gone
    update public.record_usage set bytes = bytes - old_size where user_id = old.user_id;
    return null;
  end if;
  new_size := octet_length(new.data::text) + octet_length(new.id) + row_overhead;
  insert into public.record_usage as u (user_id, bytes) values (new.user_id, new_size - old_size)
  on conflict (user_id) do update set bytes = u.bytes + excluded.bytes
  returning u.bytes into total;
  if new.deleted then
    allowed := quota + deletion_slack;
  end if;
  if new_size > old_size and total > allowed then
    raise exception 'storage quota exceeded' using detail = format('%s of %s bytes used', total, quota);
  end if;
  return null;
end;
$$;

insert into public.record_usage (user_id, bytes)
select user_id, sum(octet_length(data::text) + octet_length(id) + 100) from public.records group by user_id
on conflict (user_id) do update set bytes = excluded.bytes;
