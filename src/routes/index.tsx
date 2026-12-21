import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Menu, Sun, X } from "lucide-react";
import { Inbox } from "@/components/inbox";
import { BUSINESS_ENTITY_JSON_LD, SocialLinks } from "@/components/site-chrome";
import { forwardToInbox } from "@/lib/forward";
import {
  ATTRIBUTION_KEYS,
  captureAttribution,
  emptyAttribution,
  getAttribution,
  PLAN_INFO,
  STRIPE_PAYMENT_LINKS,
  STRIPE_PORTAL_URL,
  trackEvent,
  type Attribution,
  type PaidPlan,
} from "@/lib/analytics";
import { type Industry } from "@/lib/replies";
import {
  getHeroCtaVariant,
  markHeroCtaExposed,
  W1_HERO_CTA_ID,
  type HeroCtaVariant,
} from "@/lib/experiment";

const HOME_TITLE = "Google & Yelp Review Replies, Rhode Island | Draft Reply RI";
const HOME_DESCRIPTION =
  "AI-assisted overnight review replies for Rhode Island businesses. Thoughtful Google and Yelp drafts, ready for your review in the morning. $99–149 a month.";
const SITE_URL = "https://www.draftreplyri.com";

const HOME_FAQS = [
  [
    "How much does Draft Reply RI cost?",
    "Two flat monthly plans: Starter is $99/month (1 location, Google or Yelp, up to 40 reviews/month) and Growth is $149/month (Google and Yelp, up to 3 Rhode Island locations, written tone guide, no per-reply fee).",
  ],
  [
    "When are review reply drafts delivered?",
    "New public Google and Yelp reviews are read overnight and delivered in a clean 1-pager to your inbox by 6:00 AM ET every weekday, Monday through Friday.",
  ],
  [
    "Do you need my Google or Yelp login, or post replies for me?",
    "No. Draft Reply RI never logs into your Google or Yelp accounts and never auto-posts. Every draft waits for your review so you can copy, edit, and post it yourself.",
  ],
  [
    "What gets read overnight?",
    "New public reviews on the profiles you connect. Private messages stay private, and we don’t invent offers you didn’t make.",
  ],
  [
    "Will a reply mention a treatment?",
    "No. Dental and medspa drafts stay off clinical specifics, even when the reviewer brought them up.",
  ],
  [
    "Is this only Rhode Island?",
    "No. Rhode Island is the focus — the towns and the way a reply should sound. If you run a business anywhere else and you want the same morning drafts, reach out. We’ll help.",
  ],
];

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": SITE_URL + "/#website",
      name: "Draft Reply RI",
      url: SITE_URL + "/",
      publisher: { "@id": SITE_URL + "/#business" },
    },
    BUSINESS_ENTITY_JSON_LD,
    {
      "@type": "HowTo",
      "@id": SITE_URL + "/#howto",
      name: "How Draft Reply RI delivers overnight Google and Yelp review replies",
      description: "Three-step weekday workflow for ready-to-post review replies without sharing account logins.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Share your public Google or Yelp listing",
          text: "Tell us your Rhode Island business listing on Google, Yelp, or both — no passwords or account access required.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Reviews are drafted overnight in your brand voice",
          text: "New public reviews are drafted overnight in your chosen tone (warm, direct, or formal) while staying off clinical specifics for healthcare practices.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Review your 6:00 AM weekday 1-pager and post",
          text: "A clean 1-pager arrives in your inbox by 6:00 AM ET every weekday so you can edit, copy, and post with full client control.",
        },
      ],
    },
    {
      "@type": "Service",
      "@id": SITE_URL + "/#service",
      name: "Overnight Google and Yelp review reply drafts",
      serviceType: "Review reply drafting",
      provider: { "@id": SITE_URL + "/#business" },
      areaServed: { "@type": "State", name: "Rhode Island" },
      description:
        "AI-assisted overnight drafts of replies to Google and Yelp reviews, delivered each morning for the business to review, edit, and post.",
      offers: [
        {
          "@type": "Offer",
          name: "Starter",
          price: "99",
          priceCurrency: "USD",
          description: "One location. Google or Yelp. Up to 40 reviews a month.",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "99",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
        {
          "@type": "Offer",
          name: "Growth",
          price: "149",
          priceCurrency: "USD",
          description:
            "Google and Yelp. Up to 3 Rhode Island locations. Includes a written tone guide.",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "149",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": SITE_URL + "/#faq",
      mainEntity: HOME_FAQS.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: HOME_TITLE },
      { property: "og:title", content: HOME_TITLE },
      { property: "og:description", content: HOME_DESCRIPTION },
      { property: "og:url", content: SITE_URL + "/" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Draft Reply RI" },
    ],
    links: [{ rel: "canonical", href: SITE_URL + "/" }],
  }),
  component: Home,
});

