create extension if not exists pgcrypto;

create type public.product_category as enum ('gadgets', 'watches', 'clocks', 'sunglasses', 'opticals');
create type public.repair_device_category as enum ('mobile', 'watch', 'clock', 'other');
create type public.repair_status as enum ('received', 'diagnosing', 'waiting_parts', 'repair_in_progress', 'ready', 'delivered', 'cancelled');
create type public.appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
create type public.order_status as enum ('pending', 'confirmed', 'processing', 'ready', 'completed', 'cancelled');
create type public.payment_method as enum ('pay_in_store', 'cash_on_delivery', 'enquiry');
create type public.user_role as enum ('customer', 'staff', 'admin');
create type public.prescription_input_method as enum ('manual', 'image_upload', 'provide_later', 'eye_test_appointment', 'none');
create type public.fulfilment_preference as enum ('pickup', 'delivery');
