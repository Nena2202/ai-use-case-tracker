// Shown instead of a blank page when the Supabase env variables are missing
export default function MissingConfig() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24">
      <div className="card p-6">
        <h1 className="text-lg font-semibold">Supabase is not configured</h1>
        <p className="mt-2 text-sm text-slate-600">
          Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono">.env</code>{' '}
          (locally) or in the Netlify site settings, then rebuild.
        </p>
      </div>
    </div>
  )
}
