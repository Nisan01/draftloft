import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignInPage } from "@/components/auth/sign-in-page";

export const metadata: Metadata = { title: "Join Draftloft" };

type Props = { searchParams: Promise<{ callbackUrl?: string; error?: string }> };

/** With Google and GitHub, joining and signing in are the same click; only the words differ. */
export default async function Signup({ searchParams }: Props) {
  const { callbackUrl, error } = await searchParams;
  if ((await auth())?.user) redirect("/account");
  return <SignInPage mode="signup" callbackUrl={callbackUrl ?? "/account"} error={error} />;
}
