import { useEffect, useState, type FormEvent } from 'react'
import { Shield, Trash2, UserPlus, Users, X } from 'lucide-react'
import {
  canManageMembers,
  type Workspace,
  type WorkspaceMember,
  type WorkspaceRole,
} from '../../types/workspace'
import { workspaceApiService } from '../../services/workspaceService'

type Props = {
  workspace: Workspace
  isRemoteMode: boolean
  onClose: () => void
}

export default function WorkspaceMembersModal({
  workspace,
  isRemoteMode,
  onClose,
}: Props) {
  const [members, setMembers] = useState<WorkspaceMember[]>([])
  const [loading, setLoading] = useState(isRemoteMode)
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'editor' | 'viewer'>('editor')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const canManage = canManageMembers(workspace.role)

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  useEffect(() => {
    if (!isRemoteMode) return
    let active = true

    void workspaceApiService
      .listMembers(workspace.id)
      .then((list) => {
        if (active) setMembers(list)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load workspace members.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [isRemoteMode, workspace.id])

  const handleInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.trim() || !isRemoteMode || !canManage) return

    setSubmitting(true)
    setError(null)
    try {
      const added = await workspaceApiService.inviteMember(workspace.id, {
        email: email.trim(),
        role: inviteRole,
      })
      setMembers((prev) => [...prev, added])
      setEmail('')
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to invite member.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleRoleChange = async (memberId: string, role: WorkspaceRole) => {
    if (!isRemoteMode || !canManage) return
    setError(null)
    try {
      const updated = await workspaceApiService.updateMemberRole(
        workspace.id,
        memberId,
        role,
      )
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? updated : m)),
      )
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to update member role.',
      )
    }
  }

  const handleRemove = async (memberId: string) => {
    if (!isRemoteMode || !canManage) return
    setError(null)
    try {
      await workspaceApiService.removeMember(workspace.id, memberId)
      setMembers((prev) => prev.filter((m) => m.id !== memberId))
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to remove member.',
      )
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="members-modal-title"
        className="glass-panel-strong animate-modal-in w-full max-w-lg rounded-2xl p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
              <Users size={18} />
            </span>
            <div>
              <h2
                id="members-modal-title"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                Workspace Members
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {workspace.name} · Role:{' '}
                <span className="capitalize font-semibold text-[var(--brand)]">
                  {workspace.role ?? 'owner'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close members dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)]"
          >
            <X size={17} />
          </button>
        </div>

        {!isRemoteMode ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 text-xs leading-5 text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">
              Local-First Studio Mode
            </p>
            <p className="mt-1">
              Member invitations, role management (Owner / Editor / Viewer), and
              live team sharing activate once connected to the backend server
              (`VITE_API_BASE_URL`).
            </p>
          </div>
        ) : (
          <>
            {canManage && (
              <form onSubmit={handleInvite} className="mb-5 flex flex-wrap gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Invite by email..."
                  aria-label="Member email"
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--brand)]"
                />
                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as 'editor' | 'viewer')
                  }
                  aria-label="Member role"
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--brand)]"
                >
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
                >
                  <UserPlus size={14} />
                  <span>{submitting ? 'Inviting...' : 'Invite'}</span>
                </button>
              </form>
            )}

            {error && (
              <p
                role="alert"
                className="mb-3 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]"
              >
                {error}
              </p>
            )}

            <div className="max-h-60 space-y-2 overflow-y-auto">
              {loading ? (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  Loading members...
                </p>
              ) : members.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  No members found.
                </p>
              ) : (
                members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--text-primary)]">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {member.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {canManage && member.role !== 'owner' ? (
                        <>
                          <select
                            value={member.role}
                            onChange={(e) =>
                              void handleRoleChange(
                                member.id,
                                e.target.value as WorkspaceRole,
                              )
                            }
                            aria-label={`Role for ${member.name}`}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)]"
                          >
                            <option value="editor">Editor</option>
                            <option value="viewer">Viewer</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleRemove(member.id)}
                            aria-label={`Remove ${member.name}`}
                            className="rounded-lg p-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--brand)]">
                          <Shield size={11} />
                          {member.role}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
