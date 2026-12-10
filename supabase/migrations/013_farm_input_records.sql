create table if not exists public.farm_input_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  applied_on date not null,
  field_name text not null default '',
  crop_name text not null,
  input_type text not null check (input_type in ('농약','비료')),
  product_name text not null,
  quantity numeric(14,3) not null check (quantity > 0),
  unit text not null default '기타',
  area_pyeong numeric(14,2) check (area_pyeong is null or area_pyeong > 0),
  target text not null default '',
  memo text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists farm_input_records_user_date_idx on public.farm_input_records(user_id, applied_on desc);
alter table public.farm_input_records enable row level security;
drop policy if exists "farm input records owner only" on public.farm_input_records;
create policy "farm input records owner only" on public.farm_input_records for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
