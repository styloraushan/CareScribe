create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.profiles(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  title text not null default 'Consultation',
  summary text not null default '',
  consultation_date timestamptz not null default now(),
  soap_note jsonb not null default '{}'::jsonb,
  prescription_items jsonb not null default '[]'::jsonb,
  status text not null default 'Saved' check (status in ('Saved', 'Completed')),
  created_at timestamptz not null default now()
);

create index if not exists consultations_clinic_date_idx
  on public.consultations (clinic_id, consultation_date desc);

alter table public.consultations enable row level security;

create policy "Clinic members read consultations"
on public.consultations for select
using (public.is_clinic_member(clinic_id));

create policy "Clinic members manage consultations"
on public.consultations for all
using (public.is_clinic_member(clinic_id))
with check (public.is_clinic_member(clinic_id));
