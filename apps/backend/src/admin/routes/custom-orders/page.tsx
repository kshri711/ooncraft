import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Input, Select, Table, Text, Textarea, toast, Toaster } from "@medusajs/ui"
import { Fragment, useCallback, useEffect, useState } from "react"

// Prices are not shown to customers for now. Set to true to bring the price field back.
const SHOW_PRICES = false

const STATUSES = [
  { value: "received", label: "Enquiry received" },
  { value: "quote_shared", label: "Price shared" },
  { value: "confirmed", label: "Order confirmed" },
  { value: "in_progress", label: "Being crafted" },
  { value: "ready", label: "Ready for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

type Order = {
  id: string
  reference: string
  created_at: string
  customer_id: string | null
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
  image_urls: { urls?: string[] } | null
  status: string
  quoted_price: string | null
  owner_note: string | null
}

const colour = (status: string): "grey" | "blue" | "green" | "orange" | "red" =>
  status === "delivered" || status === "confirmed" || status === "ready"
    ? "green"
    : status === "cancelled"
    ? "red"
    : status === "in_progress"
    ? "orange"
    : status === "quote_shared"
    ? "blue"
    : "grey"

const CustomOrdersPage = () => {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const [draft, setDraft] = useState<{ quoted_price: string; owner_note: string }>({ quoted_price: "", owner_note: "" })
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/admin/custom-orders", { credentials: "include" })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setOrders(json.orders)
      setError("")
    } catch (e: any) {
      setError(`Could not load orders (${e.message}).`)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const save = async (id: string, body: Record<string, string>, done?: () => void) => {
    setSaving(true)
    try {
      const res = await fetch(`/admin/custom-orders/${id}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`)
      toast.success("Saved")
      await load()
      done?.()
    } catch (e: any) {
      toast.error(`Could not save: ${e.message}`)
    } finally {
      setSaving(false)
    }
  }

  const toggle = (o: Order) => {
    if (open === o.id) return setOpen(null)
    setOpen(o.id)
    setDraft({ quoted_price: o.quoted_price ?? "", owner_note: o.owner_note ?? "" })
  }

  return (
    <Container className="divide-y p-0">
      <Toaster />
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading>Custom Orders</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Enquiries from the &quot;Place a Custom Order&quot; form. Customers see the status and note you set here
            under &quot;My Orders&quot; on the website.
          </Text>
        </div>
        <Button size="small" variant="secondary" onClick={load}>
          Refresh
        </Button>
      </div>

      {error && <Text className="px-6 py-4 text-ui-fg-error">{error}</Text>}
      {!orders && !error && <Text className="px-6 py-4">Loading…</Text>}
      {orders && orders.length === 0 && <Text className="px-6 py-4">No custom orders yet.</Text>}

      {orders && orders.length > 0 && (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Reference</Table.HeaderCell>
              <Table.HeaderCell>Date</Table.HeaderCell>
              <Table.HeaderCell>Customer</Table.HeaderCell>
              <Table.HeaderCell>Category</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              {SHOW_PRICES && <Table.HeaderCell>Price</Table.HeaderCell>}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {orders.map((o) => {
              const photos = o.image_urls?.urls ?? []
              return (
                <Fragment key={o.id}>
                  <Table.Row className="cursor-pointer" onClick={() => toggle(o)}>
                    <Table.Cell>{o.reference}</Table.Cell>
                    <Table.Cell>{new Date(o.created_at).toLocaleDateString()}</Table.Cell>
                    <Table.Cell>
                      {o.name}
                      <div className="text-ui-fg-subtle text-xs">{o.email || o.phone}</div>
                    </Table.Cell>
                    <Table.Cell>{o.category}</Table.Cell>
                    <Table.Cell onClick={(e: any) => e.stopPropagation()}>
                      <Select
                        size="small"
                        value={o.status}
                        onValueChange={(v) => save(o.id, { status: v })}
                        disabled={saving}
                      >
                        <Select.Trigger>
                          <Select.Value />
                        </Select.Trigger>
                        <Select.Content>
                          {STATUSES.map((s) => (
                            <Select.Item key={s.value} value={s.value}>
                              {s.label}
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select>
                    </Table.Cell>
                    {SHOW_PRICES && (
                      <Table.Cell>
                        {o.quoted_price ? o.quoted_price : <Badge color={colour(o.status)}>to be confirmed</Badge>}
                      </Table.Cell>
                    )}
                  </Table.Row>
                  {open === o.id && (
                    <Table.Row>
                      <Table.Cell colSpan={SHOW_PRICES ? 6 : 5}>
                        <div className="grid grid-cols-1 gap-6 py-4 md:grid-cols-2">
                          <div className="flex flex-col gap-2 text-sm">
                            <Text weight="plus">Details</Text>
                            <div>Email: {o.email || "-"}</div>
                            <div>Phone: {o.phone || "-"}</div>
                            <div>Reference product: {o.reference_product || "-"}</div>
                            <div>Occasion: {o.use_case || "-"}</div>
                            <div>
                              For: {o.recipient_name || "-"}
                              {o.recipient_age ? ` (${o.recipient_age})` : ""}
                            </div>
                            <div>Size: {o.desired_size || "-"}</div>
                            <div>Has account: {o.customer_id ? "Yes (visible in their My Orders)" : "No (guest order)"}</div>
                            <div className="whitespace-pre-wrap">Message: {o.description || "-"}</div>
                            {photos.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {photos.map((u, i) => (
                                  <a key={u} href={u} target="_blank" rel="noreferrer" className="text-ui-fg-interactive underline">
                                    Photo {i + 1}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col gap-3">
                            <Text weight="plus">Shown to the customer</Text>
                            {SHOW_PRICES && (
                              <div>
                                <Text size="small" className="mb-1">Price (e.g. ₹1,299)</Text>
                                <Input
                                  value={draft.quoted_price}
                                  onChange={(e) => setDraft({ ...draft, quoted_price: e.target.value })}
                                  placeholder="Leave empty until confirmed"
                                />
                              </div>
                            )}
                            <div>
                              <Text size="small" className="mb-1">Note</Text>
                              <Textarea
                                value={draft.owner_note}
                                onChange={(e) => setDraft({ ...draft, owner_note: e.target.value })}
                                placeholder="e.g. We will deliver in about 10 days."
                                rows={4}
                              />
                            </div>
                            <div>
                              <Button size="small" isLoading={saving} onClick={() => save(o.id, draft)}>
                                Save
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  )}
                </Fragment>
              )
            })}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Custom Orders",
})

export default CustomOrdersPage
