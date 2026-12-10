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

create index if not exists produce_sales_user_sold_on_idx
  on public.produce_sales(user_id, sold_on desc);
create index if not exists produce_sales_user_customer_idx
  on public.produce_sales(user_id, customer_name);

alter table public.produce_sales enable row level security;
drop policy if exists "produce sales owner only" on public.produce_sales;
create policy "produce sales owner only" on public.produce_sales
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
