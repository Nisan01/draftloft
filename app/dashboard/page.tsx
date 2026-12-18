import { redirect } from "next/navigation";

/** The writer dashboard now lives in Account, under My writing. */
export default function Dashboard() {
  redirect("/account#writing");
}
