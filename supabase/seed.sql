insert into public.products (id, slug, sku, name, description, category, brand, base_price, image_url, stock_count, featured, metadata)
values
  ('00000000-0000-0000-0000-000000000101', 'phone-pro-128', 'MOB-PRO-128', 'Astra Phone Pro', 'Dependable smartphone with practical storage options.', 'gadgets', 'Astra', 18999.00, '/placeholders/gadgets.svg', 0, true, '{"ram":"8GB"}'),
  ('00000000-0000-0000-0000-000000000102', 'fast-charge-kit', 'ACC-CHG-33W', '33W Fast Charge Kit', 'Wall charger and cable kit for USB-C devices.', 'gadgets', 'VoltPlus', 1299.00, '/placeholders/gadgets.svg', 16, true, '{}'),
  ('00000000-0000-0000-0000-000000000201', 'classic-steel-watch', 'WAT-CLS-STL', 'Classic Steel Watch', 'Minimal analogue watch with stainless-steel strap.', 'watches', 'Chrona', 2499.00, '/placeholders/watches.svg', 7, true, '{}'),
  ('00000000-0000-0000-0000-000000000301', 'silent-round-clock', 'CLK-SIL-RND', 'Silent Round Wall Clock', 'Quiet sweep wall clock with large numerals.', 'clocks', 'HomeTick', 999.00, '/placeholders/clocks.svg', 9, true, '{}'),
  ('00000000-0000-0000-0000-000000000401', 'aviator-sunglasses', 'SUN-AVI-BRN', 'Aviator Sunglasses', 'Classic aviator frame with UV-protection lenses.', 'sunglasses', 'SunCraft', 1299.00, '/placeholders/sunglasses.svg', 10, true, '{}'),
  ('00000000-0000-0000-0000-000000000501', 'daily-comfort-frame', 'OPT-COMF-BLK', 'Daily Comfort Frame', 'Lightweight eyeglass frame for prescription lens fitting.', 'opticals', 'Manyam Select', 1399.00, '/placeholders/opticals.svg', 0, true, '{}');

insert into public.product_images (product_id, storage_path, alt_text, sort_order)
select id, replace(image_url, '/placeholders/', 'product-images/'), name || ' image', 1 from public.products;

insert into public.product_variants (product_id, variant_name, sku, attributes, price_modifier, stock_count)
values
  ('00000000-0000-0000-0000-000000000101', '128GB / Black', 'MOB-PRO-128-BLK', '{"storage":"128GB","color":"Black"}', 0.00, 5),
  ('00000000-0000-0000-0000-000000000101', '256GB / Blue', 'MOB-PRO-256-BLU', '{"storage":"256GB","color":"Blue"}', 3000.00, 2),
  ('00000000-0000-0000-0000-000000000501', 'Black', 'OPT-COMF-BLK-V', '{"color":"Black"}', 0.00, 4),
  ('00000000-0000-0000-0000-000000000501', 'Brown', 'OPT-COMF-BRN', '{"color":"Brown"}', 100.00, 4);

insert into public.repair_tickets (id, tracking_code, customer_name, customer_phone, device_category, device_name, issue_description, status, estimated_cost, expected_completion_date, customer_notes)
values
  ('10000000-0000-0000-0000-000000000001', 'MNY-R1001', 'Sample Customer', '+919876543210', 'mobile', 'Astra Phone Pro', 'Screen replacement requested.', 'repair_in_progress', 3200.00, current_date + 2, 'Repair is progressing after parts confirmation.'),
  ('10000000-0000-0000-0000-000000000002', 'MNY-R1002', 'Sample Customer Two', '+919999991234', 'watch', 'Classic Steel Watch', 'Battery replacement.', 'ready', 450.00, current_date + 1, 'Ready for pickup.'),
  ('10000000-0000-0000-0000-000000000003', 'MNY-R1003', 'Sample Customer Three', '+918888887777', 'clock', 'Wood Frame Wall Clock', 'Movement replacement.', 'waiting_parts', 650.00, current_date + 5, 'Waiting for compatible movement.');

insert into public.repair_ticket_events (repair_ticket_id, status, customer_message, created_at)
values
  ('10000000-0000-0000-0000-000000000001', 'received', 'Your mobile phone has been received for service.', now() - interval '2 days'),
  ('10000000-0000-0000-0000-000000000001', 'diagnosing', 'The issue has been inspected by the service team.', now() - interval '1 day'),
  ('10000000-0000-0000-0000-000000000001', 'repair_in_progress', 'Repair work is now in progress.', now()),
  ('10000000-0000-0000-0000-000000000002', 'received', 'Your watch has been received for service.', now() - interval '4 days'),
  ('10000000-0000-0000-0000-000000000002', 'ready', 'Your watch is ready for pickup.', now() - interval '1 day'),
  ('10000000-0000-0000-0000-000000000003', 'received', 'Your wall clock has been received for service.', now() - interval '3 days'),
  ('10000000-0000-0000-0000-000000000003', 'waiting_parts', 'The repair is waiting for a suitable replacement part.', now());

insert into public.appointment_slots (appointment_date, start_time, end_time, capacity)
values
  (current_date + 1, '10:00', '10:30', 2),
  (current_date + 1, '11:00', '11:30', 2),
  (current_date + 2, '16:00', '16:30', 1),
  (current_date + 3, '10:30', '11:00', 2),
  (current_date + 4, '17:00', '17:30', 2);
