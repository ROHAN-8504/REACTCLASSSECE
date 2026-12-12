export default function Field({ label, error, hint, children, id }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-error">{error}</p>
      ) : hint ? (
        <p className="text-xs text-base-content/60">{hint}</p>
      ) : null}
    </div>
  )
}
