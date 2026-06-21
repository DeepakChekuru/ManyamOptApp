create table public.appointment_slots (
  id uuid primary key default gen_random_uuid(),
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  capacity integer not null default 1 check (capacity > 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint slot_time_order check (end_time > start_time),
  unique (appointment_date, start_time, end_time)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  slot_id uuid not null references public.appointment_slots(id) on delete restrict,
  appointment_date date not null,
  time_slot text not null,
  status public.appointment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.appointments is 'Anonymous creation must happen through validated server-side code or the book_eye_test_appointment RPC. Appointments are not publicly readable.';
