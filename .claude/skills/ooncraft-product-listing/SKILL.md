---
name: ooncraft-product-listing
description: Analyze a product photo (handmade crochet/knitted woolen item) and produce every field for the Medusa Admin "Create Product" form as paste-ready plain text. Use when the user gives an image path from images and wants to upload it as a product, list it, or fill product fields.
---

# Ooncraft product listing from an image

Input: path to a product image. Output: paste-ready text for every field in Medusa Admin → Products → Create.

## Steps

1. Read the image with the Read tool. Look at it closely: item type, every visible colour (top to bottom), stitch/texture (single crochet, ribbed brim, etc.), shape, apparent size/age group, any props (ignore props like thread spools or flowers; they are not part of the product).
2. Only state what is visible or reasonably certain. For things a photo cannot show (exact fibre content, weight, dimensions, price, stock), give a clearly marked **suggested default** and tell the user to verify. Never present guesses as facts.
3. Check the existing categories/collections/tags in the store if the backend is running (Admin → Categories). Otherwise propose names and say they may need creating first.
4. Output in the exact order of the Admin form, using the template below. Keep the description to 2 short paragraphs plus a bullet list; no emojis, no unverifiable claims ("100% pure merino", "hypoallergenic") unless the user supplied them.

## Output template (fill every line)

**GENERAL**
- Title* : <Colour/pattern + item + audience, e.g. "Rainbow Striped Crochet Winter Beanie">
- Subtitle : <one short line>
- Handle : <kebab-case, unique, e.g. rainbow-striped-crochet-beanie>
- Description : <paste-ready text>

**MEDIA**
- Thumbnail : <image path>
- Images : <same path, plus any other angles the user has>

**ORGANIZE**
- Discountable : Yes
- Type : <e.g. Winter Cap>
- Collection : <e.g. Winter 2026>
- Categories : <e.g. Caps & Beanies>
- Tags : <5–8 lowercase tags>
- Shipping profile : Default shipping profile
- Sales channels : Default Sales Channel

**OPTIONS & VARIANTS** (enable "Yes, this is a product with variants" only if more than one variant)
- Option 1 : Size → <values, e.g. Kids, Adult>
- Option 2 : Color → <only if the user sells several colourways>
- Per variant: Title, SKU (format `CAP-<ITEM>-<COLOUR>-<SIZE>`, uppercase), Barcode/EAN/UPC (leave blank), Manage inventory (Yes), Allow backorder (No), Inventory quantity, Price per currency in the store's currencies

**ATTRIBUTES**
- Weight (g), Length / Width / Height (cm): suggested, flagged as estimates
- Country of origin : <ask or default to user's country>
- Material : <what is visible, e.g. "Acrylic wool blend yarn (confirm)">
- MID code, HS code : <HS 6505 for knitted/crocheted headgear; MID blank>

**SEO (optional)**
- Meta title ≤ 60 chars, meta description ≤ 155 chars

End with a short "Please verify" list of every field that was a guess.
