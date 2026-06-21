create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text unique,
  name text not null,
  description text not null default '',
  category public.product_category not null,
  brand text not null,
  base_price numeric(12,2) not null check (base_price >= 0),
  image_url text,
  stock_count integer not null default 0 check (stock_count >= 0),
  is_active boolean not null default true,
  featured boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.products.stock_count is 'Used when a product has no active variants. When variants exist, sellable stock is the sum of active variant stock_count values.';

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variant_name text not null,
  sku text unique,
  attributes jsonb not null default '{}'::jsonb,
  price_modifier numeric(12,2) not null default 0,
  stock_count integer not null default 0 check (stock_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.product_variants is 'Variant stock is authoritative when variants exist. Product stock should not be added to variant stock.';
