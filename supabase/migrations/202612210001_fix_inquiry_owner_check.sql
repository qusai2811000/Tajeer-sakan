-- Ensure a renter can only submit an inquiry addressed to the actual owner
-- of a published property. The existing policy compared p.owner_id to itself.
drop policy if exists "Renters create inquiries" on public.inquiries;

create policy "Renters create inquiries"
on public.inquiries
for insert
to authenticated
with check (
  renter_id = (select auth.uid())
  and renter_id <> owner_id
  and exists (
    select 1
    from public.properties p
    where p.id = inquiries.property_id
      and p.status = 'published'
      and p.owner_id = inquiries.owner_id
  )
);
