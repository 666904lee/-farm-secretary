create table if not exists public.cattle_expense_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cattle_id uuid not null references public.cattle(id) on delete cascade,
  expense_on date not null default current_date,
  expense_type text not null default '기타 비용',
  amount bigint not null check (amount > 0),
  memo text not null default '',
  created_at timestamptz not null default now()
);

alter table public.cattle_expense_records enable row level security;

drop policy if exists "cattle expense owner only" on public.cattle_expense_records;
create policy "cattle expense owner only" on public.cattle_expense_records
  for all to authenticated
  using (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  );

create index if not exists cattle_expense_records_owner_date_idx
  on public.cattle_expense_records(user_id, expense_on desc);
create index if not exists cattle_expense_records_cattle_date_idx
  on public.cattle_expense_records(cattle_id, expense_on desc);
