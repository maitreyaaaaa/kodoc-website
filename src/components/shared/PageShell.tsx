import type { ReactNode } from "react";

interface PageShellProps {
  title: string;
  eyebrow?: string;
  description: string;
  actionLabel?: string;
  children?: ReactNode;
}

export function PageShell({ title, eyebrow, description, actionLabel, children }: PageShellProps) {
  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-6 shadow-sm">
        {eyebrow ? <p className="text-xs font-semibold uppercase text-clinic-teal">{eyebrow}</p> : null}
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-clinic-ink text-balance">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-clinic-muted text-pretty">{description}</p>
          </div>
          {actionLabel ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-10 items-center justify-center rounded-md border border-clinic-line bg-slate-50 px-4 text-sm font-semibold text-slate-500"
            >
              {actionLabel}
            </button>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}
