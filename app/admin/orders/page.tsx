import { OrderStatusForm } from "@/components/admin/order-status-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getOrders } from "@/lib/repositories/orders";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/dates";

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Order management</h1>
      <div className="mt-6 grid gap-3">
        {orders.length === 0 ? (
          <Card><CardContent><p className="text-sm text-[var(--muted-foreground)]">No orders are available.</p></CardContent></Card>
        ) : orders.map((order) => (
          <Card key={order.id}>
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{order.orderNumber}</h2>
                  <p className="text-sm text-[var(--muted-foreground)]">{order.customerName} - {formatDateTime(order.createdAt)}</p>
                </div>
                <Badge>{order.status}</Badge>
              </div>
              <p className="mt-3 font-semibold">{formatCurrency(order.total)}</p>
              <ul className="mt-3 space-y-1 text-sm text-[var(--muted-foreground)]">
                {order.items.map((item) => (
                  <li key={item.id}>{item.quantity} x {item.productNameSnapshot} at {formatCurrency(item.unitPriceSnapshot)}</li>
                ))}
              </ul>
              <OrderStatusForm order={order} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
