import { featuredArticles } from "@/lib/utils/mock-data";

export async function getFeaturedArticles() {
  return featuredArticles;
}

export async function getArticleBySlug(slug: string) {
  return featuredArticles.find((article) => article.slug === slug) ?? null;
}
