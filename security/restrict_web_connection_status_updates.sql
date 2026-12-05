-- Applied to Supabase project niakfwerfqmrmhuypkpd on 2026-12-05.
-- Migration name: restrict_web_connection_status_updates
-- Prevent request senders from approving their own requests.
alter table public.web_connections enable row level security;
drop policy if exists connections_update on public.web_connections;
create policy connections_update on public.web_connections for update to authenticated
using (to_user = (select auth.uid()) and status = 'pending')
with check (to_user = (select auth.uid()) and status in ('accepted','declined'));
create or replace function public.treksor_guard_connection_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.id is distinct from old.id
    or new.from_user is distinct from old.from_user
    or new.to_user is distinct from old.to_user
    or new.kind is distinct from old.kind
    or new.introduction is distinct from old.introduction
    or new.created_at is distinct from old.created_at
  then raise exception 'Connection identity and introduction cannot be changed'; end if;
  if old.status <> 'pending' or new.status not in ('accepted','declined')
    or old.to_user <> (select auth.uid())
  then raise exception 'Only the recipient can accept or decline a pending request'; end if;
  return new;
end; $$;
drop trigger if exists treksor_guard_connection_update_trigger on public.web_connections;
create trigger treksor_guard_connection_update_trigger
before update on public.web_connections for each row
execute function public.treksor_guard_connection_update();
revoke all on function public.treksor_guard_connection_update() from public, anon, authenticated;
-- Existing web_connection_status trigger remains in place.
