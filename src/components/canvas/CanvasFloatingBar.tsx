import {
  ArrowUpToLine,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react'
import {
  SHAPE_SWATCHES,
  STICKY_SWATCHES,
  type CanvasObject,
} from '../../types/canvas'

type Props = {
  selectedObject: CanvasObject
  onUpdateStyle: (patch: Partial<CanvasObject['style']>) => void
  onBringToFront: () => void
  onToggleLock: () => void
  onDelete: () => void
}

export default function CanvasFloatingBar({
  selectedObject,
  onUpdateStyle,
  onBringToFront,
  onToggleLock,
  onDelete,
}: Props) {
  const isLocked = Boolean(selectedObject.locked)
  const swatches =
    selectedObject.type === 'sticky' ? STICKY_SWATCHES : SHAPE_SWATCHES

  return (
    <div
      role="toolbar"
      aria-label="Selected object quick actions"
      onPointerDown={(event) => event.stopPropagation()}
      className="glass-panel-strong animate-modal-in flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs"
    >
      {selectedObject.type !== 'connector' &&
        selectedObject.type !== 'text' && (
          <div className="flex items-center gap-1 border-r border-[var(--border)] pr-2">
            {swatches.slice(0, 4).map((swatch) => (
              <button
                key={swatch.label}
                type="button"
                title={swatch.label}
                aria-label={`Quick color ${swatch.label}`}
                onClick={() =>
                  onUpdateStyle({
                    fill: swatch.fill,
                    stroke: swatch.stroke,
                    textColor: swatch.textColor,
                  })
                }
                style={{
                  backgroundColor:
                    swatch.fill === 'transparent'
                      ? 'var(--surface)'
                      : swatch.fill,
                  borderColor: swatch.stroke,
                }}
                className="h-4 w-4 rounded-full border transition hover:scale-115"
              />
            ))}
          </div>
        )}

      <button
        type="button"
        onClick={onBringToFront}
        title="Bring to front"
        aria-label="Bring to front"
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
      >
        <ArrowUpToLine size={14} />
      </button>

      <button
        type="button"
        onClick={onToggleLock}
        aria-pressed={isLocked}
        title={isLocked ? 'Unlock' : 'Lock'}
        aria-label={isLocked ? 'Unlock object' : 'Lock object'}
        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${
          isLocked
            ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
        }`}
      >
        {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
      </button>

      <button
        type="button"
        onClick={onDelete}
        disabled={isLocked}
        title="Delete"
        aria-label="Delete object"
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-35"
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}
