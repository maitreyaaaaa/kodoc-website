# KODOC-DB SCHEMA

# Kodoc — Backend Schema Document

**Version 1.0 · June 2026Database: Supabase PostgreSQL**

---

## Design Principles

1.  Every table has `clinic_id` — no exceptions except `clinics` and `users` (super admin has no clinic)
2.  Every table has `created_at` — most have `updated_at` too
3.  Money stored as `integer` in **rupees** (Indian clinics use round numbers — no paise needed)
4.  Patient gets a **human-readable permanent ID** per clinic — e.g. `GKH-00142`
5.  Consultation data is **structured fields** — not one text blob
6.  Audit log is **append-only** — nothing is ever deleted from it
7.  `abha_id` column exists on patients — empty for now, used when ABDM integration comes later
8.  UUIDs for all primary keys — `gen_random_uuid()` default

---

## Table of Contents

1.  Clinics
2.  Users
3.  Doctors
4.  Doctor Schedules, Breaks, Leaves
5.  Services + Doctor Services
6.  Patients
7.  Appointments
8.  Queue Tokens
9.  Blocked Dates + Waitlist
10.  Consultations
11.  Prescriptions + Prescription Items
12.  Invoices + Invoice Items + Payments
13.  WhatsApp Conversations + Messages
14.  Reminders
15.  In-App Notifications + Settings
16.  Audit Logs
17.  Indexes
18.  RLS Approach
19.  Key Functions + Triggers

---

## 1\. Clinics

*The tenant table. Every other table points back to this.*

sql

`CREATE TABLE clinics ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, slug text UNIQUE NOT NULL, -- URL key e.g. "gk-hospital" phone text, -- clinic's WhatsApp number address text, city text DEFAULT 'Hyderabad', logo_url text, timezone text DEFAULT 'Asia/Kolkata', settings jsonb DEFAULT '{}', -- future: booking_window, max_advance_days patient_id_prefix text, -- e.g. "GKH" → patient codes like GKH-00142 is_active boolean DEFAULT true, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now() );`

**Notes:**

-   `slug` is used in the dashboard URL: `kodoc.in/gk-hospital/appointments`
-   `patient_id_prefix` is set once at clinic setup. Max 4 characters. Used to generate patient codes.
-   `settings` jsonb stores future config without schema migrations e.g. `{"max_advance_booking_days": 30}`

---

## 2\. Users

*All humans who log into the dashboard. Super admin has no clinic\_id.*

sql

`CREATE TABLE users ( id uuid PRIMARY KEY, -- = auth.users.id from Supabase Auth clinic_id uuid REFERENCES clinics(id) ON DELETE SET NULL, -- NULL for super_admin roles text[] DEFAULT '{}', -- ['admin', 'doctor', 'receptionist'] full_name text NOT NULL, username text UNIQUE NOT NULL, -- e.g. "krishna_doc" email text UNIQUE NOT NULL, -- internal: "krishna_doc@kodoc.in" phone text, avatar_url text, is_active boolean DEFAULT true, last_login_at timestamptz, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now() );`

**Valid role values:** `super_admin` · `admin` · `receptionist` · `doctor`

**Valid role combinations:**

`['super_admin'] → Vishal only ['admin'] → clinic manager ['admin', 'doctor'] → solo clinic owner who is also the doctor ['admin', 'receptionist'] → senior front desk staff ['receptionist'] → front desk staff ['doctor'] → doctor in multi-doctor clinic`

---

## 3\. Doctors

*Doctor entity — separate from user because a doctor doesn't always log in.*

sql

`CREATE TABLE doctors ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, user_id uuid REFERENCES users(id) ON DELETE SET NULL, -- linked if doctor has login access full_name text NOT NULL, specialization text, -- e.g. "General Physician" qualification text, -- e.g. "MBBS, MD" bio text, avatar_url text, consultation_fee integer DEFAULT 0, -- rupees slot_duration integer DEFAULT 15 -- minutes per appointment slot CHECK (slot_duration IN (10, 15, 20, 30, 45, 60)), buffer_time integer DEFAULT 0 -- minutes gap between slots CHECK (buffer_time IN (0, 5, 10, 15)), is_active boolean DEFAULT true, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now() );`

