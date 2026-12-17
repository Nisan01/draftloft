import type { Metadata } from "next";
import { ExplorePage } from "@/components/explore/explore-page";
import { getBoardStories, getExploreStories } from "@/lib/db/queries/stories";

export const metadata: Metadata = { title: "Explore · Draftloft" };
export const revalidate = 60;

export default async function Explore() {
  const [{ stories, feature }, board] = await Promise.all([getExploreStories(), getBoardStories()]);
  return <ExplorePage stories={stories} feature={feature} board={board} />;
}
