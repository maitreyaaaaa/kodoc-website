import { useMemo, useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import type { PageKey } from "./components/layout/Sidebar";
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
import { ClinicDataProvider } from "./store/ClinicDataContext";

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

export function App() {
  const [activePage, setActivePage] = useState<PageKey>(getPageFromPath);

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

  function handleNavigate(page: PageKey) {
    setActivePage(page);
    const setupPath = page === "doctors" || page === "services" ? `setup/${page}` : page;
    const path = `/greenleaf-family-clinic/${page === "today" ? "today" : setupPath}`;
    window.history.pushState(null, "", path);
  }

  return (
    <ClinicDataProvider>
      <AppShell activePage={activePage} onNavigate={handleNavigate}>
        {currentView}
      </AppShell>
    </ClinicDataProvider>
  );
}
