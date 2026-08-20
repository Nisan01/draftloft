import { featuredArticles, trendingTopics } from "@/lib/utils/mock-data";

export async function getTrendingTopics() {
  return trendingTopics;
}

export async function getArticlesByTag(tag: string) {
  return featuredArticles.filter((article) => article.tags.includes(tag));
}
