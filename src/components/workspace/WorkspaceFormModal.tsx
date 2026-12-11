import { useEffect, useState, type FormEvent } from 'react'
import { Check, Plus, X } from 'lucide-react'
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

    if (trimmedName.length < 2) {
      setError('Workspace name must be at least 2 characters.')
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)] sm:p-7"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="workspace-modal-title"
              className="text-lg font-bold text-[var(--text-primary)] sm:text-xl"
            >
              {mode === 'create' ? 'Create workspace' : 'Edit workspace'}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
              {mode === 'create'
                ? 'Set up a new collaborative space for your canvases.'
                : 'Update your workspace name, description, and color.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="workspace-name"
                className="block text-xs font-semibold text-[var(--text-primary)] sm:text-sm"
              >
                Workspace name <span className="text-[var(--danger)]">*</span>
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                {name.length}/50
              </span>
            </div>

            <input
              id="workspace-name"
              autoFocus
              required
              maxLength={50}
              value={name}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'workspace-name-error' : undefined}
              onChange={(event) => {
                setName(event.target.value)
                if (error) setError('')
              }}
              placeholder="e.g. Product Architecture"
              className={`w-full rounded-xl border bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] ${
                error
                  ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--brand)]'
              }`}
            />

            {error && (
              <p
                id="workspace-name-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[var(--danger)]"
              >
                {error}
              </p>
            )}
          </div>

          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="workspace-description"
                className="block text-xs font-semibold text-[var(--text-primary)] sm:text-sm"
              >
                Description
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                {description.length}/160
              </span>
            </div>

            <textarea
              id="workspace-description"
              rows={3}
              maxLength={160}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What will your team create in this workspace?"
              className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:bg-[var(--surface)]"
            />
          </div>

          <div className="mb-7">
            <p className="mb-3 text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
              Visual identity
            </p>

            <div className="flex flex-wrap gap-3">
              {WORKSPACE_COLORS.map((option) => {
                const isSelected = color === option.value

                return (
                  <button
                    key={option.label}
                    type="button"
                    title={option.label}
                    aria-label={`Choose ${option.label} color`}
                    aria-pressed={isSelected}
                    onClick={() => setColor(option.value)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition ${option.preview} ${
                      isSelected
                        ? 'ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--surface)]'
                        : 'opacity-85 hover:scale-105 hover:opacity-100'
                    }`}
                  >
                    {isSelected && <Check size={15} className="text-white" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)]"
            >
              {mode === 'create' ? <Plus size={16} /> : <Check size={16} />}
              <span>
                {mode === 'create' ? 'Create workspace' : 'Save changes'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
