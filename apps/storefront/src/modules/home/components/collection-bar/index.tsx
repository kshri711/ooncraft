import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Slim row of collection links shown at the very top of the home page.
 * Scrolls horizontally on small screens.
 */
export default function CollectionBar({
  collections,
}: {
  collections: HttpTypes.StoreCollection[]
}) {
  const chip =
    "flex-none px-5 py-2 rounded-full border border-ooncraft-bark/40 text-sm font-medium text-ooncraft-bark hover:bg-ooncraft-bark hover:text-ooncraft-cream transition-colors duration-200 whitespace-nowrap"

  return (
    <section className="bg-ooncraft-linen border-b border-ooncraft-stone/10">
      <div className="content-container py-4 flex items-center gap-4">
        <p className="hidden small:block flex-none text-xs uppercase tracking-widest text-ooncraft-stone font-semibold">
          Shop by collection
        </p>
        <nav
          aria-label="Collections"
          className="flex items-center gap-3 overflow-x-auto no-scrollbar -mx-6 px-6 small:mx-0 small:px-0"
        >
          <LocalizedClientLink
            href="/store"
            className="flex-none px-5 py-2 rounded-full bg-ooncraft-bark text-ooncraft-cream text-sm font-medium whitespace-nowrap hover:bg-ooncraft-forest transition-colors duration-200"
          >
            All products
          </LocalizedClientLink>
          {collections.map((c) => (
            <LocalizedClientLink
              key={c.id}
              href={`/collections/${c.handle}`}
              className={chip}
            >
              {c.title}
            </LocalizedClientLink>
          ))}
        </nav>
      </div>
    </section>
  )
}
