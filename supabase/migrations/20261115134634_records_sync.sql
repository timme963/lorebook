-- Generic sync table: every local row (course, chapter, card, meta) as JSON
create table public.records (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tbl text not null check (tbl in ('courses', 'chapters', 'cards', 'meta')),
  id text not null,
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, tbl, id)
);

create index records_user_updated_idx on public.records (user_id, updated_at);

alter table public.records enable row level security;

create policy "records_select_own" on public.records
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "records_insert_own" on public.records
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "records_update_own" on public.records
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "records_delete_own" on public.records
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.records from anon;

-- Last write wins by the client timestamp _ts; older or identical states are discarded
create or replace function public.records_lww()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if coalesce((new.data->>'_ts')::bigint, 0) < coalesce((old.data->>'_ts')::bigint, 0) then
      return null;
    end if;
    if new.data = old.data and new.deleted = old.deleted then
      return null;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger records_lww
  before insert or update on public.records
  for each row execute function public.records_lww();
