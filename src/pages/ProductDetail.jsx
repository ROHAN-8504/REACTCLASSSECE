import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import Modal from '../components/Modal'
import ProductForm from '../components/ProductForm'
import ConfirmDelete from '../components/ConfirmDelete'
import SlowServerHint from '../components/SlowServerHint'
import { productApi } from '../lib/api'
import { formatDate, formatPrice } from '../lib/format'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'

export default function ProductDetail() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [result, setResult] = useState({ id: null, product: null, error: null })
  const current = result.id === id
  const product = current ? result.product : null
  const error = current ? result.error : null
  const setProduct = (p) => setResult((r) => ({ ...r, product: p }))
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const ctrl = new AbortController()
    productApi
      .get(token, id, ctrl.signal)
      .then((p) => setResult({ id, product: p, error: null }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ id, product: null, error: err })
      })
    return () => ctrl.abort()
  }, [token, id])

  const back = (
    <Link to="/products" className="btn btn-ghost btn-sm -ml-3 mb-6">← Back to catalog</Link>
  )

  if (error) {
    const missing = error.status === 404 || error.status === 400
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        {back}
        <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-16 text-center">
          <h1 className="text-3xl font-bold">{missing ? 'Product not found' : 'Something went wrong'}</h1>
          <p className="mt-2 text-base-content/70">
            {missing ? 'It may have been removed by its seller.' : error.message}
          </p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        {back}
        <div className="grid gap-10 md:grid-cols-2">
          <div className="skeleton aspect-square w-full" />
          <div className="space-y-4">
            <div className="skeleton h-10 w-3/4" />
            <div className="skeleton h-10 w-32" />
            <div className="skeleton h-24 w-full" />
            <SlowServerHint active />
          </div>
        </div>
      </div>
    )
  }

  const mine = product.sellerId === user?.id
  const canManage = user?.role === 'admin' || (user?.role === 'seller' && mine)

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {back}
      <div className="grid gap-10 md:grid-cols-2">
        <ProductImage src={product.image} alt={product.title} className="aspect-square w-full rounded-box border border-base-300" />

        <div className="flex flex-col">
          {mine && <span className="badge badge-neutral mb-3">Your listing</span>}
          <h1 className="text-4xl font-extrabold leading-tight">{product.title}</h1>
          <div className="mt-5">
            <span className="price-tag price-tag-lg">{formatPrice(product.price)}</span>
          </div>

          <dl className="mt-8 divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 text-sm">
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-base-content/60">Listed</dt>
              <dd>{formatDate(product.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-base-content/60">Last updated</dt>
              <dd>{formatDate(product.updatedAt)}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-base-content/60">Seller</dt>
              <dd className="truncate font-mono text-xs">{mine ? 'You' : product.sellerId}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-base-content/60">Product ID</dt>
              <dd className="truncate font-mono text-xs">{product._id}</dd>
            </div>
          </dl>

          {canManage && (
            <div className="mt-6 flex gap-2">
              <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit product</button>
              <button className="btn btn-ghost text-error" onClick={() => setDeleting(true)}>Delete</button>
            </div>
          )}
        </div>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit product" wide>
        <ProductForm
          initial={product}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (changes) => {
            const res = await productApi.update(token, product._id, changes)
            setProduct(res.product)
            setEditing(false)
            toast('Changes saved')
          }}
        />
      </Modal>

      <ConfirmDelete
        product={deleting ? product : null}
        onClose={() => setDeleting(false)}
        onConfirm={async () => {
          await productApi.remove(token, product._id)
          toast('Product deleted')
          navigate('/products', { replace: true })
        }}
      />
    </div>
  )
}
