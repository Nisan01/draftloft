import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function SeoPanel() {
  return (
    <section className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <h2 className="font-semibold">SEO</h2>
      <div className="mt-4 grid gap-3">
        <Input placeholder="Custom slug" />
        <Input placeholder="Meta title" />
        <Textarea placeholder="Meta description" />
      </div>
    </section>
  );
}
