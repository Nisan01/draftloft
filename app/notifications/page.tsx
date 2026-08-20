import { notifications } from "@/lib/utils/mock-data";

export default function NotificationsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Notifications</h1>
      <div className="mt-8 grid gap-3">
        {notifications.map((notification) => (
          <article className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4" key={notification.id}>
            <h2 className="font-semibold">{notification.title}</h2>
            <p className="mt-1 text-[var(--muted)]">{notification.body}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