---

## 4\. Doctor Schedules, Breaks, Leaves

### Doctor Schedules — working hours per day

sql

`CREATE TABLE doctor_schedules ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE NOT NULL, day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 1=Monday, ..., 6=Saturday start_time time NOT NULL, -- e.g. '09:00' end_time time NOT NULL, -- e.g. '18:00' is_working boolean DEFAULT true, UNIQUE (doctor_id, day_of_week) );`

### Doctor Breaks — pauses within working hours

sql

`CREATE TABLE doctor_breaks ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE NOT NULL, day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), start_time time NOT NULL, -- e.g. '13:00' end_time time NOT NULL, -- e.g. '14:00' label text DEFAULT 'Break' -- e.g. 'Lunch Break', 'Prayer Break' );`

### Doctor Leaves — specific off dates

sql

`CREATE TABLE doctor_leaves ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE NOT NULL, leave_date date NOT NULL, reason text, created_at timestamptz DEFAULT now(), UNIQUE (doctor_id, leave_date) );`

---

## 5\. Services + Doctor Services

### Services

sql

`CREATE TABLE services ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, name text NOT NULL, -- e.g. "General Consultation" description text, duration integer NOT NULL, -- minutes price integer DEFAULT 0, -- rupees is_active boolean DEFAULT true, created_at timestamptz DEFAULT now() );`

### Doctor Services — which doctor performs which service

sql

`CREATE TABLE doctor_services ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE NOT NULL, service_id uuid REFERENCES services(id) ON DELETE CASCADE NOT NULL, UNIQUE (doctor_id, service_id) );`

---

## 6\. Patients

*The most important table. Every patient gets a permanent human-readable ID.*

sql

