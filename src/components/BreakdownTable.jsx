// A small table with one single-hue bar per row (bar length = value / max).
// rows: [{ label, value, extra? }]; the table doubles as the accessible view.
export default function BreakdownTable({ title, hint, rows, labelHeader, valueLabel, format = String, extraLabel }) {
  const max = Math.max(...rows.map((r) => r.value), 0)
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs font-medium text-slate-500">
            <th className="px-5 py-2 font-medium">{labelHeader}</th>
            {extraLabel && <th className="px-3 py-2 text-right font-medium">{extraLabel}</th>}
            <th className="px-5 py-2 text-right font-medium">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-slate-100" title={`${r.label}: ${format(r.value)}`}>
              <td className="px-5 py-2.5 font-medium text-slate-700">{r.label}</td>
              {extraLabel && <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums">{r.extra}</td>}
              <td className="px-5 py-2.5">
                <div className="flex items-center justify-end gap-3">
                  <div className="hidden h-2 w-32 sm:block" aria-hidden="true">
                    {r.value > 0 && (
                      <div className="h-2 rounded-r bg-indigo-500" style={{ width: `${(r.value / max) * 100}%` }} />
                    )}
                  </div>
                  <span className="w-16 text-right font-semibold text-slate-900 tabular-nums">{format(r.value)}</span>
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td className="px-5 py-6 text-center text-slate-400" colSpan={3}>No data yet</td></tr>
          )}
        </tbody>
      </table>
    </section>
  )
}
