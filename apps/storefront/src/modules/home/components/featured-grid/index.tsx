import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

const FEATURED_COUNT = 4

/**
 * Highlighted products grid shown right below the collection bar.
 * Currently picks the newest products; swap the `order` below (or filter by a
 * "featured" tag) to change how items are chosen.
 */
export default async function FeaturedGrid({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      limit: FEATURED_COUNT,
      order: "-created_at",
      fields: "*variants.calculated_price",
    },
  })

  if (!products?.length) {
    return null
  }

  return (
    <section className="content-container pt-10 pb-6 small:pt-14">
      <div className="flex items-end justify-between mb-8">
        <div className="section-heading-accent">
          <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-2">
            Featured
          </p>
          <h1 className="section-heading">Fresh from the loom</h1>
        </div>
        <LocalizedClientLink
          href="/store"
          className="text-sm text-ooncraft-bark hover:text-ooncraft-forest transition-colors font-medium"
        >
          View all →
        </LocalizedClientLink>
      </div>

      <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-10">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} isFeatured />
          </li>
        ))}
      </ul>
    </section>
  )
}
