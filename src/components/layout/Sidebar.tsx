import {
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ListOrdered,
  MessageCircle,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";

export type PageKey =
  | "today"
  | "appointments"
  | "queue"
  | "patients"
  | "conversations"
  | "doctors"
  | "services"
  | "consultations"
  | "reminders"
  | "reports"
  | "settings";

interface SidebarProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  allowedPages?: Set<PageKey>;
  mobile?: boolean;
}

const primaryNav = [
  { key: "today", label: "Dashboard", icon: LayoutDashboard },
  { key: "appointments", label: "Appointments", icon: CalendarDays },
  { key: "queue", label: "Queue", icon: ListOrdered },
  { key: "patients", label: "Patients", icon: Users },
  { key: "conversations", label: "Conversations", icon: MessageCircle },
] satisfies Array<{ key: PageKey; label: string; icon: typeof LayoutDashboard }>;

const setupNav = [
  { key: "doctors", label: "Doctors", icon: Stethoscope },
  { key: "services", label: "Services", icon: ClipboardList },
] satisfies Array<{ key: PageKey; label: string; icon: typeof LayoutDashboard }>;

const futureNav = [
  { key: "consultations", label: "Consultations", icon: FileText },
  { key: "reminders", label: "Reminders", icon: Bell },
  { key: "reports", label: "Reports", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
] satisfies Array<{ key: PageKey; label: string; icon: typeof LayoutDashboard }>;

function NavButton({
  item,
  active,
  onNavigate,
}: {
  item: { key: PageKey; label: string; icon: typeof LayoutDashboard };
  active: boolean;
  onNavigate: (page: PageKey) => void;
}) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={() => onNavigate(item.key)}
      className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-teal ${
        active
          ? "bg-clinic-teal text-white"
          : "text-slate-600 hover:bg-slate-100 hover:text-clinic-ink"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </button>
  );
}

export function Sidebar({ activePage, onNavigate, allowedPages, mobile = false }: SidebarProps) {
  const filterAllowed = (items: Array<{ key: PageKey; label: string; icon: typeof LayoutDashboard }>) =>
    allowedPages ? items.filter((item) => allowedPages.has(item.key)) : items;
  const primaryItems = filterAllowed(primaryNav);
  const setupItems = filterAllowed(setupNav);
  const futureItems = filterAllowed(futureNav);

  return (
    <aside
      className={`w-72 shrink-0 border-r border-clinic-line bg-white px-4 py-5 ${
        mobile ? "block h-full" : "hidden lg:block"
      }`}
    >
      <div className="flex items-center gap-3 px-2">
        <div className="flex size-10 items-center justify-center rounded-lg bg-clinic-teal text-sm font-bold text-white">
          K
        </div>
        <div>
          <p className="text-sm font-semibold text-clinic-ink">Kodac</p>
          <p className="text-xs text-clinic-muted">Clinic operations</p>
        </div>
      </div>

      <nav className="mt-8 space-y-6" aria-label="Main navigation">
        {primaryItems.length ? (
          <div className="space-y-1">
            {primaryItems.map((item) => (
              <NavButton
                key={item.key}
                item={item}
                active={activePage === item.key}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : null}

        {setupItems.length ? (
          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase text-slate-400">Setup</p>
            <div className="space-y-1">
              {setupItems.map((item) => (
                <NavButton
                  key={item.key}
                  item={item}
                  active={activePage === item.key}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        ) : null}

        {futureItems.length ? (
          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase text-slate-400">Next modules</p>
            <div className="space-y-1">
              {futureItems.map((item) => (
                <NavButton
                  key={item.key}
                  item={item}
                  active={activePage === item.key}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        ) : null}
      </nav>
    </aside>
  );
}
