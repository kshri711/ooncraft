import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  uploadFilesWorkflow,
} from "@medusajs/medusa/core-flows";
import fs from "node:fs";
import path from "node:path";

/**
 * Creates the "Rainbow Striped Crochet Winter Beanie" product together with
 * every prerequisite (type, collection, category, tags, image upload,
 * inventory level). Safe to re-run: existing records are reused and the
 * product is skipped if its handle already exists.
 *
 * Run from apps/backend:
 *   npx medusa exec ./src/scripts/seed-winter-cap.ts
 *
 * Everything below in CONFIG can be changed and the script re-run on a
 * fresh handle, or simply edited later in Medusa Admin.
 */

const CONFIG = {
  // Source image (relative to the repo root: woolcraft-store/)
  imageFile: "images/winter_cap_1.png",

  title: "Rainbow Striped Crochet Winter Beanie",
  subtitle: "Handmade multicolour wool-blend cap",
  handle: "rainbow-striped-crochet-beanie",
  description: [
    "A cheerful handmade crochet beanie worked in bold rainbow stripes: red, yellow, green, sky blue and navy, each separated by crisp white bands, finished with a deep purple ribbed brim. Soft, stretchy and snug, it's made to keep you warm through winter in style.",
    "Crocheted by hand, so every piece is slightly unique. Hand wash cold, reshape and dry flat.",
    "",
    "- Handmade crochet construction",
    "- Fold-up ribbed brim for a snug fit",
    "- Colour-blocked stripes, great for kids and adults",
    "- Hand wash cold, dry flat",
  ].join("\n"),

  type: "Winter Cap",
  collection: { title: "Winter 2026", handle: "winter-2026" },
  category: { name: "Caps & Beanies", handle: "caps-beanies" },
  tags: [
    "beanie",
    "winter cap",
    "crochet",
    "handmade",
    "striped",
    "rainbow",
    "woolen",
    "unisex",
  ],

  // Attributes (estimates: verify and edit in Admin)
  material: "Acrylic wool-blend yarn",
  originCountry: "IN",
  hsCode: "650500",
  weight: 100, // grams
  length: 25, // cm
  width: 20,
  height: 2,

  // Variant (single size)
  optionTitle: "Size",
  optionValue: "Free Size",
  sku: "CAP-BEANIE-RAINBOW-OS",
  stockQuantity: 10,
  // Medusa v2 stores prices in major units (499 = ₹499)
  prices: [
    { currency_code: "inr", amount: 499 },
    { currency_code: "eur", amount: 6 },
    { currency_code: "usd", amount: 7 },
  ],

  status: ProductStatus.PUBLISHED,
};

