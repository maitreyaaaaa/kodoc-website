import type { AccountRole } from "../store/AuthContext";
import { supabase, supabaseFunctionsUrl } from "./supabase";

export type ClinicUserRole = Extract<AccountRole, "admin" | "receptionist" | "doctor">;
export type AccountStatus = "pending" | "active" | "inactive";

export interface AdminUser {
  id: string;
  clinic_id: string | null;
  roles: ClinicUserRole[];
  full_name: string;
  username: string | null;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  account_status: AccountStatus;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}

async function requestAdminUsers<T>(path: string, options: RequestInit = {}) {
  if (!supabase || !supabaseFunctionsUrl) throw new Error("Supabase is not configured.");

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) throw new Error("You must be signed in to manage users.");

  const response = await fetch(`${supabaseFunctionsUrl}/admin-users${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  const body = (await response.json().catch(() => ({}))) as { data?: T } & ApiErrorBody;

  if (!response.ok) {
    throw new Error(body.error?.message ?? "Request failed.");
  }

  return body.data as T;
}

export function listAdminUsers() {
  return requestAdminUsers<AdminUser[]>("");
}

export function assignAdminUser(input: {
  userId: string;
  clinicId: string;
  roles: ClinicUserRole[];
  fullName: string;
}) {
  return requestAdminUsers<AdminUser>("/assign", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateAdminUser(
  userId: string,
  input: {
    fullName?: string;
    roles?: ClinicUserRole[];
    accountStatus?: AccountStatus;
  },
) {
  return requestAdminUsers<AdminUser>(`/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deactivateAdminUser(userId: string) {
  return requestAdminUsers<AdminUser>(`/${userId}/deactivate`, {
    method: "POST",
  });
}

