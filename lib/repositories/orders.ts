import { InsufficientStockError } from "@/lib/errors";
import { getCurrentCustomer, requireCustomer, type CustomerSession } from "@/lib/auth/customer";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CartItemInput, CartLine, CheckoutInput, Order, OrderCreationResult, OrderItem } from "@/lib/types/order";
import { getProductById } from "@/lib/repositories/products";
import { checkoutSchema } from "@/lib/validations/order";
import { addMoney, getVariantPrice, multiplyMoney } from "@/lib/utils/currency";

type SupabaseClientLike = Awaited<ReturnType<typeof createSupabaseServerClient>> | ReturnType<typeof createSupabaseAdminClient>;

async function assertPrivilegedMutation() {
  const { requireStaff } = await import("@/lib/auth/staff");
  await requireStaff();
}

type OrderItemRow = {
  id: string;
  order_id?: string;
  product_id: string;
  product_variant_id?: string | null;
  product_name_snapshot: string;
  variant_name_snapshot?: string | null;
  unit_price_snapshot: string;
  quantity: number;
  line_total: string;
};

type OrderRow = {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  fulfilment_preference: Order["fulfilmentPreference"];
  delivery_address?: string | null;
  subtotal: string;
  total: string;
  payment_method: Order["paymentMethod"];
  status: Order["status"];
  notes?: string | null;
  order_items?: OrderItemRow[];
  created_at: string;
  updated_at: string;
};

function mapOrder(row: OrderRow, orderItems = row.order_items ?? []): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id ?? undefined,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email ?? undefined,
    fulfilmentPreference: row.fulfilment_preference,
    deliveryAddress: row.delivery_address ?? undefined,
    subtotal: row.subtotal,
    total: row.total,
    paymentMethod: row.payment_method,
    status: row.status,
    notes: row.notes ?? undefined,
    items: orderItems.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productVariantId: item.product_variant_id ?? undefined,
      productNameSnapshot: item.product_name_snapshot,
      variantNameSnapshot: item.variant_name_snapshot ?? undefined,
      unitPriceSnapshot: item.unit_price_snapshot,
      quantity: item.quantity,
      lineTotal: item.line_total
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

async function loadOrderItemsByOrderId(supabase: SupabaseClientLike, orderIds: string[]) {
  const itemsByOrderId = new Map<string, OrderItemRow[]>();
  if (orderIds.length === 0) return itemsByOrderId;

  const { data, error } = await supabase.from("order_items").select("*").in("order_id", orderIds).order("created_at", { ascending: true });
  if (error) {
    console.error("order_items_query_failed", { code: error.code });
    throw new Error("Unable to load order items.");
  }

  for (const item of (data ?? []) as OrderItemRow[]) {
    if (!item.order_id) continue;
    const existing = itemsByOrderId.get(item.order_id) ?? [];
    existing.push(item);
    itemsByOrderId.set(item.order_id, existing);
  }

  return itemsByOrderId;
}

export async function resolveCartLines(items: CartItemInput[]): Promise<CartLine[]> {
  const lines = await Promise.all(
    items.map(async (item) => {
      const product = await getProductById(item.productId);
      if (!product || !product.isActive) {
        throw new Error("One of the selected products is no longer available.");
      }

      const variant = item.variantId ? product.variants.find((candidate) => candidate.id === item.variantId && candidate.isActive) : undefined;
      if (product.variants.length > 0 && !variant) {
        throw new Error(`Choose a valid variant for ${product.name}.`);
      }

      const stockCount = variant ? variant.stockCount : product.stockCount;
      if (stockCount < item.quantity) {
        throw new InsufficientStockError(`${product.name} does not have enough stock.`);
      }

      return {
        key: `${product.id}:${variant?.id ?? "base"}:${item.prescription?.inputMethod ?? "none"}`,
        productId: product.id,
        variantId: variant?.id,
        quantity: item.quantity,
        prescription: item.prescription,
        productName: product.name,
        brand: product.brand,
        category: product.category,
        imageUrl: product.imageUrl,
        variantName: variant?.variantName,
        unitPrice: getVariantPrice(product.basePrice, variant?.priceModifier),
        stockCount
      };
    })
  );

  return lines;
}

