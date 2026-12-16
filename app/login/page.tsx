import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignInPage } from "@/components/auth/sign-in-page";

export const metadata: Metadata = { title: "Sign in · Draftloft" };

type Props = { searchParams: Promise<{ callbackUrl?: string; error?: string }> };

export default async function Login({ searchParams }: Props) {
  const { callbackUrl, error } = await searchParams;
  if ((await auth())?.user) redirect(callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/account");
  return <SignInPage mode="login" callbackUrl={callbackUrl} error={error} />;
}
