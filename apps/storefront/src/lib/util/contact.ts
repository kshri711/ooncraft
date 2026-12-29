/**
 * Public business contact details, configured through environment variables.
 * The e-mail defaults to the shop address below; the phone stays hidden until it is set.
 *
 *   NEXT_PUBLIC_CONTACT_EMAIL=hello@yourdomain.com
 *   NEXT_PUBLIC_CONTACT_PHONE="+91 98765 43210"
 *
 * NEXT_PUBLIC_* values are baked in at build time, so redeploy after changing them.
 */
/** Shop e-mail shown on the website. NEXT_PUBLIC_CONTACT_EMAIL, if set, overrides it. */
export const DEFAULT_CONTACT_EMAIL = "ooncraftstore@gmail.com"
export const contactEmail = (
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || DEFAULT_CONTACT_EMAIL
).trim()
export const contactPhone = (process.env.NEXT_PUBLIC_CONTACT_PHONE || "").trim()

/** Phone number for a `tel:` link (digits and a leading +). */
export const contactPhoneHref = contactPhone.replace(/[^\d+]/g, "")

export const hasContact = Boolean(contactEmail || contactPhone)
