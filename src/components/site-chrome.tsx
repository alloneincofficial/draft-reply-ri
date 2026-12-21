import { useState } from "react";
import { Menu, X } from "lucide-react";

/** Header + footer for the /guides pages, matching the homepage header style. */
const NAV = [
  { href: "/#how", label: "How it works" },
  { href: "/#inbox", label: "Morning inbox" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/guides", label: "Guides" },
];

export function SiteHeader({ current }: { current?: "guides" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="/" className="flex items-center" aria-label="Draft Reply RI home">
          <img src="/brand/lockup.png" alt="Draft Reply RI" className="h-9 w-auto sm:h-11" />
        </a>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={current === "guides" && item.href === "/guides" ? "page" : undefined}
              className="text-sm font-semibold text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="/#start"
            className="inline-flex min-h-11 items-center rounded-full bg-blue px-4 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
          >
            Start
          </a>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {menuOpen ? (
        <nav className="border-t border-ink/10 px-4 py-3 md:hidden" aria-label="Mobile">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block min-h-11 py-2 text-base font-semibold"
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <img
            src="/brand/lockup.png"
            alt="Draft Reply RI"
            className="h-10 w-auto rounded-lg bg-paper px-2 py-1"
          />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/75">
            AI-assisted overnight review replies for Rhode Island businesses. Ready-to-post drafts
            every morning.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm font-semibold">
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
          <a href="/#start">Start</a>
          <a
            href="https://billing.stripe.com/p/login/aFa8wRgIZ7HAeO7gOW67S00"
            target="_blank"
            rel="noopener noreferrer"
          >
            Manage billing
          </a>
        </div>
      </div>
      <section className="border-t border-paper/15">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <h2 className="text-sm font-bold">Contact</h2>
          <a
            href="mailto:draftreplyri@gmail.com"
            className="mt-2 inline-block text-sm text-paper/75 underline underline-offset-4"
          >
            draftreplyri@gmail.com
          </a>
        </div>
      </section>
    </footer>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export const SITE_ORIGIN = "https://www.draftreplyri.com";

export const BUSINESS_ENTITY_JSON_LD = {
  "@type": "ProfessionalService",
  "@id": `${SITE_ORIGIN}/#business`,
  name: "Draft Reply RI",
  url: `${SITE_ORIGIN}/`,
  email: "draftreplyri@gmail.com",
  telephone: "+1-401-526-2064",
  address: {
    "@type": "PostalAddress",
    streetAddress: "One Richmond Square #125B",
    addressLocality: "Providence",
    addressRegion: "RI",
    postalCode: "02906",
    addressCountry: "US",
  },
  logo: `${SITE_ORIGIN}/brand/logo.png`,
  image: `${SITE_ORIGIN}/og.jpg`,
  priceRange: "$99-$149/month",
  description:
    "Overnight Google and Yelp review reply drafting service for Rhode Island local businesses. Clean 1-pagers delivered by 6:00 AM weekdays with full client control.",
  areaServed: [
    { "@type": "State", name: "Rhode Island" },
    { "@type": "City", name: "Providence" },
    { "@type": "City", name: "Warwick" },
    { "@type": "City", name: "Cranston" },
    { "@type": "City", name: "Pawtucket" },
    { "@type": "City", name: "East Providence" },
    { "@type": "City", name: "Woonsocket" },
    { "@type": "City", name: "Newport" },
    { "@type": "City", name: "North Providence" },
    { "@type": "City", name: "Cumberland" },
  ],
  knowsAbout: [
    "Google Business Profile review responses",
    "Yelp review management",
    "Rhode Island local business reputation management",
    "HIPAA-safe dental review replies",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Draft Reply RI Monthly Plans",
    itemListElement: [
      {
        "@type": "Offer",
        name: "Starter",
        price: "99",
        priceCurrency: "USD",
        description: "1 location, Google or Yelp, up to 40 reviews/month, clean 1-pager by 6:00 AM weekdays.",
      },
      {
        "@type": "Offer",
        name: "Growth",
        price: "149",
        priceCurrency: "USD",
        description: "Google and Yelp, up to 3 Rhode Island locations, reviews included with no per-reply fee, written tone guide.",
      },
    ],
  },
  sameAs: [
    "https://www.alignable.com/providence-ri/draft-reply-ri",
    "https://x.com/draftreplyri",
    "https://www.youtube.com/@draftreplyri",
    "https://www.tiktok.com/@draftreplyri",
    "https://www.instagram.com/draftreplyri/",
  ],
};
