import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { formatPrice } from '../lib/format'

// Illustrative tags for the hero; real products live behind login.
const sampleTags = [
  { label: 'Brass desk lamp', price: 1499, rotate: '-8deg', top: '0%', left: '0%', z: 1 },
  { label: 'Ceramic mug, set of 2', price: 899, rotate: '-3deg', top: '52%', left: '8%', z: 2 },
  { label: 'Linen tote', price: 649, rotate: '6deg', top: '18%', left: '44%', z: 3 },
]

const roles = [
  { title: 'Buyers', text: 'Browse every product in the catalog and open any listing for its full details.' },
  { title: 'Sellers', text: 'List products with a title, price and photo. Edit or remove your own listings at any time, or import up to 100 at once.' },
  { title: 'Admins', text: 'Keep the catalog tidy: edit or remove any listing, whoever posted it.' },
]

export default function Home() {
  const { user, canSell } = useAuth()

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
        <div>
          <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-7xl">
            Set up shop.
            <br />
            Tag a price.
            <br />
            <span className="text-primary">Sell it.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-base-content/70">
            Stall is a simple catalog where sellers list products and buyers browse them.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <>
                <Link to="/products" className="btn btn-primary btn-lg">Browse the catalog</Link>
                {canSell && <Link to="/dashboard" className="btn btn-ghost btn-lg">Manage listings</Link>}
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">Create an account</Link>
                <Link to="/login" className="btn btn-ghost btn-lg">Log in</Link>
              </>
            )}
          </div>
        </div>

        <div className="relative h-80 sm:h-96" aria-hidden="true">
          {sampleTags.map((t) => (
            <div
              key={t.label}
              className="absolute w-48 sm:w-56 rounded-box border border-base-300 bg-base-100 p-4 shadow-xl"
              style={{ top: t.top, left: t.left, rotate: t.rotate, zIndex: t.z }}
            >
              <div className="mb-3 h-20 rounded-lg bg-[repeating-linear-gradient(135deg,var(--color-base-300)_0_8px,transparent_8px_16px)]" />
              <p className="mb-2 text-sm font-semibold">{t.label}</p>
              <span className="price-tag straight">{formatPrice(t.price)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-base-300 bg-base-100">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold">One catalog, three roles</h2>
          <p className="mt-2 max-w-xl text-base-content/70">Your account's role decides what you can do. Sign up as a buyer or a seller.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {roles.map((r) => (
              <div key={r.title} className="rounded-box border border-base-300 p-6">
                <h3 className="text-xl font-bold">{r.title}</h3>
                <p className="mt-2 text-base-content/70">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
