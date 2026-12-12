import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import ProductForm from '../components/ProductForm'
import ProductImage from '../components/ProductImage'
import ConfirmDelete from '../components/ConfirmDelete'
import BulkImport from '../components/BulkImport'
import SlowServerHint from '../components/SlowServerHint'
import useProducts from '../lib/useProducts'
import { productApi } from '../lib/api'
import { formatDate, formatPrice } from '../lib/format'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'

export default function Dashboard() {
  const { token, user } = useAuth()
  const toast = useToast()
  const isAdmin = user.role === 'admin'
  // the API returns at most 100 products and has no seller filter, so filter here
  const { products, setProducts, loading, error, reload } = useProducts(100)
  const [modal, setModal] = useState(null) // 'add' | 'bulk' | { edit: product }
  const [toDelete, setToDelete] = useState(null)

  const listings = useMemo(
    () =>
      products
        .filter((p) => isAdmin || p.sellerId === user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [products, isAdmin, user.id],
  )
  const totalValue = listings.reduce((sum, p) => sum + p.price, 0)
  const close = () => setModal(null)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold">{isAdmin ? 'Manage listings' : 'My listings'}</h1>
          <p className="mt-1 text-base-content/70">
            {isAdmin
              ? 'As an admin you can edit or delete any product.'
              : 'Products you list appear in the catalog for everyone.'}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => setModal('bulk')}>Import JSON</button>
          <button className="btn btn-primary" onClick={() => setModal('add')}>Add product</button>
        </div>
      </div>

      {!loading && !error && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:max-w-md">
          <div className="rounded-box border border-base-300 bg-base-100 p-4">
            <p className="text-sm text-base-content/60">Listings</p>
            <p className="mt-1 font-mono text-2xl font-bold">{listings.length}</p>
          </div>
          <div className="rounded-box border border-base-300 bg-base-100 p-4">
            <p className="text-sm text-base-content/60">Total value</p>
            <p className="mt-1 font-mono text-2xl font-bold">{formatPrice(totalValue)}</p>
          </div>
        </div>
      )}

      <div className="mt-6">
        {error ? (
          <div role="alert" className="alert alert-error alert-soft">
            <span>Couldn't load listings: {error}</span>
            <button className="btn btn-sm" onClick={reload}>Try again</button>
          </div>
        ) : loading ? (
          <div className="space-y-2">
            <SlowServerHint active />
            {Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-16 w-full" />)}
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-16 text-center">
            <h2 className="text-2xl font-bold">No listings yet</h2>
            <p className="mt-2 text-base-content/70">Add your first product with a title, a price and a photo.</p>
            <button className="btn btn-primary mt-6" onClick={() => setModal('add')}>Add product</button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="text-right">Price</th>
                  <th className="hidden md:table-cell">Listed</th>
                  {isAdmin && <th className="hidden lg:table-cell">Seller</th>}
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {listings.map((p) => (
                  <tr key={p._id} className="hover:bg-base-200/60">
                    <td>
                      <Link to={`/products/${p._id}`} className="flex items-center gap-3 hover:underline">
                        <ProductImage src={p.image} alt="" className="size-12 shrink-0 rounded-lg" />
                        <span className="line-clamp-2 font-medium">{p.title}</span>
                      </Link>
                    </td>
                    <td className="text-right font-mono font-semibold whitespace-nowrap">{formatPrice(p.price)}</td>
                    <td className="hidden md:table-cell whitespace-nowrap text-base-content/70">{formatDate(p.createdAt)}</td>
                    {isAdmin && (
                      <td className="hidden lg:table-cell font-mono text-xs text-base-content/60">
                        {p.sellerId === user.id ? 'You' : `…${String(p.sellerId).slice(-6)}`}
                      </td>
                    )}
                    <td>
                      <div className="flex justify-end gap-1">
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal({ edit: p })}>Edit</button>
                        <button className="btn btn-ghost btn-sm text-error" onClick={() => setToDelete(p)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && products.length >= 100 && (
          <p className="mt-3 text-xs text-base-content/60">
            Showing listings from the first 100 products the API returns.
          </p>
        )}
      </div>

      <Modal open={modal === 'add'} onClose={close} title="Add product" wide>
        <ProductForm
          submitLabel="Add product"
          onCancel={close}
          onSubmit={async (values) => {
            const res = await productApi.create(token, values)
            setProducts((list) => [res.product, ...list])
            close()
            toast('Product added')
          }}
        />
      </Modal>

      <Modal open={!!modal?.edit} onClose={close} title="Edit product" wide>
        {modal?.edit && (
          <ProductForm
            initial={modal.edit}
            submitLabel="Save changes"
            onCancel={close}
            onSubmit={async (changes) => {
              const res = await productApi.update(token, modal.edit._id, changes)
              setProducts((list) => list.map((p) => (p._id === res.product._id ? res.product : p)))
              close()
              toast('Changes saved')
            }}
          />
        )}
      </Modal>

      <Modal open={modal === 'bulk'} onClose={close} title="Import products" wide>
        <BulkImport
          onCancel={close}
          onImport={async (items) => {
            const res = await productApi.bulk(token, items)
            close()
            toast(`Imported ${res.count} product${res.count === 1 ? '' : 's'}`)
            reload()
          }}
        />
      </Modal>

      <ConfirmDelete
        product={toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          await productApi.remove(token, toDelete._id)
          setProducts((list) => list.filter((p) => p._id !== toDelete._id))
          setToDelete(null)
          toast('Product deleted')
        }}
      />
    </div>
  )
}
