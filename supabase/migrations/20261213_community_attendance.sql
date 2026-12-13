-- 팜비서 출석체크·포인트·커뮤니티
create table if not exists public.farm_community_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '농업인',
  region text not null default '',
  points integer not null default 0 check (points >= 0),
  rank_name text not null default '씨앗 회원',
  updated_at timestamptz not null default now()
);
alter table public.farm_community_profiles enable row level security;
drop policy if exists "community profiles readable by authenticated" on public.farm_community_profiles;
create policy "community profiles readable by authenticated" on public.farm_community_profiles
  for select to authenticated using (true);
drop policy if exists "community profile owner insert" on public.farm_community_profiles;
create policy "community profile owner insert" on public.farm_community_profiles
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "community profile owner update" on public.farm_community_profiles;
create policy "community profile owner update" on public.farm_community_profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.farm_attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  attended_on date not null default current_date,
  points_awarded integer not null default 10,
  created_at timestamptz not null default now(),
  unique(user_id, attended_on)
);
alter table public.farm_attendance enable row level security;
drop policy if exists "attendance owner read" on public.farm_attendance;
create policy "attendance owner read" on public.farm_attendance
  for select to authenticated using (auth.uid() = user_id);

create table if not exists public.farm_community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default '농업인',
  region text not null default '',
  category text not null default '자유게시판',
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists farm_community_posts_created_idx on public.farm_community_posts(created_at desc);
alter table public.farm_community_posts enable row level security;
drop policy if exists "community posts readable" on public.farm_community_posts;
create policy "community posts readable" on public.farm_community_posts
  for select to authenticated using (true);
drop policy if exists "community posts insert own" on public.farm_community_posts;
create policy "community posts insert own" on public.farm_community_posts
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "community posts update own" on public.farm_community_posts;
create policy "community posts update own" on public.farm_community_posts
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "community posts delete own" on public.farm_community_posts;
create policy "community posts delete own" on public.farm_community_posts
  for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.farm_community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.farm_community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default '농업인',
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists farm_community_comments_post_idx on public.farm_community_comments(post_id, created_at);
alter table public.farm_community_comments enable row level security;
drop policy if exists "community comments readable" on public.farm_community_comments;
create policy "community comments readable" on public.farm_community_comments
  for select to authenticated using (true);
drop policy if exists "community comments insert own" on public.farm_community_comments;
create policy "community comments insert own" on public.farm_community_comments
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "community comments delete own" on public.farm_community_comments;
create policy "community comments delete own" on public.farm_community_comments
  for delete to authenticated using (auth.uid() = user_id);

create or replace function public.farm_check_in()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_today date := current_date;
  v_inserted integer;
  v_points integer;
  v_rank text;
  v_streak integer := 1;
  v_day date;
begin
  if v_user is null then raise exception '로그인이 필요합니다.'; end if;

  insert into public.farm_community_profiles(user_id)
  values (v_user) on conflict (user_id) do nothing;

  insert into public.farm_attendance(user_id, attended_on, points_awarded)
  values (v_user, v_today, 10)
  on conflict (user_id, attended_on) do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    update public.farm_community_profiles
      set points = points + 10, updated_at = now()
      where user_id = v_user;
  end if;

  select points into v_points from public.farm_community_profiles where user_id = v_user;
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
    where user_id = v_user;

  return jsonb_build_object(
    'checked_in', v_inserted = 1,
    'points', v_points,
    'rank_name', v_rank
  );
end;
$$;
revoke all on function public.farm_check_in() from public;
grant execute on function public.farm_check_in() to authenticated;
