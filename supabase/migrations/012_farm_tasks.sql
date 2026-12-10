create table if not exists public.farm_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date date not null,
  category text not null default '기타',
  memo text not null default '',
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists farm_tasks_user_due_date_idx
  on public.farm_tasks(user_id, due_date asc);
alter table public.farm_tasks enable row level security;
drop policy if exists "farm tasks owner only" on public.farm_tasks;
create policy "farm tasks owner only" on public.farm_tasks
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
