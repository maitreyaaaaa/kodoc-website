# KODOC-TRD

## Kodoc — Technical Requirements Document

**Version 1.0 · June 2026**

---

### 1\. System Overview

Kodoc is a multi-tenant clinic automation platform. It has three distinct codebases, two hosting environments, one database, and one bot server. Everything connects through Supabase as the single source of truth.

---

### 2\. Repositories

Three separate repos. Each has one job.

**`kodoc-crm`** The main dashboard. React + Vite + TypeScript + Tailwind + ShadCN UI. This is what receptionists, admins, doctors, and super admin use daily. Deployed to Vercel on Vishal's account. Live at `kodoc.in`.

**`kodoc-bot`** The WhatsApp bot server. Node.js + Express + TypeScript + Baileys. Handles all WhatsApp sessions, AI conversations, reminders, and slot lookups. Deployed to DigitalOcean droplet via Coolify.

**`kodoc-web`** The clinic website template. Next.js 14 with App Router. Built once as a template, deployed fresh per clinic to that clinic's own Vercel account on their own domain. SEO optimised, SSG, includes the booking widget natively.

---

### 3\. Infrastructure

### DigitalOcean Droplet

-   4GB RAM, Ubuntu, Docker already installed
-   Managed via **Coolify** (self-hosted deployment UI — no terminal needed for day-to-day operations)
-   Coolify setup: single command on the droplet, then everything managed from browser UI

**What runs on the droplet:**

-   `kodoc-bot` — Baileys WhatsApp server + Express API
-   N8N — existing workflows (separate container, untouched)
-   Coolify itself — manages all containers

**Coolify install command (one time, run once in terminal):**

bash

`curl -fsSL <https://cdn.coollabs.io/coolify/install.sh> | bash`

After that, Coolify is accessible at `http://your-droplet-ip:8000`. You configure everything from there. No more terminal.

### Vercel

-   `kodoc-crm` → deployed to Vishal's Vercel account → `kodoc.in`
-   `kodoc-web` → deployed per clinic to their own Vercel account → their own domain

### Supabase

-   Fresh project: `kodoc-prod`
-   Region: Singapore (closest to India, best latency)
-   PostgreSQL database
-   Built-in Auth
-   Realtime subscriptions for live dashboard updates
-   Row Level Security enabled on every table

---

### 4\. Tech Stack — Complete

| Layer | Technology | Why |
| --- | --- | --- |
| CRM Frontend | React 18 + Vite + TypeScript | Fast builds, familiar, component-driven |
| CRM Styling | Tailwind CSS + ShadCN UI | Consistent, production-ready components |
| Clinic Websites | Next.js 14 (App Router) | SSG for SEO, fast, India-standard |
| State Management | Zustand | Lightweight, no Redux complexity |
| Server State | TanStack Query | Caching, background refetch, loading states |
| Database | Supabase PostgreSQL | Managed, realtime, auth built in |
| Auth | Supabase Auth (username mode) | Controlled, no self-signup |
| Bot Server | Node.js + Express + TypeScript | Standard, fast, Baileys compatible |
| WhatsApp | Baileys (WhiskeySockets) | Open source, no API cost, 60MB RAM |
| AI Layer | OpenRouter | Single API, swap any model with one config change |
| Default AI Model | DeepSeek | Cheapest, good enough for booking conversations |
| Deployment — CRM | Vercel | Free tier, instant deploys |
| Deployment — Bot | Coolify on DigitalOcean | Self-hosted, no monthly infra cost beyond droplet |
| Charts | Recharts | Simple, React-native |
| Forms | React Hook Form + Zod | Type-safe validation |

---

### 5\. Authentication

No public sign-up. Ever. Only the super admin (Vishal) creates users.

**How it works technically:**

-   Supabase Auth stores email + password internally
-   The "email" stored is `username@kodoc.in` — e.g. `krishna_doc@kodoc.in`
-   The login screen shows only two fields: **Username** and **Password**
-   The frontend appends `@kodoc.in` before sending to Supabase Auth
-   User never sees, types, or needs an email address

**User creation flow:**

1.  Super admin opens Kodoc dashboard
2.  Goes to clinic → Users → Add User
3.  Enters: full name, role, username (e.g. `krishna_doc`), temporary password
4.  System creates the Supabase Auth user and the users table record
5.  Super admin shares the username + password with the clinic

