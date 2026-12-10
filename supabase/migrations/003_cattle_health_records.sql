-- 날짜별 한우 예방접종·질병·진료 이력
create table if not exists public.cattle_health_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cattle_id uuid not null references public.cattle(id) on delete cascade,
  record_date date not null default current_date,
  record_type text not null default '기타',
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.cattle_health_records enable row level security;

drop policy if exists "cattle health owner only" on public.cattle_health_records;
create policy "cattle health owner only" on public.cattle_health_records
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

create index if not exists cattle_health_records_owner_date_idx
  on public.cattle_health_records(user_id, record_date desc);
