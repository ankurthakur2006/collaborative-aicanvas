import { useEffect } from 'react'
import {
  Shapes,
  LayoutDashboard,
  FolderKanban,
  Users,
  Settings,
  Layers,
  Sparkles,
  X,
} from 'lucide-react'

export type NavItem =
  | 'Dashboard'
  | 'My Workspaces'
  | 'Shared with me'
  | 'Templates'
  | 'Settings'
  | 'AI Assistant'

type SidebarProps = {
  activeNav: NavItem
  onNavigate: (page: NavItem) => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

const WORKSPACE_NAV: Array<{
  label: NavItem
  icon: typeof LayoutDashboard
  soon?: boolean
}> = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'My Workspaces', icon: FolderKanban },
  { label: 'Shared with me', icon: Users, soon: true },
]

const TOOLS_NAV: Array<{
  label: NavItem
  icon: typeof Layers
  soon?: boolean
}> = [
  { label: 'Templates', icon: Layers, soon: true },
  { label: 'Settings', icon: Settings, soon: true },
]

function SidebarContent({
  activeNav,
  onNavigate,
  onCloseMobile,
}: Omit<SidebarProps, 'mobileOpen'>) {
  const handleSelect = (page: NavItem) => {
    onNavigate(page)
    onCloseMobile()
  }

  return (
    <div className="flex h-full flex-col bg-[var(--sidebar-bg)] px-4 py-6 text-[var(--sidebar-text)]">
      {/* Brand header */}
      <div className="mb-8 flex items-center justify-between px-2">
        <button
          type="button"
          onClick={() => handleSelect('Dashboard')}
          className="flex items-center gap-3 rounded-xl text-left transition hover:opacity-90"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-white shadow-sm">
            <Shapes size={21} />
          </div>

          <div>
            <span className="block text-base font-bold tracking-tight text-[var(--sidebar-text)]">
              AICanvas
            </span>
            <span className="block text-xs text-[var(--sidebar-muted)]">
              Visual Collaboration
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[var(--sidebar-muted)] transition hover:bg-[var(--sidebar-surface)] hover:text-[var(--sidebar-text)] md:hidden"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main navigation */}
      <div className="mb-6">
        <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
          Workspace
        </p>

        <nav aria-label="Primary navigation" className="space-y-1">
          {WORKSPACE_NAV.map(({ label, icon: Icon, soon }) => {
            const isActive = activeNav === label

            return (
              <button
                key={label}
                type="button"
                onClick={() => handleSelect(label)}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--sidebar-surface)] text-white shadow-xs'
                    : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-surface)]/70 hover:text-[var(--sidebar-text)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    size={18}
                    className={
                      isActive
                        ? 'text-[var(--brand)]'
                        : 'text-[var(--sidebar-muted)] transition group-hover:text-[var(--sidebar-text)]'
                    }
                  />
                  <span>{label}</span>
                </span>

                {soon && (
                  <span className="rounded-md bg-[var(--sidebar-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)]">
                    Soon
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tools */}
      <div className="mb-6">
        <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
          Tools
        </p>

        <nav aria-label="Tools navigation" className="space-y-1">
          {TOOLS_NAV.map(({ label, icon: Icon, soon }) => {
            const isActive = activeNav === label

            return (
              <button
                key={label}
                type="button"
                onClick={() => handleSelect(label)}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--sidebar-surface)] text-white shadow-xs'
                    : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-surface)]/70 hover:text-[var(--sidebar-text)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    size={18}
                    className={
                      isActive
                        ? 'text-[var(--brand)]'
                        : 'text-[var(--sidebar-muted)] transition group-hover:text-[var(--sidebar-text)]'
                    }
                  />
                  <span>{label}</span>
                </span>

                {soon && (
                  <span className="rounded-md bg-[var(--sidebar-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)]">
                    Soon
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* AI Assistant Preview Card */}
      <div className="mt-auto rounded-2xl border border-[var(--sidebar-border)] bg-[var(--sidebar-surface)] p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--sidebar-text)]">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#123D39] text-[var(--brand)]">
              <Sparkles size={14} />
            </span>
            <span className="text-sm font-semibold">AI Assistant</span>
          </div>

          <span className="rounded-md bg-[#123D39] px-1.5 py-0.5 text-[10px] font-semibold text-[#5EEAD4]">
            Preview
          </span>
        </div>

        <p className="mb-3 text-xs leading-5 text-[var(--sidebar-muted)]">
          Smart diagramming and canvas ideation will arrive in the AI phase.
        </p>

        <button
          type="button"
          onClick={() => handleSelect('AI Assistant')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] transition hover:text-[#2dd4bf]"
        >
          View roadmap →
        </button>
      </div>
    </div>
  )
}

function Sidebar({
  activeNav,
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
      {/* Desktop persistent dark sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <SidebarContent
          activeNav={activeNav}
          onNavigate={onNavigate}
          onCloseMobile={onCloseMobile}
        />
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile navigation"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] shadow-2xl"
          >
            <SidebarContent
              activeNav={activeNav}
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
