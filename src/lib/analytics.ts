/**
 * GA4 + campaign attribution helpers (client-safe).
 *
 * - trackEvent(): fire a GA4 event without throwing if gtag is blocked.
 * - captureAttribution(): remember landing UTMs + referrer for the session.
 */

export const GA_MEASUREMENT_ID = "G-2GLT4R69EV";

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "referrer",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Record<AttributionKey, string>;

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
const STORAGE_KEY = "draft-reply-ri-attribution";
const MAX_LEN = 300;

/** Guide CTAs link to /?utm_source=guides&utm_medium=organic&...#start (see guideCtaHref). */
const INTERNAL_UTM_SOURCE = "guides";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** One line of a GA4 ecommerce `items` array (purchase, begin_checkout). */
export type EcommerceItem = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
};

export type EventParams = Record<
  string,
  string | number | boolean | undefined | EcommerceItem[]
>;

/** Stripe plan ids used on the pricing cards and the /welcome page. */
export type PaidPlan = "starter" | "growth";

export const PLAN_INFO: Record<
  PaidPlan,
  { name: string; value: number; summary: string }
> = {
  starter: { name: "Starter", value: 99, summary: "Starter ($99/mo)" },
  growth: { name: "Growth", value: 149, summary: "Growth ($149/mo)" },
};

export function isPaidPlan(value: unknown): value is PaidPlan {
  return value === "starter" || value === "growth";
}

export const STRIPE_PAYMENT_LINKS: Record<PaidPlan, string> = {
  starter: "https://buy.stripe.com/aFa8wRgIZ7HAeO7gOW67S00",
  growth: "https://buy.stripe.com/6oUdRbfEV2ng5dx8iq67S01",
};

export const STRIPE_PORTAL_URL = "https://billing.stripe.com/p/login/aFa8wRgIZ7HAeO7gOW67S00";

/** Send a GA4 event. Never throws (ad blockers, privacy tools, SSR). */
export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params);
    } else if (Array.isArray(window.dataLayer)) {
      // gtag.js not loaded yet but the queue exists: queue like gtag() would.
      window.dataLayer.push(["event", name, params]);
    }
  } catch {
    // Analytics must never break the page or the form.
  }
}

export function emptyAttribution(): Attribution {
  return { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", referrer: "" };
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_LEN) : "";
}

function readStored(): Attribution | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out = emptyAttribution();
    for (const key of ATTRIBUTION_KEYS) out[key] = clean(parsed[key]);
    return out;
  } catch {
    return null;
  }
}

function writeStored(value: Attribution): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // sessionStorage unavailable (private mode / blocked): attribution just won't persist.
  }
}

function externalReferrer(): string {
  const ref = clean(document.referrer);
  if (!ref) return "";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    const self = window.location.hostname.replace(/^www\./, "");
    // Same-site referrers (e.g. /guides -> /#start on a full reload) are not a traffic source.
    if (host === self) return "";
  } catch {
    return ref;
  }
  return ref;
}

/**
 * Capture attribution for this session.
 * - First page of the session: store URL UTMs (if any) and the external referrer.
 * - Later pages: if new UTM params arrive in the URL, update the stored UTMs,
 *   EXCEPT the site's own guide CTA tags (utm_source=guides), which would
 *   otherwise overwrite the original outbound/partner landing attribution.
 * - Referrer is kept from the first page of the session.
 */
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return emptyAttribution();
  const stored = readStored();
  const params = new URLSearchParams(window.location.search);
  const hasUtm = UTM_KEYS.some((k) => clean(params.get(k)) !== "");

  let next: Attribution;
  if (!stored) {
    next = emptyAttribution();
    if (hasUtm) for (const k of UTM_KEYS) next[k] = clean(params.get(k));
    next.referrer = externalReferrer();
  } else {
    next = { ...stored };
    const internal = clean(params.get("utm_source")).toLowerCase() === INTERNAL_UTM_SOURCE;
    const storedHasUtm = UTM_KEYS.some((k) => stored[k] !== "");
    // Internal guide tags may fill in attribution when the session has none yet,
    // but never replace an earlier external campaign.
    if (hasUtm && !(internal && storedHasUtm)) {
      for (const k of UTM_KEYS) next[k] = clean(params.get(k));
    }
  }
  writeStored(next);
  return next;
}

/** Current session attribution (captures first if needed). */
export function getAttribution(): Attribution {
  return captureAttribution();
}
