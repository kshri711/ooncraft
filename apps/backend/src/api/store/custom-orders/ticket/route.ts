import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { createOrderTicket } from "../../../../lib/order-ticket"

/** POST /store/custom-orders/ticket: a short-lived ticket tying the next order form to this customer. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const customerId = (req as any).auth_context?.actor_id as string | undefined
  if (!customerId) return res.status(401).json({ message: "Please sign in." })
  return res.status(200).json({ ticket: createOrderTicket(customerId) })
}
