-- =====================================================================
-- Sample data: 5 sample employees and 12 use cases in 5 departments,
-- so the dashboard shows real numbers.
--
-- Run ONCE in the Supabase SQL editor, after the migrations.
-- The sample employees are placeholder authors only: they have no
-- password and cannot log in. Safe to re-run (skips existing rows).
-- =====================================================================

-- 1) Sample employees (auth.users -> profiles are created by the trigger)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
  u.email, '', now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object(
    'full_name', u.full_name,
    'department_id', (select id::text from public.departments where name = u.dept)
  ),
  now(), now(), '', '', '', ''
from (values
  ('a1111111-1111-4111-8111-111111111111'::uuid, 'anna.sales@sample.invalid',   'Anna Kowalski', 'Sales'),
  ('b2222222-2222-4222-8222-222222222222'::uuid, 'ben.marketing@sample.invalid', 'Ben Okafor',    'Marketing'),
  ('c3333333-3333-4333-8333-333333333333'::uuid, 'chloe.finance@sample.invalid', 'Chloe Martin',  'Finance'),
  ('d4444444-4444-4444-8444-444444444444'::uuid, 'dev.it@sample.invalid',        'Dev Patel',     'IT'),
  ('e5555555-5555-4555-8555-555555555555'::uuid, 'emma.hr@sample.invalid',       'Emma Larsen',   'HR')
) as u(id, email, full_name, dept)
on conflict (id) do nothing;

-- 2) Sample use cases (status and comments as if a manager had reviewed them)
insert into public.use_cases (
  user_id, title, problem, ai_tool, department_id, hours_saved_per_week,
  status, manager_comment, created_at, updated_at
)
select
  s.user_id, s.title, s.problem, s.ai_tool,
  (select id from public.departments where name = s.dept),
  s.hours, s.status, s.comment,
  now() - (s.days_ago || ' days')::interval,
  now() - (s.days_ago || ' days')::interval
from (values
  ('a1111111-1111-4111-8111-111111111111'::uuid, 'Draft follow-up emails after calls',
   'Writing a personalised follow-up after every discovery call took 10-15 minutes each.',
   'ChatGPT', 'Sales', 4.0, 'In use', 'Great result, share the prompt with the team.', 30),
  ('a1111111-1111-4111-8111-111111111111'::uuid, 'Summarise CRM notes before meetings',
   'Reading the full account history before a renewal meeting is slow.',
   'Claude', 'Sales', 2.5, 'Testing', 'Check that no customer data leaves the CRM.', 12),
  ('a1111111-1111-4111-8111-111111111111'::uuid, 'Generate proposal first drafts',
   'Every proposal starts from a blank page and the same boilerplate sections.',
   'Copilot', 'Sales', 3.0, 'Idea', null, 3),
  ('b2222222-2222-4222-8222-222222222222'::uuid, 'Social media post variations',
   'We need 5-10 variations of each campaign message for different channels.',
   'ChatGPT', 'Marketing', 5.0, 'In use', 'Approved. Keep the brand voice checklist.', 40),
  ('b2222222-2222-4222-8222-222222222222'::uuid, 'Blog outline and SEO keywords',
   'Researching keywords and structuring a blog post takes half a day.',
   'Gemini', 'Marketing', 3.5, 'In use', null, 25),
  ('b2222222-2222-4222-8222-222222222222'::uuid, 'Auto-generate campaign images',
   'Stock images look generic and the designer queue is long.',
   'Other', 'Marketing', 2.0, 'Rejected', 'Licensing of generated images is unclear for now.', 20),
  ('c3333333-3333-4333-8333-333333333333'::uuid, 'Explain budget variances',
   'Writing the monthly commentary on budget vs actual for every cost centre.',
   'Claude', 'Finance', 6.0, 'In use', 'Excellent, roll out to all controllers.', 35),
  ('c3333333-3333-4333-8333-333333333333'::uuid, 'Excel formula helper',
   'Building complex lookup and pivot formulas by trial and error.',
   'Copilot', 'Finance', 1.5, 'Testing', null, 8),
  ('d4444444-4444-4444-8444-444444444444'::uuid, 'Code review assistant',
   'Pull requests wait days for a first review pass on style and obvious bugs.',
   'Claude', 'IT', 8.0, 'In use', 'Keep a human reviewer on every PR.', 45),
  ('d4444444-4444-4444-8444-444444444444'::uuid, 'Helpdesk ticket triage',
   'Sorting and routing incoming tickets by hand every morning.',
   'Copilot', 'IT', 4.5, 'Testing', 'Measure the error rate for two weeks.', 10),
  ('e5555555-5555-4555-8555-555555555555'::uuid, 'Write job descriptions',
   'Each new job ad is written from scratch and reviewed several times.',
   'ChatGPT', 'HR', 2.0, 'In use', null, 28),
  ('e5555555-5555-4555-8555-555555555555'::uuid, 'Answer policy questions',
   'The same questions about leave and benefits arrive by email every week.',
   'Gemini', 'HR', 3.0, 'Idea', null, 2)
) as s(user_id, title, problem, ai_tool, dept, hours, status, comment, days_ago)
where not exists (
  select 1 from public.use_cases uc where uc.user_id = s.user_id and uc.title = s.title
);
