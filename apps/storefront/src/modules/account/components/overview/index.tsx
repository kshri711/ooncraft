import { CustomOrder } from "@lib/data/custom-orders"
import { HttpTypes } from "@medusajs/types"
import CustomOrderCard from "@modules/account/components/custom-order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: CustomOrder[]
}

const Overview = ({ customer, orders }: OverviewProps) => {
  return (
    <div data-testid="overview-page-wrapper">
      <div className="text-xl-semi flex flex-wrap justify-between items-center gap-2 mb-4">
        <span data-testid="welcome-message" data-value={customer?.first_name}>
          Hello {customer?.first_name}
        </span>
        <span className="text-small-regular text-ui-fg-base">
          Signed in as:{" "}
          <span className="font-semibold" data-testid="customer-email" data-value={customer?.email}>
            {customer?.email}
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-y-4 py-8 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-large-semi">Recent orders</h3>
          <LocalizedClientLink href="/account/orders" className="text-sm text-ooncraft-bark hover:underline">
            View all
          </LocalizedClientLink>
        </div>
        <ul className="flex flex-col gap-y-4" data-testid="orders-wrapper">
          {orders.length > 0 ? (
            orders.slice(0, 5).map((order) => (
              <li key={order.id} data-testid="order-wrapper" data-value={order.id}>
                <CustomOrderCard order={order} />
              </li>
            ))
          ) : (
            <li data-testid="no-orders-message" className="text-sm text-ooncraft-stone">
              No orders yet.{" "}
              <LocalizedClientLink href="/custom-order" className="text-ooncraft-bark underline">
                Place a custom order
              </LocalizedClientLink>
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}

export default Overview
