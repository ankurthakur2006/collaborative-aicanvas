import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  UserPlus,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Theme } from '../../hooks/useTheme'
import { useAuth } from '../../context/AuthContext'

type HeaderProps = {
  title: string
  workspaceCount: number
  search: string
  onSearchChange: (value: string) => void
  theme: Theme
  toggleTheme: () => void
  onOpenMobileMenu: () => void
  onCreateWorkspace: () => void
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function Header({
  title,
  workspaceCount,
  search,
  onSearchChange,
  theme,
  toggleTheme,
  onOpenMobileMenu,
  onCreateWorkspace,
}: HeaderProps) {
  const { user, status: authStatus, logout } = useAuth()
  const displayName = user?.name ?? 'Ayush'
  const displayInitial = displayName.charAt(0).toUpperCase() || 'A'
  const isAuthenticated = authStatus === 'authenticated'
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable

      if (event.key === '/' && !isTyping) {
        event.preventDefault()
        searchInputRef.current?.focus()
      }

      if (event.key === 'Escape') {
        setNotificationsOpen(false)
        setProfileOpen(false)
      }
    }

    const handleOutsideClick = (event: MouseEvent) => {
      const node = event.target as Node
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(node)
      ) {
        setNotificationsOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(node)) {
        setProfileOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--glass-bg-strong)] px-4 backdrop-blur-xl transition-colors duration-200 sm:px-6 lg:px-8">
      {/* Left: Mobile menu + Greeting */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] md:hidden"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          {title === 'Dashboard' || title === 'My Workspaces' ? (
            <p className="truncate text-sm text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">
                {getGreeting()}, {displayName}
              </span>{' '}
              <span className="hidden sm:inline">
                — {workspaceCount} workspace{workspaceCount === 1 ? '' : 's'}{' '}
                {isAuthenticated ? 'synced' : 'saved locally'}
              </span>
            </p>
          ) : (
            <h1 className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {title}
            </h1>
          )}
        </div>
      </div>

      {/* Right: Search, Theme, Notifications, Profile, New Workspace */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 transition focus-within:border-[var(--brand)] lg:flex">
          <Search size={14} className="shrink-0 text-[var(--text-muted)]" />

          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search workspaces..."
            aria-label="Search workspaces"
            className="w-44 bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] xl:w-56"
          />

          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="rounded p-0.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
              /
            </kbd>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* Notifications */}
        <div ref={notificationsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((open) => !open)
              setProfileOpen(false)
            }}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Bell size={16} />
            <span
              aria-hidden="true"
              className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--brand)]"
            />
          </button>

          {notificationsOpen && (
            <div
              role="region"
              aria-label="Notifications"
              className="glass-panel-strong animate-modal-in fixed left-3 right-3 top-16 z-30 rounded-2xl p-4 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72"
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Notifications
                </p>
                <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--brand)]">
                  Local mode
                </span>
              </div>
              <p className="text-xs leading-5 text-[var(--text-secondary)]">
                You&apos;re all caught up. Real-time collaboration alerts will
                appear here once backend sync is connected.
              </p>
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((open) => !open)
              setNotificationsOpen(false)
            }}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand)] transition hover:border-[var(--brand)]"
          >
            {displayInitial}
          </button>

          {profileOpen && (
            <div
              role="region"
              aria-label="Account summary"
              className="glass-panel-strong animate-modal-in absolute right-0 top-full z-30 mt-2 w-60 rounded-2xl p-4"
            >
              <div className="border-b border-[var(--border)] pb-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {displayName}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {isAuthenticated ? user?.email : 'Local Studio Mode'}
                </p>
              </div>
              <div className="mt-2.5 space-y-1">
                <Link
                  to="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
                >
                  <Home size={13} className="text-[var(--brand)]" />
                  <span>Public Homepage</span>
                </Link>
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      void logout()
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-[var(--danger)] transition hover:bg-[var(--danger-soft)]"
                  >
                    <LogOut size={13} />
                    <span>Sign out</span>
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
                    >
                      <LogIn size={13} className="text-[var(--brand)]" />
                      <span>Sign in</span>
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
                    >
                      <UserPlus size={13} className="text-[var(--brand)]" />
                      <span>Create account</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          aria-label="New workspace"
          onClick={onCreateWorkspace}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--brand)] px-3.5 text-xs font-semibold text-[var(--brand-contrast)] shadow-xs transition hover:bg-[var(--brand-hover)] active:scale-95"
        >
          <Plus size={15} />
          <span className="hidden sm:inline">New workspace</span>
        </button>
      </div>
    </header>
  )
}

export default Header
