-- 팜비서 웹 푸시 알림 저장소
create table if not exists public.farm_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists farm_push_subscriptions_user_idx
  on public.farm_push_subscriptions(user_id);
alter table public.farm_push_subscriptions enable row level security;
drop policy if exists "push subscription owner read" on public.farm_push_subscriptions;
create policy "push subscription owner read"
  on public.farm_push_subscriptions for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "push subscription owner insert" on public.farm_push_subscriptions;
create policy "push subscription owner insert"
  on public.farm_push_subscriptions for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "push subscription owner update" on public.farm_push_subscriptions;
create policy "push subscription owner update"
  on public.farm_push_subscriptions for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "push subscription owner delete" on public.farm_push_subscriptions;
create policy "push subscription owner delete"
  on public.farm_push_subscriptions for delete to authenticated
  using (auth.uid() = user_id);

create table if not exists public.farm_push_delivery_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.farm_tasks(id) on delete cascade,
  due_date date not null,
  sent_at timestamptz not null default now(),
  unique(user_id, task_id, due_date)
);
alter table public.farm_push_delivery_log enable row level security;
