-- 날짜별 한우 체중 측정 이력
create table if not exists public.cattle_weight_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cattle_id uuid not null references public.cattle(id) on delete cascade,
  measured_on date not null default current_date,
  weight_kg numeric(7,1) not null check (weight_kg > 0),
  memo text not null default '',
  created_at timestamptz not null default now()
);

alter table public.cattle_weight_records enable row level security;

drop policy if exists "cattle weight owner only" on public.cattle_weight_records;
create policy "cattle weight owner only" on public.cattle_weight_records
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

create index if not exists cattle_weight_records_owner_date_idx
  on public.cattle_weight_records(user_id, cattle_id, measured_on desc);
