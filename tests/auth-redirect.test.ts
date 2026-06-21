import { describe, expect, it } from "vitest";
import { normalizeAuthRedirectPath } from "@/lib/auth/redirect";

describe("auth redirect normalization", () => {
  it("allows local account destinations", () => {
    expect(normalizeAuthRedirectPath("/account/orders", "/admin")).toBe("/account/orders");
  });

  it("rejects external and login-loop destinations", () => {
    expect(normalizeAuthRedirectPath("https://example.com", "/account")).toBe("/account");
    expect(normalizeAuthRedirectPath("//example.com", "/account")).toBe("/account");
    expect(normalizeAuthRedirectPath("/account/login?next=/checkout", "/account")).toBe("/account");
  });
});
