import type { Metadata } from "next";
import { ExplorePage } from "@/components/explore/explore-page";

export const metadata: Metadata = { title: "Explore · Draftloft" };

export default function Explore() {
  return <ExplorePage />;
}
