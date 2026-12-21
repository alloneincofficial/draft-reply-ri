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


const SOCIAL_LINKS = [
  {
    name: "X",
    href: "https://x.com/draftreplyri",
    label: "Draft Reply RI on X",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@draftreplyri",
    label: "Draft Reply RI on YouTube",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@draftreplyri",
    label: "Draft Reply RI on TikTok",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/draftreplyri/",
    label: "Draft Reply RI on Instagram",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
];

export function SocialLinks() {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Social media">
      {SOCIAL_LINKS.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-paper/20 bg-paper/5 px-3.5 text-xs font-semibold text-paper transition-colors hover:border-blue hover:bg-blue"
        >
          {item.icon}
          <span>{item.name}</span>
        </a>
      ))}
    </div>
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
          <SocialLinks />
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
