import { HttpTypes } from "@medusajs/types"

export const CATEGORY_QUERY_KEY = "category"
export const COLOUR_QUERY_KEY = "colour"

export type ProductFilters = {
  /** Category handles */
  categories: string[]
  /** Colour names, as written in the catalog (e.g. "Pink") */
  colours: string[]
}

export const NO_FILTERS: ProductFilters = { categories: [], colours: [] }

type SearchParamsLike =
  | URLSearchParams
  | Record<string, string | string[] | undefined>

const readAll = (searchParams: SearchParamsLike, key: string): string[] => {
  let raw: string[]
  if (typeof (searchParams as URLSearchParams).getAll === "function") {
    raw = (searchParams as URLSearchParams).getAll(key)
  } else {
    const v = (searchParams as Record<string, string | string[] | undefined>)[key]
    raw = Array.isArray(v) ? v : v ? [v] : []
  }
  return Array.from(
    new Set(raw.flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean))
  )
}

export const parseProductFilters = (
  searchParams: SearchParamsLike
): ProductFilters => ({
  categories: readAll(searchParams, CATEGORY_QUERY_KEY),
  colours: readAll(searchParams, COLOUR_QUERY_KEY),
})

/** Colours listed for a product in its metadata (set from the catalog). */
export const productColours = (product: HttpTypes.StoreProduct): string[] => {
  const raw = (product.metadata as Record<string, unknown> | null | undefined)
    ?.colours
  return Array.isArray(raw) ? raw.filter((c): c is string => typeof c === "string") : []
}

/** Within one filter: any match. Between filters: all must match. */
export const filterProducts = (
  products: HttpTypes.StoreProduct[],
  filters: ProductFilters
) => {
  const wantColours = filters.colours.map((c) => c.toLowerCase())
  return products.filter((p) => {
    if (
      filters.categories.length &&
      !(p.categories ?? []).some((c) => filters.categories.includes(c.handle))
    ) {
      return false
    }
    if (wantColours.length) {
      const have = productColours(p).map((c) => c.toLowerCase())
      if (!wantColours.some((c) => have.includes(c))) return false
    }
    return true
  })
}

export type FilterFacets = {
  categories: { handle: string; name: string; count: number }[]
  colours: { name: string; count: number }[]
}

export const buildFacets = (products: HttpTypes.StoreProduct[]): FilterFacets => {
  const cats = new Map<string, { handle: string; name: string; count: number }>()
  const cols = new Map<string, { name: string; count: number }>()
  for (const p of products) {
    for (const c of p.categories ?? []) {
      const e = cats.get(c.handle) ?? { handle: c.handle, name: c.name, count: 0 }
      e.count++
      cats.set(c.handle, e)
    }
    for (const name of productColours(p)) {
      const key = name.toLowerCase()
      const e = cols.get(key) ?? { name, count: 0 }
      e.count++
      cols.set(key, e)
    }
  }
  return {
    categories: Array.from(cats.values()).sort((a, b) => a.name.localeCompare(b.name)),
    colours: Array.from(cols.values()).sort((a, b) => a.name.localeCompare(b.name)),
  }
}

/** Dot colours for the Colour filter. Unknown names get a neutral dot. */
export const COLOUR_SWATCHES: Record<string, string> = {
  black: "#222222",
  white: "#ffffff",
  grey: "#9a9a9a",
  cream: "#f3e9d2",
  beige: "#d9c3a0",
  brown: "#7a5236",
  red: "#c62828",
  pink: "#f06292",
  orange: "#f57c00",
  yellow: "#fbc02d",
  green: "#43a047",
  turquoise: "#26c6da",
  blue: "#1e66d0",
  navy: "#1a2b5f",
  purple: "#7e3fa8",
  multicolour: "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)",
}
