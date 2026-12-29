"use client"

import clsx from "clsx"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

const ArrowLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="M12 19l-7-7 7-7" />
  </svg>
)
const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="M12 5l7 7-7 7" />
  </svg>
)

/** 1 … 4 5 6 … 12 style list of pages (numbers, with "…" gaps). */
const pageList = (page: number, total: number): (number | "gap")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4].forEach((p) => pages.add(p))
  if (page >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p))
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b)
  const out: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap")
    out.push(p)
  })
  return out
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  "data-testid": dataTestid,
}: {
  page: number
  totalPages: number
  /** Total number of products, shown as "38 pieces". */
  totalItems?: number
  "data-testid"?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const goTo = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(newPage))
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
    // bring the top of the product grid back into view
    requestAnimationFrame(() => {
      const grid = document.querySelector('[data-testid="products-list"]')
      const top = grid ? grid.getBoundingClientRect().top + window.scrollY - 140 : 0
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" })
    })
  }

  const navBtn =
    "inline-flex items-center gap-2 h-11 rounded-full px-5 text-xs font-semibold uppercase tracking-widest border transition-all duration-200"
  const navEnabled =
    "border-ooncraft-wool/60 text-ooncraft-bark hover:bg-ooncraft-bark hover:text-ooncraft-cream hover:border-ooncraft-bark"
  const navDisabled = "border-ooncraft-wool/30 text-ooncraft-stone/50 cursor-not-allowed"

  return (
    <nav
      aria-label="Pagination"
      className="w-full mt-14 flex flex-col items-center gap-4"
      data-testid={dataTestid}
    >
      <div className="flex items-center justify-center gap-2 small:gap-4">
        <button
          type="button"
          onClick={() => goTo(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className={clsx(navBtn, page <= 1 ? navDisabled : navEnabled)}
        >
          <ArrowLeft />
          <span className="hidden small:inline">Previous</span>
        </button>

        {/* numbers on larger screens */}
        <ul className="hidden small:flex items-center gap-1.5">
          {pageList(page, totalPages).map((p, i) =>
            p === "gap" ? (
              <li key={`gap-${i}`} aria-hidden="true" className="w-6 text-center text-ooncraft-stone">
                …
              </li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => goTo(p)}
                  aria-label={`Page ${p}`}
                  aria-current={p === page ? "page" : undefined}
                  className={clsx(
                    "h-11 w-11 rounded-full text-sm font-semibold transition-all duration-200",
                    p === page
                      ? "bg-ooncraft-bark text-ooncraft-cream shadow-md scale-105"
                      : "text-ooncraft-stone hover:bg-ooncraft-linen hover:text-ooncraft-bark"
                  )}
                >
                  {p}
                </button>
              </li>
            )
          )}
        </ul>

        {/* compact label on phones */}
        <span className="small:hidden px-3 text-sm font-semibold text-ooncraft-bark">
          {page} <span className="text-ooncraft-stone font-normal">/ {totalPages}</span>
        </span>

        <button
          type="button"
          onClick={() => goTo(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className={clsx(navBtn, page >= totalPages ? navDisabled : navEnabled)}
        >
          <span className="hidden small:inline">Next</span>
          <ArrowRight />
        </button>
      </div>

      <p className="text-xs text-ooncraft-stone tracking-wide">
        Page {page} of {totalPages}
        {typeof totalItems === "number" ? ` · ${totalItems} pieces` : ""}
      </p>
    </nav>
  )
}
