import { AdminSidebar } from "./_components/admin-sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 md:grid-cols-[240px_1fr] md:px-10">
      <AdminSidebar />
      {children}
    </div>
  );
}
