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
        if (src) out.push({ type: "img", src, caption: String(n.attrs?.alt ?? n.attrs?.title ?? "") });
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
