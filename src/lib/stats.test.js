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

test('totalHoursInUse counts only In use: 4 + 8 + 2.25 + 1', () => {
  assert.equal(stats.totalHoursInUse(SAMPLE), 15.3)
  assert.equal(stats.totalHoursInUse([]), 0)
})

test('countByStatus lists every status in workflow order', () => {
  assert.deepEqual(stats.countByStatus(SAMPLE), [
    { label: 'Idea', value: 1 }, { label: 'Testing', value: 1 },
    { label: 'In use', value: 4 }, { label: 'Rejected', value: 1 },
  ])
})

test('hoursByDepartment: In use hours per department, zeros and no-department included', () => {
  assert.deepEqual(stats.hoursByDepartment(SAMPLE, DEPARTMENTS), [
    { label: 'IT', value: 8, extra: 2 },
    { label: 'Sales', value: 4, extra: 3 },
    { label: 'HR', value: 2.3, extra: 1 },
    { label: 'No department', value: 1, extra: 1 },
    { label: 'Finance', value: 0, extra: 0 },
  ])
})

test('toolUsage: use cases per tool, most used first, with In use hours', () => {
  assert.deepEqual(stats.toolUsage(SAMPLE), [
    { label: 'Claude', value: 3, extra: 8 },
    { label: 'ChatGPT', value: 2, extra: 6.3 },
    { label: 'Copilot', value: 1, extra: 0 },
    { label: 'Other', value: 1, extra: 1 },
    { label: 'Gemini', value: 0, extra: 0 },
  ])
})
