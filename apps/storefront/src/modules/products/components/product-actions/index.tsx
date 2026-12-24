"use client"

import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import { contactEmail } from "@lib/util/contact"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

export default function ProductActions({ product }: ProductActionsProps) {
  const { cheapestPrice } = getProductPrice({ product })

  const orderHref = `/custom-order?product=${encodeURIComponent(product.title ?? "")}&category=${encodeURIComponent(product.collection?.title ?? "")}`

  return (
    <div className="flex flex-col gap-y-6">
      {/* Reference price */}
      {cheapestPrice && (
        <div className="border border-ooncraft-wool/30 rounded-lg px-5 py-4 bg-ooncraft-linen/50">
          <p className="text-xs uppercase tracking-widest text-ooncraft-stone font-semibold mb-1">
            Previously sold for
          </p>
          <p className="font-serif text-2xl text-ooncraft-bark font-bold">
            {cheapestPrice.calculated_price}
          </p>
          <p className="text-xs text-ooncraft-stone mt-1">
            Actual price for your order will be discussed based on your requirements.
          </p>
        </div>
      )}

      {/* Primary CTA */}
      <LocalizedClientLink
        href={orderHref}
        className="wool-btn-primary text-center py-4 text-sm tracking-widest uppercase font-bold"
        data-testid="place-order-button"
      >
        Place a Custom Order
      </LocalizedClientLink>

      {/* Contact nudge (hidden until NEXT_PUBLIC_CONTACT_EMAIL is set) */}
      {contactEmail && (
      <div className="text-center">
        <p className="text-xs text-ooncraft-stone">
          Have questions?{" "}
          <a
            href={`mailto:${contactEmail}`}
            className="text-ooncraft-bark hover:underline font-medium"
          >
            {contactEmail}
          </a>
        </p>
      </div>
      )}
    </div>
  )
}
