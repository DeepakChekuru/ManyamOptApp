"use client";

import { FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RepairTimeline } from "@/components/repairs/repair-timeline";
import type { PublicRepairStatus } from "@/lib/types/repair";

export function RepairSearchForm() {
  const [repair, setRepair] = useState<PublicRepairStatus | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setRepair(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const response = await fetch("/api/repairs/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          trackingCode: String(formData.get("trackingCode") ?? ""),
          phoneVerification: String(formData.get("phoneVerification") ?? "")
        })
      });

      const body = (await response.json()) as { repair?: PublicRepairStatus; message?: string };
      if (!response.ok || !body.repair) {
        setMessage(body.message ?? "We could not find a repair matching those details.");
        return;
      }
      setRepair(body.repair);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
        <label className="text-sm font-medium">
          Tracking code
          <Input className="mt-1 uppercase" name="trackingCode" required placeholder="MNY-R1001" />
        </label>
        <label className="text-sm font-medium">
          Phone number or last four digits
          <Input className="mt-1" name="phoneVerification" required inputMode="tel" placeholder="3210" />
        </label>
        <Button type="submit" className="w-full" disabled={isPending}>{isPending ? "Checking..." : "Track repair"}</Button>
        {message ? <p className="text-sm text-[var(--danger)]" role="alert">{message}</p> : null}
      </form>
      <div>
        {repair ? (
          <RepairTimeline repair={repair} />
        ) : (
          <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted-foreground)]">
            Enter your tracking code plus phone verification to view customer-visible repair updates.
          </div>
        )}
      </div>
    </div>
  );
}
