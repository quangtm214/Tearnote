-- Self-service account deletion (docs/db.md › Về "tài khoản"). FK cascades remove comforts, their
-- translations and deliveries, the caller's deliveries, entries, reports and blocks.
-- Storage files are NOT removed by this: the app deletes them through the Storage API first (sync.ts › deleteAccount).
create function delete_my_account()
returns void
language plpgsql security definer set search_path = public, pg_temp as $fn$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  -- The seed author owns the starter pool (supabase/seed.sql).
  if auth.uid() = '00000000-0000-0000-0000-0000000000aa' then
    raise exception 'protected account';
  end if;
  delete from auth.users where id = auth.uid();
end;
$fn$;

revoke all on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
