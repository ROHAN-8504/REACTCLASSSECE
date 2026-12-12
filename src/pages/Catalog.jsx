import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import SlowServerHint from '../components/SlowServerHint'
import useProducts from '../lib/useProducts'
import { useAuth } from '../context/auth'

const sorters = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  title: (a, b) => a.title.localeCompare(b.title),
}

export default function Catalog() {
  const { user, canSell } = useAuth()
  const [limit, setLimit] = useState(20)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const { products, loading, error, reload } = useProducts(limit)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => !q || p.title.toLowerCase().includes(q)).sort(sorters[sort])
  }, [products, query, sort])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold">Catalog</h1>
          <p className="mt-1 text-base-content/70">
            {loading ? 'Loading products…' : `${visible.length} of ${products.length} products`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="input w-full sm:w-64">
            <svg viewBox="0 0 24 24" className="size-4 opacity-50" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input type="search" placeholder="Search by title" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
          </label>
          <select className="select w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
            <option value="newest">Newest first</option>
            <option value="priceAsc">Price: low to high</option>
            <option value="priceDesc">Price: high to low</option>
            <option value="title">Title A–Z</option>
          </select>
          <select className="select w-auto" value={limit} onChange={(e) => setLimit(Number(e.target.value))} aria-label="Products to load">
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
            <option value={100}>Show 100</option>
          </select>
        </div>
      </div>

      <div className="mt-8">
        {error ? (
          <div role="alert" className="alert alert-error alert-soft">
            <span>Couldn't load products: {error}</span>
            <button className="btn btn-sm" onClick={reload}>Try again</button>
          </div>
        ) : loading ? (
          <>
            <SlowServerHint active />
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          </>
        ) : visible.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-16 text-center">
            <h2 className="text-2xl font-bold">{products.length ? 'No products match your search' : 'The catalog is empty'}</h2>
            <p className="mt-2 text-base-content/70">
              {products.length
                ? 'Try a different word, or clear the search.'
                : canSell
                  ? 'List the first product and it will show up here.'
                  : 'Check back soon — sellers haven’t listed anything yet.'}
            </p>
            {products.length ? (
              <button className="btn btn-ghost mt-6" onClick={() => setQuery('')}>Clear search</button>
            ) : canSell ? (
              <Link to="/dashboard" className="btn btn-primary mt-6">Add a product</Link>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p._id} product={p} mine={p.sellerId === user?.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
