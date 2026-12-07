import type { Metadata } from "next";
import { AccountPage } from "@/components/account/account-page";
import { getCurrentUserId } from "@/lib/auth/current-user";
import { getAccountData } from "@/lib/db/queries/account";

export const metadata: Metadata = { title: "Account · Draftloft" };
export const dynamic = "force-dynamic"; // personal data, never cached

export default async function Account() {
  const data = await getAccountData(await getCurrentUserId());
  return <AccountPage data={data} />;
}
