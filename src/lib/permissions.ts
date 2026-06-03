import type { PageKey } from "../components/layout/Sidebar";
import type { AccountRole } from "../store/AuthContext";

const rolePageAccess: Record<AccountRole, PageKey[]> = {
  admin: [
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
  ],
  receptionist: ["today", "appointments", "queue", "patients", "conversations"],
  doctor: ["today", "consultations"],
  super_admin: [],
};

export function getAllowedPages(roles: AccountRole[]) {
  const allowed = new Set<PageKey>();
  roles.forEach((role) => {
    rolePageAccess[role].forEach((page) => allowed.add(page));
  });
  return allowed;
}

export function canAccessPage(roles: AccountRole[], page: PageKey) {
  return getAllowedPages(roles).has(page);
}

export function getDefaultPage(roles: AccountRole[]): PageKey | null {
  if (roles.includes("admin") || roles.includes("receptionist")) return "today";
  if (roles.includes("doctor")) return "consultations";
  return null;
}

