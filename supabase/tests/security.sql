-- =====================================================================
-- Security tests: one check per rule in the project spec.
-- Run with: bash supabase/tests/run.sh   (uses a throwaway local Postgres)
-- Every check runs as the API role `authenticated` (or `anon`) with a
-- fake JWT, exactly like a request from the browser.
-- =====================================================================
\set ON_ERROR_STOP on
set client_min_messages = notice;
\o /dev/null

-- ---------- test users: two new sign-ups + the demo manager ----------
insert into auth.users (id, email, raw_user_meta_data) values
  ('10000000-0000-4000-8000-000000000001', 'eve@test.local',     '{"full_name":"Eve Employee"}'),
  ('10000000-0000-4000-8000-000000000002', 'frank@test.local',   '{"full_name":"Frank Employee","role":"manager"}'),
  ('10000000-0000-4000-8000-000000000003', 'manager@test.local', '{"full_name":"Demo Manager"}');

-- The manager role is granted by hand (SQL editor = no JWT)
update public.profiles set role = 'manager' where id = '10000000-0000-4000-8000-000000000003';

-- ---------- helpers ----------
create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.login(uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

create function tests.ok(label text) returns void language plpgsql as $$
begin raise notice 'PASS  %', label; end $$;

-- query must return exactly `expected` (as text)
create function tests.eq(sql text, expected text, label text) returns void language plpgsql as $$
declare got text;
begin
  execute sql into got;
  if got is distinct from expected then
    raise exception 'FAIL  % (expected %, got %)', label, expected, got;
  end if;
  perform tests.ok(label);
end $$;

-- statement must fail with an error
create function tests.fails(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when others then
    perform tests.ok(label || '  [' || sqlerrm || ']');
    return;
  end;
  raise exception 'FAIL  % (statement succeeded)', label;
end $$;

-- statement must succeed and touch exactly n rows (RLS hides rows silently)
create function tests.rows(sql text, n int, label text) returns void language plpgsql as $$
declare c int;
begin
  execute sql;
  get diagnostics c = row_count;
  if c <> n then raise exception 'FAIL  % (expected % rows, got %)', label, n, c; end if;
  perform tests.ok(label);
end $$;

grant execute on all functions in schema tests to anon, authenticated;

-- ---------- sign-up ----------
select tests.eq($$select role from public.profiles where id = '10000000-0000-4000-8000-000000000002'$$,
  'employee', 'New sign-up gets role employee even if it asks for manager in metadata');
select tests.eq($$select full_name from public.profiles where id = '10000000-0000-4000-8000-000000000001'$$,
  'Eve Employee', 'Full name from sign-up is saved on the profile');

-- ---------- RLS is enabled everywhere ----------
select tests.eq($$select count(*)::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity$$,
  '0', 'Row Level Security is enabled on every public table');

-- ===================== anonymous visitor =====================
set role anon;
select tests.eq('select count(*)::text from public.use_cases', '0', 'Anon cannot read use cases');
select tests.eq('select count(*)::text from public.profiles', '0', 'Anon cannot read profiles');
select tests.eq('select count(*)::text from public.departments', '0', 'Anon cannot read departments');
select tests.fails($$insert into public.use_cases (user_id, title, problem, ai_tool)
  values ('10000000-0000-4000-8000-000000000001', 'x', 'y', 'Claude')$$, 'Anon cannot create a use case');
reset role;

-- ===================== employee Eve =====================
select tests.login('10000000-0000-4000-8000-000000000001');
set role authenticated;

select tests.eq('select count(*)::text from public.departments', '5', 'Logged-in user can read departments');
select tests.fails($$insert into public.departments (name) values ('Hacked')$$, 'Employee cannot add departments');

-- create
select tests.rows($$insert into public.use_cases (title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment)
  values ('Eve case', 'Eve problem', 'Claude', (select id from public.departments where name = 'IT'), 2, 'In use', 'self-approved')$$,
  1, 'Employee can create a use case');
select tests.eq($$select status || '|' || coalesce(manager_comment, '<null>') from public.use_cases where title = 'Eve case'$$,
  'Idea|<null>', 'New use case starts as Idea, status/comment from the client are ignored');
select tests.eq($$select user_id::text from public.use_cases where title = 'Eve case'$$,
  '10000000-0000-4000-8000-000000000001', 'Author is the logged-in user');
select tests.fails($$insert into public.use_cases (user_id, title, problem, ai_tool)
  values ('a1111111-1111-4111-8111-111111111111', 'Fake', 'Fake', 'Claude')$$,
  'Employee cannot create a use case in someone else''s name');
select tests.fails($$insert into public.use_cases (title, problem, ai_tool, hours_saved_per_week) values ('x', 'y', 'Claude', -1)$$,
  'Hours saved cannot be negative');
select tests.fails($$insert into public.use_cases (title, problem, ai_tool) values ('x', 'y', 'Bard')$$,
  'AI tool must be one of the allowed values');
select tests.fails($$insert into public.use_cases (title, problem, ai_tool) values ('  ', 'y', 'Claude')$$,
  'Title is required');

-- read
select tests.eq('select count(*)::text from public.use_cases', '1', 'Employee sees only their own use cases');
select tests.eq($$select count(*)::text from public.use_cases where user_id = 'a1111111-1111-4111-8111-111111111111'$$,
  '0', 'Employee cannot read another employee''s use case');
select tests.eq('select count(*)::text from public.profiles', '1', 'Employee can read only their own profile');

-- update own
select tests.rows($$update public.use_cases set title = 'Eve case v2', hours_saved_per_week = 3 where title = 'Eve case'$$,
  1, 'Employee can edit their own use case');
select tests.fails($$update public.use_cases set status = 'In use' where title = 'Eve case v2'$$,
  'Employee cannot change the status of their own use case');
select tests.fails($$update public.use_cases set manager_comment = 'Looks great' where title = 'Eve case v2'$$,
  'Employee cannot write a manager comment');
select tests.fails($$update public.use_cases set user_id = 'a1111111-1111-4111-8111-111111111111' where title = 'Eve case v2'$$,
  'Employee cannot hand their use case to someone else');

-- other people's rows
select tests.rows($$update public.use_cases set title = 'hacked' where user_id = 'a1111111-1111-4111-8111-111111111111'$$,
  0, 'Employee cannot edit another employee''s use case');
select tests.rows($$delete from public.use_cases where user_id = 'a1111111-1111-4111-8111-111111111111'$$,
  0, 'Employee cannot delete another employee''s use case');

-- role
select tests.fails($$update public.profiles set role = 'manager' where id = '10000000-0000-4000-8000-000000000001'$$,
  'Employee cannot make themselves manager');
select tests.rows($$update public.profiles set full_name = 'Eve E.' where id = '10000000-0000-4000-8000-000000000001'$$,
  1, 'Employee can update their own name');
select tests.fails($$insert into public.profiles (id, full_name, role) values ('10000000-0000-4000-8000-000000000009', 'x', 'manager')$$,
  'Users cannot create profiles directly');
select tests.eq('select public.is_manager()::text', 'false', 'is_manager() is false for an employee');
select tests.fails('select public.handle_new_user()', 'The sign-up trigger function cannot be called through the API');
reset role;

-- ===================== demo manager =====================
select tests.login('10000000-0000-4000-8000-000000000003');
set role authenticated;

select tests.eq('select public.is_manager()::text', 'true', 'is_manager() is true for the manager');
select tests.eq('select count(*)::text from public.use_cases', '13', 'Manager sees all use cases (12 sample + 1 new)');
select tests.eq('select count(*)::text from public.profiles', '8', 'Manager can read all profiles (author names)');
select tests.rows($$update public.use_cases set status = 'Testing', manager_comment = 'Try it for 2 weeks' where title = 'Eve case v2'$$,
  1, 'Manager can change status and comment');
select tests.fails($$update public.use_cases set status = 'Done' where title = 'Eve case v2'$$,
  'Status must be one of the allowed values');
select tests.fails($$update public.use_cases set hours_saved_per_week = 99 where title = 'Eve case v2'$$,
  'Manager cannot change the content of someone else''s use case');
select tests.rows($$delete from public.use_cases where title = 'Eve case v2'$$,
  0, 'Manager cannot delete someone else''s use case');
select tests.fails($$update public.profiles set role = 'employee' where id = '10000000-0000-4000-8000-000000000003'$$,
  'Manager cannot change a role through the API either');
select tests.rows($$insert into public.use_cases (title, problem, ai_tool) values ('Mgr case', 'Mgr problem', 'Gemini')$$,
  1, 'Manager can create their own use case');
select tests.rows($$delete from public.use_cases where title = 'Mgr case'$$, 1, 'Manager can delete their own use case');
reset role;

-- ===================== back to employee Eve =====================
select tests.login('10000000-0000-4000-8000-000000000001');
set role authenticated;
select tests.eq($$select status || '|' || manager_comment from public.use_cases where title = 'Eve case v2'$$,
  'Testing|Try it for 2 weeks', 'Employee sees the new status and the manager comment');
select tests.eq($$select (updated_at > created_at)::text from public.use_cases where title = 'Eve case v2'$$,
  'true', 'updated_at changes on update');
select tests.rows($$delete from public.use_cases where title = 'Eve case v2'$$, 1, 'Employee can delete their own use case');
reset role;

-- ===================== other employee Frank =====================
select tests.login('10000000-0000-4000-8000-000000000002');
set role authenticated;
select tests.eq('select count(*)::text from public.use_cases', '0', 'A brand-new employee sees no use cases of others');
reset role;

-- ===================== dashboard numbers on the sample data =====================
select tests.eq($$select sum(hours_saved_per_week)::text from public.use_cases where status = 'In use'$$,
  '28.5', 'Sample data: 28.5 hours/week saved by In use cases');
select tests.eq($$select count(distinct department_id)::text from public.use_cases$$, '5', 'Sample data covers 5 departments');

\o
\echo ''
\echo 'ALL SECURITY TESTS PASSED'
