import { FormEvent, useState } from "react";
import { MessageCircle, ShieldCheck, UserPlus } from "lucide-react";
import { useClinicData } from "../store/ClinicDataContext";
import type { Clinic, ClinicUserRole } from "../types/clinic";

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
  const {
    auditLogs,
    clinic,
    clinicUsers,
    addClinicUser,
    setConfirmationMode,
    setWhatsappStatus,
    toggleClinicUserStatus,
    updateClinicProfile,
  } = useClinicData();

  const [profileForm, setProfileForm] = useState({
    name: clinic.name,
    phone: clinic.phone,
    address: clinic.address,
    city: clinic.city,
    website: clinic.website ?? "",
    maxAdvanceBookingDays: String(clinic.maxAdvanceBookingDays),
  });
  const [userForm, setUserForm] = useState({
    name: "",
    username: "",
    role: "receptionist" as ClinicUserRole,
  });
  const [message, setMessage] = useState("");

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const days = Number(profileForm.maxAdvanceBookingDays);
    if (!profileForm.name.trim() || !profileForm.phone.trim() || !Number.isFinite(days) || days <= 0) {
      setMessage("Clinic name, phone, and booking window are required.");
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
    setMessage("Clinic profile updated locally.");
  }

  function handleUserSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userForm.name.trim() || !userForm.username.trim()) {
      setMessage("Name and username are required.");
      return;
    }

    const user = addClinicUser(userForm);
    setUserForm({ name: "", username: "", role: "receptionist" });
    setMessage(`${user.name} added as ${roleLabels[user.role]}.`);
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Clinic admin</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Settings</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Manage local clinic setup, user access, WhatsApp connection state, confirmation behavior, and audit history.
          These controls are mocked until Supabase Auth and the bot backend are connected.
        </p>
        {message ? <p className="mt-4 rounded-md bg-teal-50 px-3 py-2 text-sm font-medium text-clinic-teal">{message}</p> : null}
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
            <h2 className="text-base font-semibold text-clinic-ink">Users</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-3 font-semibold">Name</th>
                    <th className="px-3 py-3 font-semibold">Username</th>
                    <th className="px-3 py-3 font-semibold">Role</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinic-line">
                  {clinicUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-clinic-ink">{user.name}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-600">{user.username}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-600">{roleLabels[user.role]}</td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span
                          className={`rounded-md px-2 py-1 text-xs font-medium ${
                            user.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <button
                          type="button"
                          onClick={() => toggleClinicUserStatus(user.id)}
                          className="min-h-9 rounded-md border border-clinic-line bg-white px-3 text-xs font-semibold text-clinic-ink"
                        >
                          {user.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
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
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
                <UserPlus className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">Add User</h2>
                <p className="text-sm text-clinic-muted">Mock user creation only.</p>
              </div>
            </div>
            <form className="mt-4 space-y-3" onSubmit={handleUserSubmit}>
              <input
                value={userForm.name}
                onChange={(event) => setUserForm((current) => ({ ...current, name: event.target.value }))}
                className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Full name"
                aria-label="User full name"
              />
              <input
                value={userForm.username}
                onChange={(event) => setUserForm((current) => ({ ...current, username: event.target.value }))}
                className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Username"
                aria-label="Username"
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
              <button type="submit" className="min-h-10 w-full rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white">
                Add user
              </button>
            </form>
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
                    {entry.entityType} · {entry.entityLabel} · {entry.userName}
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
