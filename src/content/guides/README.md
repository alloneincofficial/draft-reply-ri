# Guides content (`/guides`)

Each guide is one Markdown file in this folder: `src/content/guides/<slug>.md`.
Files are bundled at build time, so a new guide only needs a new `.md` file
(plus one line in `public/sitemap.xml`).

## Frontmatter fields

```md
---
slug: rhode-island-restaurant-review-replies   # URL: /guides/<slug>; defaults to the file name
title: How Rhode Island Restaurants Should Reply to Google & Yelp Reviews   # H1 + listing title
seoTitle: RI Restaurant Review Replies: Google & Yelp Guide   # <title> becomes "<seoTitle> | Draft Reply RI"
description: 150–160 char meta description (also used for og:description)
summary: One or two sentences shown on the /guides listing card
date: 2026-12-22            # publish date, YYYY-MM-DD (listing + Article datePublished)
updated: 2026-12-29         # optional; Article dateModified (defaults to date)
utmCampaign: sprint30-w1-ri-restaurants   # utm_campaign on the guide CTAs
ctaLabel: Tell us about your restaurant and start your morning with a better reply
related: piece-two-slug, piece-three-slug   # optional; slugs of related published guides (or a "- " list)
draft: false                # optional; "true" hides the guide from /guides, its URL, and schema
---
```

| Field | Required | Notes |
|---|---|---|
| `slug` | recommended | lowercase kebab-case; must match the file name |
| `title` | yes | defaults to the body's H1 if omitted |
| `seoTitle` | recommended | keep ≤ ~50 chars so the `\| Draft Reply RI` suffix stays under ~65 |
| `description` | yes | meta description |
| `summary` | recommended | falls back to `description` |
| `date` | yes | YYYY-MM-DD |
| `updated` | no | YYYY-MM-DD |
| `utmCampaign` | recommended | locked convention `sprint30-w<1-4>-<slug>`; defaults to `sprint30-guides` |
| `ctaLabel` | no | CTA button text in the box under the article |
| `related` | no | comma-separated or YAML list of slugs |
| `draft` | no | `true` to keep unpublished |

## Body format

Start with the H1 (`# Title`) and an optional italic deck line (`*Deck text*`) right under it.
The template renders both in the header, so they are not repeated in the body.

Supported Markdown: `##` / `###` headings, paragraphs, `- ` bullet lists, `1.` numbered lists,
`> ` blockquotes (used for sample replies), `---` horizontal rules, `**bold**`, `*italic*`,
and `[label](url)`. Raw HTML is not rendered. Bare URLs stay plain text.

FAQ schema (FAQPage) is generated automatically from a section headed
`## Frequently asked questions`, where each question is a line fully in bold
(`**Question?**`) followed by its answer paragraph(s), ending at the next `##` or `---`.

A link to `https://www.draftreplyri.com/#start` inside the body is rewritten to the
UTM-tagged CTA (`utm_content=guide-inline-cta`). The CTA box under the article uses
`utm_source=guides&utm_medium=organic&utm_campaign=<utmCampaign>&utm_content=guide-cta`.

## Checklist for each new piece
1. Add `src/content/guides/<slug>.md`.
2. Add `https://www.draftreplyri.com/guides/<slug>` to `public/sitemap.xml`.
3. Optionally add the new slug to `related:` in earlier guides.
4. Run `npm run build` and check `/guides/<slug>`.
