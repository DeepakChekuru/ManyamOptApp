alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.optical_prescriptions enable row level security;
alter table public.repair_tickets enable row level security;
alter table public.repair_ticket_events enable row level security;
alter table public.appointment_slots enable row level security;
alter table public.appointments enable row level security;

create policy "profiles can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "only admins can manage roles"
on public.profiles for update
to authenticated
using (public.has_role(array['admin']::public.user_role[]))
with check (public.has_role(array['admin']::public.user_role[]));

create policy "public can read active products"
on public.products for select
to anon, authenticated
using (is_active = true);

create policy "staff can manage products"
on public.products for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "public can read images for active products"
on public.product_images for select
to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_active = true));

create policy "staff can manage product images"
on public.product_images for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "public can read active variants for active products"
on public.product_variants for select
to anon, authenticated
using (is_active = true and exists (select 1 from public.products p where p.id = product_id and p.is_active = true));

create policy "staff can manage variants"
on public.product_variants for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "customers can read own orders"
on public.orders for select
to authenticated
using (user_id = auth.uid() or public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "staff can manage orders"
on public.orders for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "order items follow order access"
on public.order_items for select
to authenticated
using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.has_role(array['staff', 'admin']::public.user_role[]))));

create policy "staff can manage order items"
on public.order_items for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

-- Sensitive: prescriptions are never anonymously readable and are limited to the owning order customer or staff/admin.
create policy "prescriptions are private"
on public.optical_prescriptions for select
to authenticated
using (
  public.has_role(array['staff', 'admin']::public.user_role[])
  or exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.id = order_item_id and o.user_id = auth.uid()
  )
);

create policy "staff can manage prescriptions"
on public.optical_prescriptions for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

-- Sensitive: no anonymous SELECT policy is provided for repair tickets. Public tracking must use public_track_repair.
create policy "staff can manage repair tickets"
on public.repair_tickets for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "staff can manage repair events"
on public.repair_ticket_events for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "public can read available appointment slots"
on public.appointment_slots for select
to anon, authenticated
using (is_available = true and appointment_date >= current_date);

create policy "staff can manage slots"
on public.appointment_slots for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

-- Sensitive: appointment records are not publicly readable; guest creation happens via validated server code/RPC.
create policy "staff can manage appointments"
on public.appointments for all
to authenticated
using (public.has_role(array['staff', 'admin']::public.user_role[]))
with check (public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "customers can read own appointments"
on public.appointments for select
to authenticated
using (user_id = auth.uid());

create policy "public reads product image files"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

create policy "staff writes product image files"
on storage.objects for all
to authenticated
using (bucket_id = 'product-images' and public.has_role(array['staff', 'admin']::public.user_role[]))
with check (bucket_id = 'product-images' and public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "staff reads prescription files"
on storage.objects for select
to authenticated
using (bucket_id = 'prescriptions' and public.has_role(array['staff', 'admin']::public.user_role[]));

create policy "trusted clients write prescription files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'prescriptions');
