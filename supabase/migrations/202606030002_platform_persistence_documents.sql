create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete set null,
  full_name text not null,
  specialization text,
  qualification text,
  bio text,
  avatar_url text,
  consultation_fee integer default 0 not null,
  slot_duration integer default 15 not null check (slot_duration in (10, 15, 20, 30, 45, 60)),
  buffer_time integer default 0 not null check (buffer_time in (0, 5, 10, 15)),
  is_active boolean default true not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.doctor_schedules (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.doctors(id) on delete cascade not null,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_working boolean default true not null,
  unique (doctor_id, day_of_week)
);

create table if not exists public.doctor_breaks (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.doctors(id) on delete cascade not null,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  label text default 'Break'
);

create table if not exists public.doctor_leaves (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.doctors(id) on delete cascade not null,
  leave_date date not null,
  reason text,
  created_at timestamptz default now(),
  unique (doctor_id, leave_date)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  name text not null,
  description text,
  duration integer not null check (duration > 0),
  price integer default 0 not null,
  is_active boolean default true not null,
  created_at timestamptz default now()
);

create table if not exists public.doctor_services (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.doctors(id) on delete cascade not null,
  service_id uuid references public.services(id) on delete cascade not null,
  unique (doctor_id, service_id)
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  patient_number integer not null,
  patient_code text not null,
  full_name text not null,
  phone text not null,
  age integer,
  gender text check (gender in ('female', 'male', 'other', 'unknown')),
  allergies text,
  chronic_conditions text[] default '{}'::text[],
  notes text,
  wa_id text,
  abha_id text,
  total_visits integer default 0 not null,
  no_show_count integer default 0 not null,
  last_visit_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (clinic_id, phone),
  unique (clinic_id, patient_number),
  unique (clinic_id, patient_code)
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  patient_id uuid references public.patients(id) not null,
  doctor_id uuid references public.doctors(id) not null,
  service_id uuid references public.services(id),
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  source text default 'dashboard' not null check (source in ('dashboard', 'whatsapp', 'widget')),
  status text default 'scheduled' not null check (
    status in ('scheduled', 'confirmed', 'arrived', 'in_consultation', 'completed', 'no_show', 'cancelled')
  ),
  notes text,
  cancellation_reason text,
  cancelled_by uuid references public.users(id),
  cancelled_at timestamptz,
  booked_by uuid references public.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.queue_tokens (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  appointment_id uuid references public.appointments(id) on delete cascade not null unique,
  patient_id uuid references public.patients(id) not null,
  doctor_id uuid references public.doctors(id) not null,
  token_date date not null,
  token_number integer not null,
  status text default 'waiting' not null check (status in ('waiting', 'serving', 'completed', 'skipped', 'no_show')),
  is_priority boolean default false not null,
  arrived_at timestamptz,
  called_at timestamptz,
  served_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (clinic_id, token_date, token_number)
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  appointment_id uuid references public.appointments(id) not null unique,
  patient_id uuid references public.patients(id) not null,
  doctor_id uuid references public.doctors(id) not null,
  chief_complaint text,
  symptoms text[] default '{}'::text[],
  vitals jsonb default '{}'::jsonb,
  diagnosis text,
  icd_code text,
  clinical_notes text,
  prescription_notes text,
  follow_up_date date,
  status text default 'in_progress' not null check (status in ('in_progress', 'completed')),
  created_at timestamptz default now(),
  completed_at timestamptz,
  updated_at timestamptz default now()
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  consultation_id uuid references public.consultations(id) not null,
  patient_id uuid references public.patients(id) not null,
  doctor_id uuid references public.doctors(id) not null,
  medicines jsonb default '[]'::jsonb,
  instructions text,
  created_at timestamptz default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  patient_id uuid references public.patients(id) not null,
  appointment_id uuid references public.appointments(id),
  status text default 'unpaid' not null check (status in ('unpaid', 'partial', 'paid', 'cancelled')),
  total integer default 0 not null,
  created_by uuid references public.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  description text not null,
  quantity integer default 1 not null,
  unit_price integer not null,
  total integer not null,
  sort_order integer default 0
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) not null,
  invoice_id uuid references public.invoices(id) not null,
  amount integer not null,
  payment_method text not null check (payment_method in ('cash', 'upi', 'card', 'online', 'other')),
  payment_reference text,
  notes text,
  collected_by uuid references public.users(id),
  paid_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  patient_id uuid references public.patients(id),
  wa_id text not null,
  wa_name text,
  state text default 'idle' not null,
  context jsonb default '{}'::jsonb,
  mode text default 'ai' not null check (mode in ('ai', 'human')),
  status text default 'active' not null check (status in ('active', 'resolved')),
  assigned_to uuid references public.users(id),
  last_message_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  role text not null check (role in ('patient', 'bot', 'staff')),
  content text not null,
  is_read boolean default false not null,
  created_at timestamptz default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) not null,
  appointment_id uuid references public.appointments(id) not null,
  patient_id uuid references public.patients(id) not null,
  type text not null check (type in ('confirmation', 'reminder_24h', 'reminder_1h', 'follow_up', 'no_show_followup')),
  channel text default 'whatsapp' not null check (channel in ('whatsapp')),
  status text default 'pending' not null check (status in ('pending', 'sent', 'failed', 'cancelled')),
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.notification_settings (
  clinic_id uuid primary key references public.clinics(id) on delete cascade,
  send_confirmation boolean default true not null,
  send_reminder_24h boolean default true not null,
  send_reminder_1h boolean default false not null,
  send_follow_up boolean default true not null,
  send_no_show_followup boolean default true not null,
  updated_at timestamptz default now()
);

