export type RepairDeviceCategory = "mobile" | "watch" | "clock" | "other";
export type RepairStatus =
  | "received"
  | "diagnosing"
  | "waiting_parts"
  | "repair_in_progress"
  | "ready"
  | "delivered"
  | "cancelled";

export type RepairTicketEvent = {
  id: string;
  repairTicketId: string;
  status: RepairStatus;
  customerMessage: string;
  internalMessage?: string;
  createdBy?: string;
  createdAt: string;
};

export type RepairTicket = {
  id: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  deviceCategory: RepairDeviceCategory;
  deviceName: string;
  serialNumber?: string;
  issueDescription: string;
  status: RepairStatus;
  estimatedCost?: string;
  finalCost?: string;
  expectedCompletionDate?: string;
  internalNotes?: string;
  customerNotes?: string;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  events: RepairTicketEvent[];
};

export type PublicRepairStatus = {
  trackingCode: string;
  deviceName: string;
  status: RepairStatus;
  customerNotes?: string;
  expectedCompletionDate?: string;
  updatedAt: string;
  events: Array<Pick<RepairTicketEvent, "id" | "status" | "customerMessage" | "createdAt">>;
};

export type RepairTrackingInput = {
  trackingCode: string;
  phoneVerification: string;
};
