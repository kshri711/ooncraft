export const ORDER_STATUSES = [
  { value: "received", label: "Enquiry received" },
  { value: "quote_shared", label: "Price shared" },
  { value: "confirmed", label: "Order confirmed" },
  { value: "in_progress", label: "Being crafted" },
  { value: "ready", label: "Ready for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"]

export const isOrderStatus = (v: unknown): v is OrderStatus =>
  ORDER_STATUSES.some((s) => s.value === v)
