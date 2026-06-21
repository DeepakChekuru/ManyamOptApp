"use client";

import { useActionState } from "react";
import { createSlotAction, setSlotAvailabilityAction, updateAppointmentStatusAction } from "@/app/admin/appointments/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Appointment, AppointmentSlot, AppointmentStatus } from "@/lib/types/appointment";

export function SlotCreateForm() {
  const [message, action, pending] = useActionState(createSlotAction, "");
  return (
    <form action={action} className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-4">
      <label className="text-sm font-medium">Date<Input className="mt-1" name="appointmentDate" type="date" required /></label>
      <label className="text-sm font-medium">Start<Input className="mt-1" name="startTime" type="time" required /></label>
      <label className="text-sm font-medium">End<Input className="mt-1" name="endTime" type="time" required /></label>
      <label className="text-sm font-medium">Capacity<Input className="mt-1" name="capacity" type="number" min={1} defaultValue={1} required /></label>
      <div className="md:col-span-4">
        <Button type="submit" disabled={pending}>Create slot</Button>
        {message ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}

export function SlotAvailabilityForm({ slot }: { slot: AppointmentSlot }) {
  const [message, action, pending] = useActionState(setSlotAvailabilityAction, "");
  return (
    <form action={action} className="mt-3">
      <input type="hidden" name="slotId" value={slot.id} />
      <input type="hidden" name="isAvailable" value={String(!slot.isAvailable)} />
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>{slot.isAvailable ? "Disable" : "Enable"}</Button>
      {message ? <span className="ml-2 text-xs text-[var(--muted-foreground)]">{message}</span> : null}
    </form>
  );
}

export function AppointmentStatusForm({ appointment }: { appointment: Appointment }) {
  const [message, action, pending] = useActionState(updateAppointmentStatusAction, "");
  return (
    <form action={action} className="mt-3 flex flex-wrap items-end gap-2">
      <input type="hidden" name="appointmentId" value={appointment.id} />
      <Select name="status" defaultValue={appointment.status} className="w-44">
        {(["pending", "confirmed", "completed", "cancelled", "no_show"] satisfies AppointmentStatus[]).map((status) => (
          <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
        ))}
      </Select>
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>Update</Button>
      {message ? <span className="text-xs text-[var(--muted-foreground)]">{message}</span> : null}
    </form>
  );
}
