grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.profiles,
  public.products,
  public.product_images,
  public.product_variants,
  public.orders,
  public.order_items,
  public.optical_prescriptions,
  public.repair_tickets,
  public.repair_ticket_events,
  public.appointment_slots,
  public.appointments
to service_role;

grant select on table public.available_appointment_slots to service_role;

grant usage, select, update on all sequences in schema public to service_role;
