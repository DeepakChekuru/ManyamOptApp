"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/staff";
import { updateOrderStatus } from "@/lib/repositories/orders";
import type { OrderStatus } from "@/lib/types/order";

export async function updateOrderStatusAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await updateOrderStatus(String(formData.get("orderId") ?? ""), String(formData.get("status") ?? "pending") as OrderStatus);
    revalidatePath("/admin/orders");
    return "Order status updated.";
  } catch (error) {
    console.error("order_status_update_failed", error);
    return "Unable to update order.";
  }
}
