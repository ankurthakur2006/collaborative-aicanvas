import {
  ArrowUpRight,
  Circle,
  MousePointer2,
  Redo2,
  Square,
  StickyNote,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react'
import type { CanvasTool } from '../../types/canvas'

type Props = {
  activeTool: CanvasTool
  selectedCount: number
  canUndo: boolean
  canRedo: boolean
  onSelectTool: (tool: CanvasTool) => void
  onDeleteSelected: () => void
  onUndo: () => void
  onRedo: () => void
}

const TOOLS: Array<{
  id: CanvasTool
  label: string
  shortcut?: string
  icon: typeof MousePointer2
}> = [
  { id: 'select', label: 'Select', shortcut: 'V', icon: MousePointer2 },
  { id: 'sticky', label: 'Sticky Note', shortcut: 'N', icon: StickyNote },
  { id: 'text', label: 'Text', shortcut: 'T', icon: Type },
  { id: 'rectangle', label: 'Rectangle', shortcut: 'R', icon: Square },
  { id: 'ellipse', label: 'Ellipse', icon: Circle },
  { id: 'connector', label: 'Connector', icon: ArrowUpRight },
]

export default function CanvasToolbar({
  activeTool,
  selectedCount,
  canUndo,
  canRedo,
  onSelectTool,
  onDeleteSelected,
  onUndo,
  onRedo,
}: Props) {
  return (
    <div
      role="toolbar"
      aria-label="Canvas tools"
      onPointerDown={(event) => event.stopPropagation()}
      className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 shadow-[var(--shadow-md)] backdrop-blur-xs"
    >
      {TOOLS.map(({ id, label, shortcut, icon: Icon }) => {
        const isActive = activeTool === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTool(id)}
            aria-pressed={isActive}
            aria-label={shortcut ? `${label} (${shortcut})` : label}
            title={shortcut ? `${label} (${shortcut})` : label}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition ${
              isActive
                ? 'bg-[var(--brand)] text-white shadow-xs'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon size={16} />
            <span className="hidden lg:inline">{label}</span>
          </button>
        )
      })}

      <div className="mx-1 h-5 w-px bg-[var(--border)]" />

      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Undo (Ctrl+Z)"
        title="Undo (Ctrl+Z)"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <Undo2 size={16} />
      </button>

      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        aria-label="Redo (Ctrl+Shift+Z)"
        title="Redo (Ctrl+Shift+Z)"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <Redo2 size={16} />
      </button>

      <div className="mx-1 h-5 w-px bg-[var(--border)]" />

      <button
        type="button"
        onClick={onDeleteSelected}
        disabled={selectedCount === 0}
        aria-label="Delete selected (Delete)"
        title="Delete selected (Delete)"
        className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-[var(--danger)] transition hover:bg-[var(--danger-soft)] disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <Trash2 size={16} />
        <span className="hidden sm:inline">
          {selectedCount > 1 ? `Delete (${selectedCount})` : 'Delete'}
        </span>
      </button>
    </div>
  )
}
