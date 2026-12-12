import { useState } from 'react'
import Modal from './Modal'

export default function ConfirmDelete({ product, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const confirm = async () => {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal open={!!product} onClose={onClose} title="Delete this product?">
      <p className="text-base-content/70">
        <span className="font-semibold text-base-content">{product?.title}</span> will be removed from the catalog. This can't be undone.
      </p>
      {error && <div role="alert" className="alert alert-error alert-soft mt-4 text-sm">{error}</div>}
      <div className="modal-action">
        <button className="btn btn-ghost" onClick={onClose}>Keep it</button>
        <button className="btn btn-error" onClick={confirm} disabled={busy}>
          {busy && <span className="loading loading-spinner loading-sm" />}
          Delete product
        </button>
      </div>
    </Modal>
  )
}
