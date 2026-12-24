import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Layers,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import type { NavItem } from '../components/layout/Sidebar'
import WorkspaceList from '../components/dashboard/WorkspaceList'
import WorkspaceFormModal from '../components/workspace/WorkspaceFormModal'
import DeleteWorkspaceModal from '../components/workspace/DeleteWorkspaceModal'
import { ToastContainer, type ToastItem } from '../components/ui/Toast'

type Props = {
  workspaces: Workspace[]
  loading?: boolean
  error?: string | null
  createWorkspace: (input: WorkspaceInput) => Promise<Workspace> | Workspace
  updateWorkspace: (id: string, input: WorkspaceInput) => Promise<void> | void
  deleteWorkspace: (id: string) => Promise<void> | void
  toggleFavorite: (id: string) => Promise<void> | void
  search: string
  onSearchChange: (value: string) => void
  onNavigateSection: (section: NavItem) => void
  externalCreateOpen?: boolean
  onCloseExternalCreate?: () => void
}

type WorkspaceTab = 'recent' | 'starred' | 'shared'

export default function Dashboard({
  workspaces,
  loading = false,
  error = null,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  toggleFavorite,
  search,
  onSearchChange,
  onNavigateSection,
  externalCreateOpen,
  onCloseExternalCreate,
}: Props) {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [selectedWorkspace, setSelectedWorkspace] =
    useState<Workspace | null>(null)
  const [workspaceToDelete, setWorkspaceToDelete] =
    useState<Workspace | null>(null)
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('recent')
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const effectiveModalMode = externalCreateOpen ? 'create' : modalMode

  const pushToast = (message: string, variant: 'success' | 'info' = 'success') => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, message, variant }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 3200)
  }

  const featuredWorkspace = useMemo(() => {
    return workspaces.find((w) => w.starred) ?? workspaces[0]
  }, [workspaces])

  const filteredWorkspaces = useMemo(() => {
    if (activeTab === 'shared') return []
    const query = search.trim().toLowerCase()

    return workspaces.filter((workspace) => {
      const matchesSearch =
        !query ||
        workspace.name.toLowerCase().includes(query) ||
        workspace.description.toLowerCase().includes(query)

      const matchesTab = activeTab !== 'starred' || workspace.starred
      return matchesSearch && matchesTab
    })
  }, [workspaces, search, activeTab])

  const handleCloseModal = () => {
    setModalMode(null)
    setSelectedWorkspace(null)
    onCloseExternalCreate?.()
  }

  const handleFormSubmit = async (input: WorkspaceInput) => {
    try {
      if (effectiveModalMode === 'create') {
        await createWorkspace(input)
        onSearchChange('')
        setActiveTab('recent')
        pushToast(`Workspace "${input.name}" created`)
      } else if (effectiveModalMode === 'edit' && selectedWorkspace) {
        await updateWorkspace(selectedWorkspace.id, input)
        pushToast(`Workspace "${input.name}" updated`)
      }
      handleCloseModal()
    } catch (err: unknown) {
      pushToast(
        err instanceof Error ? err.message : 'Workspace operation failed',
        'info',
      )
    }
  }

  const hasFilters = Boolean(search.trim()) || activeTab === 'starred'

  return (
    <>
      <div className="animate-enter mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Featured Spatial Board Stage (backed by real workspace data) */}
        {featuredWorkspace && (
          <section
            aria-label="Featured workspace"
            className="glass-panel mb-7 overflow-hidden rounded-2xl p-3.5 sm:p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
                  LOCAL
                </span>
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {featuredWorkspace.name}
                </span>
                <span className="hidden text-xs text-[var(--text-muted)] sm:inline">
                  · {featuredWorkspace.updated}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateSection('Templates')}
                  className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:inline-flex"
                >
                  <Layers size={12} />
                  <span>Templates</span>
                </button>
                <Link
                  to={`/workspace/${featuredWorkspace.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)]"
                >
                  <span>Open canvas</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <Link
              to={`/workspace/${featuredWorkspace.id}`}
              style={{
                backgroundImage:
                  'radial-gradient(var(--border-strong) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
              className="relative block h-44 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--app-bg)] transition hover:border-[var(--brand)]/45 sm:h-52"
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path
                  d="M 210 92 C 275 92, 290 112, 360 112"
                  fill="none"
                  stroke="var(--brand)"
                  strokeOpacity="0.65"
                  strokeWidth="1.75"
                />
                <path
                  d="M 520 112 C 580 112, 600 74, 660 74"
                  fill="none"
                  stroke="var(--brand)"
                  strokeOpacity="0.55"
                  strokeDasharray="5 4"
                  strokeWidth="1.5"
                />
              </svg>

              <div className="absolute left-6 top-6 w-44 rounded-xl border border-[#0DAB9B]/55 bg-[#DDF7F2] p-3 text-[#123D39] shadow-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#078477]">
                  Workspace Goal
                </p>
                <p className="mt-1 line-clamp-2 text-xs font-semibold">
                  {featuredWorkspace.description}
                </p>
              </div>

              <div className="glass-panel-strong absolute left-[38%] top-[44%] hidden w-44 rounded-xl border border-[var(--brand)]/50 p-3 xl:block">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                  <Sparkles size={11} />
                  <span>Active Board</span>
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-[var(--text-primary)]">
                  {featuredWorkspace.name}
                </p>
              </div>

              <div className="glass-panel absolute right-6 top-8 hidden w-48 rounded-xl p-3 sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Ready for Canvas
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Click to open infinite board, sticky notes &amp; connectors.
                </p>
              </div>
            </Link>
          </section>
        )}

        {/* Workspaces Grid Section */}
        <section id="workspaces-section" aria-labelledby="workspaces-heading">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="workspaces-heading"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Workspaces
              </h2>

              <div
                role="tablist"
                aria-label="Workspace filter tabs"
                className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-0.5 text-xs"
              >
                {(['recent', 'starred', 'shared'] as const).map((tab) => {
                  const isActive = activeTab === tab
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-lg px-3 py-1 font-medium capitalize transition ${
                        isActive
                          ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 transition focus-within:border-[var(--brand)] sm:flex-initial">
                <Search size={14} className="shrink-0 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="Filter..."
                  aria-label="Filter workspaces"
                  className="w-full min-w-0 bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:w-40"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear workspace filter"
                    className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModalMode('create')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand)]/50 hover:text-[var(--brand)]"
              >
                <Plus size={14} />
                <span>Create</span>
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="glass-panel flex min-h-44 flex-col items-center justify-center rounded-2xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-6 py-8 text-center"
            >
              <p className="text-sm font-semibold text-[var(--danger)]">
                Failed to load workspaces from backend
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {error}
              </p>
            </div>
          ) : loading ? (
            <div className="glass-panel flex min-h-44 items-center justify-center rounded-2xl px-6 py-8 text-xs text-[var(--text-secondary)]">
              Loading workspaces...
            </div>
          ) : activeTab === 'shared' ? (
            <div className="glass-panel flex min-h-56 flex-col items-center justify-center rounded-2xl border-dashed px-6 py-10 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <Users size={20} />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Shared workspaces connect with backend sync
              </h3>
              <p className="mt-1.5 max-w-md text-xs leading-5 text-[var(--text-secondary)]">
                Workspaces shared by teammates will appear here once JWT
                authentication and Socket.IO permissions are connected.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('recent')}
                className="mt-4 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)]"
              >
                View local workspaces
              </button>
            </div>
          ) : (
            <WorkspaceList
              workspaces={filteredWorkspaces}
              hasFilters={hasFilters}
              onClearFilters={() => {
                onSearchChange('')
                setActiveTab('recent')
              }}
              onCreateNew={() => setModalMode('create')}
              onToggleFavorite={toggleFavorite}
              onEdit={(workspace) => {
                setSelectedWorkspace(workspace)
                setModalMode('edit')
              }}
              onDelete={setWorkspaceToDelete}
            />
          )}
        </section>
      </div>

      {effectiveModalMode && (
        <WorkspaceFormModal
          mode={effectiveModalMode}
          workspace={selectedWorkspace ?? undefined}
          onClose={handleCloseModal}
          onSubmit={handleFormSubmit}
        />
      )}

      {workspaceToDelete && (
        <DeleteWorkspaceModal
          workspace={workspaceToDelete}
          onClose={() => setWorkspaceToDelete(null)}
          onConfirm={() => {
            const name = workspaceToDelete.name
            deleteWorkspace(workspaceToDelete.id)
            setWorkspaceToDelete(null)
            pushToast(`Workspace "${name}" deleted`, 'info')
          }}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </>
  )
}
