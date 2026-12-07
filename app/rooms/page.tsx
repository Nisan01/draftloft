import type { Metadata } from "next";
import { RoomsPage } from "@/components/rooms/rooms-page";
import { getRoomCounts } from "@/lib/db/queries/stories";

export const metadata: Metadata = { title: "Rooms · Draftloft" };
export const revalidate = 60;

export default async function Rooms() {
  return <RoomsPage counts={await getRoomCounts()} />;
}
