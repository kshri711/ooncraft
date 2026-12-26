import { model } from "@medusajs/framework/utils"

/**
 * A saved "Place a Custom Order" enquiry. The customer sees it under "My Orders";
 * the owner updates its status, price and note from Admin → Custom Orders.
 */
const CustomOrder = model
  .define("custom_order", {
    id: model.id({ prefix: "cord" }).primaryKey(),
    /** Public reference, e.g. OC-261226-C604 */
    reference: model.text().unique(),
    /** Set when the customer was signed in while placing the order. */
    customer_id: model.text().nullable(),
    name: model.text(),
    email: model.text().nullable(),
    phone: model.text().nullable(),
    category: model.text(),
    reference_product: model.text().nullable(),
    use_case: model.text().nullable(),
    recipient_name: model.text().nullable(),
    recipient_age: model.text().nullable(),
    desired_size: model.text().nullable(),
    description: model.text().nullable(),
    image_urls: model.json().nullable(),
    /** One of ORDER_STATUSES (see ../statuses.ts). */
    status: model.text().default("received"),
    /** Free text set by the owner, e.g. "₹1,299". Empty until the price is confirmed. */
    quoted_price: model.text().nullable(),
    /** Message from the owner, shown to the customer. */
    owner_note: model.text().nullable(),
  })
  .indexes([{ on: ["customer_id"] }])

export default CustomOrder
