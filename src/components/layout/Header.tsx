import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  ChevronDown,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react'
import type { Theme } from '../../hooks/useTheme'

type HeaderProps = {
  title: string
  subtitle?: string
  search: string
  onSearchChange: (value: string) => void
  theme: Theme
  toggleTheme: () => void
  onOpenMobileMenu: () => void
}

function Header({
  title,
  subtitle = 'Your creative workspace',
  search,
  onSearchChange,
  theme,
  toggleTheme,
  onOpenMobileMenu,
}: HeaderProps) {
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
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/92 px-4 backdrop-blur-md transition-colors duration-200 sm:h-18 sm:px-6 lg:px-10">
      {/* Left: Mobile menu + Page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] md:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-28">
          <h1 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            {title}
          </h1>
          <p className="hidden truncate text-xs text-[var(--text-secondary)] lg:block">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right: Search, Theme, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 transition focus-within:border-[var(--brand)] focus-within:bg-[var(--surface)] md:flex">
          <Search
            size={15}
            className="shrink-0 text-[var(--text-muted)]"
          />

          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search workspaces..."
            aria-label="Search workspaces"
            className="w-32 bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] lg:w-48 xl:w-56"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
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
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <Bell size={18} />
            <span
              aria-hidden="true"
              className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[var(--brand)] ring-2 ring-[var(--surface)]"
            />
          </button>

          {notificationsOpen && (
            <div
              role="region"
              aria-label="Notifications"
              className="absolute right-0 top-full z-30 mt-2 w-72 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-lg)]"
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

        {/* User profile */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((open) => !open)
              setNotificationsOpen(false)
            }}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl border border-transparent p-1 pr-2 transition hover:border-[var(--border)] hover:bg-[var(--surface-hover)]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand)]">
              A
            </div>

            <span className="hidden text-sm font-medium text-[var(--text-primary)] sm:block">
              Ayush
            </span>

            <ChevronDown
              size={14}
              className="hidden text-[var(--text-muted)] sm:block"
            />
          </button>

          {profileOpen && (
            <div
              role="region"
              aria-label="Account summary"
              className="absolute right-0 top-full z-30 mt-2 w-60 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-lg)]"
            >
              <div className="flex items-center gap-3 border-b border-[var(--border)] pb-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-sm font-bold text-[var(--brand)]">
                  A
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    Ayush
                  </p>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    Local Workspace
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-[var(--text-secondary)]">
                Workspaces are currently saved locally in your browser. Account
                sync will be enabled with backend auth.
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
