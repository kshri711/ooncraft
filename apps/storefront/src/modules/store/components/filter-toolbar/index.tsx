import { getFilterFacets } from "@lib/data/filter-facets"
import FilterDrawer from "@modules/store/components/filter-drawer"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

/** The "Filter & Sort" bar used on the shop, collection and category pages. */
export default async function FilterToolbar({
  sortBy,
  countryCode,
  collectionId,
  categoryId,
}: {
  sortBy: SortOptions
  countryCode: string
  collectionId?: string
  categoryId?: string
}) {
  const facets = await getFilterFacets({ countryCode, collectionId, categoryId })

  return (
    <div className="border-b border-ooncraft-wool/20 bg-ooncraft-cream">
      <div className="content-container py-3 flex items-center gap-4">
        <FilterDrawer
          sortBy={sortBy}
          facets={facets}
          hideCategory={!!categoryId}
        />
      </div>
    </div>
  )
}
