
import { useEffect, useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import {
  WORKSPACE_COLORS,
  type Workspace,
  type WorkspaceInput,
} from '../../types/workspace'

type Props = {
  mode: 'create' | 'edit'
  workspace?: Workspace
  onClose: () => void
  onSubmit: (input: WorkspaceInput) => void
}

export default function WorkspaceFormModal({
  mode,
  workspace,
  onClose,
  onSubmit,
}: Props) {
  const [name, setName] = useState(workspace?.name ?? '')
  const [description, setDescription] = useState(
    workspace?.description ?? '',
  )
  const [color, setColor] = useState(
    workspace?.color ?? WORKSPACE_COLORS[0].value,
  )
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleEscape)

    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Please enter a workspace name.')
      return
    }

    onSubmit({
      name: trimmedName,
      description: description.trim() || 'No description added yet.',
      color,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-modal-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2
              id="workspace-modal-title"
              className="text-xl font-bold text-slate-900"
            >
              {mode === 'create' ? 'Create a workspace' : 'Edit workspace'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {mode === 'create'
                ? 'Create a new space for your ideas.'
                : 'Update your workspace details.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label
              htmlFor="workspace-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Workspace name *
            </label>

            <input
              id="workspace-name"
              autoFocus
              maxLength={50}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
              placeholder="e.g. Product Planning"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            {error && (
              <p className="mt-2 text-xs text-red-500">{error}</p>
            )}
          </div>

          <div className="mb-5">
            <label
              htmlFor="workspace-description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description
            </label>

            <textarea
              id="workspace-description"
              rows={3}
              maxLength={160}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What will this workspace be used for?"
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="mb-7">
            <p className="mb-3 text-sm font-medium text-slate-700">
              Choose a color
            </p>

            <div className="flex flex-wrap gap-4">
              {WORKSPACE_COLORS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  title={option.label}
                  aria-label={`Choose ${option.label}`}
                  aria-pressed={color === option.value}
                  onClick={() => setColor(option.value)}
                  className={`h-9 w-9 rounded-full ${option.preview} ${
                    color === option.value
                      ? 'ring-2 ring-indigo-600 ring-offset-2'
                      : 'hover:scale-110'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              {mode === 'create' ? 'Create workspace' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
