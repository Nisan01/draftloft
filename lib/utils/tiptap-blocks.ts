/**
 * Turns the writer's Tiptap JSON into the reader's simple blocks (paragraph, heading, quote,
 * image). Inline styling (bold, links, highlight) is flattened to plain text for now; the full
 * Tiptap document is stored alongside, so a richer reader can use it later.
 */
import type { ContentBlock } from "@/utils/db/schema/content";

type Node = { type?: string; text?: string; attrs?: Record<string, unknown>; content?: Node[] };

const text = (n: Node): string => (n.type === "text" ? n.text ?? "" : n.type === "hardBreak" ? "\n" : (n.content ?? []).map(text).join(""));

export function tiptapToBlocks(doc: Node): ContentBlock[] {
  const out: ContentBlock[] = [];
  const walk = (n: Node) => {
    switch (n.type) {
      case "paragraph": {
        const t = text(n).trim();
        if (t) out.push({ type: "p", text: t });
        break;
      }
      case "heading": {
        const t = text(n).trim();
        if (t) out.push({ type: "h2", text: t });
        break;
      }
      case "blockquote": {
        const t = (n.content ?? []).map(text).join("\n").trim();
        if (t) out.push({ type: "quote", text: t });
        break;
      }
      case "image": {
        const src = String(n.attrs?.src ?? "");
        const size = n.attrs?.size;
        if (src)
          out.push({
            type: "img",
            src,
            caption: String(n.attrs?.alt ?? n.attrs?.title ?? "").trim(),
            ...(size === "s" || size === "m" || size === "l" ? { size } : {}),
          });
        break;
      }
      case "bulletList":
      case "orderedList":
        (n.content ?? []).forEach((li, i) => {
          const t = text(li).trim();
          if (t) out.push({ type: "p", text: `${n.type === "orderedList" ? `${i + 1}.` : "•"} ${t}` });
        });
        break;
      default:
        (n.content ?? []).forEach(walk); // doc and anything unknown: look inside
    }
  };
  walk(doc);
  return out;
}

export const blocksToPlainText = (blocks: ContentBlock[]) => blocks.map((b) => ("text" in b ? b.text : b.caption)).filter(Boolean).join("\n\n");

/** The reverse, for opening an older story (stored as blocks only) in the writer. */
export function blocksToTiptap(blocks: ContentBlock[]): Record<string, unknown> {
  const para = (t: string) => ({ type: "paragraph", content: t ? [{ type: "text", text: t }] : [] });
  return {
    type: "doc",
    content: blocks.map((b) => {
      if (b.type === "img") return { type: "image", attrs: { src: b.src, alt: b.caption, layout: "column", size: b.size ?? null } };
      if (b.type === "h2") return { type: "heading", attrs: { level: 2 }, content: b.text ? [{ type: "text", text: b.text }] : [] };
      if (b.type === "quote") return { type: "blockquote", content: b.text.split("\n").map(para) };
      return para(b.text);
    }),
  };
}
