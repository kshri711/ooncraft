import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CUSTOM_ORDER_MODULE } from "../../../../modules/custom-order"
import { isOrderStatus } from "../../../../modules/custom-order/statuses"
import type CustomOrderModuleService from "../../../../modules/custom-order/service"

/** POST /admin/custom-orders/:id: update status, quoted price and the note shown to the customer. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<CustomOrderModuleService>(CUSTOM_ORDER_MODULE)
  const body = (req.body ?? {}) as Record<string, unknown>
  const update: Record<string, unknown> = {}

  if (body.status !== undefined) {
    if (!isOrderStatus(body.status)) return res.status(400).json({ message: "Unknown status." })
    update.status = body.status
  }
  for (const [key, max] of [["quoted_price", 60], ["owner_note", 2000]] as const) {
    if (body[key] !== undefined) {
      const v = typeof body[key] === "string" ? (body[key] as string).trim().slice(0, max) : ""
      update[key] = v || null
    }
  }
  if (!Object.keys(update).length) return res.status(400).json({ message: "Nothing to update." })

  const [existing] = await svc.listCustomOrders({ id: req.params.id }, { take: 1 })
  if (!existing) return res.status(404).json({ message: "Order not found." })
  const order = await svc.updateCustomOrders({ id: req.params.id, ...update })
  return res.status(200).json({ order })
}
