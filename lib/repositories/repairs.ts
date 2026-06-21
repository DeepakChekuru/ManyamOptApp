import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { PublicRepairStatus, RepairStatus, RepairTicket, RepairTrackingInput } from "@/lib/types/repair";
import { repairTicketMutationSchema, repairTrackingSchema } from "@/lib/validations/repair";

type RepairEventRow = {
  id: string;
  repair_ticket_id: string;
  status: RepairStatus;
  customer_message: string;
  internal_message?: string | null;
  created_by?: string | null;
  created_at: string;
};

type RepairTicketRow = {
  id: string;
  tracking_code: string;
  customer_name: string;
  customer_phone: string;
  device_category: RepairTicket["deviceCategory"];
  device_name: string;
  serial_number?: string | null;
  issue_description: string;
  status: RepairStatus;
  estimated_cost?: string | null;
  final_cost?: string | null;
  expected_completion_date?: string | null;
  internal_notes?: string | null;
  customer_notes?: string | null;
  created_at: string;
  updated_at: string;
  delivered_at?: string | null;
  repair_ticket_events?: RepairEventRow[];
};

function mapRepair(row: RepairTicketRow): RepairTicket {
  return {
    id: row.id,
    trackingCode: row.tracking_code,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    deviceCategory: row.device_category,
    deviceName: row.device_name,
    serialNumber: row.serial_number ?? undefined,
    issueDescription: row.issue_description,
    status: row.status,
    estimatedCost: row.estimated_cost ?? undefined,
    finalCost: row.final_cost ?? undefined,
    expectedCompletionDate: row.expected_completion_date ?? undefined,
    internalNotes: row.internal_notes ?? undefined,
    customerNotes: row.customer_notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deliveredAt: row.delivered_at ?? undefined,
    events: (row.repair_ticket_events ?? []).map((event) => ({
      id: event.id,
      repairTicketId: event.repair_ticket_id,
      status: event.status,
      customerMessage: event.customer_message,
      internalMessage: event.internal_message ?? undefined,
      createdBy: event.created_by ?? undefined,
      createdAt: event.created_at
    }))
  };
}

async function assertPrivilegedMutation() {
  const { requireStaff } = await import("@/lib/auth/staff");
  await requireStaff();
}

export async function trackRepair(input: RepairTrackingInput): Promise<PublicRepairStatus | null> {
  const parsed = repairTrackingSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.rpc("public_track_repair", {
    p_tracking_code: parsed.trackingCode,
    p_phone_verification: parsed.phoneVerification
  });

  if (error) throw new Error("Unable to track repair.");
  return data as PublicRepairStatus | null;
}

export async function getRepairTickets(): Promise<RepairTicket[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("repair_tickets").select("*, repair_ticket_events(*)").order("updated_at", { ascending: false });
  if (error) throw new Error("Unable to load repair tickets.");
  return ((data ?? []) as RepairTicketRow[]).map(mapRepair);
}

export async function updateRepairStatus(ticketId: string, status: RepairStatus, customerMessage: string, internalMessage?: string) {
  await assertPrivilegedMutation();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("repair_tickets")
    .update({
      status,
      delivered_at: status === "delivered" ? new Date().toISOString() : null
    })
    .eq("id", ticketId)
    .select("*")
    .single();
  if (error) throw new Error("Unable to update repair status.");

  const { error: eventError } = await supabase.from("repair_ticket_events").insert({
    repair_ticket_id: ticketId,
    status,
    customer_message: customerMessage,
    internal_message: internalMessage ?? null
  });
  if (eventError) throw new Error("Unable to append repair status event.");
  return mapRepair(data as RepairTicketRow);
}

export async function createRepairTicket(input: unknown): Promise<RepairTicket> {
  await assertPrivilegedMutation();
  const parsed = repairTicketMutationSchema.parse(input);
  const trackingCode = `MNY-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("repair_tickets")
    .insert({
      tracking_code: trackingCode,
      customer_name: parsed.customerName,
      customer_phone: parsed.customerPhone,
      device_category: parsed.deviceCategory,
      device_name: parsed.deviceName,
      serial_number: parsed.serialNumber || null,
      issue_description: parsed.issueDescription,
      status: "received",
      estimated_cost: parsed.estimatedCost || null,
      expected_completion_date: parsed.expectedCompletionDate || null
    })
    .select("*")
    .single();
  if (error) throw new Error("Unable to create repair ticket.");

  const { error: eventError } = await supabase.from("repair_ticket_events").insert({
    repair_ticket_id: data.id,
    status: "received",
    customer_message: "Your item has been received for service."
  });
  if (eventError) throw new Error("Unable to append repair creation event.");
  return mapRepair(data as RepairTicketRow);
}
