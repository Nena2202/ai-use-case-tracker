-- =====================================================================
-- 0003 Row Level Security
-- RLS is ON for every table. With RLS on and no matching policy, access
-- is denied, so anything not listed below is forbidden (e.g. anon users
-- read nothing, nobody inserts profiles or departments via the API).
-- =====================================================================

alter table public.departments enable row level security;
alter table public.profiles    enable row level security;
alter table public.use_cases   enable row level security;

-- ---------------------------------------------------------------------
-- departments: every logged-in user can read
-- ---------------------------------------------------------------------
create policy "Logged-in users can read departments"
  on public.departments for select
  to authenticated
  using (true);

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create policy "Users read their own profile, managers read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_manager()));

-- Users may edit their own name / department. The role is protected by
-- the protect_profile_columns trigger. No INSERT policy: profiles are
-- created only by the on_auth_user_created trigger. No DELETE policy.
create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- use_cases
-- ---------------------------------------------------------------------
create policy "Employees read their own use cases, managers read all"
  on public.use_cases for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "Users create use cases as themselves"
  on public.use_cases for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- Which COLUMNS each role may change is enforced by the
-- use_cases_before_update trigger (see 0002).
create policy "Authors update their own use cases, managers update all"
  on public.use_cases for update
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()))
  with check (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "Authors delete their own use cases"
  on public.use_cases for delete
  to authenticated
  using (user_id = (select auth.uid()));
