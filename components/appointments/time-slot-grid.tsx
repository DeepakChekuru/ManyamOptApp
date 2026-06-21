"use client";

import type { AppointmentSlot } from "@/lib/types/appointment";
import { cn } from "@/lib/utils/cn";
import { pluralize } from "@/lib/utils/pluralize";

export function TimeSlotGrid({
  slots,
  selectedSlotId,
  onSelect
}: {
  slots: AppointmentSlot[];
  selectedSlotId: string;
  onSelect: (slotId: string) => void;
}) {
  if (slots.length === 0) {
    return <p className="rounded-md border border-dashed border-[var(--border)] p-4 text-sm text-[var(--muted-foreground)]">No slots available for this date.</p>;
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {slots.map((slot) => {
        const remaining = slot.capacity - slot.bookedCount;
        return (
          <button
            key={slot.id}
            type="button"
            onClick={() => onSelect(slot.id)}
            disabled={remaining < 1 || !slot.isAvailable}
            className={cn(
              "min-h-16 rounded-md border border-[var(--border)] p-3 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50",
              selectedSlotId === slot.id && "border-[var(--primary)] bg-[var(--accent)]"
            )}
          >
            <span className="block font-medium">{slot.startTime} - {slot.endTime}</span>
            <span className="text-xs text-[var(--muted-foreground)]">{pluralize(remaining, "spot")} left</span>
          </button>
        );
      })}
    </div>
  );
}
