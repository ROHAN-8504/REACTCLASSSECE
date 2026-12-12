import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'
import { formatDate, formatPrice } from '../lib/format'

export default function ProductCard({ product, mine }) {
  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative">
        <ProductImage src={product.image} alt={product.title} className="aspect-[4/3] w-full" />
        <span className="price-tag absolute left-3 top-3">{formatPrice(product.price)}</span>
        {mine && <span className="badge badge-sm badge-neutral absolute right-3 top-3">Yours</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug">{product.title}</h3>
        <p className="mt-auto pt-1 text-xs text-base-content/60">Listed {formatDate(product.createdAt)}</p>
      </div>
    </Link>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-box border border-base-300 bg-base-100">
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/3" />
      </div>
    </div>
  )
}
