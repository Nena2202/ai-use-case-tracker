export function formatHours(value) {
  const n = Number(value) || 0
  return `${n.toLocaleString('en-US', { maximumFractionDigits: 1 })} h`
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
