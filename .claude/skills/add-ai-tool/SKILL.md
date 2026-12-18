---
name: add-ai-tool
description: Add a new AI tool (e.g. "Perplexity") to the AI Use-Case Tracker so it appears in the form dropdown, is accepted by the database and shows up on the dashboard. Use when asked to add, rename or remove an AI tool option.
---

# Add an AI tool

The list of tools lives in two places that must stay in sync:

1. **Database:** create a new migration `supabase/migrations/<YYYYMMDDHHMMSS>_add_ai_tool_<name>.sql`
   (never edit an old migration) that replaces the CHECK constraint:
   ```sql
   alter table public.use_cases drop constraint use_cases_ai_tool_check;
   alter table public.use_cases add constraint use_cases_ai_tool_check
     check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', '<New tool>', 'Other'));
   ```
   Keep `Other` last. When removing a tool, first `update` existing rows to `'Other'`.
2. **Frontend:** add the same name to `AI_TOOLS` in `src/config.js` (before `'Other'`).
   The form dropdown, the review page and the dashboard "Most used AI tools" table all
   read from this array, so nothing else needs changing.
3. Update the allowed values in `CLAUDE.md` and in the `AI tool must be one of the allowed values`
   test if needed, then run `bash supabase/tests/run.sh`, `npm test`, `npm run build`.
4. Remind the user to run the new migration in the Supabase SQL editor **before** deploying.
