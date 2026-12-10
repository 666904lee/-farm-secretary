-- 한우 예방접종 예정 알림
create table if not exists public.cattle_vaccination_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cattle_id uuid not null references public.cattle(id) on delete cascade,
  vaccine_name text not null,
  due_date date not null,
  status text not null default '예정' check (status in ('예정','완료')),
  memo text not null default '',
  created_at timestamptz not null default now()
);

alter table public.cattle_vaccination_reminders enable row level security;

drop policy if exists "cattle vaccination owner only" on public.cattle_vaccination_reminders;
create policy "cattle vaccination owner only" on public.cattle_vaccination_reminders
  for all to authenticated
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.cattle c
      where c.id = cattle_id and c.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.cattle c
      where c.id = cattle_id and c.user_id = auth.uid()
    )
  );

create index if not exists cattle_vaccination_owner_due_idx
  on public.cattle_vaccination_reminders(user_id, due_date)
  where status = '예정';
