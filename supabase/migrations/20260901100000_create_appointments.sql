create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.profiles(id) on delete cascade,
  appointment_date date not null,
  appointment_time time not null,
  appointment_type text not null check (appointment_type in ('New Consultation', 'Follow-up', 'Review')),
  reason text,
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Checked In', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists appointments_clinic_date_idx
  on public.appointments (clinic_id, appointment_date, appointment_time);

create index if not exists appointments_patient_idx
  on public.appointments (patient_id);

alter table public.appointments enable row level security;

create policy "Clinic members read appointments"
on public.appointments for select
using (public.is_clinic_member(clinic_id));

create policy "Clinic members manage appointments"
on public.appointments for all
using (public.is_clinic_member(clinic_id))
with check (public.is_clinic_member(clinic_id));
