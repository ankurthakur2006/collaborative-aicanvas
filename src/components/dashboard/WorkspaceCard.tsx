import { Clock3, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Workspace } from '../../types/workspace'
import WorkspaceMenu from '../workspace/WorkspaceMenu'

type Props = {
  workspace: Workspace
  onToggleFavorite: (id: string) => void
  onEdit: (workspace: Workspace) => void
  onDelete: (workspace: Workspace) => void
}

export default function WorkspaceCard({
  workspace,
  onToggleFavorite,
  onEdit,
  onDelete,
}: Props) {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <Link
          to={`/workspace/${workspace.id}`}
          aria-label={`Open ${workspace.name}`}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-[1.03] ${workspace.color}`}
        >
          <span className="text-base font-bold">
            {workspace.name.charAt(0).toUpperCase()}
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleFavorite(workspace.id)}
            aria-label={
              workspace.starred
                ? `Remove ${workspace.name} from favorites`
                : `Add ${workspace.name} to favorites`
            }
            aria-pressed={workspace.starred}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-amber-500"
          >
            <Star
              size={16}
              className={
                workspace.starred
                  ? 'fill-amber-400 text-amber-400'
                  : ''
              }
            />
          </button>

          <WorkspaceMenu
            workspaceName={workspace.name}
            onEdit={() => onEdit(workspace)}
            onDelete={() => onDelete(workspace)}
          />
        </div>
      </div>

      <Link
        to={`/workspace/${workspace.id}`}
        className="block flex-1 rounded-lg"
      >
        <h3 className="mb-1.5 truncate text-base font-semibold text-[var(--text-primary)] transition group-hover:text-[var(--brand)]">
          {workspace.name}
        </h3>

        <p className="mb-5 line-clamp-2 min-h-10 text-sm leading-5 text-[var(--text-secondary)]">
          {workspace.description}
        </p>
      </Link>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <Clock3 size={13} />
          <span>{workspace.updated}</span>
        </span>

        <span className="flex items-center gap-1.5">
          <Users size={13} />
          <span>
            {workspace.members}{' '}
            {workspace.members === 1 ? 'member' : 'members'}
          </span>
        </span>
      </div>
    </article>
  )
}