\`CREATE TABLE patients ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL,

\-- Human-readable permanent ID patient\_number integer NOT NULL, -- sequential per clinic: 1, 2, 3... patient\_code text NOT NULL, -- e.g. "GKH-00142" (prefix + zero-padded number)

\-- Core identity full\_name text NOT NULL, phone text NOT NULL, email text, date\_of\_birth date, age integer, -- stored directly for quick display gender text CHECK (gender IN ('male', 'female', 'other')), blood\_group text CHECK (blood\_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-','unknown')),

\-- Contact address text, city text,

\-- Medical context (critical for the Dr. Sweetie problem) allergies text, -- free text: "Penicillin, Sulfa drugs" chronic\_conditions text\[\], -- array: \['diabetes', 'hypertension'\] notes text, -- receptionist general notes

\-- WhatsApp + future integrations wa\_id text, -- "[919876543210@s.whatsapp.net](mailto:919876543210@s.whatsapp.net)" abha\_id text, -- ABDM health ID — empty now, used later

\-- Meta referred\_by text, -- "Dr. Sharma", "Google", "Walk-in" total\_visits integer DEFAULT 0, -- denormalized count, updated by trigger last\_visit\_date date, -- denormalized, updated by trigger no\_show\_count integer DEFAULT 0, -- updated by trigger on no-show is\_active boolean DEFAULT true, created\_at timestamptz DEFAULT now(), updated\_at timestamptz DEFAULT now(),

UNIQUE (clinic\_id, phone), UNIQUE (clinic\_id, patient\_number), UNIQUE (clinic\_id, patient\_code) );\`

**Patient code generation logic:**

sql

-   `- Trigger function: auto-generate patient_number and patient_code on insertCREATE OR REPLACE FUNCTION generate_patient_code()RETURNS TRIGGER AS $$ DECLARE next_num integer; prefix text;BEGIN - Get next number for this clinic SELECT COALESCE(MAX(patient_number), 0) + 1 INTO next_num FROM patients WHERE clinic_id = NEW.clinic_id; - Get clinic prefix SELECT COALESCE(patient_id_prefix, 'KDC') INTO prefix FROM clinics WHERE id = NEW.clinic_id; NEW.patient_number := next_num; NEW.patient_code := prefix || '-' || LPAD(next_num::text, 5, '0'); RETURN NEW;END;$$ LANGUAGE plpgsql;CREATE TRIGGER set_patient_code BEFORE INSERT ON patients FOR EACH ROW EXECUTE FUNCTION generate_patient_code();`

---

## 7\. Appointments

*Core booking table. Every booking from every channel lands here.*

sql

\`CREATE TABLE appointments ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, patient\_id uuid REFERENCES patients(id) NOT NULL, doctor\_id uuid REFERENCES doctors(id) NOT NULL, service\_id uuid REFERENCES services(id),

\-- Time appointment\_date date NOT NULL, start\_time time NOT NULL, end\_time time NOT NULL, -- calculated: start\_time + slot\_duration

\-- Status flow: -- scheduled → confirmed → arrived → in\_consultation → completed -- → cancelled -- → no\_show status text DEFAULT 'scheduled' CHECK (status IN ( 'scheduled', 'confirmed', 'arrived', 'in\_consultation', 'completed', 'cancelled', 'no\_show' )),

\-- Booking source source text DEFAULT 'dashboard' CHECK (source IN ('dashboard', 'whatsapp', 'widget')),

\-- Priority flag for emergency walk-ins is\_priority boolean DEFAULT false,

\-- Notes notes text, -- receptionist notes cancellation\_reason text, cancelled\_by uuid REFERENCES users(id), cancelled\_at timestamptz,

\-- Who created this booking booked\_by uuid REFERENCES users(id), -- NULL if patient self-booked via widget/WhatsApp

created\_at timestamptz DEFAULT now(), updated\_at timestamptz DEFAULT now() );\`

---

## 8\. Queue Tokens

*One token per appointment per day. Token numbers reset to 1 every morning.*

sql

\`CREATE TABLE queue\_tokens ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, appointment\_id uuid REFERENCES appointments(id) ON DELETE CASCADE NOT NULL UNIQUE, patient\_id uuid REFERENCES patients(id) NOT NULL, doctor\_id uuid REFERENCES doctors(id) NOT NULL, token\_date date NOT NULL, token\_number integer NOT NULL, -- sequential per clinic per day: 1, 2, 3... is\_priority boolean DEFAULT false,

status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'serving', 'completed', 'skipped', 'no\_show')),

\-- Timing arrived\_at timestamptz, -- when patient physically arrived called\_at timestamptz, -- when token was called served\_at timestamptz, -- when consultation ended

created\_at timestamptz DEFAULT now(),

UNIQUE (clinic\_id, token\_date, token\_number) );\`

**Token generation trigger:**

sql

\`CREATE OR REPLACE FUNCTION generate\_token\_number() RETURNS TRIGGER AS $$ DECLARE next\_token integer; BEGIN SELECT COALESCE(MAX(token\_number), 0) + 1 INTO next\_token FROM queue\_tokens WHERE clinic\_id = NEW.clinic\_id AND token\_date = NEW.token\_date;

NEW.token\_number := next\_token; RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER set\_token\_number BEFORE INSERT ON queue\_tokens FOR EACH ROW EXECUTE FUNCTION generate\_token\_number();\`

---

## 9\. Blocked Dates + Waitlist

### Blocked Dates — clinic-wide holidays

sql

`CREATE TABLE blocked_dates ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, blocked_date date NOT NULL, reason text, -- e.g. "Diwali", "Doctor conference" created_at timestamptz DEFAULT now(), UNIQUE (clinic_id, blocked_date) );`

### Waitlist — overflow when all slots are full

sql

`CREATE TABLE waitlist ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, patient_id uuid REFERENCES patients(id) NOT NULL, doctor_id uuid REFERENCES doctors(id) NOT NULL, service_id uuid REFERENCES services(id), preferred_date date, -- which date they want status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'notified', 'booked', 'cancelled')), notes text, notified_at timestamptz, -- when patient was WhatsApp-notified of open slot created_at timestamptz DEFAULT now() );`

---

## 10\. Consultations

*Doctor's clinical notes. Structured fields — never one text blob.*

sql

\`CREATE TABLE consultations ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, appointment\_id uuid REFERENCES appointments(id) NOT NULL UNIQUE, patient\_id uuid REFERENCES patients(id) NOT NULL, doctor\_id uuid REFERENCES doctors(id) NOT NULL,

\-- Chief complaint (why the patient came) chief\_complaint text,

\-- Symptoms — stored as array of selected items symptoms text\[\], -- e.g. \['fever', 'cough', 'body\_pain'\] symptoms\_other text, -- free text for custom symptoms

\-- Vitals — jsonb for flexibility, no forced schema vitals jsonb DEFAULT '{}', -- Example: { -- "bp\_systolic": 120, "bp\_diastolic": 80, -- "pulse": 72, "temperature": 98.6, -- "weight\_kg": 65, "height\_cm": 170, "spo2": 98 -- }

\-- Clinical assessment diagnosis text, -- doctor's clinical diagnosis (free text for now) icd\_code text, -- ICD-10 code — optional, empty is fine for V1 clinical\_notes text, -- additional observations, examination findings

\-- Follow-up follow\_up\_date date, follow\_up\_notes text,

\-- Status status text DEFAULT 'in\_progress' CHECK (status IN ('in\_progress', 'completed')), started\_at timestamptz DEFAULT now(), completed\_at timestamptz,

created\_at timestamptz DEFAULT now(), updated\_at timestamptz DEFAULT now() );\`

**Symptoms master list** (stored in frontend, not a DB table for V1):

`fever, cough, cold, headache, body_pain, nausea, vomiting, diarrhea, fatigue, chest_pain, breathlessness, dizziness, stomach_pain, joint_pain, skin_rash, throat_pain, other`

---

## 11\. Prescriptions + Prescription Items

### Prescriptions

sql

\`CREATE TABLE prescriptions ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, consultation\_id uuid REFERENCES consultations(id) NOT NULL, patient\_id uuid REFERENCES patients(id) NOT NULL, doctor\_id uuid REFERENCES doctors(id) NOT NULL,

\-- Human-readable prescription number prescription\_number text NOT NULL, -- e.g. "RX-GKH-001234"

\-- Notes general\_notes text, -- overall prescription instructions

\-- Sharing is\_shared\_whatsapp boolean DEFAULT false, shared\_at timestamptz,

created\_at timestamptz DEFAULT now(), updated\_at timestamptz DEFAULT now(),

UNIQUE (clinic\_id, prescription\_number) );\`

### Prescription Items — individual medicines

sql

`CREATE TABLE prescription_items ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), prescription_id uuid REFERENCES prescriptions(id) ON DELETE CASCADE NOT NULL, medicine_name text NOT NULL, -- e.g. "Paracetamol" dosage text NOT NULL, -- e.g. "500mg" frequency text NOT NULL, -- e.g. "Twice daily", "TID", "SOS", "OD" duration text NOT NULL, -- e.g. "5 days", "1 week", "Continue" route text DEFAULT 'oral' CHECK (route IN ('oral', 'topical', 'injection', 'inhaled', 'sublingual', 'other')), instructions text, -- e.g. "After food", "With warm water" quantity integer, -- number of tablets/units to dispense sort_order integer DEFAULT 0 -- for display ordering );`

---

## 12\. Invoices + Invoice Items + Payments

### Invoices

sql

\`CREATE TABLE invoices ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, patient\_id uuid REFERENCES patients(id) NOT NULL, appointment\_id uuid REFERENCES appointments(id),

\-- Human-readable invoice number invoice\_number text NOT NULL, -- e.g. "INV-GKH-001234" invoice\_date date DEFAULT CURRENT\_DATE,

\-- Amounts (all in rupees, integers) subtotal integer NOT NULL DEFAULT 0, discount integer DEFAULT 0, tax integer DEFAULT 0, -- for future GST support total integer NOT NULL DEFAULT 0, amount\_paid integer DEFAULT 0, amount\_pending integer GENERATED ALWAYS AS (total - amount\_paid) STORED,

\-- Payment status payment\_status text DEFAULT 'pending' CHECK (payment\_status IN ('pending', 'partial', 'paid', 'waived')), payment\_method text CHECK (payment\_method IN ('cash', 'upi', 'card', 'online', 'other')),

notes text, created\_by uuid REFERENCES users(id),

created\_at timestamptz DEFAULT now(), updated\_at timestamptz DEFAULT now(),

UNIQUE (clinic\_id, invoice\_number) );\`

### Invoice Items

sql

`CREATE TABLE invoice_items ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid REFERENCES invoices(id) ON DELETE CASCADE NOT NULL, description text NOT NULL, -- e.g. "General Consultation", "ECG Test" quantity integer DEFAULT 1, unit_price integer NOT NULL, -- rupees total integer NOT NULL, -- quantity × unit_price sort_order integer DEFAULT 0 );`

### Payments — individual payment transactions

sql

`CREATE TABLE payments ( id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid REFERENCES clinics(id) NOT NULL, invoice_id uuid REFERENCES invoices(id) NOT NULL, amount integer NOT NULL, -- rupees payment_method text NOT NULL CHECK (payment_method IN ('cash', 'upi', 'card', 'online', 'other')), payment_reference text, -- UPI transaction ID, last 4 of card, etc. notes text, collected_by uuid REFERENCES users(id), paid_at timestamptz DEFAULT now(), created_at timestamptz DEFAULT now() );`

---

## 13\. WhatsApp Conversations + Messages

### Conversations

sql

\`CREATE TABLE conversations ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, patient\_id uuid REFERENCES patients(id), -- null until patient is identified wa\_id text NOT NULL, -- "[919876543210@s.whatsapp.net](mailto:919876543210@s.whatsapp.net)" wa\_name text, -- WhatsApp display name of patient

\-- AI conversation state machine state text DEFAULT 'idle', -- States: idle → greeting → selecting\_doctor → selecting\_date → -- selecting\_slot → confirming → booked → -- checking\_appointment → cancelling context jsonb DEFAULT '{}', -- temp data being collected -- Example: {"doctor\_id": "...", "date": "2026-06-03", "slot": "10:30"}

\-- AI vs Human mode mode text DEFAULT 'ai' CHECK (mode IN ('ai', 'human')), assigned\_to uuid REFERENCES users(id), -- receptionist in human mode

status text DEFAULT 'active' CHECK (status IN ('active', 'resolved')), last\_message\_at timestamptz DEFAULT now(),

created\_at timestamptz DEFAULT now(), updated\_at timestamptz DEFAULT now(),

UNIQUE (clinic\_id, wa\_id) );\`

### Messages

sql

\`CREATE TABLE messages ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), conversation\_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL, clinic\_id uuid REFERENCES clinics(id) NOT NULL,

role text NOT NULL CHECK (role IN ('patient', 'bot', 'staff')), -- patient = incoming, bot = AI response, staff = human receptionist

content text NOT NULL, wa\_message\_id text, -- WhatsApp message ID for deduplication is\_read boolean DEFAULT false, created\_at timestamptz DEFAULT now() );\`

---

## 14\. Reminders

sql

\`CREATE TABLE reminders ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) NOT NULL, appointment\_id uuid REFERENCES appointments(id) NOT NULL, patient\_id uuid REFERENCES patients(id) NOT NULL,

type text NOT NULL CHECK (type IN ( 'confirmation', -- sent right after booking 'reminder\_24h', -- 24 hours before 'reminder\_1h', -- 1 hour before 'follow\_up', -- after appointment is completed 'no\_show\_followup' -- after no-show is marked )),

channel text DEFAULT 'whatsapp' CHECK (channel IN ('whatsapp', 'sms')),

status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),

scheduled\_at timestamptz NOT NULL, sent\_at timestamptz, error\_message text, -- store error if sending failed

created\_at timestamptz DEFAULT now() );\`

---

## 15\. In-App Notifications + Settings

### Notifications

sql

\`CREATE TABLE notifications ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, user\_id uuid REFERENCES users(id), -- null = visible to all clinic users

type text NOT NULL, -- Types: -- 'new\_whatsapp\_booking' → patient booked via bot -- 'new\_widget\_booking' → patient booked via website -- 'appointment\_cancelled' → any cancellation -- 'patient\_no\_show' → no-show marked -- 'bot\_handoff' → bot couldn't understand, needs human -- 'payment\_pending' → unpaid invoice flag -- 'waitlist\_slot\_opened' → cancellation opened a slot

title text NOT NULL, body text NOT NULL,

\-- Link to relevant record entity\_type text, -- 'appointment', 'patient', 'conversation', 'invoice' entity\_id uuid,

is\_read boolean DEFAULT false, created\_at timestamptz DEFAULT now() );\`

### Notification Settings — per clinic preferences

sql

\`CREATE TABLE notification\_settings ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id) UNIQUE NOT NULL,

\-- Which reminders to send send\_confirmation boolean DEFAULT true, send\_reminder\_24h boolean DEFAULT true, send\_reminder\_1h boolean DEFAULT false, send\_follow\_up boolean DEFAULT false, send\_no\_show\_followup boolean DEFAULT false,

\-- Custom message templates (null = use default) confirmation\_template text, reminder\_24h\_template text, reminder\_1h\_template text, follow\_up\_template text,

updated\_at timestamptz DEFAULT now() );\`

---

## 16\. Audit Logs

*Immutable. Never update or delete rows here. Append only.*

sql

\`CREATE TABLE audit\_logs ( id uuid PRIMARY KEY DEFAULT gen\_random\_uuid(), clinic\_id uuid REFERENCES clinics(id), -- null for super-admin actions user\_id uuid REFERENCES users(id),

\-- Denormalized so log remains useful even if user is deactivated user\_name text, user\_roles text\[\],

\-- What happened action text NOT NULL, -- Format: "entity.verb" -- Examples: -- 'appointment.created' 'appointment.cancelled' 'appointment.status\_changed' -- 'patient.created' 'patient.updated' -- 'doctor.created' 'doctor.schedule\_updated' -- 'invoice.created' 'payment.collected' -- 'user.created' 'user.deactivated' -- 'conversation.mode\_changed' (ai → human) -- 'clinic.settings\_updated'

entity\_type text NOT NULL, -- 'appointment', 'patient', 'doctor', etc. entity\_id uuid,

\-- Before/after snapshot for changes old\_data jsonb, -- null for create actions new\_data jsonb, -- null for delete actions

\-- Request context ip\_address text, user\_agent text,

created\_at timestamptz DEFAULT now() -- NO updated\_at — this table is append-only forever );\`

---

## 17\. Indexes

sql

-   `- Appointments — most queried tableCREATE INDEX idx_appointments_clinic_date ON appointments(clinic_id, appointment_date);CREATE INDEX idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);CREATE INDEX idx_appointments_patient ON appointments(patient_id);CREATE INDEX idx_appointments_status ON appointments(clinic_id, status);- QueueCREATE INDEX idx_queue_clinic_date ON queue_tokens(clinic_id, token_date);CREATE INDEX idx_queue_status ON queue_tokens(clinic_id, token_date, status);- Patients — heavy search usageCREATE INDEX idx_patients_clinic ON patients(clinic_id);CREATE INDEX idx_patients_phone ON patients(clinic_id, phone);CREATE INDEX idx_patients_code ON patients(clinic_id, patient_code);CREATE INDEX idx_patients_name ON patients USING gin (to_tsvector('english', full_name)); - Full text search on patient name- WhatsAppCREATE INDEX idx_conversations_wa_id ON conversations(clinic_id, wa_id);CREATE INDEX idx_conversations_status ON conversations(clinic_id, status, mode);CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at);- Reminders — cron job polls this constantlyCREATE INDEX idx_reminders_pending ON reminders(status, scheduled_at) WHERE status = 'pending';- NotificationsCREATE INDEX idx_notifications_user ON notifications(clinic_id, user_id, is_read);- Audit logsCREATE INDEX idx_audit_clinic_date ON audit_logs(clinic_id, created_at DESC);CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);`

---

## 18\. Row Level Security (RLS)

RLS is enabled on every table. The core pattern:

sql

-   `- Enable RLS on all tablesALTER TABLE appointments ENABLE ROW LEVEL SECURITY;- (repeat for every table)- Helper function: get current user's clinic_idCREATE OR REPLACE FUNCTION get_current_clinic_id()RETURNS uuid AS $$ SELECT clinic_id FROM users WHERE id = auth.uid()$$ LANGUAGE sql SECURITY DEFINER;- Helper function: get current user's rolesCREATE OR REPLACE FUNCTION get_current_roles()RETURNS text[] AS $$ SELECT roles FROM users WHERE id = auth.uid()$$ LANGUAGE sql SECURITY DEFINER;- Helper function: check if current user is super adminCREATE OR REPLACE FUNCTION is_super_admin()RETURNS boolean AS $$ SELECT 'super_admin' = ANY(roles) FROM users WHERE id = auth.uid()$$ LANGUAGE sql SECURITY DEFINER;- Example policy on appointments tableCREATE POLICY "clinic_isolation_appointments" ON appointments USING ( is_super_admin() - super admin sees all OR clinic_id = get_current_clinic_id() - others see only their clinic );- Doctor can only see their own appointmentsCREATE POLICY "doctor_own_appointments" ON appointments FOR SELECT USING ( is_super_admin() OR (clinic_id = get_current_clinic_id() AND ( 'admin' = ANY(get_current_roles()) OR 'receptionist' = ANY(get_current_roles()) OR ( 'doctor' = ANY(get_current_roles()) AND doctor_id = (SELECT id FROM doctors WHERE user_id = auth.uid() LIMIT 1) ) )) );`

**General rule:**

-   Super admin: bypasses all restrictions via service role key or `is_super_admin()` check
-   Admin + Receptionist: see all data within their `clinic_id`
-   Doctor: see only rows where `doctor_id` matches their linked doctor record

---

## 19\. Key Functions + Triggers

### Auto-update `updated_at`

sql

\`CREATE OR REPLACE FUNCTION update\_updated\_at() RETURNS TRIGGER AS $$ BEGIN NEW.updated\_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

\-- Apply to all tables with updated\_at CREATE TRIGGER update\_clinics\_updated\_at BEFORE UPDATE ON clinics FOR EACH ROW EXECUTE FUNCTION update\_updated\_at(); CREATE TRIGGER update\_users\_updated\_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update\_updated\_at(); CREATE TRIGGER update\_appointments\_updated\_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update\_updated\_at(); CREATE TRIGGER update\_patients\_updated\_at BEFORE UPDATE ON patients FOR EACH ROW EXECUTE FUNCTION update\_updated\_at(); -- (repeat for all tables with updated\_at)\`

### Update patient visit stats on appointment completion

sql

\`CREATE OR REPLACE FUNCTION update\_patient\_visit\_stats() RETURNS TRIGGER AS $$ BEGIN -- When appointment is marked completed IF NEW.status = 'completed' AND OLD.status != 'completed' THEN UPDATE patients SET total\_visits = total\_visits + 1, last\_visit\_date = NEW.appointment\_date WHERE id = NEW.patient\_id; END IF;

\-- When appointment is marked no\_show IF NEW.status = 'no\_show' AND OLD.status != 'no\_show' THEN UPDATE patients SET no\_show\_count = no\_show\_count + 1 WHERE id = NEW.patient\_id; END IF;

RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER track\_patient\_visits AFTER UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update\_patient\_visit\_stats();\`

### Slot availability function (used by slot picker, bot, and widget)

sql

\`CREATE OR REPLACE FUNCTION get\_available\_slots( p\_doctor\_id uuid, p\_date date, p\_clinic\_id uuid ) RETURNS TABLE ( slot\_time time, is\_available boolean ) AS $$ DECLARE v\_day\_of\_week integer; v\_schedule RECORD; v\_slot\_duration integer; v\_buffer\_time integer; v\_current\_time time; BEGIN v\_day\_of\_week := EXTRACT(DOW FROM p\_date);

\-- Get doctor's schedule and slot settings SELECT ds.start\_time, ds.end\_time, ds.is\_working, d.slot\_duration, d.buffer\_time INTO v\_schedule FROM doctor\_schedules ds JOIN doctors d ON [d.id](http://d.id) = ds.doctor\_id WHERE ds.doctor\_id = p\_doctor\_id AND ds.day\_of\_week = v\_day\_of\_week;

\-- Return empty if doctor not working this day IF NOT FOUND OR NOT v\_schedule.is\_working THEN RETURN; END IF;

\-- Return empty if doctor is on leave this date IF EXISTS ( SELECT 1 FROM doctor\_leaves WHERE doctor\_id = p\_doctor\_id AND leave\_date = p\_date ) THEN RETURN; END IF;

\-- Return empty if clinic blocked this date IF EXISTS ( SELECT 1 FROM blocked\_dates WHERE clinic\_id = p\_clinic\_id AND blocked\_date = p\_date ) THEN RETURN; END IF;

\-- Generate slots v\_current\_time := v\_schedule.start\_time; v\_slot\_duration := v\_schedule.slot\_duration; v\_buffer\_time := v\_schedule.buffer\_time;

WHILE v\_current\_time + (v\_slot\_duration || ' minutes')::interval <= v\_schedule.end\_time LOOP

```
-- Check if this slot falls within a break
IF NOT EXISTS (
  SELECT 1 FROM doctor_breaks
  WHERE doctor_id = p_doctor_id
    AND day_of_week = v_day_of_week
    AND v_current_time >= start_time
    AND v_current_time < end_time
) THEN
  -- Check if this slot is already booked
  slot_time    := v_current_time;
  is_available := NOT EXISTS (
    SELECT 1 FROM appointments
    WHERE doctor_id    = p_doctor_id
      AND appointment_date = p_date
      AND start_time   = v_current_time
      AND status NOT IN ('cancelled', 'no_show')
  );
  RETURN NEXT;
