# Ooncraft: Deployment Task Doc

**Status: IN PROGRESS.** Code is production-ready; account setup and deploy steps below are pending.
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
- [x] Seed script `src/scripts/seed-winter-cap.ts` uploads to cloud storage when `S3_BUCKET` is set
- [x] Production build tested locally: `medusa build` OK, built server boots, `/health` 200, `/app` 200
- Gotcha found: installing in `.medusa/server` needs `--legacy-peer-deps` (already in `render.yaml`)

## Steps for the owner (accounts must be created by you)

### 1. Neon (database)
- [ ] Sign up at neon.tech, create project `ooncraft` (region nearest India)
- [ ] Copy the **direct** connection string (turn OFF "Connection pooling")

### 2. Supabase (image storage)
- [ ] Sign up at supabase.com, create project `ooncraft-media`
- [ ] Storage → New bucket `ooncraft-media` → **Public**
- [ ] Storage → Settings → S3 Connection: note **endpoint** and **region**, create **access key**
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
- [ ] File created

### 4. One-off setup against Neon (Claude can run these once step 3 is done)
```powershell
cd apps\backend
$env:NODE_ENV="production"
npx medusa db:migrate
npx medusa user -e <admin email> -p <strong password>
npx medusa exec ./src/scripts/seed-winter-cap.ts
```
- [ ] Migrated (note: seed creates a "Europe" region; recreate the "India" INR region in Admin)
- [ ] Admin user created
- [ ] Beanie product seeded with image in Supabase

### 5. Render (backend)
- [ ] dashboard.render.com → New → **Blueprint** → connect GitHub repo `kshri711/ooncraft` (authorize Render's GitHub app for private repos)
- [ ] Fill the prompted env vars (DATABASE_URL, S3_*, REVALIDATION_SECRET, and URLs; use placeholders for URLs first, fix after step 7)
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

## Ongoing
- [ ] Periodic `pg_dump` backup of the Neon database (free)
- [ ] Domain: `ooncraft.in` looked free on 2026-12-24 (`.com` is taken); `hello@ooncraft.in` is shown on the site, so register it and create the mailbox, or change the address
- [ ] Rotate secrets that were ever shared or committed

## Notes
- Prices are stored in major units (499 = ₹499).
- Local dev DB is still named `woolcraft` and the folder is `woolcraft-store`; that is intentional (renaming would break the local setup).
- Seed leftovers ("Medusa" demo products, categories Shirts/Sweatshirts/Pants/Merch) exist locally; delete in Admin if not wanted. A fresh Neon DB gets them again from `initial-data-seed.ts`.
