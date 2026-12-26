import { Metadata } from "next"

import { contactEmail, contactPhone } from "@lib/util/contact"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "Privacy Policy | Ooncraft",
  description:
    "What personal information Ooncraft collects when you place an enquiry or create an account, why, and how it is protected.",
}

const LAST_UPDATED = "26 December 2026"

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-serif text-2xl text-ooncraft-charcoal mt-10 mb-3">{children}</h2>
)

export default function PrivacyPolicyPage() {
  return (
    <div className="content-container py-12 small:py-16 max-w-3xl">
      <div className="section-heading-accent mb-8">
        <p className="text-xs uppercase tracking-widest text-ooncraft-bark font-semibold mb-2">
          Legal
        </p>
        <h1 className="section-heading">Privacy Policy</h1>
        <p className="text-sm text-ooncraft-stone mt-2">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="text-base text-ooncraft-charcoal leading-relaxed [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_li]:mb-1.5">
        <p>
          Ooncraft is a small business that makes handmade crochet and woollen goods to order. This
          policy explains what personal information we collect through this website, why we collect
          it, who can see it, and the choices you have. We keep it deliberately short because we
          collect very little.
        </p>

        <H2>1. What we collect</H2>
        <p>We collect only what is needed to talk to you about your order:</p>
        <ul>
          <li>
            <strong>When you place a custom-order enquiry:</strong> your name, your email address
            and/or phone number (at least one is required), and the details you choose to give us
            about the item (category, size, colours, occasion, the name and age of the person it is
            for, and any reference photos you upload).
          </li>
          <li>
            <strong>If you create an account:</strong> your name, email address, phone number
            (optional) and a password. The password is stored in a scrambled (hashed) form that we
            cannot read. The account lets you see your orders and their status.
          </li>
        </ul>
        <p>
          We do <strong>not</strong> collect payment details, card or bank information, government
          IDs or your precise location. There is no online payment on this website. We do not use
          advertising or tracking tools.
        </p>

        <H2>2. Why we use it</H2>
        <ul>
          <li>To contact you about your enquiry, share a price and confirm the details.</li>
          <li>To make and deliver your order, and to show your orders and their status in your account.</li>
          <li>To send you a confirmation of your enquiry and updates about your order.</li>
          <li>To answer your questions and keep records of what we agreed.</li>
        </ul>
        <p>
          We use your information only for these purposes. We do not sell it, rent it, or use it for
          marketing unless you separately agree. By submitting the form or creating an account you
          consent to this use.
        </p>

        <H2>3. Who can see it</H2>
        <p>
          Your details are seen by the people who run Ooncraft. To operate the website we use trusted
          service providers who process data on our behalf, only for that purpose:
        </p>
        <ul>
          <li>website and server hosting (Vercel, Render);</li>
          <li>database and secure file storage for your details and photos (Neon, Supabase);</li>
          <li>email delivery for confirmations and order messages (Brevo).</li>
        </ul>
        <p>
          Some of these providers run servers outside India, so your information may be processed
          there. If a courier is needed to deliver your order, we share the delivery details you give us (such as your name, address and phone number) with them for that delivery only. We may also disclose information if the law
          requires it.
        </p>

        <H2>4. Cookies</H2>
        <p>
          We use only a few essential cookies, for example to keep you signed in and to remember your
          region. We do not use advertising, analytics or tracking cookies. You can block cookies in
          your browser, but signing in may then not work.
        </p>

        <H2>5. How long we keep it</H2>
        <p>
          We keep enquiry and order details for as long as we need them to handle your order and for
          our records (normally up to three years after the order is completed). Account details are
          kept until you ask us to delete your account. Reference photos are kept with the order they
          belong to.
        </p>

        <H2>6. How we protect it</H2>
        <p>
          The website uses HTTPS, passwords are hashed, and access to our systems is limited to the
          people who need it. No system is perfectly secure, so please do not send us sensitive
          information that we do not ask for.
        </p>

        <H2>7. Your rights</H2>
        <p>You can, at any time:</p>
        <ul>
          <li>ask what personal information we hold about you and get a copy;</li>
          <li>ask us to correct or update it;</li>
          <li>ask us to erase it (we may keep what the law requires us to keep);</li>
          <li>withdraw your consent, which does not affect what we did before you withdrew it;</li>
          <li>make a complaint to us about how your information is handled.</li>
        </ul>
        <p>
          Write to us using the contact details below and we will reply within a reasonable time, and
          in any case within 30 days.
        </p>

        <H2>8. Children</H2>
        <p>
          This website is meant for adults. If you are ordering something for a child, please give
          the details yourself as the parent or guardian. We do not knowingly collect information
          from children.
        </p>

        <H2>9. Changes to this policy</H2>
        <p>
          If we change this policy we will update the date at the top of this page. Significant
          changes will be shown on this page before they take effect.
        </p>

        <H2>10. Contact and grievances</H2>
        <p>
          For any privacy question, request or complaint, contact us:
        </p>
        <ul>
          {contactEmail && (
            <li>
              Email: <a className="underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </li>
          )}
          {contactPhone && <li>Phone: {contactPhone}</li>}
          {!contactEmail && !contactPhone && (
            <li>
              Through the{" "}
              <LocalizedClientLink className="underline" href="/custom-order">
                order enquiry form
              </LocalizedClientLink>
              , choosing &quot;Other&quot; as the category and mentioning &quot;Privacy&quot; in your message.
            </li>
          )}
        </ul>
        <p>
          This policy is written to follow the Information Technology Act, 2000 and the Digital
          Personal Data Protection Act, 2023 of India.
        </p>
      </div>
    </div>
  )
}
