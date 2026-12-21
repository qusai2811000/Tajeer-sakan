-- Platform administration is sourced from Supabase Auth app_metadata only.
-- Users cannot edit raw_app_meta_data through the public Auth client.
create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_platform_admin() from public;
revoke all on function public.is_platform_admin() from anon;
grant execute on function public.is_platform_admin() to authenticated;

drop policy if exists "Platform admins read all properties" on public.properties;
create policy "Platform admins read all properties"
on public.properties
for select
to authenticated
using ((select public.is_platform_admin()));

drop policy if exists "Platform admins moderate properties" on public.properties;
create policy "Platform admins moderate properties"
on public.properties
for update
to authenticated
using ((select public.is_platform_admin()))
with check ((select public.is_platform_admin()));

drop policy if exists "Platform admins read all property images" on public.property_images;
create policy "Platform admins read all property images"
on public.property_images
for select
to authenticated
using ((select public.is_platform_admin()));