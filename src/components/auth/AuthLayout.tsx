import type { ReactNode } from 'react'
import { ArrowLeft, Moon, Shapes, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Theme } from '../../hooks/useTheme'

type Props = {
  title: string
  subtitle: string
  theme: Theme
  toggleTheme: () => void
  children: ReactNode
}

export default function AuthLayout({
  title,
  subtitle,
  theme,
  toggleTheme,
  children,
}: Props) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[var(--app-bg)] text-[var(--text-primary)]">
      {/* Ambient Liquid Glass Orbs */}
      <div
        aria-hidden="true"
        className="animate-ambient pointer-events-none fixed -left-24 -top-24 h-96 w-96 rounded-full bg-[var(--brand)]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-ambient pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 rounded-full bg-[var(--brand)]/14 blur-3xl"
      />

      {/* Minimal Auth Topbar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-xl text-sm font-semibold text-[var(--text-primary)] transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] text-white shadow-sm">
            <Shapes size={19} />
          </span>
          <span className="text-base font-bold tracking-tight">AICanvas</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={14} />
            <span>Back to home</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      {/* Centered Frosted-Glass Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="glass-panel-strong w-full max-w-md rounded-3xl p-6 sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </main>
    </div>
  )
}
