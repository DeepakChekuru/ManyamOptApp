import { z } from "zod";

const decimalField = z
  .string()
  .trim()
  .regex(/^[+-]?\d{1,2}(\.\d{1,2})?$/, "Use a decimal such as -1.25 or +0.50")
  .optional()
  .or(z.literal(""));

const axisField = z
  .preprocess((value) => (value === "" || value === undefined ? undefined : Number(value)), z.number().int().min(0).max(180).optional());

export const prescriptionSchema = z
  .object({
    inputMethod: z.enum(["manual", "image_upload", "provide_later", "eye_test_appointment", "none"]),
    rightSph: decimalField,
    rightCyl: decimalField,
    rightAxis: axisField,
    leftSph: decimalField,
    leftCyl: decimalField,
    leftAxis: axisField,
    pd: decimalField,
    prescriptionStoragePath: z.string().trim().optional()
  })
  .superRefine((value, context) => {
    const hasManualValue = [value.rightSph, value.rightCyl, value.rightAxis, value.leftSph, value.leftCyl, value.leftAxis, value.pd].some(
      (field) => field !== undefined && field !== ""
    );

    if (value.inputMethod === "manual" && !hasManualValue) {
      context.addIssue({
        code: "custom",
        path: ["rightSph"],
        message: "Enter at least one prescription value or choose another prescription option."
      });
    }

    if (value.inputMethod === "image_upload" && !value.prescriptionStoragePath) {
      context.addIssue({
        code: "custom",
        path: ["prescriptionStoragePath"],
        message: "Upload a prescription image before continuing."
      });
    }
  });

export type PrescriptionSchemaInput = z.infer<typeof prescriptionSchema>;