const NAV = [
  { href: "#how", label: "How it works" },
  { href: "#inbox", label: "Morning inbox" },
  { href: "#pricing", label: "Pricing" },
  { href: "/guides", label: "Guides" },
];

const TOWNS = [
  "Providence",
  "Cranston",
  "Warwick",
  "Pawtucket",
  "Newport",
  "East Providence",
  "Woonsocket",
  "North Providence",
  "Cumberland",
  "Elsewhere in Rhode Island",
];

const START_KEY = "draft-reply-ri-start";

type StartRequest = {
  name: string;
  business: string;
  town: string;
  industry: Industry;
  email: string;
  google: boolean;
  yelp: boolean;
};

const PLANS: {
  id: PaidPlan;
  name: string;
  price: string;
  detail: string;
  points: string[];
  featured?: boolean;
}[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$99",
    detail: "One location. One platform. A draft before the day gets loud.",
    points: [
      "Google or Yelp",
      "Up to 40 reviews a month",
      "You edit and post every reply",
      "Warm, direct, or formal voice",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: "$149",
    detail: "Both platforms, a few locations, still nothing posted without you.",
    points: [
      "Google and Yelp",
      "Up to 3 Rhode Island locations",
      "Reviews included — no per-reply fee",
      "A written tone guide in your voice",
    ],
    featured: true,
  },
];

/** GA4 begin_checkout when a pricing card opens its Stripe Payment Link. */
function trackBeginCheckout(plan: PaidPlan) {
  const source = getAttribution();
  const info = PLAN_INFO[plan];
  trackEvent("begin_checkout", {
    currency: "USD",
    value: info.value,
    plan,
    items: [{ item_id: plan, item_name: info.name, price: info.value, quantity: 1 }],
    utm_source: source.utm_source || "(none)",
    utm_medium: source.utm_medium || "(none)",
    utm_campaign: source.utm_campaign || "(none)",
    utm_content: source.utm_content || "(none)",
    referrer: source.referrer || "(direct / none)",
  });
}

