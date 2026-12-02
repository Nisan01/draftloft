import type { Metadata } from "next";
import { RoomsPage } from "@/components/rooms/rooms-page";

export const metadata: Metadata = { title: "Rooms · Draftloft" };

export default function Rooms() {
  return <RoomsPage />;
}
