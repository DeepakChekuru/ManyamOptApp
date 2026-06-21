import { describe, expect, it } from "vitest";
import { pluralize } from "@/lib/utils/pluralize";

describe("pluralize", () => {
  it("renders singular and plural labels without stray spacing", () => {
    expect(pluralize(1, "product")).toBe("1 product");
    expect(pluralize(2, "product")).toBe("2 products");
    expect(pluralize(1, "spot")).toBe("1 spot");
    expect(pluralize(2, "spot")).toBe("2 spots");
  });
});
