"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/staff";
import { createAppointmentSlot, setAppointmentSlotAvailability, updateAppointmentStatus } from "@/lib/repositories/appointments";
import { slotSchema } from "@/lib/validations/appointment";
import type { AppointmentStatus } from "@/lib/types/appointment";

export async function createSlotAction(previousState: string, formData: FormData) {
  await requireStaff();
  const payload = {
    appointmentDate: String(formData.get("appointmentDate") ?? ""),
    startTime: String(formData.get("startTime") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
    capacity: Number(formData.get("capacity") ?? 1),
    isAvailable: true
  };
  const parsed = slotSchema.safeParse(payload);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid slot.";

  try {
    await createAppointmentSlot(parsed.data);
    revalidatePath("/admin/appointments");
    revalidatePath("/book");
    return "Appointment slot created.";
  } catch (error) {
    console.error("appointment_slot_create_failed", error);
    return "Unable to create appointment slot.";
  }
}

export async function setSlotAvailabilityAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await setAppointmentSlotAvailability(String(formData.get("slotId") ?? ""), formData.get("isAvailable") === "true");
    revalidatePath("/admin/appointments");
    revalidatePath("/book");
    return "Slot updated.";
  } catch (error) {
    console.error("appointment_slot_update_failed", error);
    return "Unable to update slot.";
  }
}

export async function updateAppointmentStatusAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await updateAppointmentStatus(String(formData.get("appointmentId") ?? ""), String(formData.get("status") ?? "pending") as AppointmentStatus);
    revalidatePath("/admin/appointments");
    return "Appointment status updated.";
  } catch (error) {
    console.error("appointment_status_update_failed", error);
    return "Unable to update appointment.";
  }
}
