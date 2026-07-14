import { Bell, LogOut, Menu, Plus, Search, UserRound } from "lucide-react";
import { getTodayLabel } from "../../lib/format";
import { useAuth } from "../../store/AuthContext";
import { useClinicData } from "../../store/ClinicDataContext";

interface TopBarProps {
  onMenuClick: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { clinic, userProfile } = useClinicData();
  const { profile, signOut, user } = useAuth();
  const displayName = profile?.full_name ?? user?.email ?? userProfile.name;
  const roleLabel = profile?.roles.includes("receptionist")
    ? "Receptionist"
    : profile?.roles.includes("doctor")
      ? "Doctor"
      : "Clinic admin";

  return (
    <header className="sticky top-0 z-20 border-b border-clinic-line bg-white/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-white/80 lg:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex size-10 items-center justify-center rounded-md border border-clinic-line text-slate-600 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-clinic-ink">{clinic.name}</p>
          <p className="text-xs text-clinic-muted">{getTodayLabel()}</p>
        </div>

        <label className="hidden min-w-64 items-center gap-2 rounded-md border border-clinic-line bg-slate-50 px-3 py-2 text-sm text-slate-500 md:flex">
          <Search className="size-4" aria-hidden="true" />
          <input
            className="w-full bg-transparent outline-none placeholder:text-slate-400"
            placeholder="Search patients, tokens, doctors"
            aria-label="Search patients, tokens, doctors"
          />
        </label>

        <button
          type="button"
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-clinic-teal px-3 text-sm font-semibold text-white hover:bg-clinic-tealDark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-teal"
          aria-label="New Appointment"
          title="New Appointment"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">New Appointment</span>
        </button>

        <button
          type="button"
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-clinic-line bg-white px-3 text-sm font-semibold text-clinic-ink hover:bg-slate-50"
          aria-label="Add Patient"
          title="Add Patient"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add Patient</span>
        </button>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-md border border-clinic-line bg-white text-slate-600"
          aria-label="Notifications"
        >
          <Bell className="size-4" aria-hidden="true" />
        </button>

        <div className="hidden items-center gap-2 rounded-md border border-clinic-line bg-white px-3 py-2 md:flex">
          <UserRound className="size-4 text-slate-500" aria-hidden="true" />
          <div>
            <p className="max-w-44 truncate text-xs font-semibold text-clinic-ink">{displayName}</p>
            <p className="text-[11px] text-clinic-muted">{roleLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex size-10 items-center justify-center rounded-md border border-clinic-line bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Sign out"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
