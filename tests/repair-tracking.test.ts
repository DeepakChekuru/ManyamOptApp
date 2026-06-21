import { describe, expect, it, vi } from "vitest";
import { trackRepair } from "@/lib/repositories/repairs";
import { repairTrackingSchema } from "@/lib/validations/repair";

const mockRepair = vi.hoisted(() => ({
  trackingCode: "MNY-R1001",
  deviceName: "Astra Phone Pro",
  status: "repair_in_progress",
  customerNotes: "Repair is progressing after parts confirmation.",
  expectedCompletionDate: "2099-01-02",
  updatedAt: "2099-01-01T00:00:00.000Z",
  events: [
    {
      id: "00000000-0000-0000-0000-000000000701",
      status: "received",
      customerMessage: "Your mobile phone has been received for service.",
      createdAt: "2099-01-01T00:00:00.000Z"
    }
  ]
}));

vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: vi.fn(() => ({
    rpc: vi.fn(async (_functionName: string, params: { p_phone_verification: string }) => ({
      data: params.p_phone_verification === "3210" ? mockRepair : null,
      error: null
    }))
  }))
}));

describe("repair tracking", () => {
  it("normalizes tracking code input", () => {
    expect(repairTrackingSchema.parse({ trackingCode: "mny-r1001", phoneVerification: "3210" }).trackingCode).toBe("MNY-R1001");
  });

  it("requires tracking code plus phone verification", async () => {
    const repair = await trackRepair({ trackingCode: "MNY-R1001", phoneVerification: "3210" });
    expect(repair?.trackingCode).toBe("MNY-R1001");

    const invalid = await trackRepair({ trackingCode: "MNY-R1001", phoneVerification: "0000" });
    expect(invalid).toBeNull();
  });
});
