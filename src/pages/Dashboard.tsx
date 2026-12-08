
import { useMemo, useState } from 'react'
import {
  Plus,
  Users,
  ArrowUpRight,
  Layers,
  Search,
} from 'lucide-react'
import type { Workspace, WorkspaceInput } from '../types/workspace'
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
}

export default function Dashboard({
  workspaces,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  toggleFavorite,
  search,
  onSearchChange,
}: Props) {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [selectedWorkspace, setSelectedWorkspace] =
    useState<Workspace | null>(null)
  const [workspaceToDelete, setWorkspaceToDelete] =
    useState<Workspace | null>(null)

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((workspace) => {
      const matchesSearch =
        workspace.name.toLowerCase().includes(search.toLowerCase()) ||
        workspace.description.toLowerCase().includes(search.toLowerCase())

      const matchesFavorite =
        !showFavoritesOnly || workspace.starred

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

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-9 md:px-10 md:py-12">
        <section className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-indigo-600">
              YOUR CREATIVE WORKSPACE
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Welcome back 👋
            </h2>

            <p className="mt-2 text-sm text-slate-500 md:text-base">
              What would you like to create today?
            </p>
          </div>

          <button
            onClick={() => setModalMode('create')}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create workspace
          </button>
        </section>

        <section className="mb-11">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-800">
              Quick start
            </h3>

            <span className="text-xs text-slate-400">
              Start with an idea
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button
              onClick={() => setModalMode('create')}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Plus size={23} />
              </div>

              <div>
                <p className="text-sm font-semibold">New workspace</p>
                <p className="mt-1 text-xs text-slate-400">
                  Start from scratch
                </p>
              </div>

              <ArrowUpRight className="ml-auto text-slate-300 group-hover:text-indigo-600" size={19} />
            </button>

            <button
              onClick={() => window.alert('Template gallery is coming in a future phase.')}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Layers size={22} />
              </div>

              <div>
                <p className="text-sm font-semibold">Use a template</p>
                <p className="mt-1 text-xs text-slate-400">
                  Explore ready-made layouts
                </p>
              </div>

              <ArrowUpRight className="ml-auto text-slate-300 group-hover:text-indigo-600" size={19} />
            </button>

            <button
              onClick={() => window.alert('Team collaboration will be connected later.')}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md sm:col-span-2 lg:col-span-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users size={22} />
              </div>

              <div>
                <p className="text-sm font-semibold">Team workspace</p>
                <p className="mt-1 text-xs text-slate-400">
                  Create together
                </p>
              </div>

              <ArrowUpRight className="ml-auto text-slate-300 group-hover:text-indigo-600" size={19} />
            </button>
          </div>
        </section>

        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-slate-800">
                Recent workspaces
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                {filteredWorkspaces.length} workspace
                {filteredWorkspaces.length === 1 ? '' : 's'} found
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                <Search size={16} className="text-slate-400" />

                <input
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="Search workspaces..."
                  className="w-36 bg-transparent text-xs outline-none placeholder:text-slate-400 sm:w-48"
                />
              </div>

              <button
                type="button"
                aria-pressed={showFavoritesOnly}
                onClick={() => setShowFavoritesOnly((value) => !value)}
                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  showFavoritesOnly
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {showFavoritesOnly ? '★ Favorites only' : '☆ All workspaces'}
              </button>
            </div>
          </div>

          <WorkspaceList
            workspaces={filteredWorkspaces}
            onToggleFavorite={toggleFavorite}
            onEdit={(workspace) => {
              setSelectedWorkspace(workspace)
              setModalMode('edit')
            }}
            onDelete={setWorkspaceToDelete}
          />
        </section>

        <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          AICanvas · Create, collaborate and bring ideas to life.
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
