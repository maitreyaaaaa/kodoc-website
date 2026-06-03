import { createClient } from "https://esm.sh/@supabase/supabase-js@2.107.0";

type Role = "admin" | "receptionist" | "doctor";
type AccountStatus = "pending" | "active" | "inactive";

interface UserProfile {
  id: string;
  clinic_id: string | null;
  roles: string[];
  full_name: string;
  email: string;
  account_status: AccountStatus;
  is_active: boolean;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
};

const allowedRoles = new Set<Role>(["admin", "receptionist", "doctor"]);

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function error(status: number, code: string, message: string, details?: Array<{ field: string; message: string }>) {
  return json(status, { error: { code, message, ...(details ? { details } : {}) } });
}

function normalizeRoles(value: unknown): Role[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const roles = value.filter((item): item is Role => typeof item === "string" && allowedRoles.has(item as Role));
  if (roles.length !== value.length) return null;
  return Array.from(new Set(roles));
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return error(500, "missing_env", "Supabase function environment is not configured.");
  }

  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return error(401, "unauthorized", "Missing Authorization header.");

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser();

  if (authError || !user) return error(401, "unauthorized", "Invalid or expired session.");

  const { data: actor, error: actorError } = await adminClient
    .from("users")
    .select("id, clinic_id, roles, full_name, email, account_status, is_active")
    .eq("id", user.id)
    .single<UserProfile>();

  if (actorError || !actor) return error(403, "profile_missing", "Your account profile is missing.");
  if (!actor.is_active || actor.account_status !== "active") {
    return error(403, "account_inactive", "Your account is not active.");
  }
  if (!actor.roles.includes("admin") || !actor.clinic_id) {
    return error(403, "forbidden", "Only active clinic admins can manage users.");
  }

  const url = new URL(request.url);
  const pathParts = url.pathname.split("/").filter(Boolean);
  const functionIndex = pathParts.findIndex((part) => part === "admin-users");
  const rest = functionIndex >= 0 ? pathParts.slice(functionIndex + 1) : [];

  async function writeAudit(action: string, target: UserProfile | null, detail: string) {
    await adminClient.from("audit_logs").insert({
      clinic_id: actor.clinic_id,
      user_id: actor.id,
      user_name: actor.full_name,
      user_roles: actor.roles,
      action,
      entity_type: "user",
      entity_id: target?.id ?? null,
      entity_label: target?.full_name ?? target?.email ?? null,
      detail,
    });
  }

  if (request.method === "GET" && rest.length === 0) {
    const { data, error: listError } = await adminClient
      .from("users")
      .select("id, clinic_id, roles, full_name, username, email, phone, avatar_url, account_status, is_active, last_login_at, created_at, updated_at")
      .or(`clinic_id.eq.${actor.clinic_id},account_status.eq.pending`)
      .order("created_at", { ascending: false });

    if (listError) return error(500, "list_failed", "Could not load clinic users.");
    return json(200, { data });
  }

  if (request.method === "POST" && rest[0] === "assign") {
    const body = await request.json().catch(() => null);
    const roles = normalizeRoles(body?.roles);
    const userId = typeof body?.userId === "string" ? body.userId : "";
    const clinicId = typeof body?.clinicId === "string" ? body.clinicId : "";
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";

    if (!userId || !clinicId || !roles || !fullName) {
      return error(422, "validation_error", "User, clinic, role, and full name are required.");
    }
    if (clinicId !== actor.clinic_id) {
      return error(403, "forbidden", "Admins can assign users only to their own clinic.");
    }

    const { data: existing, error: existingError } = await adminClient
      .from("users")
      .select("id, clinic_id, roles, full_name, email, account_status, is_active")
      .eq("id", userId)
      .single<UserProfile>();

    if (existingError || !existing) return error(404, "not_found", "User profile was not found.");
    if (existing.clinic_id && existing.clinic_id !== actor.clinic_id) {
      return error(409, "clinic_conflict", "User already belongs to another clinic.");
    }

    const { data, error: updateError } = await adminClient
      .from("users")
      .update({
        clinic_id: actor.clinic_id,
        roles,
        full_name: fullName,
        account_status: "active",
        is_active: true,
      })
      .eq("id", userId)
      .select("id, clinic_id, roles, full_name, username, email, phone, avatar_url, account_status, is_active, last_login_at, created_at, updated_at")
      .single<UserProfile>();

    if (updateError || !data) return error(500, "assign_failed", "Could not assign user.");
    await writeAudit("user.assigned", data, `${data.email} assigned as ${roles.join(", ")}.`);
    return json(200, { data });
  }

  if (request.method === "PATCH" && rest.length === 1) {
    const targetId = rest[0];
    const body = await request.json().catch(() => null);
    const updates: Record<string, unknown> = {};

    if (typeof body?.fullName === "string" && body.fullName.trim()) updates.full_name = body.fullName.trim();
    if (Array.isArray(body?.roles)) {
      const roles = normalizeRoles(body.roles);
      if (!roles) return error(422, "validation_error", "Roles must be admin, receptionist, or doctor.");
      updates.roles = roles;
    }
    if (typeof body?.accountStatus === "string") {
      if (!["pending", "active", "inactive"].includes(body.accountStatus)) {
        return error(422, "validation_error", "Account status is invalid.");
      }
      updates.account_status = body.accountStatus;
      updates.is_active = body.accountStatus === "active";
    }

    if (Object.keys(updates).length === 0) return error(400, "empty_update", "No valid fields were provided.");

    const { data: target, error: targetError } = await adminClient
      .from("users")
      .select("id, clinic_id, roles, full_name, email, account_status, is_active")
      .eq("id", targetId)
      .single<UserProfile>();

    if (targetError || !target) return error(404, "not_found", "User profile was not found.");
    if (target.clinic_id !== actor.clinic_id) return error(403, "forbidden", "Admins can update only their own clinic users.");

    const { data, error: updateError } = await adminClient
      .from("users")
      .update(updates)
      .eq("id", targetId)
      .select("id, clinic_id, roles, full_name, username, email, phone, avatar_url, account_status, is_active, last_login_at, created_at, updated_at")
      .single<UserProfile>();

    if (updateError || !data) return error(500, "update_failed", "Could not update user.");
    await writeAudit("user.updated", data, "User account settings updated.");
    return json(200, { data });
  }

  if (request.method === "POST" && rest.length === 2 && rest[1] === "deactivate") {
    const targetId = rest[0];

    if (targetId === actor.id) return error(409, "self_deactivate", "Admins cannot deactivate their own account.");

    const { data: target, error: targetError } = await adminClient
      .from("users")
      .select("id, clinic_id, roles, full_name, email, account_status, is_active")
      .eq("id", targetId)
      .single<UserProfile>();

    if (targetError || !target) return error(404, "not_found", "User profile was not found.");
    if (target.clinic_id !== actor.clinic_id) return error(403, "forbidden", "Admins can deactivate only their own clinic users.");

    const { data, error: updateError } = await adminClient
      .from("users")
      .update({ account_status: "inactive", is_active: false })
      .eq("id", targetId)
      .select("id, clinic_id, roles, full_name, username, email, phone, avatar_url, account_status, is_active, last_login_at, created_at, updated_at")
      .single<UserProfile>();

    if (updateError || !data) return error(500, "deactivate_failed", "Could not deactivate user.");
    await writeAudit("user.deactivated", data, `${data.email} deactivated.`);
    return json(200, { data });
  }

  return error(404, "not_found", "Endpoint not found.");
});

