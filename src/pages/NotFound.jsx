import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold text-anthracite">Page not found</h1>
      <Link to="/" className="mt-4 inline-block font-semibold text-indigo-400">Back to my use cases</Link>
    </div>
  )
}
