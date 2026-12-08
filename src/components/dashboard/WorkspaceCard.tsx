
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
    <article className="group relative rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
      <div className="mb-5 flex items-start justify-between">
        <Link
          to={`/workspace/${workspace.id}`}
          aria-label={`Open ${workspace.name}`}
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${workspace.color}`}
        >
          <span className="text-lg font-semibold">
            {workspace.name.charAt(0).toUpperCase()}
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleFavorite(workspace.id)}
            aria-label={
              workspace.starred ? 'Remove favorite' : 'Add favorite'
            }
            aria-pressed={workspace.starred}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-amber-500"
          >
            <Star
              size={18}
              className={
                workspace.starred
                  ? 'fill-amber-400 text-amber-400'
                  : ''
              }
            />
          </button>

          <WorkspaceMenu
            onEdit={() => onEdit(workspace)}
            onDelete={() => onDelete(workspace)}
          />
        </div>
      </div>

      <Link
        to={`/workspace/${workspace.id}`}
        className="block rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <h3 className="mb-1 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
          {workspace.name}
        </h3>

        <p className="mb-5 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
          {workspace.description}
        </p>
      </Link>

      <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <Clock3 size={14} />
          {workspace.updated}
        </span>

        <span className="flex items-center gap-1.5">
          <Users size={14} />
          {workspace.members} members
        </span>
      </div>
    </article>
  )
}
