import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireCustomer } from "@/lib/auth/customer";
import { getCustomerOrderById } from "@/lib/repositories/orders";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/dates";
import { formatFulfilmentPreference, formatOrderStatus, formatPaymentMethod } from "@/lib/utils/order-format";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Order Details",
  description: "Customer order details and status."
};

export const dynamic = "force-dynamic";

export default async function CustomerOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const customer = await requireCustomer(`/account/orders/${id}`);
  const order = await getCustomerOrderById(id, customer);

  if (!order) {
    notFound();
  }

  return (
    <div className="page-container py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/account/orders" className="text-sm font-medium text-[var(--primary)]">Back to my orders</Link>
          <h1 className="mt-2 text-3xl font-semibold">{order.orderNumber}</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <Badge>{formatOrderStatus(order.status)}</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardContent>
            <h2 className="text-xl font-semibold">Items</h2>
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {order.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium">{item.productNameSnapshot}</p>
                    {item.variantNameSnapshot ? <p className="text-sm text-[var(--muted-foreground)]">{item.variantNameSnapshot}</p> : null}
                    <p className="text-sm text-[var(--muted-foreground)]">Qty {item.quantity} x {formatCurrency(item.unitPriceSnapshot)}</p>
                  </div>
                  <p className="font-semibold">{formatCurrency(item.lineTotal)}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardContent>
              <h2 className="text-xl font-semibold">Summary</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-[var(--muted-foreground)]">Subtotal</dt><dd>{formatCurrency(order.subtotal)}</dd></div>
                <div className="flex justify-between gap-3 font-semibold"><dt>Total</dt><dd>{formatCurrency(order.total)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[var(--muted-foreground)]">Payment</dt><dd>{formatPaymentMethod(order.paymentMethod)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[var(--muted-foreground)]">Fulfilment</dt><dd>{formatFulfilmentPreference(order.fulfilmentPreference)}</dd></div>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h2 className="text-xl font-semibold">Customer</h2>
              <div className="mt-4 space-y-2 text-sm text-[var(--muted-foreground)]">
                <p>{order.customerName}</p>
                <p>{order.customerPhone}</p>
                {order.customerEmail ? <p>{order.customerEmail}</p> : null}
                {order.deliveryAddress ? <p>{order.deliveryAddress}</p> : null}
              </div>
              <Link href="/checkout" className={buttonStyles({ className: "mt-5 w-full" })}>Place another order</Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
