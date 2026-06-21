import { describe, expect, it } from "vitest";
import { prescriptionSchema } from "@/lib/validations/prescription";

describe("prescription validation", () => {
  it("allows negative decimal prescription values", () => {
    const result = prescriptionSchema.safeParse({
      inputMethod: "manual",
      rightSph: "-1.25"
    });

    expect(result.success).toBe(true);
  });

  it("rejects axis values outside 0 to 180", () => {
    const result = prescriptionSchema.safeParse({
      inputMethod: "manual",
      rightSph: "-1.25",
      rightAxis: 220
    });

    expect(result.success).toBe(false);
  });

  it("does not require both manual values and an image", () => {
    expect(prescriptionSchema.safeParse({ inputMethod: "provide_later" }).success).toBe(true);
  });
});
