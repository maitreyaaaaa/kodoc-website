import { PageShell } from "../components/shared/PageShell";

interface PlaceholderPageProps {
  title: string;
  eyebrow: string;
  description: string;
  actionLabel: string;
}

export function PlaceholderPage({ title, eyebrow, description, actionLabel }: PlaceholderPageProps) {
  return (
    <PageShell title={title} eyebrow={eyebrow} description={description} actionLabel={actionLabel}>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="mt-4 h-8 rounded bg-slate-100" />
          <div className="mt-3 h-3 rounded bg-slate-100" />
        </div>
        <div className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="mt-4 h-8 rounded bg-slate-100" />
          <div className="mt-3 h-3 rounded bg-slate-100" />
        </div>
        <div className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="h-3 w-20 rounded bg-slate-200" />
          <div className="mt-4 h-8 rounded bg-slate-100" />
          <div className="mt-3 h-3 rounded bg-slate-100" />
        </div>
      </div>
    </PageShell>
  );
}
