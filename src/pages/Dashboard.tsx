import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Layers,
  Plus,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import type { NavItem } from '../components/layout/Sidebar'
import WorkspaceList from '../components/dashboard/WorkspaceList'
import WorkspaceFormModal from '../components/workspace/WorkspaceFormModal'
import DeleteWorkspaceModal from '../components/workspace/DeleteWorkspaceModal'

type Props = {
  workspaces: Workspace[]
  createWorkspace: (input: WorkspaceInput) => Workspace
  updateWorkspace: (id: string, input: WorkspaceInput) => void
  deleteWorkspace: (id: string) => void
  toggleFavorite: (id: string) => void
  search: string
  onSearchChange: (value: string) => void
  onNavigateSection: (section: NavItem) => void
}

export default function Dashboard({
  workspaces,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  toggleFavorite,
  search,
  onSearchChange,
  onNavigateSection,
}: Props) {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [selectedWorkspace, setSelectedWorkspace] =
    useState<Workspace | null>(null)
  const [workspaceToDelete, setWorkspaceToDelete] =
    useState<Workspace | null>(null)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const filteredWorkspaces = useMemo(() => {
    const query = search.trim().toLowerCase()

    return workspaces.filter((workspace) => {
      const matchesSearch =
        !query ||
        workspace.name.toLowerCase().includes(query) ||
        workspace.description.toLowerCase().includes(query)

      const matchesFavorite = !showFavoritesOnly || workspace.starred

      return matchesSearch && matchesFavorite
    })
  }, [workspaces, search, showFavoritesOnly])

  const handleFormSubmit = (input: WorkspaceInput) => {
    if (modalMode === 'create') {
      createWorkspace(input)
      onSearchChange('')
    } else if (modalMode === 'edit' && selectedWorkspace) {
      updateWorkspace(selectedWorkspace.id, input)
    }

    setModalMode(null)
    setSelectedWorkspace(null)
  }

  const hasFilters = Boolean(search.trim()) || showFavoritesOnly

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 md:py-10 lg:px-10">
        {/* Welcome Header */}
        <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
              Creative Studio
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Welcome back, Ayush
            </h2>

            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Organize your visual workspaces and prepare boards for your team.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalMode('create')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--brand-hover)] sm:shrink-0"
          >
            <Plus size={18} />
            <span>Create workspace</span>
          </button>
        </section>

        {/* Quick Start */}
        <section className="mb-10" aria-labelledby="quick-start-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3
              id="quick-start-heading"
              className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Quick start
            </h3>

            <span className="text-xs text-[var(--text-muted)]">
              Start with an idea
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => setModalMode('create')}
              className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-sm)] transition duration-150 hover:-translate-y-0.5 hover:border-[var(--brand)]/50 hover:shadow-[var(--shadow-md)] sm:p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <Plus size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  New workspace
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                  Start from scratch
                </p>
              </div>

              <ArrowUpRight
                size={18}
                className="shrink-0 text-[var(--text-muted)] transition group-hover:text-[var(--brand)]"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('Templates')}
              className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-sm)] transition duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] sm:p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
                <Layers size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Use a template
                  </p>
                  <span className="rounded-md bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    Soon
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                  Explore ready-made layouts
                </p>
              </div>

              <ArrowUpRight
                size={18}
                className="shrink-0 text-[var(--text-muted)] transition group-hover:text-[var(--brand)]"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('Shared with me')}
              className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-sm)] transition duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] sm:col-span-2 sm:p-5 lg:col-span-1"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
                <Users size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Team workspace
                  </p>
                  <span className="rounded-md bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    Soon
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                  Real-time collaboration
                </p>
              </div>

              <ArrowUpRight
                size={18}
                className="shrink-0 text-[var(--text-muted)] transition group-hover:text-[var(--brand)]"
              />
            </button>
          </div>
        </section>

        {/* Recent Workspaces */}
        <section id="workspaces-section" aria-labelledby="workspaces-heading">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3
                id="workspaces-heading"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Recent workspaces
              </h3>

              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {filteredWorkspaces.length} workspace
                {filteredWorkspaces.length === 1 ? '' : 's'}
                {hasFilters ? ' matching filters' : ' available'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 transition focus-within:border-[var(--brand)] sm:flex-initial">
                <Search
                  size={15}
                  className="shrink-0 text-[var(--text-muted)]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="Filter..."
                  aria-label="Filter workspaces"
                  className="w-full min-w-0 bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:w-44"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear workspace filter"
                    className="rounded p-0.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                aria-pressed={showFavoritesOnly}
                onClick={() => setShowFavoritesOnly((value) => !value)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  showFavoritesOnly
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Star
                  size={14}
                  className={
                    showFavoritesOnly ? 'fill-[var(--brand)] text-[var(--brand)]' : ''
                  }
                />
                <span>{showFavoritesOnly ? 'Favorites' : 'All workspaces'}</span>
              </button>
            </div>
          </div>

          <WorkspaceList
            workspaces={filteredWorkspaces}
            hasFilters={hasFilters}
            onClearFilters={() => {
              onSearchChange('')
              setShowFavoritesOnly(false)
            }}
            onCreateNew={() => setModalMode('create')}
            onToggleFavorite={toggleFavorite}
            onEdit={(workspace) => {
              setSelectedWorkspace(workspace)
              setModalMode('edit')
            }}
            onDelete={setWorkspaceToDelete}
          />
        </section>

        <footer className="mt-12 border-t border-[var(--border)] py-6 text-center text-xs text-[var(--text-muted)]">
          AICanvas · Create, collaborate, and bring ideas to life.
        </footer>
      </div>

      {modalMode && (
        <WorkspaceFormModal
          mode={modalMode}
          workspace={selectedWorkspace ?? undefined}
          onClose={() => {
            setModalMode(null)
            setSelectedWorkspace(null)
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      {workspaceToDelete && (
        <DeleteWorkspaceModal
          workspace={workspaceToDelete}
          onClose={() => setWorkspaceToDelete(null)}
          onConfirm={() => {
            deleteWorkspace(workspaceToDelete.id)
            setWorkspaceToDelete(null)
          }}
        />
      )}
    </>
  )
}
