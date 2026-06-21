"use server";

import { createOrder } from "@/lib/services/checkout";
import type { CheckoutInput } from "@/lib/types/order";

export async function submitCheckout(input: CheckoutInput): Promise<{ ok: true; orderId: string } | { ok: false; message: string }> {
  try {
    const result = await createOrder(input);
    return { ok: true, orderId: result.order.id };
  } catch (error) {
    console.error("checkout_failed", error);
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unable to create the order. Please try again."
    };
  }
}
