import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { Workspace } from '../../types/workspace'

type Props = {
  workspace: Workspace
  onClose: () => void
  onConfirm: () => void
}

export default function DeleteWorkspaceModal({
  workspace,
  onClose,
  onConfirm,
}: Props) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-workspace-title"
        aria-describedby="delete-workspace-description"
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]">
            <AlertTriangle size={21} />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        <h2
          id="delete-workspace-title"
          className="text-lg font-bold text-[var(--text-primary)]"
        >
          Delete workspace?
        </h2>

        <p
          id="delete-workspace-description"
          className="mt-2 text-sm leading-6 text-[var(--text-secondary)]"
        >
          Are you sure you want to delete{' '}
          <strong className="font-semibold text-[var(--text-primary)]">
            {workspace.name}
          </strong>
          ? This action cannot be undone.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-[var(--danger)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Delete workspace
          </button>
        </div>
      </div>
    </div>
  )
}
