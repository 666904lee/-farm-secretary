-- 015: 농장 규모 정보
alter table public.farm_profiles
  add column if not exists paddy_area_pyeong numeric(14,2) check (paddy_area_pyeong is null or paddy_area_pyeong >= 0),
  add column if not exists field_area_pyeong numeric(14,2) check (field_area_pyeong is null or field_area_pyeong >= 0),
  add column if not exists cattle_count integer check (cattle_count is null or cattle_count >= 0);
