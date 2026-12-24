import { Suspense } from "react"

import { OptionValueIds } from "@lib/util/product-option-filters"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import FilterDrawer from "@modules/store/components/filter-drawer"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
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

      {/* Toolbar: filter trigger + result count */}
      <div className="border-b border-ooncraft-wool/20 bg-ooncraft-cream">
        <div className="content-container py-3 flex items-center gap-4">
          <FilterDrawer sortBy={sort} />
        </div>
      </div>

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
            optionValueIds={optionValueIds}
          />
        </Suspense>
      </div>
    </>
  )
}

export default StoreTemplate
