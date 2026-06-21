import { z } from "zod";

export const repairTrackingSchema = z.object({
  trackingCode: z.string().trim().min(4).max(32).transform((value) => value.toUpperCase()),
  phoneVerification: z.string().trim().min(4).max(20)
});

export const repairTicketMutationSchema = z.object({
  customerName: z.string().trim().min(2),
  customerPhone: z.string().trim().min(6),
  deviceCategory: z.enum(["mobile", "watch", "clock", "other"]),
  deviceName: z.string().trim().min(2),
  serialNumber: z.string().trim().optional(),
  issueDescription: z.string().trim().min(5),
  estimatedCost: z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
  expectedCompletionDate: z.string().optional()
});

export const repairStatusUpdateSchema = z.object({
  ticketId: z.string().min(1),
  status: z.enum(["received", "diagnosing", "waiting_parts", "repair_in_progress", "ready", "delivered", "cancelled"]),
  customerMessage: z.string().trim().min(4),
  internalMessage: z.string().trim().optional()
});
