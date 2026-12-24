import { Metadata } from "next"

import FeaturedProducts from "@modules/home/components/featured-products"
import CollectionBar from "@modules/home/components/collection-bar"
import FeaturedGrid from "@modules/home/components/featured-grid"
import ValueProps from "@modules/home/components/value-props"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"

export const metadata: Metadata = {
  title: "Ooncraft — Handcrafted Goods",
  description:
    "Discover beautifully handcrafted wool and textile goods. Shop our curated collection of artisan products made with care.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const { collections } = await listCollections({
    fields: "id, handle, title",
  })

  if (!collections || !region) {
    return null
  }

  return (
    <>
      <CollectionBar collections={collections} />
      <FeaturedGrid region={region} />
      <div>
        <ul className="flex flex-col divide-y divide-ooncraft-linen">
          <FeaturedProducts collections={collections} region={region} />
        </ul>
      </div>
      <ValueProps />
    </>
  )
}
