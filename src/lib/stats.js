// Pure functions that compute the dashboard numbers from the use-case rows.
// No Supabase or React here, so every number can be unit-tested (stats.test.js).
// Rule: every "hours saved" number counts only use cases with status 'In use'.

export const IN_USE = 'In use'

export const round1 = (n) => Math.round(n * 10) / 10
