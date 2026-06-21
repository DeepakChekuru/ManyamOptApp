-- Corrective hardening migration. Do not edit already-applied migrations.

revoke all on public.profiles from anon;
revoke all on public.orders from anon;
revoke all on public.order_items from anon;
revoke all on public.optical_prescriptions from anon;
revoke all on public.repair_tickets from anon;
revoke all on public.repair_ticket_events from anon;
revoke all on public.appointments from anon;

grant select on public.products to anon, authenticated;
grant select on public.product_images to anon, authenticated;
grant select on public.product_variants to anon, authenticated;
grant select on public.appointment_slots to anon, authenticated;
grant select on public.available_appointment_slots to anon, authenticated;

revoke execute on function public.public_track_repair(text, text) from public, anon, authenticated;
revoke execute on function public.book_eye_test_appointment(uuid, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.create_order_with_items(jsonb) from public, anon, authenticated;
revoke execute on function public.update_repair_status(uuid, public.repair_status, text, text) from public, anon, authenticated;

grant execute on function public.public_track_repair(text, text) to service_role;
grant execute on function public.book_eye_test_appointment(uuid, text, text, text, text) to service_role;
grant execute on function public.create_order_with_items(jsonb) to service_role;
grant execute on function public.update_repair_status(uuid, public.repair_status, text, text) to service_role;

drop policy if exists "trusted clients write prescription files" on storage.objects;

create policy "staff writes prescription files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'prescriptions' and public.has_role(array['staff', 'admin']::public.user_role[]));

create or replace function public.create_repair_ticket_with_event(
  p_tracking_code text,
  p_customer_name text,
  p_customer_phone text,
  p_device_category public.repair_device_category,
  p_device_name text,
  p_serial_number text,
  p_issue_description text,
  p_estimated_cost numeric,
  p_expected_completion_date date,
  p_customer_message text
)
returns public.repair_tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  created public.repair_tickets;
begin
  if not public.has_role(array['staff', 'admin']::public.user_role[]) then
    raise exception 'Not authorised';
  end if;

  insert into public.repair_tickets (
    tracking_code,
    customer_name,
    customer_phone,
    device_category,
    device_name,
    serial_number,
    issue_description,
    status,
    estimated_cost,
    expected_completion_date
  )
  values (
    upper(p_tracking_code),
    p_customer_name,
    p_customer_phone,
    p_device_category,
    p_device_name,
    nullif(p_serial_number, ''),
    p_issue_description,
    'received',
    p_estimated_cost,
    p_expected_completion_date
  )
  returning * into created;

  insert into public.repair_ticket_events (
    repair_ticket_id,
    status,
    customer_message,
    created_by
  )
  values (
    created.id,
    'received',
    p_customer_message,
    auth.uid()
  );

  return created;
end;
$$;

revoke execute on function public.create_repair_ticket_with_event(
  text, text, text, public.repair_device_category, text, text, text, numeric, date, text
) from public, anon, authenticated;
grant execute on function public.create_repair_ticket_with_event(
  text, text, text, public.repair_device_category, text, text, text, numeric, date, text
) to service_role;

comment on function public.create_repair_ticket_with_event is 'Trusted server/admin operation that creates a repair ticket and its initial customer-visible event in one transaction.';
