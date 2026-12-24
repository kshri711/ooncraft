"use client"

import { useState } from "react"

export default function NewsletterSignup() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubmitted(true)
    }
  }

  return (
    <div className="w-full">
      {submitted ? (
        <p className="text-ooncraft-wool text-sm">
          Thank you for subscribing! We&apos;ll be in touch soon.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2 flex-col xsmall:flex-row">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="flex-1 bg-transparent border border-ooncraft-stone/50 text-ooncraft-cream placeholder:text-ooncraft-stone rounded-full px-4 py-2 text-sm focus:outline-none focus:border-ooncraft-wool transition-colors"
          />
          <button
            type="submit"
            className="wool-btn-primary whitespace-nowrap text-sm"
          >
            Subscribe
          </button>
        </form>
      )}
    </div>
  )
}
