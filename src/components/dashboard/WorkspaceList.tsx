import { FolderOpen, Plus } from 'lucide-react'
import type { Workspace } from '../../types/workspace'
import WorkspaceCard from './WorkspaceCard'

type Props = {
  workspaces: Workspace[]
  hasFilters: boolean
  onClearFilters: () => void
  onCreateNew: () => void
  onToggleFavorite: (id: string) => void
  onEdit: (workspace: Workspace) => void
  onDelete: (workspace: Workspace) => void
}

export default function WorkspaceList({
  workspaces,
  hasFilters,
  onClearFilters,
  onCreateNew,
  onToggleFavorite,
  onEdit,
  onDelete,
}: Props) {
  if (workspaces.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-muted)]">
          <FolderOpen size={22} />
        </div>

        <h4 className="text-base font-semibold text-[var(--text-primary)]">
          {hasFilters ? 'No matching workspaces' : 'No workspaces yet'}
        </h4>

        <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
          {hasFilters
            ? 'Try adjusting your search query or clearing the favorites filter.'
            : 'Create your first workspace to start organizing canvases and ideas.'}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
            >
              Clear filters
            </button>
          )}

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)]"
          >
            <Plus size={15} />
            Create workspace
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {workspaces.map((workspace) => (
        <WorkspaceCard
          key={workspace.id}
          workspace={workspace}
          onToggleFavorite={onToggleFavorite}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
