export const ORDER_STATUS_LABELS: Record<string, string> = {
  received: "Enquiry received",
  quote_shared: "Price shared",
  confirmed: "Order confirmed",
  in_progress: "Being crafted",
  ready: "Ready for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

/** Steps shown in the progress bar, in order (cancelled is shown separately). */
export const ORDER_STATUS_STEPS = ["received", "quote_shared", "confirmed", "in_progress", "ready", "delivered"]

export const statusLabel = (s: string) => ORDER_STATUS_LABELS[s] ?? s

export const statusTone = (s: string) =>
  s === "cancelled"
    ? "bg-red-100 text-red-800"
    : s === "delivered" || s === "ready" || s === "confirmed"
    ? "bg-green-100 text-green-800"
    : s === "in_progress"
    ? "bg-amber-100 text-amber-800"
    : "bg-ooncraft-linen text-ooncraft-bark"