export async function recalculateOrderTotals(items: CartItemInput[]) {
  const lines = await resolveCartLines(items);
  const lineTotals = lines.map((line) => multiplyMoney(line.unitPrice, line.quantity));
  return {
    lines,
    subtotal: addMoney(...lineTotals),
    total: addMoney(...lineTotals)
  };
}

function buildOrderItems(lines: CartLine[]): OrderItem[] {
  return lines.map((line, index) => ({
    id: `order-item-${Date.now()}-${index}`,
    productId: line.productId,
    productVariantId: line.variantId,
    productNameSnapshot: line.productName,
    variantNameSnapshot: line.variantName,
    unitPriceSnapshot: line.unitPrice,
    quantity: line.quantity,
    lineTotal: multiplyMoney(line.unitPrice, line.quantity),
    prescription: line.prescription
  }));
}

export async function createOrder(input: CheckoutInput): Promise<OrderCreationResult> {
  const parsed = checkoutSchema.parse(input);
  const { lines, subtotal, total } = await recalculateOrderTotals(parsed.items);
  const customer = await getCurrentCustomer();
  const order: Partial<Order> = {
    userId: customer?.userId,
    customerName: parsed.customerName,
    customerPhone: parsed.customerPhone,
    customerEmail: parsed.customerEmail || customer?.email || undefined,
    fulfilmentPreference: parsed.fulfilmentPreference,
    deliveryAddress: parsed.deliveryAddress,
    subtotal,
    total,
    paymentMethod: parsed.paymentMethod,
    status: "pending",
    notes: parsed.notes,
    items: buildOrderItems(lines)
  };

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.rpc("create_order_with_items", {
    payload: {
      order,
      items: order.items
    }
  });

  if (error) {
    console.error("order_create_failed", { code: error.code });
    throw new Error(error.message.toLowerCase().includes("stock") ? "One of the selected products does not have enough stock." : "Unable to create order.");
  }

  const row = data as OrderRow;
  const itemsByOrderId = await loadOrderItemsByOrderId(supabase, [row.id]);
  return {
    order: mapOrder(row, itemsByOrderId.get(row.id) ?? []),
    message: "Order request created."
  };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = createSupabaseAdminClient();
  const query = supabase.from("orders").select("*");
  const { data, error } = isUuid(id) ? await query.eq("id", id).maybeSingle() : await query.eq("order_number", id).maybeSingle();
  if (error) throw new Error("Unable to load order.");
  if (!data) return null;

  const row = data as OrderRow;
  const itemsByOrderId = await loadOrderItemsByOrderId(supabase, [row.id]);
  return mapOrder(row, itemsByOrderId.get(row.id) ?? []);
}

export async function getOrders(): Promise<Order[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load orders.");
  const rows = (data ?? []) as OrderRow[];
  const itemsByOrderId = await loadOrderItemsByOrderId(supabase, rows.map((row) => row.id));
  return rows.map((row) => mapOrder(row, itemsByOrderId.get(row.id) ?? []));
}

export async function getCustomerOrders(customer?: CustomerSession): Promise<Order[]> {
  const activeCustomer = customer ?? (await requireCustomer("/account/orders"));
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("orders").select("*").eq("user_id", activeCustomer.userId).order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load your orders.");

  const rows = (data ?? []) as OrderRow[];
  const itemsByOrderId = await loadOrderItemsByOrderId(supabase, rows.map((row) => row.id));
  return rows.map((row) => mapOrder(row, itemsByOrderId.get(row.id) ?? []));
}

export async function getCustomerOrderById(id: string, customer?: CustomerSession): Promise<Order | null> {
  const activeCustomer = customer ?? (await requireCustomer(`/account/orders/${id}`));
  const supabase = await createSupabaseServerClient();
  const query = supabase.from("orders").select("*").eq("user_id", activeCustomer.userId);
  const { data, error } = isUuid(id) ? await query.eq("id", id).maybeSingle() : await query.eq("order_number", id).maybeSingle();
  if (error) throw new Error("Unable to load your order.");
  if (!data) return null;

  const row = data as OrderRow;
  const itemsByOrderId = await loadOrderItemsByOrderId(supabase, [row.id]);
  return mapOrder(row, itemsByOrderId.get(row.id) ?? []);
}

export async function updateOrderStatus(orderId: string, status: Order["status"]): Promise<void> {
  await assertPrivilegedMutation();

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  if (error) throw new Error("Unable to update order status.");
}
