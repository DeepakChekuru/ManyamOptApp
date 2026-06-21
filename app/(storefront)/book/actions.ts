"use server";

import { bookAppointment } from "@/lib/services/appointment-booking";
import type { Appointment, BookingInput } from "@/lib/types/appointment";

export async function bookEyeTest(input: BookingInput): Promise<{ ok: true; appointment: Appointment } | { ok: false; message: string }> {
  try {
    const appointment = await bookAppointment(input);
    return { ok: true, appointment };
  } catch (error) {
    console.error("appointment_booking_failed", error);
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unable to book this appointment slot."
    };
  }
}
