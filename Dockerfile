# syntax=docker/dockerfile:1
#
# Ooncraft backend (Medusa API + Admin) image.
# Built on GitHub Actions (plenty of RAM) and run on Render's free tier (512 MB),
# which cannot compile Medusa itself (the build peaks at ~2 GB).
#
# Build from the repo root:  docker build -t ooncraft-backend .

# ---------- 1. build: install everything, compile backend + admin ----------
FROM node:22-slim AS build
WORKDIR /app
ENV NODE_OPTIONS=--max-old-space-size=4096

# Only the manifests first, so dependency installs are cached
COPY package.json package-lock.json .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
# --legacy-peer-deps: @medusajs/ui 4.1.15 vs 4.1.17 peer conflict (harmless)
RUN npm install --workspace=@dtc/backend --legacy-peer-deps --no-audit --no-fund

COPY apps/backend apps/backend
RUN npm run build --workspace=@dtc/backend

# ---------- 2. runtime: compiled output + production dependencies only ----------
FROM node:22-slim AS runtime
WORKDIR /app
COPY --from=build --chown=node:node /app/apps/backend/.medusa/server ./
RUN npm install --omit=dev --legacy-peer-deps --no-audit --no-fund \
    && npm cache clean --force \
    && chown -R node:node /app

USER node
ENV NODE_ENV=production \
    PORT=9000 \
    # glibc creates many malloc arenas per thread; 2 keeps RSS noticeably lower
    MALLOC_ARENA_MAX=2
EXPOSE 9000

# Run DB migrations, then start with a capped V8 heap (leaves headroom under 512 MB)
CMD ["sh", "-c", "node node_modules/@medusajs/cli/cli.js db:migrate && exec node --max-old-space-size=320 --max-semi-space-size=2 node_modules/@medusajs/cli/cli.js start"]
