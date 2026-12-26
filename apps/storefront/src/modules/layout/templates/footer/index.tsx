import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import NewsletterSignup from "@modules/layout/components/newsletter-signup"

export default async function Footer() {
  const { collections } = await listCollections({
    fields: "*products",
  })
  const productCategories = await listCategories()

  return (
    <footer className="bg-ooncraft-charcoal text-ooncraft-cream w-full">
      {/* Newsletter strip */}
      <div className="border-b border-ooncraft-stone/20">
        <div className="content-container py-10 flex flex-col xsmall:flex-row items-start xsmall:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-xl text-ooncraft-cream mb-1">
              Join the Ooncraft community
            </p>
            <p className="text-sm text-ooncraft-stone">
              Get new arrivals, care guides &amp; exclusive offers.
            </p>
          </div>
          <div className="w-full xsmall:max-w-sm">
            <NewsletterSignup />
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="content-container py-16">
        <div className="grid grid-cols-2 small:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="col-span-2 small:col-span-1 flex flex-col gap-4">
            <LocalizedClientLink
              href="/"
              className="font-serif text-2xl font-bold tracking-widest text-ooncraft-cream hover:text-ooncraft-wool transition-colors uppercase"
            >
              Ooncraft
            </LocalizedClientLink>
            <p className="text-sm text-ooncraft-stone leading-relaxed">
              Handcrafted with love. Every stitch tells a story.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-4 mt-2">
              <a
                href="#"
                aria-label="Instagram"
                className="text-ooncraft-stone hover:text-ooncraft-wool transition-colors"
              >
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a
                href="#"
                aria-label="Pinterest"
                className="text-ooncraft-stone hover:text-ooncraft-wool transition-colors"
              >
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Shop column */}
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-ooncraft-wool font-semibold mb-1">
              Shop
            </span>
            <ul className="flex flex-col gap-2 text-sm text-ooncraft-stone">
              <li>
                <LocalizedClientLink href="/store" className="hover:text-ooncraft-cream transition-colors">
                  All Products
                </LocalizedClientLink>
              </li>
              {collections?.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <LocalizedClientLink
                    href={`/collections/${c.handle}`}
                    className="hover:text-ooncraft-cream transition-colors"
                  >
                    {c.title}
                  </LocalizedClientLink>
                </li>
              ))}
              {productCategories?.slice(0, 3).map((c) => (
                <li key={c.id}>
                  <LocalizedClientLink
                    href={`/categories/${c.handle}`}
                    className="hover:text-ooncraft-cream transition-colors"
                    data-testid="category-link"
                  >
                    {c.name}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Company column */}
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-ooncraft-wool font-semibold mb-1">
              Company
            </span>
            <ul className="flex flex-col gap-2 text-sm text-ooncraft-stone">
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Sustainability
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Care column */}
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-ooncraft-wool font-semibold mb-1">
              Customer Care
            </span>
            <ul className="flex flex-col gap-2 text-sm text-ooncraft-stone">
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Shipping &amp; Returns
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Size Guide
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-ooncraft-cream transition-colors">
                  Track Your Order
                </a>
              </li>
              <li>
                <LocalizedClientLink
                  href="/account"
                  className="hover:text-ooncraft-cream transition-colors"
                >
                  My Account
                </LocalizedClientLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-ooncraft-stone/20">
        <div className="content-container py-6 flex flex-col xsmall:flex-row items-center justify-between gap-3 text-xs text-ooncraft-stone">
          <div className="flex flex-col items-center xsmall:items-start gap-1">
            <p>© {new Date().getFullYear()} Ooncraft. All rights reserved.</p>
            <p>This website is maintained by Horizon</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-ooncraft-cream transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-ooncraft-cream transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
