import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CUSTOM_ORDER_MODULE } from "../../../modules/custom-order"
import type CustomOrderModuleService from "../../../modules/custom-order/service"

/** GET /admin/custom-orders: every saved custom order, newest first. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<CustomOrderModuleService>(CUSTOM_ORDER_MODULE)
  const orders = await svc.listCustomOrders({}, { order: { created_at: "DESC" }, take: 500 })
  return res.status(200).json({ orders })
}
