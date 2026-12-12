import {
  ArrowUpRight,
  Circle,
  Hand,
  MousePointer2,
  Square,
  StickyNote,
  Trash2,
  Type,
} from 'lucide-react'
import type { CanvasTool } from '../../types/canvas'

type Props = {
  activeTool: CanvasTool
  selectedCount: number
  onSelectTool: (tool: CanvasTool) => void
  onDeleteSelected: () => void
}

const TOOLS: Array<{
  id: CanvasTool
  label: string
  shortcut?: string
  icon: typeof MousePointer2
}> = [
  { id: 'select', label: 'Select', shortcut: 'V', icon: MousePointer2 },
  { id: 'hand', label: 'Pan', shortcut: 'H', icon: Hand },
  { id: 'sticky', label: 'Sticky Note', shortcut: 'N', icon: StickyNote },
  { id: 'text', label: 'Text', shortcut: 'T', icon: Type },
  { id: 'rectangle', label: 'Rectangle', shortcut: 'R', icon: Square },
  { id: 'ellipse', label: 'Ellipse', icon: Circle },
  { id: 'connector', label: 'Connector', icon: ArrowUpRight },
]

export default function CanvasToolbar({
  activeTool,
  selectedCount,
  onSelectTool,
  onDeleteSelected,
}: Props) {
  return (
    <div
      role="toolbar"
      aria-label="Canvas tools"
      aria-orientation="vertical"
      onPointerDown={(event) => event.stopPropagation()}
      className="glass-panel-strong flex flex-col items-center gap-1 rounded-2xl p-1.5"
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
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition active:scale-95 ${
              isActive
                ? 'bg-[var(--brand)] text-[var(--brand-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon size={17} />
          </button>
        )
      })}

      <div className="my-0.5 h-px w-5 bg-[var(--border)]" />

      <button
        type="button"
        onClick={onDeleteSelected}
        disabled={selectedCount === 0}
        aria-label="Delete selected (Delete)"
        title="Delete selected (Delete)"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--danger)] transition hover:bg-[var(--danger-soft)] active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}
