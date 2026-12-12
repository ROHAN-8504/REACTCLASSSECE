import { useState } from 'react'
import { bulkSchema } from '../lib/validation'

const example = `[
  { "title": "Linen tote", "price": 649, "image": "https://…/tote.jpg" },
  { "title": "Ceramic mug", "price": 449, "image": "https://…/mug.jpg" }
]`

export default function BulkImport({ onImport, onCancel }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    let data
    try {
      data = JSON.parse(text)
    } catch {
      setError('That isn’t valid JSON. Check for missing quotes or commas.')
      return
    }
    const result = bulkSchema.safeParse(data)
    if (!result.success) {
      const issue = result.error.issues[0]
      const where = issue.path.length
        ? `Item ${Number(issue.path[0]) + 1}${issue.path[1] ? ` (${issue.path[1]})` : ''}: `
        : ''
      setError(where + issue.message)
      return
    }
    setBusy(true)
    try {
      await onImport(result.data)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-sm text-base-content/70">
        Paste a JSON array of up to 100 products. Each one needs a <code className="font-mono">title</code>,{' '}
        <code className="font-mono">price</code> and <code className="font-mono">image</code>.
      </p>
      <textarea
        className="textarea h-56 w-full font-mono text-xs"
        placeholder={example}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Products JSON"
        spellCheck={false}
      />
      {error && <div role="alert" className="alert alert-error alert-soft text-sm">{error}</div>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={busy || !text.trim()}>
          {busy && <span className="loading loading-spinner loading-sm" />}
          Import products
        </button>
      </div>
    </form>
  )
}
