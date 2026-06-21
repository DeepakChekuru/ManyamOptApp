import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireCustomer } from "@/lib/auth/customer";
import { getCustomerOrders } from "@/lib/repositories/orders";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/dates";
import { formatOrderStatus } from "@/lib/utils/order-format";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Customer order history and status."
};

export const dynamic = "force-dynamic";

export default async function CustomerOrdersPage() {
  const customer = await requireCustomer("/account/orders");
  const orders = await getCustomerOrders(customer);

  return (
    <div className="page-container py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My orders</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">Track store confirmation, processing and pickup or delivery status.</p>
        </div>
        <Link href="/account" className={buttonStyles({ variant: "secondary", size: "sm" })}>Account</Link>
      </div>

      <div className="mt-6 grid gap-3">
        {orders.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-sm text-[var(--muted-foreground)]">No saved customer orders yet. Sign in before checkout to save the next one here.</p>
              <Link href="/shop/clocks" className={buttonStyles({ className: "mt-4" })}>Browse products</Link>
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => (
            <Card key={order.id}>
              <CardContent>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/account/orders/${order.id}`} className="font-semibold text-[var(--primary)]">{order.orderNumber}</Link>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <Badge>{formatOrderStatus(order.status)}</Badge>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">{formatCurrency(order.total)}</p>
                  <p className="text-sm text-[var(--muted-foreground)]">{order.items.length} item{order.items.length === 1 ? "" : "s"}</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
