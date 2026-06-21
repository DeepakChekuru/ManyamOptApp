import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";

const forbidden = [
  "ADDRESS_TO_BE_ADDED",
  "PHONE_TO_BE_ADDED",
  "OPENING_HOURS_TO_BE_ADDED",
  "Enter mock admin",
  "current mock session",
  "Wire this form",
  "Sample Booking"
];

describe("production-forbidden strings", () => {
  it("does not keep forbidden copy in source files", () => {
    for (const value of forbidden) {
      const result = spawnSync("rg", ["--fixed-strings", value, "app", "components", "lib", "data", "README.md"], {
        cwd: process.cwd(),
        encoding: "utf8"
      });
      expect(result.stdout.trim()).toBe("");
      expect([0, 1]).toContain(result.status);
    }
  });
});
