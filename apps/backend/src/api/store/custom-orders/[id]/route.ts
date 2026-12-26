import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { serializeOrder } from "../../../../lib/custom-orders"
import { CUSTOM_ORDER_MODULE } from "../../../../modules/custom-order"
import type CustomOrderModuleService from "../../../../modules/custom-order/service"

/** GET /store/custom-orders/:id: one of the signed-in customer's own orders. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const customerId = (req as any).auth_context?.actor_id as string | undefined
  if (!customerId) return res.status(401).json({ message: "Please sign in." })
  const svc = req.scope.resolve<CustomOrderModuleService>(CUSTOM_ORDER_MODULE)
  const [order] = await svc.listCustomOrders({ id: req.params.id, customer_id: customerId }, { take: 1 })
  if (!order) return res.status(404).json({ message: "Order not found." })
  return res.status(200).json({ order: serializeOrder(order) })
}
