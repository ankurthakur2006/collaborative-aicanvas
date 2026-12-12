import { useEffect, useState } from 'react'
import {
  ChevronDown,
  FolderKanban,
  Home,
  Layers,
  Pin,
  Settings,
  Shapes,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Workspace } from '../../types/workspace'

export type NavItem =
  | 'Dashboard'
  | 'My Workspaces'
  | 'Shared with me'
  | 'Templates'
  | 'Settings'
  | 'AI Assistant'

type SidebarProps = {
  activeNav: NavItem
  workspaces: Workspace[]
  onNavigate: (page: NavItem) => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

const PRIMARY_NAV: Array<{
  label: string
  nav: NavItem
  icon: typeof Home
  shortcut?: string
  badge?: string
}> = [
  { label: 'Home', nav: 'Dashboard', icon: Home, shortcut: 'G H' },
  { label: 'Canvases', nav: 'My Workspaces', icon: FolderKanban, shortcut: 'G C' },
  { label: 'AI Studio', nav: 'AI Assistant', icon: Sparkles, badge: 'Soon' },
  { label: 'Templates', nav: 'Templates', icon: Layers, badge: 'Soon' },
  { label: 'Shared with me', nav: 'Shared with me', icon: Users, badge: 'Soon' },
  { label: 'Settings', nav: 'Settings', icon: Settings },
]

function SidebarContent({
  activeNav,
  workspaces,
  onNavigate,
  onCloseMobile,
}: Omit<SidebarProps, 'mobileOpen'>) {
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const pinnedWorkspaces = workspaces.filter((w) => w.starred).slice(0, 4)

  const handleSelect = (page: NavItem) => {
    onNavigate(page)
    onCloseMobile()
  }

  return (
    <div className="flex h-full flex-col bg-[var(--sidebar-bg)] px-3.5 py-5 text-[var(--sidebar-text)]">
      {/* Brand Header */}
      <div className="mb-4 flex items-center justify-between px-1.5">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 rounded-lg transition hover:opacity-90"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-contrast)] shadow-xs">
            <Shapes size={17} />
          </div>
          <span className="text-sm font-bold tracking-tight text-[var(--sidebar-text)]">
            AICanvas
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <span className="rounded-md border border-[var(--sidebar-border)] bg-[var(--sidebar-surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--sidebar-muted)]">
            Local
          </span>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-[var(--sidebar-muted)] transition hover:bg-[var(--sidebar-surface)] hover:text-[var(--sidebar-text)] md:hidden"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      {/* Workspace Switcher */}
      <div className="relative mb-5">
        <button
          type="button"
          onClick={() => setSwitcherOpen((v) => !v)}
          aria-expanded={switcherOpen}
          className="flex w-full items-center justify-between rounded-xl border border-[var(--sidebar-border)] bg-white/[0.03] px-3 py-2 text-left transition hover:border-white/15 hover:bg-white/[0.06]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)]/20 text-xs font-bold text-[var(--brand)]">
              A
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--sidebar-text)]">
                Local Studio
              </p>
              <p className="truncate text-[10px] text-[var(--sidebar-muted)]">
                {workspaces.length} workspace{workspaces.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <ChevronDown
            size={14}
            className={`shrink-0 text-[var(--sidebar-muted)] transition ${
              switcherOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {switcherOpen && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-[var(--sidebar-border)] bg-[#10181c] p-1.5 shadow-2xl">
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
              Jump to workspace
            </p>
            {workspaces.map((ws) => (
              <Link
                key={ws.id}
                to={`/workspace/${ws.id}`}
                onClick={() => {
                  setSwitcherOpen(false)
                  onCloseMobile()
                }}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[var(--sidebar-text)] transition hover:bg-white/[0.07]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--brand)]" />
                <span className="truncate">{ws.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <nav aria-label="Primary navigation" className="space-y-0.5">
        {PRIMARY_NAV.map(({ label, nav, icon: Icon, shortcut, badge }) => {
          const isActive = activeNav === nav
          return (
            <button
              key={label}
              type="button"
              onClick={() => handleSelect(nav)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-[var(--sidebar-surface)] text-[var(--sidebar-text)] shadow-xs'
                  : 'text-[var(--sidebar-muted)] hover:bg-white/[0.04] hover:text-[var(--sidebar-text)]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  size={16}
                  className={
                    isActive
                      ? 'text-[var(--brand)]'
                      : 'text-[var(--sidebar-muted)] transition group-hover:text-[var(--sidebar-text)]'
                  }
                />
                <span>{label}</span>
              </span>

              {badge ? (
                <span className="rounded bg-[var(--brand)]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--brand)]">
                  {badge}
                </span>
              ) : shortcut ? (
                <span className="text-[10px] font-medium tracking-wider text-[var(--sidebar-muted)]/60">
                  {shortcut}
                </span>
              ) : null}
            </button>
          )
        })}
      </nav>

      {/* Pinned Workspaces */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between px-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
            Pinned
          </p>
          <Pin size={11} className="text-[var(--sidebar-muted)]" />
        </div>

        {pinnedWorkspaces.length === 0 ? (
          <p className="px-2.5 text-[11px] text-[var(--sidebar-muted)]/70">
            Star a workspace to pin it here.
          </p>
        ) : (
          <div className="space-y-0.5">
            {pinnedWorkspaces.map((ws) => (
              <Link
                key={ws.id}
                to={`/workspace/${ws.id}`}
                onClick={onCloseMobile}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-[var(--sidebar-muted)] transition hover:bg-white/[0.04] hover:text-[var(--sidebar-text)]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span className="truncate">{ws.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Local Session / Collaborator Readiness */}
      <div className="mt-auto border-t border-[var(--sidebar-border)] pt-4">
        <p className="mb-2.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
          Session
        </p>

        <div className="space-y-2 px-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)] text-[10px] font-bold text-[var(--brand-contrast)]">
                A
              </span>
              <span className="font-medium text-[var(--sidebar-text)]">
                Ayush
              </span>
              <span className="text-[11px] text-[var(--sidebar-muted)]">
                you
              </span>
            </div>
            <span className="text-[10px] font-medium text-[var(--brand)]">
              Local
            </span>
          </div>

          <p className="text-[11px] leading-4 text-[var(--sidebar-muted)]/80">
            Live team presence activates once backend sync is connected.
          </p>
        </div>
      </div>
    </div>
  )
}

function Sidebar({
  activeNav,
  workspaces,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [mobileOpen, onCloseMobile])

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <SidebarContent
          activeNav={activeNav}
          workspaces={workspaces}
          onNavigate={onNavigate}
          onCloseMobile={onCloseMobile}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile navigation"
            className="relative z-10 flex h-full w-68 max-w-[85vw] flex-col border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] shadow-2xl"
          >
            <SidebarContent
              activeNav={activeNav}
              workspaces={workspaces}
              onNavigate={onNavigate}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
