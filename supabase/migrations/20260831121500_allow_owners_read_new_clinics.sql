-- The create-clinic flow returns the inserted clinic ID before its owner
-- membership is created. Owners must therefore be able to read their own row.
drop policy if exists "Members read clinics" on public.clinics;
create policy "Members and owners read clinics" on public.clinics
for select using (owner_id = auth.uid() or public.is_clinic_member(id));