function Logo({ className }: { className?: string }) {
  return (
    <img
      src="/brand/lockup.png"
      alt="Draft Reply RI"
      className={className ?? "h-9 w-auto sm:h-11"}
    />
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<StartRequest | null>(null);
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [mailNote, setMailNote] = useState("");
  const [attribution, setAttribution] = useState<Attribution>(emptyAttribution);
  const [heroVariant, setHeroVariant] = useState<HeroCtaVariant>("control");
  const [selectedPlan, setSelectedPlan] = useState<string>("Growth ($149/mo)");
  const [formStarted, setFormStarted] = useState(false);
  const [form, setForm] = useState<StartRequest>({
    name: "",
    business: "",
    town: "Providence",
    industry: "dental",
    email: "",
    google: true,
    yelp: true,
  });

  useEffect(() => {
    const captured = captureAttribution();
    setAttribution(captured);
    const assigned = getHeroCtaVariant();
    setHeroVariant(assigned);
    if (markHeroCtaExposed()) {
      trackEvent("experiment_exposure", {
        experiment_id: W1_HERO_CTA_ID,
        variant: assigned,
        utm_source: captured.utm_source || "(none)",
        utm_medium: captured.utm_medium || "(none)",
        utm_campaign: captured.utm_campaign || "(none)",
      });
    }
    try {
      const raw = localStorage.getItem(START_KEY);
      if (raw) setSaved(JSON.parse(raw) as StartRequest);
    } catch {
      setSaved(null);
    }
    // Strip utm_* query params only AFTER sessionStorage capture & initial gtag page_view.
    const cleanTimer = window.setTimeout(() => {
      try {
        const current = new URL(window.location.href);
        let changed = false;
        for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
          if (current.searchParams.has(key)) {
            current.searchParams.delete(key);
            changed = true;
          }
        }
        if (changed) {
          window.history.replaceState({}, "", current.pathname + current.search + current.hash);
        }
      } catch {
        // Ignore history API restrictions.
      }
    }, 800);
    return () => window.clearTimeout(cleanTimer);
  }, []);

  function markFormStart() {
    if (formStarted) return;
    setFormStarted(true);
    trackEvent("form_start", { form_id: "start", experiment_id: W1_HERO_CTA_ID, variant: heroVariant });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2 || form.business.trim().length < 2) {
      setFormError("Add your name and the business name.");
      trackEvent("form_submit_error", { form_id: "start", reason: "missing_name_or_business" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setFormError("Use a real email so the morning drafts have somewhere to go.");
      trackEvent("form_submit_error", { form_id: "start", reason: "invalid_email" });
      return;
    }
    if (!form.google && !form.yelp) {
      setFormError("Pick Google, Yelp, or both.");
      trackEvent("form_submit_error", { form_id: "start", reason: "missing_platform" });
      return;
    }
    const next = {
      ...form,
      name: form.name.trim(),
      business: form.business.trim(),
      email: form.email.trim(),
    };
    setSending(true);
    setFormError("");
    try {
      // Re-read at submit time so the latest session attribution is sent.
      const source = captureAttribution();
      await forwardToInbox({ data: { kind: "signup", ...next, plan: selectedPlan, experiment_variant: heroVariant, ...source } });
      trackEvent("lead_form_submit", {
        utm_source: source.utm_source || "(none)",
        utm_medium: source.utm_medium || "(none)",
        utm_campaign: source.utm_campaign || "(none)",
        utm_content: source.utm_content || "(none)",
        referrer: source.referrer || "(direct / none)",
        platforms: [next.google ? "Google" : "", next.yelp ? "Yelp" : ""].filter(Boolean).join(", "),
        form_id: "start",
        plan: selectedPlan,
        experiment_id: W1_HERO_CTA_ID,
        variant: heroVariant,
      });
      localStorage.setItem(START_KEY, JSON.stringify(next));
      setSaved(next);
      setMailNote("We’ll follow up at the email you gave us.");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not send that just now. Try again in a minute.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD).replace(/</g, "\\u003c") }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-blue focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#top" className="shrink-0" onClick={() => setMenuOpen(false)}>
            <Logo />
          </a>
          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="text-sm font-semibold text-ink">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href="#start"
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

      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <p className="text-sm font-bold tracking-wide text-blue">
              AI-assisted draft replies for Google and Yelp reviews
            </p>
            <div className="mt-3 h-1 w-16 rounded-full bg-blue" />
            <h1 className="mt-5 max-w-xl text-4xl font-extrabold tracking-tight sm:text-5xl">
              Ready-to-post review replies every morning.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              We read your new Google and Yelp reviews overnight and email a clean 1-pager of
              ready-to-post replies by 6:00 AM every weekday — with full client control.
            </p>
            <p className="mt-6 flex flex-wrap items-end gap-2">
              <span className="text-4xl font-extrabold tracking-tight tabular-nums">$99–149</span>
              <span className="pb-1 font-semibold text-muted">/month</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {heroVariant === "variant" ? (
                <>
                  <a
                    href="#start"
                    onClick={() =>
                      trackEvent("cta_click", {
                        cta_id: "hero_primary",
                        location: "hero",
                        experiment_id: W1_HERO_CTA_ID,
                        variant: heroVariant,
                      })
                    }
                    className="inline-flex min-h-11 items-center rounded-full bg-blue px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
                  >
                    Get my morning drafts
                  </a>
                  <a
                    href="#inbox"
                    onClick={() =>
                      trackEvent("cta_click", {
                        cta_id: "hero_secondary",
                        location: "hero",
                        experiment_id: W1_HERO_CTA_ID,
                        variant: heroVariant,
                      })
                    }
                    className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-5 text-sm font-bold transition-transform duration-150 active:scale-[0.96]"
                  >
                    See sample replies
                  </a>
                </>
              ) : (
                <>
                  <a
                    href="#inbox"
                    onClick={() =>
                      trackEvent("cta_click", {
                        cta_id: "hero_primary",
                        location: "hero",
                        experiment_id: W1_HERO_CTA_ID,
                        variant: heroVariant,
                      })
                    }
                    className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
                  >
                    Open a sample inbox
                  </a>
                  <a
                    href="#pricing"
                    onClick={() =>
                      trackEvent("cta_click", {
                        cta_id: "hero_secondary",
                        location: "hero",
                        experiment_id: W1_HERO_CTA_ID,
                        variant: heroVariant,
                      })
                    }
                    className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-5 text-sm font-bold transition-transform duration-150 active:scale-[0.96]"
                  >
                    Compare the two plans
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm pb-2">
            <svg viewBox="0 0 320 360" className="w-full" aria-hidden>
              <path
                d="M36 195 A132 132 0 1 1 104 270 L72 342 L36 195 Z"
                className="fill-paper stroke-blue"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-12 pb-20 text-center">
              <img src="/brand/mark.png" alt="" className="h-16 w-16 object-contain" />
              <p className="mt-3 text-xl font-extrabold leading-tight">Reply draft ready to post.</p>
              <a
                href="#inbox"
                className="mt-3 text-lg font-bold text-blue underline decoration-2 underline-offset-4"
              >
                Post
              </a>
            </div>
          </div>
        </section>

        <section className="border-y border-ink/10 bg-ice">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6">
            <img src="/brand/mark.png" alt="" className="h-12 w-12 object-contain" />
            <p className="text-base font-semibold leading-snug sm:text-lg">
              For Rhode Island local businesses and service providers.
            </p>
          </div>
        </section>

        <section id="how" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-sm font-bold tracking-wide text-blue">Overnight, then in your inbox</p>
          <h2 className="mt-2 max-w-lg text-3xl font-extrabold tracking-tight">
            You still post it. We just don’t make you write it at 7 a.m.
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                n: "01",
                title: "Connect the profiles you already have",
                body: "Google, Yelp, or both. One Rhode Island location on Starter, up to three on Growth.",
              },
              {
                n: "02",
                title: "New reviews are read overnight",
                body: "A draft lands in your voice: grateful when it’s earned, accountable when it isn’t, never a treatment detail in public.",
              },
              {
                n: "03",
                title: "Morning: edit, copy, post",
                body: "Nothing goes live until you say so. Change a line, keep the sign-off, and post it yourself.",
              },
            ].map((step) => (
              <li key={step.n} className="border-t-4 border-blue pt-4">
                <p className="text-sm font-extrabold text-blue tabular-nums">{step.n}</p>
                <h3 className="mt-2 text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="inbox" className="scroll-mt-20 bg-ice py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-sm font-bold tracking-wide text-blue">Try the morning</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight">
              Five Rhode Island reviews. Pick a voice. Leave with a reply you could post.
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">
              These businesses are samples, not clients. Switch warm, direct, or formal and
              the draft rewrites. Paste your own review if you want to hear the voice on a
              real note.
            </p>
            <div className="mt-8">
              <Inbox />
            </div>
          </div>
        </section>

        <section id="businesses" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-sm font-bold tracking-wide text-blue">Built for local businesses</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight">
            A reply should sound like your business, whether you serve customers at a counter or in the field.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            Draft Reply RI adapts to the way your team speaks. Retail, professional services,
            hospitality, healthcare, home services, and every kind of local business are welcome.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-ink/10 bg-ice/60 p-5">
              <p className="text-2xl font-extrabold text-blue tabular-nums">+0.12 stars</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Average rating lift for hotels that reply to reviews (Proserpio &amp; Zervas, <em>Marketing Science</em>, 2017).
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-ice/60 p-5">
              <p className="text-2xl font-extrabold text-blue tabular-nums">+12% volume</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                More subsequent customer reviews when owners consistently respond to public feedback.
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-ice/60 p-5">
              <p className="text-2xl font-extrabold text-ink tabular-nums">6:00 AM weekdays</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Clean 1-pager in your inbox before doors open — zero account logins and full client control.
              </p>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 border-y border-ink/10 bg-ink py-16 text-paper">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-sm font-bold tracking-wide text-blue">$99–149 / month</p>
            <h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-tight">
              One price for the month. Not a fee every time someone leaves stars.
            </h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {PLANS.map((plan) => (
                <article
                  key={plan.name}
                  className={
                    "rounded-3xl p-6 " +
                    (plan.featured ? "bg-paper text-ink" : "border border-paper/15 bg-ink")
                  }
                >
                  <p className="text-sm font-bold text-blue">{plan.featured ? "Best for Google + Yelp" : "Start here"}</p>
                  <h3 className="mt-2 text-2xl font-extrabold">{plan.name}</h3>
                  <p className="mt-3 flex items-end gap-1">
                    <span className="text-4xl font-extrabold tabular-nums">{plan.price}</span>
                    <span className={"pb-1 font-semibold " + (plan.featured ? "text-muted" : "text-paper/70")}>
                      /month
                    </span>
                  </p>
                  <p className={"mt-3 leading-relaxed " + (plan.featured ? "text-muted" : "text-paper/80")}>
                    {plan.detail}
                  </p>
                  <ul className="mt-5 space-y-2">
                    {plan.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm font-medium">
                        <Check className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={STRIPE_PAYMENT_LINKS[plan.id]}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackBeginCheckout(plan.id)}
                    className={
                      "mt-6 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold transition-transform duration-150 active:scale-[0.96] " +
                      (plan.featured ? "bg-blue text-paper" : "bg-paper text-ink")
                    }
                  >
                    Start {plan.name} — {plan.price}/mo
                  </a>
                  <p
                    className={
                      "mt-3 text-xs font-medium " + (plan.featured ? "text-muted" : "text-paper/70")
                    }
                  >
                    Secure checkout by Stripe. Opens in a new tab.
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm font-semibold text-paper/80">
              <a
                href="#start"
                onClick={() => {
                  setSelectedPlan("Growth ($149/mo)");
                  trackEvent("cta_click", { cta_id: "pricing_question_link", location: "pricing" });
                }}
                className="underline decoration-blue decoration-2 underline-offset-4 hover:text-paper"
              >
                Have a question first? Request a sample or talk to us →
              </a>
            </p>
          </div>
        </section>

        <section id="start" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="flex items-center gap-3 rounded-full bg-blue px-4 py-3 text-paper">
                <Sun className="size-5 shrink-0" aria-hidden />
                <span className="h-5 w-px bg-paper/40" aria-hidden />
                <p className="font-bold">Start your morning with a better reply</p>
              </div>
              <h2 className="mt-6 text-3xl font-extrabold tracking-tight">
                Tell us about your business. We’ll shape the voice around it.
              </h2>
            </div>

            {saved ? (
              <div className="rounded-3xl border border-ink/10 bg-ice p-6">
                <p className="text-sm font-bold text-blue">You’re on the morning list</p>
                <h3 className="mt-2 text-2xl font-extrabold">
                  {saved.business} is on the morning list.
                </h3>
                <p className="mt-3 leading-relaxed text-muted">
                  {saved.name}, {saved.business} in {saved.town} is set
                  {saved.google && saved.yelp
                    ? " for Google and Yelp"
                    : saved.google
                      ? " for Google"
                      : " for Yelp"}
                  . A note also goes to {saved.email}.
                </p>
                {mailNote ? <p className="mt-3 text-sm font-semibold">{mailNote}</p> : null}
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(START_KEY);
                    setSaved(null);
                    setMailNote("");
                  }}
                  className="mt-5 min-h-11 text-sm font-bold underline decoration-blue decoration-2 underline-offset-4"
                >
                  Edit the request
                </button>
              </div>
            ) : (
              <form onSubmit={submit} onFocus={markFormStart} className="grid gap-3 rounded-3xl border border-ink/10 p-5 sm:p-6">
                {ATTRIBUTION_KEYS.map((key) => (
                  <input key={key} type="hidden" name={key} value={attribution[key]} readOnly />
                ))}
                <label className="text-sm font-semibold">
                  Your name
                  <input
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                    autoComplete="name"
                  />
                </label>
                <label className="text-sm font-semibold">
                  Business
                  <input
                    value={form.business}
                    onChange={(event) => setForm({ ...form, business: event.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                    autoComplete="organization"
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-semibold">
                    Town
                    <select
                      value={form.town}
                      onChange={(event) => setForm({ ...form, town: event.target.value })}
                      className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                    >
                      {TOWNS.map((town) => (
                        <option key={town}>{town}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="text-sm font-semibold">
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                    autoComplete="email"
                  />
                </label>
                <fieldset className="flex flex-wrap gap-4">
                  <legend className="text-sm font-semibold">Platforms</legend>
                  <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={form.google}
                      onChange={(event) => setForm({ ...form, google: event.target.checked })}
                      className="size-4 accent-blue"
                    />
                    Google
                  </label>
                  <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={form.yelp}
                      onChange={(event) => setForm({ ...form, yelp: event.target.checked })}
                      className="size-4 accent-blue"
                    />
                    Yelp
                  </label>
                </fieldset>
                {formError ? <p className="text-sm font-semibold text-blue">{formError}</p> : null}
                <button
                  type="submit"
                  disabled={sending}
                  className="mt-1 min-h-11 rounded-full bg-blue px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96] disabled:opacity-60"
                >
                  {sending ? "Sending…" : "Save my morning request"}
                </button>
              </form>
            )}
          </div>
        </section>

        <section className="border-t border-ink/10 bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <h2 className="text-2xl font-extrabold">Before you hand us the inbox</h2>
            <div className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {HOME_FAQS.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="cursor-pointer list-none text-base font-bold">
                    <span className="flex items-center justify-between gap-4">
                      {q}
                      <span className="text-blue group-open:rotate-45" aria-hidden>
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-2 max-w-2xl leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div>
            <img
              src="/brand/lockup.png"
              alt="Draft Reply RI"
              className="h-10 w-auto rounded-lg bg-paper px-2 py-1"
            />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/75">
              AI-assisted overnight review replies for Rhode Island businesses.
              Ready-to-post drafts every morning.
            </p>
            <SocialLinks />
          </div>
          <div className="flex flex-col gap-2 text-sm font-semibold">
            {NAV.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
            <a href="#start">Start</a>
            <a href={STRIPE_PORTAL_URL} target="_blank" rel="noopener noreferrer">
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
    </div>
  );
}
