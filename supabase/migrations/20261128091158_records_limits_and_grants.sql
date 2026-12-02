-- A chapter is well below 100 kB; the cap keeps a single account from filling the shared storage.
alter table public.records
  add constraint records_data_size check (octet_length(data::text) <= 1048576);

-- The app only reads and writes its own rows through the API; nothing needs these privileges.
revoke truncate, trigger, references on table public.records from anon, authenticated;
