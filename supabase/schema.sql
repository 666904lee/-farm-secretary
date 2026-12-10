-- 팜비서 멀티유저 기본 스키마 (Supabase PostgreSQL)
-- 모든 농장 데이터는 로그인한 소유자만 조회/수정할 수 있도록 RLS를 강제합니다.

create extension if not exists pgcrypto;

create table if not exists public.farm_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  farm_name text,
  region text,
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
  memo text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id, tag)
);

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

drop policy if exists "transactions owner only" on public.farm_transactions;
create policy "transactions owner only" on public.farm_transactions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 신규 가입 시 개인 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.farm_profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', '농업인'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
