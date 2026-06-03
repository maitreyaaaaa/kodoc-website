# KODOC-PRD

## Kodoc — Product Requirements Document

**Version 1.0 · June 2026**

---

### 1\. What Kodoc Is

Kodoc is a clinic automation platform built for Indian clinics. It replaces paper registers, phone calls, and WhatsApp chaos with a single system that handles bookings from three channels — WhatsApp, clinic website widget, and walk-in via receptionist — and shows everything in one dashboard.

The tagline is: **Your clinic, intelligently run.**

This is not just a booking tool. It is the first layer of complete clinic digitisation. Every patient who walks in, calls, or messages gets recorded. Every appointment has a status trail. Every doctor has a schedule. The clinic owner can see everything in real time without asking anyone.

---

### 2\. The Real Problem

A doctor sees 20 patients a day. By end of week that is 100 patients. When a patient calls back on day 8, the doctor has no record of who they are, what was discussed, what was prescribed, or why they came. They are flying blind on every follow-up call.

The deeper problem is that there is no data layer at all. Clinics run on memory, paper slips, and WhatsApp messages that scroll away. There is nothing to look back at.

But before solving the context problem, the data has to exist. You cannot recall what was never recorded. Kodoc solves the prerequisite: **make every patient interaction a structured record from the moment they book.**

The secondary problem it solves immediately: patients physically travelling to a clinic to find the doctor unavailable. With Kodoc, they book on WhatsApp, get a confirmed slot, and only show up when their appointment is ready.

---

### 3\. Who Kodoc Is For

**Primary buyer:** Clinic owner (who is usually also the doctor). They make the call to buy. Sometimes a clinic manager pushes them toward it.

**Primary users inside the product:**

**Receptionist / Manager** — the person at the front desk. They see all bookings, mark patients as arrived, add walk-in appointments, manage the queue, and handle day-to-day operations. This is the heaviest user of the dashboard.

**Doctor** — views their own schedule, their own patients, their own appointment history. Read-heavy. They do not manage bookings.

**Admin** — the clinic owner or a senior manager. Full access to the clinic's data. Can configure doctors, services, schedules, and settings. Sees analytics.

**Super Admin** — Vishal. Manages all clinic accounts from a single view. Onboards new clinics, monitors usage, manages billing.

**Target clinic size:** Solo doctor (1 doctor, 1 receptionist) up to mid-size clinic (5-6 doctors, multiple departments). Not targeting 50-doctor hospital-level for MVP.

**Geography:** Hyderabad first. India-wide eventually.

**Language:** English only for MVP.

---

### 4\. How Bookings Work

Bookings come from three channels. All of them land in one place.

**Channel 1 — WhatsApp Bot.** Patient messages the clinic's dedicated WhatsApp number. An AI bot (Claude-powered, running on Baileys) handles the conversation. It asks which doctor, which date, which time, confirms the slot, and sends a confirmation message. Fully automated. No human needed.

**Channel 2 — Website Widget.** An embeddable booking form on the clinic's own website. Patient picks doctor, date, and slot. Submits their details. Booking is created automatically.

**Channel 3 — Walk-in / Receptionist.** Patient walks in or calls. Receptionist opens the dashboard, searches or creates the patient, picks the doctor and slot, and books manually. Same system, manual entry.

---

### 5\. Appointment Status Flow

Every appointment moves through a defined set of statuses. The receptionist controls the transitions.

`Scheduled → Confirmed → Arrived → Completed → No-show → Cancelled`

**Scheduled** — booking created, not yet confirmed by clinic. **Confirmed** — clinic has confirmed the slot (can be auto or manual). **Arrived** — receptionist marks the patient as physically present at the clinic. **Completed** — appointment done, patient has left. **No-show** — patient did not arrive. Slot is freed. Patient record is flagged. **Cancelled** — either party cancelled before the appointment.

**Confirmation mode:** Both autopilot and manual. By default the system auto-confirms when a valid slot is available. Admin can switch a clinic to manual confirmation mode where every booking needs a receptionist to confirm it. This is a per-clinic setting.

**No-show handling:** If a patient books and does not arrive by a configurable window (e.g. 30 minutes after appointment time), the receptionist marks it as no-show. The slot is freed. In a future version this triggers an automated WhatsApp follow-up.

**Payment:** Patients pay at the clinic when they arrive. Kodoc records whether payment is done or pending. There is no online payment in MVP.

---

### 6\. Core Features — MVP

**Super Admin Module**

-   View all clinics on the platform
-   Add a new clinic (name, slug, phone, address, logo)
-   Activate or deactivate a clinic
-   View per-clinic usage at a glance

**Clinic Dashboard**

-   Today's appointment count
-   Next upcoming appointments
-   Quick stats: confirmed, arrived, completed, no-show today
-   Quick action buttons: New Appointment, Add Patient

**Doctors Module**

-   Add and edit doctors
-   Set working hours per day of week
-   Set break times within working hours
-   Add leave dates (days off)
-   Set slot duration and buffer time between appointments
-   Assign services to doctors

**Services Module**

-   Add clinic services (consultation, checkup, follow-up etc.)
-   Set duration and price per service
-   Assign services to specific doctors

