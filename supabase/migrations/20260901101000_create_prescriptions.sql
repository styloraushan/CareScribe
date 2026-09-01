create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'Draft' check (status in ('Draft', 'Approved')),
  medications jsonb not null default '[]'::jsonb,
  instructions text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists prescriptions_clinic_created_idx
  on public.prescriptions (clinic_id, created_at desc);

alter table public.prescriptions enable row level security;

create policy "Clinic members read prescriptions"
on public.prescriptions for select
using (public.is_clinic_member(clinic_id));

create policy "Clinic members manage prescriptions"
on public.prescriptions for all
using (public.is_clinic_member(clinic_id))
with check (public.is_clinic_member(clinic_id));
