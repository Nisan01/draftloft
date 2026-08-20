import { ProfileSetupForm } from "../_auth/profile-setup-form";

export default function OnboardingPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Set up your profile</h1>
      <p className="mt-4 text-[var(--muted)]">Choose a username, display name, avatar, and short bio.</p>
      <ProfileSetupForm />
    </main>
  );
}
