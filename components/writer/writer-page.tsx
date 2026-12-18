"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState, type Editor, type NodeViewProps } from "@tiptap/react";
import { BubbleMenu, FloatingMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import type { EditorView } from "@tiptap/pm/view";
import { SiteHeader } from "@/components/site/header";
import { deleteArticle, publishArticle, updateArticle } from "@/app/actions/articles";
import type { EditableStory } from "@/lib/db/queries/stories";
import { isInlineImage, uploadImage, uploadInlineImages } from "@/lib/uploads/image-upload";
import { ROOMS, roomColor, type Room } from "@/components/explore/content";
import { palettes } from "@/lib/theme/palettes";
import { READING_FONTS, readingFontVars } from "@/lib/theme/reading-fonts";
import { DEFAULT_PREFS, HIGHLIGHT_COLORS, loadPrefs, type ReadingPrefs } from "@/components/reader/store";
import "../landing/landing.css";
import "../explore/explore.css";
import "../account/account.css";
import "../reader/reader.css";
import "./writer.css";

/* ------------------------------------------------------------------ draft storage (until the DB) */

type Draft = { title: string; dek: string; room: Room | null; cover: string | null; body: object | null; updated: number };
const KEY = "draftloft-draft";
const EMPTY: Draft = { title: "", dek: "", room: null, cover: null, body: null, updated: 0 };

function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

// Images are compressed in the browser and uploaded to object storage (lib/uploads/image-upload.ts);
// the draft and the published story keep only their URLs.

const imageFiles = (list?: FileList | null) => Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));

/* ------------------------------------------------------------------ image node with a layout */

type ImgLayout = "column" | "wide" | "left" | "right";
type ImgSize = "s" | "m" | "l";
/* An image with no size chosen keeps the size it always had: full column, or about half when text wraps. */
const sizeOf = (size: unknown, layout: unknown): ImgSize => (size === "s" || size === "m" || size === "l" ? size : layout === "left" || layout === "right" ? "m" : "l");

/* The image in the story, with its caption typed straight underneath. The caption is kept in `alt`,
   so it also describes the picture to screen readers, and older stories' captions carry over. */
function ImageView({ node, updateAttributes, selected, editor }: NodeViewProps) {
  const { src, alt, layout, size } = node.attrs as { src: string; alt: string | null; layout: ImgLayout; size: ImgSize | null };
  return (
    <NodeViewWrapper as="figure" className={`wr-fig${selected ? " is-selected" : ""}`} data-layout={layout} data-size={sizeOf(size, layout)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- uploaded story image */}
      <img src={src} alt={alt ?? ""} data-drag-handle draggable={false} />
      <input
        className="wr-caption"
        placeholder="Add a caption (optional)"
        aria-label="Image caption"
        maxLength={200}
        value={alt ?? ""}
        onChange={(e) => updateAttributes({ alt: e.target.value })}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault(); // Enter leaves the caption and carries on writing below the image
          editor.chain().focus().setNodeSelection(editor.state.doc.resolve(editor.view.posAtDOM(e.currentTarget, 0)).before()).createParagraphNear().run();
        }}
      />
    </NodeViewWrapper>
  );
}

