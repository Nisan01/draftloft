import { trendingTopics } from "@/lib/utils/mock-data";

export function TagPicker() {
  return (
    <div>
      <p className="text-sm font-medium">Tags</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {trendingTopics.map((topic) => (
          <button className="button-secondary min-h-9 px-3 text-sm" key={topic.slug} type="button">
            {topic.name}
          </button>
        ))}
      </div>
    </div>
  );
}
