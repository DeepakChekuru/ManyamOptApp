"use client";

import { useState, useTransition } from "react";
import { updateRepairTicketStatus } from "@/app/admin/repairs/actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { repairStatuses } from "@/lib/constants/repair-statuses";
import type { RepairStatus } from "@/lib/types/repair";

export function StatusUpdateForm({ ticketId, currentStatus }: { ticketId: string; currentStatus: RepairStatus }) {
  const [status, setStatus] = useState<RepairStatus>(currentStatus);
  const [customerMessage, setCustomerMessage] = useState("");
  const [internalMessage, setInternalMessage] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    startTransition(async () => {
      const result = await updateRepairTicketStatus({ ticketId, status, customerMessage, internalMessage });
      setMessage(result.message);
      if (result.ok) {
        setCustomerMessage("");
        setInternalMessage("");
      }
    });
  }

  return (
    <div className="space-y-2">
      <Select value={status} onChange={(event) => setStatus(event.target.value as RepairStatus)}>
        {repairStatuses.map((item) => (
          <option key={item.value} value={item.value}>{item.label}</option>
        ))}
      </Select>
      <Textarea value={customerMessage} onChange={(event) => setCustomerMessage(event.target.value)} placeholder="Customer-visible update" />
      <Textarea value={internalMessage} onChange={(event) => setInternalMessage(event.target.value)} placeholder="Internal note optional" />
      <Button onClick={submit} disabled={isPending || customerMessage.length < 4}>{isPending ? "Updating..." : "Update status"}</Button>
      {message ? <p className="text-xs text-[var(--muted-foreground)]">{message}</p> : null}
    </div>
  );
}
