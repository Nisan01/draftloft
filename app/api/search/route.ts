import { featuredArticles } from "@/lib/utils/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toLowerCase() ?? "";
  const results = featuredArticles.filter((article) =>
    [article.title, article.excerpt, article.author, ...article.tags]
      .join(" ")
      .toLowerCase()
      .includes(query),
  );

  return Response.json({ query, results });
}
