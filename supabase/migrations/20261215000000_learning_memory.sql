-- Private, per-account learning memory. No learner data or credentials in this migration.
-- Each logical record is independent so a device can update one lesson without
-- overwriting progress for unrelated lessons. The client must resolve conflicts
-- and use revision checks before replacing existing records.
begin;

create table public.learning_memory (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  record_key text not null check (length(record_key) between 1 and 160),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, record_key)
);

alter table public.learning_memory enable row level security;
revoke all on public.learning_memory from anon, authenticated;
grant select, insert, update, delete on public.learning_memory to authenticated;

create policy "Read own learning memory"
on public.learning_memory for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Insert own learning memory"
on public.learning_memory for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Update own learning memory"
on public.learning_memory for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Delete own learning memory"
on public.learning_memory for delete to authenticated
using ((select auth.uid()) = user_id);

create function public.touch_learning_memory()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.revision := old.revision + 1;
  return new;
end;
$$;

create trigger learning_memory_before_update
before update on public.learning_memory
for each row execute function public.touch_learning_memory();

commit;
