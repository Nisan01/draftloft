import type { Metadata } from "next";
import { NotificationsView } from "@/components/writers/notifications-view";
import { requireUserId } from "@/lib/auth/current-user";
import { getNotifications, markRead } from "@/lib/db/queries/engagement";

export const metadata: Metadata = { title: "Notifications · Draftloft" };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const userId = await requireUserId("/notifications");
  const items = await getNotifications(userId);
  // Opening the page reads them; the list still shows which ones were new this time.
  if (items.some((n) => n.unread)) await markRead(userId);
  return <NotificationsView items={items} />;
}
