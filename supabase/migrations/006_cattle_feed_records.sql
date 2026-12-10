-- 한우 개체별 사료 급여량 및 사료비 기록
create table if not exists public.cattle_feed_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cattle_id uuid not null references public.cattle(id) on delete cascade,
  fed_on date not null default current_date,
  feed_type text not null default 'TMR',
  quantity_kg numeric(9,2) not null check (quantity_kg > 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  memo text not null default '',
  created_at timestamptz not null default now()
);

alter table public.cattle_feed_records enable row level security;

drop policy if exists "cattle feed owner only" on public.cattle_feed_records;
create policy "cattle feed owner only" on public.cattle_feed_records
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

create index if not exists cattle_feed_records_owner_date_idx
  on public.cattle_feed_records(user_id, fed_on desc);
create index if not exists cattle_feed_records_cattle_date_idx
  on public.cattle_feed_records(cattle_id, fed_on desc);