create table if not exists public.patient_documents (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  patient_id uuid references public.patients(id) on delete cascade not null,
  uploaded_by uuid references public.users(id),
  bucket text default 'patient-documents' not null,
  storage_path text not null,
  file_name text not null,
  content_type text not null,
  file_size integer not null check (file_size <= 10485760),
  document_type text default 'medical_record' not null,
  is_active boolean default true not null,
  created_at timestamptz default now(),
  unique (bucket, storage_path)
);

create table if not exists public.clinic_documents (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  uploaded_by uuid references public.users(id),
  bucket text default 'clinic-assets' not null,
  storage_path text not null,
  file_name text not null,
  content_type text not null,
  file_size integer not null check (file_size <= 10485760),
  document_type text default 'asset' not null,
  is_active boolean default true not null,
  created_at timestamptz default now(),
  unique (bucket, storage_path)
);

create table if not exists public.generated_documents (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade not null,
  patient_id uuid references public.patients(id),
  appointment_id uuid references public.appointments(id),
  consultation_id uuid references public.consultations(id),
  invoice_id uuid references public.invoices(id),
  generated_by uuid references public.users(id),
  bucket text default 'generated-documents' not null,
  storage_path text not null,
  file_name text not null,
  content_type text default 'application/pdf' not null,
  file_size integer not null check (file_size <= 5242880),
  document_type text not null check (document_type in ('prescription', 'invoice')),
  created_at timestamptz default now(),
  unique (bucket, storage_path)
);

create or replace function public.generate_patient_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_num integer;
  prefix text;
begin
  if new.patient_number is null or new.patient_number = 0 then
    select coalesce(max(patient_number), 0) + 1 into next_num
    from public.patients
    where clinic_id = new.clinic_id;
    new.patient_number := next_num;
  end if;

  if new.patient_code is null or new.patient_code = '' then
    select coalesce(patient_id_prefix, 'KDC') into prefix
    from public.clinics
    where id = new.clinic_id;
    new.patient_code := prefix || '-' || lpad(new.patient_number::text, 5, '0');
  end if;

  return new;
end;
$$;

drop trigger if exists set_patient_code on public.patients;
create trigger set_patient_code
before insert on public.patients
for each row execute function public.generate_patient_code();

create or replace function public.create_queue_token_for_appointment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_token integer;
begin
  if new.status not in ('confirmed', 'arrived', 'in_consultation') then
    return new;
  end if;

  select coalesce(max(token_number), 0) + 1 into next_token
  from public.queue_tokens
  where clinic_id = new.clinic_id
    and token_date = new.appointment_date;

  insert into public.queue_tokens (
    clinic_id,
    appointment_id,
    patient_id,
    doctor_id,
    token_date,
    token_number
  )
  values (
    new.clinic_id,
    new.id,
    new.patient_id,
    new.doctor_id,
    new.appointment_date,
    next_token
  )
  on conflict (appointment_id) do nothing;

  return new;
end;
$$;

drop trigger if exists create_queue_token_after_appointment on public.appointments;
create trigger create_queue_token_after_appointment
after insert on public.appointments
for each row execute function public.create_queue_token_for_appointment();

create or replace function public.update_patient_visit_stats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'completed' and old.status <> 'completed' then
    update public.patients
    set total_visits = total_visits + 1,
        last_visit_date = new.appointment_date
    where id = new.patient_id;
  end if;

  if new.status = 'no_show' and old.status <> 'no_show' then
    update public.patients
    set no_show_count = no_show_count + 1
    where id = new.patient_id;
  end if;

  return new;
