import { useEffect, useState } from 'react'

// The API runs on Render's free tier, which sleeps when idle; the first request can take ~30–60s.
export default function SlowServerHint({ active, delay = 4000 }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => setShow(true), delay)
    return () => {
      clearTimeout(id)
      setShow(false)
    }
  }, [active, delay])
  if (!active || !show) return null
  return (
    <p className="text-sm text-base-content/60" role="status">
      The server is starting up after being idle. This can take up to a minute.
    </p>
  )
}
