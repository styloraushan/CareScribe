-- CareScribe clinic onboarding. Run this migration in the Supabase SQL editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  specialization text,
  phone text,
  email text,
  address text,
  city text,
  state text,
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.clinic_members (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (clinic_id, user_id)
);

-- Creates a profile for every new email/OAuth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do update set full_name = excluded.full_name;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Membership lookup avoids RLS recursion in policies.
create or replace function public.is_clinic_member(target_clinic uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clinic_members where clinic_id = target_clinic and user_id = auth.uid());
$$;

alter table public.profiles enable row level security;
alter table public.clinics enable row level security;
alter table public.clinic_members enable row level security;

create policy "Users read own profile" on public.profiles for select using (id = auth.uid());
create policy "Users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "Users insert own profile" on public.profiles for insert with check (id = auth.uid());

create policy "Members read clinics" on public.clinics for select using (public.is_clinic_member(id));
create policy "Users create owned clinics" on public.clinics for insert with check (owner_id = auth.uid());
create policy "Owners update clinics" on public.clinics for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "Members read clinic membership" on public.clinic_members for select using (user_id = auth.uid() or public.is_clinic_member(clinic_id));
create policy "Owners create their first membership" on public.clinic_members for insert with check (
  user_id = auth.uid() and role = 'owner' and exists (select 1 from public.clinics where id = clinic_id and owner_id = auth.uid())
);

-- Private logo bucket: authenticated clinic members can access their clinic's files.
insert into storage.buckets (id, name, public) values ('clinic-logos', 'clinic-logos', false)
on conflict (id) do nothing;
create policy "Members read clinic logos" on storage.objects for select to authenticated
using (bucket_id = 'clinic-logos' and public.is_clinic_member((storage.foldername(name))[1]::uuid));
create policy "Owners upload clinic logos" on storage.objects for insert to authenticated
with check (bucket_id = 'clinic-logos' and (storage.foldername(name))[1]::uuid in (select id from public.clinics where owner_id = auth.uid()));
create policy "Owners update clinic logos" on storage.objects for update to authenticated
using (bucket_id = 'clinic-logos' and (storage.foldername(name))[1]::uuid in (select id from public.clinics where owner_id = auth.uid()));
