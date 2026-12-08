
import { FolderOpen } from 'lucide-react'
import type { Workspace } from '../../types/workspace'
import WorkspaceCard from './WorkspaceCard'

type Props = {
  workspaces: Workspace[]
  onToggleFavorite: (id: string) => void
  onEdit: (workspace: Workspace) => void
  onDelete: (workspace: Workspace) => void
}

export default function WorkspaceList({
  workspaces,
  onToggleFavorite,
  onEdit,
  onDelete,
}: Props) {
  if (workspaces.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
        <div className="mb-3 rounded-xl bg-slate-100 p-3">
          <FolderOpen size={25} className="text-slate-500" />
        </div>

        <h3 className="font-semibold text-slate-900">
          No workspaces found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try another search or create a new workspace.
        </p>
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
