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
    coalesce(nullif(payload #>> '{order,userId}', '')::uuid, auth.uid())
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
