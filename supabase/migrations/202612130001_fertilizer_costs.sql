-- 비료 원장에 단가와 총비용 컬럼 추가
alter table public.farm_input_records
  add column if not exists unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  add column if not exists total_cost numeric(14,2) not null default 0 check (total_cost >= 0);
