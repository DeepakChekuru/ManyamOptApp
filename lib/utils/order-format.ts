import type { FulfilmentPreference, OrderStatus, PaymentMethod } from "@/lib/types/order";

const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready: "Ready for pickup",
  completed: "Completed",
  cancelled: "Cancelled"
};

const paymentMethodLabels: Record<PaymentMethod, string> = {
  pay_in_store: "Pay in store",
  cash_on_delivery: "Cash on delivery",
  enquiry: "Order enquiry"
};

const fulfilmentPreferenceLabels: Record<FulfilmentPreference, string> = {
  pickup: "Pickup from store",
  delivery: "Delivery"
};

export function formatOrderStatus(status: OrderStatus): string {
  return orderStatusLabels[status];
}

export function formatPaymentMethod(method: PaymentMethod): string {
  return paymentMethodLabels[method];
}

export function formatFulfilmentPreference(preference: FulfilmentPreference): string {
  return fulfilmentPreferenceLabels[preference];
}
