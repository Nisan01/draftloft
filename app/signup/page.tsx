import { AuthForm } from "../_auth/auth-form";
import { OAuthButtons } from "../_auth/oauth-buttons";

export default function SignupPage() {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-5xl items-center gap-8 px-6 py-12 md:grid-cols-2 md:px-10">
      <section>
        <h1 className="text-4xl font-semibold">Join Draftloft free.</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]">
          New users start as readers and become writers on their first successful publish.
        </p>
      </section>
      <section className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <OAuthButtons />
        <AuthForm mode="signup" />
      </section>
    </main>
  );
}
