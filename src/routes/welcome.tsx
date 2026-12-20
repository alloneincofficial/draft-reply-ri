import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  getAttribution,
  isPaidPlan,
  PLAN_INFO,
  STRIPE_PORTAL_URL,
  trackEvent,
  type PaidPlan,
} from "@/lib/analytics";

const CONTACT_EMAIL = "draftreplyri@gmail.com";

type WelcomeSearch = { plan?: string };

export const Route = createFileRoute("/welcome")({
  // Keep ?plan as a plain string so SSR and hydration agree; narrow it below.
  validateSearch: (search: Record<string, unknown>): WelcomeSearch => ({
    plan: typeof search.plan === "string" ? search.plan : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Welcome to Draft Reply RI" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Welcome,
});

const firedInMemory = new Set<string>();

/**
 * Fire the GA4 purchase event once per plan per browser session.
 * The dedupe key lives in sessionStorage so a refresh of /welcome never
 * double-counts revenue. Only called for plan "starter" or "growth".
 */
function firePurchaseOnce(plan: PaidPlan) {
  const key = "draft-reply-ri-purchase-fired-" + plan;
  if (firedInMemory.has(key)) return;
  try {
    if (window.sessionStorage.getItem(key)) {
      firedInMemory.add(key);
      return;
    }
  } catch {
    // sessionStorage blocked: fall back to the in-memory guard for this page load.
  }
  const transactionId = "drri_" + plan + "_" + Date.now();
  firedInMemory.add(key);
  try {
    window.sessionStorage.setItem(key, transactionId);
  } catch {
    // Ignore: the event still fires once for this page load.
  }
  const info = PLAN_INFO[plan];
  const source = getAttribution();
  trackEvent("purchase", {
    transaction_id: transactionId,
    currency: "USD",
    value: info.value,
    plan,
    items: [{ item_id: plan, item_name: info.name, price: info.value, quantity: 1 }],
    items_summary: info.summary,
    utm_source: source.utm_source || "(none)",
    utm_medium: source.utm_medium || "(none)",
    utm_campaign: source.utm_campaign || "(none)",
    utm_content: source.utm_content || "(none)",
    referrer: source.referrer || "(direct / none)",
  });
}

function Welcome() {
  const { plan: rawPlan } = Route.useSearch();
  const plan: PaidPlan | null = isPaidPlan(rawPlan) ? rawPlan : null;

  useEffect(() => {
    if (plan) firePurchaseOnce(plan);
  }, [plan]);

  const info = plan ? PLAN_INFO[plan] : null;
  const mailSubject = info
    ? "Draft Reply RI onboarding — " + info.name + " plan"
    : "Draft Reply RI onboarding";
  const mailBody =
    "Hi Draft Reply RI,\n\n" +
    (info ? "Plan: " + info.summary + "\n" : "") +
    "Business name:\nGoogle Business Profile link:\nYelp link (if included):\n" +
    "Default voice (Warm, Direct, or Formal):\nPreferred sign-off:\n";
  const mailto =
    "mailto:" +
    CONTACT_EMAIL +
    "?subject=" +
    encodeURIComponent(mailSubject) +
    "&body=" +
    encodeURIComponent(mailBody);

  const steps = [
    {
      n: "01",
      title: "Send us your review profile links",
      body: (
        <>
          Email your Google Business Profile link (and your Yelp link, if your plan includes
          Yelp) to{" "}
          <a
            href={"mailto:" + CONTACT_EMAIL}
            className="font-bold text-blue underline decoration-2 underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </>
      ),
    },
    {
      n: "02",
      title: "Pick your voice and sign-off",
      body: "Choose your default voice — Warm, Direct, or Formal — and tell us how your replies should be signed.",
    },
    {
      n: "03",
      title: "Watch your inbox by 6:00 AM every weekday",
      body: "Your clean 1-pager of ready-to-post drafts arrives by 6:00 AM every weekday. You stay in full control — we never log into or post to your accounts.",
    },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-blue focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-sm font-bold tracking-wide text-blue">Payment received</p>
        <div className="mt-3 h-1 w-16 rounded-full bg-blue" />
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Welcome to Draft Reply RI.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          Thank you for subscribing. Your overnight review reply drafts start with three quick
          steps, and your first clean 1-pager lands by 6:00 AM on the next weekday.
        </p>

        <div className="mt-8 rounded-3xl border border-ink/10 bg-ice p-6 sm:p-8">
          <p className="text-sm font-bold text-blue">Your plan</p>
          {info ? (
            <p className="mt-2 flex items-center gap-2 text-2xl font-extrabold tracking-tight">
              <Check className="size-6 shrink-0 text-blue" aria-hidden />
              {info.name} — ${info.value}/month
            </p>
          ) : (
            <p className="mt-2 text-lg font-semibold leading-relaxed">
              Your subscription is active. Your plan (Starter — $99/month or Growth —
              $149/month) is shown on your Stripe receipt.
            </p>
          )}
        </div>

        <section className="mt-12" aria-labelledby="onboarding">
          <h2 id="onboarding" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Get your morning drafts started
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <li key={step.n} className="border-t-4 border-blue pt-4">
                <p className="text-sm font-extrabold text-blue tabular-nums">{step.n}</p>
                <h3 className="mt-2 text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <a
            href={mailto}
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-blue px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
          >
            Email my onboarding details
          </a>
        </section>

        <section className="mt-12 rounded-3xl border border-ink/10 p-6 sm:p-8">
          <h2 className="text-xl font-extrabold">Billing</h2>
          <p className="mt-2 leading-relaxed text-muted">
            Update your payment method or view invoices in the secure Stripe
            customer portal.
          </p>
          <a
            href={STRIPE_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
          >
            Manage billing &amp; subscription
          </a>
        </section>

        <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
          <a href="/" className="text-blue underline decoration-2 underline-offset-4">
            ← Back to home
          </a>
          <a href="/guides" className="text-blue underline decoration-2 underline-offset-4">
            Read the review reply guides →
          </a>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
