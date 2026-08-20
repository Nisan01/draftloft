import { Textarea } from "@/components/ui/textarea";

export default function AnnouncementsPage() {
  return (
    <main>
      <h1 className="text-4xl font-semibold">Announcements</h1>
      <form className="mt-8 grid gap-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5">
        <Textarea placeholder="Site-wide announcement banner text" />
        <button className="button-primary w-fit" type="button">Publish banner</button>
      </form>
    </main>
  );
}
