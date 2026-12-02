import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplorePage } from "@/components/explore/explore-page";
import { ROOMS, roomFromSlug, roomSlug } from "@/components/explore/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ROOMS.map((r) => ({ slug: roomSlug(r.name) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = roomFromSlug((await params).slug);
  return { title: room ? `${room} · Draftloft` : "Rooms · Draftloft" };
}

export default async function RoomPage({ params }: Props) {
  const room = roomFromSlug((await params).slug);
  if (!room) notFound();
  return <ExplorePage room={room} />;
}
