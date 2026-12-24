import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  Layers,
  Maximize2,
  Minus,
  Moon,
  PanelRight,
  Pencil,
  Plus,
  Redo2,
  Share2,
  Shapes,
  Star,
  Sun,
  Trash2,
  Undo2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Canvas, CanvasObject, CanvasTool } from '../../types/canvas'
import { canEditCanvasContent, type Workspace } from '../../types/workspace'
import type { Theme } from '../../hooks/useTheme'
import { useAuth } from '../../context/AuthContext'
import { useCanvasObjects } from '../../hooks/useCanvasObjects'
import { useCanvasViewport } from '../../hooks/useCanvasViewport'
import { useCanvasSocket } from '../../hooks/useCanvasSocket'
import CanvasToolbar from './CanvasToolbar'
import CanvasInspector from './CanvasInspector'
import CanvasFloatingBar from './CanvasFloatingBar'
import CanvasAiBar from './CanvasAiBar'
import PresenceBar from './PresenceBar'
import InfiniteCanvas from './InfiniteCanvas'
import WorkspaceMembersModal from '../workspace/WorkspaceMembersModal'

type Props = {
  workspace: Workspace
  canvases: Canvas[]
  activeCanvas: Canvas
  theme: Theme
  toggleTheme: () => void
  onSelectCanvas: (canvasId: string) => void
  onCreateCanvas: () => void
  onRenameCanvas: (canvas: Canvas) => void
  onDeleteCanvas: (canvas: Canvas) => void
  onTouchCanvas: (canvasId: string) => void
  onToggleFavorite: (id: string) => void
  onEditWorkspace: () => void
}

