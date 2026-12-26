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
  /** Main colours of the piece, used by the shop's "Colour" filter (keep the same spelling across products). */
  colours: string[]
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
    subtitle: "Handmade multicolour wool cap",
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
    colours: ["Multicolour","Red","Yellow","Green","Blue","White","Purple"],
    material: "Wool yarn (sourced from Delhi, Kashmir & Himachal Pradesh)",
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
    colours: ["Pink","Red","White","Orange"],
    material: "Soft wool yarn (sourced from Delhi, Kashmir & Himachal Pradesh)",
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
    colours: ["Pink","Turquoise"],
    material: "Chunky wool yarn (sourced from Delhi, Kashmir & Himachal Pradesh)",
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

  {
    handle: "yellow-red-crochet-baby-dress",
    title: "Yellow & Red Crochet Baby Dress with Blue Ribbon",
    subtitle: "Handmade lace-stitch frock with bright buttons & organza flowers",
    description: [
      "A cheerful handmade crochet frock for little ones, worked in soft butter-yellow yarn with an airy lace-stitch yoke and flowing shell-stitch skirt. A bold red edging frames the neckline and sleeves, and a scalloped red ruffle finishes the hem. Three colourful buttons (navy, red and green) close the front, a blue satin ribbon is threaded through the waist and tied in a bow, and three hand-sewn organza flowers with pearl-bead centres decorate the skirt.",
      "Crocheted entirely by hand, so every dress is slightly unique. A lovely gift for birthdays, festive occasions and photoshoots.",
      "",
      "- Handmade crochet construction, soft on delicate skin",
      "- Open lace-stitch yoke, easy to wear in warm and cool weather",
      "- Red trim on neckline and sleeves with a scalloped red hem",
      "- Colourful buttons and blue satin ribbon bow at the waist",
      "- Organza flower accents with pearl-bead centres",
      "- Hand wash cold, reshape and dry flat",
    ].join("\n"),
    images: ["images/yellow_red_baby_dress_1.webp"],
    type: "Baby Dress",
    collection: { title: "Winter 2026", handle: "winter-2026" },
    category: { name: "Baby Wear", handle: "baby-wear" },
    tags: ["baby dress", "frock", "crochet", "handmade", "yellow", "red", "girls", "baby gift", "festive", "lace"],
    colours: ["Yellow","Red","Blue"],
    material: "Soft wool yarn (sourced from Delhi, Kashmir & Himachal Pradesh)",
    originCountry: "IN",
    hsCode: "611130",
    weight: 160,
    length: 38,
    width: 32,
    height: 3,
    optionTitle: "Size",
    variants: [
      { value: "0-6 Months", sku: "DRESS-BABY-YELLOWRED-0-6M", stock: 3 },
      { value: "6-12 Months", sku: "DRESS-BABY-YELLOWRED-6-12M", stock: 3 },
      { value: "1-2 Years", sku: "DRESS-BABY-YELLOWRED-1-2Y", stock: 3 },
    ],
    prices: STANDARD_PRICES(1299, 14, 15),
  },

  {
    handle: "red-sparkle-crochet-heart-hanging",
    title: "Red Sparkle Crochet Heart Hanging",
    subtitle: "Handmade puffy heart with fluffy glitter trim & loop",
    description: [
      "A lovable handmade crochet heart in rich cherry red. A plump, textured heart sits at the centre, framed by a fluffy, softly glittering border, and a matching loop at the top makes it easy to hang. Use it as a bag charm, car hanging, door or wall decoration, or a sweet keepsake for someone special.",
      "Crocheted by hand and lightly stuffed, so every piece is slightly unique. A heartfelt gift for Valentine's Day, anniversaries, birthdays and festive occasions.",
      "",
      "- Handmade crochet construction, lightly stuffed",
      "- Fluffy sparkle-yarn border around a textured heart",
      "- Sturdy loop for hanging on a bag, mirror, hook or tree",
      "- Spot clean only, keep away from moisture",
    ].join("\n"),
    images: ["images/red_heart_hanging_1.webp"],
    type: "Heart Hanging",
    collection: { title: "Winter 2026", handle: "winter-2026" },
    category: { name: "Gifts & Decor", handle: "gifts-decor" },
    tags: ["heart", "hanging", "bag charm", "crochet", "handmade", "red", "gift", "valentine", "decor", "keepsake"],
    colours: ["Red"],
    material: "Wool yarn (sourced from Delhi, Kashmir & Himachal Pradesh) with sparkle-yarn trim, polyfill stuffing",
    originCountry: "IN",
    hsCode: "630790",
    weight: 60,
    length: 18,
    width: 14,
    height: 4,
    optionTitle: "Size",
    variants: [{ value: "Free Size", sku: "DECOR-HEART-RED-OS", stock: 8 }],
    prices: STANDARD_PRICES(349, 4, 4),
  },

  // ---- Add more products below by copying the block above. -------------------------
]
