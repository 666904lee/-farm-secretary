alter table public.cattle
  add column if not exists actual_sale_date date,
  add column if not exists actual_sale_price bigint
    check (actual_sale_price is null or actual_sale_price > 0);
