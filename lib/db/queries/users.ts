import { writers } from "@/lib/utils/mock-data";

export async function getWriterByUsername(username: string) {
  return writers.find((writer) => writer.username === username) ?? null;
}
