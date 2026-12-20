import { createFileRoute, notFound } from "@tanstack/react-router";
import { BUSINESS_ENTITY_JSON_LD, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  SITE_URL,
  formatGuideDate,
  getGuide,
  guideCtaHref,
  guideUrl,
  listGuides,
} from "@/content/guides/guides";
import { Markdown, extractDeck } from "@/content/guides/markdown";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    const guide = getGuide(params.slug);
    if (!guide) throw notFound();
    const related = guide.related
      .map((s) => listGuides().find((g) => g.slug === s))
      .filter((g) => g !== undefined)
      .map(({ slug, title, summary }) => ({ slug, title, summary }));
    return { guide, related, deck: extractDeck(guide.body) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Guide not found | Draft Reply RI" }] };
    const { guide } = loaderData;
    const url = guideUrl(guide.slug);
    return {
      meta: [
        { title: `${guide.seoTitle} | Draft Reply RI` },
        { name: "description", content: guide.description },
        { property: "og:title", content: guide.seoTitle },
        { property: "og:description", content: guide.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { property: "og:site_name", content: "Draft Reply RI" },
        { property: "article:published_time", content: guide.date },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: GuideNotFound,
  component: GuidePage,
});

function GuideNotFound() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader current="guides" />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-extrabold">Guide not found</h1>
        <p className="mt-3 text-muted">That guide doesn't exist or hasn't been published yet.</p>
        <a
          href="/guides"
          className="mt-6 inline-block font-bold text-blue underline underline-offset-4"
        >
          See all guides
        </a>
      </main>
      <SiteFooter />
    </div>
  );
}

function GuidePage() {
  const { guide, related, deck } = Route.useLoaderData();
  const url = guideUrl(guide.slug);
  const ctaHref = guideCtaHref(guide);
  const graph: Record<string, unknown>[] = [
    BUSINESS_ENTITY_JSON_LD,
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: guide.title,
      description: guide.description,
      url,
      mainEntityOfPage: url,
      datePublished: guide.date,
      dateModified: guide.updated ?? guide.date,
      inLanguage: "en-US",
      image: `${SITE_URL}/og.jpg`,
      author: { "@id": `${SITE_URL}/#business` },
      publisher: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Guides",
          item: `${SITE_URL}/guides`,
        },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];
  if (guide.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: guide.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  // The in-article CTA link points at the homepage #start form; tag it too.
  const rewriteLink = (href: string) =>
    /^https:\/\/www\.draftreplyri\.com\/#start$/.test(href) || href === "/#start"
      ? guideCtaHref(guide, "guide-inline-cta")
      : href;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <SiteHeader current="guides" />
      <main id="main">
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-sm font-semibold text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <a href="/" className="hover:text-blue">
                  Home
                </a>
              </li>
              <li aria-hidden>/</li>
              <li>
                <a href="/guides" className="hover:text-blue">
                  Guides
                </a>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">
                {guide.title}
              </li>
            </ol>
          </nav>
          <header className="mt-6">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{guide.title}</h1>
            {deck ? <p className="mt-4 text-lg italic leading-relaxed text-muted">{deck}</p> : null}
            <p className="mt-4 text-sm font-semibold text-muted">
              By Draft Reply RI · <time dateTime={guide.date}>{formatGuideDate(guide.date)}</time> ·{" "}
              {guide.readingMinutes} min read
            </p>
          </header>

          <Markdown source={guide.body} rewriteLink={rewriteLink} />

          <aside
            aria-label="Get started with Draft Reply RI"
            className="mt-12 rounded-3xl bg-ice p-6 sm:p-8"
          >
            <p className="text-sm font-bold tracking-wide text-blue">Draft Reply RI</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Wake up to ready-to-post review replies.
            </h2>
            <p className="mt-3 leading-relaxed text-ink/85">
              We read your new Google and Yelp reviews overnight and deliver reply drafts on a clean
              1-pager by 6:00 AM on weekdays. You edit and post every reply yourself. Plans are
              $99–$149 a month.
            </p>
            <a
              href={ctaHref}
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-blue px-5 text-sm font-bold text-paper transition-transform duration-150 active:scale-[0.96]"
            >
              {guide.ctaLabel} →
            </a>
          </aside>

          {related.length ? (
            <section className="mt-12" aria-labelledby="related-guides">
              <h2 id="related-guides" className="text-2xl font-extrabold tracking-tight">
                Related guides
              </h2>
              <ul className="mt-4 grid gap-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <a
                      href={`/guides/${r.slug}`}
                      className="block rounded-2xl border border-ink/10 p-5 hover:border-blue/40"
                    >
                      <span className="font-bold">{r.title}</span>
                      <span className="mt-1 block text-sm text-muted">{r.summary}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
