# Kodoc V1 Dashboard Base Plan

Version 0.1 - June 2026

Purpose: define the first buildable base of Kodoc. This is not the full V1 product. This is the dashboard foundation we build first so later modules can attach cleanly.

## 1. Current Decision

The first product surface should be the clinic admin CRM dashboard.

This means the first build should focus on the user who runs the clinic day to day: clinic owner, manager, or senior receptionist. The dashboard must make the clinic's daily operations visible and controllable before we add WhatsApp AI, public booking, reminders, analytics, or billing.

The first base is not a landing page. It is not a marketing website. It is the internal operating screen for a clinic.

## 2. Why This Starts Here

The starter context says Kodoc's real promise is not just booking. It is creating a structured data layer for clinics.

That data layer starts with:

- Clinic profile
- Doctors
- Services
- Patients
- Appointments
- Slots
- Queue tokens
- Appointment status history

WhatsApp booking, website booking, reminders, analytics, and doctor consultations all depend on this foundation. If this base is weak, every later module becomes fragile.

## 3. Best First Approach

Use a dashboard-first MVP base.

Do not start with WhatsApp AI first. WhatsApp AI is a channel. The dashboard is the source of truth. The AI bot should later call into the same appointment, slot, patient, and queue systems that the dashboard uses.

Recommended sequence:

1. Build the clinic dashboard shell.
2. Add mock or seeded clinic data so the screen feels real.
3. Build the navigation and page structure.
4. Build the dashboard overview screen.
5. Build empty/detail-ready pages for the core modules.
6. Add real Supabase data and auth after the shell is approved.

This gives us something visual and testable quickly without pretending the whole platform is done.

## 4. Base User

Primary base user: clinic admin.

This user may be:

- Clinic owner
- Clinic manager
- Senior receptionist

The base dashboard should also work naturally for a receptionist because reception will become the heaviest daily user. But the first permission model can assume clinic admin access.

## 5. Product Principle For The Base

The dashboard must answer these questions within 5 seconds:

- How many patients are booked today?
- Who is waiting now?
- Who is next?
- Which doctor is busy?
- Are any appointments delayed, cancelled, or no-show?
- What needs action from the front desk?

The base should feel calm, operational, and fast. It should not feel like a decorative SaaS landing page.

## 6. Sidebar Navigation

The sidebar should be persistent on desktop and collapsible on mobile/tablet.

Recommended sidebar order:

1. Dashboard
2. Appointments
3. Queue
4. Patients
5. Conversations
6. Setup
7. Consultations
8. Reminders
9. Reports
10. Settings

### Navigation Items

Dashboard

- Purpose: daily operating overview.
- Icon: LayoutDashboard.
- Base status: build first.

Appointments

- Purpose: full appointment list and future booking flow.
- Icon: CalendarDays.
- Base status: create page shell now.

Queue

- Purpose: live token queue and arrival status.
- Icon: ListOrdered.
- Base status: create page shell now.

Patients

- Purpose: patient registry and history.
- Icon: Users.
- Base status: create page shell now.

Doctors

- Purpose: doctor profiles, schedules, availability.
- Icon: Stethoscope.
- Base status: place under Setup and create page shell now.

Services

- Purpose: consultation types, duration, prices.
- Icon: ClipboardList.
- Base status: place under Setup and create page shell now.

Consultations

- Purpose: doctor notes and structured medical records.
- Icon: FileText.
- Base status: include in navigation, but mark as coming next.

Conversations

- Purpose: WhatsApp chat visibility and later human takeover.
- Icon: MessageCircle.
- Base status: include in navigation as inactive/placeholder.

Reminders

- Purpose: reminder logs and settings later.
- Icon: Bell.
- Base status: include in navigation as inactive/placeholder.

Reports

- Purpose: simple analytics later.
- Icon: BarChart3.
- Base status: include in navigation as inactive/placeholder.

Settings

- Purpose: clinic profile, users, WhatsApp connection later.
- Icon: Settings.
- Base status: create page shell now.

### Route Structure

Use a clinic-scoped route shell:

```text
/login
/:clinicSlug/today
/:clinicSlug/appointments
/:clinicSlug/queue
/:clinicSlug/patients
/:clinicSlug/conversations
/:clinicSlug/setup/doctors
/:clinicSlug/setup/services
/:clinicSlug/consultations
/:clinicSlug/reminders
/:clinicSlug/reports
/:clinicSlug/settings
```

Default clinic landing route after login: `/:clinicSlug/today`.

