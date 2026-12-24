import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import ProductActionsWrapper from "./product-actions-wrapper"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      {/* Breadcrumb / back bar */}
      <div className="border-b border-ooncraft-wool/20 bg-ooncraft-cream">
        <div className="content-container py-3">
          <LocalizedClientLink
            href="/store"
            className="inline-flex items-center gap-2 text-xs text-ooncraft-stone hover:text-ooncraft-bark transition-colors duration-200 group"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            <span className="uppercase tracking-widest font-semibold">All Products</span>
          </LocalizedClientLink>
        </div>
      </div>

      <div
        className="content-container flex flex-col small:flex-row small:items-start py-8 gap-8 relative"
        data-testid="product-container"
      >
        {/* Left: gallery (60%) */}
        <div className="block w-full small:flex-[3]">
          <ImageGallery images={images} />
        </div>

        {/* Right: info + actions (40%) */}
        <div className="w-full small:flex-[2] flex flex-col gap-y-8 small:sticky small:top-28">
          <ProductInfo product={product} />
          <ProductOnboardingCta />
          <Suspense
            fallback={
              <ProductActions
                disabled={true}
                product={product}
                region={region}
              />
            }
          >
            <ProductActionsWrapper id={product.id} region={region} />
          </Suspense>
          <ProductTabs product={product} />
        </div>
      </div>

      {/* Related products */}
      <div className="bg-ooncraft-linen border-t border-ooncraft-wool/20">
        <div
          className="content-container py-16 small:py-24"
          data-testid="related-products-container"
        >
          <div className="section-heading-accent mb-10">
            <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-2">
              You may also like
            </p>
            <h2 className="section-heading">Related Products</h2>
          </div>
          <Suspense fallback={<SkeletonRelatedProducts />}>
            <RelatedProducts product={product} countryCode={countryCode} />
          </Suspense>
        </div>
      </div>
    </>
  )
}

export default ProductTemplate
