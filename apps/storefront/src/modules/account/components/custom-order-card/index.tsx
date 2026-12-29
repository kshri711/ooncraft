import { SHOW_PRICES } from "@lib/util/features"
import { CustomOrder } from "@lib/data/custom-orders"
import { statusLabel, statusTone } from "@lib/util/order-status"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })

export default function CustomOrderCard({ order }: { order: CustomOrder }) {
  return (
    <LocalizedClientLink
      href={`/account/orders/details/${order.id}`}
      className="block rounded-xl border border-ooncraft-wool/30 bg-white p-5 hover:border-ooncraft-bark/50 transition-colors"
      data-testid="order-card"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-semibold text-ooncraft-charcoal">{order.reference}</p>
          <p className="text-sm text-ooncraft-stone mt-0.5 truncate">
            {order.category}
            {order.reference_product ? ` · ${order.reference_product}` : ""}
          </p>
          <p className="text-xs text-ooncraft-stone mt-1">Placed {formatDate(order.created_at)}</p>
        </div>
        <div className="flex-none text-right">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusTone(order.status)}`}>
            {statusLabel(order.status)}
          </span>
          {SHOW_PRICES && (
            <p className="text-sm mt-2 text-ooncraft-charcoal">
              {order.quoted_price ? order.quoted_price : <span className="text-ooncraft-stone">Price to be confirmed</span>}
            </p>
          )}
        </div>
      </div>
    </LocalizedClientLink>
  )
}
