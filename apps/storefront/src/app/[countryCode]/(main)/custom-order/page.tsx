import { Metadata } from "next"
import OrderForm from "@modules/custom-order/components/order-form"
import { retrieveCustomer } from "@lib/data/customer"
import { createOrderTicket } from "@lib/data/custom-orders"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  contactEmail,
  contactPhone,
  contactPhoneHref,
  hasContact,
} from "@lib/util/contact"

export const metadata: Metadata = {
  title: "Place a Custom Order | Ooncraft",
  description:
    "Commission a handcrafted piece made just for you. Tell us what you need and we'll be in touch.",
}

type Props = {
  searchParams: Promise<{ product?: string; category?: string }>
}

export default async function CustomOrderPage({ searchParams }: Props) {
  const params = await searchParams
  const defaultProduct = params.product ?? ""
  const defaultCategory = params.category ?? ""

  // Signed-in customers get their details pre-filled and the order is saved under "My Orders".
  const customer = await retrieveCustomer().catch(() => null)
  const ticket = customer ? (await createOrderTicket()) ?? "" : ""
  const prefill = customer
    ? {
        name: [customer.first_name, customer.last_name].filter(Boolean).join(" "),
        email: customer.email ?? "",
        phone: customer.phone ?? "",
      }
    : undefined

  return (
    <>
      {/* Page header */}
      <div className="bg-ooncraft-charcoal text-ooncraft-cream">
        <div className="content-container py-14 small:py-20">
          <p className="text-xs uppercase tracking-widest text-ooncraft-wool font-semibold mb-3">
            Commission a piece
          </p>
          <h1 className="font-serif text-4xl small:text-5xl font-bold leading-tight mb-4">
            Place a Custom Order
          </h1>
          <p className="text-ooncraft-wool max-w-lg leading-relaxed text-sm">
            Every piece we create is made to order. Fill in the details below and we'll reach
            out within 1–2 business days to discuss your requirements and share a quote.
            No payment upfront — just a conversation.
          </p>
        </div>
      </div>

      <div className="content-container py-12 small:py-16">
        <div className="grid grid-cols-1 large:grid-cols-[1fr_360px] gap-12 large:gap-16 items-start">

          {/* Form */}
          <div className="bg-white rounded-2xl border border-ooncraft-wool/20 p-6 small:p-10">
            {!customer && (
              <p className="mb-6 rounded-lg bg-ooncraft-linen px-4 py-3 text-sm text-ooncraft-charcoal">
                Want to follow this order under <strong>My Orders</strong>?{" "}
                <LocalizedClientLink href="/account" className="underline text-ooncraft-bark">
                  Sign in or create an account
                </LocalizedClientLink>{" "}
                first. You can also place it as a guest.
              </p>
            )}
            <OrderForm
              defaultProduct={defaultProduct}
              defaultCategory={defaultCategory}
              ticket={ticket}
              prefill={prefill}
            />
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-y-6 large:sticky large:top-28">

            {/* How it works */}
            <div className="bg-ooncraft-linen rounded-2xl border border-ooncraft-wool/20 p-6">
              <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-5">
                How it works
              </p>
              <ol className="flex flex-col gap-y-4">
                {[
                  ["Submit your inquiry", "Fill in the form with your requirements, inspiration, and contact details."],
                  ["We get in touch", "We'll reach out within 1–2 business days over email or phone to discuss details."],
                  ["Agree on quote & timeline", "Once we align on design, materials, and price, we confirm your order."],
                  ["Crafted with care", "Your piece is handcrafted and delivered to you."],
                ].map(([title, desc], i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-none w-6 h-6 rounded-full bg-ooncraft-bark text-ooncraft-cream text-xs font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ooncraft-charcoal">{title}</p>
                      <p className="text-xs text-ooncraft-stone mt-0.5 leading-relaxed">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Contact card (hidden until NEXT_PUBLIC_CONTACT_EMAIL / _PHONE are set) */}
            {hasContact && (
            <div className="bg-ooncraft-cream rounded-2xl border border-ooncraft-wool/20 p-6">
              <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-4">
                Prefer to reach out directly?
              </p>
              <div className="flex flex-col gap-y-3 text-sm">
                {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-3 text-ooncraft-charcoal hover:text-ooncraft-bark transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-ooncraft-bark/10 flex items-center justify-center flex-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <span>{contactEmail}</span>
                </a>
                )}
                {contactPhone && (
                <a
                  href={`tel:${contactPhoneHref}`}
                  className="flex items-center gap-3 text-ooncraft-charcoal hover:text-ooncraft-bark transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-ooncraft-bark/10 flex items-center justify-center flex-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </span>
                  <span>{contactPhone}</span>
                </a>
                )}
              </div>
            </div>
            )}

            <LocalizedClientLink
              href="/store"
              className="text-xs text-center text-ooncraft-stone hover:text-ooncraft-bark transition-colors"
            >
              ← Browse past creations for inspiration
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </>
  )
}
