import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/cart-page-client";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review cart items before checkout."
};

export default function CartPage() {
  return (
    <div className="page-container py-8">
      <h1 className="mb-6 text-3xl font-semibold">Cart</h1>
      <CartPageClient />
    </div>
  );
}
