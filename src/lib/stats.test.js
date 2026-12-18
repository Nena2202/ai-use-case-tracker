import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as stats from './stats.js'

const it = (dept, status, ai_tool, hours) => ({
  status, ai_tool, hours_saved_per_week: String(hours),
  department_id: dept && `id-${dept}`, departments: dept ? { name: dept } : null,
})

// Shared sample rows for every dashboard test
export const SAMPLE = [
  it('Sales', 'In use', 'ChatGPT', 4),
  it('Sales', 'Testing', 'Claude', 2.5),
  it('Sales', 'Idea', 'Copilot', 3),
  it('IT', 'In use', 'Claude', 8),
  it('IT', 'Rejected', 'Claude', 1),
  it('HR', 'In use', 'ChatGPT', 2.25),
  it(null, 'In use', 'Other', 1),
]
export const DEPARTMENTS = [
  { id: 'id-Finance', name: 'Finance' }, { id: 'id-HR', name: 'HR' },
  { id: 'id-IT', name: 'IT' }, { id: 'id-Sales', name: 'Sales' },
]

test('round1 rounds to one decimal', () => {
  assert.equal(stats.round1(2.25), 2.3)
  assert.equal(stats.round1(0.1 + 0.2), 0.3)
})
