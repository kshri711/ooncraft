# Ooncraft: Deployment Task Doc

**Status: IN PROGRESS.** Database, image storage and admin user are live; Render and Vercel are next.
All on free tiers (verify current limits before starting). Tick boxes as steps finish.

## Stack

| Part | Service | Notes |
|---|---|---|
| Database | **Neon** (free Postgres) | No expiry, ~0.5 GB, auto-pauses when idle (short wake-up delay). Do NOT use Render's free Postgres (deleted after ~30 days). |
| Backend + Admin | **Render** (free web service) | Sleeps after ~15 min idle (30–60 s cold start). 512 MB RAM: the built server idles at ~370 MB, so it is tight. No shell on free tier. |
| Storefront | **Vercel** Hobby | Non-commercial use only. For real sales use Cloudflare Pages / Netlify / Vercel Pro. |
| Images | **Supabase Storage** (S3-compatible, no card) | Caveat: free Supabase projects pause after ~1 week of inactivity, which would take images offline until resumed. Alternative: Cloudflare R2 (needs a card on file). Code is provider-agnostic (`S3_*` vars). |
| Redis | not needed | Medusa falls back to in-memory. |

## Done (code side)
- [x] GitHub repo: https://github.com/kshri711/ooncraft (private, `main`)
- [x] `medusa-config.ts`: SSL auto-enabled for remote DBs; S3 file provider enabled when `S3_BUCKET` is set
- [x] `apps/backend/package.json`: `predeploy` = `medusa db:migrate`
- [x] `render.yaml` blueprint (build/start commands, env var list)
- [x] Storefront `next.config.js`: `NEXT_PUBLIC_IMAGE_HOSTNAMES` allow-list
- [x] `.env.template` files for backend and storefront
- [x] Product sync (`src/scripts/sync-products.ts`, driven by `src/data/catalog.ts`) uploads images to cloud storage when `S3_BUCKET` is set
- [x] Production build tested locally: `medusa build` OK, built server boots, `/health` 200, `/app` 200
- Gotcha found: installing in `.medusa/server` needs `--legacy-peer-deps` (already in `render.yaml`)

## Progress log (2026-12-24)
- [x] Neon project `ooncraft` (AWS Singapore, Postgres 18) migrated: 142 tables, India (INR) + Europe regions, beanie product seeded
- [x] Supabase Storage bucket `ooncraft-media` (public); beanie image uploaded; keys verified
- [x] Admin user created on Neon (change/strengthen the password before going public)
- [x] Docker image tested under a hard 512 MB cap: ~310-340 MB used, no OOM, health 200, admin login OK
- [x] Contact email/phone are now optional env vars (`NEXT_PUBLIC_CONTACT_EMAIL` / `NEXT_PUBLIC_CONTACT_PHONE`), hidden when empty
- [x] Demo seed moved out of `src/migration-scripts` (it re-ran on every boot of the built image)
- [ ] Remove strays from the buggy re-run: 2nd "Default Store" (`store_01MAKYHG6GAGTMWR8AF4Z2H177`), 2nd "Default Sales Channel" (`sc_01MAKYHER5CHWKMWEMBJBG8PDH`), 2nd publishable key (`apk_01MAKYHF6QCENY97X79ZNKP8R3`). Real ones: store `store_01MAKYAJ01JPA94S5QT2C0M975`, channel `sc_01MAKYAGPVJQYP7T1WJMV859NY`, key `pk_0c18e931...`
- [ ] Delete the 4 "Medusa" demo products + Shirts/Sweatshirts/Pants/Merch categories in Admin (optional)
- Local note: the home router's DNS refuses neon.tech names. Local one-off commands against Neon need the Node DNS preload (see scratchpad `dns-fix.js`) or a PC DNS change to 1.1.1.1. Render has no such problem.
- Run one-off commands against Neon by exporting `.env.production` into the shell first (`set -a; . ./.env.production; set +a`); Medusa's own dotenv loading let the local `.env` win.

## Steps for the owner (accounts must be created by you)

### 1. Neon (database)
- [x] Sign up at neon.tech, create project `ooncraft` (region nearest India)
- [x] Copy the **direct** connection string (turn OFF "Connection pooling")

### 2. Supabase (image storage)
- [x] Sign up at supabase.com, create project `ooncraft-media`
- [x] Storage → New bucket `ooncraft-media` → **Public**
- [x] Storage → Settings → S3 Connection: note **endpoint** and **region**, create **access key**
- [ ] Public base URL = `https://<project-ref>.supabase.co/storage/v1/object/public/ooncraft-media`

### 3. Local production env file (secrets stay on your PC, never in chat or git)
Create `apps/backend/.env.production` (git-ignored):
```
DATABASE_URL=<neon direct connection string>
JWT_SECRET=<long random>
COOKIE_SECRET=<long random>
STORE_CORS=http://localhost:8000
ADMIN_CORS=http://localhost:9000
AUTH_CORS=http://localhost:9000
S3_BUCKET=ooncraft-media
S3_REGION=<region>
S3_ENDPOINT=https://<project-ref>.supabase.co/storage/v1/s3
S3_ACCESS_KEY_ID=<key>
S3_SECRET_ACCESS_KEY=<secret>
S3_FILE_URL=https://<project-ref>.supabase.co/storage/v1/object/public/ooncraft-media
```
- [x] File created

