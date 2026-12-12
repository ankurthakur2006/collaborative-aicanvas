import { useState } from 'react'
import {
  ArrowDownToLine,
  ArrowUpRight,
  ArrowUpToLine,
  Layers,
  Lock,
  Minus,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react'
import {
  SHAPE_SWATCHES,
  STICKY_SWATCHES,
  type CanvasObject,
} from '../../types/canvas'

type InspectorTab = 'design' | 'connect' | 'notes'

type Props = {
  canvasName: string
  allObjects: CanvasObject[]
  selectedObjects: CanvasObject[]
  onUpdateObject: (id: string, patch: Partial<CanvasObject>, commit?: boolean) => void
  onUpdateStyle: (patch: Partial<CanvasObject['style']>) => void
  onBringToFront: () => void
  onSendToBack: () => void
  onToggleLock: () => void
  onDeleteSelected: () => void
  onStartConnector: () => void
}

const TEXT_COLORS = [
  { label: 'Charcoal', value: '#202624' },
  { label: 'Teal', value: '#0DAB9B' },
  { label: 'Slate', value: '#94A3B8' },
  { label: 'White', value: '#FFFFFF' },
]

export default function CanvasInspector({
  canvasName,
  allObjects,
  selectedObjects,
  onUpdateObject,
  onUpdateStyle,
  onBringToFront,
  onSendToBack,
  onToggleLock,
  onDeleteSelected,
  onStartConnector,
}: Props) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('design')

  const selectedObject =
    selectedObjects.length === 1 ? selectedObjects[0] : undefined

  const connectedLinks = selectedObject
    ? allObjects.filter(
        (obj) =>
          obj.type === 'connector' &&
          (obj.fromId === selectedObject.id || obj.toId === selectedObject.id),
      )
    : []

  return (
    <aside
      aria-label="Object inspector"
      className="flex h-full w-72 shrink-0 flex-col border-l border-[var(--border)] bg-[var(--glass-bg-strong)] backdrop-blur-xl"
    >
      {/* Inspector Tabs */}
      <div
        role="tablist"
        aria-label="Inspector sections"
        className="grid grid-cols-3 border-b border-[var(--border)] p-1.5"
      >
        {(['design', 'connect', 'notes'] as const).map((tab) => {
          const isActive = activeTab === tab
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg py-1.5 text-xs font-semibold capitalize transition ${
                isActive
                  ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-4 text-xs">
        {selectedObjects.length === 0 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                Canvas Summary
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {canvasName}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {allObjects.length} object{allObjects.length === 1 ? '' : 's'} on
                board
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Shortcuts
              </p>
              <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                <span>Select / Hand</span>
                <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">
                  V / H
                </kbd>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                <span>Sticky / Text / Rect</span>
                <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">
                  N / T / R
                </kbd>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                <span>Undo / Redo</span>
                <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">
                  Ctrl+Z
                </kbd>
              </div>
            </div>

            <p className="text-center text-[11px] text-[var(--text-muted)]">
              Select any object on the canvas to inspect its properties.
            </p>
          </div>
        ) : selectedObjects.length > 1 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {selectedObjects.length} objects selected
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Drag any selected item to move the group together.
              </p>
              <button
                type="button"
                onClick={onDeleteSelected}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--danger-soft)] py-2 text-xs font-semibold text-[var(--danger)] transition hover:opacity-85"
              >
                <Trash2 size={13} />
                <span>Delete selected</span>
              </button>
            </div>
          </div>
        ) : selectedObject ? (
          <>
            {/* Object Header */}
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <p className="font-semibold capitalize text-[var(--text-primary)]">
                  {selectedObject.type}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Layer z-index {selectedObject.zIndex}
                </p>
              </div>
              <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--brand)]">
                Selected
              </span>
            </div>

            {activeTab === 'design' && (
              <div className="space-y-5">
                {/* Position & Size */}
                {selectedObject.type !== 'connector' && (
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Position &amp; Size
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { label: 'X', field: 'x', val: selectedObject.x },
                          { label: 'Y', field: 'y', val: selectedObject.y },
                          {
                            label: 'W',
                            field: 'width',
                            val: selectedObject.width,
                          },
                          {
                            label: 'H',
                            field: 'height',
                            val: selectedObject.height,
                          },
                        ] as const
                      ).map(({ label, field, val }) => (
                        <label
                          key={field}
                          className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5"
                        >
                          <span className="text-[11px] font-medium text-[var(--text-muted)]">
                            {label}
                          </span>
                          <input
                            type="number"
                            disabled={Boolean(selectedObject.locked)}
                            value={Math.round(val)}
                            onChange={(event) => {
                              const next = Number(event.target.value)
                              if (Number.isNaN(next)) return
                              const clamped =
                                field === 'width'
                                  ? Math.max(48, next)
                                  : field === 'height'
                                    ? Math.max(32, next)
                                    : next
                              onUpdateObject(
                                selectedObject.id,
                                { [field]: clamped },
                                true,
                              )
                            }}
                            onKeyDown={(event) => event.stopPropagation()}
                            className="w-14 bg-transparent text-right text-xs font-semibold tabular-nums text-[var(--text-primary)] outline-none disabled:opacity-50"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fill & Stroke */}
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Fill &amp; Color
                  </p>
                  {selectedObject.type === 'connector' ? (
                    <div className="flex flex-wrap gap-2">
                      {['#0DAB9B', '#14B8A6', '#0284C7', '#E11D48', '#94A3B8'].map(
                        (color) => (
                          <button
                            key={color}
                            type="button"
                            aria-label={`Set connector color ${color}`}
                            onClick={() => onUpdateStyle({ stroke: color })}
                            style={{ backgroundColor: color }}
                            className={`h-6 w-6 rounded-full border border-black/15 transition hover:scale-110 ${
                              selectedObject.style.stroke === color
                                ? 'ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--surface)]'
                                : ''
                            }`}
                          />
                        ),
                      )}
                    </div>
                  ) : selectedObject.type === 'text' ? (
                    <div className="flex flex-wrap gap-2">
                      {TEXT_COLORS.map((swatch) => (
                        <button
                          key={swatch.label}
                          type="button"
                          title={swatch.label}
                          aria-label={`Text color ${swatch.label}`}
                          onClick={() =>
                            onUpdateStyle({ textColor: swatch.value })
                          }
                          style={{ backgroundColor: swatch.value }}
                          className={`h-6 w-6 rounded-full border border-[var(--border-strong)] transition hover:scale-110 ${
                            selectedObject.style.textColor === swatch.value
                              ? 'ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--surface)]'
                              : ''
                          }`}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(selectedObject.type === 'sticky'
                        ? STICKY_SWATCHES
                        : SHAPE_SWATCHES
                      ).map((swatch) => (
                        <button
                          key={swatch.label}
                          type="button"
                          title={swatch.label}
                          aria-label={`Color ${swatch.label}`}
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
                          className={`h-6 w-6 rounded-full border-2 transition hover:scale-110 ${
                            selectedObject.style.fill === swatch.fill &&
                            selectedObject.style.stroke === swatch.stroke
                              ? 'ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--surface)]'
                              : ''
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Typography */}
                {selectedObject.type !== 'connector' && (
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Text Size
                    </p>
                    <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5">
                      <span className="text-xs text-[var(--text-secondary)]">
                        Font size
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease font size"
                          onClick={() =>
                            onUpdateStyle({
                              fontSize: Math.max(
                                11,
                                (selectedObject.style.fontSize ?? 14) - 2,
                              ),
                            })
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="min-w-6 text-center font-semibold tabular-nums">
                          {selectedObject.style.fontSize ?? 14}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase font size"
                          onClick={() =>
                            onUpdateStyle({
                              fontSize: Math.min(
                                36,
                                (selectedObject.style.fontSize ?? 14) + 2,
                              ),
                            })
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Layering */}
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Layer
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onBringToFront}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)]/50"
                    >
                      <ArrowUpToLine size={13} />
                      <span>Front</span>
                    </button>
                    <button
                      type="button"
                      onClick={onSendToBack}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)]/50"
                    >
                      <ArrowDownToLine size={13} />
                      <span>Back</span>
                    </button>
                  </div>
                </div>

                {/* Lock */}
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Lock
                  </p>
                  <button
                    type="button"
                    aria-pressed={Boolean(selectedObject.locked)}
                    onClick={onToggleLock}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selectedObject.locked
                        ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                        : 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {selectedObject.locked ? (
                        <Lock size={14} />
                      ) : (
                        <Unlock size={14} />
                      )}
                      <span>Lock position</span>
                    </span>
                    <span className="text-[11px] font-semibold">
                      {selectedObject.locked ? 'On' : 'Off'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'connect' && (
              <div className="space-y-4">
                <p className="text-xs leading-5 text-[var(--text-secondary)]">
                  Connect this {selectedObject.type} to other nodes on the
                  canvas with curved connectors.
                </p>

                <button
                  type="button"
                  onClick={onStartConnector}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)]"
                >
                  <ArrowUpRight size={14} />
                  <span>Draw connector</span>
                </button>

                <div className="border-t border-[var(--border)] pt-3">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Linked Connectors ({connectedLinks.length})
                  </p>
                  {connectedLinks.length === 0 ? (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      No connectors attached to this object yet.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {connectedLinks.map((link) => (
                        <li
                          key={link.id}
                          className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px]"
                        >
                          <Layers size={12} className="text-[var(--brand)]" />
                          <span className="truncate">
                            Connector #{link.id.slice(0, 6)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-3">
                {selectedObject.type === 'connector' ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    Connectors do not store text notes. Select a sticky note,
                    text card, or shape to edit its content.
                  </p>
                ) : (
                  <>
                    <label
                      htmlFor="inspector-notes-input"
                      className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      Object Content
                    </label>
                    <textarea
                      id="inspector-notes-input"
                      rows={6}
                      disabled={Boolean(selectedObject.locked)}
                      value={selectedObject.content ?? ''}
                      onChange={(event) =>
                        onUpdateObject(
                          selectedObject.id,
                          { content: event.target.value },
                          true,
                        )
                      }
                      onKeyDown={(event) => event.stopPropagation()}
                      placeholder="Write note or label..."
                      className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--brand)] disabled:opacity-50"
                    />
                  </>
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </aside>
  )
}
