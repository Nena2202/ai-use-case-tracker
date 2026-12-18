-- =====================================================================
-- 0001 Schema: departments, profiles, use_cases
-- Run in the Supabase SQL editor (or `supabase db push`), in file order.
-- =====================================================================

create table public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> '')
);

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  department_id uuid references public.departments (id) on delete set null,
  role          text not null default 'employee' check (role in ('employee', 'manager')),
  created_at    timestamptz not null default now()
);

create table public.use_cases (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null default auth.uid()
                         references public.profiles (id) on delete cascade,
  title                text not null check (btrim(title) <> ''),
  problem              text not null check (btrim(problem) <> ''),
  ai_tool              text not null
                         check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id        uuid references public.departments (id) on delete set null,
  hours_saved_per_week numeric not null default 0 check (hours_saved_per_week >= 0),
  status               text not null default 'Idea'
                         check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment      text check (manager_comment is null or char_length(manager_comment) <= 1000),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index use_cases_user_id_idx       on public.use_cases (user_id);
create index use_cases_department_id_idx on public.use_cases (department_id);
create index use_cases_status_idx        on public.use_cases (status);
create index use_cases_created_at_idx    on public.use_cases (created_at desc);

-- Departments the app starts with
insert into public.departments (name) values
  ('Sales'), ('Marketing'), ('Finance'), ('HR'), ('IT');
