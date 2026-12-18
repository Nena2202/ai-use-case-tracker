---
name: new-dashboard-card
description: Add a new number, card or breakdown table to the manager dashboard of the AI Use-Case Tracker, following the project's conventions (pure function in src/lib/stats.js + unit test + StatCard/BreakdownTable in Dashboard.jsx). Use when asked to add, change or fix a dashboard metric.
---

# Add a dashboard card

The manager dashboard (`src/pages/Dashboard.jsx`) loads the use cases **once** and
derives every number from that array with pure functions in `src/lib/stats.js`.
Never add a separate Supabase query per card.

## Steps

1. **Define the metric in one sentence** and decide which rows it counts.
   - Any "hours saved" number counts **only `status === 'In use'`** (project rule).
   - Counts of use cases count all statuses unless the card says otherwise.
   - Write that rule into the card's `hint` so the manager knows what is counted.

2. **Add a pure function to `src/lib/stats.js`.**
   - Signature: `(useCases, ...lookups) => value`. No Supabase, no React, no dates from `Date.now()`.
   - Input rows have: `status`, `ai_tool`, `hours_saved_per_week` (may be a string: wrap
     in `Number()`), `department_id`, `departments: { name } | null`.
   - Breakdowns return an array of `{ label, value, extra? }` sorted by `value` desc, then
     `label` asc (statuses keep the workflow order Idea → Rejected instead), and include
     zero rows for known categories (statuses, tools, departments).
   - Round hours with `round1()` only at the end.

3. **Add a test to `src/lib/stats.test.js`** using the shared `SAMPLE` rows, with the
   expected value worked out by hand. Run `npm test`.

4. **Render it in `src/pages/Dashboard.jsx`.**
   - A single number → `<StatCard label="…" value={…} hint="…" />` in the top grid.
   - A breakdown → `<BreakdownTable title="…" rows={…} valueLabel="…" format={…} />`.
     It draws one single-hue bar per row next to the number; no legend, no extra colors.
   - Keep labels short; units in the label or via `formatHours`.

5. **Check:** `npm test && npm run lint && npm run build`, then open `/dashboard` as the
   demo manager and compare the new number with a manual count in the Review page.

6. Commit on the current `feature/*` branch: `Add dashboard card: <metric>`.
