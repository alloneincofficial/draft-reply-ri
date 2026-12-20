import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS_ENTITY_JSON_LD, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { SITE_URL, formatGuideDate, listGuides } from "@/content/guides/guides";

const TITLE = "Review Reply Guides for Rhode Island Businesses | Draft Reply RI";
const DESCRIPTION =
  "Practical guides from Draft Reply RI on replying to Google and Yelp reviews for Rhode Island restaurants and local businesses.";
const URL = `${SITE_URL}/guides`;

export const Route = createFileRoute("/guides/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Draft Reply RI" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  loader: () =>
    listGuides().map(({ slug, title, summary, date, readingMinutes }) => ({
      slug,
      title,
      summary,
      date,
      readingMinutes,
    })),
  component: GuidesIndex,
});

function GuidesIndex() {
  const guides = Route.useLoaderData();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      BUSINESS_ENTITY_JSON_LD,
      {
        "@type": "CollectionPage",
        "@id": `${URL}#page`,
        name: TITLE,
        description: DESCRIPTION,
        url: URL,
        isPartOf: { "@id": `${SITE_URL}/#website` },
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
          { "@type": "ListItem", position: 2, name: "Guides", item: URL },
        ],
      },
      {
        "@type": "ItemList",
        itemListElement: guides.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/guides/${g.slug}`,
          name: g.title,
        })),
      },
    ],
  };
  return (
    <div className="min-h-screen bg-paper text-ink">
      <JsonLd data={jsonLd} />
      <SiteHeader current="guides" />
      <main id="main" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-sm font-semibold text-muted">
          <a href="/" className="hover:text-blue">
            Home
          </a>{" "}
          <span aria-hidden>/</span> <span className="text-ink">Guides</span>
        </nav>
        <p className="mt-6 text-sm font-bold tracking-wide text-blue">
          Google and Yelp review replies for Rhode Island businesses
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Review reply guides
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{DESCRIPTION}</p>
        <ul className="mt-10 grid gap-5">
          {guides.map((g) => (
            <li key={g.slug}>
              <a
                href={`/guides/${g.slug}`}
                className="block rounded-3xl border border-ink/10 p-6 transition-colors hover:border-blue/40 hover:bg-ice/40 sm:p-8"
              >
                <p className="text-sm font-semibold text-muted">
                  <time dateTime={g.date}>{formatGuideDate(g.date)}</time> · {g.readingMinutes} min
                  read
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{g.title}</h2>
                <p className="mt-3 leading-relaxed text-muted">{g.summary}</p>
                <span className="mt-4 inline-block text-sm font-bold text-blue underline decoration-2 underline-offset-4">
                  Read the guide →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
