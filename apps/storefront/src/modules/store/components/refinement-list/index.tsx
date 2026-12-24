"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo } from "react"
import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDownMini } from "@medusajs/icons"
import clsx from "clsx"

import {
  OPTION_VALUE_QUERY_KEY,
  parseOptionValueIds,
} from "@lib/util/product-option-filters"
import OptionsPicker from "./options-picker"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  hideOptionsPicker?: boolean
  "data-testid"?: string
}

const CollapsibleSection = ({
  title,
  value,
  children,
}: {
  title: string
  value: string
  children: React.ReactNode
}) => (
  <Accordion.Item
    value={value}
    className="border-b border-ooncraft-wool/30 last:border-b-0"
  >
    <Accordion.Header>
      <Accordion.Trigger className="group flex w-full items-center justify-between py-3 text-left focus:outline-none">
        <span className="text-xs uppercase tracking-widest font-semibold text-ooncraft-stone group-hover:text-ooncraft-bark transition-colors">
          {title}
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

const RefinementList = ({
  sortBy,
  hideOptionsPicker = false,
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
      const currentQuery = searchParams.toString()
      const nextPath = queryString ? `${pathname}?${queryString}` : pathname
      const currentPath = currentQuery ? `${pathname}?${currentQuery}` : pathname
      if (nextPath !== currentPath) {
        router.push(nextPath)
      }
    },
    [pathname, router, searchParams]
  )

  const setQueryParams = (name: string, value: string) =>
    updateQueryParams((params) => params.set(name, value))

  const selectedOptionValueIds = useMemo(
    () => parseOptionValueIds(searchParams),
    [searchParams]
  )

  const setOptionValueIds = (valueIds: string[]) =>
    updateQueryParams((params) => {
      params.delete(OPTION_VALUE_QUERY_KEY)
      valueIds.forEach((valueId) => params.append(OPTION_VALUE_QUERY_KEY, valueId))
    })

  return (
    <Accordion.Root
      type="multiple"
      defaultValue={["sort", "options"]}
      data-testid={dataTestId}
    >
      <CollapsibleSection title="Sort by" value="sort">
        <SortProducts
          sortBy={sortBy}
          setQueryParams={setQueryParams}
          data-testid={dataTestId}
        />
      </CollapsibleSection>

      {!hideOptionsPicker && (
        <CollapsibleSection title="Filter by" value="options">
          <OptionsPicker
            selectedValueIds={selectedOptionValueIds}
            setOptionValueIds={setOptionValueIds}
          />
        </CollapsibleSection>
      )}
    </Accordion.Root>
  )
}

export default RefinementList
