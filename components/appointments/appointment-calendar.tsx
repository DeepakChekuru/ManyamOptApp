"use client";

import { Input } from "@/components/ui/input";
import { toDateInputValue } from "@/lib/utils/dates";

export function AppointmentCalendar({
  selectedDate,
  availableDates,
  onDateChange
}: {
  selectedDate: string;
  availableDates: string[];
  onDateChange: (date: string) => void;
}) {
  const today = toDateInputValue(new Date());
  const hasAvailability = availableDates.includes(selectedDate);

  return (
    <label className="block text-sm font-medium">
      Appointment date
      <Input className="mt-1" type="date" min={today} value={selectedDate} onChange={(event) => onDateChange(event.target.value)} />
      {!hasAvailability ? <span className="mt-1 block text-xs text-[var(--muted-foreground)]">Choose a date with available slots.</span> : null}
    </label>
  );
}
