alter table public.clinics add column if not exists registration_token uuid not null default gen_random_uuid();
create unique index if not exists clinics_registration_token_key on public.clinics(registration_token);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text,
  date_of_birth date,
  gender text,
  address text,
  created_at timestamptz not null default now(),
  unique(clinic_id, phone)
);
alter table public.patients enable row level security;
create policy "Clinic members read patients" on public.patients for select using (public.is_clinic_member(clinic_id));
create policy "Clinic members manage patients" on public.patients for all using (public.is_clinic_member(clinic_id)) with check (public.is_clinic_member(clinic_id));

-- This narrow RPC is the only anonymous path. It accepts a clinic's unguessable
-- registration token and creates a patient only for that matching clinic.
create or replace function public.register_patient(
  p_token uuid, p_full_name text, p_phone text, p_email text default null,
  p_date_of_birth date default null, p_gender text default null, p_address text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare target_clinic uuid; patient_id uuid;
begin
  select id into target_clinic from public.clinics where registration_token = p_token;
  if target_clinic is null then raise exception 'Invalid registration link'; end if;
  insert into public.patients (clinic_id, full_name, phone, email, date_of_birth, gender, address)
  values (target_clinic, trim(p_full_name), trim(p_phone), nullif(trim(p_email), ''), p_date_of_birth, nullif(trim(p_gender), ''), nullif(trim(p_address), ''))
  on conflict (clinic_id, phone) do update set full_name = excluded.full_name, email = excluded.email, date_of_birth = excluded.date_of_birth, gender = excluded.gender, address = excluded.address
  returning id into patient_id;
  return patient_id;
end;
$$;
grant execute on function public.register_patient(uuid, text, text, text, date, text, text) to anon, authenticated;
