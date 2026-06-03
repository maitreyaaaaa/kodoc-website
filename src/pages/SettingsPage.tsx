import { FormEvent, useEffect, useMemo, useState } from "react";
import { MessageCircle, ShieldCheck, UserPlus } from "lucide-react";
import {
  assignAdminUser,
  deactivateAdminUser,
  listAdminUsers,
  updateAdminUser,
  type AdminUser,
  type ClinicUserRole,
} from "../lib/adminUsersApi";
import { useAuth } from "../store/AuthContext";
import { useClinicData } from "../store/ClinicDataContext";
import type { Clinic } from "../types/clinic";

const roleLabels: Record<ClinicUserRole, string> = {
  admin: "Admin",
  receptionist: "Receptionist",
  doctor: "Doctor",
};

const whatsappStatusCopy: Record<Clinic["whatsappStatus"], string> = {
  connected: "Connected",
  disconnected: "Disconnected",
  needs_scan: "Needs QR scan",
};

export function SettingsPage() {
  const { profile } = useAuth();
  const { auditLogs, clinic, setConfirmationMode, setWhatsappStatus, updateClinicProfile } = useClinicData();

  const [profileForm, setProfileForm] = useState({
    name: clinic.name,
    phone: clinic.phone,
    address: clinic.address,
    city: clinic.city,
    website: clinic.website ?? "",
    maxAdvanceBookingDays: String(clinic.maxAdvanceBookingDays),
  });
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userForm, setUserForm] = useState({
    userId: "",
    fullName: "",
    role: "receptionist" as ClinicUserRole,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const pendingUsers = useMemo(
    () => adminUsers.filter((user) => user.account_status === "pending"),
    [adminUsers],
  );
  const clinicUsers = useMemo(
    () => adminUsers.filter((user) => user.clinic_id === profile?.clinic_id),
    [adminUsers, profile?.clinic_id],
  );

  async function loadUsers() {
    setUsersLoading(true);
    setError("");
    try {
      const users = await listAdminUsers();
      setAdminUsers(users);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load users.");
    } finally {
      setUsersLoading(false);
    }
  }

  useEffect(() => {
    if (profile?.roles.includes("admin")) void loadUsers();
  }, [profile?.id]);

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const days = Number(profileForm.maxAdvanceBookingDays);
    if (!profileForm.name.trim() || !profileForm.phone.trim() || !Number.isFinite(days) || days <= 0) {
      setMessage("");
      setError("Clinic name, phone, and booking window are required.");
      return;
    }

    updateClinicProfile({
      name: profileForm.name,
      phone: profileForm.phone,
      address: profileForm.address,
      city: profileForm.city,
      website: profileForm.website,
      maxAdvanceBookingDays: days,
    });
    setError("");
    setMessage("Clinic profile updated locally.");
  }

  async function handleUserSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!profile?.clinic_id) {
      setError("Your account is not linked to a clinic.");
      return;
    }

    if (!userForm.userId || !userForm.fullName.trim()) {
      setError("Select a pending user and enter their full name.");
      return;
    }

    try {
      const user = await assignAdminUser({
        userId: userForm.userId,
        clinicId: profile.clinic_id,
        roles: [userForm.role],
        fullName: userForm.fullName,
      });
      setAdminUsers((current) => current.map((item) => (item.id === user.id ? user : item)));
      setUserForm({ userId: "", fullName: "", role: "receptionist" });
      setMessage(`${user.full_name} assigned as ${roleLabels[user.roles[0] ?? "receptionist"]}.`);
    } catch (assignError) {
      setError(assignError instanceof Error ? assignError.message : "Could not assign user.");
    }
  }

  async function handleRoleChange(user: AdminUser, role: ClinicUserRole) {
    setError("");
    setMessage("");
    try {
      const updated = await updateAdminUser(user.id, { roles: [role] });
      setAdminUsers((current) => current.map((item) => (item.id === user.id ? updated : item)));
      setMessage(`${updated.full_name} updated to ${roleLabels[role]}.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update user.");
    }
  }

  async function handleStatusAction(user: AdminUser) {
    setError("");
    setMessage("");
    try {
      const updated =
        user.account_status === "active"
          ? await deactivateAdminUser(user.id)
          : await updateAdminUser(user.id, { accountStatus: "active" });
      setAdminUsers((current) => current.map((item) => (item.id === user.id ? updated : item)));
      setMessage(`${updated.full_name} is now ${updated.account_status}.`);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Could not update account status.");
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Clinic admin</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Settings</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Manage clinic setup, backend-backed user access, WhatsApp connection state, confirmation behavior, and audit
          history.
        </p>
        {message ? (
          <p className="mt-4 rounded-md bg-teal-50 px-3 py-2 text-sm font-medium text-clinic-teal">{message}</p>
        ) : null}
        {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p> : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          <section className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-clinic-ink">Clinic Profile</h2>
            <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={handleProfileSubmit}>
              <input
                value={profileForm.name}
                onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal md:col-span-2"
                placeholder="Clinic name"
                aria-label="Clinic name"
              />
              <input
                value={profileForm.phone}
                onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Clinic phone"
                aria-label="Clinic phone"
              />
              <input
                value={profileForm.city}
                onChange={(event) => setProfileForm((current) => ({ ...current, city: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="City"
                aria-label="City"
              />
              <input
                value={profileForm.website}
                onChange={(event) => setProfileForm((current) => ({ ...current, website: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Website"
                aria-label="Website"
              />
              <input
                value={profileForm.maxAdvanceBookingDays}
                onChange={(event) =>
                  setProfileForm((current) => ({ ...current, maxAdvanceBookingDays: event.target.value }))
                }
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Booking window days"
                aria-label="Booking window days"
                inputMode="numeric"
              />
              <textarea
                value={profileForm.address}
                onChange={(event) => setProfileForm((current) => ({ ...current, address: event.target.value }))}
                className="min-h-20 rounded-md border border-clinic-line px-3 py-2 text-sm outline-none focus:border-clinic-teal md:col-span-2"
                placeholder="Clinic address"
                aria-label="Clinic address"
              />
              <button
                type="submit"
                className="min-h-10 rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white md:w-max"
              >
                Save profile
              </button>
            </form>
          </section>

          <section className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">Users</h2>
                <p className="mt-1 text-sm text-clinic-muted">
                  Active clinic accounts are managed through the Supabase Edge Function.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadUsers()}
                disabled={usersLoading}
                className="min-h-9 rounded-md border border-clinic-line bg-white px-3 text-xs font-semibold text-clinic-ink disabled:text-slate-400"
              >
                {usersLoading ? "Loading..." : "Refresh"}
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-3 font-semibold">Name</th>
                    <th className="px-3 py-3 font-semibold">Email</th>
                    <th className="px-3 py-3 font-semibold">Role</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinic-line">
                  {clinicUsers.map((user) => {
                    const role = user.roles.find((item): item is ClinicUserRole => item in roleLabels) ?? "receptionist";
                    return (
                      <tr key={user.id}>
                        <td className="whitespace-nowrap px-3 py-3 font-semibold text-clinic-ink">{user.full_name}</td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600">{user.email}</td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <select
                            value={role}
                            onChange={(event) => void handleRoleChange(user, event.target.value as ClinicUserRole)}
                            className="min-h-9 rounded-md border border-clinic-line bg-white px-2 text-xs font-semibold text-clinic-ink"
                            aria-label={`Role for ${user.full_name}`}
                          >
                            <option value="admin">Admin</option>
                            <option value="receptionist">Receptionist</option>
                            <option value="doctor">Doctor</option>
                          </select>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span
                            className={`rounded-md px-2 py-1 text-xs font-medium ${
                              user.account_status === "active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {user.account_status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <button
                            type="button"
                            onClick={() => void handleStatusAction(user)}
                            className="min-h-9 rounded-md border border-clinic-line bg-white px-3 text-xs font-semibold text-clinic-ink"
                          >
                            {user.account_status === "active" ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!clinicUsers.length ? (
                    <tr>
                      <td className="px-3 py-6 text-sm text-clinic-muted" colSpan={5}>
                        No active clinic users loaded yet.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
                <UserPlus className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">Assign Pending User</h2>
                <p className="text-sm text-clinic-muted">{pendingUsers.length} pending signup(s)</p>
              </div>
            </div>
            <form className="mt-4 space-y-3" onSubmit={handleUserSubmit}>
              <select
                value={userForm.userId}
                onChange={(event) => setUserForm((current) => ({ ...current, userId: event.target.value }))}
                className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                aria-label="Pending user"
              >
                <option value="">Select pending signup</option>
                {pendingUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.email}
                  </option>
                ))}
              </select>
              <input
                value={userForm.fullName}
                onChange={(event) => setUserForm((current) => ({ ...current, fullName: event.target.value }))}
                className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Full name"
                aria-label="User full name"
              />
              <select
                value={userForm.role}
                onChange={(event) => setUserForm((current) => ({ ...current, role: event.target.value as ClinicUserRole }))}
                className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                aria-label="User role"
              >
                <option value="admin">Admin</option>
                <option value="receptionist">Receptionist</option>
                <option value="doctor">Doctor</option>
              </select>
              <button
                type="submit"
                disabled={!pendingUsers.length}
                className="min-h-10 w-full rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white disabled:bg-slate-300 disabled:text-slate-500"
              >
                Assign user
              </button>
            </form>
          </section>

          <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
                <MessageCircle className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">WhatsApp Connection</h2>
                <p className="text-sm text-clinic-muted">{whatsappStatusCopy[clinic.whatsappStatus]}</p>
              </div>
            </div>
            <div className="mt-4 rounded-md border border-dashed border-clinic-line bg-slate-50 p-3 text-sm text-clinic-muted">
              QR pairing and external sending require the bot server. These buttons only update local status.
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setWhatsappStatus("needs_scan")}
                className="min-h-9 rounded-md border border-clinic-line bg-white px-2 text-xs font-semibold text-clinic-ink"
              >
                QR scan
              </button>
              <button
                type="button"
                onClick={() => setWhatsappStatus("connected")}
                className="min-h-9 rounded-md bg-clinic-teal px-2 text-xs font-semibold text-white"
              >
                Connected
              </button>
              <button
                type="button"
                onClick={() => setWhatsappStatus("disconnected")}
                className="min-h-9 rounded-md border border-clinic-line bg-white px-2 text-xs font-semibold text-clinic-ink"
              >
                Disconnect
              </button>
            </div>
          </section>

          <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">Booking Confirmation</h2>
                <p className="text-sm text-clinic-muted">Current mode: {clinic.confirmationMode}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmationMode("auto")}
                className={`min-h-10 rounded-md px-3 text-sm font-semibold ${
                  clinic.confirmationMode === "auto"
                    ? "bg-clinic-teal text-white"
                    : "border border-clinic-line bg-white text-clinic-ink"
                }`}
              >
                Auto-confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmationMode("manual")}
                className={`min-h-10 rounded-md px-3 text-sm font-semibold ${
                  clinic.confirmationMode === "manual"
                    ? "bg-clinic-teal text-white"
                    : "border border-clinic-line bg-white text-clinic-ink"
                }`}
              >
                Manual review
              </button>
            </div>
          </section>

          <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
            <h2 className="text-base font-semibold text-clinic-ink">Audit Log</h2>
            <div className="mt-4 max-h-96 space-y-3 overflow-y-auto">
              {auditLogs.map((entry) => (
                <article key={entry.id} className="rounded-md border border-clinic-line p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-clinic-ink">{entry.action}</p>
                    <p className="shrink-0 text-xs text-clinic-muted">{entry.createdAt}</p>
                  </div>
                  <p className="mt-1 text-xs text-clinic-muted">
                    {entry.entityType} - {entry.entityLabel} - {entry.userName}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-600">{entry.detail}</p>
                </article>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}