end;
$$;

drop trigger if exists track_patient_visits on public.appointments;
create trigger track_patient_visits
after update on public.appointments
for each row execute function public.update_patient_visit_stats();

create or replace function public.is_current_doctor(target_doctor_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.doctors
    where id = target_doctor_id
      and user_id = auth.uid()
  );
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'doctors', 'patients', 'appointments', 'queue_tokens', 'consultations', 'prescriptions',
    'invoices', 'payments', 'conversations', 'messages', 'reminders', 'notification_settings',
    'patient_documents', 'clinic_documents', 'generated_documents'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end $$;

create or replace function public.clinic_staff_can_access(row_clinic_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_super_admin()
    or (
      row_clinic_id = public.get_current_clinic_id()
      and (
        public.has_role('admin')
        or public.has_role('receptionist')
        or public.has_role('doctor')
      )
    );
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'services', 'patients', 'queue_tokens', 'invoices', 'payments', 'conversations',
    'messages', 'reminders', 'notification_settings', 'patient_documents', 'clinic_documents',
    'generated_documents'
  ]
  loop
    execute format('drop policy if exists "%s_staff_select" on public.%I', table_name, table_name);
    execute format(
      'create policy "%s_staff_select" on public.%I for select using (public.clinic_staff_can_access(clinic_id))',
      table_name,
      table_name
    );
  end loop;
end $$;

drop policy if exists "doctors_staff_select" on public.doctors;
create policy "doctors_staff_select"
on public.doctors for select
using (
  public.is_super_admin()
  or (
    clinic_id = public.get_current_clinic_id()
    and (public.has_role('admin') or public.has_role('receptionist') or public.is_current_doctor(id))
  )
);

drop policy if exists "appointments_staff_select" on public.appointments;
create policy "appointments_staff_select"
on public.appointments for select
using (
  public.is_super_admin()
  or (
    clinic_id = public.get_current_clinic_id()
    and (
      public.has_role('admin')
      or public.has_role('receptionist')
      or (public.has_role('doctor') and public.is_current_doctor(doctor_id))
    )
  )
);

drop policy if exists "consultations_staff_select" on public.consultations;
create policy "consultations_staff_select"
on public.consultations for select
using (
  public.is_super_admin()
  or (
    clinic_id = public.get_current_clinic_id()
    and (
      public.has_role('admin')
      or public.has_role('receptionist')
      or (public.has_role('doctor') and public.is_current_doctor(doctor_id))
    )
  )
);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'doctors', 'services', 'patients', 'appointments', 'queue_tokens', 'consultations',
    'prescriptions', 'invoices', 'invoice_items', 'payments', 'conversations', 'messages',
    'reminders', 'notification_settings', 'patient_documents', 'clinic_documents', 'generated_documents'
  ]
  loop
    execute format('drop policy if exists "%s_admin_reception_write" on public.%I', table_name, table_name);
    execute format(
      'create policy "%s_admin_reception_write" on public.%I for all using (public.is_super_admin() or (clinic_id = public.get_current_clinic_id() and (public.has_role(''admin'') or public.has_role(''receptionist'')))) with check (public.is_super_admin() or (clinic_id = public.get_current_clinic_id() and (public.has_role(''admin'') or public.has_role(''receptionist''))))',
      table_name,
      table_name
    );
  end loop;
end $$;

create index if not exists idx_doctors_clinic on public.doctors(clinic_id);
create index if not exists idx_services_clinic on public.services(clinic_id);
create index if not exists idx_patients_clinic_phone on public.patients(clinic_id, phone);
create index if not exists idx_patients_clinic_code on public.patients(clinic_id, patient_code);
create index if not exists idx_appointments_clinic_date on public.appointments(clinic_id, appointment_date);
create index if not exists idx_appointments_doctor_date on public.appointments(doctor_id, appointment_date);
create index if not exists idx_queue_clinic_date on public.queue_tokens(clinic_id, token_date);
create index if not exists idx_invoice_items_invoice on public.invoice_items(invoice_id);
create index if not exists idx_conversations_clinic_status on public.conversations(clinic_id, status, mode);
create index if not exists idx_messages_conversation_date on public.messages(conversation_id, created_at);
create index if not exists idx_reminders_pending on public.reminders(status, scheduled_at) where status = 'pending';
create index if not exists idx_patient_documents_patient on public.patient_documents(patient_id, created_at desc);
create index if not exists idx_generated_documents_patient on public.generated_documents(patient_id, created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('clinic-assets', 'clinic-assets', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('patient-documents', 'patient-documents', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('generated-documents', 'generated-documents', false, 5242880, array['application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
