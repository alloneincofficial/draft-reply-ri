import { createServerFn } from "@tanstack/react-start";
import { type Industry } from "@/lib/replies";

const INBOX = "https://sendm8.com/f/draftreplyri@gmail.com";
const INDUSTRIES = ["dental", "restaurant", "medspa", "home"] as const;

type Signup = {
  kind: "signup";
  name: string;
  business: string;
  town: string;
  industry: Industry;
  email: string;
  plan: string;
  google: boolean;
  yelp: boolean;
  experiment_variant: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  referrer: string;
};

type BusinessNote = {
  kind: "business";
  business: string;
  town: string;
  industry: Industry;
  author: string;
  source: "Google" | "Yelp";
  stars: number;
  review: string;
  signoff: string;
  draft: string;
};

export type ForwardInput = Signup | BusinessNote;

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function industryOf(value: unknown): Industry {
  return INDUSTRIES.includes(value as Industry) ? (value as Industry) : "restaurant";
}

function parseForward(input: unknown): ForwardInput {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  if (raw.kind === "business") {
    const review = text(raw.review, 4000);
    const business = text(raw.business, 160);
    if (business.length < 2 || review.length < 20) {
      throw new Error("Add the business name and at least a sentence of the review.");
    }
    const stars = Number(raw.stars);
    return {
      kind: "business",
      business,
      town: text(raw.town, 80) || "Rhode Island",
      industry: industryOf(raw.industry),
      author: text(raw.author, 120),
      source: raw.source === "Yelp" ? "Yelp" : "Google",
      stars: stars >= 1 && stars <= 5 ? Math.round(stars) : 5,
      review,
      signoff: text(raw.signoff, 80),
      draft: text(raw.draft, 4000),
    };
  }

  const email = text(raw.email, 160);
  const name = text(raw.name, 120);
  const business = text(raw.business, 160);
  if (name.length < 2 || business.length < 2) {
    throw new Error("Add your name and the business name.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Use a real email so the morning drafts have somewhere to go.");
  }
  const google = raw.google === true;
  const yelp = raw.yelp === true;
  if (!google && !yelp) throw new Error("Pick Google, Yelp, or both.");
  return {
    kind: "signup",
    name,
    business,
    town: text(raw.town, 80) || "Rhode Island",
    industry: industryOf(raw.industry),
    email,
    plan: text(raw.plan, 80) || "Growth ($149/mo)",
    google,
    yelp,
    experiment_variant: text(raw.experiment_variant, 40) || "control",
    // Campaign attribution (non-PII), forwarded so the inbox email shows the lead source.
    utm_source: text(raw.utm_source, 300),
    utm_medium: text(raw.utm_medium, 300),
    utm_campaign: text(raw.utm_campaign, 300),
    utm_content: text(raw.utm_content, 300),
    referrer: text(raw.referrer, 300),
  };
}

export const forwardToInbox = createServerFn({ method: "POST" })
  .validator(parseForward)
  .handler(async ({ data }) => {
    const fields =
      data.kind === "signup"
        ? {
            _subject: `Draft Reply RI signup — ${data.business}`,
            name: data.name,
            email: data.email,
            _replyto: data.email,
            business: data.business,
            town: data.town,
            business_type: "Local business",
            plan: data.plan,
            platforms: [data.google ? "Google" : "", data.yelp ? "Yelp" : ""].filter(Boolean).join(", "),
            experiment_variant: data.experiment_variant,
            utm_source: data.utm_source || "(none)",
            utm_medium: data.utm_medium || "(none)",
            utm_campaign: data.utm_campaign || "(none)",
            utm_content: data.utm_content || "(none)",
            referrer: data.referrer || "(direct / none)",
          }
        : {
            _subject: `Draft Reply RI business note — ${data.business}`,
            business: data.business,
            town: data.town,
            business_type: "Local business",
            reviewer: data.author || "A guest",
            source: data.source,
            stars: String(data.stars),
            review: data.review,
            signoff: data.signoff || "The team",
            draft: data.draft,
          };

    const body = new URLSearchParams();
    for (const [key, value] of Object.entries(fields)) body.set(key, value);

    const res = await fetch(INBOX, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      pending?: string;
      message?: string;
    } | null;
    if (!res.ok || !json?.ok) {
      throw new Error(json?.message || "Could not send that just now. Try again in a minute.");
    }
    return { ok: true as const, pendingConfirmation: json.pending === "confirmation" };
  });
