/**
 * THE PRODUCT LIST.
 *
 * This file is the single source of truth for the shop's products. Edit it, then run
 *   npm run catalog:sync -- both          (from the repo root)
 * to apply the same list to your local database AND to production in one go.
 * See DEPLOYMENT.md → "Updating the product list".
 *
 * Rules the sync follows:
 *  - A product is matched by its `handle`. New handle → created. Existing handle → updated.
 *  - Removing a product from this file does NOT delete it (delete or archive it in Admin,
 *    or set `status: "draft"` here to hide it from the shop).
 *  - Stock (`stock`) is only set when a variant is first created. Later stock changes
 *    (sales, restocks) are managed in Admin and are never overwritten by the sync.
 *  - Prices are in major units: 499 = ₹499. Prices here overwrite prices edited in Admin.
 *  - `images` are paths relative to the repo root (the folder with `images/`), first one
 *    is the main/thumbnail picture. Re-uploaded only when the picture files change.
 */

export type Price = { currency_code: string; amount: number }

export type VariantSpec = {
  /** Value of the product option, e.g. "Free Size", "S", "Red". */
  value: string
  sku: string
  /** Initial stock, applied only when the variant is first created. */
  stock?: number
  /** Overrides the product-level prices for this variant. */
  prices?: Price[]
}

export type ProductSpec = {
  handle: string
  title: string
  subtitle?: string
  description: string
  /** "published" shows it in the shop, "draft" hides it. Default: published. */
  status?: "published" | "draft"
  images: string[]
  type: string
  collection: { title: string; handle: string }
  category: { name: string; handle: string }
  tags: string[]
  material?: string
  originCountry?: string
  hsCode?: string
  /** grams / centimetres */
  weight?: number
  length?: number
  width?: number
  height?: number
  /** Name of the option the variants differ by, e.g. "Size" or "Colour". */
  optionTitle: string
  variants: VariantSpec[]
  /** Default prices for all variants. */
  prices: Price[]
}

const STANDARD_PRICES = (inr: number, eur: number, usd: number): Price[] => [
  { currency_code: "inr", amount: inr },
  { currency_code: "eur", amount: eur },
  { currency_code: "usd", amount: usd },
]

export const catalog: ProductSpec[] = [
  {
    handle: "rainbow-striped-crochet-beanie",
    title: "Rainbow Striped Crochet Winter Beanie",
    subtitle: "Handmade multicolour wool-blend cap",
    description: [
      "A cheerful handmade crochet beanie worked in bold rainbow stripes: red, yellow, green, sky blue and navy, each separated by crisp white bands, finished with a deep purple ribbed brim. Soft, stretchy and snug, it's made to keep you warm through winter in style.",
      "Crocheted by hand, so every piece is slightly unique. Hand wash cold, reshape and dry flat.",
      "",
      "- Handmade crochet construction",
      "- Fold-up ribbed brim for a snug fit",
      "- Colour-blocked stripes, great for kids and adults",
      "- Hand wash cold, dry flat",
    ].join("\n"),
    images: ["images/winter_cap_1.png"],
    type: "Winter Cap",
    collection: { title: "Winter 2026", handle: "winter-2026" },
    category: { name: "Caps & Beanies", handle: "caps-beanies" },
    tags: ["beanie", "winter cap", "crochet", "handmade", "striped", "rainbow", "woolen", "unisex"],
    material: "Acrylic wool-blend yarn",
    originCountry: "IN",
    hsCode: "650500",
    weight: 100,
    length: 25,
    width: 20,
    height: 2,
    optionTitle: "Size",
    variants: [{ value: "Free Size", sku: "CAP-BEANIE-RAINBOW-OS", stock: 10 }],
    prices: STANDARD_PRICES(499, 6, 7),
  },

  {
    handle: "pink-speckled-crochet-baby-dress",
    title: "Pink Speckled Crochet Baby Dress",
    subtitle: "Handmade baby frock with pearl buttons & fluffy trim",
    description: [
      "A sweet handmade crochet frock for little ones, worked in soft baby-pink yarn flecked with berry-red speckles. The textured yoke closes with three pearl-pink buttons and a satin ribbon bow, and the airy shell-stitch skirt flows into a fluffy white hem with a bright orange-red stripe, repeated on the short sleeve cuffs. Two hand-made yarn flowers, one pink and one red, finish the front.",
      "Crocheted entirely by hand, so every dress is slightly unique. A lovely gift for birthdays, festive occasions and photoshoots.",
      "",
      "- Handmade crochet construction, soft on delicate skin",
      "- Pearl-style buttons and satin ribbon bow at the yoke",
      "- Fluffy white trim with orange-red stripe on hem and sleeves",
      "- Hand-made yarn flower accents",
      "- Hand wash cold, reshape and dry flat",
    ].join("\n"),
    images: ["images/pink_baby_dress_1.webp"],
    type: "Baby Dress",
    collection: { title: "Winter 2026", handle: "winter-2026" },
    category: { name: "Baby Wear", handle: "baby-wear" },
    tags: ["baby dress", "frock", "crochet", "handmade", "pink", "girls", "baby gift", "festive", "woolen"],
    material: "Soft acrylic wool-blend yarn",
    originCountry: "IN",
    hsCode: "611130",
    weight: 150,
    length: 35,
    width: 30,
    height: 3,
    optionTitle: "Size",
    variants: [
      { value: "0-6 Months", sku: "DRESS-BABY-PINK-0-6M", stock: 3 },
      { value: "6-12 Months", sku: "DRESS-BABY-PINK-6-12M", stock: 3 },
      { value: "1-2 Years", sku: "DRESS-BABY-PINK-1-2Y", stock: 3 },
    ],
    prices: STANDARD_PRICES(1199, 13, 14),
  },

  {
    handle: "pink-turquoise-chunky-crochet-clutch",
    title: "Pink & Turquoise Chunky Crochet Clutch",
    subtitle: "Handmade striped wristlet pouch with golden button",
    description: [
      "A bold handmade crochet clutch worked in chunky hot-pink yarn with turquoise stripes and a neat turquoise edging. The fold-over flap closes with a shiny golden button, and a braided wrist loop keeps it handy wherever you go. Roomy enough for your phone, keys, cards and lip balm.",
      "Crocheted by hand with thick, sturdy yarn, so it holds its shape and every piece is slightly unique. A cheerful gift for birthdays and festive occasions.",
      "",
      "- Handmade chunky crochet construction",
      "- Fold-over flap with golden button closure",
      "- Braided wrist loop",
      "- Colour-blocked pink and turquoise stripes",
      "- Spot clean or hand wash cold, dry flat",
    ].join("\n"),
    images: ["images/pink_turquoise_clutch_1.webp"],
    type: "Crochet Clutch",
    collection: { title: "Winter 2026", handle: "winter-2026" },
    category: { name: "Bags & Pouches", handle: "bags-pouches" },
    tags: ["clutch", "pouch", "wristlet", "crochet", "handmade", "pink", "turquoise", "gift", "accessory"],
    material: "Chunky acrylic wool-blend yarn",
    originCountry: "IN",
    hsCode: "420222",
    weight: 120,
    length: 22,
    width: 15,
    height: 4,
    optionTitle: "Size",
    variants: [{ value: "Free Size", sku: "BAG-CLUTCH-PINKTEAL-OS", stock: 5 }],
    prices: STANDARD_PRICES(649, 7, 8),
  },

  // ---- Add more products below by copying the block above. -------------------------
]
