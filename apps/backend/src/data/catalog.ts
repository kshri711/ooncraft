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
 *  - Prices are NOT shown on the website for now. Leave `prices` out; the sync also clears any price
 *    that was set earlier. (If you ever add `prices`, use major units: 499 = ₹499.)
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
  /** Optional. Leave out if the piece belongs to no collection. */
  collection?: { title: string; handle: string }
  /** `renamedFrom`: handle of an older category to rename instead of creating a new one. */
  category: { name: string; handle: string; renamedFrom?: string }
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
  /** Default prices for all variants. Omit to show no price. */
  prices?: Price[]
}


const WOOL = "Wool yarn (sourced from Delhi, Kashmir & Himachal Pradesh)"
const WINTER_2026 = { title: "Winter 2026", handle: "winter-2026" }
const WINTER_CAPS = { title: "Winter Caps", handle: "winter-caps" }
const CAT = {
  caps: { name: "Caps & Beanies", handle: "caps-beanies" },
  kids: { name: "Kids & Baby", handle: "kids-baby", renamedFrom: "baby-wear" },
  wraps: { name: "Ponchos & Wraps", handle: "ponchos-wraps" },
  tops: { name: "Tops & Skirts", handle: "tops-skirts" },
  bags: { name: "Bags & Pouches", handle: "bags-pouches" },
  shoes: { name: "Footwear", handle: "footwear" },
  decor: { name: "Home & Decor", handle: "home-decor", renamedFrom: "gifts-decor" },
}

