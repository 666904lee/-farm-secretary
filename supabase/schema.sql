-- 팜비서 멀티유저 기본 스키마 (Supabase PostgreSQL)
-- 모든 농장 데이터는 로그인한 소유자만 조회/수정할 수 있도록 RLS를 강제합니다.

create extension if not exists pgcrypto;

create table if not exists public.farm_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  farm_name text,
  region text,
  paddy_area_pyeong numeric(14,2) check (paddy_area_pyeong is null or paddy_area_pyeong >= 0),
  field_area_pyeong numeric(14,2) check (field_area_pyeong is null or field_area_pyeong >= 0),
  cattle_count integer check (cattle_count is null or cattle_count >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.farm_diaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  work_date date not null default current_date,
  crop text not null,
  work text not null,
  memo text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.cattle (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tag text not null,
  kind text not null default '송아지',
  birth_date date,
  sex text,
  weight_kg numeric(7,1) check (weight_kg is null or weight_kg > 0),
  vaccination_note text not null default '',
  expected_sale_date date,
  purchase_cost bigint not null default 0 check (purchase_cost >= 0),
  expected_sale_price bigint not null default 0 check (expected_sale_price >= 0),
  memo text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id, tag)
);

alter table public.cattle
  add column if not exists actual_sale_date date,
  add column if not exists actual_sale_price bigint check (actual_sale_price is null or actual_sale_price > 0);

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
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  );

create index if not exists cattle_weight_records_owner_date_idx
  on public.cattle_weight_records(user_id, cattle_id, measured_on desc);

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
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  );

create index if not exists cattle_vaccination_owner_due_idx
  on public.cattle_vaccination_reminders(user_id, due_date)
  where status = '예정';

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
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  );

create index if not exists cattle_feed_records_owner_date_idx
  on public.cattle_feed_records(user_id, fed_on desc);
create index if not exists cattle_feed_records_cattle_date_idx
  on public.cattle_feed_records(cattle_id, fed_on desc);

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

create table if not exists public.farm_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_date date not null default current_date,
  transaction_type text not null check (transaction_type in ('수입','지출')),
  category text not null,
  amount bigint not null check (amount >= 0),
  memo text not null default '',
  created_at timestamptz not null default now()
);

alter table public.farm_profiles enable row level security;
alter table public.farm_diaries enable row level security;
alter table public.cattle enable row level security;
alter table public.cattle_health_records enable row level security;
alter table public.cattle_weight_records enable row level security;
alter table public.farm_transactions enable row level security;

drop policy if exists "profile owner only" on public.farm_profiles;
create policy "profile owner only" on public.farm_profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "diary owner only" on public.farm_diaries;
create policy "diary owner only" on public.farm_diaries
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cattle owner only" on public.cattle;
create policy "cattle owner only" on public.cattle
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cattle health owner only" on public.cattle_health_records;
create policy "cattle health owner only" on public.cattle_health_records
  for all to authenticated
  using (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid())
  );

drop policy if exists "cattle feed owner only" on public.cattle_feed_records;
create policy "cattle feed owner only" on public.cattle_feed_records
  for all to authenticated
  using (auth.uid() = user_id and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from public.cattle c where c.id = cattle_id and c.user_id = auth.uid()));

drop policy if exists "transactions owner only" on public.farm_transactions;
create policy "transactions owner only" on public.farm_transactions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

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
create index if not exists crop_season_records_user_harvest_idx on public.crop_season_records(user_id, harvest_date desc);
alter table public.crop_season_records enable row level security;
drop policy if exists "crop season owner only" on public.crop_season_records;
create policy "crop season owner only" on public.crop_season_records
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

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
create index if not exists farm_tasks_user_due_date_idx on public.farm_tasks(user_id, due_date asc);
alter table public.farm_tasks enable row level security;
drop policy if exists "farm tasks owner only" on public.farm_tasks;
create policy "farm tasks owner only" on public.farm_tasks
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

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
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  total_cost numeric(14,2) not null default 0 check (total_cost >= 0),
  area_pyeong numeric(14,2) check (area_pyeong is null or area_pyeong > 0),
  target text not null default '',
  memo text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists farm_input_records_user_date_idx on public.farm_input_records(user_id, applied_on desc);
alter table public.farm_input_records enable row level security;
drop policy if exists "farm input records owner only" on public.farm_input_records;
create policy "farm input records owner only" on public.farm_input_records for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 농산물 판매 및 미수금 관리
create table if not exists public.produce_sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sold_on date not null default current_date,
  customer_name text not null,
  product_name text not null,
  quantity numeric(14,3) not null check (quantity > 0),
  unit text not null default 'kg',
  unit_price bigint not null check (unit_price >= 0),
  total_amount bigint not null check (total_amount >= 0),
  received_amount bigint not null default 0 check (received_amount >= 0 and received_amount <= total_amount),
  memo text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists produce_sales_user_sold_on_idx on public.produce_sales(user_id, sold_on desc);
create index if not exists produce_sales_user_customer_idx on public.produce_sales(user_id, customer_name);
alter table public.produce_sales enable row level security;
drop policy if exists "produce sales owner only" on public.produce_sales;
create policy "produce sales owner only" on public.produce_sales
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 신규 가입 시 개인 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.farm_profiles (id, display_name, farm_name, region)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', '농업인'),
    nullif(trim(new.raw_user_meta_data->>'farm_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'region'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 농장 맞춤 설정을 계정 클라우드에 저장 (기존 데이터 유지)
alter table public.farm_profiles
  add column if not exists farm_type text not null default '복합농',
  add column if not exists main_crops text not null default '벼',
  add column if not exists livestock_types text not null default '한우';
