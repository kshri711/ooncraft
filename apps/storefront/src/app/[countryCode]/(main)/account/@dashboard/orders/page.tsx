import { Metadata } from "next"

import { listCustomOrders } from "@lib/data/custom-orders"
import CustomOrderCard from "@modules/account/components/custom-order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "My Orders | Ooncraft",
  description: "Your custom orders and their status.",
}

export default async function Orders() {
  const orders = (await listCustomOrders()) ?? []

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-3">
        <h1 className="text-2xl-semi">My Orders</h1>
        <p className="text-base-regular">
          Every custom order you place while signed in appears here, with its status, the price once we
          confirm it, and any message from us.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-ooncraft-wool/30 bg-ooncraft-linen/50 p-8 text-center" data-testid="no-orders-message">
          <p className="font-semibold text-ooncraft-charcoal mb-1">No orders yet</p>
          <p className="text-sm text-ooncraft-stone mb-5">
            When you place a custom order while signed in, you can follow it here.
          </p>
          <LocalizedClientLink href="/custom-order" className="wool-btn-primary text-sm">
            Place a Custom Order
          </LocalizedClientLink>
        </div>
      ) : (
        <ul className="flex flex-col gap-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <CustomOrderCard order={order} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
