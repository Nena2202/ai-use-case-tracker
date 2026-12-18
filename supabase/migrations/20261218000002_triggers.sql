-- =====================================================================
-- 0002 Functions and triggers
--
-- Why triggers? Row Level Security decides WHICH ROWS a user may touch,
-- not WHICH COLUMNS. Employees may update their own use case, but must
-- never change `status` or `manager_comment`; nobody may change their
-- own `role`. The options were:
--   a) column privileges (GRANT UPDATE (col, ...)): rejected, because
--      employees and managers share the same Postgres role
--      `authenticated`, so the grant cannot tell them apart;
--   b) only allow updates through SECURITY DEFINER functions (RPC):
--      works, but every write in the app has to go through custom RPCs;
--   c) BEFORE UPDATE triggers that compare OLD and NEW and raise an
--      error: chosen. Plain table updates keep working and the rule
--      holds no matter how the request is made (app, console, curl).
--
-- Requests that come through the API carry a JWT, so auth.uid() is set.
-- Work done by the project owner in the SQL editor / dashboard runs with
-- no JWT (auth.uid() is null) and is allowed: that is how the manager
-- role is granted by hand.
-- =====================================================================

-- Is the current API user a manager? SECURITY DEFINER so it can read
-- profiles without being filtered by the profiles RLS policies (avoids
-- infinite recursion when used inside those policies).
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'manager'
  );
$$;

revoke all on function public.is_manager() from public, anon;
grant execute on function public.is_manager() to authenticated;

-- ---------------------------------------------------------------------
-- New sign-up -> profile with role 'employee' (always)
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, department_id, role)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    -- only accept a department id that really exists; anything else -> null
    (select d.id from public.departments d
      where d.id::text = new.raw_user_meta_data ->> 'department_id'),
    'employee'  -- never taken from user input
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- profiles: nobody can change their role (or id) through the API
-- ---------------------------------------------------------------------
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    if new.role is distinct from old.role then
      raise exception 'You cannot change a role' using errcode = '42501';
    end if;
    if new.id is distinct from old.id or new.created_at is distinct from old.created_at then
      raise exception 'You cannot change these profile fields' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger protect_profile_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- use_cases INSERT: status starts as Idea, no comment
-- (that the author is the caller is checked by the RLS insert policy)
-- ---------------------------------------------------------------------
create or replace function public.use_cases_before_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    new.status          := 'Idea';
    new.manager_comment := null;
    new.created_at      := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger use_cases_before_insert
  before insert on public.use_cases
  for each row execute function public.use_cases_before_insert();

-- ---------------------------------------------------------------------
-- use_cases UPDATE: column-level rules + updated_at
--   * employees: may edit title, problem, ai_tool, department_id,
--     hours_saved_per_week of their own rows; never status/comment
--   * managers:  may change status and manager_comment on any row;
--     the other content columns only on their own rows
--   * nobody:    may change user_id or created_at
-- ---------------------------------------------------------------------
create or replace function public.use_cases_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    if new.user_id is distinct from old.user_id
       or new.created_at is distinct from old.created_at
       or new.id is distinct from old.id then
      raise exception 'You cannot change the author, id or creation date' using errcode = '42501';
    end if;

    if not public.is_manager() then
      if new.status is distinct from old.status
         or new.manager_comment is distinct from old.manager_comment then
        raise exception 'Only a manager can change the status or the manager comment'
          using errcode = '42501';
      end if;
    elsif old.user_id <> auth.uid() then
      if new.title                is distinct from old.title
         or new.problem              is distinct from old.problem
         or new.ai_tool              is distinct from old.ai_tool
         or new.department_id        is distinct from old.department_id
         or new.hours_saved_per_week is distinct from old.hours_saved_per_week then
        raise exception 'Managers can only change the status and comment of other people''s use cases'
          using errcode = '42501';
      end if;
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger use_cases_before_update
  before update on public.use_cases
  for each row execute function public.use_cases_before_update();
