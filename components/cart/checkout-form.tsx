"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { submitCheckout } from "@/app/(storefront)/checkout/actions";
import { useCart } from "@/components/cart/cart-provider";
import { CartSummary } from "@/components/cart/cart-summary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { FulfilmentPreference, PaymentMethod } from "@/lib/types/order";

type CheckoutCustomer = {
  fullName?: string;
  phone?: string;
  email?: string;
};

type CheckoutFormProps = {
  customer?: CheckoutCustomer | null;
};

export function CheckoutForm({ customer }: CheckoutFormProps) {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [fulfilmentPreference, setFulfilmentPreference] = useState<FulfilmentPreference>("pickup");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pay_in_store");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await submitCheckout({
        customerName: String(formData.get("customerName") ?? ""),
        customerPhone: String(formData.get("customerPhone") ?? ""),
        customerEmail: String(formData.get("customerEmail") ?? ""),
        fulfilmentPreference,
        deliveryAddress: String(formData.get("deliveryAddress") ?? ""),
        paymentMethod,
        notes: String(formData.get("notes") ?? ""),
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          prescription: item.prescription
        }))
      });

      if (result.ok) {
        clearCart();
        router.push(`/order/success/${result.orderId}`);
      } else {
        setMessage(result.message);
      }
    });
  }

  if (items.length === 0) {
    return <p className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">Your cart is empty.</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
        {customer ? (
          <p className="rounded-md border border-[var(--border)] bg-[var(--muted)] p-3 text-sm text-[var(--muted-foreground)]">
            Signed in as {customer.fullName || customer.email}. This order will appear in your account history.
          </p>
        ) : (
          <p className="rounded-md border border-[var(--border)] bg-[var(--muted)] p-3 text-sm text-[var(--muted-foreground)]">
            Guest checkout is available. <Link className="font-medium text-[var(--primary)]" href="/account/login?next=/checkout">Sign in</Link> to save this order to your account.
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Customer name
            <Input className="mt-1" name="customerName" required minLength={2} defaultValue={customer?.fullName ?? ""} />
          </label>
          <label className="text-sm font-medium">
            Phone number
            <Input className="mt-1" name="customerPhone" required inputMode="tel" placeholder="+91..." defaultValue={customer?.phone ?? ""} />
          </label>
          <label className="text-sm font-medium md:col-span-2">
            Email optional
            <Input className="mt-1" name="customerEmail" type="email" defaultValue={customer?.email ?? ""} />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Fulfilment
            <Select className="mt-1" value={fulfilmentPreference} onChange={(event) => setFulfilmentPreference(event.target.value as FulfilmentPreference)}>
              <option value="pickup">Pickup from store</option>
              <option value="delivery">Delivery</option>
            </Select>
          </label>
          <label className="text-sm font-medium">
            Payment method
            <Select className="mt-1" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}>
              <option value="pay_in_store">Pay in store</option>
              <option value="cash_on_delivery">Cash on delivery</option>
              <option value="enquiry">Order enquiry/request</option>
            </Select>
          </label>
        </div>
        {fulfilmentPreference === "delivery" ? (
          <label className="text-sm font-medium">
            Delivery address
            <Textarea className="mt-1" name="deliveryAddress" required />
          </label>
        ) : null}
        <label className="text-sm font-medium">
          Order notes optional
          <Textarea className="mt-1" name="notes" />
        </label>
        {message ? <p className="text-sm text-[var(--danger)]" role="alert">{message}</p> : null}
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? "Creating order..." : "Create order request"}
        </Button>
      </form>
      <CartSummary checkout={false} />
    </div>
  );
}
