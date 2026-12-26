import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import FilterToolbar from "@modules/store/components/filter-toolbar"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import { HttpTypes } from "@medusajs/types"
import { ProductFilters } from "@lib/util/product-filters"

export default function CollectionTemplate({
  sortBy,
  collection,
  page,
  countryCode,
  filters,
}: {
  sortBy?: SortOptions
  collection: HttpTypes.StoreCollection
  page?: string
  countryCode: string
  filters?: ProductFilters
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  return (
    <>
      {/* Page header (same look as the shop page) */}
      <div className="bg-ooncraft-linen border-b border-ooncraft-wool/20">
        <div className="content-container py-10">
          <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-2">
            Collection
          </p>
          <h1 className="section-heading" data-testid="collection-page-title">
            {collection.title}
          </h1>
        </div>
      </div>

      <FilterToolbar
        sortBy={sort}
        countryCode={countryCode}
        collectionId={collection.id}
      />

      <div className="content-container py-8" data-testid="category-container">
        <Suspense
          fallback={
            <SkeletonProductGrid
              numberOfProducts={collection.products?.length}
            />
          }
        >
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            collectionId={collection.id}
            countryCode={countryCode}
            filters={filters}
          />
        </Suspense>
      </div>
    </>
  )
}
