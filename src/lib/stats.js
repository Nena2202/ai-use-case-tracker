// Pure functions that compute the dashboard numbers from the use-case rows.
// No Supabase or React here, so every number can be unit-tested (stats.test.js).
// Rule: every "hours saved" number counts only use cases with status 'In use'.
import { AI_TOOLS, STATUSES } from '../config.js'

export const IN_USE = 'In use'

export const round1 = (n) => Math.round(n * 10) / 10

const hours = (uc) => Number(uc.hours_saved_per_week) || 0
const inUse = (uc) => uc.status === IN_USE
const byValueThenLabel = (a, b) => b.value - a.value || a.label.localeCompare(b.label)

/** Total hours saved per week, counting only use cases with status 'In use'. */
export function totalHoursInUse(useCases) {
  return round1(useCases.filter(inUse).reduce((sum, uc) => sum + hours(uc), 0))
}

/** Number of use cases per status, in workflow order, zeros included. */
export function countByStatus(useCases) {
  return STATUSES.map((status) => ({
    label: status,
    value: useCases.filter((uc) => uc.status === status).length,
  }))
}

/**
 * Hours saved per week by department ('In use' only).
 * extra = number of use cases of the department (all statuses).
 * Every known department is listed; rows without one go to 'No department'.
 */
export function hoursByDepartment(useCases, departments) {
  const groups = new Map(departments.map((d) => [d.id, { label: d.name, value: 0, extra: 0 }]))
  for (const uc of useCases) {
    const key = uc.department_id ?? 'none'
    if (!groups.has(key)) groups.set(key, { label: uc.departments?.name ?? 'No department', value: 0, extra: 0 })
    const g = groups.get(key)
    g.extra += 1
    if (inUse(uc)) g.value += hours(uc)
  }
  return [...groups.values()].sort(byValueThenLabel).map((g) => ({ ...g, value: round1(g.value) }))
}

/**
 * Most used AI tools: number of use cases per tool (all statuses).
 * extra = hours saved per week by that tool ('In use' only).
 */
export function toolUsage(useCases) {
  return AI_TOOLS.map((tool) => {
    const rows = useCases.filter((uc) => uc.ai_tool === tool)
    return { label: tool, value: rows.length, extra: round1(rows.filter(inUse).reduce((s, uc) => s + hours(uc), 0)) }
  }).sort(byValueThenLabel)
}
