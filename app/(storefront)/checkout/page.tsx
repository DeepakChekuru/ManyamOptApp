import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/checkout-form";
import { getCurrentCustomer } from "@/lib/auth/customer";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Create an order request with server-side validation."
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const customer = await getCurrentCustomer();

  return (
    <div className="page-container py-8">
      <h1 className="mb-2 text-3xl font-semibold">Checkout</h1>
      <p className="mb-6 text-sm text-[var(--muted-foreground)]">Payment gateway integration is deferred. Choose pay in store, cash on delivery or enquiry.</p>
      <CheckoutForm customer={customer} />
    </div>
  );
}