The slug is for routing and readability. The real tenant boundary later must be `clinic_id` from the authenticated user's profile and Supabase RLS.

## 7. Dashboard Screen Layout

The first screen should be a dense clinic operations dashboard.

### Top Bar

Content:

- Clinic name
- Current date
- User role
- Search input
- New Appointment button
- Add Patient button

Do not add a marketing-style hero section.

### Live Queue Command Bar

This should be the memorable anchor of the dashboard.

Place it near the top of the dashboard, before generic stats.

Show:

- Current token
- Next patient
- Arrived count
- Waiting count
- Delayed or no-show risk count
- Realtime connection state placeholder

Primary actions:

- New Appointment
- Add Patient
- Mark Arrival
- Open Conversations

For the base, these actions can open placeholders or disabled states if the underlying flow is not built yet.

### Primary KPI Row

Cards:

- Today's appointments
- Arrived
- Waiting
- Completed
- No-shows

Each card should be compact, readable, and use tabular numbers.

### Main Work Area

Use a two-column desktop layout:

Left column, wider:

- Today's Queue
- Today Board
- Upcoming Appointments

Right column, narrower:

- Doctors On Duty
- Front Desk Actions
- WhatsApp Status placeholder

### Today's Queue

This is the most important card on the dashboard.

Show:

- Current token
- Patient name
- Doctor
- Appointment time
- Status
- Patients ahead
- Quick status action placeholder

For the base, actions can be disabled or mocked until real data exists.

### Upcoming Appointments

Show a list/table with:

- Time
- Token
- Patient
- Doctor
- Source
- Status

Sources:

- Dashboard
- WhatsApp
- Widget

The source tags can exist now even if WhatsApp/widget are not active yet.

### Today Board

Show appointments grouped by status:

- Scheduled
- Confirmed
- Arrived
- In Consultation
- Completed
- No-show

This can start as compact grouped columns or grouped list sections. Keep it operational and scannable.

### Doctors On Duty

Show:

- Doctor name
- Specialty
- Working window
- Current queue count
- Status: available, busy, on break, off duty

### Front Desk Actions

Show action items such as:

- Confirm pending appointments
- Mark late arrivals
- Review no-show candidates
- Complete appointment records
- Review WhatsApp handoff alerts later

For the base, these can be derived from mock data.

### WhatsApp Status Placeholder

Show a simple non-active panel:

- Status: Not connected
- Copy: WhatsApp booking will connect here later.
- Button: Configure later

This keeps the future product shape visible without making WhatsApp the first dependency.

## 8. Page Shells To Create In The Base

The first build should create route/page shells for:

- Today/Dashboard
- Appointments
- Queue
- Patients
- Conversations
- Doctors
- Services
- Settings

The first build should create placeholder pages for:

- Consultations
- Reminders
- Reports

The placeholder pages should not look broken. They should explain, in one sentence, what will live there later and include one disabled primary action.

## 8A. Required UI States

The base should include explicit states even when data is mocked:

- Loading: structural skeletons, not full-page spinner-only loading.
- Empty day: one clear action, Create first appointment.
- Realtime disconnected: visible warning near the queue command bar.
- WhatsApp disconnected: visible but non-blocking settings-linked warning.
- No-show risk: subtle badge on relevant appointments.
- Role-limited action: disabled with short reason, or hidden if it creates clutter.
- Error: shown beside the failed action, not only as a generic toast.

## 9. Visual Direction

Design stance: quiet clinical operations.

The UI should feel:

- Trustworthy
- Fast
- Calm
- Business-like
- Easy for non-technical staff

Avoid:

- Large marketing hero sections
- Purple SaaS gradients
- Decorative blobs
- Over-rounded cards
- Heavy animations
- Fancy but low-density layouts
- Hospital stock imagery

Recommended UI style:

- Light default theme
- White or near-white main surface
- Soft gray app background
- One strong accent color
- Clear status colors
- Dense but readable tables
- 8px card radius or less
- Compact top bar
- Clear active sidebar state

Recommended color logic:

- Neutral base: white, zinc/slate grays
- Primary accent: medical teal or blue-green
- Status colors:
  - Confirmed: blue
  - Arrived/waiting: amber
  - Completed: green
  - Cancelled/no-show: red
  - Draft/scheduled: gray

## 10. Component Inventory For The Base

Layout:

- AppShell
- Sidebar
- TopBar
- PageHeader
- MainContent

Navigation:

- SidebarNavItem
- CollapsedSidebarButton
- MobileNavDrawer

