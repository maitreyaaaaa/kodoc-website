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

const pageCopy: Record<Exclude<PageKey, "today">, { title: string; eyebrow: string; description: string; actionLabel: string }> = {
  appointments: {
    title: "Appointments",
    eyebrow: "Daily operations",
    description: "The full appointment list and booking flow will live here after the base dashboard is approved.",
    actionLabel: "New appointment",
  },
  queue: {
    title: "Queue",
    eyebrow: "Token system",
    description: "This page will expand the live token queue with arrivals, skipped tokens, and doctor-room movement.",
    actionLabel: "Advance queue",
  },
  patients: {
    title: "Patients",
    eyebrow: "Patient registry",
    description: "Patient search, profile history, and basic contact records will be added here next.",
    actionLabel: "Add patient",
  },
  conversations: {
    title: "Conversations",
    eyebrow: "WhatsApp handoff",
    description: "WhatsApp chat visibility and human takeover will connect here after the booking core exists.",
    actionLabel: "Connect WhatsApp",
  },
  doctors: {
    title: "Doctors",
    eyebrow: "Clinic setup",
    description: "Doctor profiles, working hours, breaks, leaves, slot duration, and assigned services will be managed here.",
    actionLabel: "Add doctor",
  },
  services: {
    title: "Services",
    eyebrow: "Clinic setup",
    description: "Consultation types, durations, and service-doctor assignments will be configured here.",
    actionLabel: "Add service",
  },
  consultations: {
    title: "Consultations",
    eyebrow: "Coming next",
    description: "Structured doctor notes and patient medical history are part of V1, but not part of this dashboard base.",
    actionLabel: "Start consultation",
  },
  reminders: {
    title: "Reminders",
    eyebrow: "Coming later",
    description: "Reminder rules, logs, and WhatsApp follow-ups will be added after booking and queue flows are stable.",
    actionLabel: "Configure reminders",
  },
  reports: {
    title: "Reports",
    eyebrow: "Coming later",
    description: "Operational analytics will stay simple: source mix, no-show rate, doctor load, and daily appointment trends.",
    actionLabel: "View report",
  },
  settings: {
    title: "Settings",
    eyebrow: "Clinic admin",
    description: "Clinic profile, users, connection status, and safe operational settings will be managed here.",
    actionLabel: "Edit settings",
  },
};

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
