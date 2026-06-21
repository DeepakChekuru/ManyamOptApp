import { describe, expect, it, vi } from "vitest";

const mockSlotRows = vi.hoisted(() => [
  {
    id: "00000000-0000-0000-0000-000000000601",
    appointment_date: "2099-01-02",
    start_time: "10:00",
    end_time: "10:30",
    capacity: 2,
    is_available: true,
    booked_count: 0,
    created_at: "2099-01-01T00:00:00.000Z",
    updated_at: "2099-01-01T00:00:00.000Z"
  },
  {
    id: "00000000-0000-0000-0000-000000000602",
    appointment_date: "2099-01-03",
    start_time: "11:00",
    end_time: "11:30",
    capacity: 1,
    is_available: true,
    booked_count: 1,
    created_at: "2099-01-01T00:00:00.000Z",
    updated_at: "2099-01-01T00:00:00.000Z"
  },
  {
    id: "00000000-0000-0000-0000-000000000603",
    appointment_date: "2099-01-04",
    start_time: "12:00",
    end_time: "12:30",
    capacity: 2,
    is_available: false,
    booked_count: 0,
    created_at: "2099-01-01T00:00:00.000Z",
    updated_at: "2099-01-01T00:00:00.000Z"
  }
]);

vi.mock("@/lib/supabase/public-server", () => {
  type SlotRow = (typeof mockSlotRows)[number];
  type QueryResult = { data: SlotRow[]; error: null };
  type Query = {
    select: (columns: string) => Query;
    order: (column: string) => Query;
    eq: (column: string, value: string) => Query;
    then: Promise<QueryResult>["then"];
  };

  function createQuery(): Query {
    let selectedDate: string | undefined;
    const query: Query = {
      select() {
        return query;
      },
      order() {
        return query;
      },
      eq(_column, value) {
        selectedDate = value;
        return query;
      },
      then(onfulfilled, onrejected) {
        const data = selectedDate ? mockSlotRows.filter((row) => row.appointment_date === selectedDate) : mockSlotRows;
        return Promise.resolve({ data, error: null }).then(onfulfilled, onrejected);
      }
    };

    return query;
  }

  return {
    createSupabasePublicServerClient: vi.fn(() => ({
      from: vi.fn(() => createQuery())
    }))
  };
});

import { getAvailableAppointmentSlots } from "@/lib/repositories/appointments";

describe("appointment slot selection", () => {
  it("returns only bookable slots", async () => {
    const slots = await getAvailableAppointmentSlots();
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((slot) => slot.isAvailable && slot.bookedCount < slot.capacity)).toBe(true);
  });

  it("filters slots by selected date", async () => {
    const slots = await getAvailableAppointmentSlots();
    const selectedDate = slots[0].appointmentDate;
    const filtered = await getAvailableAppointmentSlots(selectedDate);
    expect(filtered.every((slot) => slot.appointmentDate === selectedDate)).toBe(true);
  });
});
