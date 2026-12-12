export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-20">
      <div className="mb-8">
        <span className="price-tag mb-5">Stall</span>
        <h1 className="text-4xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-2 text-base-content/70">{subtitle}</p>}
      </div>
      <div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8">{children}</div>
      {footer && <p className="mt-6 text-center text-sm text-base-content/70">{footer}</p>}
    </div>
  )
}
