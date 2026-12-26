import Image from "next/image"
import { HttpTypes } from "@medusajs/types"

const MAX_IMAGES = 4

/**
 * Small square collage built from up to 4 product pictures of a collection.
 *  1 picture  → one full tile
 *  2 pictures → two tiles side by side
 *  3 pictures → one tall tile on the left, two stacked on the right
 *  4 pictures → 2 × 2 grid
 */
export default function CollectionCollage({
  products,
  className = "",
}: {
  products: HttpTypes.StoreProduct[]
  className?: string
}) {
  const urls = products
    .map((p) => p.thumbnail || p.images?.[0]?.url)
    .filter((u): u is string => !!u)
    .slice(0, MAX_IMAGES)

  if (!urls.length) {
    return null
  }

  const layout =
    urls.length === 1
      ? "grid-cols-1 grid-rows-1"
      : urls.length === 2
      ? "grid-cols-2 grid-rows-1"
      : "grid-cols-2 grid-rows-2"

  return (
    <div
      aria-hidden="true"
      className={`grid gap-0.5 overflow-hidden rounded-xl bg-ooncraft-linen ${layout} ${className}`}
    >
      {urls.map((url, i) => (
        <div
          key={url}
          className={`relative overflow-hidden ${
            urls.length === 3 && i === 0 ? "row-span-2" : ""
          }`}
        >
          <Image
            src={url}
            alt=""
            fill
            quality={50}
            sizes="(max-width: 1024px) 80px, 112px"
            className="object-cover object-center"
            draggable={false}
          />
        </div>
      ))}
    </div>
  )
}
