import { UserPlus } from 'lucide-react'

export default function PresenceBar() {
  return (
    <div
      title="Local-first session. Live multi-user presence connects with backend Socket.IO."
      className="hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 sm:flex"
    >
      <div className="flex items-center gap-1">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--surface)] bg-[var(--brand)] text-[10px] font-bold text-[var(--brand-contrast)]">
          A
        </span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-muted)]">
          <UserPlus size={11} />
        </span>
      </div>
      <span className="text-[11px] font-medium text-[var(--text-secondary)]">
        Local Studio
      </span>
    </div>
  )
}
