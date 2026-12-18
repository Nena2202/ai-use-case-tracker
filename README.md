# AI Use-Case Tracker

Employees log the ways they use AI at work; a manager reviews them and sees how many hours per
week AI saves the company, by tool and by department.

**Stack:** Vite + React + Tailwind CSS + supabase-js · Supabase (Postgres, Auth, RLS) · Netlify

## Screenshots

| Dashboard | Review |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Review](docs/screenshots/review.png) |

## Features

| Role | Can do |
| --- | --- |
| Employee | Sign up / log in / log out; create, edit, delete **their own** use cases; see status + manager comment |
| Manager | Everything above, plus **Review** (all use cases, filter by status/department, change status, comment) and **Dashboard** |

Every new sign-up is an employee. The manager role is set by hand in Supabase and cannot be
chosen or changed through the app or the API.

## Security model (enforced in the database)

All rules live in `supabase/migrations/`, not in the frontend:

- RLS is enabled on `departments`, `profiles` and `use_cases`.
- Employees read / create / update / delete only rows where `user_id = auth.uid()`.
  Managers (`public.is_manager()`) can read and update every use case.
- RLS works per row, not per column, so a `BEFORE UPDATE` trigger on `use_cases` rejects any
  change to `status` or `manager_comment` by a non-manager, stops managers from rewriting
  other people's content, and makes `user_id`/`created_at` immutable. A `BEFORE INSERT`
  trigger forces new rows to status `Idea` with no comment. (Column grants were not an option:
  employees and managers share the Postgres role `authenticated`. RPC-only writes would also
  work but make every write a custom function. The trigger approach keeps normal updates.)
- Profiles are created only by the `on_auth_user_created` trigger, always with role `employee`.
  A trigger on `profiles` blocks any role change that comes through the API.
- The frontend uses only the anon key. The `service_role` key is never used.

`supabase/tests/security.sql` checks every rule (45 checks, including "an employee cannot read
another employee's use case" and "an employee cannot change their own status"). Run it on a
throwaway local Postgres with `bash supabase/tests/run.sh`.

## Run locally

```bash
npm install
cp .env.example .env      # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev               # http://localhost:5173
npm test                  # dashboard number tests
```

## Set up Supabase

1. Create a free project at supabase.com.
2. **Authentication → Sign In / Providers → Email:** turn **off** "Confirm email".
3. **SQL editor:** run the files in `supabase/migrations/` in order (0001, 0002, 0003, 0005).
4. **SQL editor:** run `supabase/seed.sql` (5 sample employees, 12 use cases in 5 departments).
5. **Project settings → API:** copy the Project URL and the `anon` / publishable key into `.env`.

### Demo manager

1. Start the app and **sign up** with the demo manager login shown on the login page
   (`src/config.js` → `DEMO_MANAGER`, by default `manager@usecase-tracker.dev` / `DemoManager2026!`).
2. In the SQL editor (or Table editor → `profiles` → `role`), make it a manager:

   ```sql
   update public.profiles set role = 'manager'
   where id = (select id from auth.users where email = 'manager@usecase-tracker.dev');
   ```
3. Log out and in again: the Review and Dashboard tabs appear.

## Deploy to Netlify

1. The repository is https://github.com/Nena2202/ai-use-case-tracker (footer link: `GITHUB_REPO_URL` in `src/config.js`).
2. Netlify → **Add new site → Import an existing project →** pick the GitHub repo.
   Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
3. **Site configuration → Environment variables:** add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`, then trigger a deploy.
4. In Supabase **Authentication → URL Configuration**, set **Site URL** to the Netlify URL.
5. `public/_redirects` (`/* /index.html 200`) makes page refreshes work on every route.

Every merge into `main` deploys automatically.

> Free Supabase projects pause after about a week without activity. Open the app (or the
> Supabase dashboard) before submitting and until the project is graded.

## Project structure

See [CLAUDE.md](CLAUDE.md) for the folder structure, table names and the rules Claude Code
follows. Custom Claude Code skills live in `.claude/skills/`:

- `new-dashboard-card`: add a dashboard number the project's way (used to build the dashboard)
- `add-ai-tool`: add a tool to the dropdown, the database check and the dashboard
