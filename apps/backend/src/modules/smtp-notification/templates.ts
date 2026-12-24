/**
 * E-mail templates. Each returns { subject, html, text }.
 * ALL user-supplied values go through esc() before touching HTML.
 */

const BRAND = "Ooncraft"

export type Rendered = { subject: string; html: string; text: string }

const esc = (v: unknown): string =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const oneLine = (v: unknown): string => String(v ?? "").replace(/[\r\n]+/g, " ").trim()

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f1ea;font-family:Arial,Helvetica,sans-serif;color:#2b2623">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#7d5a45;padding:18px 28px;color:#fff;font-size:20px;letter-spacing:3px;font-weight:bold">${BRAND.toUpperCase()}</td></tr>
<tr><td style="padding:28px">
<h2 style="margin:0 0 16px;font-size:20px;color:#2b2623">${esc(title)}</h2>
${bodyHtml}
</td></tr>
<tr><td style="padding:16px 28px;background:#f6f1ea;color:#8a7f77;font-size:12px">${BRAND} · handmade with care</td></tr>
</table></td></tr></table></body></html>`
}

function rows(pairs: Array<[string, unknown]>): { html: string; text: string } {
  const filled = pairs.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
  return {
    html: `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:14px">${filled
      .map(
        ([k, v]) =>
          `<tr><td valign="top" style="width:38%;color:#8a7f77;border-bottom:1px solid #eee">${esc(k)}</td><td valign="top" style="border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`
      )
      .join("")}</table>`,
    text: filled.map(([k, v]) => `${k}: ${v}`).join("\n"),
  }
}

function imageLinks(urls: unknown): { html: string; text: string } {
  const list = Array.isArray(urls) ? (urls as string[]).filter((u) => /^https?:\/\//.test(u)) : []
  if (!list.length) return { html: "", text: "" }
  return {
    html: `<p style="margin:18px 0 6px;font-size:14px;color:#8a7f77">Reference photos</p>${list
      .map((u, i) => `<a href="${esc(u)}" style="display:block;font-size:14px;color:#7d5a45;margin:2px 0">Photo ${i + 1}</a>`)
      .join("")}`,
    text: `\nReference photos:\n${list.map((u, i) => `  ${i + 1}. ${u}`).join("\n")}`,
  }
}

// ---------------------------------------------------------------- custom orders

function customOrderOwner(d: Record<string, any>): Rendered {
  const r = rows([
    ["Reference", d.reference],
    ["Name", d.name],
    ["Email", d.email],
    ["Phone", d.phone],
    ["Product category", d.category],
    ["Inspired by", d.referenceProduct],
    ["Occasion / use", d.useCase],
    ["Recipient", d.recipientName],
    ["Recipient age", d.recipientAge],
    ["Size", d.desiredSize],
    ["Details", d.description],
    ["Note", d.photoNote],
    ["Received", d.submittedAt],
  ])
  const img = imageLinks(d.imageUrls)
  const who = oneLine(d.name)
  return {
    subject: `New custom order ${oneLine(d.reference)} from ${who}`,
    html: layout(
      "New custom order enquiry",
      `${r.html}${img.html}<p style="margin:20px 0 0;font-size:13px;color:#8a7f77">Reply to this email to answer ${esc(who)} directly${d.email ? "" : " (they gave a phone number only)"}.</p>`
    ),
    text: `New custom order enquiry\n\n${r.text}${img.text}\n`,
  }
}

function customOrderCustomer(d: Record<string, any>): Rendered {
  // Deliberately generic: never echo free-text from the form back to an arbitrary address.
  const r = rows([
    ["Reference", d.reference],
    ["Product category", d.category],
  ])
  return {
    subject: `We received your custom order enquiry (${oneLine(d.reference)})`,
    html: layout(
      `Thank you, ${oneLine(d.name) || "there"}!`,
      `<p style="font-size:14px;line-height:1.6">We have received your custom order enquiry and will get back to you within 1–2 business days to discuss the details and share a quote.</p>${r.html}<p style="font-size:13px;color:#8a7f77;margin-top:20px">Please keep the reference above handy if you contact us.</p>`
    ),
    text: `Thank you, ${oneLine(d.name) || "there"}!\n\nWe have received your custom order enquiry and will get back to you within 1-2 business days to discuss the details and share a quote.\n\n${r.text}\n`,
  }
}

// ---------------------------------------------------------------- store orders

function money(amount: unknown, currency: unknown): string {
  const n = Number(amount)
  if (!isFinite(n)) return ""
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: String(currency || "inr").toUpperCase() }).format(n)
  } catch {
    return `${n} ${String(currency || "").toUpperCase()}`
  }
}

function orderBody(d: Record<string, any>) {
  const items: Array<Record<string, any>> = Array.isArray(d.items) ? d.items : []
  const itemRows = items
    .map(
      (i) =>
        `<tr><td style="border-bottom:1px solid #eee;padding:6px">${esc(i.title)}${i.variant ? ` <span style="color:#8a7f77">(${esc(i.variant)})</span>` : ""}</td><td align="center" style="border-bottom:1px solid #eee;padding:6px">× ${esc(i.quantity)}</td><td align="right" style="border-bottom:1px solid #eee;padding:6px">${esc(money(Number(i.unit_price) * Number(i.quantity), d.currency))}</td></tr>`
    )
    .join("")
  const addr = d.shippingAddress ?? {}
  const addrLine = [addr.name, addr.address_1, addr.address_2, [addr.city, addr.province, addr.postal_code].filter(Boolean).join(" "), addr.country, addr.phone]
    .filter(Boolean)
    .join(", ")
  const html = `<table role="presentation" width="100%" cellspacing="0" style="border-collapse:collapse;font-size:14px">${itemRows}<tr><td colspan="2" align="right" style="padding:10px 6px;font-weight:bold">Total</td><td align="right" style="padding:10px 6px;font-weight:bold">${esc(money(d.total, d.currency))}</td></tr></table>${
    addrLine ? `<p style="font-size:14px;margin:16px 0 0"><span style="color:#8a7f77">Ship to:</span> ${esc(addrLine)}</p>` : ""
  }`
  const text = `${items.map((i) => `- ${i.title} x ${i.quantity}`).join("\n")}\nTotal: ${money(d.total, d.currency)}${addrLine ? `\nShip to: ${addrLine}` : ""}`
  return { html, text }
}

function orderPlacedOwner(d: Record<string, any>): Rendered {
  const b = orderBody(d)
  return {
    subject: `New order #${oneLine(d.displayId)} from ${oneLine(d.customerEmail)}`,
    html: layout(`New order #${d.displayId}`, `<p style="font-size:14px">Customer: ${esc(d.customerEmail)}</p>${b.html}`),
    text: `New order #${d.displayId}\nCustomer: ${d.customerEmail}\n\n${b.text}\n`,
  }
}

function orderPlacedCustomer(d: Record<string, any>): Rendered {
  const b = orderBody(d)
  return {
    subject: `Your ${BRAND} order #${oneLine(d.displayId)} is confirmed`,
    html: layout(`Thank you for your order!`, `<p style="font-size:14px">Order <b>#${esc(d.displayId)}</b> is confirmed. We will be in touch about shipping.</p>${b.html}`),
    text: `Thank you for your order!\nOrder #${d.displayId} is confirmed. We will be in touch about shipping.\n\n${b.text}\n`,
  }
}

const TEMPLATES: Record<string, (d: Record<string, any>) => Rendered> = {
  "custom-order-owner": customOrderOwner,
  "custom-order-customer": customOrderCustomer,
  "order-placed-owner": orderPlacedOwner,
  "order-placed-customer": orderPlacedCustomer,
}

export function renderEmail(template: string, data: Record<string, any>): Rendered {
  const fn = TEMPLATES[template]
  if (!fn) throw new Error(`Unknown email template "${template}"`)
  return fn(data)
}