**Roles and what they can see:**

| Role | Access |
| --- | --- |
| super_admin | All clinics, all data, user management, billing |
| admin | Their clinic only — all modules including settings |
| receptionist | Appointments, patients, queue, conversations |
| doctor | Their own schedule and appointments only |

**Session:** JWT-based via Supabase. Tokens refresh automatically. Session expires after 7 days of inactivity.

---

### 6\. Database Architecture

Single Supabase project. All clinics share the same database. Data is isolated by `clinic_id` on every table. RLS policies enforce that users can only read and write data belonging to their clinic.

**Row Level Security principle:**

sql

-   `- Every table policy follows this pattern:CREATE POLICY "clinic_isolation" ON appointments USING (clinic_id = get_user_clinic_id());- Super admin bypasses via service role key only`

**Core tables:**`clinics` `users` `doctors` `doctor_schedules` `doctor_breaks` `doctor_leaves` `services` `doctor_services` `patients` `appointments` `queue_tokens` `blocked_dates` `conversations` `messages` `reminders` `notification_settings` `audit_logs`

Full schema with SQL is documented separately in the Backend Schema document.

---

### 7\. API Design

**CRM → Supabase:** Direct Supabase client calls. No custom backend needed for the dashboard. Supabase handles auth, RLS, and realtime.

**CRM → Bot Server:** REST calls to the Express server running on the droplet for:

-   `POST /sessions/:clinicId/start` — start WhatsApp session, get QR code
-   `GET /sessions/:clinicId/status` — check if session is active
-   `POST /sessions/:clinicId/send` — send a WhatsApp message manually
-   `GET /slots/:doctorId/:date` — get available slots (used by widget and bot)

**Bot Server → Supabase:** Direct Supabase service role client. The bot reads clinic data, creates appointments, saves messages, and updates conversation state.

**Bot Server → OpenRouter:** Single HTTP call per message. Model configurable via environment variable `AI_MODEL=deepseek/deepseek-chat`.

**Webhook (future):** When Meta Cloud API is adopted, incoming WhatsApp messages hit a webhook endpoint on the bot server.

---

### 8\. WhatsApp Architecture

**Current (MVP):** Baileys open source. Free. Runs on the droplet. Each clinic gets one WhatsApp session. Vishal buys or sets up a dedicated number per clinic. The session files are stored on the droplet filesystem under `/sessions/[clinic_id]/`.

**Session management:** Coolify keeps the bot container always running. If it crashes, Coolify auto-restarts. Session files persist on the droplet volume so clinics don't need to rescan QR codes after restarts.

**QR Code flow:**

1.  Admin opens Settings → WhatsApp in the CRM dashboard
2.  Dashboard calls `POST /sessions/:clinicId/start`
3.  Bot server generates QR code image, returns it as base64
4.  Admin scans with the clinic's WhatsApp number
5.  Session is active. Status shows green in dashboard.

**Future (when scale requires):** Swap to Meta Cloud API by changing the message send/receive adapter in the bot server. The rest of the system does not change. OpenRouter model swap is one environment variable change.

---

### 9\. AI Conversation Design

Every message to OpenRouter includes fresh context assembled from the database. The AI has no memory — Supabase has all the memory.

**Context injected per message:**

-   Clinic name, address, working hours
-   Available doctors and their specializations
-   Available slots for next 7 days
-   Patient identity (if known from previous booking)
-   Full conversation history (last 20 messages)
-   Current booking state (what has been collected so far)
-   Current date and time (IST)

**Model flexibility:** One environment variable controls the model:

`AI_MODEL=deepseek/deepseek-chat # default, cheapest AI_MODEL=anthropic/claude-sonnet-4-6 # premium AI_MODEL=meta-llama/llama-3.3-70b # open source`

Switching models requires zero code changes.

---

### 10\. Clinic Website Architecture

Each clinic gets their own Next.js website. One template, deployed many times.

**Template features:**

-   Hero section with clinic name, tagline, doctor photos
-   Services section
-   Doctors section
-   Booking widget (pulls slots from Supabase via API)
-   Contact section
-   SEO: meta tags, structured data (LocalBusiness schema), sitemap, robots.txt
-   Mobile first, Core Web Vitals optimised
-   Google Analytics ready

**Deployment per clinic:**

