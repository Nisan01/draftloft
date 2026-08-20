import { EditorShell } from "@/app/_writer/editor-shell";

export default function WritePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10 md:px-10">
      <EditorShell mode="new" />
    </main>
  );
}
