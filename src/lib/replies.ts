export type Industry = "dental" | "restaurant" | "medspa" | "home";
export type Tone = "warm" | "direct" | "formal";
export type Source = "Google" | "Yelp";

export type Review = {
  id: string;
  source: Source;
  author: string;
  stars: 1 | 2 | 3 | 4 | 5;
  business: string;
  industry: Industry;
  town: string;
  text: string;
  when: string;
};

export const TONES: { id: Tone; label: string; hint: string }[] = [
  { id: "warm", label: "Warm", hint: "Grateful, unhurried, still brief." },
  { id: "direct", label: "Direct", hint: "Short sentences. No frosting." },
  { id: "formal", label: "Formal", hint: "Front-desk polish, no slang." },
];

export const INDUSTRY_COPY: Record<
  Industry,
  { label: string; line: string }
> = {
  dental: {
    label: "Dentists",
    line: "Calm and specific. Treatment details stay off the public reply.",
  },
  restaurant: {
    label: "Restaurants",
    line: "Name the night. Gracious if the table waited or the dish missed.",
  },
  medspa: {
    label: "Medspas",
    line: "Warm, unhurried, and free of medical claims.",
  },
  home: {
    label: "Home services",
    line: "Own the delay or the mess. Offer a real next step.",
  },
};

export const SEED: Review[] = [
  {
    id: "harbor",
    source: "Google",
    author: "Elena M.",
    stars: 5,
    business: "Harbor & Rye",
    industry: "restaurant",
    town: "Newport",
    when: "6:02 AM",
    text: "Came in Saturday without a reservation and they still sat us by the window. The clam chowder was the best I've had on Thames Street. Server Maya remembered we were celebrating.",
  },
  {
    id: "federal",
    source: "Yelp",
    author: "Chris D.",
    stars: 2,
    business: "Federal Hill Family Dental",
    industry: "dental",
    town: "Providence",
    when: "6:11 AM",
    text: "The hygienist was kind with my daughter, but we waited 35 minutes past our 9am and nobody explained why. The office itself is clean.",
  },
  {
    id: "bayline",
    source: "Google",
    author: "Pat R.",
    stars: 1,
    business: "Bayline Plumbing",
    industry: "home",
    town: "Warwick",
    when: "6:18 AM",
    text: "Tech arrived two hours late, tracked mud through the kitchen, and the leak under the sink is still dripping. Charged the full service call.",
  },
  {
    id: "glow",
    source: "Yelp",
    author: "Nina S.",
    stars: 4,
    business: "Atelier Glow",
    industry: "medspa",
    town: "Cranston",
    when: "6:24 AM",
    text: "The room was quiet and the staff never rushed me. Checkout got a little sales-y about a package I didn't ask for. I left feeling looked after anyway.",
  },
  {
    id: "oak",
    source: "Google",
    author: "Luis A.",
    stars: 3,
    business: "Oak & Elm Roofing",
    industry: "home",
    town: "Pawtucket",
    when: "6:31 AM",
    text: "Crew was polite and finished the ridge cap the same day. They left nails in the driveway and I had to sweep before the kids got home.",
  },
];

function firstName(author: string) {
  const name = author.replace(/[.“”"]/g, "").trim().split(/\s+/)[0];
  return name || "there";
}

function sentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 24);
}

function readsAsClause(part: string) {
  return /^(the|a|an|your|our|server|staff|crew|they|we|it)\b/i.test(part);
}

function pickDetail(text: string, stars: number) {
  const parts = sentences(text).filter(readsAsClause);
  const complaint = /wait|cold|late|mud|nail|leak|mess|sales|charg|dripp|explain/i;
  const praise = /best|kind|remember|quiet|polite|clean|window|worth|looked after|finished/i;
  const preferred =
    stars >= 4
      ? parts.find((part) => praise.test(part) && !complaint.test(part))
      : parts.find((part) => complaint.test(part));
  const pick = preferred ?? null;
  return pick ? pick.replace(/[.!?]+$/, "") : null;
}

function lowerFirst(value: string) {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function ownership(review: Review, detail: string | null, low: boolean) {
  if (review.industry === "dental") {
    return "We're sorry the visit didn't feel as smooth as it should. Clinical details stay off public replies.";
  }
  if (review.industry === "medspa") {
    return "We're sorry the visit missed the mark. We don't discuss treatments in a public reply.";
  }
  if (review.industry === "restaurant") {
    if (low) return "You're right to expect a better night than the one you described.";
    if (detail && /wait|cold|slow|host|order/i.test(detail)) {
      return `You're right to flag it — ${lowerFirst(detail)} isn't the night we want for a table.`;
    }
    return "A mixed night still deserves a straight answer from us.";
  }
  if (low) {
    return "You're right to expect the work — and your home — left in better shape than this.";
  }
  if (detail && /nail|mud|late|mess|driveway|leak/i.test(detail)) {
    return `That's on us. ${detail.endsWith(".") ? detail : `${detail}.`}`;
  }
  return "That's on us, and it isn't the way a crew should leave a house.";
}

export function composeDraft(review: Review, tone: Tone, signoff: string) {
  const name = firstName(review.author);
  const detail = pickDetail(review.text, review.stars);
  const close = signoff.trim() || "The team";
  const hello =
    tone === "formal"
      ? `Thank you for writing, ${name}.`
      : tone === "direct"
        ? `${name}, thank you for the note.`
        : `Thank you, ${name}.`;

  if (review.stars >= 4) {
    const clinical = review.industry === "dental" || review.industry === "medspa";
    const safeDetail =
      detail &&
      (!clinical || /staff|room|quiet|clean|team|desk|parking|kind/i.test(detail));
    const body = safeDetail
      ? tone === "formal"
        ? `We're glad to hear that ${lowerFirst(detail)}.`
        : `It means a lot to hear that ${lowerFirst(detail)}.`
      : "We're glad the visit felt worth your time.";
    const invite =
      tone === "direct"
        ? "We'll be here when you want to come back."
        : tone === "formal"
          ? "We would be glad to welcome you again."
          : "We'd love to see you again.";
    return `${hello} ${body} ${invite}\n— ${close}, ${review.business}`;
  }

  if (review.stars === 3) {
    const own = ownership(review, detail, false);
    const next =
      tone === "formal"
        ? `If something still needs fixing, please contact the ${review.town} desk and ask for a manager.`
        : `If something still needs fixing, call the ${review.town} desk and ask for a manager.`;
    return `${hello} ${own} ${next}\n— ${close}, ${review.business}`;
  }

  const own = ownership(review, detail, true);
  const next =
    tone === "formal"
      ? `Please contact the ${review.town} office so we can make this right directly. A public thread is not the place for the particulars.`
      : `Please call or message the ${review.town} office and we'll make this right. We won't sort the details in public.`;
  return `${hello} ${own} ${next}\n— ${close}, ${review.business}`;
}