1.  Clone `kodoc-web` template
2.  Set environment variables: `CLINIC_ID`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`
3.  Deploy to clinic's own Vercel account
4.  Connect their domain in Vercel dashboard
5.  Done — website is live and booking widget pulls real data

**Domain:** If Vishal buys the domain, it is registered in Vishal's Namecheap account, DNS pointed to Vercel, then transferred to the client after setup. If clinic has existing domain, Namecheap/GoDaddy access is requested, DNS updated, access returned.

---

### 11\. Data Privacy & DPDP Compliance

India's Digital Personal Data Protection Act (DPDP Act 2023) applies. Kodoc handles patient personal data — names, phone numbers, health context — on behalf of clinics.

**What we implement in V1:**

-   All data encrypted in transit (HTTPS everywhere)
-   All data encrypted at rest (Supabase handles this by default)
-   RLS ensures no clinic can access another clinic's patient data
-   No patient data written to application logs
-   WhatsApp conversation data stored only in Supabase, not on bot server
-   Super admin is the only role that can delete clinic data
-   Audit log records every create, update, delete action with user ID and timestamp
-   Data retention: patient records kept indefinitely unless clinic requests deletion
-   No third-party analytics that receives patient data (no Mixpanel, no Amplitude with PII)

**What we document for clients:**

-   A basic Data Processing Agreement (DPA) that clinics sign at setup
-   Privacy policy on [kodoc.in](http://kodoc.in) explaining what data is collected and why
-   Clinic is the data controller, Kodoc is the data processor

---

### 12\. Performance Requirements

| Metric | Target |
| --- | --- |
| Dashboard page load | Under 2 seconds on 4G |
| Slot availability calculation | Under 500ms |
| WhatsApp bot response time | Under 3 seconds end-to-end |
| Appointment creation | Under 1 second |
| Realtime queue update | Under 2 seconds after status change |
| Clinic website Lighthouse score | 90+ on mobile |

---

### 13\. Environment Variables

**`kodoc-crm` (Vercel):**

`VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= VITE_BOT_SERVER_URL=https://bot.kodoc.in`

**`kodoc-bot` (Coolify):**

`SUPABASE_URL= SUPABASE_SERVICE_ROLE_KEY= OPENROUTER_API_KEY= AI_MODEL=deepseek/deepseek-chat PORT=3001 NODE_ENV=production`

**`kodoc-web` (Vercel, per clinic):**

`NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_ANON_KEY= NEXT_PUBLIC_CLINIC_ID=`

---

### 14\. Monitoring & Reliability

-   Coolify provides container health checks and auto-restart for the bot server
-   Supabase dashboard shows database health, query performance, and API usage
-   Vercel provides deployment logs and function execution logs for the CRM
-   Error boundaries in the React app catch and display friendly error screens
-   Bot server logs errors to console — Coolify captures and displays them in UI
-   Future: Sentry for error tracking (V2)

### The Complete Auth Flow

`User opens app / refreshes ↓ App starts, loading = true, session = null ↓ Supabase reads localStorage silently ↓ onAuthStateChange fires with restored session ↓ loading = false, session = exists ↓ ProtectedRoute sees valid session → shows dashboard`

**Rule 1 — Never redirect before Supabase is ready.**

Supabase has a method called `onAuthStateChange`. It fires when the session is restored from localStorage on page load. Until that fires, your app must show a loading screen — not redirect anywhere.

typescript

\`const \[session, setSession\] = useState(null) const \[loading, setLoading\] = useState(true) // ← this is the key

useEffect(() => { // Get initial session from localStorage supabase.auth.getSession().then(({ data }) => { setSession(data.session) setLoading(false) // ← only NOW we know the real state })

// Listen for changes (login, logout, refresh) const { data: { subscription } } = supabase.auth.onAuthStateChange( (\_event, session) => { setSession(session) setLoading(false) } )

return () => subscription.unsubscribe() }, \[\])

// While Supabase is restoring session — show nothing, not login if (loading) return <FullPageSpinner />\`

**Rule 2 — Supabase handles token refresh automatically.**

Supabase stores two things in localStorage: the access token (short-lived, 1 hour) and the refresh token (long-lived, 7 days). When the access token expires, Supabase automatically uses the refresh token to get a new one silently in the background. You don't write any code for this. It just works. The user never gets logged out unless they haven't opened the app in 7 days.