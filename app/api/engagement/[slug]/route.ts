import { auth } from "@/auth";
import { getEngagement } from "@/lib/db/queries/engagement";

export const dynamic = "force-dynamic";

/** Responses, reactions and follow state for the reader. Personal (who reacted), so never cached. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const viewer = auth().then((s) => (s?.user ? { id: s.user.id, role: s.user.role as string } : null));
  const data = await getEngagement(slug, viewer);
  if (!data) return Response.json(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
}
