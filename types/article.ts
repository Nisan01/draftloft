export type ArticleStatus = "draft" | "scheduled" | "published" | "archived";

export type ArticleSummary = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  authorSlug: string;
  tags: string[];
  readTime: number;
  status?: ArticleStatus;
};
