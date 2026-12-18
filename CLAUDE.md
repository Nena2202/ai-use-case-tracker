# AI Use-Case Tracker

Employees log how they use AI at work; a manager reviews the entries and sees how many
hours per week AI saves, by tool and by department.

## Stack

- **Frontend:** Vite + React 19 + React Router 7, Tailwind CSS v4 (via `@tailwindcss/vite`)
- **Language:** existing app code is JavaScript (`.jsx`); TypeScript (`.tsx`) is set up and used
  for shadcn-style components in `src/components/ui/` (`npx tsc -b` type-checks)
- **shadcn:** `components.json` (style new-york, lucide icons); `cn()` in `src/lib/utils.ts`;
  `@/` is an alias for `src/` (vite.config.js + tsconfig.json)
- **Backend:** Supabase (Postgres, Auth with email + password, Row Level Security)
- **Client:** `@supabase/supabase-js`, using only the anon (publishable) key
- **Hosting:** Netlify (auto-deploys `main`), Supabase free tier

## Commands

```bash
npm install          # install dependencies
cp .env.example .env # then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev          # local dev server on http://localhost:5173
npm run build        # production build into dist/
npm run preview      # serve the production build locally
npm run lint         # ESLint
npm test             # unit tests for the dashboard numbers (src/lib/stats.test.js)
npx tsc -b           # type-check the TypeScript files
npx shadcn@latest add <component>   # adds a shadcn component to src/components/ui/
bash supabase/tests/run.sh   # run the database security tests on a throwaway local Postgres
```

## Folder structure

```
src/
  main.jsx               entry point, router
  App.jsx                route table
  config.js              GitHub URL, demo manager login, AI tools, statuses
  lib/supabase.js        the single Supabase client
  lib/stats.js           pure functions that compute the dashboard numbers (+ stats.test.js)
  lib/useDepartments.js  departments for dropdowns and filters
  context/AuthContext.jsx session + profile (role) for the whole app
  components/            Layout, Footer, ProtectedRoute, UseCaseForm, ReviewItem, StatusBadge,
                         StatCard, BreakdownTable...
  components/ui/         shadcn-style components (TSX), e.g. prisma-hero.tsx (+ .demo.tsx,
                         previewed at the public route /prisma)
  lib/utils.ts           cn() class-name helper used by shadcn components
  pages/                 Login, Signup, MyUseCases, NewUseCase, EditUseCase, Review, Dashboard
public/_redirects        SPA fallback for Netlify: /* /index.html 200
supabase/migrations/     schema, triggers, RLS policies (run in order in the SQL editor)
supabase/seed.sql        sample employees and use cases for the dashboard
supabase/tests/          SQL tests for every security rule + run.sh
.claude/skills/          custom skills: new-dashboard-card, add-ai-tool
```

## Database tables

Keep these names exactly (shared with the class):

- `departments` (id, name)
- `profiles` (id → auth.users, full_name, department_id, role `employee`|`manager`, created_at)
- `use_cases` (id, user_id → profiles, title, problem, ai_tool, department_id,
  hours_saved_per_week, status `Idea`|`Testing`|`In use`|`Rejected`, manager_comment,
  created_at, updated_at)

Allowed `ai_tool` values: ChatGPT, Claude, Copilot, Gemini, Other. They are listed in
`src/config.js` **and** in a CHECK constraint in the database; change both together.

## Rules for Claude Code

1. **Security lives in the database.** Every permission rule is enforced by RLS policies or
   triggers in `supabase/migrations/`. Hiding a button is never the fix for an access problem.
2. RLS stays enabled on every table. Never add a policy that lets a user read or change
   another user's use case unless they are a manager (`public.is_manager()`).
3. Employees can never change `status` or `manager_comment`; nobody can change their own
   `role` through the API. These are enforced by triggers; do not weaken them.
4. Never put the `service_role` key in frontend code, the repository or Netlify. The frontend
   reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Schema changes go in a **new** numbered file in `supabase/migrations/`; never edit a
   migration that has already been run. Add a test to `supabase/tests/security.sql` for any
   new rule and run `bash supabase/tests/run.sh`.
6. Dashboard numbers are computed in `src/lib/stats.js` (pure functions, no Supabase calls).
   "Hours saved" totals count only use cases with status `In use`.
7. Git: `main` is always deployable. Work on a `feature/<name>` branch, commit small with
   messages that say what changed, merge into `main` through a pull request.
8. `.env` is never committed; keep `.env.example` in sync with the variables the app reads.
9. Keep UI simple: Tailwind utility classes, no extra UI libraries without a reason.
10. Run `npm test`, `npm run lint` and `npm run build` before declaring a task done.
11. To add a dashboard number use the `new-dashboard-card` skill; to add an AI tool use
    `add-ai-tool`.
