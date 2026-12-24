const props = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="2" y="7" width="6" height="10" rx="1" strokeLinecap="round"/>
      </svg>
    ),
    title: "Free Shipping",
    desc: "On all orders over $75",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" strokeLinecap="round"/>
        <path d="M8 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Handcrafted Quality",
    desc: "Artisan-made with 100% natural fibres",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 10h18M3 14h18M10 3v18M14 3v18" strokeLinecap="round"/>
        <rect x="3" y="3" width="18" height="18" rx="2" strokeLinecap="round"/>
      </svg>
    ),
    title: "Easy Returns",
    desc: "30-day hassle-free returns",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Secure Checkout",
    desc: "Encrypted & safe payments",
  },
]

const ValueProps = () => {
  return (
    <section className="bg-ooncraft-charcoal border-y border-ooncraft-stone/20">
      <div className="content-container py-10">
        <div className="grid grid-cols-2 small:grid-cols-4 gap-8">
          {props.map((p) => (
            <div key={p.title} className="flex flex-col items-center text-center gap-3">
              <div className="text-ooncraft-wool">{p.icon}</div>
              <div>
                <p className="font-semibold text-ooncraft-cream text-sm tracking-wide">{p.title}</p>
                <p className="text-xs text-ooncraft-stone mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ValueProps
