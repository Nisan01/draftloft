import { EmptyState } from "@/components/ui/empty-state";

export default function DraftsPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Drafts</h1>
      <div className="mt-8">
        <EmptyState title="No drafts yet" body="Autosaved drafts will appear here before publishing." />
      </div>
    </main>
  );
}
