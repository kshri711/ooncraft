import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { listCollections } from "@lib/data/collections"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale, { collections }] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    listCollections({ fields: "id, handle, title" }),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50">
      {/* Main header */}
      <header className="relative h-16 mx-auto border-b duration-200 bg-ooncraft-cream border-ooncraft-wool/40">
        <nav className="content-container flex items-center justify-between w-full h-full">
          {/* Left: hamburger */}
          <div className="flex-1 basis-0 h-full flex items-center">
            <div className="h-full">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
          </div>

          {/* Center: Wordmark */}
          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="font-serif text-2xl font-bold tracking-widest text-ooncraft-charcoal hover:text-ooncraft-bark transition-colors duration-200 uppercase"
              data-testid="nav-store-link"
            >
              Ooncraft
            </LocalizedClientLink>
          </div>

          {/* Right: nav links + account + cart */}
          <div className="flex items-center gap-x-6 h-full flex-1 basis-0 justify-end">
            <div className="hidden small:flex items-center gap-x-6 h-full text-sm text-ooncraft-stone">
              {collections?.slice(0, 3).map((c) => (
                <LocalizedClientLink
                  key={c.id}
                  href={`/collections/${c.handle}`}
                  className="hover:text-ooncraft-bark transition-colors duration-200 whitespace-nowrap"
                >
                  {c.title}
                </LocalizedClientLink>
              ))}
              <LocalizedClientLink
                href="/store"
                className="hover:text-ooncraft-bark transition-colors duration-200"
              >
                Shop All
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/custom-order"
                className="bg-ooncraft-bark text-ooncraft-cream px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-ooncraft-forest transition-colors duration-200"
              >
                Place an Order
              </LocalizedClientLink>
              <LocalizedClientLink
                className="hover:text-ooncraft-bark transition-colors duration-200"
                href="/account"
                data-testid="nav-account-link"
              >
                Account
              </LocalizedClientLink>
            </div>
            <LocalizedClientLink
              href="/account/orders"
              className="text-sm text-ooncraft-stone hover:text-ooncraft-bark transition-colors duration-200 whitespace-nowrap"
              data-testid="nav-orders-link"
            >
              My Orders
            </LocalizedClientLink>
          </div>
        </nav>
      </header>
    </div>
  )
}
