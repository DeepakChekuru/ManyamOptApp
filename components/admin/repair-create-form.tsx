"use client";

import { useActionState } from "react";
import { createRepairTicketAction } from "@/app/admin/repairs/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function RepairCreateForm() {
  const [message, action, pending] = useActionState(createRepairTicketAction, "");

  return (
    <form action={action} className="mt-6 grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-2">
      <label className="text-sm font-medium">Customer name<Input className="mt-1" name="customerName" required /></label>
      <label className="text-sm font-medium">Customer phone<Input className="mt-1" name="customerPhone" required inputMode="tel" /></label>
      <label className="text-sm font-medium">
        Device category
        <Select className="mt-1" name="deviceCategory" defaultValue="mobile">
          <option value="mobile">Mobile</option>
          <option value="watch">Watch</option>
          <option value="clock">Clock</option>
          <option value="other">Other</option>
        </Select>
      </label>
      <label className="text-sm font-medium">Device name<Input className="mt-1" name="deviceName" required /></label>
      <label className="text-sm font-medium">Serial number optional<Input className="mt-1" name="serialNumber" /></label>
      <label className="text-sm font-medium">Estimated cost optional<Input className="mt-1" name="estimatedCost" inputMode="decimal" /></label>
      <label className="text-sm font-medium">Expected completion optional<Input className="mt-1" name="expectedCompletionDate" type="date" /></label>
      <label className="text-sm font-medium md:col-span-2">Issue description<Textarea className="mt-1" name="issueDescription" required /></label>
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>{pending ? "Creating..." : "Create repair ticket"}</Button>
        {message ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}
