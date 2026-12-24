import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  RotateCcw,
} from 'lucide-react'
import type { RemoteCursor } from '../../services/socketService'
import type {
  Bounds,
  CanvasObject,
  CanvasTool,
  CanvasViewport,
  Point,
} from '../../types/canvas'
import {
  boundsIntersect,
  computeSnapAndGuides,
  createConnectorObject,
  createDefaultObject,
  getObjectBounds,
  getObjectCenter,
  pointNearSegment,
  resolveConnectorEndpoints,
  screenToWorld,
  type SnapGuide,
} from '../../utils/canvasGeometry'
import CanvasObjectItem, { type ResizeHandle } from './CanvasObjectItem'
import CanvasMinimap from './CanvasMinimap'

function buildCurvedConnectorPath(start: Point, end: Point): string {
  const dx = end.x - start.x
  const dy = end.y - start.y
  if (Math.abs(dx) >= Math.abs(dy)) {
    const cx1 = start.x + dx * 0.5
    const cx2 = end.x - dx * 0.5
    return `M ${start.x} ${start.y} C ${cx1} ${start.y}, ${cx2} ${end.y}, ${end.x} ${end.y}`
  }
  const cy1 = start.y + dy * 0.5
  const cy2 = end.y - dy * 0.5
  return `M ${start.x} ${start.y} C ${start.x} ${cy1}, ${end.x} ${cy2}, ${end.x} ${end.y}`
}

type Props = {
  objects: CanvasObject[]
  selectedIds: string[]
  activeTool: CanvasTool
  editingId: string | null
  viewport: CanvasViewport
  readOnly?: boolean
  remoteCursors?: RemoteCursor[]
  onCursorMove?: (worldPoint: Point) => void
  onSelectIds: (ids: string[]) => void
  onChangeTool: (tool: CanvasTool) => void
  onSetEditingId: (id: string | null) => void
  onAddObject: (obj: CanvasObject) => void
  onUpdateObject: (id: string, patch: Partial<CanvasObject>, commit?: boolean) => void
  onPreviewObjects: (updater: (current: CanvasObject[]) => CanvasObject[]) => void
  onPushHistorySnapshot: (snapshot: CanvasObject[]) => void
  onPanBy: (dx: number, dy: number) => void
  onZoomAt: (nextZoom: number, clientPoint: Point, rect: DOMRect) => void
  onZoomIn: (rect: DOMRect | null) => void
  onZoomOut: (rect: DOMRect | null) => void
  onResetZoom: () => void
  onFitToContent: (objects: CanvasObject[], rect: DOMRect | null) => void
}

type DragState =
  | {
      kind: 'pan'
      lastX: number
      lastY: number
    }
  | {
      kind: 'move'
      startWorld: Point
      snapshot: CanvasObject[]
      moved: boolean
      ids: string[]
    }
  | {
      kind: 'resize'
      id: string
      handle: ResizeHandle
      startWorld: Point
      initialBounds: Bounds
      snapshot: CanvasObject[]
      resized: boolean
    }
  | {
      kind: 'marquee'
      startWorld: Point
      currentWorld: Point
    }
  | {
      kind: 'connector'
      startWorld: Point
      currentWorld: Point
      fromId?: string
    }

