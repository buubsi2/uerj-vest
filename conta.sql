create table if not exists public.study_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('history','disc','simulations')),
  item_id text not null check (length(item_id) between 1 and 180),
  value jsonb not null,
  primary key (user_id, kind, item_id)
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon, authenticated;
grant select, insert, update on public.study_progress to authenticated;
create policy study_progress_select on public.study_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy study_progress_insert on public.study_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy study_progress_update on public.study_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
