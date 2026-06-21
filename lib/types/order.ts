import type { ProductCategory } from "@/lib/types/product";

export type PaymentMethod = "pay_in_store" | "cash_on_delivery" | "enquiry";
export type OrderStatus = "pending" | "confirmed" | "processing" | "ready" | "completed" | "cancelled";
export type FulfilmentPreference = "pickup" | "delivery";
export type PrescriptionInputMethod = "manual" | "image_upload" | "provide_later" | "eye_test_appointment" | "none";

export type PrescriptionValues = {
  rightSph?: string;
  rightCyl?: string;
  rightAxis?: number;
  leftSph?: string;
  leftCyl?: string;
  leftAxis?: number;
  pd?: string;
  inputMethod: PrescriptionInputMethod;
  prescriptionStoragePath?: string;
};

export type CartItemInput = {
  productId: string;
  variantId?: string;
  quantity: number;
  prescription?: PrescriptionValues;
};

export type CartLine = CartItemInput & {
  key: string;
  productName: string;
  brand: string;
  category: ProductCategory;
  imageUrl: string;
  variantName?: string;
  unitPrice: string;
  stockCount: number;
};

export type CheckoutInput = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfilmentPreference: FulfilmentPreference;
  deliveryAddress?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: CartItemInput[];
};

export type OrderItem = {
  id: string;
  productId: string;
  productVariantId?: string;
  productNameSnapshot: string;
  variantNameSnapshot?: string;
  unitPriceSnapshot: string;
  quantity: number;
  lineTotal: string;
  prescription?: PrescriptionValues;
};

export type Order = {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfilmentPreference: FulfilmentPreference;
  deliveryAddress?: string;
  subtotal: string;
  total: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};

export type OrderCreationResult = {
  order: Order;
  message: string;
};
