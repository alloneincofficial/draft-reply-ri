/**
 * Client-side 50/50 experiment splitter for Week 1 Hero CTA test (`w1_hero_cta`).
 *
 * - control: "Open a sample inbox" (#inbox) + "Compare the two plans" (#pricing)
 * - variant: "Get my morning drafts" (#start, bright blue) + "See sample replies" (#inbox)
 *
 * Persists assignment in localStorage so returning visitors see the same arm.
 * Supports `?w1_hero_cta=control|variant` for QA verification.
 */

export const W1_HERO_CTA_ID = "w1_hero_cta";
export type HeroCtaVariant = "control" | "variant";

const STORAGE_KEY = "draft-reply-ri-exp-w1-hero-cta";
const EXPOSED_KEY = "draft-reply-ri-exp-w1-hero-cta-exposed";

function parseVariant(value: string | null): HeroCtaVariant | null {
  return value === "control" || value === "variant" ? value : null;
}

export function getHeroCtaVariant(): HeroCtaVariant {
  if (typeof window === "undefined") return "control";
  try {
    const params = new URLSearchParams(window.location.search);
    const forced = parseVariant(params.get(W1_HERO_CTA_ID));
    if (forced) {
      window.localStorage.setItem(STORAGE_KEY, forced);
      return forced;
    }
    const stored = parseVariant(window.localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;

    const assigned: HeroCtaVariant = Math.random() < 0.5 ? "control" : "variant";
    window.localStorage.setItem(STORAGE_KEY, assigned);
    return assigned;
  } catch {
    return "control";
  }
}

export function markHeroCtaExposed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(EXPOSED_KEY) === "1") return false;
    window.sessionStorage.setItem(EXPOSED_KEY, "1");
    return true;
  } catch {
    return true;
  }
}
