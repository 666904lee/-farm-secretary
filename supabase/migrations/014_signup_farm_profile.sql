-- 014: 회원가입 시 농장 프로필 자동 저장
-- 기존 Supabase 프로젝트의 SQL Editor에서 한 번 실행하세요.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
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
