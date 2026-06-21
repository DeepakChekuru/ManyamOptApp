"use client";

import { useActionState } from "react";
import { updateOrderStatusAction } from "@/app/admin/orders/actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { Order, OrderStatus } from "@/lib/types/order";

export function OrderStatusForm({ order }: { order: Order }) {
  const [message, action, pending] = useActionState(updateOrderStatusAction, "");
  return (
    <form action={action} className="mt-3 flex flex-wrap items-end gap-2">
      <input type="hidden" name="orderId" value={order.id} />
      <Select name="status" defaultValue={order.status} className="w-44">
        {(["pending", "confirmed", "processing", "ready", "completed", "cancelled"] satisfies OrderStatus[]).map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </Select>
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>Update status</Button>
      {message ? <span className="text-xs text-[var(--muted-foreground)]">{message}</span> : null}
    </form>
  );
}
