import type { Metadata } from "next";
import { BookingForm } from "@/components/appointments/booking-form";
import { EmptyState } from "@/components/ui/empty-state";
import { getAvailableAppointmentSlots } from "@/lib/services/appointment-booking";
import type { AppointmentSlot } from "@/lib/types/appointment";

export const metadata: Metadata = {
  title: "Book Eye Test",
  description: "Book an eye-test appointment from available slots."
};

export const dynamic = "force-dynamic";

export default async function BookPage() {
  let slots: AppointmentSlot[] = [];
  let slotsUnavailable = false;

  try {
    slots = await getAvailableAppointmentSlots();
  } catch (error) {
    slotsUnavailable = true;
    console.error("appointment_slots_unavailable", error);
  }

  return (
    <div className="page-container py-8">
      <h1 className="text-3xl font-semibold">Book an eye test</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
        Choose a date and time. Booking is confirmed only after the database operation succeeds.
      </p>
      <div className="mt-6">
        {slotsUnavailable ? (
          <EmptyState title="Appointment slots unavailable" description="Online booking could not be loaded right now. Please try again shortly." />
        ) : slots.length === 0 ? (
          <EmptyState title="No appointment slots are currently available" description="Please check again later or contact the store to book directly." />
        ) : (
          <BookingForm initialSlots={slots} />
        )}
      </div>
    </div>
  );
}
