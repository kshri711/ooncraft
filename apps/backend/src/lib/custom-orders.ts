/** Fields of a saved custom order that are safe to return to the customer. */
export function serializeOrder(o: any) {
  return {
    id: o.id,
    reference: o.reference,
    created_at: o.created_at,
    updated_at: o.updated_at,
    status: o.status,
    quoted_price: o.quoted_price ?? null,
    owner_note: o.owner_note ?? null,
    name: o.name,
    email: o.email ?? null,
    phone: o.phone ?? null,
    category: o.category,
    reference_product: o.reference_product ?? null,
    use_case: o.use_case ?? null,
    recipient_name: o.recipient_name ?? null,
    recipient_age: o.recipient_age ?? null,
    desired_size: o.desired_size ?? null,
    description: o.description ?? null,
    image_urls: Array.isArray(o.image_urls?.urls) ? o.image_urls.urls : [],
  }
}
