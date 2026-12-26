import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CollectionCollage from "@modules/home/components/collection-collage"

/**
 * One row of the "Collections" list on the home page: a collage of the collection's
 * pictures, its name and item count. The whole row is a link to the collection's own page,
 * which shows all of its items.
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
      fields: "id,thumbnail,*images",
    },
  })

  if (!pricedProducts?.length) {
    return null
  }

  const count = pricedProducts.length

  return (
    <LocalizedClientLink
      href={`/collections/${collection.handle}`}
      className="group block hover:bg-ooncraft-linen/50 transition-colors duration-200"
    >
      <div className="content-container flex items-center justify-between gap-4 py-6">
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
        <span className="flex-none flex items-center gap-2 text-sm font-medium text-ooncraft-bark group-hover:text-ooncraft-forest transition-colors">
          <span className="hidden small:inline">View collection</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          >
            <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </LocalizedClientLink>
  )
}
