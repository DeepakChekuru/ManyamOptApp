import type { RepairStatus } from "@/lib/types/repair";

export const repairStatuses: Array<{ value: RepairStatus; label: string; description: string }> = [
  { value: "received", label: "Received", description: "The item has been checked in." },
  { value: "diagnosing", label: "Diagnosing", description: "The service team is inspecting the issue." },
  { value: "waiting_parts", label: "Waiting for parts", description: "Repair is paused until required parts arrive." },
  { value: "repair_in_progress", label: "Repair in progress", description: "Repair work is underway." },
  { value: "ready", label: "Ready", description: "The item is ready for pickup or delivery." },
  { value: "delivered", label: "Delivered", description: "The repaired item has been handed over." },
  { value: "cancelled", label: "Cancelled", description: "The repair ticket has been cancelled." }
];

export function getRepairStatusLabel(status: RepairStatus): string {
  return repairStatuses.find((item) => item.value === status)?.label ?? status;
}