/** Shortcut for a made-to-order piece: one size option, no price, wool, handmade in India. */
const piece = (p: {
  handle: string
  title: string
  subtitle: string
  about: string
  points: string[]
  /** image file names in /images, without folder or extension */
  photos: string[]
  type: string
  collection?: { title: string; handle: string }
  category: ProductSpec["category"]
  tags: string[]
  colours: string[]
  sku: string
  size?: string
}): ProductSpec => ({
  handle: p.handle,
  title: p.title,
  subtitle: p.subtitle,
  description: [
    p.about,
    "Crocheted by hand, so every piece is slightly unique. Made to order in your size and colours. Hand wash cold, reshape and dry flat.",
    "",
    ...p.points.map((x) => "- " + x),
  ].join("\n"),
  images: p.photos.map((n) => `images/${n}.webp`),
  type: p.type,
  collection: p.collection,
  category: p.category,
  tags: ["crochet", "handmade", "woolen", ...p.tags],
  colours: p.colours,
  material: WOOL,
  originCountry: "IN",
  optionTitle: "Size",
  variants: [{ value: p.size ?? "Made to measure", sku: p.sku, stock: 5 }],
})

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
    collection: { title: "Winter Caps", handle: "winter-caps" },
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
    category: { name: "Kids & Baby", handle: "kids-baby", renamedFrom: "baby-wear" },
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
    category: { name: "Kids & Baby", handle: "kids-baby", renamedFrom: "baby-wear" },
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
    category: { name: "Home & Decor", handle: "home-decor", renamedFrom: "gifts-decor" },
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
  },


  // ---- Added from the "ooncraft_enhanced" photo set (made to order, no prices shown) ----
  piece({
    handle: "beige-cable-knit-crochet-beanie",
    title: "Beige Cable-Knit Crochet Beanie",
    subtitle: "Chunky ribbed cap with a braided cable band",
    about: "A cosy beanie in warm oatmeal-beige with a thin navy stripe above a braided cable band at the brim. The chunky ribbing is stretchy and snug.",
    points: ["Chunky ribbed crown with navy accent stripe","Braided cable brim","Stretchy, snug fit"],
    photos: ["beige-cable-beanie-1","beige-cable-beanie-2"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["beanie","winter cap","cable","unisex"],
    colours: ["Beige","Navy"],
    sku: "CAP-BEIGE-CABLE",
    size: "Free Size",
  }),
  piece({
    handle: "grey-ivory-cable-beanie-with-buttons",
    title: "Grey & Ivory Cable Beanie with Buttons",
    subtitle: "Colour-block beanie with a braided brim and sparkly buttons",
    about: "A soft colour-block beanie with a grey crown, an ivory middle band and a grey braided cable brim finished with two sparkly buttons.",
    points: ["Grey and ivory colour-blocking","Braided cable brim with two sparkly buttons","Stretchy ribbed fit"],
    photos: ["grey-ivory-cable-beanie-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["beanie","winter cap","cable","buttons"],
    colours: ["Grey","White"],
    sku: "CAP-GREY-IVORY-CABLE",
    size: "Free Size",
  }),
  piece({
    handle: "red-white-scalloped-crochet-cap-with-flower",
    title: "Red & White Scalloped Crochet Cap with Flower",
    subtitle: "Cheerful cap with a scalloped red brim and a crochet flower",
    about: "A bright white crochet cap with a red scalloped brim and a little red crochet flower with a pearl centre.",
    points: ["White cap with red scalloped brim","Handmade crochet flower with pearl centre","Light, airy stitch"],
    photos: ["red-white-flower-cap-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["cap","flower","girls","festive"],
    colours: ["Red","White"],
    sku: "CAP-RED-WHITE-FLOWER",
    size: "Free Size",
  }),
  piece({
    handle: "sky-blue-ribbed-crochet-beanie",
    title: "Sky Blue Ribbed Crochet Beanie",
    subtitle: "Soft pastel beanie with a fold-up ribbed brim",
    about: "A soft sky-blue beanie worked in ridged rounds with a deep ribbed brim that folds up for a snug fit.",
    points: ["Pastel sky-blue yarn","Ridged crown and ribbed fold-up brim","Great for kids and adults"],
    photos: ["sky-blue-beanie-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["beanie","winter cap","pastel","unisex"],
    colours: ["Blue"],
    sku: "CAP-SKY-BLUE",
    size: "Free Size",
  }),
  piece({
    handle: "pink-red-puff-stitch-crochet-beanie",
    title: "Pink & Red Puff-Stitch Crochet Beanie",
    subtitle: "Chunky striped beanie in textured puff stitch",
    about: "A chunky beanie worked in plump puff stitches in alternating pink and deep-red stripes, with a pink ribbed brim.",
    points: ["Textured puff-stitch stripes","Pink crown and brim, red stripes","Thick, warm and stretchy"],
    photos: ["pink-red-puff-beanie-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["beanie","winter cap","puff stitch","striped","girls"],
    colours: ["Pink","Red"],
    sku: "CAP-PINK-RED-PUFF",
    size: "Free Size",
  }),
  piece({
    handle: "red-white-striped-earflap-crochet-cap",
    title: "Red & White Striped Earflap Crochet Cap",
    subtitle: "Warm cap with ear flaps, tie strings and a scalloped edge",
    about: "A warm cap in red and white stripes with ear flaps and a twisted red-and-white tie, finished with a scalloped red edge and small gold beads.",
    points: ["Ear flaps with twisted tie strings","Red and white stripes with scalloped edge","Small gold bead details"],
    photos: ["red-white-earflap-cap-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["earflap cap","winter cap","kids","striped","festive"],
    colours: ["Red","White"],
    sku: "CAP-RED-WHITE-EARFLAP",
    size: "Free Size",
  }),
  piece({
    handle: "brown-pink-striped-crochet-beanie",
    title: "Brown & Pink Striped Crochet Beanie",
    subtitle: "Ribbed beanie with pink stripe and a scalloped pink edge",
    about: "A ribbed chocolate-brown beanie with a pink stripe edged in navy and a pretty scalloped pink border at the brim.",
    points: ["Chocolate-brown ribbed body","Pink and navy stripe","Scalloped pink brim"],
    photos: ["brown-pink-striped-beanie-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["beanie","winter cap","striped","girls"],
    colours: ["Brown","Pink","Navy"],
    sku: "CAP-BROWN-PINK-STRIPE",
    size: "Free Size",
  }),
  piece({
    handle: "green-ribbed-crochet-beanie",
    title: "Green Ribbed Crochet Beanie",
    subtitle: "Classic ribbed beanie in leaf green with white stripes",
    about: "A classic stretchy ribbed beanie in rich leaf green with two thin white stripes around the crown.",
    points: ["Deep ribbed texture","Leaf green with white accent stripes","Unisex fit"],
    photos: ["green-ribbed-beanie-1"],
    type: "Winter Cap",
    collection: WINTER_CAPS,
    category: CAT.caps,
    tags: ["beanie","winter cap","ribbed","unisex"],
    colours: ["Green","White"],
    sku: "CAP-GREEN-RIBBED",
    size: "Free Size",
  }),
  piece({
    handle: "pink-baby-cap-and-booties-set",
    title: "Pink Baby Cap & Booties Set",
    subtitle: "Speckled pink cap with a daisy and matching fluffy-trim booties",
    about: "A matching set for little ones: a soft speckled-pink cap with a daisy on the brim and booties with bright red fluffy trim.",
    points: ["Cap and booties in matching speckled pink","Daisy detail on the cap","Fluffy red and white trim on the booties"],
    photos: ["pink-baby-cap-booties-1"],
    type: "Baby Set",
    collection: WINTER_2026,
    category: CAT.kids,
    tags: ["baby set","baby cap","booties","baby gift","girls"],
    colours: ["Pink","Red","White"],
    sku: "SET-BABY-PINK-CAP-BOOTIES",
  }),
  piece({
    handle: "forest-green-crochet-poncho-with-tassels",
    title: "Forest Green Crochet Poncho with Tassels",
    subtitle: "Open-weave poncho with a white border and green tassels",
    about: "A roomy open-weave poncho in deep forest green with a bold white border, a small white flower brooch and a row of green tassels along the hem.",
    points: ["Open-weave granny-style stitch","White border with green tassel fringe","Small white flower detail at the neck"],
    photos: ["forest-green-poncho-1"],
    type: "Poncho",
    collection: WINTER_2026,
    category: CAT.wraps,
    tags: ["poncho","wrap","tassels","layering"],
    colours: ["Green","White"],
    sku: "PONCHO-FOREST-GREEN",
  }),
  piece({
    handle: "rose-cream-striped-crochet-poncho",
    title: "Rose & Cream Striped Crochet Poncho",
    subtitle: "Chevron-striped poncho with a cowl neck and fringe",
    about: "A soft poncho in rose-pink and cream chevron stripes with a draped cowl neck and a fringed hem.",
    points: ["Rose and cream chevron stripes","Draped cowl neck","Fringed hem"],
    photos: ["rose-cream-poncho-1"],
    type: "Poncho",
    collection: WINTER_2026,
    category: CAT.wraps,
    tags: ["poncho","wrap","cowl neck","fringe","striped"],
    colours: ["Pink","White"],
    sku: "PONCHO-ROSE-CREAM",
  }),
  piece({
    handle: "plum-mauve-striped-crochet-shawl",
    title: "Plum & Mauve Striped Crochet Shawl",
    subtitle: "Triangle shawl in plum, mauve and blush with long fringe",
    about: "A generous triangle shawl worked in bands of plum, mauve and blush in different lacy stitches, closed with a button at the front and finished with a long fringe.",
    points: ["Bands of plum, mauve and blush","Lacy stitch patterns","Button front and long fringe"],
    photos: ["plum-mauve-shawl-1"],
    type: "Shawl",
    collection: WINTER_2026,
    category: CAT.wraps,
    tags: ["shawl","wrap","fringe","striped","gift"],
    colours: ["Purple","Pink","Beige"],
    sku: "SHAWL-PLUM-MAUVE",
  }),
  piece({
    handle: "pink-mesh-crochet-poncho-with-red-border",
    title: "Pink Mesh Crochet Poncho with Red Border",
    subtitle: "Open-mesh poncho with a deep-red border and pink tassels",
    about: "An airy open-mesh poncho in soft pink with a deep-red border, a tiny red bow at the front and pink tassels along the hem.",
    points: ["Open mesh stitch","Deep-red border with pink tassels","Small red bow detail"],
    photos: ["pink-mesh-poncho-1"],
    type: "Poncho",
    collection: WINTER_2026,
    category: CAT.wraps,
    tags: ["poncho","wrap","tassels","girls"],
    colours: ["Pink","Red"],
    sku: "PONCHO-PINK-MESH-RED",
  }),
  piece({
    handle: "pink-ombre-crochet-poncho-with-tassels",
    title: "Pink Ombre Crochet Poncho with Tassels",
    subtitle: "V-neck poncho shading from blush to rose with long tassels",
    about: "A V-neck poncho that shades from soft blush pink to deeper rose, with long tassels along the hem and two small tassels at the shoulders.",
    points: ["Blush-to-rose ombre bands","V-neck with shoulder tassels","Long tassel fringe"],
    photos: ["pink-ombre-poncho-1"],
    type: "Poncho",
    collection: WINTER_2026,
    category: CAT.wraps,
    tags: ["poncho","wrap","ombre","tassels","girls"],
    colours: ["Pink"],
    sku: "PONCHO-PINK-OMBRE",
  }),
  piece({
    handle: "mustard-ribbed-crochet-cardigan",
    title: "Mustard Ribbed Crochet Cardigan",
    subtitle: "Cosy button-front cardigan with a shawl collar",
    about: "A warm button-front cardigan in mustard yellow with a ribbed texture, a shawl collar and ribbed cuffs and hem.",
    points: ["Ribbed texture throughout","Shawl collar with two buttons","Ribbed cuffs and hem"],
    photos: ["mustard-cardigan-1"],
    type: "Cardigan",
    collection: WINTER_2026,
    category: CAT.kids,
    tags: ["cardigan","sweater","kids","winter wear"],
    colours: ["Yellow"],
    sku: "CARDIGAN-MUSTARD",
  }),
  piece({
    handle: "pink-crochet-cardigan-with-red-trim",
    title: "Pink Crochet Cardigan with Red Trim",
    subtitle: "Round-neck cardigan with red button band and scalloped hem",
    about: "A pink round-neck cardigan with a deep-red neckline and button band, pearl-style buttons and a pretty scalloped hem.",
    points: ["Red neckline and button band","Pearl-style buttons","Scalloped hem"],
    photos: ["pink-red-cardigan-1"],
    type: "Cardigan",
    collection: WINTER_2026,
    category: CAT.kids,
    tags: ["cardigan","sweater","girls","winter wear"],
    colours: ["Pink","Red"],
    sku: "CARDIGAN-PINK-RED",
  }),
  piece({
    handle: "red-yellow-striped-crochet-dungaree",
    title: "Red & Yellow Striped Crochet Dungaree",
    subtitle: "Warm striped dungaree with buttoned straps and a little toy charm",
    about: "A cheerful striped dungaree in red, mustard and white with red buttons on the straps and a small blue toy charm on the front.",
    points: ["Red, mustard and white stripes","Buttoned shoulder straps","Cute toy charm on the front"],
    photos: ["red-yellow-striped-dungaree-1"],
    type: "Dungaree",
    collection: WINTER_2026,
    category: CAT.kids,
    tags: ["dungaree","romper","baby wear","kids","striped"],
    colours: ["Red","Yellow","White"],
    sku: "DUNGAREE-RED-YELLOW",
  }),
  piece({
    handle: "white-black-crochet-sweater-vest",
    title: "White & Black Crochet Sweater Vest",
    subtitle: "Textured V-neck vest with black trim",
    about: "A sleeveless V-neck vest in textured cream-white stitch, with a ribbed black neckline, armholes and hem.",
    points: ["Textured waffle-style stitch","Ribbed black trim","Layers easily over a shirt"],
    photos: ["white-black-sweater-vest-1"],
    type: "Vest",
    collection: WINTER_2026,
    category: CAT.tops,
    tags: ["vest","sweater vest","layering","unisex"],
    colours: ["White","Black"],
    sku: "VEST-WHITE-BLACK",
  }),
  piece({
    handle: "pink-navy-crochet-flip-flop-slippers",
    title: "Pink & Navy Crochet Flip-Flop Slippers",
    subtitle: "Thick pink-soled slippers with navy straps and edging",
    about: "Chunky indoor slippers with a thick pink sole, navy edging and navy toe-post straps.",
    points: ["Thick, cushioned crochet sole","Navy edging and straps","For indoor wear"],
    photos: ["pink-flipflop-slippers-1"],
    type: "Slippers",
    collection: WINTER_2026,
    category: CAT.shoes,
    tags: ["slippers","indoor","footwear"],
    colours: ["Pink","Navy"],
    sku: "SLIPPER-PINK-NAVY-FLIPFLOP",
  }),
  piece({
    handle: "navy-cream-crochet-slipper-boots",
    title: "Navy & Cream Crochet Slipper Boots",
    subtitle: "Warm ankle slippers with cream edging and tie laces",
    about: "Warm ankle-high slippers in deep navy with cream edging, cream toe panels and little tie laces.",
    points: ["Navy body with cream edging","Tie laces","Warm indoor wear"],
    photos: ["navy-slipper-boots-1"],
    type: "Slippers",
    collection: WINTER_2026,
    category: CAT.shoes,
    tags: ["slippers","boots","indoor","footwear"],
    colours: ["Navy","White"],
    sku: "SLIPPER-NAVY-CREAM-BOOTS",
  }),
  piece({
    handle: "pink-cream-crochet-baby-blanket-with-appliques",
    title: "Pink & Cream Crochet Baby Blanket with Appliqués",
    subtitle: "Soft ribbed blanket with a little crochet house and flower scene",
    about: "A soft ribbed blanket in cream and rose-pink with a sweet crochet scene: a little house, a flower and a duck on a grassy patch.",
    points: ["Cream and rose-pink ribbed panels","Hand-crocheted house, flower and duck appliqués","White edging all around"],
    photos: ["pink-cream-baby-blanket-1"],
    type: "Baby Blanket",
    collection: WINTER_2026,
    category: CAT.kids,
    tags: ["baby blanket","blanket","baby gift","nursery"],
    colours: ["Pink","White"],
    sku: "BLANKET-PINK-CREAM-BABY",
  }),
  piece({
    handle: "pink-chevron-crochet-baby-dress-with-bow",
    title: "Pink Chevron Crochet Baby Dress with Bow",
    subtitle: "White yoke with a wavy pink chevron skirt and satin bow",
    about: "A sweet baby frock with a white yoke tied with a pink satin bow and a wavy pink-and-white chevron skirt.",
    points: ["White yoke with pink satin bow","Pink and white chevron skirt","Small flower at the neckline"],
    photos: ["pink-chevron-baby-dress-1"],
    type: "Baby Dress",
    
    category: CAT.kids,
    tags: ["baby dress","frock","girls","baby gift","festive"],
    colours: ["Pink","White"],
    sku: "DRESS-PINK-CHEVRON-BABY",
  }),
  piece({
    handle: "yellow-black-striped-crochet-baby-dress",
    title: "Yellow & Black Striped Crochet Baby Dress",
    subtitle: "Sunny yellow frock with black stripes and a scalloped hem",
    about: "A bright yellow frock with black stripes on the sleeves and at the hem, a gathered skirt and a scalloped edge.",
    points: ["Yellow with black stripes","Short sleeves","Scalloped hem"],
    photos: ["yellow-black-baby-dress-1"],
    type: "Baby Dress",
    
    category: CAT.kids,
    tags: ["baby dress","frock","girls","striped"],
    colours: ["Yellow","Black"],
    sku: "DRESS-YELLOW-BLACK-BABY",
  }),
  piece({
    handle: "cream-brown-crochet-dress-with-flutter-sleeves",
    title: "Cream & Brown Crochet Dress with Flutter Sleeves",
    subtitle: "Cream yoke, chocolate gathered skirt and a lace-edged hem",
    about: "A pretty two-tone dress with a cream yoke and flutter sleeves, a brown-edged neckline and a full chocolate-brown skirt with a cream scalloped hem.",
    points: ["Cream yoke with flutter sleeves","Full chocolate-brown skirt","Cream scalloped hem"],
    photos: ["cream-brown-dress-1"],
    type: "Dress",
    
    category: CAT.kids,
    tags: ["dress","frock","girls","festive"],
    colours: ["White","Brown"],
    sku: "DRESS-CREAM-BROWN",
  }),
  piece({
    handle: "red-yellow-crochet-pinafore-dress",
    title: "Red & Yellow Crochet Pinafore Dress",
    subtitle: "Puff-sleeve red top with a mustard-yellow pinafore skirt",
    about: "A cheerful dress with a deep-red puff-sleeve top and a mustard-yellow pinafore skirt with a red scalloped hem and a small brooch at the front.",
    points: ["Red puff-sleeve top","Mustard pinafore skirt with straps","Red scalloped hem"],
    photos: ["red-yellow-pinafore-dress-1"],
    type: "Dress",
    
    category: CAT.kids,
    tags: ["dress","pinafore","frock","girls"],
    colours: ["Red","Yellow"],
    sku: "DRESS-RED-YELLOW-PINAFORE",
  }),
  piece({
    handle: "mauve-crochet-baby-dress-with-gold-beads",
    title: "Mauve Crochet Baby Dress with Gold Beads",
    subtitle: "Soft mauve-and-blush frock with a plum waistband and lacy skirt",
    about: "A pretty frock shading from soft mauve to blush, with a plum waistband, small gold beads on the yoke and a lacy scalloped skirt.",
    points: ["Mauve and blush shading","Plum waistband","Gold bead details and lacy skirt"],
    photos: ["mauve-beaded-baby-dress-1"],
    type: "Baby Dress",
    
    category: CAT.kids,
    tags: ["baby dress","frock","girls","festive","beads"],
    colours: ["Pink","Purple"],
    sku: "DRESS-MAUVE-BEADED-BABY",
  }),
  piece({
    handle: "pink-crochet-top-with-red-flower",
    title: "Pink Crochet Top with Red Flower",
    subtitle: "Ribbed pink top with red trim and a sequin-trimmed flower",
    about: "A ribbed pink top with a red band at the waist, a red flower at the centre, sparkly red trim on the sleeves and hem and tiny sequins at the neckline.",
    points: ["Ribbed pink body","Red flower with sparkly centre","Sparkly red trim on sleeves and hem"],
    photos: ["pink-top-red-flower-1"],
    type: "Top",
    
    category: CAT.kids,
    tags: ["top","girls","festive","sparkle"],
    colours: ["Pink","Red"],
    sku: "TOP-PINK-RED-FLOWER",
  }),
  piece({
    handle: "turquoise-ribbed-crochet-skirt",
    title: "Turquoise Ribbed Crochet Skirt",
    subtitle: "Stretchy high-waist skirt with a scalloped hem",
    about: "A stretchy high-waist skirt in bright turquoise with a ribbed waistband, a textured chevron stitch and a scalloped hem.",
    points: ["Ribbed stretchy waistband","Textured chevron stitch","Scalloped hem"],
    photos: ["turquoise-ribbed-skirt-1"],
    type: "Skirt",
    
    category: CAT.tops,
    tags: ["skirt","girls","women"],
    colours: ["Turquoise"],
    sku: "SKIRT-TURQUOISE-RIBBED",
  }),
  piece({
    handle: "black-crochet-net-top",
    title: "Black Crochet Net Top",
    subtitle: "Open diamond-net top, made to layer over a tee",
    about: "A long-sleeve top worked in an open diamond net with a scalloped hem, made to be layered over a plain tee in a contrasting colour.",
    points: ["Open diamond-net pattern","Long sleeves","Layer over a tee in a bright colour"],
    photos: ["black-net-top-1"],
    type: "Top",
    
    category: CAT.tops,
    tags: ["top","net top","layering","women"],
    colours: ["Black"],
    sku: "TOP-BLACK-NET",
  }),
  piece({
    handle: "coral-cream-crochet-hobo-bag",
    title: "Coral & Cream Crochet Hobo Bag",
    subtitle: "Roomy shoulder bag with a cream colour band",
    about: "A roomy slouchy shoulder bag in coral with a wide cream band, worked in a sturdy granny stitch with a long handle.",
    points: ["Coral and cream colour-blocking","Sturdy granny stitch","Long shoulder handle"],
    photos: ["coral-cream-hobo-bag-1"],
    type: "Bag",
    
    category: CAT.bags,
    tags: ["bag","hobo bag","shoulder bag"],
    colours: ["Pink","White","Orange"],
    sku: "BAG-CORAL-CREAM-HOBO",
    size: "Free Size",
  }),
  piece({
    handle: "pink-brown-crochet-tote-bag",
    title: "Pink & Brown Crochet Tote Bag",
    subtitle: "Textured tote in pink with a chocolate-brown stripe",
    about: "A textured crochet tote in soft pink with a chocolate-brown band and brown-trimmed handles.",
    points: ["Textured stitch in pink","Chocolate-brown band","Two sturdy handles"],
    photos: ["pink-brown-tote-bag-1"],
    type: "Bag",
    
    category: CAT.bags,
    tags: ["bag","tote bag","shopping bag"],
    colours: ["Pink","Brown"],
    sku: "BAG-PINK-BROWN-TOTE",
    size: "Free Size",
  }),
  piece({
    handle: "flower-crochet-coasters-set-of-3",
    title: "Flower Crochet Coasters (Set of 3)",
    subtitle: "Swirl-petal coasters in red, maroon and sand with pink edging",
    about: "A set of three flower-shaped coasters with swirling petals in red, maroon and sand, edged in pink.",
    points: ["Set of 3","Swirl-petal flower design","Pink edging"],
    photos: ["flower-coasters-1"],
    type: "Coasters",
    
    category: CAT.decor,
    tags: ["coasters","home decor","table","gift"],
    colours: ["Red","Pink","Beige"],
    sku: "DECOR-COASTERS-FLOWER-3",
    size: "Set of 3",
  }),
  piece({
    handle: "orange-flower-crochet-doily",
    title: "Orange Flower Crochet Doily",
    subtitle: "Round table mat with a petal motif and lacy edge",
    about: "A round table mat in bright orange with a raised petal motif at the centre and a lacy scalloped edge.",
    points: ["Raised petal motif","Lacy scalloped edge","Table centre or tray mat"],
    photos: ["orange-flower-doily-1"],
    type: "Doily",
    
    category: CAT.decor,
    tags: ["doily","table mat","home decor","gift"],
    colours: ["Orange"],
    sku: "DECOR-DOILY-ORANGE-FLOWER",
    size: "Free Size",
  }),

  // ---- Add more products below by copying a block above. -------------------------
]