export default async function seedWinterCap({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const productService = container.resolve(Modules.PRODUCT);

  // Skip if the product already exists
  const { data: existing } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
    filters: { handle: CONFIG.handle },
  });
  if (existing.length) {
    logger.info(
      `Product "${CONFIG.handle}" already exists (${existing[0].id}). Nothing to do.`
    );
    return;
  }

  // ---- 1. Image: copy into the backend's static folder (served by the local file provider)
  const repoRoot = path.resolve(process.cwd(), "..", "..");
  const source = path.join(repoRoot, CONFIG.imageFile);
  if (!fs.existsSync(source)) {
    throw new Error(`Image not found: ${source}`);
  }
  const baseName = path.basename(source);
  let imageUrl: string;

  if (process.env.S3_BUCKET) {
    // Production: upload through Medusa's file module (S3 / Supabase / R2).
    const {
      result: [uploaded],
    } = await uploadFilesWorkflow(container).run({
      input: {
        files: [
          {
            filename: baseName,
            mimeType: "image/png",
            content: fs.readFileSync(source).toString("base64"),
            access: "public",
          },
        ],
      },
    });
    imageUrl = uploaded.url;
  } else {
    // Local development: copy into backend/static (served by the local file provider).
    const staticDir = path.join(process.cwd(), "static");
    fs.mkdirSync(staticDir, { recursive: true });
    let staticName = fs
      .readdirSync(staticDir)
      .find((f) => f.endsWith(`-${baseName}`));
    if (!staticName) {
      staticName = `${Date.now()}-${baseName}`;
      fs.copyFileSync(source, path.join(staticDir, staticName));
    }
    const backendUrl = (process.env.BACKEND_URL || "http://localhost:9000").replace(/\/$/, "");
    imageUrl = `${backendUrl}/static/${staticName}`;
  }
  logger.info(`Image available at ${imageUrl}`);

  // ---- 2. Type
  let [type] = await productService.listProductTypes({ value: CONFIG.type });
  if (!type) {
    [type] = await productService.createProductTypes([{ value: CONFIG.type }]);
    logger.info(`Created type "${CONFIG.type}"`);
  }

  // ---- 3. Collection
  let [collection] = await productService.listProductCollections({
    handle: CONFIG.collection.handle,
  });
  if (!collection) {
    [collection] = await productService.createProductCollections([CONFIG.collection]);
    logger.info(`Created collection "${CONFIG.collection.title}"`);
  }

  // ---- 4. Category
  let [category] = await productService.listProductCategories({
    handle: CONFIG.category.handle,
  });
  if (!category) {
    [category] = await productService.createProductCategories([
      { ...CONFIG.category, is_active: true, is_internal: false },
    ]);
    logger.info(`Created category "${CONFIG.category.name}"`);
  }

  // ---- 5. Tags
  const existingTags = await productService.listProductTags({ value: CONFIG.tags });
  const missingTags = CONFIG.tags.filter(
    (t) => !existingTags.some((e) => e.value === t)
  );
  const newTags = missingTags.length
    ? await productService.createProductTags(missingTags.map((value) => ({ value })))
    : [];
  const tagIds = [...existingTags, ...newTags].map((t) => t.id);
  if (missingTags.length) logger.info(`Created tags: ${missingTags.join(", ")}`);

  // ---- 6. Shipping profile, sales channel, stock location
  const {
    data: [shippingProfile],
  } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
    filters: { type: "default" },
  });
  const {
    data: [salesChannel],
  } = await query.graph({
    entity: "sales_channel",
    fields: ["id"],
    filters: { name: "Default Sales Channel" },
  });
  const {
    data: [stockLocation],
  } = await query.graph({ entity: "stock_location", fields: ["id"] });
  if (!shippingProfile || !salesChannel || !stockLocation) {
    throw new Error("Missing default shipping profile, sales channel or stock location.");
  }

  // ---- 7. Product
  const {
    result: [product],
  } = await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: CONFIG.title,
          subtitle: CONFIG.subtitle,
          handle: CONFIG.handle,
          description: CONFIG.description,
          status: CONFIG.status,
          is_giftcard: false,
          discountable: true,
          thumbnail: imageUrl,
          images: [{ url: imageUrl }],
          type_id: type.id,
          collection_id: collection.id,
          category_ids: [category.id],
          tag_ids: tagIds,
          shipping_profile_id: shippingProfile.id,
          sales_channels: [{ id: salesChannel.id }],
          material: CONFIG.material,
          origin_country: CONFIG.originCountry,
          hs_code: CONFIG.hsCode,
          weight: CONFIG.weight,
          length: CONFIG.length,
          width: CONFIG.width,
          height: CONFIG.height,
          options: [
            { title: CONFIG.optionTitle, values: [CONFIG.optionValue] },
          ],
          variants: [
            {
              title: CONFIG.optionValue,
              sku: CONFIG.sku,
              manage_inventory: true,
              allow_backorder: false,
              options: { [CONFIG.optionTitle]: CONFIG.optionValue },
              prices: CONFIG.prices,
            },
          ],
        },
      ],
    },
  });
  logger.info(`Created product ${product.id} (${product.handle})`);

  // ---- 8. Stock level for the new variant's inventory item
  const {
    data: [variant],
  } = await query.graph({
    entity: "product_variant",
    fields: ["id", "inventory_items.inventory_item_id"],
    filters: { sku: CONFIG.sku },
  });
  const inventoryItemId = variant?.inventory_items?.[0]?.inventory_item_id;
  if (inventoryItemId) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: [
          {
            inventory_item_id: inventoryItemId,
            location_id: stockLocation.id,
            stocked_quantity: CONFIG.stockQuantity,
          },
        ],
      },
    });
    logger.info(`Stocked ${CONFIG.stockQuantity} units at ${stockLocation.id}`);
  } else {
    logger.warn("No inventory item found for the variant; set stock manually in Admin.");
  }

  logger.info("Done. Open Admin → Products to review and edit.");
}
