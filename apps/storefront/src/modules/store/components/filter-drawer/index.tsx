"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { FilterFacets, parseProductFilters } from "@lib/util/product-filters"
import { XMark } from "@medusajs/icons"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

type FilterDrawerProps = {
  sortBy: SortOptions
  facets: FilterFacets
  hideCategory?: boolean
}

export default function FilterDrawer({
  sortBy,
  facets,
  hideCategory,
}: FilterDrawerProps) {
  const [open, setOpen] = useState(false)
  const searchParams = useSearchParams()
  const selected = parseProductFilters(searchParams)
  const activeCount =
    (hideCategory ? 0 : selected.categories.length) + selected.colours.length

  // Prevent body scroll while drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-full border border-ooncraft-wool/50 text-ooncraft-stone text-xs font-semibold uppercase tracking-widest hover:border-ooncraft-bark hover:text-ooncraft-bark transition-colors duration-200"
        aria-label="Open filters"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="8" y1="12" x2="16" y2="12" />
          <line x1="11" y1="18" x2="13" y2="18" />
        </svg>
        Filter &amp; Sort
        {activeCount > 0 && (
          <span className="text-[10px] bg-ooncraft-bark text-ooncraft-cream rounded-full px-1.5 py-0.5 leading-none">
            {activeCount}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ooncraft-charcoal/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Drawer panel */}
      <div
        className={[
          "fixed top-0 left-0 z-50 h-full w-[320px] bg-ooncraft-cream shadow-2xl flex flex-col",
          "transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        aria-modal="true"
        role="dialog"
        aria-label="Filters"
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-ooncraft-wool/30">
          <div>
            <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold">
              Filter &amp; Sort
            </p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="text-ooncraft-stone hover:text-ooncraft-bark transition-colors"
            aria-label="Close filters"
          >
            <XMark />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 no-scrollbar">
          <RefinementList
            sortBy={sortBy}
            facets={facets}
            hideCategory={hideCategory}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-ooncraft-wool/30">
          <button
            onClick={() => setOpen(false)}
            className="wool-btn-primary w-full justify-center"
          >
            Show Results
          </button>
        </div>
      </div>
    </>
  )
}
