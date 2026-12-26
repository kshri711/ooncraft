"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

export type CustomOrder = {
  id: string
  reference: string
  created_at: string
  updated_at: string
  status: string
  quoted_price: string | null
  owner_note: string | null
  name: string
  email: string | null
  phone: string | null
  category: string
  reference_product: string | null
  use_case: string | null
  recipient_name: string | null
  recipient_age: string | null
  desired_size: string | null
  description: string | null
  image_urls: string[]
}

/** Signed-in customer's custom orders, newest first. Returns null if not signed in or on error. */
export async function listCustomOrders(): Promise<CustomOrder[] | null> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return null
  return sdk.client
    .fetch<{ orders: CustomOrder[] }>("/store/custom-orders", { method: "GET", headers, cache: "no-store" })
    .then(({ orders }) => orders)
    .catch(() => null)
}

export async function retrieveCustomOrder(id: string): Promise<CustomOrder | null> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return null
  return sdk.client
    .fetch<{ order: CustomOrder }>(`/store/custom-orders/${encodeURIComponent(id)}`, {
      method: "GET",
      headers,
      cache: "no-store",
    })
    .then(({ order }) => order)
    .catch(() => null)
}

/** Ticket that links the next order form submission to the signed-in customer. */
export async function createOrderTicket(): Promise<string | null> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return null
  return sdk.client
    .fetch<{ ticket: string }>("/store/custom-orders/ticket", { method: "POST", headers, cache: "no-store" })
    .then(({ ticket }) => ticket)
    .catch(() => null)
}
