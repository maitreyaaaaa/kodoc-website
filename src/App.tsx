import { useEffect, useMemo, useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import type { PageKey } from "./components/layout/Sidebar";
import { canAccessPage, getAllowedPages, getDefaultPage } from "./lib/permissions";
import { DashboardPage } from "./pages/DashboardPage";
import { AppointmentsPage } from "./pages/AppointmentsPage";
import { PatientsPage } from "./pages/PatientsPage";
import { QueuePage } from "./pages/QueuePage";
import { DoctorsPage } from "./pages/DoctorsPage";
import { ServicesPage } from "./pages/ServicesPage";
import { ConsultationsPage } from "./pages/ConsultationsPage";
import { ConversationsPage } from "./pages/ConversationsPage";
import { RemindersPage } from "./pages/RemindersPage";
import { ReportsPage } from "./pages/ReportsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AuthPage } from "./pages/AuthPage";
import { useAuth } from "./store/AuthContext";
import { ClinicDataProvider } from "./store/ClinicDataContext";
import { AccountStatePage } from "./pages/AccountStatePage";

const routePageKeys = new Set<PageKey>([
  "today",
  "appointments",
  "queue",
  "patients",
  "conversations",
  "doctors",
  "services",
  "consultations",
  "reminders",
  "reports",
  "settings",
]);

function getPageFromPath(): PageKey {
  const lastSegment = window.location.pathname.split("/").filter(Boolean).at(-1);
  if (!lastSegment || lastSegment === "greenleaf-family-clinic") return "today";
  if (routePageKeys.has(lastSegment as PageKey)) return lastSegment as PageKey;
  return "today";
}

function getClinicSlugFromPath() {
  return window.location.pathname.split("/").filter(Boolean)[0] ?? "";
}

export function App() {
  const { loading, user, profile, profileStatus } = useAuth();
  const [activePage, setActivePage] = useState<PageKey>(getPageFromPath);
  const roles = profile?.roles ?? [];
  const allowedPages = useMemo(() => getAllowedPages(roles), [roles]);
  const isDoctorOnly = roles.includes("doctor") && !roles.includes("admin") && !roles.includes("receptionist");

  const currentView = useMemo(() => {
    if (activePage === "today") return <DashboardPage />;
    if (activePage === "appointments") return <AppointmentsPage />;
    if (activePage === "queue") return <QueuePage />;
    if (activePage === "patients") return <PatientsPage />;
    if (activePage === "doctors") return <DoctorsPage />;
    if (activePage === "services") return <ServicesPage />;
    if (activePage === "consultations") return <ConsultationsPage />;
    if (activePage === "conversations") return <ConversationsPage />;
    if (activePage === "reminders") return <RemindersPage />;
    if (activePage === "reports") return <ReportsPage />;
    if (activePage === "settings") return <SettingsPage />;
    return <DashboardPage />;
  }, [activePage]);

  useEffect(() => {
    if (profileStatus !== "active" || !profile?.clinic) return;

    const requestedSlug = getClinicSlugFromPath();
    if (requestedSlug && requestedSlug !== profile.clinic.slug) {
      const defaultPage = getDefaultPage(roles) ?? "today";
      const setupPath = defaultPage === "doctors" || defaultPage === "services" ? `setup/${defaultPage}` : defaultPage;
      window.history.replaceState(null, "", `/${profile.clinic.slug}/${defaultPage === "today" ? "today" : setupPath}`);
      setActivePage(defaultPage);
    }
  }, [profile, profileStatus, roles]);

  function handleNavigate(page: PageKey) {
    setActivePage(page);
    const setupPath = page === "doctors" || page === "services" ? `setup/${page}` : page;
    const clinicSlug = profile?.clinic?.slug ?? "greenleaf-family-clinic";
    const path = `/${clinicSlug}/${page === "today" ? "today" : setupPath}`;
    window.history.pushState(null, "", path);
  }

  if (loading || profileStatus === "loading") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-clinic-canvas px-4 text-clinic-ink">
        <div className="rounded-lg border border-clinic-line bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-semibold text-clinic-ink">Checking session</p>
          <p className="mt-2 text-sm text-clinic-muted">Preparing your clinic dashboard.</p>
        </div>
      </main>
    );
  }

  if (!user) return <AuthPage />;
  if (profileStatus === "pending") return <AccountStatePage state="pending" />;
  if (profileStatus === "inactive") return <AccountStatePage state="inactive" />;
  if (profileStatus === "missing" || profileStatus === "error") return <AccountStatePage state="missing" />;
  if (profileStatus !== "active") return <AccountStatePage state="missing" />;
  if (isDoctorOnly) return <AccountStatePage state="access-denied" />;
  if (!canAccessPage(roles, activePage)) return <AccountStatePage state="access-denied" />;

  return (
    <ClinicDataProvider>
      <AppShell activePage={activePage} onNavigate={handleNavigate} allowedPages={allowedPages}>
        {currentView}
      </AppShell>
    </ClinicDataProvider>
  );
}
