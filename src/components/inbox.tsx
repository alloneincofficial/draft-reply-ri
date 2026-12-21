import { useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, RotateCcw, Star } from "lucide-react";
import { forwardToInbox } from "@/lib/forward";
import { trackEvent } from "@/lib/analytics";
import {
  composeDraft,
  SEED,
  TONES,
  type Industry,
  type Review,
  type Source,
  type Tone,
} from "@/lib/replies";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={
            index < value ? "size-4 fill-blue text-blue" : "size-4 text-ink/20"
          }
          aria-hidden
        />
      ))}
    </span>
  );
}

export function Inbox() {
  const [extras, setExtras] = useState<Review[]>([]);
  const [activeId, setActiveId] = useState(SEED[0].id);
  const [tone, setTone] = useState<Tone>("warm");
  const [signoff, setSignoff] = useState("The team");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [posted, setPosted] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [forwardNote, setForwardNote] = useState("");
  const [sending, setSending] = useState(false);
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [own, setOwn] = useState({
    author: "",
    business: "",
    town: "Providence",
    industry: "restaurant" as Industry,
    source: "Google" as Source,
    stars: 5 as Review["stars"],
    text: "",
  });

  const reviews = useMemo(() => [...extras, ...SEED], [extras]);
  const active = reviews.find((review) => review.id === activeId) ?? reviews[0];
  const generated = composeDraft(active, tone, signoff);
  const text = overrides[active.id] ?? generated;
  const edited = overrides[active.id] !== undefined && overrides[active.id] !== generated;
  const waiting = reviews.filter((review) => !posted[review.id]).length;

  function select(id: string) {
    setActiveId(id);
    setCopied(false);
  }

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      trackEvent("sample_interaction", { action: "copy_reply", tone, source: active.source });
    } catch {
      setCopied(false);
    }
  }

  function markPosted() {
    setPosted((current) => ({ ...current, [active.id]: true }));
    trackEvent("sample_interaction", { action: "mark_posted", tone, source: active.source });
    const next = reviews.find((review) => review.id !== active.id && !posted[review.id]);
    if (next) setActiveId(next.id);
  }

  async function addOwn() {
    if (own.text.trim().length < 20 || own.business.trim().length < 2) {
      setDraftError("Add the business name and at least a sentence of the review.");
      return;
    }
    const review: Review = {
      id: crypto.randomUUID(),
      source: own.source,
      author: own.author.trim() || "A guest",
      stars: own.stars,
      business: own.business.trim(),
      industry: own.industry,
      town: own.town,
      text: own.text.trim(),
      when: "Just now",
    };
    const draft = composeDraft(review, tone, signoff);
    setSending(true);
    setDraftError("");
    try {
      await forwardToInbox({
        data: {
          kind: "business",
          business: review.business,
          town: review.town,
          industry: review.industry,
          author: review.author,
          source: review.source,
          stars: review.stars,
          review: review.text,
          signoff,
          draft,
        },
      });
      setExtras((current) => [review, ...current]);
      setActiveId(review.id);
      setOverrides((current) => ({ ...current, [review.id]: draft }));
      setComposerOpen(false);
      setOwn((current) => ({ ...current, text: "", author: "" }));
      trackEvent("own_review_submitted", { source: review.source, stars: review.stars, tone });
      setForwardNote("Saved here. We’ll use it when we write your morning 1-pager.");
    } catch (error) {
      setDraftError(
        error instanceof Error ? error.message : "Could not send that just now. Try again in a minute.",
      );
    } finally {
      setSending(false);
    }
  }

  function nudge(direction: -1 | 1) {
    scrollerRef.current?.scrollBy({ left: direction * 272, behavior: "smooth" });
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-ink/10 bg-paper shadow-[0_20px_50px_-28px_rgba(4,20,56,0.45)]">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 bg-ink px-5 py-4 text-paper sm:px-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-blue uppercase">
            Morning inbox
          </p>
          <p className="mt-1 text-lg font-extrabold">
            {waiting === 0 ? "Inbox clear" : `${waiting} draft${waiting === 1 ? "" : "s"} waiting`}
          </p>
        </div>
        <p className="text-sm text-paper/75">Sample reviews. Nothing here is published.</p>
      </div>

      <div className="min-w-0 border-b border-ink/10">
        <div className="flex items-center justify-between gap-2 px-3 pt-3">
          <p className="text-xs font-semibold text-muted">Swipe sideways for every review</p>
          <div className="flex gap-1">
            <button
              type="button"
              aria-label="Previous reviews"
              onClick={() => nudge(-1)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next reviews"
              onClick={() => nudge(1)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        </div>
        <ul
          ref={scrollerRef}
          className="flex w-full max-w-full snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-3 pt-2 pb-3"
        >
          {reviews.map((review) => {
            const selected = review.id === active.id;
            const done = posted[review.id];
            return (
              <li key={review.id} className="w-64 shrink-0 snap-start">
                  <button
                    type="button"
                    onClick={() => select(review.id)}
                    className={
                      "w-full rounded-2xl px-3 py-3 text-left transition-colors duration-150 " +
                      (selected ? "bg-ice" : "hover:bg-ice/60")
                    }
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted">
                        {review.source} · {review.when}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue">
                          <Check className="size-3.5" aria-hidden />
                          Posted
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block font-bold">{review.business}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {review.town} · {review.author}
                    </span>
                    <span className="mt-2 block">
                      <Stars value={review.stars} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-muted">
                Local business · {active.town}
              </p>
              <h3 className="mt-1 text-xl font-extrabold">{active.business}</h3>
              <div className="mt-2">
                <Stars value={active.stars} />
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Thoughtful, on-brand, and specific to the review — without inventing details.
            </p>
          </div>

          <blockquote className="mt-4 rounded-2xl bg-ice px-4 py-3 text-sm leading-relaxed text-ink">
            “{active.text}”
            <footer className="mt-2 text-xs font-semibold text-muted">— {active.author}</footer>
          </blockquote>

          <div className="mt-5 flex flex-wrap gap-2">
            {TONES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTone(item.id);
                  trackEvent("sample_interaction", { action: "tone_switch", tone: item.id });
                }}
                aria-pressed={tone === item.id}
                className={
                  "min-h-11 rounded-full px-4 text-sm font-semibold transition-colors duration-150 active:scale-[0.96] " +
                  (tone === item.id
                    ? "bg-ink text-paper"
                    : "bg-ice text-ink hover:bg-ice")
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{TONES.find((item) => item.id === tone)?.hint}</p>

          <label className="mt-4 block text-sm font-semibold" htmlFor="signoff">
            Sign-off
          </label>
          <input
            id="signoff"
            value={signoff}
            onChange={(event) => setSignoff(event.target.value)}
            className="mt-1 w-full max-w-xs rounded-xl border border-ink/15 bg-paper px-3 py-2.5 text-sm outline-none focus-visible:border-blue"
          />

          <label className="mt-4 block text-sm font-semibold" htmlFor="draft">
            Ready-to-post draft
          </label>
          <textarea
            id="draft"
            value={text}
            onChange={(event) =>
              setOverrides((current) => ({ ...current, [active.id]: event.target.value }))
            }
            rows={6}
            className="mt-1 w-full resize-y rounded-2xl border border-ink/15 bg-paper px-4 py-3 text-sm leading-relaxed outline-none focus-visible:border-blue"
          />
          {edited ? (
            <button
              type="button"
              onClick={() =>
                setOverrides((current) => {
                  const next = { ...current };
                  delete next[active.id];
                  return next;
                })
              }
              className="mt-2 text-sm font-semibold text-blue underline decoration-2 underline-offset-4"
            >
              Rewrite in this tone
            </button>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyReply}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
            >
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? "Copied" : "Copy reply"}
            </button>
            <button
              type="button"
              onClick={markPosted}
              disabled={posted[active.id]}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96] disabled:opacity-50"
            >
              <Check className="size-4" aria-hidden />
              {posted[active.id] ? "Posted" : "Mark posted"}
            </button>
            <button
              type="button"
              onClick={() => {
                setExtras([]);
                setPosted({});
                setOverrides({});
                setActiveId(SEED[0].id);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted"
            >
              <RotateCcw className="size-4" aria-hidden />
              Reset samples
            </button>
          </div>
        </div>

        <div className="border-t border-ink/10 bg-ice/50 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => setComposerOpen((open) => !open)}
          className="text-sm font-bold text-ink underline decoration-blue decoration-2 underline-offset-4"
          aria-expanded={composerOpen}
        >
          {composerOpen ? "Close" : "Draft a reply to your own review"}
        </button>
        {forwardNote ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-paper px-4 py-3">
            <p className="text-sm font-semibold text-ink">{forwardNote}</p>
            <a
              href="#start"
              onClick={() => trackEvent("cta_click", { cta_id: "own_review_followup", location: "inbox" })}
              className="inline-flex min-h-10 items-center rounded-full bg-blue px-4 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
            >
              Request my morning drafts
            </a>
          </div>
        ) : null}
        {composerOpen ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Business
              <input
                value={own.business}
                onChange={(event) => setOwn({ ...own, business: event.target.value })}
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                placeholder="Federal Hill Family Dental"
              />
            </label>
            <label className="text-sm font-semibold">
              Reviewer
              <input
                value={own.author}
                onChange={(event) => setOwn({ ...own, author: event.target.value })}
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                placeholder="Alex P."
              />
            </label>
            <label className="text-sm font-semibold">
              Town
              <input
                value={own.town}
                onChange={(event) => setOwn({ ...own, town: event.target.value })}
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
              {(["Google", "Yelp"] as const).map((source) => (
                <button
                  key={source}
                  type="button"
                  onClick={() => setOwn({ ...own, source })}
                  aria-pressed={own.source === source}
                  className={
                    "min-h-11 rounded-full px-4 text-sm font-semibold " +
                    (own.source === source ? "bg-ink text-paper" : "bg-paper text-ink")
                  }
                >
                  {source}
                </button>
              ))}
              <span className="ml-1 inline-flex gap-1">
                {([1, 2, 3, 4, 5] as const).map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} stars`}
                    onClick={() => setOwn({ ...own, stars: star })}
                    className="min-h-11 min-w-11"
                  >
                    <Star
                      className={
                        star <= own.stars
                          ? "mx-auto size-5 fill-blue text-blue"
                          : "mx-auto size-5 text-ink/25"
                      }
                    />
                  </button>
                ))}
              </span>
            </div>
            <label className="text-sm font-semibold sm:col-span-2">
              Review
              <textarea
                value={own.text}
                onChange={(event) => setOwn({ ...own, text: event.target.value })}
                rows={4}
                className="mt-1 w-full resize-y rounded-2xl border border-ink/15 bg-paper px-3 py-2.5 font-normal outline-none focus-visible:border-blue"
                placeholder="Paste the public review the way the guest wrote it."
              />
            </label>
            {draftError ? (
              <p className="text-sm font-semibold text-blue sm:col-span-2">{draftError}</p>
            ) : null}
            <div>
              <button
                type="button"
                onClick={addOwn}
                disabled={sending}
                className="min-h-11 rounded-full bg-blue px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96] disabled:opacity-60"
              >
                {sending ? "Sending…" : "Write the draft"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
