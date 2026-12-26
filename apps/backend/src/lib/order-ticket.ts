import { createHmac, timingSafeEqual } from "crypto"

/**
 * Short-lived "ticket" that proves a signed-in customer started an order form.
 * The storefront server asks for one (using the customer's login), and the browser sends it with
 * the order. This lets photos go straight to the backend without exposing the login token.
 */
const TTL_MS = 2 * 60 * 60 * 1000 // 2 hours

const secret = () => process.env.JWT_SECRET || "supersecret"

const sign = (payload: string) => createHmac("sha256", secret()).update(`order-ticket:${payload}`).digest("hex")

export function createOrderTicket(customerId: string): string {
  const exp = Date.now() + TTL_MS
  const payload = `${customerId}.${exp}`
  return `${payload}.${sign(payload)}`
}

/** Returns the customer id if the ticket is genuine and not expired, otherwise null. */
export function verifyOrderTicket(ticket: unknown): string | null {
  if (typeof ticket !== "string") return null
  const parts = ticket.split(".")
  if (parts.length !== 3) return null
  const [customerId, expStr, sig] = parts
  const exp = Number(expStr)
  if (!customerId || !Number.isFinite(exp) || exp < Date.now()) return null
  const expected = sign(`${customerId}.${expStr}`)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  return customerId
}
