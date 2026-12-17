import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WriterProfile } from "@/components/writers/writer-profile";
import { getCurrentUserId } from "@/lib/auth/current-user";
import { getWriterProfile } from "@/lib/db/queries/users";

type Props = { params: Promise<{ username: string }> };

export const dynamic = "force-dynamic"; // follow state belongs to the viewer

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getWriterProfile((await params).username, null);
  return data ? { title: `${data.writer.name} · Draftloft`, description: data.writer.bio || undefined } : {};
}

export default async function WriterProfilePage({ params }: Props) {
  const { username } = await params;
  const data = await getWriterProfile(decodeURIComponent(username), await getCurrentUserId());
  if (!data) notFound();
  return <WriterProfile data={data} />;
}
