import { useEffect } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import type { PageKey } from "./components/layout/Sidebar";
import { ClinicDataProvider } from "./store/ClinicDataContext";

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { clinicSlug } = useParams();

  // Redirect to a default clinic if none is provided
  useEffect(() => {
    if (location.pathname === "/") {
      navigate("/greenleaf-family-clinic/today", { replace: true });
    }
  }, [location, navigate]);

  const activePage: PageKey = (() => {
    const path = location.pathname;
    if (path.includes("/today")) return "today";
    if (path.includes("/appointments")) return "appointments";
    if (path.includes("/queue")) return "queue";
    if (path.includes("/patients")) return "patients";
    if (path.includes("/conversations")) return "conversations";
    if (path.includes("/setup/doctors")) return "doctors";
    if (path.includes("/setup/services")) return "services";
    if (path.includes("/consultations")) return "consultations";
    if (path.includes("/reminders")) return "reminders";
    if (path.includes("/reports")) return "reports";
    if (path.includes("/settings")) return "settings";
    return "today";
  })();

  function handleNavigate(page: PageKey) {
    const slug = clinicSlug || "greenleaf-family-clinic";
    const setupPath = page === "doctors" || page === "services" ? `setup/${page}` : page;
    navigate(`/${slug}/${setupPath}`);
  }

  return (
    <ClinicDataProvider>
      <AppShell activePage={activePage} onNavigate={handleNavigate}>
        <Outlet />
      </AppShell>
    </ClinicDataProvider>
  );
}
