import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="price-tag price-tag-lg">404</span>
      <h1 className="mt-6 text-4xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-base-content/70">The link may be broken, or the page may have moved.</p>
      <Link to="/" className="btn btn-primary mt-8">Go to the home page</Link>
    </div>
  )
}
