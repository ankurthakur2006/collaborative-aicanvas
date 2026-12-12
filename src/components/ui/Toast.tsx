import { CheckCircle2, Info, X } from 'lucide-react'

export type ToastItem = {
  id: string
  message: string
  variant?: 'success' | 'info'
}

type Props = {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}

export function ToastContainer({ toasts, onDismiss }: Props) {
  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="glass-panel-strong animate-enter pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-medium text-[var(--text-primary)]"
        >
          {toast.variant === 'info' ? (
            <Info size={16} className="shrink-0 text-[var(--brand)]" />
          ) : (
            <CheckCircle2 size={16} className="shrink-0 text-[var(--brand)]" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
