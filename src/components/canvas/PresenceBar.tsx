import { UserPlus } from 'lucide-react'
import type { PresenceUser } from '../../services/socketService'

type Props = {
  connected?: boolean
  users?: PresenceUser[]
  currentUserName?: string
}

export default function PresenceBar({
  connected = false,
  users = [],
  currentUserName = 'Ayush',
}: Props) {
  const displayInitial = currentUserName.charAt(0).toUpperCase() || 'A'

  return (
    <div
      title={
        connected
          ? `${users.length || 1} active in this canvas`
          : 'Local-first session. Live multi-user presence connects with backend Socket.IO.'
      }
      className="hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 sm:flex"
    >
      <div className="flex items-center gap-1">
        {connected && users.length > 0 ? (
          users.slice(0, 3).map((u) => (
            <span
              key={u.userId}
              title={u.name}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--surface)] bg-[var(--brand)] text-[10px] font-bold text-[var(--brand-contrast)]"
            >
              {u.name.charAt(0).toUpperCase()}
            </span>
          ))
        ) : (
          <>
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--surface)] bg-[var(--brand)] text-[10px] font-bold text-[var(--brand-contrast)]">
              {displayInitial}
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-muted)]">
              <UserPlus size={11} />
            </span>
          </>
        )}
      </div>
      <span className="text-[11px] font-medium text-[var(--text-secondary)]">
        {connected ? `${users.length || 1} live` : 'Local Studio'}
      </span>
    </div>
  )
}
