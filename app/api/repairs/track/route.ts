import { NextResponse } from "next/server";
import { trackRepair } from "@/lib/services/repair-tracking";
import { repairTrackingSchema } from "@/lib/validations/repair";

const attempts = new Map<string, { count: number; resetAt: number }>();
const windowMs = 60_000;
const maxAttempts = 8;
const genericMessage = "We could not find a repair matching those details.";

function rateLimitKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  current.count += 1;
  return current.count > maxAttempts;
}

export async function POST(request: Request) {
  try {
    if (isRateLimited(rateLimitKey(request))) {
      return NextResponse.json({ message: "Please wait before trying again." }, { status: 429 });
    }

    const body = (await request.json()) as unknown;
    const parsed = repairTrackingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: genericMessage }, { status: 400 });
    }

    const repair = await trackRepair(parsed.data);
    if (!repair) {
      return NextResponse.json({ message: genericMessage }, { status: 404 });
    }

    return NextResponse.json({ repair });
  } catch (error) {
    console.error("repair_tracking_failed", error);
    return NextResponse.json({ message: "Repair tracking is temporarily unavailable." }, { status: 500 });
  }
}
