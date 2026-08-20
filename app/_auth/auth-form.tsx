import { Input } from "@/components/ui/input";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  return (
    <form className="mt-6 grid gap-4">
      <label className="grid gap-2 text-sm font-medium">
        Email
        <Input name="email" placeholder="you@example.com" type="email" />
      </label>
      <button className="button-primary" type="button">
        {mode === "login" ? "Send magic link" : "Create account"}
      </button>
    </form>
  );
}
