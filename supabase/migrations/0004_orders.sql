create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('MNY-' || to_char(now(), 'YYYY') || '-' || upper(substr(gen_random_uuid()::text, 1, 8))),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  fulfilment_preference public.fulfilment_preference not null default 'pickup',
  delivery_address text,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  total numeric(12,2) not null check (total >= 0),
  payment_method public.payment_method not null,
  status public.order_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint delivery_address_required check (fulfilment_preference <> 'delivery' or nullif(trim(delivery_address), '') is not null)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_variant_id uuid references public.product_variants(id) on delete set null,
  product_name_snapshot text not null,
  variant_name_snapshot text,
  unit_price_snapshot numeric(12,2) not null check (unit_price_snapshot >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

comment on table public.order_items is 'Historical price and product-name snapshots are preserved and must not be recalculated from current catalogue prices.';

create table public.optical_prescriptions (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references public.order_items(id) on delete cascade,
  right_sph numeric(5,2),
  right_cyl numeric(5,2),
  right_axis integer check (right_axis between 0 and 180),
  left_sph numeric(5,2),
  left_cyl numeric(5,2),
  left_axis integer check (left_axis between 0 and 180),
  pd numeric(5,2),
  prescription_storage_path text,
  input_method public.prescription_input_method not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.optical_prescriptions is 'Stores customer-supplied prescription data only. The app does not interpret, diagnose or medically validate prescriptions.';
comment on column public.optical_prescriptions.prescription_storage_path is 'Private Supabase Storage path only. Never store base64 image data in PostgreSQL.';
