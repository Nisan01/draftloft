import Link from "next/link";
import type { ArticleSummary } from "@/types/article";

type ArticleCardProps = {
  article: ArticleSummary;
  compact?: boolean;
};

export function ArticleCard({ article, compact = false }: ArticleCardProps) {
  return (
    <article className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap gap-2">
        {article.tags.slice(0, compact ? 2 : 4).map((tag) => (
          <Link className="text-xs font-semibold text-[var(--accent)]" href={`/tags/${tag}`} key={tag}>
            #{tag}
          </Link>
        ))}
      </div>
      <h2 className={compact ? "mt-3 text-lg font-semibold" : "mt-4 text-2xl font-semibold"}>
        <Link href={`/articles/${article.slug}`}>{article.title}</Link>
      </h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">{article.excerpt}</p>
      <div className="mt-4 flex items-center justify-between text-sm text-[var(--muted)]">
        <Link href={`/writers/${article.authorSlug}`}>{article.author}</Link>
        <span>{article.readTime} min read</span>
      </div>
    </article>
  );
}
