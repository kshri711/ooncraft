import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

/** True when an SMTP provider is configured (SMTP_HOST set). */
export const emailEnabled = (): boolean => Boolean(process.env.SMTP_HOST)

/** Where owner notifications go. Set OWNER_EMAIL in the backend env. */
export const ownerEmail = (): string => (process.env.OWNER_EMAIL || "").trim()

export const looksLikeEmail = (v: string): boolean =>
  /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v) && v.length <= 254

/**
 * Sends one e-mail through the notification module.
 * Throws if it could not be sent; callers decide whether that is fatal.
 */
export async function sendEmail(
  container: MedusaContainer,
  to: string,
  template: string,
  data: Record<string, unknown>
): Promise<void> {
  const notification = container.resolve(Modules.NOTIFICATION)
  await notification.createNotifications({ to, channel: "email", template, data })
}

/**
 * Owner copy is mandatory (throws on failure); the customer copy is best-effort so a
 * mistyped customer address can never block the owner from receiving the order.
 */
export async function notifyOwnerAndCustomer(
  container: MedusaContainer,
  opts: {
    ownerTemplate: string
    customerTemplate: string
    customerEmail?: string
    data: Record<string, unknown>
  }
): Promise<{ owner: boolean; customer: boolean }> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const owner = ownerEmail()
  if (!owner) throw new Error("OWNER_EMAIL is not set")

  const hasCustomer = Boolean(opts.customerEmail && looksLikeEmail(opts.customerEmail))

  // Owner's copy: "Reply" goes straight to the customer.
  await sendEmail(container, owner, opts.ownerTemplate, {
    ...opts.data,
    replyTo: hasCustomer ? opts.customerEmail : undefined,
  })

  let customer = false
  if (hasCustomer) {
    try {
      // Customer's copy: "Reply" goes to the owner.
      await sendEmail(container, opts.customerEmail!, opts.customerTemplate, {
        ...opts.data,
        replyTo: owner,
      })
      customer = true
    } catch (e: any) {
      logger.warn(`Customer confirmation to ${opts.customerEmail} failed: ${e?.message}`)
    }
  }
  return { owner: true, customer }
}
