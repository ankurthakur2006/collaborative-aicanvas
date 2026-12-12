import { useEffect, useRef, useState } from 'react'
import { Lock } from 'lucide-react'
import type { CanvasObject } from '../../types/canvas'

export type ResizeHandle =
  | 'nw'
  | 'n'
  | 'ne'
  | 'e'
  | 'se'
  | 's'
  | 'sw'
  | 'w'

const HANDLE_CONFIG: Array<{
  id: ResizeHandle
  className: string
  cursor: string
}> = [
  { id: 'nw', className: '-left-1.5 -top-1.5', cursor: 'nwse-resize' },
  { id: 'n', className: 'left-1/2 -top-1.5 -translate-x-1/2', cursor: 'ns-resize' },
  { id: 'ne', className: '-right-1.5 -top-1.5', cursor: 'nesw-resize' },
  { id: 'e', className: '-right-1.5 top-1/2 -translate-y-1/2', cursor: 'ew-resize' },
  { id: 'se', className: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
  { id: 's', className: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { id: 'sw', className: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
  { id: 'w', className: '-left-1.5 top-1/2 -translate-y-1/2', cursor: 'ew-resize' },
]

type InlineEditorProps = {
  initialValue: string
  label: string
  textColor: string
  fontSize: number
  alignLeft: boolean
  onCommit: (value: string) => void
  onCancel: () => void
}

function InlineEditor({
  initialValue,
  label,
  textColor,
  fontSize,
  alignLeft,
  onCommit,
  onCancel,
}: InlineEditorProps) {
  const [draft, setDraft] = useState(initialValue)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    requestAnimationFrame(() => {
      textareaRef.current?.focus()
      textareaRef.current?.select()
    })
  }, [])

  return (
    <textarea
      ref={textareaRef}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onPointerDown={(event) => event.stopPropagation()}
      onBlur={() => onCommit(draft)}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === 'Escape') {
          onCancel()
        }
      }}
      aria-label={label}
      style={{ color: textColor, fontSize }}
      className={`h-full w-full resize-none bg-transparent outline-none ${
        alignLeft ? 'text-left' : 'text-center'
      }`}
    />
  )
}

type Props = {
  object: Exclude<CanvasObject, { type: 'connector' }>
  isSelected: boolean
  showResizeHandles: boolean
  showConnectionPorts: boolean
  isEditing: boolean
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  onDoubleClick: () => void
  onStartResize: (
    event: React.PointerEvent<HTMLButtonElement>,
    handle: ResizeHandle,
  ) => void
  onCommitContent: (content: string) => void
  onCancelEdit: () => void
}

export default function CanvasObjectItem({
  object,
  isSelected,
  showResizeHandles,
  showConnectionPorts,
  isEditing,
  onPointerDown,
  onDoubleClick,
  onStartResize,
  onCommitContent,
  onCancelEdit,
}: Props) {
  const isEllipse = object.type === 'ellipse'
  const isSticky = object.type === 'sticky'
  const isText = object.type === 'text'
  const isLocked = Boolean(object.locked)

  return (
    <div
      data-canvas-object-id={object.id}
      onPointerDown={onPointerDown}
      onDoubleClick={(event) => {
        event.stopPropagation()
        if (!isLocked) {
          onDoubleClick()
        }
      }}
      style={{
        left: object.x,
        top: object.y,
        width: object.width,
        height: object.height,
        zIndex: object.zIndex,
      }}
      className={`group absolute select-none transition-shadow ${
        isSelected
          ? 'ring-2 ring-[var(--brand)] ring-offset-1 ring-offset-transparent'
          : 'hover:ring-1 hover:ring-[var(--brand)]/45'
      } ${isEllipse ? 'rounded-full' : isSticky ? 'rounded-xl' : isText ? 'rounded-lg' : 'rounded-xl'}`}
    >
      {/* Visual Surface */}
      <div
        style={{
          backgroundColor: object.style.fill,
          borderColor: object.style.stroke,
          borderWidth: isText
            ? 0
            : (object.style.strokeWidth ?? (isSticky ? 1 : 2)),
          borderStyle: isText ? 'none' : 'solid',
          color: object.style.textColor,
          fontSize: object.style.fontSize ?? 14,
          boxShadow: isSticky
            ? '0 10px 24px rgba(16,22,25,0.14), inset 0 1px 0 rgba(255,255,255,0.65)'
            : undefined,
        }}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden p-3.5 ${
          isEllipse
            ? 'rounded-full'
            : isSticky
              ? 'rounded-xl'
              : isText
                ? 'rounded-lg'
                : 'rounded-xl'
        }`}
      >
        {/* Subtle Sticky Note Top Material Highlight */}
        {isSticky && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-white/35"
          />
        )}

        {/* Lock Indicator */}
        {isLocked && (
          <span
            title="Locked"
            aria-label="Locked object"
            className="pointer-events-none absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-md bg-black/10 text-current opacity-75"
          >
            <Lock size={11} />
          </span>
        )}

        {isEditing ? (
          <InlineEditor
            key={object.id}
            initialValue={object.content ?? ''}
            label={`Edit ${object.type} text`}
            textColor={object.style.textColor}
            fontSize={object.style.fontSize ?? 14}
            alignLeft={isSticky || isText}
            onCommit={onCommitContent}
            onCancel={onCancelEdit}
          />
        ) : (
          <div
            className={`max-h-full w-full overflow-hidden whitespace-pre-wrap break-words leading-snug ${
              isSticky
                ? 'self-start pt-0.5 text-left font-medium'
                : isText
                  ? 'self-start text-left font-semibold'
                  : 'text-center font-medium'
            }`}
          >
            {object.content || (isText ? 'Text' : '')}
          </div>
        )}
      </div>

      {/* Connection Ports in Connector Mode */}
      {showConnectionPorts && (
        <>
          <span className="pointer-events-none absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[var(--brand)] bg-white shadow-xs" />
          <span className="pointer-events-none absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[var(--brand)] bg-white shadow-xs" />
          <span className="pointer-events-none absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[var(--brand)] bg-white shadow-xs" />
          <span className="pointer-events-none absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[var(--brand)] bg-white shadow-xs" />
        </>
      )}

      {/* Resize Handles */}
      {showResizeHandles &&
        !isEditing &&
        !isLocked &&
        HANDLE_CONFIG.map((handle) => (
          <button
            key={handle.id}
            type="button"
            aria-label={`Resize ${handle.id}`}
            onPointerDown={(event) => {
              event.stopPropagation()
              onStartResize(event, handle.id)
            }}
            style={{ cursor: handle.cursor }}
            className={`absolute h-3 w-3 rounded-xs border border-[var(--brand)] bg-white shadow-xs transition hover:scale-125 ${handle.className}`}
          />
        ))}

      {/* Dimension Pill (Image 2 Reference) */}
      {isSelected && showResizeHandles && !isEditing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--brand)] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[var(--brand-contrast)] shadow-xs"
        >
          {Math.round(object.width)} × {Math.round(object.height)}
        </div>
      )}
    </div>
  )
}
