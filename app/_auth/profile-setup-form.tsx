import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ProfileSetupForm() {
  return (
    <form className="mt-8 grid gap-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-6">
      <label className="grid gap-2 text-sm font-medium">Username<Input name="username" /></label>
      <label className="grid gap-2 text-sm font-medium">Display name<Input name="displayName" /></label>
      <label className="grid gap-2 text-sm font-medium">Bio<Textarea name="bio" /></label>
      <button className="button-primary" type="button">Save profile</button>
    </form>
  );
}
