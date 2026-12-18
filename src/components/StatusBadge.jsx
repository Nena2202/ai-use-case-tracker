const STYLES = {
  Idea: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  Testing: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  'In use': 'bg-green-50 text-green-700 ring-green-600/20',
  Rejected: 'bg-red-50 text-red-700 ring-red-600/20',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        STYLES[status] ?? STYLES.Idea
      }`}
    >
      {status}
    </span>
  )
}
