import { useEffect, useState, type FormEvent } from 'react'
import { Check, Plus, X } from 'lucide-react'

type Props = {
  mode: 'create' | 'rename'
  initialName?: string
  onClose: () => void
  onSubmit: (name: string) => void
}

export default function CanvasNameModal({
  mode,
  initialName = '',
  onClose,
  onSubmit,
}: Props) {
  const [name, setName] = useState(initialName)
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
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Please enter a canvas name.')
      return
    }
    onSubmit(trimmed)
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
        aria-labelledby="canvas-modal-title"
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="canvas-modal-title"
              className="text-lg font-bold text-[var(--text-primary)]"
            >
              {mode === 'create' ? 'Create canvas' : 'Rename canvas'}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {mode === 'create'
                ? 'Add a new infinite canvas to this workspace.'
                : 'Update the name of this canvas.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="canvas-name-input"
            className="mb-2 block text-xs font-semibold text-[var(--text-primary)]"
          >
            Canvas name <span className="text-[var(--danger)]">*</span>
          </label>

          <input
            id="canvas-name-input"
            autoFocus
            maxLength={50}
            value={name}
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError('')
            }}
            placeholder="e.g. User Flows"
            className={`w-full rounded-xl border bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] ${
              error
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] focus:border-[var(--brand)]'
            }`}
          />

          {error && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)]"
            >
              {mode === 'create' ? <Plus size={15} /> : <Check size={15} />}
              <span>{mode === 'create' ? 'Create canvas' : 'Save name'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
