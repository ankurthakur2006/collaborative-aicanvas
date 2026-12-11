import { useCallback, useEffect, useState } from 'react'
import type { Canvas } from '../types/canvas'
import {
  createCanvasRecord,
  localCanvasRepository,
} from '../services/canvasService'

export function useCanvases(workspaceId: string) {
  const [canvases, setCanvases] = useState<Canvas[]>(() =>
    localCanvasRepository.loadCanvases(workspaceId),
  )

  useEffect(() => {
    localCanvasRepository.saveCanvases(workspaceId, canvases)
  }, [workspaceId, canvases])

  const createCanvas = useCallback(
    (name: string) => {
      const canvas = createCanvasRecord(workspaceId, name)
      setCanvases((current) => [canvas, ...current])
      return canvas
    },
    [workspaceId],
  )

  const renameCanvas = useCallback((canvasId: string, name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return

    setCanvases((current) =>
      current.map((canvas) =>
        canvas.id === canvasId
          ? { ...canvas, name: trimmed, updatedAt: new Date().toISOString() }
          : canvas,
      ),
    )
  }, [])

  const touchCanvas = useCallback((canvasId: string) => {
    setCanvases((current) =>
      current.map((canvas) =>
        canvas.id === canvasId
          ? { ...canvas, updatedAt: new Date().toISOString() }
          : canvas,
      ),
    )
  }, [])

  const deleteCanvas = useCallback((canvasId: string) => {
    localCanvasRepository.deleteCanvasObjects(canvasId)
    setCanvases((current) =>
      current.filter((canvas) => canvas.id !== canvasId),
    )
  }, [])

  const getCanvas = useCallback(
    (canvasId: string) =>
      canvases.find((canvas) => canvas.id === canvasId),
    [canvases],
  )

  return {
    canvases,
    createCanvas,
    renameCanvas,
    touchCanvas,
    deleteCanvas,
    getCanvas,
  }
}
