import { useEffect, useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import type { Canvas } from '../types/canvas'
import type { Theme } from '../hooks/useTheme'
import { useCanvases } from '../hooks/useCanvases'
import { useAuth } from '../context/AuthContext'
import WorkspaceFormModal from '../components/workspace/WorkspaceFormModal'
import CanvasEditorView from '../components/canvas/CanvasEditorView'
import CanvasNameModal from '../components/canvas/CanvasNameModal'

type Props = {
  workspace: Workspace
  theme: Theme
  toggleTheme: () => void
  onUpdate: (id: string, input: WorkspaceInput) => void
  onToggleFavorite: (id: string) => void
}

export default function WorkspacePage({
  workspace,
  theme,
  toggleTheme,
  onUpdate,
  onToggleFavorite,
}: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [editingWorkspace, setEditingWorkspace] = useState(false)
  const [canvasModal, setCanvasModal] = useState<
    { mode: 'create' } | { mode: 'rename'; canvas: Canvas } | null
  >(null)
  const [canvasToDelete, setCanvasToDelete] = useState<Canvas | null>(null)

  const { status: authStatus, isBackendEnabled } = useAuth()
  const useRemote = isBackendEnabled && authStatus === 'authenticated'

  const {
    canvases,
    createCanvas,
    renameCanvas,
    touchCanvas,
    deleteCanvas,
  } = useCanvases(workspace.id, { useRemote })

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
    <>
      {activeCanvas && (
        <CanvasEditorView
          key={activeCanvas.id}
          workspace={workspace}
          canvases={canvases}
          activeCanvas={activeCanvas}
          theme={theme}
          toggleTheme={toggleTheme}
          onSelectCanvas={handleSelectCanvas}
          onCreateCanvas={() => setCanvasModal({ mode: 'create' })}
          onRenameCanvas={(canvas) =>
            setCanvasModal({ mode: 'rename', canvas })
          }
          onDeleteCanvas={setCanvasToDelete}
          onTouchCanvas={touchCanvas}
          onToggleFavorite={onToggleFavorite}
          onEditWorkspace={() => setEditingWorkspace(true)}
        />
      )}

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

      {canvasModal && (
        <CanvasNameModal
          mode={canvasModal.mode}
          initialName={
            canvasModal.mode === 'rename' ? canvasModal.canvas.name : ''
          }
          onClose={() => setCanvasModal(null)}
          onSubmit={async (name) => {
            if (canvasModal.mode === 'create') {
              const created = await createCanvas(name)
              handleSelectCanvas(created.id)
            } else {
              await renameCanvas(canvasModal.canvas.id, name)
            }
            setCanvasModal(null)
          }}
        />
      )}

      {canvasToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCanvasToDelete(null)
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-canvas-title"
            className="glass-panel-strong animate-modal-in w-full max-w-md rounded-2xl p-6"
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
                onClick={async () => {
                  const deletedId = canvasToDelete.id
                  await deleteCanvas(deletedId)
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
    </>
  )
}
