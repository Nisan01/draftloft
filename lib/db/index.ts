import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

export * from "@/utils/db/schema/schema";

let db: ReturnType<typeof create> | undefined;

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL missing");
  return drizzle({ client: neon(url) });
}

/** One shared Drizzle client (Neon over HTTP). Server-side only. */
export function getDb() {
  return (db ??= create());
}
