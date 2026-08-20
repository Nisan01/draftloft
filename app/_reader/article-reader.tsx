import type { ArticleSummary } from "@/types/article";

export function ArticleReader({ article }: { article: ArticleSummary }) {
  return (
    <article>
      <p className="text-sm font-semibold text-[var(--accent)]">{article.readTime} min read</p>
      <h1 className="mt-4 text-5xl font-semibold leading-tight">{article.title}</h1>
      <p className="mt-4 text-[var(--muted)]">By {article.author}</p>
      <div className="mt-10 text-lg leading-8">
        <p>{article.excerpt}</p>
        <p className="mt-6">
          This article body is a placeholder for sanitized Tiptap JSON rendering. Highlights,
          reading progress, preferences, and related article modules will attach around this reader.
        </p>
      </div>
    </article>
  );
}