export default function InfiniteCanvas({
  objects,
  selectedIds,
  activeTool,
  editingId,
  viewport,
  readOnly = false,
  remoteCursors = [],
  onCursorMove,
  onSelectIds,
  onChangeTool,
  onSetEditingId,
  onAddObject,
  onUpdateObject,
  onPreviewObjects,
  onPushHistorySnapshot,
  onPanBy,
  onZoomAt,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitToContent,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [spacePressed, setSpacePressed] = useState(false)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [snapGuides, setSnapGuides] = useState<SnapGuide[]>([])

  const objectsById = useMemo(
    () => new Map(objects.map((obj) => [obj.id, obj])),
    [objects],
  )

  const sortedObjects = useMemo(
    () => [...objects].sort((a, b) => a.zIndex - b.zIndex),
    [objects],
  )

  const nextZIndex = useMemo(
    () =>
      objects.reduce((max, obj) => Math.max(max, obj.zIndex), 0) + 1,
    [objects],
  )

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (editingId) return
      const target = event.target as HTMLElement | null
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      if (isTyping) return

      if (event.code === 'Space') {
        event.preventDefault()
        setSpacePressed(true)
      }
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        setSpacePressed(false)
      }
    }

    const handleBlur = () => setSpacePressed(false)

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
    }
  }, [editingId])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = container.getBoundingClientRect()
      const zoomFactor = event.deltaY < 0 ? 1.09 : 0.91
      onZoomAt(
        viewport.zoom * zoomFactor,
        { x: event.clientX, y: event.clientY },
        rect,
      )
    }

    container.addEventListener('wheel', handleWheel, { passive: false })
    return () => container.removeEventListener('wheel', handleWheel)
  }, [onZoomAt, viewport.zoom])

  const getWorldPoint = useCallback(
    (clientX: number, clientY: number): Point => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return { x: clientX, y: clientY }
      return screenToWorld({ x: clientX, y: clientY }, rect, viewport)
    },
    [viewport],
  )

  const findTopObjectAtPoint = useCallback(
    (worldPoint: Point): CanvasObject | undefined => {
      for (let i = sortedObjects.length - 1; i >= 0; i -= 1) {
        const obj = sortedObjects[i]
        if (obj.type === 'connector') {
          const { start, end } = resolveConnectorEndpoints(obj, objectsById)
          if (pointNearSegment(worldPoint, start, end, 10 / viewport.zoom)) {
            return obj
          }
          continue
        }
        if (
          worldPoint.x >= obj.x &&
          worldPoint.x <= obj.x + obj.width &&
          worldPoint.y >= obj.y &&
          worldPoint.y <= obj.y + obj.height
        ) {
          return obj
        }
      }
      return undefined
    },
    [sortedObjects, objectsById, viewport.zoom],
  )

  const handleCanvasPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    // When inline text editing is active, let the textarea blur naturally to commit its draft
    if (editingId) {
      return
    }

    // Pan with middle mouse button, Hand tool, or Space + left click
    if (
      event.button === 1 ||
      ((spacePressed || activeTool === 'hand') && event.button === 0)
    ) {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragState({
        kind: 'pan',
        lastX: event.clientX,
        lastY: event.clientY,
      })
      return
    }

    if (event.button !== 0) return

    const worldPoint = getWorldPoint(event.clientX, event.clientY)

    // Creation tools
    if (
      !readOnly &&
      (activeTool === 'sticky' ||
        activeTool === 'text' ||
        activeTool === 'rectangle' ||
        activeTool === 'ellipse')
    ) {
      const created = createDefaultObject(activeTool, worldPoint, nextZIndex)
      onAddObject(created)
      onSelectIds([created.id])
      onChangeTool('select')
      if (activeTool === 'text' || activeTool === 'sticky') {
        onSetEditingId(created.id)
      }
      return
    }

    if (activeTool === 'connector') {
      const hit = findTopObjectAtPoint(worldPoint)
      const start = hit && hit.type !== 'connector' ? getObjectCenter(hit) : worldPoint
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragState({
        kind: 'connector',
        startWorld: start,
        currentWorld: worldPoint,
        fromId: hit && hit.type !== 'connector' ? hit.id : undefined,
      })
      return
    }

    // Select tool on empty canvas or connector hit
    const hit = findTopObjectAtPoint(worldPoint)
    if (hit && hit.type === 'connector') {
      if (event.shiftKey) {
        onSelectIds(
          selectedSet.has(hit.id)
            ? selectedIds.filter((id) => id !== hit.id)
            : [...selectedIds, hit.id],
        )
      } else {
        onSelectIds([hit.id])
      }
      return
    }

    if (!event.shiftKey) {
      onSelectIds([])
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    setDragState({
      kind: 'marquee',
      startWorld: worldPoint,
      currentWorld: worldPoint,
    })
  }

  const handleObjectPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    obj: CanvasObject,
  ) => {
    if (event.button === 1 || spacePressed || activeTool === 'hand') return
    if (editingId === obj.id) return

    event.stopPropagation()
    if (editingId) {
      return
    }

    const worldPoint = getWorldPoint(event.clientX, event.clientY)

    if (activeTool === 'connector') {
      containerRef.current?.setPointerCapture(event.pointerId)
      setDragState({
        kind: 'connector',
        startWorld: getObjectCenter(obj),
        currentWorld: worldPoint,
        fromId: obj.id,
      })
      return
    }

    if (activeTool !== 'select') return

    let nextSelection = selectedIds
    if (event.shiftKey) {
      nextSelection = selectedSet.has(obj.id)
        ? selectedIds.filter((id) => id !== obj.id)
        : [...selectedIds, obj.id]
      onSelectIds(nextSelection)
    } else if (!selectedSet.has(obj.id)) {
      nextSelection = [obj.id]
      onSelectIds(nextSelection)
    }

    const movableIds = readOnly
      ? []
      : nextSelection.filter((id) => {
          const target = objectsById.get(id)
          return target && !target.locked
        })

    if (movableIds.length === 0) return

    setDragState({
      kind: 'move',
      startWorld: worldPoint,
      snapshot: objects,
      moved: false,
      ids: movableIds,
    })
  }

  const handleStartResize = (
    event: React.PointerEvent<HTMLButtonElement>,
    obj: Exclude<CanvasObject, { type: 'connector' }>,
    handle: ResizeHandle,
  ) => {
    if (event.button !== 0 || spacePressed || activeTool === 'hand' || obj.locked) {
      return
    }
    const worldPoint = getWorldPoint(event.clientX, event.clientY)
    containerRef.current?.setPointerCapture(event.pointerId)
    setDragState({
      kind: 'resize',
      id: obj.id,
      handle,
      startWorld: worldPoint,
      initialBounds: {
        x: obj.x,
        y: obj.y,
        width: obj.width,
        height: obj.height,
      },
      snapshot: objects,
      resized: false,
    })
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (onCursorMove) {
      const worldPt = getWorldPoint(event.clientX, event.clientY)
      onCursorMove(worldPt)
    }

    if (!dragState) return

    if (dragState.kind === 'pan') {
      const dx = event.clientX - dragState.lastX
      const dy = event.clientY - dragState.lastY
      onPanBy(dx, dy)
      setDragState({
        kind: 'pan',
        lastX: event.clientX,
        lastY: event.clientY,
      })
      return
    }

    const worldPoint = getWorldPoint(event.clientX, event.clientY)

    if (dragState.kind === 'move') {
      const rawDx = worldPoint.x - dragState.startWorld.x
      const rawDy = worldPoint.y - dragState.startWorld.y
      const movedSet = new Set(dragState.ids)

      let snapDx = 0
      let snapDy = 0
      let guides: SnapGuide[] = []

      if (dragState.ids.length === 1) {
        const primary = dragState.snapshot.find((o) => o.id === dragState.ids[0])
        if (primary && primary.type !== 'connector') {
          const movingBox: Bounds = {
            x: primary.x + rawDx,
            y: primary.y + rawDy,
            width: primary.width,
            height: primary.height,
          }
          const others = dragState.snapshot.filter((o) => !movedSet.has(o.id))
          const snap = computeSnapAndGuides(
            movingBox,
            others,
            6 / viewport.zoom,
          )
          snapDx = snap.dx
          snapDy = snap.dy
          guides = snap.guides
        }
      }

      setSnapGuides(guides)
      const dx = rawDx + snapDx
      const dy = rawDy + snapDy

      onPreviewObjects(() =>
        dragState.snapshot.map((item) => {
          if (!movedSet.has(item.id)) return item
          if (item.type === 'connector') {
            if (item.fromId || item.toId) return item
            return {
              ...item,
              startX: Math.round(item.startX + dx),
              startY: Math.round(item.startY + dy),
              endX: Math.round(item.endX + dx),
              endY: Math.round(item.endY + dy),
              x: Math.round(item.x + dx),
              y: Math.round(item.y + dy),
            }
          }
          return {
            ...item,
            x: Math.round(item.x + dx),
            y: Math.round(item.y + dy),
          }
        }),
      )

      if (!dragState.moved && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) {
        setDragState({ ...dragState, moved: true })
      }
      return
    }

    if (dragState.kind === 'resize') {
      const dx = worldPoint.x - dragState.startWorld.x
      const dy = worldPoint.y - dragState.startWorld.y
      const { x, y, width, height } = dragState.initialBounds
      const minW = 48
      const minH = 32

      let nextX = x
      let nextY = y
      let nextW = width
      let nextH = height

      if (dragState.handle.includes('e')) {
        nextW = Math.max(minW, width + dx)
      }
      if (dragState.handle.includes('s')) {
        nextH = Math.max(minH, height + dy)
      }
      if (dragState.handle.includes('w')) {
        const clampedDx = Math.min(dx, width - minW)
        nextX = x + clampedDx
        nextW = width - clampedDx
      }
      if (dragState.handle.includes('n')) {
        const clampedDy = Math.min(dy, height - minH)
        nextY = y + clampedDy
        nextH = height - clampedDy
      }

      onPreviewObjects(() =>
        dragState.snapshot.map((item) =>
          item.id === dragState.id
            ? {
                ...item,
                x: Math.round(nextX),
                y: Math.round(nextY),
                width: Math.round(nextW),
                height: Math.round(nextH),
              }
            : item,
        ),
      )

      if (!dragState.resized && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) {
        setDragState({ ...dragState, resized: true })
      }
      return
    }

    if (dragState.kind === 'marquee' || dragState.kind === 'connector') {
      setDragState({ ...dragState, currentWorld: worldPoint })
    }
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (dragState.kind === 'move' && dragState.moved) {
      onPushHistorySnapshot(dragState.snapshot)
    } else if (dragState.kind === 'resize' && dragState.resized) {
      onPushHistorySnapshot(dragState.snapshot)
    } else if (dragState.kind === 'marquee') {
      const box: Bounds = {
        x: Math.min(dragState.startWorld.x, dragState.currentWorld.x),
        y: Math.min(dragState.startWorld.y, dragState.currentWorld.y),
        width: Math.abs(dragState.currentWorld.x - dragState.startWorld.x),
        height: Math.abs(dragState.currentWorld.y - dragState.startWorld.y),
      }
      if (box.width > 4 || box.height > 4) {
        const matched = objects
          .filter((obj) => boundsIntersect(box, getObjectBounds(obj, objectsById)))
          .map((obj) => obj.id)
        onSelectIds(matched)
      }
    } else if (dragState.kind === 'connector') {
      const worldPoint = getWorldPoint(event.clientX, event.clientY)
      const target = findTopObjectAtPoint(worldPoint)
      const toId =
        target && target.type !== 'connector' && target.id !== dragState.fromId
          ? target.id
          : undefined
      const endPoint =
        target && target.type !== 'connector'
          ? getObjectCenter(target)
          : worldPoint

      const length = Math.hypot(
        endPoint.x - dragState.startWorld.x,
        endPoint.y - dragState.startWorld.y,
      )

      if (length > 14 || (dragState.fromId && toId)) {
        const connector = createConnectorObject(
          dragState.startWorld,
          endPoint,
          nextZIndex,
          dragState.fromId,
          toId,
        )
        onAddObject(connector)
        onSelectIds([connector.id])
        onChangeTool('select')
      }
    }

    setDragState(null)
    setSnapGuides([])
  }

  const marqueeBox =
    dragState?.kind === 'marquee'
      ? {
          x: Math.min(dragState.startWorld.x, dragState.currentWorld.x),
          y: Math.min(dragState.startWorld.y, dragState.currentWorld.y),
          width: Math.abs(dragState.currentWorld.x - dragState.startWorld.x),
          height: Math.abs(dragState.currentWorld.y - dragState.startWorld.y),
        }
      : null

  const cursorClass =
    dragState?.kind === 'pan'
      ? 'cursor-grabbing'
      : spacePressed || activeTool === 'hand'
        ? 'cursor-grab'
        : activeTool === 'select'
          ? 'cursor-default'
          : 'cursor-crosshair'

  const gridSize = 24 * viewport.zoom

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Infinite collaborative canvas"
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        backgroundImage:
          'radial-gradient(var(--border-strong) 1.15px, transparent 1.15px)',
        backgroundSize: `${gridSize}px ${gridSize}px`,
        backgroundPosition: `${viewport.x}px ${viewport.y}px`,
      }}
      className={`relative h-full w-full overflow-hidden bg-[var(--app-bg)] touch-none ${cursorClass}`}
    >
      {/* Transformed World Layer */}
      <div
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          transformOrigin: '0 0',
        }}
        className="pointer-events-auto absolute left-0 top-0"
      >
        {/* Connectors SVG Layer */}
        <svg
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
          width="1"
          height="1"
        >
          <defs>
            <marker
              id="aicanvas-arrow"
              markerWidth="10"
              markerHeight="8"
              refX="9"
              refY="4"
              orient="auto"
            >
              <path d="M 0 0 L 10 4 L 0 8 z" fill="#0DAB9B" />
            </marker>
          </defs>

          {sortedObjects.map((obj) => {
            if (obj.type !== 'connector') return null
            const { start, end } = resolveConnectorEndpoints(obj, objectsById)
            const isSelected = selectedSet.has(obj.id)
            const pathD = buildCurvedConnectorPath(start, end)

            return (
              <g key={obj.id}>
                {isSelected && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#0DAB9B"
                    strokeOpacity={0.28}
                    strokeWidth={8}
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={obj.style.stroke || '#0DAB9B'}
                  strokeWidth={obj.style.strokeWidth ?? 2}
                  strokeLinecap="round"
                  markerEnd="url(#aicanvas-arrow)"
                />
              </g>
            )
          })}

          {/* Live Connector Preview */}
          {dragState?.kind === 'connector' && (
            <line
              x1={dragState.startWorld.x}
              y1={dragState.startWorld.y}
              x2={dragState.currentWorld.x}
              y2={dragState.currentWorld.y}
              stroke="#0DAB9B"
              strokeWidth={2.5}
              strokeDasharray="6 4"
              strokeLinecap="round"
              markerEnd="url(#aicanvas-arrow)"
            />
          )}

          {/* Snap Alignment Guides */}
          {snapGuides.map((guide, index) =>
            guide.orientation === 'vertical' ? (
              <line
                key={`v-${index}`}
                x1={guide.position}
                y1={-5000}
                x2={guide.position}
                y2={5000}
                stroke="#0DAB9B"
                strokeWidth={1 / viewport.zoom}
                strokeDasharray={`${4 / viewport.zoom} ${4 / viewport.zoom}`}
              />
            ) : (
              <line
                key={`h-${index}`}
                x1={-5000}
                y1={guide.position}
                x2={5000}
                y2={guide.position}
                stroke="#0DAB9B"
                strokeWidth={1 / viewport.zoom}
                strokeDasharray={`${4 / viewport.zoom} ${4 / viewport.zoom}`}
              />
            ),
          )}
        </svg>

        {/* Box Objects Layer */}
        {sortedObjects.map((obj) => {
          if (obj.type === 'connector') return null
          const isSelected = selectedSet.has(obj.id)

          return (
            <CanvasObjectItem
              key={obj.id}
              object={obj}
              isSelected={isSelected}
              showResizeHandles={isSelected && selectedIds.length === 1}
              showConnectionPorts={activeTool === 'connector'}
              isEditing={editingId === obj.id}
              onPointerDown={(event) => handleObjectPointerDown(event, obj)}
              onDoubleClick={() => onSetEditingId(obj.id)}
              onStartResize={(event, handle) =>
                handleStartResize(event, obj, handle)
              }
              onCommitContent={(content) => {
                onSetEditingId(null)
                if (content !== (obj.content ?? '')) {
                  onUpdateObject(obj.id, { content }, true)
                }
              }}
              onCancelEdit={() => onSetEditingId(null)}
            />
          )
        })}

        {/* Marquee Selection Box */}
        {marqueeBox && (
          <div
            style={{
              left: marqueeBox.x,
              top: marqueeBox.y,
              width: marqueeBox.width,
              height: marqueeBox.height,
            }}
            className="pointer-events-none absolute rounded-sm border border-[var(--brand)] bg-[var(--brand)]/12"
          />
        )}

        {/* Live Remote Collaborator Cursors */}
        {remoteCursors.map((cursor) => (
          <div
            key={cursor.userId}
            style={{ left: cursor.x, top: cursor.y }}
            className="pointer-events-none absolute z-50 flex items-center gap-1"
          >
            <MousePointer2
              size={14}
              className="fill-[var(--brand)] text-white drop-shadow-xs"
            />
            <span className="rounded-full bg-[var(--brand)] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
              {cursor.name}
            </span>
          </div>
        ))}
      </div>

      {/* Empty Canvas Hint */}
      {objects.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)]/92 p-6 text-center shadow-[var(--shadow-md)] backdrop-blur-xs">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Blank canvas ready
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[var(--text-secondary)]">
              Pick a tool from the toolbar (or press{' '}
              <kbd className="rounded border border-[var(--border)] px-1 py-0.5 text-[10px]">
                N
              </kbd>{' '}
              for Sticky Note,{' '}
              <kbd className="rounded border border-[var(--border)] px-1 py-0.5 text-[10px]">
                T
              </kbd>{' '}
              for Text,{' '}
              <kbd className="rounded border border-[var(--border)] px-1 py-0.5 text-[10px]">
                R
              </kbd>{' '}
              for Rectangle) and click anywhere to create.
            </p>
          </div>
        </div>
      )}

      {/* Bottom-Left Minimap */}
      <div className="absolute bottom-4 left-4 z-20">
        <CanvasMinimap objects={objects} viewport={viewport} />
      </div>

      {/* Bottom-Right Zoom & Fit Controls */}
      <div
        onPointerDown={(event) => event.stopPropagation()}
        className="glass-panel-strong absolute bottom-16 right-3 z-20 flex items-center gap-1 rounded-xl p-1 sm:bottom-4 sm:right-4"
      >
        <button
          type="button"
          onClick={() =>
            onZoomOut(containerRef.current?.getBoundingClientRect() ?? null)
          }
          aria-label="Zoom out"
          title="Zoom out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
        >
          <Minus size={15} />
        </button>

        <button
          type="button"
          onClick={onResetZoom}
          title="Reset zoom to 100%"
          className="min-w-13 rounded-lg px-2 py-1 text-xs font-semibold tabular-nums text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
        >
          {Math.round(viewport.zoom * 100)}%
        </button>

        <button
          type="button"
          onClick={() =>
            onZoomIn(containerRef.current?.getBoundingClientRect() ?? null)
          }
          aria-label="Zoom in"
          title="Zoom in"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
        >
          <Plus size={15} />
        </button>

        <div className="mx-0.5 h-4 w-px bg-[var(--border)]" />

        <button
          type="button"
          onClick={() =>
            onFitToContent(
              objects,
              containerRef.current?.getBoundingClientRect() ?? null,
            )
          }
          aria-label="Fit to content"
          title="Fit to content"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
        >
          <Maximize2 size={14} />
          <span className="hidden sm:inline">Fit</span>
        </button>

        <button
          type="button"
          onClick={onResetZoom}
          aria-label="Reset view"
          title="Reset view"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] sm:hidden"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  )
}
