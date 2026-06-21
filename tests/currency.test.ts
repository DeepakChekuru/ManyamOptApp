import { describe, expect, it } from "vitest";
import { addMoney, formatCurrency, getVariantPrice, multiplyMoney } from "@/lib/utils/currency";

describe("currency utilities", () => {
  it("formats Indian Rupees", () => {
    expect(formatCurrency("1299.00")).toContain("1,299.00");
  });

  it("adds and multiplies decimal money without floating-point drift", () => {
    expect(addMoney("0.10", "0.20")).toBe("0.30");
    expect(multiplyMoney("1299.00", 2)).toBe("2598.00");
  });

  it("calculates variant prices from base price plus modifier", () => {
    expect(getVariantPrice("18999.00", "3000.00")).toBe("21999.00");
  });
});
