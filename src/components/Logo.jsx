import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <path d="M10 4h18v24H10L3 16z" fill="var(--color-accent)" transform="rotate(-8 16 16)" />
        <circle cx="10.5" cy="15" r="2.4" fill="currentColor" />
      </svg>
      Stall
    </Link>
  )
}
