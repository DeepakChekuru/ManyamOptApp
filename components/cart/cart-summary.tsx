"use client";

import Link from "next/link";
import { buttonStyles, Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/components/cart/cart-provider";
import { formatCurrency } from "@/lib/utils/currency";

export function CartSummary({ checkout = true }: { checkout?: boolean }) {
  const { subtotal, itemCount, clearCart } = useCart();

  return (
    <Card>
      <CardContent>
        <h2 className="text-lg font-semibold">Order summary</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Items</span>
            <span>{itemCount}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <p className="text-xs text-[var(--muted-foreground)]">
            Final availability and totals are revalidated by the server at checkout.
          </p>
        </div>
        {checkout ? (
          <Link href="/checkout" className={buttonStyles({ className: "mt-5 w-full" })}>Checkout</Link>
        ) : null}
        {itemCount > 0 ? (
          <Button variant="ghost" className="mt-2 w-full" onClick={clearCart}>Clear cart</Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
