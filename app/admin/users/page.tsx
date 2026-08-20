import { UserTable } from "../_components/user-table";

export default function AdminUsersPage() {
  return (
    <main>
      <h1 className="text-4xl font-semibold">Users</h1>
      <UserTable />
    </main>
  );
}
