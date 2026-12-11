import { useEffect, useMemo, useState } from 'react'
import type { Canvas, CanvasObject, CanvasTool } from '../../types/canvas'
import { useCanvasObjects } from '../../hooks/useCanvasObjects'
import { useCanvasViewport } from '../../hooks/useCanvasViewport'
import CanvasToolbar from './CanvasToolbar'
import CanvasInspector from './CanvasInspector'
import InfiniteCanvas from './InfiniteCanvas'

type Props = {
  canvas: Canvas
  onTouchCanvas: (canvasId: string) => void
}

export default function CanvasEditorView({ canvas, onTouchCanvas }: Props) {
  const [activeTool, setActiveTool] = useState<CanvasTool>('select')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)

  const {
    objects,
    canUndo,
    canRedo,
    addObject,
    updateObject,
    deleteObjects,
    previewObjects,
    pushHistorySnapshot,
    undo,
    redo,
  } = useCanvasObjects(canvas.id, () => onTouchCanvas(canvas.id))

  const {
    viewport,
    panBy,
    zoomAt,
    zoomIn,
    zoomOut,
    resetZoom,
    fitToContent,
  } = useCanvasViewport()

  const selectedObject = useMemo(() => {
    if (selectedIds.length !== 1) return undefined
    return objects.find((obj) => obj.id === selectedIds[0])
  }, [objects, selectedIds])

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return
    deleteObjects(selectedIds)
    setSelectedIds([])
    setEditingId(null)
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (editingId) return

      const target = event.target as HTMLElement | null
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable

      if (isTyping) return

      const isMod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()

      if (isMod && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) {
          redo()
        } else {
          undo()
        }
        return
      }

      if (isMod && key === 'y') {
        event.preventDefault()
        redo()
        return
      }

      if (isMod && key === 'a') {
        event.preventDefault()
        setSelectedIds(objects.map((obj) => obj.id))
        return
      }

      if (isMod) return

      switch (key) {
        case 'v':
          setActiveTool('select')
          break
        case 'n':
          setActiveTool('sticky')
          break
        case 't':
          setActiveTool('text')
          break
        case 'r':
          setActiveTool('rectangle')
          break
        case 'enter':
          if (selectedIds.length === 1) {
            const targetObj = objects.find((o) => o.id === selectedIds[0])
            if (targetObj && targetObj.type !== 'connector') {
              event.preventDefault()
              setEditingId(targetObj.id)
            }
          }
          break
        case 'delete':
        case 'backspace':
          if (selectedIds.length > 0) {
            event.preventDefault()
            deleteObjects(selectedIds)
            setSelectedIds([])
          }
          break
        case 'escape':
          if (activeTool !== 'select') {
            setActiveTool('select')
          } else if (selectedIds.length > 0) {
            setSelectedIds([])
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    activeTool,
    deleteObjects,
    editingId,
    objects,
    redo,
    selectedIds,
    undo,
  ])

  const handleUpdateStyle = (patch: Partial<CanvasObject['style']>) => {
    if (!selectedObject) return
    updateObject(
      selectedObject.id,
      {
        style: {
          ...selectedObject.style,
          ...patch,
        },
      },
      true,
    )
  }

  return (
    <div className="relative h-[calc(100vh-13.5rem)] min-h-[420px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      {/* Top Floating Toolbar & Contextual Style Inspector */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto">
          <CanvasToolbar
            activeTool={activeTool}
            selectedCount={selectedIds.length}
            canUndo={canUndo}
            canRedo={canRedo}
            onSelectTool={setActiveTool}
            onDeleteSelected={handleDeleteSelected}
            onUndo={undo}
            onRedo={redo}
          />
        </div>

        {selectedObject && (
          <div className="pointer-events-auto">
            <CanvasInspector
              selectedObject={selectedObject}
              onUpdateStyle={handleUpdateStyle}
            />
          </div>
        )}
      </div>

      {/* Bottom-Left Subtle Shortcut Hint */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]/90 px-3 py-1.5 text-[11px] text-[var(--text-muted)] backdrop-blur-xs md:block">
        Space + drag to pan · Scroll to zoom · Double-click to edit text
      </div>

      <InfiniteCanvas
        objects={objects}
        selectedIds={selectedIds}
        activeTool={activeTool}
        editingId={editingId}
        viewport={viewport}
        onSelectIds={setSelectedIds}
        onChangeTool={setActiveTool}
        onSetEditingId={setEditingId}
        onAddObject={addObject}
        onUpdateObject={updateObject}
        onPreviewObjects={previewObjects}
        onPushHistorySnapshot={pushHistorySnapshot}
        onPanBy={panBy}
        onZoomAt={zoomAt}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetZoom={resetZoom}
        onFitToContent={fitToContent}
      />
    </div>
  )
}