END IF;

v_current_time := v_current_time
  + ((v_slot_duration + v_buffer_time) || ' minutes')::interval;
```

END LOOP; END; $$ LANGUAGE plpgsql;\`

**Usage:**

sql

`SELECT * FROM get_available_slots( '550e8400-e29b-41d4-a716-446655440000', -- doctor_id '2026-06-03', -- date 'a5ca7254-5f4f-4b03-b40d-17703b1d10b0' -- clinic_id ); -- Returns: [{ slot_time: '09:00', is_available: true }, ...]`

---

## Complete Table Summary

| Table | Rows (est. per clinic/month) | Purpose |
| --- | --- | --- |
| clinics | 1 per client | Tenant root |
| users | 3–10 per clinic | Dashboard logins |
| doctors | 1–10 per clinic | Doctor profiles |
| doctor_schedules | 7 per doctor | Weekly working hours |
| doctor_breaks | 2–5 per doctor | Daily break windows |
| doctor_leaves | 0–20 per doctor | Off days |
| services | 5–20 per clinic | Billable services |
| doctor_services | 5–30 per clinic | Doctor-service mapping |
| patients | 200–500/month | Patient registry |
| appointments | 500–3000/month | All bookings |
| queue_tokens | 500–3000/month | Queue management |
| blocked_dates | 2–5/month | Clinic holidays |
| waitlist | 50–200/month | Overflow bookings |
| consultations | 500–3000/month | Clinical notes |
| prescriptions | 500–3000/month | Prescription records |
| prescription_items | 1500–9000/month | Individual medicines |
| invoices | 500–3000/month | Billing records |
| invoice_items | 500–3000/month | Line items |
| payments | 500–3000/month | Payment transactions |
| conversations | 200–500/month | WhatsApp sessions |
| messages | 2000–10000/month | Chat messages |
| reminders | 1000–6000/month | Automated alerts |
| notifications | 500–2000/month | In-app alerts |
| notification_settings | 1 per clinic | Reminder config |
| audit_logs | 2000–10000/month | Immutable trail |

**Total tables: 24ABDM-ready:** `patients.abha_id` column exists, empty for now **Scale:** comfortably handles 10 clinics × 500 patients/day on Supabase free tier

---

*Kodoc Backend Schema v1.0 · June 2026*

/