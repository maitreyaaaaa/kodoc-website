import { AlertTriangle, CheckCircle2, CircleDot } from "lucide-react";
import { useClinicData } from "../../store/ClinicDataContext";

const toneClass = {
  normal: "bg-slate-100 text-slate-600",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
};

const toneIcon = {
  normal: CircleDot,
  warning: AlertTriangle,
  danger: AlertTriangle,
};

export function ActionPanel() {
  const { frontDeskActions } = useClinicData();

  return (
    <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
      <div className="border-b border-clinic-line px-4 py-3">
        <h2 className="text-base font-semibold text-clinic-ink">Front Desk Actions</h2>
        <p className="text-sm text-clinic-muted">Items that need attention today.</p>
      </div>
      <div className="space-y-3 p-4">
        {frontDeskActions.map((action) => {
          const Icon = toneIcon[action.tone];

          return (
            <div key={action.id} className="flex gap-3 rounded-md border border-clinic-line p-3">
              <div className={`flex size-8 shrink-0 items-center justify-center rounded-md ${toneClass[action.tone]}`}>
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-clinic-ink">{action.title}</p>
                <p className="mt-1 text-xs leading-5 text-clinic-muted">{action.detail}</p>
              </div>
            </div>
          );
        })}

        <div className="flex gap-3 rounded-md border border-dashed border-clinic-line bg-slate-50 p-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-clinic-ink">WhatsApp handoff alerts</p>
            <p className="mt-1 text-xs leading-5 text-clinic-muted">
              Manual takeover appears here after WhatsApp is connected.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
