import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Layers,
  Pencil,
  Plus,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import type { Canvas } from '../types/canvas'
import { useCanvases } from '../hooks/useCanvases'
import WorkspaceFormModal from '../components/workspace/WorkspaceFormModal'
import CanvasEditorView from '../components/canvas/CanvasEditorView'
import CanvasNameModal from '../components/canvas/CanvasNameModal'

type Props = {
  workspace: Workspace
  onUpdate: (id: string, input: WorkspaceInput) => void
  onToggleFavorite: (id: string) => void
}

export default function WorkspacePage({
  workspace,
  onUpdate,
  onToggleFavorite,
}: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [editingWorkspace, setEditingWorkspace] = useState(false)
  const [canvasModal, setCanvasModal] = useState<
    { mode: 'create' } | { mode: 'rename'; canvas: Canvas } | null
  >(null)
  const [canvasToDelete, setCanvasToDelete] = useState<Canvas | null>(null)

  const {
    canvases,
    createCanvas,
    renameCanvas,
    touchCanvas,
    deleteCanvas,
  } = useCanvases(workspace.id)

  const requestedCanvasId = searchParams.get('canvas')
  const activeCanvas =
    canvases.find((c) => c.id === requestedCanvasId) ?? canvases[0]

  useEffect(() => {
    if (activeCanvas && requestedCanvasId !== activeCanvas.id) {
      setSearchParams({ canvas: activeCanvas.id }, { replace: true })
    }
  }, [activeCanvas, requestedCanvasId, setSearchParams])

  const handleSelectCanvas = (canvasId: string) => {
    setSearchParams({ canvas: canvasId })
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 lg:px-8">
      {/* Compact Workspace + Multi-Canvas Header Bar */}
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              aria-label="Back to dashboard"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
            >
              <ArrowLeft size={16} />
            </Link>

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${workspace.color}`}
            >
              <span className="text-base font-bold">
                {workspace.name.charAt(0).toUpperCase()}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-base font-bold text-[var(--text-primary)] sm:text-lg">
                  {workspace.name}
                </h2>
                <span className="hidden items-center gap-1 rounded-full bg-[var(--surface-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] sm:inline-flex">
                  <Users size={11} />
                  {workspace.members}
                </span>
              </div>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {workspace.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={workspace.starred}
              onClick={() => onToggleFavorite(workspace.id)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                workspace.starred
                  ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Star
                size={14}
                className={
                  workspace.starred ? 'fill-amber-400 text-amber-400' : ''
                }
              />
              <span className="hidden sm:inline">
                {workspace.starred ? 'Favorited' : 'Favorite'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setEditingWorkspace(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
            >
              <Pencil size={14} />
              <span className="hidden sm:inline">Edit workspace</span>
            </button>
          </div>
        </div>

        {/* Multi-Canvas Tabs & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
          <div
            role="tablist"
            aria-label="Workspace canvases"
            className="flex flex-wrap items-center gap-1.5"
          >
            {canvases.map((canvas) => {
              const isActive = activeCanvas?.id === canvas.id
              return (
                <div
                  key={canvas.id}
                  className={`group inline-flex items-center rounded-xl border text-xs font-medium transition ${
                    isActive
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectCanvas(canvas.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5"
                  >
                    <Layers size={13} />
                    <span>{canvas.name}</span>
                  </button>

                  {isActive && (
                    <div className="flex items-center pr-1.5">
                      <button
                        type="button"
                        aria-label={`Rename ${canvas.name}`}
                        title="Rename canvas"
                        onClick={() =>
                          setCanvasModal({ mode: 'rename', canvas })
                        }
                        className="rounded p-1 transition hover:bg-black/10"
                      >
                        <Pencil size={11} />
                      </button>

                      {canvases.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Delete ${canvas.name}`}
                          title="Delete canvas"
                          onClick={() => setCanvasToDelete(canvas)}
                          className="rounded p-1 text-[var(--danger)] transition hover:bg-[var(--danger-soft)]"
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setCanvasModal({ mode: 'create' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)]"
          >
            <Plus size={14} />
            <span>New canvas</span>
          </button>
        </div>
      </div>

      {/* Infinite Canvas Editor */}
      {activeCanvas && (
        <CanvasEditorView
          key={activeCanvas.id}
          canvas={activeCanvas}
          onTouchCanvas={touchCanvas}
        />
      )}

      {/* Edit Workspace Modal */}
      {editingWorkspace && (
        <WorkspaceFormModal
          mode="edit"
          workspace={workspace}
          onClose={() => setEditingWorkspace(false)}
          onSubmit={(input) => {
            onUpdate(workspace.id, input)
            setEditingWorkspace(false)
          }}
        />
      )}

      {/* Create / Rename Canvas Modal */}
      {canvasModal && (
        <CanvasNameModal
          mode={canvasModal.mode}
          initialName={
            canvasModal.mode === 'rename' ? canvasModal.canvas.name : ''
          }
          onClose={() => setCanvasModal(null)}
          onSubmit={(name) => {
            if (canvasModal.mode === 'create') {
              const created = createCanvas(name)
              handleSelectCanvas(created.id)
            } else {
              renameCanvas(canvasModal.canvas.id, name)
            }
            setCanvasModal(null)
          }}
        />
      )}

      {/* Delete Canvas Confirmation Modal */}
      {canvasToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCanvasToDelete(null)
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-canvas-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]">
                <AlertTriangle size={20} />
              </div>
              <button
                type="button"
                onClick={() => setCanvasToDelete(null)}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)]"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="delete-canvas-title"
              className="text-lg font-bold text-[var(--text-primary)]"
            >
              Delete canvas?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Are you sure you want to delete{' '}
              <strong className="text-[var(--text-primary)]">
                {canvasToDelete.name}
              </strong>{' '}
              and all objects on it? This cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setCanvasToDelete(null)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const deletedId = canvasToDelete.id
                  deleteCanvas(deletedId)
                  setCanvasToDelete(null)
                  const remaining = canvases.filter((c) => c.id !== deletedId)
                  if (remaining[0]) {
                    handleSelectCanvas(remaining[0].id)
                  }
                }}
                className="rounded-xl bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                Delete canvas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
