create table public.repair_tickets (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  device_category public.repair_device_category not null,
  device_name text not null,
  serial_number text,
  issue_description text not null,
  status public.repair_status not null default 'received',
  estimated_cost numeric(12,2) check (estimated_cost is null or estimated_cost >= 0),
  final_cost numeric(12,2) check (final_cost is null or final_cost >= 0),
  expected_completion_date date,
  internal_notes text,
  customer_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  delivered_at timestamptz
);

create table public.repair_ticket_events (
  id uuid primary key default gen_random_uuid(),
  repair_ticket_id uuid not null references public.repair_tickets(id) on delete cascade,
  status public.repair_status not null,
  customer_message text not null,
  internal_message text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.repair_tickets is 'Public tracking must use public_track_repair and must never expose internal notes, serial numbers or unrelated tickets.';
