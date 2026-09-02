-- Lets a clinic owner add an existing CareScribe user to their clinic as a doctor.
-- Auth users cannot be created from the browser, so the doctor must sign up first.
create or replace function public.add_clinic_doctor_by_email(p_email text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_clinic_id uuid;
  target_user_id uuid;
begin
  select clinic_id
    into target_clinic_id
  from public.clinic_members
  where user_id = auth.uid()
    and role = 'owner'
  limit 1;

  if target_clinic_id is null then
    raise exception 'Only clinic owners can add doctors.';
  end if;

  select id
    into target_user_id
  from auth.users
  where lower(email) = lower(trim(p_email));

  if target_user_id is null then
    raise exception 'No CareScribe account was found for this email. Ask the doctor to sign up first.';
  end if;

  insert into public.clinic_members (clinic_id, user_id, role)
  values (target_clinic_id, target_user_id, 'member')
  on conflict (clinic_id, user_id) do nothing;

  return target_user_id;
end;
$$;

revoke all on function public.add_clinic_doctor_by_email(text) from public;
grant execute on function public.add_clinic_doctor_by_email(text) to authenticated;
