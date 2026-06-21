export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      product_category: "gadgets" | "watches" | "clocks" | "sunglasses" | "opticals";
      repair_device_category: "mobile" | "watch" | "clock" | "other";
      repair_status: "received" | "diagnosing" | "waiting_parts" | "repair_in_progress" | "ready" | "delivered" | "cancelled";
      appointment_status: "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
      order_status: "pending" | "confirmed" | "processing" | "ready" | "completed" | "cancelled";
      payment_method: "pay_in_store" | "cash_on_delivery" | "enquiry";
      user_role: "customer" | "staff" | "admin";
    };
  };
};
