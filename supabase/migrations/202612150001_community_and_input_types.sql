-- 팜비서 커뮤니티 및 농자재 사용 유형 보완 (2026-12-15)
-- 기존 데이터는 삭제하지 않으며 여러 번 실행해도 안전하도록 작성했습니다.
-- 2026-12-15: 커뮤니티 출석체크/게시판 및 제초제 사용 기록 지원
alter table public.farm_input_records
  drop constraint if exists farm_input_records_input_type_check;
alter table public.farm_input_records
  add constraint farm_input_records_input_type_check
  check (input_type in ('농약','비료','제초제'));

create table if not exists public.farm_community_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  points integer not null default 0 check (points >= 0),
  rank_name text not null default '씨앗 회원',
  display_name text not null default '농업인',
  region text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.farm_community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  region text not null default '',
  category text not null default '자유게시판',
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now()
);
create index if not exists farm_community_posts_created_idx
  on public.farm_community_posts(created_at desc);

create table if not exists public.farm_attendance (
  user_id uuid not null references auth.users(id) on delete cascade,
  attended_on date not null default current_date,
  created_at timestamptz not null default now(),
  primary key (user_id, attended_on)
);

alter table public.farm_community_profiles enable row level security;
alter table public.farm_community_posts enable row level security;
alter table public.farm_attendance enable row level security;

drop policy if exists "community profile owner read" on public.farm_community_profiles;
create policy "community profile owner read" on public.farm_community_profiles
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "community posts visible to members" on public.farm_community_posts;
create policy "community posts visible to members" on public.farm_community_posts
  for select to authenticated using (true);
drop policy if exists "community posts insert own" on public.farm_community_posts;
create policy "community posts insert own" on public.farm_community_posts
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "attendance owner read" on public.farm_attendance;
create policy "attendance owner read" on public.farm_attendance
  for select to authenticated using (auth.uid() = user_id);

create or replace function public.farm_check_in()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_rows integer;
  v_points integer;
  v_rank text;
begin
  if v_user_id is null then
    raise exception '로그인이 필요합니다.';
  end if;

  insert into public.farm_community_profiles (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  insert into public.farm_attendance (user_id, attended_on)
  values (v_user_id, current_date)
  on conflict (user_id, attended_on) do nothing;

  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    select points into v_points
      from public.farm_community_profiles where user_id = v_user_id;
    return jsonb_build_object('checked_in', false, 'points', coalesce(v_points, 0));
  end if;

  update public.farm_community_profiles
  set points = points + 10,
      updated_at = now()
  where user_id = v_user_id
  returning points into v_points;

  v_rank := case
    when v_points >= 15000 then '명예 농부'
    when v_points >= 7000 then '마스터 농부'
    when v_points >= 3000 then '전문 농부'
    when v_points >= 1500 then '숙련 농부'
    when v_points >= 500 then '초보 농부'
    when v_points >= 100 then '새싹 농부'
    else '씨앗 회원'
  end;

  update public.farm_community_profiles
  set rank_name = v_rank, updated_at = now()
  where user_id = v_user_id;

  return jsonb_build_object('checked_in', true, 'points', v_points, 'rank_name', v_rank);
end;
$$;

revoke all on function public.farm_check_in() from public;
grant execute on function public.farm_check_in() to authenticated;
