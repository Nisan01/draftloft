import { ArticleForm } from "./article-form";
import { SeoPanel } from "./seo-panel";
import { UploadPanel } from "./upload-panel";

export function EditorShell({ articleId, mode }: { articleId?: string; mode: "new" | "edit" }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            {mode === "new" ? "New article" : `Editing ${articleId}`}
          </p>
          <h1 className="mt-3 text-4xl font-semibold">Write without distraction</h1>
        </div>
        <button className="button-primary" type="button">Publish</button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <ArticleForm />
        <aside className="grid content-start gap-4">
          <UploadPanel />
          <SeoPanel />
        </aside>
      </div>
    </section>
  );
}
