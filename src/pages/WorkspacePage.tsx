
import { useState } from 'react'
import { ArrowLeft, Pencil, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import WorkspaceFormModal from '../components/workspace/WorkspaceFormModal'

type Props = {
  workspace: Workspace
  onUpdate: (id: string, input: WorkspaceInput) => void
  onToggleFavorite: (id: string) => void
}

export default function WorkspacePage({
  workspace,
  onUpdate,
  onToggleFavorite,
}: Props) {
  const [editing, setEditing] = useState(false)

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-12">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to dashboard
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${workspace.color}`}
            >
              <span className="text-2xl font-bold">
                {workspace.name.charAt(0).toUpperCase()}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {workspace.name}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                {workspace.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onToggleFavorite(workspace.id)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Star
                size={16}
                className={
                  workspace.starred
                    ? 'fill-amber-400 text-amber-400'
                    : ''
                }
              />
              {workspace.starred ? 'Favorited' : 'Add favorite'}
            </button>

            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Pencil size={16} />
              Edit
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Users size={17} />
              <span className="text-xs font-medium">Members</span>
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {workspace.members}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">
              Last updated
            </p>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {workspace.updated}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <span className="text-2xl font-bold">+</span>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Your canvas starts here
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          This workspace is ready. The infinite canvas, notes, shapes,
          and collaboration tools will be added in the canvas development phase.
        </p>
      </section>

      {editing && (
        <WorkspaceFormModal
          mode="edit"
          workspace={workspace}
          onClose={() => setEditing(false)}
          onSubmit={(input) => {
            onUpdate(workspace.id, input)
            setEditing(false)
          }}
        />
      )}
    </div>
  )
}
