/**
 * Public business contact details, configured through environment variables.
 * Leave them empty (the default) and the contact links/cards are hidden everywhere.
 *
 *   NEXT_PUBLIC_CONTACT_EMAIL=hello@yourdomain.com
 *   NEXT_PUBLIC_CONTACT_PHONE="+91 98765 43210"
 *
 * NEXT_PUBLIC_* values are baked in at build time, so redeploy after changing them.
 */
export const contactEmail = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "").trim()
export const contactPhone = (process.env.NEXT_PUBLIC_CONTACT_PHONE || "").trim()

/** Phone number for a `tel:` link (digits and a leading +). */
export const contactPhoneHref = contactPhone.replace(/[^\d+]/g, "")

export const hasContact = Boolean(contactEmail || contactPhone)
