import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TagPicker } from "./tag-picker";

export function ArticleForm() {
  return (
    <form className="grid gap-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-6">
      <Input name="title" placeholder="Article title" />
      <Textarea className="min-h-[360px]" name="body" placeholder="Start drafting your story..." />
      <TagPicker />
    </form>
  );
}
