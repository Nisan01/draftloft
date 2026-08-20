import { StatCard } from "@/components/ui/stat-card";

export function PlatformMetrics() {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      <StatCard label="Users" value="12.8k" />
      <StatCard label="Articles" value="3.4k" />
      <StatCard label="Reports pending" value="2" />
    </div>
  );
}
