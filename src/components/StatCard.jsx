export default function StatCard({ label, value, hint, accent = false }) {
  return (
    <div className={`card p-5 ${accent ? 'border-indigo-200 bg-indigo-50/50' : ''}`}>
      <div className="text-sm font-medium text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums" data-testid={`stat-${label}`}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  )
}
