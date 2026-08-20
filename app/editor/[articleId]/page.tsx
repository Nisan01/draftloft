import { EditorShell } from "@/app/_writer/editor-shell";

export default async function EditorPage({ params }: { params: Promise<{ articleId: string }> }) {
  const { articleId } = await params;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10 md:px-10">
      <EditorShell articleId={articleId} mode="edit" />
    </main>
  );
}
