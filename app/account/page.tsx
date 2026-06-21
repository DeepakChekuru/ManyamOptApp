import type { Metadata } from "next";
import Link from "next/link";
import { CustomerSignOutButton } from "@/components/auth/customer-sign-out-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireCustomer } from "@/lib/auth/customer";
import { getCustomerOrders } from "@/lib/repositories/orders";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/dates";
import { formatOrderStatus } from "@/lib/utils/order-format";

export const metadata: Metadata = {
  title: "My Account",
  description: "Customer account dashboard."
};

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const customer = await requireCustomer("/account");
  const orders = await getCustomerOrders(customer);
  const activeOrders = orders.filter((order) => order.status !== "completed" && order.status !== "cancelled").length;
  const latestOrder = orders[0];

  return (
    <div className="page-container py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--primary)]">Customer account</p>
          <h1 className="mt-1 text-3xl font-semibold">Welcome{customer.fullName ? `, ${customer.fullName}` : ""}</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">{customer.email ?? "Demo customer"}{customer.phone ? ` | ${customer.phone}` : ""}</p>
        </div>
        <CustomerSignOutButton />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent>
            <p className="text-sm text-[var(--muted-foreground)]">Total orders</p>
            <p className="mt-2 text-3xl font-semibold">{orders.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-[var(--muted-foreground)]">Active orders</p>
            <p className="mt-2 text-3xl font-semibold">{activeOrders}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-[var(--muted-foreground)]">Account mode</p>
            <p className="mt-2 text-lg font-semibold">Supabase Auth</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Recent order</h2>
              <Link href="/account/orders" className={buttonStyles({ variant: "secondary", size: "sm" })}>View all orders</Link>
            </div>
            {latestOrder ? (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/account/orders/${latestOrder.id}`} className="font-semibold text-[var(--primary)]">{latestOrder.orderNumber}</Link>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">{formatDateTime(latestOrder.createdAt)}</p>
                  </div>
                  <Badge>{formatOrderStatus(latestOrder.status)}</Badge>
                </div>
                <p className="font-semibold">{formatCurrency(latestOrder.total)}</p>
                <p className="text-sm text-[var(--muted-foreground)]">{latestOrder.items.length} item{latestOrder.items.length === 1 ? "" : "s"}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[var(--muted-foreground)]">No orders yet. Sign in before checkout and your new requests will appear here.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <h2 className="text-xl font-semibold">Next steps</h2>
            <div className="mt-4 grid gap-3">
              <Link href="/cart" className={buttonStyles({ variant: "secondary" })}>Review cart</Link>
              <Link href="/checkout" className={buttonStyles()}>Go to checkout</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
