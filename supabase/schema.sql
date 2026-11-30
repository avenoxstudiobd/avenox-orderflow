-- Avenox OrderFlow Production Schema (Supabase PostgreSQL)
create extension if not exists "pgcrypto";

create table if not exists public.merchants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  shop_name text not null default 'Avenox Essentials',
  shop_phone text not null default '01700000000',
  shop_address text not null default 'Dhaka, Bangladesh',
  bkash_number text default '',
  steadfast_api_key text default '',
  steadfast_secret_key text default '',
  webhook_token text default '',
  plan text not null default 'starter' check (plan in ('starter', 'growth')),
  promo_code_used text default '',
  inside_dhaka_fee numeric not null default 70,
  outside_dhaka_fee numeric not null default 130,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  invoice_no text unique not null,
  business_name text not null default 'Avenox Essentials',
  source text not null default 'inbox' check (source in ('inbox', 'api')),
  product_name text not null,
  quantity integer not null default 1 check (quantity >= 1 and quantity <= 50),
  unit_price numeric not null check (unit_price >= 0),
  unit_cost numeric not null default 0 check (unit_cost >= 0),
  delivery_zone text not null check (delivery_zone in ('inside_dhaka', 'outside_dhaka')),
  delivery_fee numeric not null check (delivery_fee >= 0),
  advance_paid numeric not null default 0 check (advance_paid >= 0),
  cod_amount numeric not null check (cod_amount >= 0),
  risk_level text not null default 'low' check (risk_level in ('low', 'medium', 'high')),
  risk_ratio text not null default 'New',
  recipient_name text not null,
  recipient_phone text not null,
  recipient_address text not null,
  note text default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'booked', 'delivered', 'cancelled')),
  consignment_id text unique,
  tracking_code text,
  courier_status text,
  courier_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_merchant_created on public.orders (merchant_id, created_at desc);
create index if not exists idx_orders_status on public.orders (merchant_id, status);
create index if not exists idx_orders_phone on public.orders (recipient_phone);

alter table public.merchants enable row level security;
alter table public.orders enable row level security;

create policy "merchants_select_own" on public.merchants
  for select using (auth.uid() = user_id);
create policy "merchants_insert_own" on public.merchants
  for insert with check (auth.uid() = user_id);
create policy "merchants_update_own" on public.merchants
  for update using (auth.uid() = user_id);

create policy "orders_select_own" on public.orders
  for select using (
    exists (select 1 from public.merchants m where m.id = orders.merchant_id and m.user_id = auth.uid())
  );
create policy "orders_insert_own" on public.orders
  for insert with check (
    exists (select 1 from public.merchants m where m.id = orders.merchant_id and m.user_id = auth.uid())
  );
create policy "orders_update_own" on public.orders
  for update using (
    exists (select 1 from public.merchants m where m.id = orders.merchant_id and m.user_id = auth.uid())
  );