### 4. One-off setup against Neon (Claude can run these once step 3 is done)
```powershell
cd apps\backend
$env:NODE_ENV="production"
npx medusa db:migrate
npx medusa user -e <admin email> -p <strong password>
# products are now loaded with: npm run catalog:sync -- prod   (see "Updating the product list")
```
- [x] Migrated (note: seed creates a "Europe" region; recreate the "India" INR region in Admin)
- [x] Admin user created
- [x] Beanie product seeded with image in Supabase

### 4b. E-mail (Brevo, free: 300 mails/day)
Custom-order enquiries and store orders are e-mailed to the owner (`OWNER_EMAIL`) and, when they gave an address, to the customer.
- [ ] Create a free account at brevo.com
- [ ] Brevo → Senders, Domains & Dedicated IPs → **Senders** → add your sender address and click the verification link Brevo mails you
- [ ] Brevo → SMTP & API → **SMTP** tab → generate an **SMTP key**; note the SMTP *login* shown there (not your account email/password)
- [ ] Put into `apps/backend/.env.production` (and later into Render): `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=2525`, `SMTP_USER=<login>`, `SMTP_PASS=<SMTP key>`, `SMTP_FROM=Ooncraft <verified sender>`, `OWNER_EMAIL=<owner address>`
- Port 2525 is used because free hosts often block 25/465/587. If Render still blocks SMTP, tell Claude: the fallback is Brevo's HTTPS API.
- A Gmail address as sender works, but mails may land in spam (Gmail's DMARC policy). Before launch, use `hello@ooncraft.in` and authenticate the domain in Brevo.
- Without `SMTP_HOST` the custom-order form shows "temporarily unavailable" (enquiries are never silently lost).

### 5. Render (backend)
- [ ] dashboard.render.com → New → **Blueprint** → connect GitHub repo `kshri711/ooncraft` (authorize Render's GitHub app for private repos)
- [ ] Fill the prompted env vars (DATABASE_URL, S3_*, SMTP_*, OWNER_EMAIL, REVALIDATION_SECRET, and URLs; use placeholders for URLs first, fix after step 7)
- [ ] First deploy succeeds; `https://<service>.onrender.com/health` returns 200; `/app` loads
- [ ] If the build runs out of memory (512 MB), fall back to a paid instance or another host

### 6. Publishable API key
- [ ] Admin → Settings → Publishable API Keys: copy key, ensure Default Sales Channel is linked

### 7. Vercel (storefront)
- [ ] vercel.com → Add New Project → import `kshri711/ooncraft`, **Root Directory** `apps/storefront`
- [ ] Env vars: `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `NEXT_PUBLIC_DEFAULT_REGION=in`, `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_IMAGE_HOSTNAMES=<project-ref>.supabase.co`, `REVALIDATION_SECRET`

### 8. Close the loop
- [ ] On Render set `STORE_CORS`, `STOREFRONT_URL`, `AUTH_CORS`, `ADMIN_CORS`, `BACKEND_URL` to the real URLs; redeploy
- [ ] Open storefront: beanie + image show, add to cart works
- [ ] Payment provider (only `pp_system_default` exists; Razorpay/Stripe have no monthly fee)

## Updating the product list (local + production in one go)
All products live in one file: `apps/backend/src/data/catalog.ts` (copy an existing block to add a product; photos go in `images/` and are referenced by path).

```powershell
npm run catalog:sync -- both --dry-run   # preview what would change, writes nothing
npm run catalog:sync -- both             # local first, then production (asks you to type "yes")
npm run catalog:sync -- local            # or: prod
```
- Products are matched by `handle`: new handle = created, existing = updated (title, text, tags, prices, new sizes, photos only when the picture files changed). Re-running is safe; it never duplicates.
- Stock is set only when a size is first created. Later stock changes happen in Admin and are never overwritten.
- Prices in the file overwrite prices edited in Admin. Removing a product from the file does **not** delete it; set `status: "draft"` to hide it, or delete it in Admin.
- Production credentials come from `apps/backend/.env.production`; the storefront updates itself (revalidation) after a sync.

## Ongoing
- [ ] Periodic `pg_dump` backup of the Neon database (free)
- [ ] Domain: `ooncraft.in` looked free on 2026-12-24 (`.com` is taken); `hello@ooncraft.in` is shown on the site, so register it and create the mailbox, or change the address
- [ ] Rotate secrets that were ever shared or committed

## Notes
- Prices are stored in major units (499 = ₹499).
- Local dev DB is still named `woolcraft` and the folder is `woolcraft-store`; that is intentional (renaming would break the local setup).
- Seed leftovers ("Medusa" demo products, categories Shirts/Sweatshirts/Pants/Merch) exist locally; delete in Admin if not wanted. A fresh Neon DB gets them again from `initial-data-seed.ts`.

## Custom orders ("My Orders")

Every "Place a Custom Order" enquiry is now saved in the database (table `custom_order`) as well as e-mailed.

- **Customers** who are signed in when they place an order see it under **My Orders** (status, price, message from us, their photos). Guests can still order; those enquiries are only e-mailed and appear in Admin, not in a customer's My Orders.
- **Owner:** Admin portal → **Custom Orders** (left menu, under Extensions). Change the status, type the confirmed price (e.g. `₹1,299`) and a note; the customer sees them on the website straight away.
- **Deploying:** the new table is created automatically. The Render start command runs `db:migrate` on every boot, so after the new image is built, use Manual Deploy → *Deploy latest reference* once.
