import type { Metadata } from "next";
import { ExplorePage } from "@/components/explore/explore-page";
import { getExploreStories } from "@/lib/db/queries/stories";

export const metadata: Metadata = { title: "Explore · Draftloft" };
export const revalidate = 60;

export default async function Explore() {
  const { stories, feature } = await getExploreStories();
  return <ExplorePage stories={stories} feature={feature} />;
}
