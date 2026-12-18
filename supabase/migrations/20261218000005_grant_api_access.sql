-- =====================================================================
-- 0005 Table privileges for the Data API
--
-- Newer Supabase projects no longer grant the API roles (anon,
-- authenticated) automatic access to new tables in `public`. Without a
-- GRANT every request fails with 403 / "permission denied" before RLS
-- runs. Grant exactly what the app needs, to logged-in users only; RLS
-- policies and triggers (0002, 0003) still decide which rows and columns.
-- Revoking first makes the result the same on old and new projects.
-- =====================================================================

revoke all on public.departments, public.profiles, public.use_cases from anon, authenticated;

grant select                         on public.departments to authenticated;
grant select, update                 on public.profiles    to authenticated;
grant select, insert, update, delete on public.use_cases   to authenticated;

grant all on public.departments, public.profiles, public.use_cases to service_role;
