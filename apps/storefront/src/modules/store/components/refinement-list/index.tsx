"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo } from "react"
import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDownMini } from "@medusajs/icons"
import clsx from "clsx"

import {
  CATEGORY_QUERY_KEY,
  COLOUR_QUERY_KEY,
  COLOUR_SWATCHES,
  FilterFacets,
  parseProductFilters,
} from "@lib/util/product-filters"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  facets: FilterFacets
  /** Hide the Category section (e.g. on a category page). */
  hideCategory?: boolean
  "data-testid"?: string
}

const CollapsibleSection = ({
  title,
  value,
  count,
  children,
}: {
  title: string
  value: string
  count?: number
  children: React.ReactNode
}) => (
  <Accordion.Item
    value={value}
    className="border-b border-ooncraft-wool/30 last:border-b-0"
  >
    <Accordion.Header>
      <Accordion.Trigger className="group flex w-full items-center justify-between py-3 text-left focus:outline-none">
        <span className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-ooncraft-stone group-hover:text-ooncraft-bark transition-colors">
          {title}
          {!!count && (
            <span className="text-[10px] bg-ooncraft-bark text-ooncraft-cream rounded-full px-1.5 py-0.5 leading-none tracking-normal">
              {count}
            </span>
          )}
        </span>
        <ChevronDownMini
          className={clsx(
            "text-ooncraft-stone transition-transform duration-200 ease-in-out",
            "group-data-[state=open]:rotate-180"
          )}
        />
      </Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Content className="overflow-hidden data-[state=open]:animate-accordion-open data-[state=closed]:animate-accordion-close">
      <div className="pb-4 pt-1">{children}</div>
    </Accordion.Content>
  </Accordion.Item>
)

const Chip = ({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={selected}
    className={clsx(
      "text-xs h-8 rounded-full px-3 flex items-center gap-2 transition-colors duration-150 border",
      selected
        ? "bg-ooncraft-bark text-ooncraft-cream border-ooncraft-bark"
        : "border-ooncraft-wool/50 text-ooncraft-stone hover:border-ooncraft-bark hover:text-ooncraft-bark"
    )}
  >
    {children}
  </button>
)

const RefinementList = ({
  sortBy,
  facets,
  hideCategory = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateQueryParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString())
      updater(params)
      params.delete("page")
      const queryString = params.toString()
      const nextPath = queryString ? `${pathname}?${queryString}` : pathname
      if (queryString !== searchParams.toString()) {
        router.push(nextPath, { scroll: false })
      }
    },
    [pathname, router, searchParams]
  )

  const selected = useMemo(() => parseProductFilters(searchParams), [searchParams])

  const toggle = (key: string, current: string[], value: string) =>
    updateQueryParams((params) => {
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
      params.delete(key)
      next.forEach((v) => params.append(key, v))
    })

  const clearAll = () =>
    updateQueryParams((params) => {
      params.delete(CATEGORY_QUERY_KEY)
      params.delete(COLOUR_QUERY_KEY)
    })

  const showCategories = !hideCategory && facets.categories.length > 0
  const showColours = facets.colours.length > 0
  const activeCount =
    (showCategories ? selected.categories.length : 0) +
    (showColours ? selected.colours.length : 0)

  return (
    <div data-testid={dataTestId}>
      <Accordion.Root
        type="multiple"
        defaultValue={["sort", "category", "colour"]}
      >
        <CollapsibleSection title="Sort by" value="sort">
          <SortProducts
            sortBy={sortBy}
            setQueryParams={(name, value) =>
              updateQueryParams((params) => params.set(name, value))
            }
            data-testid={dataTestId}
          />
        </CollapsibleSection>

        {showCategories && (
          <CollapsibleSection
            title="Category"
            value="category"
            count={selected.categories.length}
          >
            <div className="flex flex-wrap gap-1.5">
              {facets.categories.map((c) => (
                <Chip
                  key={c.handle}
                  selected={selected.categories.includes(c.handle)}
                  onClick={() =>
                    toggle(CATEGORY_QUERY_KEY, selected.categories, c.handle)
                  }
                >
                  {c.name}
                  <span className="opacity-60">{c.count}</span>
                </Chip>
              ))}
            </div>
          </CollapsibleSection>
        )}

        {showColours && (
          <CollapsibleSection
            title="Colour"
            value="colour"
            count={selected.colours.length}
          >
            <div className="flex flex-wrap gap-1.5">
              {facets.colours.map((c) => {
                const swatch = COLOUR_SWATCHES[c.name.toLowerCase()] ?? "#cfc7b8"
                return (
                  <Chip
                    key={c.name}
                    selected={selected.colours.includes(c.name)}
                    onClick={() =>
                      toggle(COLOUR_QUERY_KEY, selected.colours, c.name)
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-black/20 flex-none"
                      style={{ background: swatch }}
                    />
                    {c.name}
                  </Chip>
                )
              })}
            </div>
          </CollapsibleSection>
        )}
      </Accordion.Root>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="mt-4 text-xs underline text-ooncraft-stone hover:text-ooncraft-bark"
        >
          Clear all filters
        </button>
      )}
    </div>
  )
}

export default RefinementList
