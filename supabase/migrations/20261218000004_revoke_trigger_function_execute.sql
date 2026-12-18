-- =====================================================================
-- 0004 handle_new_user() is a trigger function: it must not be callable
-- through the API (/rest/v1/rpc/handle_new_user). Flagged by the Supabase
-- security advisor. The trigger on auth.users keeps working, because
-- triggers do not need EXECUTE for the inserting role.
-- =====================================================================
revoke execute on function public.handle_new_user() from public, anon, authenticated;
