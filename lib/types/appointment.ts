export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";

export type AppointmentSlot = {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  isAvailable: boolean;
  bookedCount: number;
  createdAt: string;
  updatedAt: string;
};

export type Appointment = {
  id: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  slotId: string;
  appointmentDate: string;
  timeSlot: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type BookingInput = {
  slotId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  notes?: string;
};
