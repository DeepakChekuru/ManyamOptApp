import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentCustomer } from "@/lib/auth/customer";
import { getOrderById } from "@/lib/repositories/orders";
import { formatCurrency } from "@/lib/utils/currency";
import { formatPaymentMethod } from "@/lib/utils/order-format";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Order Created",
  description: "Order request confirmation."
};

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }: PageProps) {
  const { id } = await params;
  const [order, customer] = await Promise.all([getOrderById(id), getCurrentCustomer()]);

  return (
    <div className="page-container py-10">
      <Card className="mx-auto max-w-2xl">
        <CardContent>
          <p className="text-sm font-medium text-[var(--primary)]">Order request received</p>
          <h1 className="mt-2 text-3xl font-semibold">{order?.orderNumber ?? "Confirmation pending"}</h1>
          <p className="mt-3 text-[var(--muted-foreground)]">
            The store team will confirm product availability, fulfilment details and payment next steps.
          </p>
          {order ? (
            <div className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><span>Customer</span><span>{order.customerName}</span></div>
              <div className="flex justify-between"><span>Payment method</span><span>{formatPaymentMethod(order.paymentMethod)}</span></div>
              <div className="flex justify-between font-semibold"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-[var(--muted-foreground)]">The order was created, but the confirmation details are temporarily unavailable.</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop/gadgets" className={buttonStyles()}>Continue shopping</Link>
            {customer ? (
              <Link href="/account/orders" className={buttonStyles({ variant: "secondary" })}>View my orders</Link>
            ) : (
              <Link href="/account/login?next=/account/orders" className={buttonStyles({ variant: "secondary" })}>Sign in for order history</Link>
            )}
            <Link href="/track" className={buttonStyles({ variant: "secondary" })}>Track a repair</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
