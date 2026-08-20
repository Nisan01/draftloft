import { Textarea } from "@/components/ui/textarea";

export function CommentThread() {
  return (
    <section className="mt-12 border-t border-[var(--border)] pt-8">
      <h2 className="text-2xl font-semibold">Comments</h2>
      <form className="mt-4 grid gap-3">
        <Textarea placeholder="Add a thoughtful comment" />
        <button className="button-primary w-fit" type="button">Post comment</button>
      </form>
    </section>
  );
}
