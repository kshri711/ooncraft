# Ooncraft: Deployment Task Doc

**Status: NOT STARTED.** Waiting for the owner's go-ahead (after the storefront look-and-feel changes).
Goal: deploy everything on free tiers. Tick boxes as steps are finished.

## Stack (free tiers, verify current limits before starting)

| Part | Service | Notes |
|---|---|---|
| Database | Neon (free Postgres) | No expiry, ~0.5 GB, auto-pauses when idle. Do NOT use Render's free Postgres (deleted after ~30 days). |
| Backend + Admin | Render (free web service) | Sleeps after ~15 min idle (30–60 s cold start). 512 MB RAM may be too little for Medusa; fallback is a paid instance or another host. No shell on free tier. |
| Storefront | Vercel Hobby | Non-commercial use only. For real sales use Cloudflare Pages / Netlify / Vercel Pro. |
| Images | Cloudflare R2 (10 GB free) or Supabase Storage | **Decision pending: R2 or Supabase?** |
| Redis | Not needed | Config doesn't use it; Medusa falls back to in-memory. |

## Current local state (already done)
- Local Postgres DB `woolcraft`, backend on :9000, storefront on :8000.
- Product `rainbow-striped-crochet-beanie` created via `apps/backend/src/scripts/seed-winter-cap.ts` (re-runnable).
- Region "India" (INR) exists locally only; type "Winter Cap", collection "Winter 2026", category "Caps & Beanies", 8 tags.
- Images are local files in `apps/backend/static/` with `http://localhost:9000/static/...` URLs. **These will not work in production.**

## Pre-deployment (do first)
- [ ] Finish storefront look-and-feel changes
- [ ] Decide image storage: R2 or Supabase
- [ ] Decide: fresh migrate + seed, or `pg_dump` local DB into Neon (keeps all data)
- [ ] Decide payment provider (only `pp_system_default` exists now; Razorpay/Stripe have no monthly fee)

## Steps

### 1. GitHub
- [ ] Create repo from `woolcraft-store`; make sure `.env*`, `node_modules`, `.next`, `.medusa`, `static/` are in `.gitignore`
- [ ] Confirm no secrets are committed

### 2. Database (Neon)
- [ ] Create project, copy connection string (`...?sslmode=require`)
- [ ] If connection fails, add `databaseDriverOptions: { connection: { ssl: { rejectUnauthorized: false } } }` in `apps/backend/medusa-config.ts`

### 3. Image storage
- [ ] Create bucket, make public-read, create access key
- [ ] `cd apps/backend && npm i @medusajs/file-s3`
- [ ] Add S3 file module to `medusa-config.ts` (bucket, endpoint, file_url, keys)
- [ ] Add the bucket hostname to `images.remotePatterns` in the storefront `next.config`
- [ ] Update `seed-winter-cap.ts` to upload to the bucket (or re-upload images via Admin) so image URLs are not localhost

### 4. One-off commands from the local PC against Neon (Render free has no shell)
```powershell
cd apps\backend
$env:DATABASE_URL="<neon connection string>"
npx medusa db:migrate
npx medusa user -e <email> -p <strong-password>
npx medusa exec ./src/scripts/seed-winter-cap.ts
```
- [ ] Migrate ran (note: `initial-data-seed.ts` creates a "Europe" region, not "India")
- [ ] Admin user created
- [ ] Recreate "India" (INR) region in Admin, or use the pg_dump route
- [ ] Product seeded / data restored
- [ ] If using pg_dump: replace `http://localhost:9000/static/...` image URLs with bucket URLs

### 5. Backend (Render)
- [ ] New Web Service, repo connected, root dir `apps/backend`
- [ ] Build: `npm install && npm run build && cd .medusa/server && npm install`
- [ ] Start: `cd .medusa/server && npm run start`
- [ ] Env vars: `DATABASE_URL`, `JWT_SECRET`, `COOKIE_SECRET` (long random, not `supersecret`), `NODE_ENV=production`, `BACKEND_URL`, `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS`, bucket keys, `STOREFRONT_URL`, `REVALIDATION_SECRET`
- [ ] Verify monorepo (npm workspaces) build works; adjust if not
- [ ] Check `/health` returns 200 and `/app` (admin) loads

### 6. Publishable API key
- [ ] Admin → Settings → Publishable API Keys → copy key; ensure linked to Default Sales Channel

### 7. Storefront (Vercel)
- [ ] Import repo, root dir `apps/storefront`
- [ ] Env vars: `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `NEXT_PUBLIC_DEFAULT_REGION` (e.g. `in`), `NEXT_PUBLIC_BASE_URL`, `REVALIDATION_SECRET` (same as backend)

### 8. Close the loop
- [ ] Put the real Vercel URL into `STORE_CORS` and `STOREFRONT_URL` on Render; redeploy
- [ ] Open storefront: beanie shows with image; add to cart works; checkout reaches payment step
- [ ] Set up payment provider (see decision above)

## Ongoing
- [ ] Periodic `pg_dump` backup of the Neon database (free)
- [ ] Rotate any dev secrets that were ever shared or committed

## Notes
- Prices are stored in major units (499 = ₹499).
- Seed leftovers ("Medusa T-Shirt", categories Shirts/Sweatshirts/Pants/Merch) are still in the DB; delete in Admin if not wanted.
- Product status is Published; product SEO fields don't exist in Medusa.
