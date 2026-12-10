-- 팜비서 한우 개체관리 확장
-- 기존 cattle 테이블을 사용하는 프로젝트에도 안전하게 적용할 수 있습니다.

alter table public.cattle
  add column if not exists sex text,
  add column if not exists weight_kg numeric(7,1),
  add column if not exists vaccination_note text not null default '',
  add column if not exists expected_sale_date date;

alter table public.cattle
  drop constraint if exists cattle_weight_kg_positive;
alter table public.cattle
  add constraint cattle_weight_kg_positive
  check (weight_kg is null or weight_kg > 0);