Dashboard:

- StatCard
- QueueCard
- AppointmentList
- DoctorStatusList
- ActionList
- IntegrationStatusCard

Shared UI:

- Button
- IconButton
- Badge
- StatusBadge
- SearchInput
- EmptyState
- Table
- Tabs
- DropdownMenu
- Skeleton

## 11. Data Strategy For The Base

Use mock or seeded data first.

Reason: the immediate goal is to validate the clinic admin dashboard structure and workflow before wiring Supabase. This prevents us from spending time on database integration before the screen and navigation are right.

The mock data should already match the real future shape:

- clinic
- user
- doctors
- patients
- appointments
- queueTokens
- services

Do not use random placeholder data like "John Doe" everywhere. Use realistic Indian clinic names, doctors, patient names, and appointment scenarios.

## 12. Architecture For The Base

Recommended app structure:

- React + Vite + TypeScript
- Tailwind CSS
- shadcn/ui or equivalent accessible primitives
- lucide-react icons
- React Router for routes
- Mock data stored in typed fixtures
- Domain types stored separately from UI components

Later data architecture:

- Supabase Auth session loads first.
- User profile resolves the user's `clinic_id`, role, and allowed modules.
- `clinicSlug` is validated against that clinic.
- Frontend role checks only shape navigation; database RLS remains the real security boundary.
- TanStack Query should own server data once Supabase is connected.
- Zustand, if used, should stay limited to UI state such as sidebar collapse, selected date, and temporary filters.

Suggested source structure:

```text
src/
  app/
    App.tsx
    routes.tsx
  components/
    layout/
    dashboard/
    shared/
  data/
    mockClinic.ts
  lib/
    format.ts
    status.ts
  types/
    clinic.ts
```

Keep business terms out of random UI files. Status labels, source labels, and formatting helpers should live in small shared modules.

## 13. What We Are Not Building In This First Part

Do not build yet:

- Supabase auth
- RLS
- Real database migrations
- WhatsApp bot
- AI conversation engine
- Reminder sending
- Website booking widget
- Billing/invoices/payments
- Online payments
- Multi-clinic super admin panel
- Full doctor consultation form
- Prescription generation
- Real analytics
- Super admin clinic switching
- Doctor-only schedule shell

These are future parts. The first part is the usable dashboard base.

## 14. Contradictions Resolved For This Base

### Dashboard First vs WhatsApp First

Decision: dashboard first.

WhatsApp AI depends on the appointment and slot systems. It should not be the first dependency.

### Clinic Admin vs Super Admin

Decision: clinic admin first.

Super admin can come later after the clinic dashboard pattern is stable.

### Billing

Decision: ignore billing for this base.

Payment state can be added later. No invoice UI in the first dashboard shell.

### Consultations

Decision: keep consultations visible in navigation, but do not build the full consultation workflow in the base.

The user confirmed consultations matter, but the base must stay focused.

### Conversations

Decision: show Conversations as future-ready placeholder.

Do not make the first build depend on WhatsApp.

## 15. Acceptance Criteria For The First Build

The first dashboard base is successful when:

- The app opens directly into a clinic admin dashboard.
- Sidebar navigation is present and understandable.
- Dashboard screen shows realistic clinic operations.
- All planned base routes exist.
- Placeholder routes look intentional, not unfinished.
- The layout works on desktop and mobile.
- Text does not overflow cards, buttons, sidebar, or tables.
- Status colors are consistent.
- No billing, WhatsApp AI, or Supabase dependency is required to view the base.

## 16. First Implementation Slice

Build only this slice:

1. Scaffold CRM app if no app exists.
2. Add AppShell with sidebar and top bar.
3. Add route structure.
4. Add mock clinic data.
5. Build Dashboard page.
6. Add page shells/placeholders.
7. Verify responsive layout.

Stop there for review before adding real features.

## 17. Implementation Assumptions

Unless corrected, the first implementation should use these assumptions:

1. Build the first dashboard app inside the current repo: `D:\Kodoc\website`.
2. Use a slightly premium but operational visual style. It should feel polished, not decorative.
3. Show future modules in the sidebar only when they help explain the product shape. Placeholder pages should look intentional.
4. Use a multi-doctor clinic scenario in mock data because Kodoc targets solo clinics through 5-6 doctor clinics.
5. Use `/:clinicSlug/today` as the main dashboard route, but keep auth mocked until the dashboard base is approved.
6. Use clinic admin as the default role for the base. Receptionist-specific restrictions come later.
