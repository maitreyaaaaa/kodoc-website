import { createBrowserRouter } from "react-router-dom"
import { App } from "../App"
import { DashboardPage } from "../pages/DashboardPage"
import { AppointmentsPage } from "../pages/AppointmentsPage"
import { QueuePage } from "../pages/QueuePage"
import { PatientsPage } from "../pages/PatientsPage"
import { ConversationsPage } from "../pages/ConversationsPage"
import { DoctorsPage } from "../pages/DoctorsPage"
import { ServicesPage } from "../pages/ServicesPage"
import { ConsultationsPage } from "../pages/ConsultationsPage"
import { RemindersPage } from "../pages/RemindersPage"
import { ReportsPage } from "../pages/ReportsPage"
import { SettingsPage } from "../pages/SettingsPage"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/:clinicSlug",
    element: <App />,
    children: [
      { path: "today", element: <DashboardPage /> },
      { path: "appointments", element: <AppointmentsPage /> },
      { path: "queue", element: <QueuePage /> },
      { path: "patients", element: <PatientsPage /> },
      { path: "conversations", element: <ConversationsPage /> },
      { path: "setup/doctors", element: <DoctorsPage /> },
      { path: "setup/services", element: <ServicesPage /> },
      { path: "consultations", element: <ConsultationsPage /> },
      { path: "reminders", element: <RemindersPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "settings", element: <SettingsPage /> },
    ],
  },
])
