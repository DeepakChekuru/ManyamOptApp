"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import { bookEyeTest } from "@/app/(storefront)/book/actions";
import { AppointmentCalendar } from "@/components/appointments/appointment-calendar";
import { TimeSlotGrid } from "@/components/appointments/time-slot-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Appointment, AppointmentSlot } from "@/lib/types/appointment";

export function BookingForm({ initialSlots }: { initialSlots: AppointmentSlot[] }) {
  const availableDates = useMemo(() => Array.from(new Set(initialSlots.map((slot) => slot.appointmentDate))).sort(), [initialSlots]);
  const [selectedDate, setSelectedDate] = useState(availableDates[0] ?? "");
  const [slots, setSlots] = useState(initialSlots);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const slotsForDate = slots.filter((slot) => slot.appointmentDate === selectedDate);

  async function handleDateChange(date: string) {
    setSelectedDate(date);
    setSelectedSlotId("");
    const response = await fetch(`/api/appointments/availability?date=${encodeURIComponent(date)}`);
    if (response.ok) {
      const body = (await response.json()) as { slots: AppointmentSlot[] };
      setSlots((current) => {
        const withoutDate = current.filter((slot) => slot.appointmentDate !== date);
        return [...withoutDate, ...body.slots];
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await bookEyeTest({
        slotId: selectedSlotId,
        customerName: String(formData.get("customerName") ?? ""),
        customerPhone: String(formData.get("customerPhone") ?? ""),
        customerEmail: String(formData.get("customerEmail") ?? ""),
        notes: String(formData.get("notes") ?? "")
      });

      if (result.ok) {
        setAppointment(result.appointment);
        setSlots((current) =>
          current.map((slot) => (slot.id === result.appointment.slotId ? { ...slot, bookedCount: Math.min(slot.capacity, slot.bookedCount + 1) } : slot))
        );
      } else {
        setMessage(result.message);
      }
    });
  }

  if (appointment) {
    return (
      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--primary)]">Booking requested</p>
        <h2 className="mt-2 text-2xl font-semibold">{appointment.appointmentDate} at {appointment.timeSlot}</h2>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">Your appointment is pending store confirmation.</p>
        <Button className="mt-5" variant="secondary" onClick={() => setAppointment(null)}>Book another slot</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
        <AppointmentCalendar selectedDate={selectedDate} availableDates={availableDates} onDateChange={handleDateChange} />
        <div>
          <p className="mb-2 text-sm font-medium">Available slots</p>
          <TimeSlotGrid slots={slotsForDate} selectedSlotId={selectedSlotId} onSelect={setSelectedSlotId} />
        </div>
      </div>
      <div className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Name
            <Input className="mt-1" name="customerName" required minLength={2} />
          </label>
          <label className="text-sm font-medium">
            Phone
            <Input className="mt-1" name="customerPhone" required inputMode="tel" />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Email optional
          <Input className="mt-1" name="customerEmail" type="email" />
        </label>
        <label className="block text-sm font-medium">
          Notes optional
          <Textarea className="mt-1" name="notes" />
        </label>
        {message ? <p className="text-sm text-[var(--danger)]" role="alert">{message}</p> : null}
        <Button type="submit" disabled={isPending || !selectedSlotId} className="w-full">
          {isPending ? "Booking..." : "Confirm booking"}
        </Button>
      </div>
    </form>
  );
}
