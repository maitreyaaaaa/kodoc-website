Kodoc

A clinic automation platform for Indian clinics. Not just a booking tool — a complete digital operating system for how a clinic runs every single day.

The problem we’re solving

Clinics in India run on paper registers, phone calls, and WhatsApp messages that scroll away. A doctor sees 20 patients a day. By day 8, when a patient calls back, the doctor has no idea who they are, what was discussed, what was prescribed. There’s no data layer. Nothing to look back at.

Before solving that deep problem, the data has to exist. You can’t recall what was never recorded.

Kodoc solves the prerequisite first — make every patient interaction a structured record from the moment they book.

What it does

A patient can book an appointment three ways:

By messaging the clinic’s WhatsApp number. An AI bot handles the entire conversation — picks doctor, picks slot, confirms booking, sends token number. No human needed.

By visiting the clinic’s own website. A booking widget lets them pick doctor, date, slot, and confirm. Booking appears in the dashboard instantly.

By walking in. Receptionist opens the dashboard, finds or creates the patient, picks a slot, books it. Token assigned. Done.

Every booking from every channel lands in one place. One dashboard. One source of truth.

What the clinic sees

The receptionist opens Kodoc in the morning and sees everything — today’s appointments, the live queue with token numbers, who has arrived, who is next, who hasn’t shown up. They manage the entire day from one screen.

The doctor opens their schedule, sees their patients for the day, and after each consultation records the chief complaint, symptoms, diagnosis, and prescription in a structured clinical form. Not a text box — real structured fields that become the patient’s permanent medical history.

The admin sees analytics, revenue, no-show rates, doctor performance, and manages the entire clinic setup — doctors, services, schedules, users, WhatsApp connection.

Vishal as super admin sees all clinics from one panel, can drill into any clinic, and manages the entire platform.

What makes it different from what already exists

clinicos.care is a mobile app. Kodoc is a web-first CRM designed for receptionists who sit at a desk all day. They need a big screen, keyboard shortcuts, multiple tabs, real workflows.

Everyone else sends one-way WhatsApp notifications. Kodoc has a two-way AI conversation where patients actually book through WhatsApp. And if the bot can’t handle something, the receptionist takes over from the dashboard and types manually. One toggle. AI mode to human mode.

Nobody else in the Indian clinic SaaS space is giving clinics their own website, their own domain, their own booking page, AND the CRM backend — all connected. Kodoc is the whole package.

The business model

Setup fee ₹25,000–40,000. Vishal goes to the clinic, configures everything, sets up the WhatsApp number, launches the website, trains the staff. Done.

Monthly retainer ₹8,000–15,000. Platform, bot, reminders, support. All in.

Infrastructure cost per clinic — about ₹700–1,200 a month.

Margin — over 90%.

The tech stack

React + Vite dashboard deployed on Vercel. Node.js WhatsApp bot server deployed on Coolify on a DigitalOcean droplet. Supabase as the database — PostgreSQL, auth, realtime. Next.js clinic websites on the clinic’s own Vercel account on their own domain. OpenRouter for AI model flexibility — swap DeepSeek for Claude for Llama with one environment variable.

24 database tables. Multi-tenant. Role-based access. Every patient has a permanent human-readable ID. Every consultation is structured data. Every action is audited.

What we’re NOT building right now

No pharmacy. No lab management. No teleconsultation. No patient mobile app. No ABDM integration. No voice agent. No insurance claims. No Hindi or Telugu in the bot.

Those are V2. We ship 11 modules, get 5–10 paying clinics, and build from there.