import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

const navClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
    isActive ? 'bg-base-300/70 text-base-content' : 'text-base-content/70 hover:text-base-content'
  }`

export default function Layout() {
  const { user, canSell, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Logo />
          {user && (
            <nav className="flex items-center gap-1 ml-2">
              <NavLink to="/products" end className={navClass}>Catalog</NavLink>
              {canSell && <NavLink to="/dashboard" className={navClass}>{user.role === 'admin' ? 'Manage' : 'My listings'}</NavLink>}
            </nav>
          )}
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <div className="dropdown dropdown-end">
                <button tabIndex={0} className="btn btn-ghost btn-sm gap-2 normal-case" aria-label="Account menu">
                  <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-content text-xs font-bold uppercase">
                    {user.email?.[0] ?? '?'}
                  </span>
                  <span className="hidden sm:inline max-w-40 truncate text-sm">{user.email}</span>
                </button>
                <div tabIndex={0} className="dropdown-content z-40 mt-2 w-64 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-medium">{user.email}</p>
                    <span className="badge badge-sm badge-soft badge-primary mt-1 capitalize">{user.role}</span>
                  </div>
                  <div className="divider my-1" />
                  <button onClick={handleLogout} className="btn btn-ghost btn-sm w-full justify-start">Log out</button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Create account</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-base-300 bg-base-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-base-content/60 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p>Built with React, Express and MongoDB.</p>
        </div>
      </footer>
    </div>
  )
}
