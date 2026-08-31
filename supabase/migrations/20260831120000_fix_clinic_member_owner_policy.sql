-- Allow a clinic creator to add their required first owner membership without
-- evaluating the clinics table through its member-only RLS policy.
create or replace function public.is_clinic_owner(target_clinic uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.clinics
    where id = target_clinic and owner_id = auth.uid()
  );
$$;

drop policy if exists "Owners create their first membership" on public.clinic_members;
create policy "Owners create their first membership" on public.clinic_members
for insert with check (
  user_id = auth.uid()
  and role = 'owner'
  and public.is_clinic_owner(clinic_id)
);
