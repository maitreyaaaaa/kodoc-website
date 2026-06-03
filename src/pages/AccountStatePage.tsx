import { Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth } from "../store/AuthContext";

interface AccountStatePageProps {
  state: "pending" | "inactive" | "missing" | "access-denied";
}

const stateCopy: Record<AccountStatePageProps["state"], { title: string; detail: string; icon: typeof Clock }> = {
  pending: {
    title: "Your account is waiting for approval",
    detail:
      "Your signup worked. A clinic admin needs to assign your clinic and role before you can open the dashboard.",
    icon: Clock,
  },
  inactive: {
    title: "This account is inactive",
    detail: "Contact your clinic admin or Kodoc support if you need access restored.",
    icon: ShieldAlert,
  },
  missing: {
    title: "Account profile is not ready",
    detail: "Your Supabase login exists, but the clinic profile row is missing or incomplete.",
    icon: ShieldAlert,
  },
  "access-denied": {
    title: "You do not have access to this area",
    detail: "Your current role does not include this dashboard module.",
    icon: ShieldCheck,
  },
};

export function AccountStatePage({ state }: AccountStatePageProps) {
  const { profile, signOut, refreshProfile } = useAuth();
  const copy = stateCopy[state];
  const Icon = copy.icon;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-clinic-canvas px-4 py-8 text-clinic-ink">
      <section className="w-full max-w-xl rounded-lg border border-clinic-line bg-white p-6 text-center shadow-panel">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-teal-50 text-clinic-teal">
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-clinic-ink text-balance">{copy.title}</h1>
        <p className="mt-3 text-sm leading-6 text-clinic-muted text-pretty">{copy.detail}</p>

        {profile?.email ? (
          <p className="mt-4 rounded-md bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
            Signed in as {profile.email}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => void refreshProfile()}
            className="min-h-10 rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white hover:bg-clinic-tealDark"
          >
            Check again
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="min-h-10 rounded-md border border-clinic-line bg-white px-4 text-sm font-semibold text-clinic-ink hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
      </section>
    </main>
  );
}

