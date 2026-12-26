import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CollectionCollage from "@modules/home/components/collection-collage"
import ProductPreview from "@modules/products/components/product-preview"

/**
 * One collapsible row of the "Collections" list on the home page.
 * Closed: just the collection name + item count. Open: that collection's products.
 * Uses a native <details> element, so it needs no client-side JavaScript.
 */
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

  if (!pricedProducts?.length) {
    return null
  }

  const count = pricedProducts.length

  return (
    <details className="group">
      <summary className="content-container flex items-center justify-between gap-4 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none">
        <div className="flex items-center gap-4 small:gap-6 min-w-0">
          <CollectionCollage
            products={pricedProducts}
            className="flex-none w-20 h-20 small:w-28 small:h-28"
          />
          <div className="section-heading-accent min-w-0">
            <h3 className="section-heading">{collection.title}</h3>
            <p className="text-sm text-ooncraft-stone mt-1">
              {count} {count === 1 ? "item" : "items"}
            </p>
          </div>
        </div>
        <span
          aria-hidden="true"
          className="flex-none flex items-center justify-center w-10 h-10 rounded-full border border-ooncraft-bark/40 text-ooncraft-bark group-hover:bg-ooncraft-bark group-hover:text-ooncraft-cream transition-colors duration-200"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="transition-transform duration-200 group-open:rotate-180"
          >
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>

      <div className="content-container pb-12">
        <ul className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-10">
          {pricedProducts.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} isFeatured />
            </li>
          ))}
        </ul>

        <div className="mt-8 text-center">
          <LocalizedClientLink
            href={`/collections/${collection.handle}`}
            className="wool-btn-secondary text-sm"
          >
            View all {collection.title}
          </LocalizedClientLink>
        </div>
      </div>
    </details>
  )
}
