import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminSidebar } from "./_components/admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "admin") notFound(); // do not reveal the admin area to others

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 md:grid-cols-[240px_1fr] md:px-10">
      <AdminSidebar />
      {children}
    </div>
  );
}
