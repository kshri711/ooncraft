import { Suspense } from "react"

import { ProductFilters } from "@lib/util/product-filters"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import FilterToolbar from "@modules/store/components/filter-toolbar"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
  sortBy,
  page,
  countryCode,
  filters,
}: {
  sortBy?: SortOptions
  page?: string
  countryCode: string
  filters?: ProductFilters
}) => {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  return (
    <>
      {/* Page header */}
      <div className="bg-ooncraft-linen border-b border-ooncraft-wool/20">
        <div className="content-container py-10">
          <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-2">
            Browse
          </p>
          <h1 className="section-heading" data-testid="store-page-title">
            All Products
          </h1>
        </div>
      </div>

      <FilterToolbar sortBy={sort} countryCode={countryCode} />

      {/* Products grid */}
      <div
        className="content-container py-8"
        data-testid="category-container"
      >
        <Suspense fallback={<SkeletonProductGrid />}>
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            countryCode={countryCode}
            filters={filters}
          />
        </Suspense>
      </div>
    </>
  )
}

export default StoreTemplate
