import { z } from "zod";
import { prescriptionSchema } from "@/lib/validations/prescription";

const phoneSchema = z
  .string()
  .trim()
  .min(6, "Enter a valid phone number")
  .max(20, "Phone number is too long")
  .regex(/^[+\d\s()-]+$/, "Use digits, spaces, brackets or + only");

export const cartItemInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.coerce.number().int().min(1).max(20),
  prescription: prescriptionSchema.optional()
});

export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, "Enter the customer name"),
    customerPhone: phoneSchema,
    customerEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
    fulfilmentPreference: z.enum(["pickup", "delivery"]),
    deliveryAddress: z.string().trim().optional(),
    paymentMethod: z.enum(["pay_in_store", "cash_on_delivery", "enquiry"]),
    notes: z.string().trim().max(500).optional(),
    items: z.array(cartItemInputSchema).min(1, "Add at least one item")
  })
  .superRefine((value, context) => {
    if (value.fulfilmentPreference === "delivery" && !value.deliveryAddress) {
      context.addIssue({
        code: "custom",
        path: ["deliveryAddress"],
        message: "Enter a delivery address for delivery orders."
      });
    }
  });
