import Footer from './Footer'

// Shared frame for the login and sign-up pages
export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <img src="/favicon.svg" alt="" className="mb-3 h-11 w-11" />
            <h1 className="text-2xl font-bold tracking-tight text-anthracite">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          </div>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
