"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/staff";
import { createRepairTicket, updateRepairStatus } from "@/lib/repositories/repairs";
import { repairStatusUpdateSchema, repairTicketMutationSchema } from "@/lib/validations/repair";

export async function updateRepairTicketStatus(input: unknown): Promise<{ ok: boolean; message: string }> {
  await requireStaff();
  const parsed = repairStatusUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid repair update." };
  }

  try {
    await updateRepairStatus(parsed.data.ticketId, parsed.data.status, parsed.data.customerMessage, parsed.data.internalMessage);
    revalidatePath("/admin/repairs");
    return { ok: true, message: "Repair status updated and history event appended." };
  } catch (error) {
    console.error("repair_admin_update_failed", error);
    return { ok: false, message: "Unable to update repair status." };
  }
}

export async function createRepairTicketAction(previousState: string, formData: FormData) {
  await requireStaff();
  const payload = {
    customerName: String(formData.get("customerName") ?? ""),
    customerPhone: String(formData.get("customerPhone") ?? ""),
    deviceCategory: String(formData.get("deviceCategory") ?? ""),
    deviceName: String(formData.get("deviceName") ?? ""),
    serialNumber: String(formData.get("serialNumber") ?? ""),
    issueDescription: String(formData.get("issueDescription") ?? ""),
    estimatedCost: String(formData.get("estimatedCost") ?? "") || undefined,
    expectedCompletionDate: String(formData.get("expectedCompletionDate") ?? "") || undefined
  };
  const parsed = repairTicketMutationSchema.safeParse(payload);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid repair ticket.";

  try {
    const ticket = await createRepairTicket(parsed.data);
    revalidatePath("/admin/repairs");
    return `Repair ticket ${ticket.trackingCode} created.`;
  } catch (error) {
    console.error("repair_create_failed", error);
    return "Unable to create repair ticket.";
  }
}
