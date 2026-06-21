import { NextResponse } from "next/server";
import { getAvailableAppointmentSlots } from "@/lib/services/appointment-booking";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") ?? undefined;
    const slots = await getAvailableAppointmentSlots(date);
    return NextResponse.json({ slots });
  } catch (error) {
    console.error("appointment_availability_failed", error);
    return NextResponse.json({ message: "Unable to load appointment availability." }, { status: 500 });
  }
}
