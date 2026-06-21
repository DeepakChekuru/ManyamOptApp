import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";
import type { Appointment, AppointmentSlot, BookingInput } from "@/lib/types/appointment";
import { bookingSchema, slotSchema } from "@/lib/validations/appointment";
import { currentTimeInBusinessTimeZone, todayInBusinessTimeZone } from "@/lib/utils/dates";

async function assertPrivilegedMutation() {
  const { requireStaff } = await import("@/lib/auth/staff");
  await requireStaff();
}

type AppointmentSlotRow = {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  is_available: boolean;
  booked_count?: number;
  created_at: string;
  updated_at: string;
};

type AppointmentRow = {
  id: string;
  user_id?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  slot_id: string;
  appointment_date: string;
  time_slot: string;
  status: Appointment["status"];
  notes?: string | null;
  created_at: string;
  updated_at: string;
};

function mapSlot(row: AppointmentSlotRow): AppointmentSlot {
  return {
    id: row.id,
    appointmentDate: row.appointment_date,
    startTime: row.start_time,
    endTime: row.end_time,
    capacity: row.capacity,
    isAvailable: row.is_available,
    bookedCount: row.booked_count ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email ?? undefined,
    slotId: row.slot_id,
    appointmentDate: row.appointment_date,
    timeSlot: row.time_slot,
    status: row.status,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function isSlotBookable(slot: AppointmentSlot) {
  const today = todayInBusinessTimeZone();
  if (!slot.isAvailable || slot.appointmentDate < today || slot.bookedCount >= slot.capacity) return false;
  if (slot.appointmentDate === today && slot.startTime <= currentTimeInBusinessTimeZone()) return false;
  return true;
}

export async function getAvailableAppointmentSlots(date?: string): Promise<AppointmentSlot[]> {
  const supabase = createSupabasePublicServerClient();
  let query = supabase.from("available_appointment_slots").select("*").order("appointment_date").order("start_time");
  if (date) query = query.eq("appointment_date", date);
  const { data, error } = await query;
  if (error) throw new Error("Unable to load appointment slots.");
  return ((data ?? []) as AppointmentSlotRow[]).map(mapSlot).filter((slot) => isSlotBookable(slot));
}

export async function bookAppointment(input: BookingInput): Promise<Appointment> {
  const parsed = bookingSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.rpc("book_eye_test_appointment", {
    p_slot_id: parsed.slotId,
    p_customer_name: parsed.customerName,
    p_customer_phone: parsed.customerPhone,
    p_customer_email: parsed.customerEmail || null,
    p_notes: parsed.notes || null
  });

  if (error) {
    throw new Error(error.message.toLowerCase().includes("slot") ? "This appointment slot is no longer available." : "Unable to book appointment.");
  }
  return mapAppointment(data as AppointmentRow);
}

export async function getAppointments(): Promise<Appointment[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("appointments").select("*").order("appointment_date", { ascending: true });
  if (error) throw new Error("Unable to load appointments.");
  return ((data ?? []) as AppointmentRow[]).map(mapAppointment);
}

export async function createAppointmentSlot(input: unknown): Promise<AppointmentSlot> {
  await assertPrivilegedMutation();
  const parsed = slotSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("appointment_slots")
    .insert({
      appointment_date: parsed.appointmentDate,
      start_time: parsed.startTime,
      end_time: parsed.endTime,
      capacity: parsed.capacity,
      is_available: parsed.isAvailable
    })
    .select("*")
    .single();

  if (error) throw new Error("Unable to create appointment slot.");
  return mapSlot(data as AppointmentSlotRow);
}

export async function setAppointmentSlotAvailability(slotId: string, isAvailable: boolean): Promise<void> {
  await assertPrivilegedMutation();
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("appointment_slots").update({ is_available: isAvailable }).eq("id", slotId);
  if (error) throw new Error("Unable to update appointment slot.");
}

export async function updateAppointmentStatus(appointmentId: string, status: Appointment["status"]): Promise<void> {
  await assertPrivilegedMutation();
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("appointments").update({ status }).eq("id", appointmentId);
  if (error) throw new Error("Unable to update appointment status.");
}
