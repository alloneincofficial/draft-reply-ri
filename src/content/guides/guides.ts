/**
 * Guide content loader.
 *
 * Every guide is a Markdown file in `src/content/guides/<slug>.md` with a
 * frontmatter block. Files are bundled at build time (`?raw`), so adding a new
 * guide = dropping in a new .md file. See README.md in this folder for the
 * field list and Markdown syntax supported.
 */

export type GuideFaq = { question: string; answer: string };

export type Guide = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  summary: string;
  /** ISO date YYYY-MM-DD */
  date: string;
  updated?: string;
  utmCampaign: string;
  ctaLabel: string;
  related: string[];
  draft: boolean;
  body: string;
  faqs: GuideFaq[];
  readingMinutes: number;
};

export const SITE_URL = "https://www.draftreplyri.com";

const files = import.meta.glob<string>("./*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>;
  body: string;
} {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text };
  const data: Record<string, string | string[]> = {};
  let currentList: string | null = null;
  for (const line of match[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && currentList) {
      (data[currentList] as string[]).push(stripQuotes(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    const value = rawValue.trim();
    if (value === "") {
      data[key] = [];
      currentList = key;
    } else if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((v) => stripQuotes(v.trim()))
        .filter(Boolean);
      currentList = null;
    } else {
      data[key] = stripQuotes(value);
      currentList = null;
    }
  }
  return { data, body: match[2].trim() };
}

function stripQuotes(value: string): string {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

function str(data: Record<string, string | string[]>, key: string): string {
  const v = data[key];
  return typeof v === "string" ? v : "";
}

/** Plain text of inline Markdown (drops **, *, links → label). */
export function inlineToText(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\\([*_\[\]()#>`])/g, "$1")
    .trim();
}

/**
 * FAQ extraction: everything after a "## Frequently asked questions" heading
 * until the next H2 or a "---" rule. Questions are lines that are entirely
 * bold (`**Question?**`); the answer is the paragraph(s) that follow.
 */
export function extractFaqs(body: string): GuideFaq[] {
  const lines = body.split("\n");
  const start = lines.findIndex((l) => /^##\s+frequently asked questions\s*$/i.test(l.trim()));
  if (start === -1) return [];
  const faqs: GuideFaq[] = [];
  let current: GuideFaq | null = null;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^##\s/.test(line) || line === "---") break;
    if (!line) continue;
    const q = line.match(/^\*\*(.+?)\*\*$/);
    if (q) {
      current = { question: inlineToText(q[1]), answer: "" };
      faqs.push(current);
    } else if (current) {
      current.answer = current.answer
        ? `${current.answer} ${inlineToText(line)}`
        : inlineToText(line);
    }
  }
  return faqs.filter((f) => f.answer.length > 0);
}

function readingMinutes(body: string): number {
  const words = inlineToText(body.replace(/[#>*_]/g, " "))
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function toGuide(path: string, raw: string): Guide {
  const { data, body } = parseFrontmatter(raw);
  const fileSlug = path.replace(/^\.\//, "").replace(/\.md$/, "");
  const slug = str(data, "slug") || fileSlug;
  const title = str(data, "title") || body.match(/^#\s+(.+)$/m)?.[1]?.trim() || slug;
  return {
    slug,
    title,
    seoTitle: str(data, "seoTitle") || title,
    description: str(data, "description"),
    summary: str(data, "summary") || str(data, "description"),
    date: str(data, "date"),
    updated: str(data, "updated") || undefined,
    utmCampaign: str(data, "utmCampaign") || "sprint30-guides",
    ctaLabel:
      str(data, "ctaLabel") ||
      "Tell us about your business and start your morning with a better reply",
    related: Array.isArray(data.related) ? data.related : [],
    draft: str(data, "draft").toLowerCase() === "true",
    body,
    faqs: extractFaqs(body),
    readingMinutes: readingMinutes(body),
  };
}

/**
 * Non-guide docs in this folder (e.g. README.md, any README casing, or other
 * UPPERCASE docs) must never become a guide card or a /guides/<slug> page.
 * Guide files are lowercase kebab-case slugs.
 */
function isGuideFile(path: string): boolean {
  const name = path.replace(/^\.\//, "");
  if (/^readme\.md$/i.test(name)) return false;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(name);
}

const allGuides: Guide[] = Object.entries(files)
  .filter(([path]) => isGuideFile(path))
  .map(([path, raw]) => toGuide(path, raw))
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));

/** Published guides, newest first. */
export function listGuides(): Guide[] {
  return allGuides.filter((g) => !g.draft);
}

export function getGuide(slug: string): Guide | undefined {
  return listGuides().find((g) => g.slug === slug);
}

export function guideUrl(slug: string): string {
  return `${SITE_URL}/guides/${slug}`;
}

/** Guide CTA → homepage start form, tagged with the locked UTM convention. */
export function guideCtaHref(guide: Pick<Guide, "utmCampaign">, content = "guide-cta"): string {
  const params = new URLSearchParams({
    utm_source: "guides",
    utm_medium: "organic",
    utm_campaign: guide.utmCampaign,
    utm_content: content,
  });
  return `/?${params.toString()}#start`;
}

export function formatGuideDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
