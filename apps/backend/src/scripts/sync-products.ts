import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createInventoryLevelsWorkflow,
  createProductVariantsWorkflow,
  createProductsWorkflow,
  updateProductsWorkflow,
  uploadFilesWorkflow,
} from "@medusajs/medusa/core-flows"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { catalog, type Price, type VariantSpec } from "../data/catalog"

/**
 * Applies src/data/catalog.ts to the database this process is connected to.
 * Run it through the root helper so local and production stay in step:
 *   npm run catalog:sync -- both
 * (or directly: npx medusa exec ./src/scripts/sync-products.ts, DRY_RUN=1 for a preview)
 */

const DRY = process.env.DRY_RUN === "1"
const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
}

const priceMap = (prices: Array<{ currency_code?: string; amount?: number | null }> = []) =>
  Object.fromEntries(prices.filter((p) => p.currency_code).map((p) => [String(p.currency_code), Number(p.amount)]))
const samePrices = (a: Record<string, number>, b: Record<string, number>) =>
  Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k])
const oldest = <T extends { created_at?: string | Date }>(rows: T[]): T | undefined =>
  [...rows].sort((x, y) => +new Date(x.created_at as any) - +new Date(y.created_at as any))[0]

export default async function syncProducts({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const productService = container.resolve(Modules.PRODUCT)
  const repoRoot = path.resolve(process.cwd(), "..", "..")
  const summary = { created: [] as string[], updated: [] as string[], unchanged: [] as string[] }

  logger.info(`${DRY ? "[DRY RUN] " : ""}Syncing ${catalog.length} product(s) from src/data/catalog.ts`)

  // ---- shared lookups (oldest record wins if duplicates exist)
  const { data: profiles } = await query.graph({ entity: "shipping_profile", fields: ["id", "created_at"], filters: { type: "default" } })
  const { data: channels } = await query.graph({ entity: "sales_channel", fields: ["id", "name", "created_at"] })
  const { data: locations } = await query.graph({ entity: "stock_location", fields: ["id", "created_at"] })
  const shippingProfile = oldest(profiles as any[])
  const salesChannel = oldest(channels as any[])
  const stockLocation = oldest(locations as any[])
  if (!shippingProfile || !salesChannel || !stockLocation) {
    throw new Error("Missing default shipping profile, sales channel or stock location.")
  }

  // ---- helpers that reuse or create the supporting records
  const getType = async (value: string) => {
    let [t] = await productService.listProductTypes({ value })
    if (!t && !DRY) [t] = await productService.createProductTypes([{ value }])
    return t
  }
  const getCollection = async (c: { title: string; handle: string }) => {
    let [x] = await productService.listProductCollections({ handle: c.handle })
    if (!x && !DRY) [x] = await productService.createProductCollections([c])
    return x
  }
  const getCategory = async (c: { name: string; handle: string; renamedFrom?: string }) => {
    let [x] = await productService.listProductCategories({ handle: c.handle })
    if (!x && c.renamedFrom) {
      // an older category that is being renamed: keep it (and its products) instead of creating a second one
      const [old] = await productService.listProductCategories({ handle: c.renamedFrom })
      if (old && !DRY) x = await productService.updateProductCategories(old.id, { name: c.name, handle: c.handle })
      else if (old) x = old
    }
    if (!x && !DRY) [x] = await productService.createProductCategories([{ name: c.name, handle: c.handle, is_active: true, is_internal: false }])
    return x
  }
  const getTagIds = async (tags: string[]) => {
    const have = await productService.listProductTags({ value: tags })
    const missing = tags.filter((t) => !have.some((h) => h.value === t))
    const made = missing.length && !DRY ? await productService.createProductTags(missing.map((value) => ({ value }))) : []
    return [...have, ...made].map((t) => t.id)
  }

  // ---- images: returns public URLs; uploads only when the picture files changed
  const imageHash = (files: string[]) => {
    const h = crypto.createHash("sha1")
    for (const f of files) h.update(fs.readFileSync(path.join(repoRoot, f)))
    return h.digest("hex").slice(0, 16)
  }
  const publishImages = async (files: string[], hash: string): Promise<string[]> => {
    const urls: string[] = []
    if (process.env.S3_BUCKET) {
      const { result } = await uploadFilesWorkflow(container).run({
        input: {
          files: files.map((f) => ({
            filename: path.basename(f),
            mimeType: MIME[path.extname(f).toLowerCase()] ?? "application/octet-stream",
            content: fs.readFileSync(path.join(repoRoot, f)).toString("base64"),
            access: "public" as const,
          })),
        },
      })
      return result.map((r: any) => r.url)
    }
    const staticDir = path.join(process.cwd(), "static")
    fs.mkdirSync(staticDir, { recursive: true })
    const backendUrl = (process.env.BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")
    for (const f of files) {
      const name = `${hash.slice(0, 8)}-${path.basename(f)}`
      const dest = path.join(staticDir, name)
      if (!fs.existsSync(dest)) fs.copyFileSync(path.join(repoRoot, f), dest)
      urls.push(`${backendUrl}/static/${name}`)
    }
    return urls
  }

  const stockVariant = async (sku: string, quantity: number) => {
    const {
      data: [v],
    } = await query.graph({ entity: "product_variant", fields: ["id", "inventory_items.inventory_item_id"], filters: { sku } })
    const itemId = (v as any)?.inventory_items?.[0]?.inventory_item_id
    if (!itemId) return logger.warn(`  no inventory item for ${sku}; set stock in Admin`)
    await createInventoryLevelsWorkflow(container).run({
      input: { inventory_levels: [{ inventory_item_id: itemId, location_id: stockLocation.id, stocked_quantity: quantity }] },
    })
    logger.info(`  stocked ${quantity} × ${sku}`)
  }

  // ---- main loop
  for (const spec of catalog) {
    logger.info(`• ${spec.handle}`)
    for (const f of spec.images) {
      if (!fs.existsSync(path.join(repoRoot, f))) throw new Error(`${spec.handle}: image not found: ${f}`)
    }
    const status = spec.status === "draft" ? ProductStatus.DRAFT : ProductStatus.PUBLISHED
    const hash = imageHash(spec.images)

    const {
      data: [existing],
    } = await query.graph({
      entity: "product",
      fields: [
        "id", "handle", "title", "subtitle", "description", "status", "material", "origin_country", "hs_code",
        "weight", "length", "width", "height", "thumbnail", "metadata", "type_id", "collection_id",
        "categories.id", "tags.id", "images.url",
        "variants.id", "variants.sku", "variants.prices.amount", "variants.prices.currency_code",
      ],
      filters: { handle: spec.handle },
    })

    const type = await getType(spec.type)
    const collection = spec.collection ? await getCollection(spec.collection) : undefined
    const category = await getCategory(spec.category)
    const tagIds = await getTagIds(spec.tags)

    // ======================================================== CREATE
    if (!existing) {
      if (DRY) {
        logger.info(`  would CREATE (${spec.variants.length} variant(s), ${spec.images.length} image(s))`)
        summary.created.push(spec.handle)
        continue
      }
      const urls = await publishImages(spec.images, hash)
      const {
        result: [product],
      } = await createProductsWorkflow(container).run({
        input: {
          products: [
            {
              title: spec.title,
              subtitle: spec.subtitle,
              handle: spec.handle,
              description: spec.description,
              status,
              is_giftcard: false,
              discountable: true,
              thumbnail: urls[0],
              images: urls.map((url) => ({ url })),
              type_id: type.id,
              collection_id: collection?.id,
              category_ids: [category.id],
              tag_ids: tagIds,
              shipping_profile_id: shippingProfile.id,
              sales_channels: [{ id: salesChannel.id }],
              material: spec.material,
              origin_country: spec.originCountry,
              hs_code: spec.hsCode,
              weight: spec.weight,
              length: spec.length,
              width: spec.width,
              height: spec.height,
              metadata: { source_images: hash, colours: spec.colours },
              options: [{ title: spec.optionTitle, values: spec.variants.map((v) => v.value) }],
              variants: spec.variants.map((v) => ({
                title: v.value,
                sku: v.sku,
                manage_inventory: true,
                allow_backorder: false,
                options: { [spec.optionTitle]: v.value },
                prices: v.prices ?? spec.prices ?? [],
              })),
            },
          ],
        },
      })
      logger.info(`  created ${product.id}`)
      for (const v of spec.variants) if (v.stock) await stockVariant(v.sku, v.stock)
      summary.created.push(spec.handle)
      continue
    }

    // ======================================================== UPDATE
    const changes: string[] = []
    const update: Record<string, unknown> = {}
    const e: any = existing
    const scalar = (key: string, want: unknown, have: unknown, field = key) => {
      if (want === undefined) return
      if (String(want ?? "") !== String(have ?? "")) {
        update[field] = want
        changes.push(key)
      }
    }
    scalar("title", spec.title, e.title)
    scalar("subtitle", spec.subtitle, e.subtitle)
    scalar("description", spec.description, e.description)
    scalar("status", status, e.status)
    scalar("material", spec.material, e.material)
    scalar("origin_country", spec.originCountry, e.origin_country, "origin_country")
    scalar("hs_code", spec.hsCode, e.hs_code, "hs_code")
    scalar("weight", spec.weight, e.weight)
    scalar("length", spec.length, e.length)
    scalar("width", spec.width, e.width)
    scalar("height", spec.height, e.height)
    if (type.id !== e.type_id) (update.type_id = type.id), changes.push("type")
    if ((collection?.id ?? null) !== (e.collection_id ?? null)) (update.collection_id = collection?.id ?? null), changes.push("collection")
    const haveCats = (e.categories ?? []).map((c: any) => c.id).sort().join(",")
    if (category.id !== haveCats) (update.category_ids = [category.id]), changes.push("category")
    const haveTags = (e.tags ?? []).map((t: any) => t.id).sort().join(",")
    if ([...tagIds].sort().join(",") !== haveTags) (update.tag_ids = tagIds), changes.push("tags")

    // images: upload only if the picture files changed. An existing product with no record yet
    // (created by the old seed script) is "adopted" when it already has the same number of pictures.
    const knownHash = e.metadata?.source_images
    const adopt = !knownHash && (e.images?.length ?? 0) === spec.images.length
    if (knownHash !== hash) {
      if (adopt) {
        update.metadata = { ...(e.metadata ?? {}), source_images: hash }
        changes.push("image-record")
      } else {
        changes.push("images")
        if (!DRY) {
          const urls = await publishImages(spec.images, hash)
          update.images = urls.map((url) => ({ url }))
          update.thumbnail = urls[0]
          update.metadata = { ...(e.metadata ?? {}), source_images: hash }
        }
      }
    }

    // colours (used by the shop's Colour filter) live in product metadata
    const haveColours = JSON.stringify(e.metadata?.colours ?? [])
    if (haveColours !== JSON.stringify(spec.colours)) {
      update.metadata = { ...(update.metadata ?? e.metadata ?? {}), colours: spec.colours }
      changes.push("colours")
    }

    // variants: prices of existing SKUs; brand-new SKUs get created
    const variantUpdates: Array<{ id: string; prices: Price[] }> = []
    const newVariants: VariantSpec[] = []
    for (const v of spec.variants) {
      const found = (e.variants ?? []).find((x: any) => x.sku === v.sku)
      const want = v.prices ?? spec.prices ?? [] // no prices listed = show no price
      if (!found) {
        newVariants.push(v)
        changes.push(`+variant ${v.sku}`)
      } else if (!samePrices(priceMap(found.prices), priceMap(want))) {
        variantUpdates.push({ id: found.id, prices: want })
        changes.push(`prices ${v.sku}`)
      }
    }

    if (!changes.length) {
      logger.info("  unchanged")
      summary.unchanged.push(spec.handle)
      continue
    }
    logger.info(`  ${DRY ? "would UPDATE" : "updating"}: ${changes.join(", ")}`)
    summary.updated.push(spec.handle)
    if (DRY) continue

    if (Object.keys(update).length) {
      await updateProductsWorkflow(container).run({ input: { selector: { id: e.id }, update: update as any } })
    }
    if (variantUpdates.length) {
      await updateProductsWorkflow(container).run({
        input: { products: [{ id: e.id, variants: variantUpdates }] as any },
      })
    }
    if (newVariants.length) {
      // register the new option values on this product (existing values are left untouched), then add the variants
      const {
        data: [withOpts],
      } = await query.graph({ entity: "product", fields: ["options.id", "options.title"], filters: { id: e.id } })
      const opt: any = (withOpts as any)?.options?.find((o: any) => o.title === spec.optionTitle)
      if (!opt) throw new Error(`${spec.handle}: option "${spec.optionTitle}" not found on the product`)
      await productService.updateProductOptionValuesOnProduct({
        product_id: e.id,
        product_option_id: opt.id,
        add: newVariants.map((v) => ({ value: v.value })),
      } as any)
      await createProductVariantsWorkflow(container).run({
        input: {
          product_variants: newVariants.map((v) => ({
            product_id: e.id,
            title: v.value,
            sku: v.sku,
            manage_inventory: true,
            allow_backorder: false,
            options: { [spec.optionTitle]: v.value },
            prices: v.prices ?? spec.prices ?? [],
          })) as any,
        },
      })
      for (const v of newVariants) if (v.stock) await stockVariant(v.sku, v.stock)
    }
  }

  logger.info(
    `${DRY ? "[DRY RUN] " : ""}Done. created: ${summary.created.length}, updated: ${summary.updated.length}, unchanged: ${summary.unchanged.length}`
  )
}
