import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { emailEnabled, notifyOwnerAndCustomer, ownerEmail } from "../lib/notify"

/**
 * When a regular store order is placed (checkout), e-mail the owner and the customer.
 * Does nothing unless SMTP_HOST and OWNER_EMAIL are configured.
 */
export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!emailEnabled() || !ownerEmail()) return

  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const {
      data: [order],
    } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "currency_code",
        "total",
        "items.title",
        "items.variant_title",
        "items.quantity",
        "items.unit_price",
        "shipping_address.first_name",
        "shipping_address.last_name",
        "shipping_address.address_1",
        "shipping_address.address_2",
        "shipping_address.city",
        "shipping_address.province",
        "shipping_address.postal_code",
        "shipping_address.country_code",
        "shipping_address.phone",
      ],
      filters: { id: data.id },
    })
    if (!order) return

    const a: any = order.shipping_address ?? {}
    const payload = {
      displayId: order.display_id,
      customerEmail: order.email ?? "",
      currency: order.currency_code,
      total: order.total,
      items: (order.items ?? []).map((i: any) => ({
        title: i.title,
        variant: i.variant_title,
        quantity: i.quantity,
        unit_price: i.unit_price,
      })),
      shippingAddress: {
        name: [a.first_name, a.last_name].filter(Boolean).join(" "),
        address_1: a.address_1,
        address_2: a.address_2,
        city: a.city,
        province: a.province,
        postal_code: a.postal_code,
        country: a.country_code ? String(a.country_code).toUpperCase() : "",
        phone: a.phone,
      },
      replyTo: order.email ?? undefined,
    }

    await notifyOwnerAndCustomer(container, {
      ownerTemplate: "order-placed-owner",
      customerTemplate: "order-placed-customer",
      customerEmail: order.email ?? undefined,
      data: payload,
    })
    logger.info(`Order #${order.display_id}: confirmation emails sent`)
  } catch (e: any) {
    logger.error(`Order ${data.id}: could not send confirmation emails: ${e?.message}`)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
