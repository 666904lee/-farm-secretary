create table if not exists public.crop_season_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  season text not null,
  crop_name text not null,
  harvest_date date not null default current_date,
  area_pyeong numeric(12,2) not null check (area_pyeong > 0),
  yield_kg numeric(14,2) not null check (yield_kg > 0),
  sale_price_per_kg bigint not null default 0 check (sale_price_per_kg >= 0),
  seed_cost bigint not null default 0 check (seed_cost >= 0),
  fertilizer_cost bigint not null default 0 check (fertilizer_cost >= 0),
  pesticide_cost bigint not null default 0 check (pesticide_cost >= 0),
  labor_cost bigint not null default 0 check (labor_cost >= 0),
  machinery_cost bigint not null default 0 check (machinery_cost >= 0),
  other_cost bigint not null default 0 check (other_cost >= 0),
  memo text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists crop_season_records_user_harvest_idx
  on public.crop_season_records(user_id, harvest_date desc);

alter table public.crop_season_records enable row level security;
drop policy if exists "crop season owner only" on public.crop_season_records;
create policy "crop season owner only" on public.crop_season_records
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
