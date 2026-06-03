import type { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
}

export function MetricCard({ label, value, detail, icon }: MetricCardProps) {
  return (
    <article className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-clinic-muted">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-clinic-ink">{value}</p>
        </div>
        <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-xs text-clinic-muted">{detail}</p>
    </article>
  );
}
