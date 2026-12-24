import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"

export default async function ProductPreview({
  product,
  isFeatured,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const isNew =
    product.created_at
      ? Date.now() - new Date(product.created_at).getTime() < 30 * 24 * 60 * 60 * 1000
      : false

  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group block">
      <div data-testid="product-wrapper">
        {/* Image container with overflow for zoom effect */}
        <div className="relative overflow-hidden rounded-large aspect-[4/5] bg-ooncraft-linen">
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            size="full"
            isFeatured={isFeatured}
          />

          {/* "New" badge */}
          {isNew && (
            <span className="absolute top-3 left-3 bg-ooncraft-forest text-ooncraft-cream text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full">
              New
            </span>
          )}

          {/* Quick view overlay on hover */}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center py-3 bg-ooncraft-charcoal/70 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <span className="text-ooncraft-cream text-xs font-semibold tracking-widest uppercase">
              Quick View
            </span>
          </div>
        </div>

        {/* Card text */}
        <div className="mt-4">
          <p
            className="text-sm font-semibold text-ooncraft-charcoal truncate"
            data-testid="product-title"
          >
            {product.title}
          </p>
          {product.collection && (
            <p className="text-xs text-ooncraft-stone mt-0.5 truncate">
              {product.collection.title}
            </p>
          )}
        </div>
      </div>
    </LocalizedClientLink>
  )
}
