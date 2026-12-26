import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

const STOREFRONT_URL = process.env.STOREFRONT_URL || "http://localhost:8000"
const REVALIDATION_SECRET = process.env.REVALIDATION_SECRET

async function revalidateStorefront(tags: string[]) {
  try {
    const res = await fetch(`${STOREFRONT_URL}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(REVALIDATION_SECRET
          ? { "x-revalidation-secret": REVALIDATION_SECRET }
          : {}),
      },
      body: JSON.stringify({ tags }),
    })

    if (!res.ok) {
      console.error(`[revalidate] Storefront returned ${res.status}`)
    } else {
      console.log(`[revalidate] Invalidated tags: ${tags.join(", ")}`)
    }
  } catch (err) {
    console.error("[revalidate] Failed to reach storefront:", err)
  }
}

export default async function storefrontRevalidateHandler({
  event,
}: SubscriberArgs<{ id: string }>) {
  const tagsMap: Record<string, string[]> = {
    "product.created": ["products"],
    "product.updated": ["products"],
    "product.deleted": ["products"],
    "product-category.created": ["categories", "products"],
    "product-category.updated": ["categories", "products"],
    "product-category.deleted": ["categories", "products"],
    "product-collection.created": ["collections", "products"],
    "product-collection.updated": ["collections", "products"],
    "product-collection.deleted": ["collections", "products"],
    // Sizes/variants, prices and stock edited on their own (e.g. only a price in Admin)
    "product-variant.created": ["products"],
    "product-variant.updated": ["products"],
    "product-variant.deleted": ["products"],
    "pricing.price.created": ["products"],
    "pricing.price.updated": ["products"],
    "pricing.price.deleted": ["products"],
    "inventory.inventory-level.created": ["products"],
    "inventory.inventory-level.updated": ["products"],
    "inventory.inventory-level.deleted": ["products"],
  }

  const tags = tagsMap[event.name] ?? ["products"]
  await revalidateStorefront(tags)
}

export const config: SubscriberConfig = {
  event: [
    "product.created",
    "product.updated",
    "product.deleted",
    "product-category.created",
    "product-category.updated",
    "product-category.deleted",
    "product-collection.created",
    "product-collection.updated",
    "product-collection.deleted",
    "product-variant.created",
    "product-variant.updated",
    "product-variant.deleted",
    "pricing.price.created",
    "pricing.price.updated",
    "pricing.price.deleted",
    "inventory.inventory-level.created",
    "inventory.inventory-level.updated",
    "inventory.inventory-level.deleted",
  ],
}
