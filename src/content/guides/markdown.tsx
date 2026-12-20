import { type ReactNode } from "react";

/**
 * Small, dependency-free Markdown renderer for guide articles.
 * Supports: H2/H3, paragraphs, ordered/unordered lists, blockquotes,
 * horizontal rules (---), **bold**, *italic*, and [links](url).
 * The leading H1 and the italic deck line under it are skipped because the
 * page template renders the title and deck itself.
 * Raw HTML is never interpreted (everything is rendered as React text).
 */

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "hr" };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  // Skip leading H1 + optional italic deck.
  while (i < lines.length && !lines[i].trim()) i++;
  if (i < lines.length && /^#\s+/.test(lines[i])) {
    i++;
    while (i < lines.length && !lines[i].trim()) i++;
    if (i < lines.length && /^\*[^*].*\*$/.test(lines[i].trim())) i++;
  }
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };
  for (; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    if (!t) {
      flush();
      continue;
    }
    if (t === "---" || t === "***") {
      flush();
      blocks.push({ type: "hr" });
      continue;
    }
    const h = t.match(/^(#{2,3})\s+(.*)$/);
    if (h) {
      flush();
      blocks.push({ type: h[1].length === 2 ? "h2" : "h3", text: h[2] });
      continue;
    }
    if (/^#\s+/.test(t)) {
      flush();
      blocks.push({ type: "h2", text: t.replace(/^#\s+/, "") });
      continue;
    }
    const ul = t.match(/^[-*]\s+(.*)$/);
    const ol = t.match(/^\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flush();
      const type = ul ? "ul" : "ol";
      const last = blocks[blocks.length - 1];
      const item = (ul ?? ol)![1];
      if (last && last.type === type) (last as { items: string[] }).items.push(item);
      else blocks.push({ type, items: [item] });
      continue;
    }
    if (t.startsWith(">")) {
      flush();
      const text = t.replace(/^>\s?/, "");
      const last = blocks[blocks.length - 1];
      if (last && last.type === "quote") last.text += " " + text;
      else blocks.push({ type: "quote", text });
      continue;
    }
    // Continuation of a list item on the next indented line.
    const last = blocks[blocks.length - 1];
    if (
      !para.length &&
      last &&
      (last.type === "ul" || last.type === "ol") &&
      /^\s{2,}/.test(line)
    ) {
      last.items[last.items.length - 1] += " " + t;
      continue;
    }
    para.push(t);
  }
  flush();
  return blocks;
}

const INLINE = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;

export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let lastIndex = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE)) {
    const idx = m.index ?? 0;
    if (idx > lastIndex) out.push(text.slice(lastIndex, idx));
    const key = `${keyPrefix}-${n++}`;
    if (m[2] !== undefined) {
      out.push(<strong key={key}>{renderInline(m[2], key)}</strong>);
    } else if (m[4] !== undefined) {
      out.push(<em key={key}>{m[4]}</em>);
    } else if (m[6] !== undefined) {
      const href = m[7];
      const external =
        /^https?:\/\//.test(href) && !href.startsWith("https://www.draftreplyri.com");
      out.push(
        <a
          key={key}
          href={href}
          className="font-semibold text-blue underline decoration-blue/40 underline-offset-4 hover:decoration-blue"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {m[6]}
        </a>,
      );
    }
    lastIndex = idx + m[0].length;
  }
  if (lastIndex < text.length) out.push(text.slice(lastIndex));
  return out;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** Returns the italic deck line under the H1, if present. */
export function extractDeck(markdown: string): string | null {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  if (i >= lines.length || !/^#\s+/.test(lines[i])) return null;
  i++;
  while (i < lines.length && !lines[i].trim()) i++;
  const t = lines[i]?.trim() ?? "";
  const m = t.match(/^\*([^*].*)\*$/);
  return m ? m[1] : null;
}

export function Markdown({
  source,
  rewriteLink,
}: {
  source: string;
  /** Optional link rewrite (e.g., add UTM tags to the #start CTA). */
  rewriteLink?: (href: string) => string;
}) {
  const blocks = parseBlocks(source);
  const prepared = rewriteLink
    ? source.replace(/\]\(([^)\s]+)\)/g, (_m, href: string) => `](${rewriteLink(href)})`)
    : source;
  const rendered = rewriteLink ? parseBlocks(prepared) : blocks;
  return (
    <div className="guide-body">
      {rendered.map((block, idx) => {
        const key = `b-${idx}`;
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={key}
                id={slugifyHeading(block.text)}
                className="mt-12 scroll-mt-24 text-2xl font-extrabold tracking-tight sm:text-3xl"
              >
                {renderInline(block.text, key)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={key} id={slugifyHeading(block.text)} className="mt-8 text-xl font-bold">
                {renderInline(block.text, key)}
              </h3>
            );
          case "ul":
            return (
              <ul key={key} className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink/90">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol
                key={key}
                className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-ink/90"
              >
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote
                key={key}
                className="mt-4 rounded-2xl border-l-4 border-blue bg-ice px-5 py-4 text-lg leading-relaxed"
              >
                {renderInline(block.text, key)}
              </blockquote>
            );
          case "hr":
            return <hr key={key} className="mt-12 border-ink/10" />;
          case "p":
          default:
            return (
              <p key={key} className="mt-4 text-[1.0625rem] leading-relaxed text-ink/90">
                {renderInline(block.text, key)}
              </p>
            );
        }
      })}
    </div>
  );
}
