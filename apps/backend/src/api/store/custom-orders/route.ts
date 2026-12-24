import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { uploadFilesWorkflow } from "@medusajs/medusa/core-flows"
import { emailEnabled, looksLikeEmail, notifyOwnerAndCustomer, ownerEmail } from "../../../lib/notify"

/**
 * POST /store/custom-orders  (multipart/form-data)
 * Receives the storefront's "Place a Custom Order" form, stores the reference photos in the
 * file storage, and e-mails the owner (always) and the customer (if they gave an e-mail).
 */

const LIMITS: Record<string, number> = {
  name: 100,
  email: 254,
  phone: 30,
  category: 60,
  referenceProduct: 150,
  useCase: 150,
  recipientName: 100,
  recipientAge: 30,
  desiredSize: 100,
  description: 4000,
}

// ---- tiny in-memory rate limit (per IP). Fine for a single instance.
const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()
/** True if this IP already had MAX_PER_WINDOW accepted submissions in the last hour. */
function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  hits.set(ip, recent)
  return recent.length >= MAX_PER_WINDOW
}
/** Count a submission that passed validation (i.e. will send e-mail). Invalid forms never count. */
function recordSubmission(ip: string): void {
  const now = Date.now()
  hits.set(ip, [...(hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS), now])
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k)
}

// ---- check the real file bytes, not just the claimed content-type
function sniffImage(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" }
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" }
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return { ext: "gif", mime: "image/gif" }
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return { ext: "webp", mime: "image/webp" }
  return null
}

const clean = (v: unknown, max: number): string =>
  (typeof v === "string" ? v : "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max)

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const body = (req.body ?? {}) as Record<string, unknown>

  // Honeypot: real people never fill this hidden field. Pretend success, send nothing.
  if (clean(body.website, 200)) {
    return res.status(200).json({ ok: true })
  }

  const fwd = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()
  const ip = fwd || req.socket?.remoteAddress || "unknown"
  if (rateLimited(ip)) {
    return res.status(429).json({ message: "Too many requests. Please try again in a while." })
  }

  if (!emailEnabled() || !ownerEmail()) {
    logger.error("Custom order received but e-mail is not configured (SMTP_HOST / OWNER_EMAIL).")
    return res.status(503).json({ message: "Orders are temporarily unavailable. Please contact us directly." })
  }

  const f: Record<string, string> = {}
  for (const [key, max] of Object.entries(LIMITS)) f[key] = clean(body[key], max)

  if (!f.name) return res.status(400).json({ message: "Name is required." })
  if (!f.email && !f.phone) return res.status(400).json({ message: "Please provide an email or phone number." })
  if (f.email && !looksLikeEmail(f.email)) return res.status(400).json({ message: "Please enter a valid email address." })
  if (!f.category) return res.status(400).json({ message: "Please select a product category." })

  // ---- photos -> file storage
  recordSubmission(ip) // form is valid from here on; this counts toward the hourly limit
  const files = ((req as any).files ?? []) as Array<{ buffer: Buffer; originalname: string }>
  const toUpload: Array<{ filename: string; mimeType: string; content: string; access: "public" }> = []
  for (const file of files) {
    const kind = sniffImage(file.buffer)
    if (!kind) return res.status(400).json({ message: "Only JPG, PNG, WEBP or GIF photos are allowed." })
    const base = file.originalname.replace(/\.[^.]*$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 40) || "photo"
    toUpload.push({
      filename: `custom-order-${base}.${kind.ext}`,
      mimeType: kind.mime,
      content: file.buffer.toString("base64"),
      access: "public",
    })
  }

  let imageUrls: string[] = []
  if (toUpload.length) {
    try {
      const { result } = await uploadFilesWorkflow(req.scope).run({ input: { files: toUpload } })
      imageUrls = result.map((r: any) => r.url)
    } catch (e: any) {
      // The enquiry itself matters more than the photos: carry on and say so in the e-mail.
      logger.error(`Custom order photo upload failed: ${e?.message}`)
    }
  }

  const reference = `OC-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  const data = {
    reference,
    ...f,
    imageUrls,
    photoNote: files.length && !imageUrls.length ? `${files.length} photo(s) were attached but could not be saved.` : "",
    submittedAt: new Date().toUTCString(),
    replyTo: f.email || undefined,
  }

  try {
    const sent = await notifyOwnerAndCustomer(req.scope, {
      ownerTemplate: "custom-order-owner",
      customerTemplate: "custom-order-customer",
      customerEmail: f.email,
      data,
    })
    logger.info(`Custom order ${reference} from ${f.name}: owner emailed, customer emailed=${sent.customer}`)
    return res.status(200).json({ ok: true, reference })
  } catch (e: any) {
    // Never lose an enquiry silently: keep the details in the server log as a fallback.
    logger.error(`Custom order ${reference} could NOT be emailed: ${e?.message}. Details: ${JSON.stringify({ ...data, imageUrls })}`)
    return res.status(502).json({ message: "We could not send your enquiry. Please try again, or contact us directly." })
  }
}
