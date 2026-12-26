"use client"

import { useRef, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  contactEmail,
  contactPhone,
  contactPhoneHref,
  hasContact,
} from "@lib/util/contact"

type FormState = {
  name: string
  email: string
  phone: string
  category: string
  referenceProduct: string
  useCase: string
  recipientName: string
  recipientAge: string
  desiredSize: string
  description: string
  images: File[]
}

const PRODUCT_CATEGORIES = [
  "Sweater",
  "Cardigan",
  "Dress",
  "Skirt",
  "Scarf",
  "Shawl",
  "Cap / Hat",
  "Gloves",
  "Socks",
  "Baby Wear",
  "Other",
]

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Custom / Provide measurements"]

export default function OrderForm({
  defaultProduct = "",
  defaultCategory = "",
  ticket = "",
  prefill,
}: {
  defaultProduct?: string
  defaultCategory?: string
  /** Set when the customer is signed in: links the order to their account ("My Orders"). */
  ticket?: string
  prefill?: { name?: string; email?: string; phone?: string }
}) {
  const [form, setForm] = useState<FormState>({
    name: prefill?.name ?? "",
    email: prefill?.email ?? "",
    phone: prefill?.phone ?? "",
    category: defaultCategory,
    referenceProduct: defaultProduct,
    useCase: "",
    recipientName: "",
    recipientAge: "",
    desiredSize: "",
    description: "",
    images: [],
  })

  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [reference, setReference] = useState("")
  const [honeypot, setHoneypot] = useState("") // hidden field: bots fill it, people never see it
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  const set = (field: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const validate = () => {
    const newErrors: typeof errors = {}
    if (!form.name.trim()) newErrors.name = "Name is required."
    if (!form.email.trim() && !form.phone.trim())
      newErrors.email = "Please provide at least an email or phone number."
    if (!form.category) newErrors.category = "Please select a product category."
    return newErrors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setSubmitError("")
    setSubmitting(true)

    try {
      const fd = new FormData()
      const { images, ...fields } = form
      Object.entries(fields).forEach(([k, v]) => fd.append(k, v))
      images.forEach((file) => fd.append("images", file))
      fd.append("website", honeypot)

      const backend = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
      const res = await fetch(`${backend}/store/custom-orders`, {
        method: "POST",
        headers: {
          "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "",
          ...(ticket ? { "x-order-ticket": ticket } : {}),
        },
        body: fd,
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSubmitError(json?.message || "Something went wrong. Please try again.")
        return
      }
      setReference(json?.reference || "")
      setSubmitted(true)
    } catch {
      setSubmitError("We couldn't reach the server. Please check your connection and try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setForm((prev) => ({ ...prev, images: [...prev.images, ...files].slice(0, 5) }))
  }

  const removeImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  if (submitted) {
    return <SuccessScreen name={form.name} reference={reference} signedIn={!!ticket} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-y-8">
      {/* ── Section 1: Your Details ── */}
      <fieldset className="flex flex-col gap-y-5">
        <legend className="font-serif text-xl text-ooncraft-charcoal font-bold mb-1">
          Your Details
        </legend>
        <p className="text-xs text-ooncraft-stone -mt-1">
          Fields marked <span className="text-ooncraft-bark">*</span> are required.
        </p>

        <Field label="Your name" required error={errors.name}>
          <input
            type="text"
            placeholder="e.g. Ananya Sharma"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass(!!errors.name)}
          />
        </Field>

        <div className="grid grid-cols-1 small:grid-cols-2 gap-5">
          <Field
            label="Email address"
            hint="At least one of email or phone is required."
            error={errors.email}
          >
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              className={inputClass(!!errors.email)}
            />
          </Field>

          <Field label="Phone number">
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className={inputClass(false)}
            />
          </Field>
        </div>
      </fieldset>

      <hr className="border-ooncraft-wool/20" />

      {/* ── Section 2: Order Details ── */}
      <fieldset className="flex flex-col gap-y-5">
        <legend className="font-serif text-xl text-ooncraft-charcoal font-bold mb-1">
          Order Details
        </legend>

        <Field label="Product category" required error={errors.category}>
          <select
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            className={inputClass(!!errors.category)}
          >
            <option value="">Select a category…</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Reference / inspiration product"
          hint="Name or link to a past creation you liked."
        >
          <input
            type="text"
            placeholder="e.g. Mustard Cable-Knit Sweater"
            value={form.referenceProduct}
            onChange={(e) => set("referenceProduct", e.target.value)}
            className={inputClass(false)}
          />
        </Field>

        <Field
          label="Occasion / use case"
          hint="e.g. Birthday gift, winter wear, wedding, everyday use"
        >
          <input
            type="text"
            placeholder="e.g. Birthday gift for winter"
            value={form.useCase}
            onChange={(e) => set("useCase", e.target.value)}
            className={inputClass(false)}
          />
        </Field>
      </fieldset>

      <hr className="border-ooncraft-wool/20" />

      {/* ── Section 3: Who is it for? ── */}
      <fieldset className="flex flex-col gap-y-5">
        <legend className="font-serif text-xl text-ooncraft-charcoal font-bold mb-1">
          Who is it for?
        </legend>

        <div className="grid grid-cols-1 small:grid-cols-2 gap-5">
          <Field label="Recipient's name" hint="Leave blank if for yourself.">
            <input
              type="text"
              placeholder="e.g. Rohan"
              value={form.recipientName}
              onChange={(e) => set("recipientName", e.target.value)}
              className={inputClass(false)}
            />
          </Field>

          <Field label="Recipient's age" hint="Helps with sizing.">
            <input
              type="text"
              placeholder="e.g. 7 years / 35 years"
              value={form.recipientAge}
              onChange={(e) => set("recipientAge", e.target.value)}
              className={inputClass(false)}
            />
          </Field>
        </div>

        <Field label="Desired size">
          <select
            value={form.desiredSize}
            onChange={(e) => set("desiredSize", e.target.value)}
            className={inputClass(false)}
          >
            <option value="">Select a size…</option>
            {SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      <hr className="border-ooncraft-wool/20" />

      {/* ── Section 4: Additional Details ── */}
      <fieldset className="flex flex-col gap-y-5">
        <legend className="font-serif text-xl text-ooncraft-charcoal font-bold mb-1">
          Additional Details{" "}
          <span className="text-sm font-sans font-normal text-ooncraft-stone">(optional)</span>
        </legend>

        <Field label="Describe your requirements">
          <textarea
            rows={5}
            placeholder="Colours, patterns, yarn preference, any specific design elements…"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className={inputClass(false) + " resize-y"}
          />
        </Field>

        {/* Image upload */}
        <div>
          <p className="text-sm font-semibold text-ooncraft-charcoal mb-2">
            Reference images{" "}
            <span className="text-xs font-normal text-ooncraft-stone">(up to 5)</span>
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="wool-btn-secondary text-sm py-2.5 px-5"
            disabled={form.images.length >= 5}
          >
            Upload images
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFiles}
          />

          {form.images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {form.images.map((file, i) => (
                <div key={i} className="relative group">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Reference ${i + 1}`}
                    className="w-20 h-20 object-cover rounded-lg border border-ooncraft-wool/30"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-ooncraft-charcoal text-ooncraft-cream text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove image"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </fieldset>

      {/* Honeypot: hidden from people and screen readers, bots tend to fill it */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="wool-btn-primary py-4 text-sm tracking-widest uppercase font-bold w-full disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? "Sending…" : "Submit Inquiry"}
      </button>
    </form>
  )
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-y-1.5">
      <label className="text-sm font-semibold text-ooncraft-charcoal">
        {label}
        {required && (
          <span className="text-ooncraft-bark ml-1" aria-hidden>
            *
          </span>
        )}
      </label>
      {hint && <p className="text-xs text-ooncraft-stone -mt-0.5">{hint}</p>}
      {children}
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  )
}

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-lg border px-4 py-3 text-sm text-ooncraft-charcoal bg-white",
    "placeholder:text-ooncraft-stone/60 focus:outline-none focus:ring-2 transition-colors",
    hasError
      ? "border-red-400 focus:ring-red-200"
      : "border-ooncraft-wool/40 focus:border-ooncraft-bark focus:ring-ooncraft-bark/20",
  ].join(" ")
}

function SuccessScreen({ name, reference, signedIn }: { name: string; reference: string; signedIn: boolean }) {
  return (
    <div className="flex flex-col items-center text-center gap-y-6 py-12">
      <div className="w-16 h-16 rounded-full bg-ooncraft-forest/10 flex items-center justify-center">
        <svg
          className="w-8 h-8 text-ooncraft-forest"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div>
        <h2 className="font-serif text-2xl text-ooncraft-charcoal font-bold mb-2">
          Thank you, {name}!
        </h2>
        <p className="text-ooncraft-stone max-w-sm leading-relaxed">
          We've received your inquiry. We'll reach out within 1–2 business days to discuss
          your order and share a quote.
        </p>
        {reference && (
          <p className="mt-3 text-sm text-ooncraft-stone">
            Your reference: <span className="font-semibold text-ooncraft-charcoal">{reference}</span>
          </p>
        )}
        {signedIn && (
          <LocalizedClientLink href="/account/orders" className="wool-btn-primary text-sm mt-5">
            View in My Orders
          </LocalizedClientLink>
        )}
      </div>

      {hasContact && (
      <div className="w-full max-w-sm border border-ooncraft-wool/30 rounded-xl bg-ooncraft-linen p-6 text-left">
        <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-4">
          Get in touch directly
        </p>
        <div className="flex flex-col gap-y-3 text-sm text-ooncraft-charcoal">
          {contactEmail && (
          <a
            href={`mailto:${contactEmail}`}
            className="flex items-center gap-3 hover:text-ooncraft-bark transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-ooncraft-bark/10 flex items-center justify-center flex-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </span>
            {contactEmail}
          </a>
          )}
          {contactPhone && (
          <a
            href={`tel:${contactPhoneHref}`}
            className="flex items-center gap-3 hover:text-ooncraft-bark transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-ooncraft-bark/10 flex items-center justify-center flex-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </span>
            {contactPhone}
          </a>
          )}
        </div>
      </div>
      )}

      <a href="/" className="wool-btn-secondary text-sm py-2.5 px-6">
        Back to Home
      </a>
    </div>
  )
}