const StoryImage = Image.extend({
  draggable: true,
  addAttributes() {
    return {
      ...this.parent?.(),
      layout: {
        default: "column",
        parseHTML: (el: HTMLElement) => el.getAttribute("data-layout") ?? "column",
        renderHTML: (a: { layout: string }) => ({ "data-layout": a.layout }),
      },
      size: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("data-size"),
        renderHTML: (a: { size: string | null }) => (a.size ? { "data-size": a.size } : {}),
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
}).configure({ allowBase64: true });

/* ------------------------------------------------------------------ icons */

const P = {
  bold: <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />,
  italic: <path d="M10 5h8M6 19h8M14 5l-4 14" />,
  underline: <path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" />,
  strike: <path d="M5 12h14M16 7.5C15.4 5.9 13.9 5 12 5c-2.4 0-4 1.3-4 3 0 4 8 2.5 8 7 0 1.8-1.7 3-4 3-2 0-3.6-1-4.2-2.6" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  marker: <path d="M5 19h6M14.5 5.5l4 4L10 18H6v-4z" />,
  h: <path d="M6 5v14M16 5v14M6 12h10" />,
  quote: <path d="M9 7H6a1 1 0 0 0-1 1v4h4zM9 12c0 3-1.5 4.5-4 5M19 7h-3a1 1 0 0 0-1 1v4h4zM19 12c0 3-1.5 4.5-4 5" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  image: <path d="M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9.5h.01" />,
  divider: <path d="M4 12h16M8 7h8M8 17h8" />,
  plus: <path d="M12 5v14M5 12h14" />,
  left: <path d="M4 6h16M4 10h10M4 14h16M4 18h10" />,
  center: <path d="M4 6h16M7 10h10M4 14h16M7 18h10" />,
  justify: <path d="M4 6h16M4 10h16M4 14h16M4 18h16" />,
  undo: <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />,
  redo: <path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />,
  trash: <path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9.5 7V4.5h5V7" />,
  col: <path d="M7 7h10v10H7zM4 4v16M20 4v16" />,
  wide: <path d="M3 7h18v10H3z" />,
  wl: <path d="M4 6h7v7H4zM14 7h6M14 11h6M4 17h16" />,
  wr: <path d="M13 6h7v7h-7zM4 7h6M4 11h6M4 17h16" />,
  eye: <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />,
  pen: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
};
function Icon({ name }: { name: keyof typeof P }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  );
}

function Btn({ on, label, icon, onClick, children }: { on?: boolean; label: string; icon?: keyof typeof P; onClick: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" className="wr-btn" aria-pressed={on} aria-label={label} title={label} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {icon ? <Icon name={icon} /> : children}
    </button>
  );
}

/* ------------------------------------------------------------------ menus */

function TextMenu({ editor }: { editor: Editor }) {
  const [colors, setColors] = useState(false);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      link: e.isActive("link"),
      mark: e.isActive("highlight"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      quote: e.isActive("blockquote"),
    }),
  });

  const link = () => {
    if (s.link) return editor.chain().focus().unsetLink().run();
    const url = window.prompt("Link to", "https://");
    if (url && url !== "https://") editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <BubbleMenu
      editor={editor}
      className="wr-menu"
      options={{ placement: "top", offset: 10 }}
      shouldShow={({ editor: e, from, to }) => from !== to && !e.isActive("image") && e.isEditable}
    >
      {colors ? (
        <>
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className="rd-dot"
              style={{ background: c.value }}
              aria-label={`Highlight ${c.name}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => (editor.chain().focus().setHighlight({ color: c.value }).run(), setColors(false))}
            />
          ))}
          <Btn label="Remove highlight" icon="trash" onClick={() => (editor.chain().focus().unsetHighlight().run(), setColors(false))} />
        </>
      ) : (
        <>
          <Btn on={s.bold} label="Bold" icon="bold" onClick={() => editor.chain().focus().toggleBold().run()} />
          <Btn on={s.italic} label="Italic" icon="italic" onClick={() => editor.chain().focus().toggleItalic().run()} />
          <Btn on={s.underline} label="Underline" icon="underline" onClick={() => editor.chain().focus().toggleUnderline().run()} />
          <Btn on={s.strike} label="Strikethrough" icon="strike" onClick={() => editor.chain().focus().toggleStrike().run()} />
          <Btn on={s.mark} label="Highlight" icon="marker" onClick={() => setColors(true)} />
          <Btn on={s.link} label={s.link ? "Remove link" : "Add link"} icon="link" onClick={link} />
          <span className="wr-sep" />
          <Btn on={s.h2} label="Heading" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            <span className="wr-txt">H1</span>
          </Btn>
          <Btn on={s.h3} label="Small heading" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
            <span className="wr-txt">H2</span>
          </Btn>
          <Btn on={s.quote} label="Pull quote" icon="quote" onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        </>
      )}
    </BubbleMenu>
  );
}

function ImageMenu({ editor, onReplace }: { editor: Editor; onReplace: () => void }) {
  const { layout, size } = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const a = e.getAttributes("image");
      return { layout: (a.layout as ImgLayout) ?? "column", size: sizeOf(a.size, a.layout) };
    },
  });
  const set = (l: ImgLayout) => editor.chain().focus().updateAttributes("image", { layout: l }).run();
  const resize = (z: ImgSize) => editor.chain().focus().updateAttributes("image", { size: z }).run();
  return (
    <BubbleMenu editor={editor} className="wr-menu" options={{ placement: "top", offset: 10 }} shouldShow={({ editor: e }) => e.isActive("image") && e.isEditable}>
      <Btn on={layout === "column"} label="In column" icon="col" onClick={() => set("column")} />
      <Btn on={layout === "wide"} label="Wide" icon="wide" onClick={() => set("wide")} />
      <Btn on={layout === "left"} label="Text wraps on the right" icon="wl" onClick={() => set("left")} />
      <Btn on={layout === "right"} label="Text wraps on the left" icon="wr" onClick={() => set("right")} />
      {layout !== "wide" && (
        <>
          <span className="wr-sep" />
          {(["s", "m", "l"] as const).map((z) => (
            <Btn key={z} on={size === z} label={`${z === "s" ? "Small" : z === "m" ? "Medium" : "Large"} image`} onClick={() => resize(z)}>
              <span className="wr-size">
                <span className="wr-size__long">{z === "s" ? "Small" : z === "m" ? "Medium" : "Large"}</span>
                <span className="wr-size__short" aria-hidden="true">{z.toUpperCase()}</span>
              </span>
            </Btn>
          ))}
        </>
      )}
      <span className="wr-sep" />
      <Btn label="Replace image" onClick={onReplace}>
        <span className="wr-size wr-replace">
          <Icon name="image" />
          <span className="wr-size__long">Replace</span>
        </span>
      </Btn>
      <Btn label="Remove image" icon="trash" onClick={() => editor.chain().focus().deleteSelection().run()} />
    </BubbleMenu>
  );
}

function InsertMenu({ editor, onImage }: { editor: Editor; onImage: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <FloatingMenu editor={editor} className="wr-insert" options={{ placement: "left-start", offset: 14 }}>
      <button type="button" className="wr-plus" aria-expanded={open} aria-label="Add a block" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen((v) => !v)}>
        <Icon name="plus" />
      </button>
      {open && (
        <div className="wr-insert__list" onClick={() => setOpen(false)}>
          <Btn label="Image" icon="image" onClick={onImage} />
          <Btn label="Heading" icon="h" onClick={() => editor.chain().focus().setHeading({ level: 2 }).run()} />
          <Btn label="Pull quote" icon="quote" onClick={() => editor.chain().focus().setBlockquote().run()} />
          <Btn label="List" icon="list" onClick={() => editor.chain().focus().toggleBulletList().run()} />
          <Btn label="Divider" icon="divider" onClick={() => editor.chain().focus().setHorizontalRule().run()} />
        </div>
      )}
    </FloatingMenu>
  );
}

/* ------------------------------------------------------------------ page */

export function WriterPage({ editing }: { editing?: EditableStory } = {}) {
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const bodyInput = useRef<HTMLInputElement>(null);
  // Replace: remember which image was selected, pick a file, upload it, and swap only its src
  // (caption, layout and size stay).
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceAt = useRef<number | null>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const dekRef = useRef<HTMLTextAreaElement>(null);

  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULT_PREFS);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [preview, setPreview] = useState(false);
  const [dragCover, setDragCover] = useState(false);
  const [toast, setToast] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  const say = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? "" : t)), 2200);
  }, []);

  /* insert dropped / pasted / picked images into the story */
  // uploads in progress, per kind: the cover shows its own spinner, story images a floating one
  const [ups, setUps] = useState({ cover: 0, body: 0 });
  const uploading = ups.cover + ups.body;
  const upload = useCallback(
    async (file: Blob, kind: "cover" | "body") => {
      setUps((u) => ({ ...u, [kind]: u[kind] + 1 }));
      try {
        return await uploadImage(file, kind);
      } catch (e) {
        say((e as Error)?.message || "The image could not be added.");
        return null;
      } finally {
        setUps((u) => ({ ...u, [kind]: u[kind] - 1 }));
      }
    },
    [say],
  );

  const insertImages = useCallback(
    async (view: EditorView, files: File[], pos?: number) => {
      for (const f of files) {
        const src = await upload(f, "body");
        if (!src) continue;
        const node = view.state.schema.nodes.image.create({ src, alt: "", layout: "column" });
        const at = pos ?? view.state.selection.to;
        view.dispatch(view.state.tr.insert(Math.min(at, view.state.doc.content.size), node));
      }
    },
    [upload],
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }),
      StoryImage,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      CharacterCount,
      Placeholder.configure({
        placeholder: ({ node, pos }) => (node.type.name === "heading" ? "Heading" : pos === 0 ? "Tell your story. Select text to style it, drop images anywhere." : "Keep writing…"),
      }),
    ],
    editorProps: {
      attributes: { class: "wr-prose", "aria-label": "Story" },
      handleDrop(view, event, _slice, moved) {
        const files = imageFiles(event.dataTransfer?.files);
        if (moved || !files.length) return false;
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        void insertImages(view, files, at);
        return true;
      },
      handlePaste(view, event) {
        const files = imageFiles(event.clipboardData?.files);
        if (!files.length) return false;
        void insertImages(view, files);
        return true;
      },
    },
  });

  /* load the saved draft + reading look after hydration */
  useEffect(() => {
    // Editing one of your stories starts from the saved story; a new story continues the draft on this device.
    const d: Draft = editing ? { title: editing.title, dek: editing.subtitle, room: editing.room, cover: editing.cover, body: editing.doc, updated: 0 } : loadDraft();
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only readable after hydration */
    setPrefs(loadPrefs());
    setDraft(d);
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [editing]);
  useEffect(() => {
    if (editor && loaded && draft.body && editor.isEmpty) editor.commands.setContent(draft.body, { emitUpdate: false });
    // only once, when both are ready
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, loaded]);
  // Edits to a saved story live only on this page until "Save changes": warn before leaving with them.
  useEffect(() => {
    if (!editing || saved === "idle") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [editing, saved]);

  /* autosave, debounced */
  const persist = useCallback((next: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...next }));
    setSaved("saving");
  }, []);
  useEffect(() => {
    if (!editor) return;
    const on = () => persist({});
    editor.on("update", on);
    return () => {
      editor.off("update", on);
    };
  }, [editor, persist]);
  useEffect(() => {
    if (!loaded || saved !== "saving" || editing) return;
    const t = window.setTimeout(() => {
      const d = { ...draft, body: editor?.getJSON() ?? draft.body, updated: Date.now() };
      try {
        localStorage.setItem(KEY, JSON.stringify(d));
        setSaved("saved");
      } catch {
        say("This draft is too large to keep on this device. Try fewer or smaller images.");
        setSaved("idle");
      }
    }, 700);
    return () => window.clearTimeout(t);
  }, [draft, saved, loaded, editor, say, editing]);

  /* title grows with its text */
  useEffect(() => {
    for (const t of [titleRef.current, dekRef.current]) {
      if (!t) continue;
      t.style.height = "auto";
      t.style.height = `${t.scrollHeight}px`;
    }
  }, [draft.title, draft.dek, preview]);

  /* header shade + band, like the reader */
  useEffect(() => {
    const on = () => {
      headerRef.current?.classList.toggle("is-scrolled", window.scrollY > 8);
      root.current?.classList.toggle("rd--scrolled", window.scrollY > 8);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    editor?.setEditable(!preview, false);
  }, [editor, preview]);

  const setCover = async (files: File[]) => {
    if (!files[0]) return;
    const url = await upload(files[0], "cover");
    if (url) persist({ cover: url });
  };

  const counts = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      words: e?.storage.characterCount.words() ?? 0,
      align: (["left", "center", "justify"] as const).find((a) => e?.isActive({ textAlign: a })) ?? "left",
      undo: e?.can().undo() ?? false,
      redo: e?.can().redo() ?? false,
      h2: e?.isActive("heading", { level: 2 }) ?? false,
      quote: e?.isActive("blockquote") ?? false,
    }),
  }) ?? { words: 0, align: "left", undo: false, redo: false, h2: false, quote: false };

  const words = counts.words + (draft.title + " " + draft.dek).trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 230));
  const ready = draft.title.trim().length > 0 && counts.words > 0;

  const publish = async () => {
    if (publishing) return;
    if (!ready) return say("Add a title and a few lines first.");
    if (!draft.room) return say("Pick a Room so readers can find your story.");
    if (!editor) return;
    if (uploading) return say("Wait a moment, an image is still uploading.");
    setPublishing(true);
    try {
      // Drafts from before uploads existed may still hold images inline: upload them first.
      let doc = editor.getJSON();
      let cover = draft.cover;
      if (JSON.stringify(doc).includes("data:image/")) {
        doc = await uploadInlineImages(doc);
        editor.commands.setContent(doc);
      }
      if (isInlineImage(cover)) cover = await uploadImage(await (await fetch(cover)).blob(), "cover");
      if (cover !== draft.cover) persist({ cover });
      // A plain copy: image nodes drawn by React carry objects the server cannot read.
      const input = { title: draft.title, subtitle: draft.dek, room: draft.room, cover, doc: JSON.parse(JSON.stringify(doc)) as typeof doc };
      const res = editing ? await updateArticle(editing.slug, input) : await publishArticle(input);
      if (!res.ok) return say(res.error);
      setSaved("idle");
      if (!editing) localStorage.removeItem(KEY);
      router.push(`/articles/${res.slug}`);
    } catch (e) {
      say((e as Error)?.message?.startsWith("The image") ? (e as Error).message : "Could not publish right now. Your draft is still saved on this device.");
    } finally {
      setPublishing(false);
    }
  };

  /* delete: a new draft is cleared from this device; a saved story is deleted for good */
  const remove = async () => {
    if (deleting) return;
    if (!editing) {
      if (!window.confirm("Discard this draft? Its text and images will be cleared from this page.")) return;
      localStorage.removeItem(KEY);
      editor?.commands.clearContent();
      setDraft(EMPTY);
      setSaved("idle");
      setPreview(false);
      return say("Draft discarded.");
    }
    if (!window.confirm(`Delete "${editing.title}"? Its responses and reactions go with it. This cannot be undone.`)) return;
    setDeleting(true);
    const res = await deleteArticle(editing.slug);
    if (!res.ok) {
      setDeleting(false);
      return say(res.error);
    }
    setSaved("idle");
    router.push("/account#writing");
  };

  const editingDraft = editing?.status === "draft";
  const action = editing && !editingDraft ? (publishing ? "Saving" : "Save changes") : publishing ? "Publishing" : "Publish";

  const css = palettes[prefs.palette].css;
  const family = READING_FONTS.find((f) => f.id === prefs.font)!.family;

  return (
    <div ref={root} className={`landing explore reader writer ${readingFontVars} ${preview ? "is-preview" : ""}`} style={{ ...(css as React.CSSProperties), ["--room" as string]: draft.room ? roomColor(draft.room) : "var(--olive)" }}>
      <SiteHeader headerRef={headerRef} />

      {/* writing toolbar: same band as the reader */}
      <div className="rd-bar tex" data-texture={prefs.texture}>
        <div className="rd-bar__in">
          <span className="wr-status" aria-live="polite">
            {uploading ? <span className="wr-spin wr-spin--s" aria-hidden="true" /> : <span className={`wr-dot is-${saved}`} aria-hidden="true" />}
            {uploading ? "Adding image" : editing ? (saved === "idle" ? (editingDraft ? "Draft" : "Published") : "Unsaved changes") : words === 0 && !draft.cover ? "New draft" : saved === "saving" ? "Saving" : saved === "saved" ? "Draft saved" : "Draft"}
          </span>
          <span className="rd-left">
            {words} words · {minutes} min read
          </span>
          {!preview && editor && (
            <div className="wr-fixed" role="toolbar" aria-label="Formatting">
              <Btn label="Undo" icon="undo" onClick={() => editor.chain().focus().undo().run()} />
              <Btn label="Redo" icon="redo" onClick={() => editor.chain().focus().redo().run()} />
              <span className="wr-sep" />
              <Btn on={counts.align === "left"} label="Align left" icon="left" onClick={() => editor.chain().focus().setTextAlign("left").run()} />
              <Btn on={counts.align === "center"} label="Centre" icon="center" onClick={() => editor.chain().focus().setTextAlign("center").run()} />
              <Btn on={counts.align === "justify"} label="Justify" icon="justify" onClick={() => editor.chain().focus().setTextAlign("justify").run()} />
              <span className="wr-sep" />
              <Btn on={counts.h2} label="Heading" icon="h" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
              <Btn on={counts.quote} label="Pull quote (left border)" icon="quote" onClick={() => editor.chain().focus().toggleBlockquote().run()} />
              <Btn label="Add image" icon="image" onClick={() => bodyInput.current?.click()} />
            </div>
          )}
          <div className="rd-tools">
            <button type="button" className="rd-tool rd-tool--label" aria-pressed={preview} onClick={() => setPreview((v) => !v)}>
              <Icon name={preview ? "pen" : "eye"} />
              <span>{preview ? "Edit" : "Preview"}</span>
            </button>
            {(editing || words > 0 || draft.title || draft.dek || draft.cover) && (
              <button type="button" className="rd-tool wr-delete" aria-label={editing ? "Delete story" : "Discard draft"} title={editing ? "Delete story" : "Discard draft"} onClick={() => void remove()} aria-busy={deleting}>
                <Icon name="trash" />
              </button>
            )}
            <button type="button" className="wr-publish" onClick={() => void publish()} aria-disabled={!ready || publishing} aria-busy={publishing}>
              {action}
            </button>
          </div>
        </div>
      </div>

      <main className="rd-page tex" data-texture={prefs.texture}>
        <article className="rd-article wr-article" data-size={prefs.size} data-width="normal" data-leading="normal" style={{ ["--rd-font" as string]: family }}>
          {/* room */}
          <div className="rd-head wr-head">
            {preview ? (
              draft.room && <span className="rd-room">{draft.room}</span>
            ) : (
              <div className="wr-rooms" role="radiogroup" aria-label="Room">
                <span className="wr-label">Room</span>
                {ROOMS.map((r) => (
                  <button key={r.name} type="button" role="radio" aria-checked={draft.room === r.name} className="wr-room" style={{ ["--c" as string]: r.color }} onClick={() => persist({ room: draft.room === r.name ? null : r.name })}>
                    {r.name}
                  </button>
                ))}
              </div>
            )}

            {preview ? (
              <>
                <h1>{draft.title || "Untitled story"}</h1>
                {draft.dek && <p className="rd-dek">{draft.dek}</p>}
              </>
            ) : (
              <>
                <textarea ref={titleRef} className="wr-title" rows={1} placeholder="Title" value={draft.title} onChange={(e) => persist({ title: e.target.value.replace(/\n/g, "") })} aria-label="Title" />
                <textarea ref={dekRef} className="wr-dek rd-dek" rows={1} placeholder="Add a subtitle…" value={draft.dek} onChange={(e) => persist({ dek: e.target.value.replace(/\n/g, " ") })} aria-label="Subtitle" />
              </>
            )}
          </div>

          {/* cover */}
          {draft.cover ? (
            <figure className="rd-cover wr-cover">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
              <img src={draft.cover} alt="" />
              {ups.cover > 0 && (
                <div className="wr-uploading" role="status">
                  <span className="wr-spin" aria-hidden="true" />
                  Uploading cover
                </div>
              )}
              {!preview && ups.cover === 0 && (
                <div className="wr-cover__actions">
                  <button type="button" className="ac-btn" onClick={() => coverInput.current?.click()}>
                    Replace
                  </button>
                  <button type="button" className="ac-btn" onClick={() => persist({ cover: null })}>
                    Remove
                  </button>
                </div>
              )}
            </figure>
          ) : (
            !preview && (
              <button
                type="button"
                className={`wr-drop ${dragCover ? "is-over" : ""}`}
                onClick={() => coverInput.current?.click()}
                onDragOver={(e) => (e.preventDefault(), setDragCover(true))}
                onDragLeave={() => setDragCover(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragCover(false);
                  void setCover(imageFiles(e.dataTransfer.files));
                }}
              >
                {ups.cover > 0 ? (
                  <>
                    <span className="wr-spin" aria-hidden="true" />
                    <strong role="status">Uploading cover</strong>
                    <span>This takes a moment for large photos</span>
                  </>
                ) : (
                  <>
                    <Icon name="image" />
                    <strong>Add a cover image</strong>
                    <span>Drag a photo here, or click to choose one</span>
                  </>
                )}
              </button>
            )
          )}
          <input ref={coverInput} type="file" accept="image/*" hidden onChange={(e) => (void setCover(imageFiles(e.target.files)), (e.target.value = ""))} />
          <input
            ref={bodyInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = imageFiles(e.target.files);
              e.target.value = "";
              if (editor && files.length) void insertImages(editor.view, files);
            }}
          />
          <input
            ref={replaceInput}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const file = imageFiles(e.target.files)[0];
              e.target.value = "";
              const at = replaceAt.current;
              if (!editor || !file || at === null) return;
              const src = await upload(file, "body");
              if (!src) return;
              const node = editor.state.doc.nodeAt(at);
              if (node?.type.name !== "image") return say("That image was moved or removed, so nothing was replaced.");
              editor.view.dispatch(editor.state.tr.setNodeMarkup(at, undefined, { ...node.attrs, src }));
            }}
          />
          {ups.body > 0 && (
            <div className="wr-uploading wr-uploading--float" role="status">
              <span className="wr-spin" aria-hidden="true" />
              {ups.body > 1 ? `Uploading ${ups.body} images` : "Uploading image"}
            </div>
          )}

          {/* story */}
          <div className="rd-body wr-body">
            {editor && (
              <>
                <TextMenu editor={editor} />
                <ImageMenu
                  editor={editor}
                  onReplace={() => {
                    replaceAt.current = editor.state.selection.from;
                    replaceInput.current?.click();
                  }}
                />
                <InsertMenu editor={editor} onImage={() => bodyInput.current?.click()} />
              </>
            )}
            <EditorContent editor={editor} />
          </div>

          {!preview && (
            <p className="wr-help">
              Select text for <b>bold</b>, <i>italic</i>, highlight, links, headings and pull quotes (the line with a border on the left). Use the <kbd>+</kbd> beside an empty line to add an image, quote, list or divider. Drag images to move them between paragraphs.{" "}
              <Link href="/account#writing">Your writing</Link>
            </p>
          )}
        </article>
      </main>

      <p className={`rd-toast ${toast ? "is-on" : ""}`} role="status" aria-live="polite">
        {toast}
      </p>
    </div>
  );
}
