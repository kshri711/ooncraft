#!/usr/bin/env node
/**
 * Applies apps/backend/src/data/catalog.ts to your local DB, to production, or both.
 *
 *   npm run catalog:sync -- local            local database only
 *   npm run catalog:sync -- prod             production (Neon + Supabase) only
 *   npm run catalog:sync -- both             local first, production only if local succeeded
 *   add --dry-run to preview without writing, --yes to skip the production confirmation
 *
 * Production credentials are read from apps/backend/.env.production (git-ignored).
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import readline from "node:readline/promises"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const backend = path.join(root, "apps", "backend")
const args = process.argv.slice(2)
const target = args.find((a) => ["local", "prod", "both"].includes(a))
const dry = args.includes("--dry-run")
const yes = args.includes("--yes")

if (!target) {
  console.error("Usage: npm run catalog:sync -- <local|prod|both> [--dry-run] [--yes]")
  process.exit(2)
}

function parseEnvFile(file) {
  const out = {}
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    out[m[1]] = v
  }
  return out
}

function run(label, extraEnv, nodeOptions) {
  console.log(`\n=== ${label}${dry ? " (dry run)" : ""} ===`)
  const env = { ...process.env, ...extraEnv, DRY_RUN: dry ? "1" : "0" }
  if (nodeOptions) env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ""} ${nodeOptions}`.trim()
  const r = spawnSync("npx", ["medusa", "exec", "./src/scripts/sync-products.ts"], {
    cwd: backend,
    env,
    stdio: "inherit",
    shell: true,
  })
  return r.status === 0
}

async function confirmProd(env) {
  let host = "?"
  try {
    host = new URL(env.DATABASE_URL).host
  } catch {}
  console.log(`\nProduction target:\n  database: ${host}\n  images:   ${env.S3_BUCKET || "(none!)"} @ ${env.S3_ENDPOINT || ""}`)
  if (yes || dry) return true
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question("Apply the catalog to PRODUCTION? Type 'yes' to continue: ")
  rl.close()
  return answer.trim().toLowerCase() === "yes"
}

if (target === "local" || target === "both") {
  if (!run("LOCAL", {})) {
    console.error("\nLocal sync failed; stopping (production untouched).")
    process.exit(1)
  }
}

if (target === "prod" || target === "both") {
  const file = path.join(backend, ".env.production")
  if (!fs.existsSync(file)) {
    console.error(`Missing ${file}`)
    process.exit(1)
  }
  const prodEnv = parseEnvFile(file)
  for (const k of ["DATABASE_URL", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "S3_ENDPOINT", "S3_FILE_URL"]) {
    if (!prodEnv[k]) {
      console.error(`.env.production is missing ${k}`)
      process.exit(1)
    }
  }
  if (!(await confirmProd(prodEnv))) {
    console.log("Cancelled; production untouched.")
    process.exit(1)
  }
  // Public DNS preload: some home routers refuse neon.tech lookups. Only affects this process.
  const preload = path.join(root, "scripts", "dns-public.cjs").replace(/\\/g, "/")
  if (!run("PRODUCTION", prodEnv, `--require "${preload}"`)) {
    console.error("\nProduction sync failed.")
    process.exit(1)
  }
}
console.log("\nAll done.")
