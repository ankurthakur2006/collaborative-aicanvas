import { useRef, useState } from 'react'
import { Clock3, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Workspace } from '../../types/workspace'
import WorkspaceMenu from '../workspace/WorkspaceMenu'

type Props = {
  workspace: Workspace
  index: number
  onToggleFavorite: (id: string) => void
  onEdit: (workspace: Workspace) => void
  onDelete: (workspace: Workspace) => void
}

function MiniCanvasComposition({
  variant,
  workspaceName,
}: {
  variant: number
  workspaceName: string
}) {
  const mode = variant % 4

  if (mode === 0) {
    // Sticky note + flow connector to decision node
    return (
      <>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <path
            d="M 78 44 C 110 44, 118 68, 148 68"
            fill="none"
            stroke="var(--brand)"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
        </svg>
        <div className="absolute left-3.5 top-3.5 h-11 w-16 rounded-lg border border-[#0DAB9B]/50 bg-[#DDF7F2] p-1.5 text-[9px] font-bold text-[#123D39] shadow-xs transition duration-200 group-hover:-translate-y-0.5">
          <span className="block truncate">{workspaceName.split(' ')[0]}</span>
          <span className="mt-1 block h-1 w-8 rounded bg-[#0DAB9B]/40" />
        </div>
        <div className="absolute bottom-3.5 right-4 h-10 w-20 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)]/90 p-1.5 shadow-xs transition duration-200 group-hover:translate-y-0.5">
          <div className="h-1.5 w-9 rounded bg-[var(--brand)]/60" />
          <div className="mt-1.5 h-1 w-12 rounded bg-[var(--border-strong)]" />
        </div>
      </>
    )
  }

  if (mode === 1) {
    // Connected 3-node timeline / wave
    return (
      <>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <polyline
            points="44,62 115,34 186,62"
            fill="none"
            stroke="var(--brand)"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        </svg>
        <span className="absolute left-9 top-13 h-4 w-4 rounded-full border border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs" />
        <span className="absolute left-1/2 top-6 h-5 w-5 -translate-x-1/2 rounded-full bg-[var(--brand)] shadow-xs transition group-hover:scale-110" />
        <span className="absolute right-10 top-13 h-4 w-4 rounded-full border border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs" />
      </>
    )
  }

  if (mode === 2) {
    // Design system swatches + Aa typography card
    return (
      <div className="flex h-full items-center justify-center gap-3 px-4">
        <div className="h-14 w-16 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)]/90 p-2 shadow-xs">
          <div className="h-2 w-10 rounded bg-[var(--text-primary)]/70" />
          <div className="mt-1.5 h-1.5 w-8 rounded bg-[var(--border-strong)]" />
          <div className="mt-1.5 h-1.5 w-11 rounded bg-[var(--border-strong)]" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <span className="h-5 w-5 rounded-full bg-[var(--brand)]" />
          <span className="h-5 w-5 rounded-md bg-[#2dd4bf]/70" />
          <span className="h-5 w-5 rounded-md bg-[var(--surface)]/90 border border-[var(--border-strong)]" />
          <span className="flex h-5 w-5 items-center justify-center text-xs font-bold text-[var(--text-primary)]">
            Aa
          </span>
        </div>
      </div>
    )
  }

  // Radial hub-and-spoke map
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <line x1="50%" y1="50%" x2="22%" y2="28%" stroke="var(--brand)" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="50%" y1="50%" x2="78%" y2="28%" stroke="var(--brand)" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="50%" y1="50%" x2="22%" y2="74%" stroke="var(--brand)" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="50%" y1="50%" x2="78%" y2="74%" stroke="var(--brand)" strokeOpacity="0.45" strokeWidth="1.2" />
      </svg>
      <span className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--brand)] bg-[var(--brand-soft)] transition group-hover:scale-110" />
      <span className="absolute left-[18%] top-[20%] h-3.5 w-9 rounded border border-[var(--border-strong)] bg-[var(--surface)]/85" />
      <span className="absolute right-[18%] top-[20%] h-3.5 w-9 rounded border border-[var(--border-strong)] bg-[var(--surface)]/85" />
      <span className="absolute left-[18%] bottom-[20%] h-3.5 w-9 rounded border border-[var(--border-strong)] bg-[var(--surface)]/85" />
      <span className="absolute right-[18%] bottom-[20%] h-3.5 w-9 rounded border border-[var(--border-strong)] bg-[var(--surface)]/85" />
    </>
  )
}

export default function WorkspaceCard({
  workspace,
  index,
  onToggleFavorite,
  onEdit,
  onDelete,
}: Props) {
  const cardRef = useRef<HTMLElement>(null)
  const [spotlight, setSpotlight] = useState<{ x: number; y: number } | null>(
    null,
  )

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    setSpotlight({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    })
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight(null)}
      className="glass-panel group relative flex flex-col rounded-2xl p-4 transition duration-200 hover:-translate-y-1 hover:border-[var(--brand)]/45 hover:shadow-[var(--shadow-lg)]"
    >
      {spotlight && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(240px circle at ${spotlight.x}px ${spotlight.y}px, var(--brand-glow), transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl transition-opacity duration-200"
        />
      )}

      {/* Distinct Miniature Canvas Preview */}
      <Link
        to={`/workspace/${workspace.id}`}
        tabIndex={-1}
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(var(--border-strong) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
        className="relative mb-3.5 block h-28 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--app-bg)] transition group-hover:border-[var(--brand)]/35"
      >
        <MiniCanvasComposition
          variant={index}
          workspaceName={workspace.name}
        />
      </Link>

      <div className="relative z-20 mb-1.5 flex items-start justify-between gap-2">
        <Link
          to={`/workspace/${workspace.id}`}
          aria-label={`Open ${workspace.name}`}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg"
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${workspace.color}`}
          >
            {workspace.name.charAt(0).toUpperCase()}
          </span>
          <h3 className="truncate text-sm font-semibold text-[var(--text-primary)] transition group-hover:text-[var(--brand)]">
            {workspace.name}
          </h3>
        </Link>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(workspace.id)}
            aria-label={
              workspace.starred
                ? `Remove ${workspace.name} from favorites`
                : `Add ${workspace.name} to favorites`
            }
            aria-pressed={workspace.starred}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-amber-400 active:scale-90"
          >
            <Star
              size={14}
              className={
                workspace.starred ? 'fill-amber-400 text-amber-400' : ''
              }
            />
          </button>

          <WorkspaceMenu
            workspaceName={workspace.name}
            onEdit={() => onEdit(workspace)}
            onDelete={() => onDelete(workspace)}
          />
        </div>
      </div>

      <Link
        to={`/workspace/${workspace.id}`}
        className="relative z-10 block flex-1 rounded-lg"
      >
        <p className="mb-3.5 line-clamp-2 min-h-8 text-xs leading-4 text-[var(--text-secondary)]">
          {workspace.description}
        </p>
      </Link>

      <div className="relative z-10 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-[11px] text-[var(--text-muted)]">
        <span className="flex items-center gap-1">
          <Clock3 size={12} />
          <span>{workspace.updated}</span>
        </span>

        <span className="flex items-center gap-1">
          <Users size={12} />
          <span>{workspace.members}</span>
        </span>
      </div>
    </article>
  )
}
