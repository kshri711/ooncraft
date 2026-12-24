import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Hero = () => {
  return (
    <section className="w-full min-h-[90vh] flex flex-col small:flex-row overflow-hidden">
      {/* Left: text panel */}
      <div className="flex-1 bg-ooncraft-linen flex flex-col justify-center px-10 small:px-16 py-20 small:py-0">
        <div className="max-w-lg">
          <p className="text-xs uppercase tracking-[0.3em] text-ooncraft-bark font-semibold mb-6 animate-fade-in-up">
            New Collection — 2025
          </p>
          <h1
            className="font-serif text-5xl small:text-6xl leading-tight text-ooncraft-charcoal mb-6 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            Crafted
            <br />
            <em className="not-italic text-ooncraft-bark">with Care</em>
          </h1>
          <p
            className="text-base text-ooncraft-stone leading-relaxed mb-10 max-w-sm animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            Discover handcrafted wool goods made by artisans who pour their
            heart into every stitch. Timeless quality, warm character.
          </p>
          <div
            className="flex items-center gap-4 flex-wrap animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <LocalizedClientLink href="/store" className="wool-btn-primary">
              Shop Collection
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </LocalizedClientLink>
            <LocalizedClientLink href="/store" className="wool-btn-secondary">
              Explore All
            </LocalizedClientLink>
          </div>
        </div>
      </div>

      {/* Right: visual panel */}
      <div className="relative flex-none w-full small:w-[45%] bg-ooncraft-wool min-h-[50vh] small:min-h-0 overflow-hidden">
        {/* Textile texture overlay using CSS */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent 8px,
              rgba(125,90,69,0.3) 8px,
              rgba(125,90,69,0.3) 9px
            ), repeating-linear-gradient(
              90deg,
              transparent,
              transparent 8px,
              rgba(125,90,69,0.3) 8px,
              rgba(125,90,69,0.3) 9px
            )`,
          }}
        />
        {/* Decorative elements */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-ooncraft-cream/80">
            <p className="font-serif text-7xl font-bold tracking-widest opacity-20">W</p>
          </div>
        </div>
        {/* Corner accent */}
        <div className="absolute bottom-8 right-8 text-ooncraft-cream/60 text-right">
          <p className="font-serif italic text-lg">Handmade</p>
          <p className="text-xs tracking-widest uppercase mt-1">with every loop</p>
        </div>
        {/* Stats strip */}
        <div className="absolute bottom-0 left-0 right-0 bg-ooncraft-bark/80 backdrop-blur-sm py-4 px-6 flex justify-around text-center">
          <div>
            <p className="font-serif text-xl font-bold text-ooncraft-cream">500+</p>
            <p className="text-xs text-ooncraft-cream/70 tracking-wide uppercase">Products</p>
          </div>
          <div className="border-l border-ooncraft-cream/20" />
          <div>
            <p className="font-serif text-xl font-bold text-ooncraft-cream">100%</p>
            <p className="text-xs text-ooncraft-cream/70 tracking-wide uppercase">Natural</p>
          </div>
          <div className="border-l border-ooncraft-cream/20" />
          <div>
            <p className="font-serif text-xl font-bold text-ooncraft-cream">Artisan</p>
            <p className="text-xs text-ooncraft-cream/70 tracking-wide uppercase">Made</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
