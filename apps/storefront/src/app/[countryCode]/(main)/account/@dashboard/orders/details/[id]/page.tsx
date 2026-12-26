import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomOrder } from "@lib/data/custom-orders"
import { ORDER_STATUS_STEPS, statusLabel, statusTone } from "@lib/util/order-status"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type Props = {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: "Order details | Ooncraft",
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })

const Row = ({ label, value }: { label: string; value?: string | null }) =>
  value ? (
    <div>
      <dt className="text-xs uppercase tracking-widest text-ooncraft-stone">{label}</dt>
      <dd className="text-sm text-ooncraft-charcoal mt-0.5 whitespace-pre-wrap">{value}</dd>
    </div>
  ) : null

export default async function OrderDetailPage(props: Props) {
  const { id } = await props.params
  const order = await retrieveCustomOrder(id)

  if (!order) {
    notFound()
  }

  const cancelled = order.status === "cancelled"
  const stepIndex = ORDER_STATUS_STEPS.indexOf(order.status)

  return (
    <div className="flex flex-col gap-y-8" data-testid="order-details-container">
      <div>
        <LocalizedClientLink href="/account/orders" className="text-sm text-ooncraft-bark hover:underline">
          ← All orders
        </LocalizedClientLink>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          <h1 className="text-2xl-semi">{order.reference}</h1>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone(order.status)}`}>
            {statusLabel(order.status)}
          </span>
        </div>
        <p className="text-sm text-ooncraft-stone mt-1">Placed on {formatDate(order.created_at)}</p>
      </div>

      {/* Progress */}
      {!cancelled && (
        <ol className="grid grid-cols-3 small:grid-cols-6 gap-3" aria-label="Order progress">
          {ORDER_STATUS_STEPS.map((s, i) => {
            const done = i <= stepIndex
            return (
              <li key={s} className="flex flex-col gap-1.5">
                <span className={`h-1.5 rounded-full ${done ? "bg-ooncraft-bark" : "bg-ooncraft-linen"}`} />
                <span className={`text-xs ${done ? "text-ooncraft-charcoal font-semibold" : "text-ooncraft-stone"}`}>
                  {statusLabel(s)}
                </span>
              </li>
            )
          })}
        </ol>
      )}

      {/* Price + message from us */}
      <div className="rounded-xl border border-ooncraft-wool/30 bg-ooncraft-linen/50 p-5 flex flex-col gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-ooncraft-stone">Price</p>
          <p className="font-serif text-2xl text-ooncraft-bark font-bold">
            {order.quoted_price ?? "To be confirmed"}
          </p>
          {!order.quoted_price && (
            <p className="text-xs text-ooncraft-stone mt-1">We will confirm the cost with you after discussing your requirements.</p>
          )}
        </div>
        {order.owner_note && (
          <div>
            <p className="text-xs uppercase tracking-widest text-ooncraft-stone">Message from Ooncraft</p>
            <p className="text-sm text-ooncraft-charcoal mt-1 whitespace-pre-wrap">{order.owner_note}</p>
          </div>
        )}
      </div>

      {/* What was asked for */}
      <div>
        <h2 className="text-large-semi mb-4">Your request</h2>
        <dl className="grid grid-cols-1 small:grid-cols-2 gap-x-8 gap-y-4">
          <Row label="Category" value={order.category} />
          <Row label="Reference product" value={order.reference_product} />
          <Row label="Occasion" value={order.use_case} />
          <Row label="For" value={[order.recipient_name, order.recipient_age].filter(Boolean).join(", ")} />
          <Row label="Size" value={order.desired_size} />
          <Row label="Contact" value={[order.email, order.phone].filter(Boolean).join(" · ")} />
          <div className="small:col-span-2">
            <Row label="Your message" value={order.description} />
          </div>
        </dl>
        {order.image_urls.length > 0 && (
          <div className="mt-5">
            <p className="text-xs uppercase tracking-widest text-ooncraft-stone mb-2">Your photos</p>
            <ul className="flex flex-wrap gap-3">
              {order.image_urls.map((url, i) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer" className="block w-24 h-24 overflow-hidden rounded-lg border border-ooncraft-wool/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Reference photo ${i + 1}`} className="w-full h-full object-cover" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
