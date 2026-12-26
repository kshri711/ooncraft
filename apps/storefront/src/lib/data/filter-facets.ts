"use server"

import { buildFacets, FilterFacets } from "@lib/util/product-filters"
import { listProducts } from "./products"

/** The categories and colours that exist among the products being browsed. */
export const getFilterFacets = async ({
  countryCode,
  collectionId,
  categoryId,
}: {
  countryCode: string
  collectionId?: string
  categoryId?: string
}): Promise<FilterFacets> => {
  const {
    response: { products },
  } = await listProducts({
    pageParam: 0,
    countryCode,
    queryParams: {
      limit: 100,
      ...(collectionId ? { collection_id: [collectionId] } : {}),
      ...(categoryId ? { category_id: [categoryId] } : {}),
    },
  })
  return buildFacets(products)
}
