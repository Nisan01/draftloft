import type { Metadata } from "next";
import { WriterPage } from "@/components/writer/writer-page";

export const metadata: Metadata = { title: "Write · Draftloft" };

export default function WritePage() {
  return <WriterPage />;
}
