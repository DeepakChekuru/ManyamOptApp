"use client";

import Link from "next/link";
import { CartItem } from "@/components/cart/cart-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonStyles } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";

export function CartPageClient() {
  const { items } = useCart();

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add products from the shop before checkout."
        action={<Link href="/shop/gadgets" className={buttonStyles()}>Start shopping</Link>}
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        {items.map((item) => (
          <CartItem key={item.key} item={item} />
        ))}
      </div>
      <CartSummary />
    </div>
  );
}
