create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger set_product_variants_updated_at before update on public.product_variants for each row execute function public.set_updated_at();
create trigger set_orders_updated_at before update on public.orders for each row execute function public.set_updated_at();
create trigger set_optical_prescriptions_updated_at before update on public.optical_prescriptions for each row execute function public.set_updated_at();
create trigger set_repair_tickets_updated_at before update on public.repair_tickets for each row execute function public.set_updated_at();
create trigger set_appointment_slots_updated_at before update on public.appointment_slots for each row execute function public.set_updated_at();
create trigger set_appointments_updated_at before update on public.appointments for each row execute function public.set_updated_at();

create or replace function public.prevent_appointment_overbooking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  slot_record public.appointment_slots%rowtype;
  active_count integer;
begin
  select * into slot_record
  from public.appointment_slots
  where id = new.slot_id
  for update;

  if not found or not slot_record.is_available or slot_record.appointment_date < current_date then
    raise exception 'Appointment slot is not available';
  end if;

  select count(*) into active_count
  from public.appointments
  where slot_id = new.slot_id
    and status not in ('cancelled', 'no_show');

  if active_count >= slot_record.capacity then
    raise exception 'Appointment slot is full';
  end if;

  new.appointment_date = slot_record.appointment_date;
  new.time_slot = to_char(slot_record.start_time, 'HH24:MI') || ' - ' || to_char(slot_record.end_time, 'HH24:MI');
  return new;
end;
$$;

create trigger prevent_appointment_overbooking_before_insert
before insert on public.appointments
for each row execute function public.prevent_appointment_overbooking();

create or replace view public.available_appointment_slots as
select
  s.id,
  s.appointment_date,
  to_char(s.start_time, 'HH24:MI') as start_time,
  to_char(s.end_time, 'HH24:MI') as end_time,
  s.capacity,
  s.is_available,
  count(a.id)::integer as booked_count,
  s.created_at,
  s.updated_at
from public.appointment_slots s
left join public.appointments a on a.slot_id = s.id and a.status not in ('cancelled', 'no_show')
where s.is_available = true and s.appointment_date >= current_date
group by s.id;

create or replace function public.book_eye_test_appointment(
  p_slot_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_notes text
)
returns public.appointments
language plpgsql
security definer
set search_path = public
as $$
declare
  created public.appointments;
begin
  insert into public.appointments (slot_id, customer_name, customer_phone, customer_email, notes)
  values (p_slot_id, p_customer_name, p_customer_phone, nullif(p_customer_email, ''), nullif(p_notes, ''))
  returning * into created;
  return created;
end;
$$;

create or replace function public.public_track_repair(p_tracking_code text, p_phone_verification text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  ticket public.repair_tickets%rowtype;
  supplied_digits text;
  phone_digits text;
  event_payload jsonb;
begin
  select * into ticket
  from public.repair_tickets
  where tracking_code = upper(trim(p_tracking_code));

  if not found then
    return null;
  end if;

  supplied_digits := regexp_replace(p_phone_verification, '\D', '', 'g');
  phone_digits := regexp_replace(ticket.customer_phone, '\D', '', 'g');

  if supplied_digits <> phone_digits and supplied_digits <> right(phone_digits, 4) then
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id,
    'status', e.status,
    'customerMessage', e.customer_message,
    'createdAt', e.created_at
  ) order by e.created_at), '[]'::jsonb)
  into event_payload
  from public.repair_ticket_events e
  where e.repair_ticket_id = ticket.id;

  return jsonb_build_object(
    'trackingCode', ticket.tracking_code,
    'deviceName', ticket.device_name,
    'status', ticket.status,
    'customerNotes', ticket.customer_notes,
    'expectedCompletionDate', ticket.expected_completion_date,
    'updatedAt', ticket.updated_at,
    'events', event_payload
  );
end;
$$;

create or replace function public.update_repair_status(
  p_ticket_id uuid,
  p_status public.repair_status,
  p_customer_message text,
  p_internal_message text
)
returns public.repair_tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  updated public.repair_tickets;
begin
  if not public.has_role(array['staff', 'admin']::public.user_role[]) then
    raise exception 'Not authorised';
  end if;

  update public.repair_tickets
  set status = p_status,
      delivered_at = case when p_status = 'delivered' then now() else delivered_at end
  where id = p_ticket_id
  returning * into updated;

  if not found then
    raise exception 'Repair ticket not found';
  end if;

  insert into public.repair_ticket_events (repair_ticket_id, status, customer_message, internal_message, created_by)
  values (p_ticket_id, p_status, p_customer_message, p_internal_message, auth.uid());

  return updated;
end;
$$;

create or replace function public.create_order_with_items(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  created_order public.orders;
  item jsonb;
  created_item public.order_items;
  prescription jsonb;
begin
  insert into public.orders (
    customer_name, customer_phone, customer_email, fulfilment_preference, delivery_address,
    subtotal, total, payment_method, status, notes, user_id
  )
  values (
    payload #>> '{order,customerName}',
    payload #>> '{order,customerPhone}',
    nullif(payload #>> '{order,customerEmail}', ''),
    (payload #>> '{order,fulfilmentPreference}')::public.fulfilment_preference,
    nullif(payload #>> '{order,deliveryAddress}', ''),
    (payload #>> '{order,subtotal}')::numeric,
    (payload #>> '{order,total}')::numeric,
    (payload #>> '{order,paymentMethod}')::public.payment_method,
    'pending',
    nullif(payload #>> '{order,notes}', ''),
    auth.uid()
  )
  returning * into created_order;

  for item in select * from jsonb_array_elements(payload -> 'items') loop
    insert into public.order_items (
      order_id, product_id, product_variant_id, product_name_snapshot, variant_name_snapshot,
      unit_price_snapshot, quantity, line_total
    )
    values (
      created_order.id,
      nullif(item ->> 'productId', '')::uuid,
      nullif(item ->> 'productVariantId', '')::uuid,
      item ->> 'productNameSnapshot',
      nullif(item ->> 'variantNameSnapshot', ''),
      (item ->> 'unitPriceSnapshot')::numeric,
      (item ->> 'quantity')::integer,
      (item ->> 'lineTotal')::numeric
    )
    returning * into created_item;

    prescription := item -> 'prescription';
    if prescription is not null and prescription ->> 'inputMethod' is not null and prescription ->> 'inputMethod' <> 'none' then
      insert into public.optical_prescriptions (
        order_item_id, right_sph, right_cyl, right_axis, left_sph, left_cyl, left_axis, pd,
        prescription_storage_path, input_method
      )
      values (
        created_item.id,
        nullif(prescription ->> 'rightSph', '')::numeric,
        nullif(prescription ->> 'rightCyl', '')::numeric,
        nullif(prescription ->> 'rightAxis', '')::integer,
        nullif(prescription ->> 'leftSph', '')::numeric,
        nullif(prescription ->> 'leftCyl', '')::numeric,
        nullif(prescription ->> 'leftAxis', '')::integer,
        nullif(prescription ->> 'pd', '')::numeric,
        nullif(prescription ->> 'prescriptionStoragePath', ''),
        (prescription ->> 'inputMethod')::public.prescription_input_method
      );
    end if;
  end loop;

  return to_jsonb(created_order);
end;
$$;
