-- 한우 개체별 구입비와 예상 출하 금액
alter table public.cattle
  add column if not exists purchase_cost bigint not null default 0 check (purchase_cost >= 0),
  add column if not exists expected_sale_price bigint not null default 0 check (expected_sale_price >= 0);