export default function CanvasEditorView({
  workspace,
  canvases,
  activeCanvas,
  theme,
  toggleTheme,
  onSelectCanvas,
  onCreateCanvas,
  onRenameCanvas,
  onDeleteCanvas,
  onTouchCanvas,
  onToggleFavorite,
  onEditWorkspace,
}: Props) {
  const { user, status: authStatus, isBackendEnabled } = useAuth()
  const isRemoteMode = isBackendEnabled && authStatus === 'authenticated'
  const isReadOnly = !canEditCanvasContent(workspace.role)

  const [activeTool, setActiveTool] = useState<CanvasTool>('select')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const [canvasMenuOpen, setCanvasMenuOpen] = useState(false)
  const [membersModalOpen, setMembersModalOpen] = useState(false)
  const [conflictNotice, setConflictNotice] = useState<string | null>(null)
  const canvasStageRef = useRef<HTMLDivElement>(null)

  const {
    objects,
    canUndo,
    canRedo,
    addObject,
    updateObject,
    deleteObjects,
    previewObjects,
    pushHistorySnapshot,
    replaceAllObjects,
    applyRemoteObjectUpsert,
    applyRemoteObjectDelete,
    undo,
    redo,
  } = useCanvasObjects(activeCanvas.id, {
    useRemote: isRemoteMode,
    onMutate: () => onTouchCanvas(activeCanvas.id),
    onConflict: (message) => setConflictNotice(message),
  })

  const {
    connected: socketConnected,
    users: liveUsers,
    cursors: remoteCursors,
    emitObjectCreate,
    emitObjectUpdate,
    emitObjectDelete,
    emitCursorMove,
  } = useCanvasSocket({
    canvasId: activeCanvas.id,
    enabled: isRemoteMode,
    onSyncObjects: replaceAllObjects,
    onRemoteObjectUpsert: applyRemoteObjectUpsert,
    onRemoteObjectDelete: applyRemoteObjectDelete,
    onVersionConflict: (latestObj, message) => {
      applyRemoteObjectUpsert(latestObj)
      setConflictNotice(message)
    },
  })

  const {
    viewport,
    panBy,
    zoomAt,
    zoomIn,
    zoomOut,
    resetZoom,
    fitToContent,
  } = useCanvasViewport()

  const selectedObjects = useMemo(() => {
    const idSet = new Set(selectedIds)
    return objects.filter((obj) => idSet.has(obj.id))
  }, [objects, selectedIds])

  const primarySelected =
    selectedObjects.length === 1 ? selectedObjects[0] : undefined

  const handleDeleteSelected = () => {
    if (isReadOnly) return
    const deletableObjects = selectedObjects.filter((obj) => !obj.locked)
    const deletableIds = deletableObjects.map((obj) => obj.id)
    if (deletableIds.length === 0) return
    deleteObjects(deletableIds, socketConnected)
    if (socketConnected) {
      for (const obj of deletableObjects) {
        void emitObjectDelete(obj)
      }
    }
    setSelectedIds((prev) => prev.filter((id) => !deletableIds.includes(id)))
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
        case 'h':
          setActiveTool('hand')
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
            if (targetObj && targetObj.type !== 'connector' && !targetObj.locked) {
              event.preventDefault()
              setEditingId(targetObj.id)
            }
          }
          break
        case 'delete':
        case 'backspace':
          if (selectedIds.length > 0) {
            event.preventDefault()
            const deletable = objects
              .filter((o) => selectedIds.includes(o.id) && !o.locked)
              .map((o) => o.id)
            if (deletable.length > 0) {
              deleteObjects(deletable)
              setSelectedIds((prev) =>
                prev.filter((id) => !deletable.includes(id)),
              )
            }
          }
          break
        case 'escape':
          setCanvasMenuOpen(false)
          setMembersModalOpen(false)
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
    if (!primarySelected) return
    updateObject(
      primarySelected.id,
      {
        style: {
          ...primarySelected.style,
          ...patch,
        },
      },
      true,
    )
  }

  const handleBringToFront = () => {
    if (!primarySelected) return
    const maxZ = objects.reduce((max, o) => Math.max(max, o.zIndex), 0)
    updateObject(primarySelected.id, { zIndex: maxZ + 1 }, true)
  }

  const handleSendToBack = () => {
    if (!primarySelected) return
    const minZ = objects.reduce((min, o) => Math.min(min, o.zIndex), 1)
    updateObject(primarySelected.id, { zIndex: minZ - 1 }, true)
  }

  const handleToggleLock = () => {
    if (!primarySelected) return
    updateObject(
      primarySelected.id,
      { locked: !primarySelected.locked },
      true,
    )
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--app-bg)] text-[var(--text-primary)]">
      {/* Full-Screen Editor Top Bar */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--glass-bg-strong)] px-3 backdrop-blur-xl sm:px-4">
        {/* Left: Brand, Workspace Breadcrumb, Canvas Switcher, Save Status */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            to="/dashboard"
            aria-label="Back to dashboard"
            title="Back to dashboard"
            className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition hover:bg-[var(--surface-hover)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-contrast)]">
              <Shapes size={15} />
            </span>
            <span className="hidden text-xs font-bold tracking-tight sm:inline">
              AICanvas
            </span>
          </Link>

          <span className="hidden text-[var(--text-muted)] md:inline">/</span>

          <button
            type="button"
            onClick={onEditWorkspace}
            title="Edit workspace details"
            className="hidden max-w-36 truncate rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] md:inline-block"
          >
            {workspace.name}
          </button>

          <span className="text-[var(--text-muted)]">/</span>

          {/* Canvas Switcher Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCanvasMenuOpen((v) => !v)
              }}
              aria-expanded={canvasMenuOpen}
              className="inline-flex max-w-44 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand)]/50"
            >
              <Layers size={13} className="shrink-0 text-[var(--brand)]" />
              <span className="truncate">{activeCanvas.name}</span>
              <ChevronDown size={12} className="shrink-0 text-[var(--text-muted)]" />
            </button>

            {canvasMenuOpen && (
              <div className="glass-panel-strong animate-modal-in absolute left-0 top-full z-40 mt-1.5 w-60 rounded-xl p-1.5">
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Canvases ({canvases.length})
                </p>
                <div className="max-h-48 space-y-0.5 overflow-y-auto">
                  {canvases.map((c) => {
                    const isActive = c.id === activeCanvas.id
                    return (
                      <div
                        key={c.id}
                        className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs ${
                          isActive
                            ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand)]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCanvas(c.id)
                            setCanvasMenuOpen(false)
                          }}
                          className="min-w-0 flex-1 truncate text-left"
                        >
                          {c.name}
                        </button>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            aria-label={`Rename ${c.name}`}
                            onClick={() => {
                              setCanvasMenuOpen(false)
                              onRenameCanvas(c)
                            }}
                            className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <Pencil size={11} />
                          </button>
                          {canvases.length > 1 && (
                            <button
                              type="button"
                              aria-label={`Delete ${c.name}`}
                              onClick={() => {
                                setCanvasMenuOpen(false)
                                onDeleteCanvas(c)
                              }}
                              className="rounded p-1 text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCanvasMenuOpen(false)
                    onCreateCanvas()
                  }}
                  className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] py-1.5 text-xs font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)]"
                >
                  <Plus size={13} />
                  <span>New canvas</span>
                </button>
              </div>
            )}
          </div>

          <span className="hidden items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--text-muted)] xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
            {isRemoteMode
              ? socketConnected
                ? 'Synced'
                : 'Connecting...'
              : 'Saved locally'}
          </span>
        </div>

        {/* Right: Undo/Redo, Zoom, Collaborators, Share, Theme, Inspector */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Undo / Redo */}
          <div className="hidden items-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-0.5 sm:flex">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo (Ctrl+Z)"
              title="Undo (Ctrl+Z)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo (Ctrl+Shift+Z)"
              title="Redo (Ctrl+Shift+Z)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
            >
              <Redo2 size={14} />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="hidden items-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-0.5 md:flex">
            <button
              type="button"
              onClick={() =>
                zoomOut(canvasStageRef.current?.getBoundingClientRect() ?? null)
              }
              aria-label="Zoom out"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              title="Reset zoom to 100%"
              className="min-w-11 px-1.5 text-[11px] font-semibold tabular-nums text-[var(--text-primary)]"
            >
              {Math.round(viewport.zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                zoomIn(canvasStageRef.current?.getBoundingClientRect() ?? null)
              }
              aria-label="Zoom in"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                fitToContent(
                  objects,
                  canvasStageRef.current?.getBoundingClientRect() ?? null,
                )
              }
              aria-label="Fit to content"
              title="Fit to content"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              <Maximize2 size={13} />
            </button>
          </div>

          <PresenceBar
            connected={socketConnected}
            users={liveUsers}
            currentUserName={user?.name ?? 'Ayush'}
          />

          {/* Favorite Workspace */}
          <button
            type="button"
            aria-pressed={workspace.starred}
            onClick={() => onToggleFavorite(workspace.id)}
            aria-label={workspace.starred ? 'Unfavorite workspace' : 'Favorite workspace'}
            className="hidden h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-muted)] transition hover:text-amber-400 sm:inline-flex"
          >
            <Star
              size={14}
              className={workspace.starred ? 'fill-amber-400 text-amber-400' : ''}
            />
          </button>

          {/* Share / Members */}
          <button
            type="button"
            aria-label="Share workspace"
            onClick={() => {
              setMembersModalOpen(true)
              setCanvasMenuOpen(false)
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 text-xs font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)]"
          >
            <Share2 size={13} />
            <span className="hidden sm:inline">Share</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>

          {/* Toggle Inspector */}
          <button
            type="button"
            onClick={() => setInspectorOpen((v) => !v)}
            aria-pressed={inspectorOpen}
            aria-label="Toggle inspector"
            title="Toggle inspector"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition ${
              inspectorOpen
                ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                : 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
            }`}
          >
            <PanelRight size={15} />
          </button>
        </div>
      </header>

      {/* Main Editor Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Infinite Canvas Stage */}
        <div ref={canvasStageRef} className="relative min-w-0 flex-1">
          {/* Left Floating Vertical Toolbar */}
          <div className="pointer-events-none absolute left-3 top-1/2 z-20 -translate-y-1/2 sm:left-4">
            <div className="pointer-events-auto">
              <CanvasToolbar
                activeTool={activeTool}
                selectedCount={selectedIds.length}
                onSelectTool={setActiveTool}
                onDeleteSelected={handleDeleteSelected}
              />
            </div>
          </div>

          {/* Top-Center Floating Contextual Toolbar when Object Selected */}
          {primarySelected && (
            <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2">
              <div className="pointer-events-auto">
                <CanvasFloatingBar
                  selectedObject={primarySelected}
                  onUpdateStyle={handleUpdateStyle}
                  onBringToFront={handleBringToFront}
                  onToggleLock={handleToggleLock}
                  onDelete={handleDeleteSelected}
                />
              </div>
            </div>
          )}

          <InfiniteCanvas
            objects={objects}
            selectedIds={selectedIds}
            activeTool={activeTool}
            editingId={editingId}
            viewport={viewport}
            readOnly={isReadOnly}
            remoteCursors={remoteCursors}
            onCursorMove={(pt) => emitCursorMove(pt.x, pt.y)}
            onSelectIds={setSelectedIds}
            onChangeTool={setActiveTool}
            onSetEditingId={setEditingId}
            onAddObject={(obj) => {
              addObject(obj, socketConnected)
              if (socketConnected) {
                void emitObjectCreate(obj)
              }
            }}
            onUpdateObject={(id, patch, commit = true) => {
              const target = objects.find((o) => o.id === id)
              updateObject(id, patch, commit, socketConnected)
              if (commit && socketConnected && target) {
                void emitObjectUpdate(target, patch)
              }
            }}
            onPreviewObjects={previewObjects}
            onPushHistorySnapshot={pushHistorySnapshot}
            onPanBy={panBy}
            onZoomAt={zoomAt}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onResetZoom={resetZoom}
            onFitToContent={fitToContent}
          />

          {conflictNotice && (
            <div
              role="alert"
              className="glass-panel-strong absolute left-1/2 top-16 z-30 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[var(--warning)]/45 px-3.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <span>{conflictNotice}</span>
              <button
                type="button"
                onClick={() => setConflictNotice(null)}
                className="font-semibold text-[var(--brand)] hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Bottom-Center Floating AI Bar */}
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 px-1 sm:bottom-4 lg:max-w-lg">
            <div className="pointer-events-auto">
              <CanvasAiBar />
            </div>
          </div>
        </div>

        {/* Right Docked Inspector (Desktop static, Mobile/Tablet drawer) */}
        {inspectorOpen && (
          <div className="fixed inset-y-14 right-0 z-30 h-[calc(100vh-3.5rem)] lg:static lg:inset-auto lg:h-full">
            <CanvasInspector
              canvasName={activeCanvas.name}
              allObjects={objects}
              selectedObjects={selectedObjects}
              onUpdateObject={updateObject}
              onUpdateStyle={handleUpdateStyle}
              onBringToFront={handleBringToFront}
              onSendToBack={handleSendToBack}
              onToggleLock={handleToggleLock}
              onDeleteSelected={handleDeleteSelected}
              onStartConnector={() => setActiveTool('connector')}
            />
          </div>
        )}
      </div>

      {membersModalOpen && (
        <WorkspaceMembersModal
          workspace={workspace}
          isRemoteMode={isRemoteMode}
          onClose={() => setMembersModalOpen(false)}
        />
      )}
    </div>
  )
}
