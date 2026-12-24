import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

export default async function ProductRail({
  collection,
  region,
}: {
  collection: HttpTypes.StoreCollection
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products: pricedProducts },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      collection_id: collection.id,
      fields: "*variants.calculated_price",
    },
  })

  if (!pricedProducts) {
    return null
  }

  return (
    <div className="content-container py-16 small:py-24">
      {/* Section header */}
      <div className="flex items-end justify-between mb-10">
        <div className="section-heading-accent">
          <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-2">
            Collection
          </p>
          <h2 className="section-heading">{collection.title}</h2>
        </div>
        <LocalizedClientLink
          href={`/collections/${collection.handle}`}
          className="hidden small:flex items-center gap-2 text-sm text-ooncraft-bark hover:text-ooncraft-forest transition-colors font-medium group"
        >
          View all
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="transition-transform group-hover:translate-x-1"
          >
            <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </LocalizedClientLink>
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="small:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-6 px-6 no-scrollbar">
        {pricedProducts.map((product) => (
          <div key={product.id} className="snap-start flex-none w-[70vw] max-w-[280px]">
            <ProductPreview product={product} region={region} isFeatured />
          </div>
        ))}
      </div>

      {/* Desktop: grid */}
      <ul className="hidden small:grid grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-14">
        {pricedProducts.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} isFeatured />
          </li>
        ))}
      </ul>

      {/* Mobile "View all" link */}
      <div className="small:hidden mt-8 text-center">
        <LocalizedClientLink
          href={`/collections/${collection.handle}`}
          className="wool-btn-secondary text-sm"
        >
          View all {collection.title}
        </LocalizedClientLink>
      </div>
    </div>
  )
}
