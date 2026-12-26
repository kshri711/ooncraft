import { Metadata } from "next"

import Overview from "@modules/account/components/overview"
import { notFound } from "next/navigation"
import { retrieveCustomer } from "@lib/data/customer"
import { listCustomOrders } from "@lib/data/custom-orders"

export const metadata: Metadata = {
  title: "Account | Ooncraft",
  description: "Overview of your account activity.",
}

export default async function OverviewTemplate() {
  const customer = await retrieveCustomer().catch(() => null)
  const orders = (await listCustomOrders()) || []

  if (!customer) {
    notFound()
  }

  return <Overview customer={customer} orders={orders} />
}