**Patients Module**

-   Add and edit patients (name, phone, email, gender, DOB, notes)
-   Search patients by name or phone
-   View appointment history per patient
-   Patient linked to WhatsApp ID for bot recognition

**Appointments Module**

-   Full appointment list with filters (date, doctor, status, source)
-   New appointment flow: search or create patient → pick doctor → pick date → pick available slot → confirm
-   Appointment detail: full info, status buttons, notes
-   Source tag on every appointment: Dashboard, WhatsApp, or Widget
-   Mark as Arrived button (prominent, one tap)
-   Mark as No-show, Complete, Cancel with reason

**Slot Engine**

-   Calculates available slots for any doctor on any date
-   Respects working hours, breaks, leaves, blocked dates, and existing appointments
-   Used by dashboard booking flow, WhatsApp bot, and website widget

**WhatsApp Bot**

-   Clinic gets a dedicated WhatsApp number (Baileys session)
-   Bot handles booking, checking appointments, and cancellation via conversation
-   AI-powered (Claude API) with clinic context injected
-   Sends confirmation on booking
-   Sends reminder 24 hours before appointment
-   Sends reminder 1 hour before (optional, per clinic setting)
-   Bot conversation history saved and visible in dashboard

**Conversations Tab**

-   View all WhatsApp conversations per clinic in real time
-   Read-only chat view for receptionist and admin
-   Mark conversation as resolved

**Website Booking Widget**

-   Embeddable script tag for any clinic website
-   Shows doctor list, available dates, available slots
-   Patient fills name and phone to complete booking
-   Booking appears instantly in dashboard

**Reminders Module**

-   Automated WhatsApp reminders sent before appointment
-   Configurable per clinic: which reminders to send
-   Reminder log showing sent, pending, and failed

**Analytics**

-   Appointments by day (bar chart)
-   Bookings by source (WhatsApp vs widget vs dashboard)
-   No-show rate
-   Top doctors by appointment count
-   Revenue summary (based on completed + payment status)

**Settings**

-   Clinic profile (name, address, logo, phone)
-   Notification settings (which reminders to enable)
-   WhatsApp connection status and QR code for linking
-   Blocked dates (clinic holidays)

---

### 7\. What Is Out of Scope for MVP

-   Online payments or payment gateway integration
-   Patient mobile app
-   Doctor mobile app
-   Voice booking agent
-   AI-assisted consultation notes or prescriptions
-   Multi-location clinics (same clinic, multiple branches)
-   Inventory or pharmacy management
-   Hindi or Telugu language support in the bot
-   Insurance or billing integration
-   Patient portal (web login for patients)
-   Self-serve onboarding (first clients are set up by Vishal manually)

---

### 8\. Success Metrics

The number that tells Kodoc is working is not a dashboard metric. It is a direct answer from the clinic: **"Are we getting fewer missed patients and fewer confusing phone calls?"**

Quantitatively, for each active clinic after 30 days:

-   At least 60% of bookings coming through WhatsApp or widget (not just manual dashboard entry)
-   No-show rate tracked and visible (benchmark established)
-   Receptionist using the dashboard daily (session data)
-   Zero appointments double-booked
-   Doctor reporting they know who is coming before the patient walks in

---

### 9\. Core Design Principle

**If it is complicated to use, the clinic will abandon it and go back to their old way.**

This is the single biggest failure risk. The receptionist is not technical. The doctor has 10 seconds of patience for a screen they don't understand. Every flow in Kodoc must be completable in the fewest possible taps with zero training required.

Simplicity is not a nice-to-have. It is the product's survival condition.

---

### 10\. Business Model

**Setup fee:** ₹25,000 – ₹40,000 (one time, covers configuration, onboarding, website widget setup, WhatsApp number setup)

**Monthly retainer:** ₹8,000 – ₹15,000 per clinic (covers platform access, WhatsApp bot, reminders, support)

**Infra cost per clinic:** approximately ₹700 – ₹1,200/month

**Gross margin:** 90%+

First clients are onboarded by Vishal directly. Self-serve onboarding is a future milestone once the product is stable and demand exceeds manual capacity.

---

### **11.Queue & Token System**

Every booking gets a token number the moment it is confirmed — whether booked via WhatsApp, website widget, or manually by receptionist.

**Token format:** Sequential per clinic per day. Resets to #1 every morning. So the first booking of Tuesday is Token #1, second is Token #2, regardless of which doctor or what time.

**Patient gets:** An automatic WhatsApp message at the time of booking — *"Your appointment is confirmed. Your token number is #8 for Tuesday 3 Jun at 10:30 AM with Dr. Ramesh. Please arrive 5 minutes before your slot."*

**Live status:** Patient can message the WhatsApp bot at any time to check their position — *"Token #8 — 2 patients ahead of you. Estimated wait: 18 minutes."* This is calculated from the current serving token and average slot duration.

**Inside the dashboard:** Receptionist sees the live queue — current token being served, who is next, who has arrived, who hasn't shown up yet. They can manually advance the queue or mark a token as no-show.

**Doctor view:** Sees which token is currently being called for their consultation room. Simple, no complexity.