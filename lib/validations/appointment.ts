import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(6, "Enter a valid phone number")
  .max(20, "Phone number is too long")
  .regex(/^[+\d\s()-]+$/, "Use digits, spaces, brackets or + only");

export const bookingSchema = z.object({
  slotId: z.string().min(1, "Choose a time slot"),
  customerName: z.string().trim().min(2, "Enter your name"),
  customerPhone: phoneSchema,
  customerEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional()
});

export const slotSchema = z.object({
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  capacity: z.coerce.number().int().min(1).max(20),
  isAvailable: z.boolean().default(true)
});
