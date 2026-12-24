import { useCallback, useEffect, useState } from 'react'
import type { Canvas } from '../types/canvas'
import {
  canvasApiService,
  createCanvasRecord,
  localCanvasRepository,
} from '../services/canvasService'

type Options = {
  useRemote?: boolean
}

export function useCanvases(workspaceId: string, options: Options = {}) {
  const useRemote = Boolean(options.useRemote && canvasApiService.isEnabled())

  const [canvases, setCanvases] = useState<Canvas[]>(() =>
    useRemote ? [] : localCanvasRepository.loadCanvases(workspaceId),
  )
  const [loading, setLoading] = useState<boolean>(useRemote)

  useEffect(() => {
    if (!useRemote) {
      localCanvasRepository.saveCanvases(workspaceId, canvases)
    }
  }, [useRemote, workspaceId, canvases])

  useEffect(() => {
    if (!useRemote) return
    let active = true

    void canvasApiService
      .listCanvases(workspaceId)
      .then((list) => {
        if (!active) return
        setCanvases(list)
      })
      .catch((error) => {
        console.error('Could not load remote canvases:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [useRemote, workspaceId])

  const createCanvas = useCallback(
    async (name: string): Promise<Canvas> => {
      if (useRemote) {
        const created = await canvasApiService.createCanvas(workspaceId, name)
        setCanvases((current) => [created, ...current])
        return created
      }

      const canvas = createCanvasRecord(workspaceId, name)
      setCanvases((current) => [canvas, ...current])
      return canvas
    },
    [useRemote, workspaceId],
  )

  const renameCanvas = useCallback(
    async (canvasId: string, name: string): Promise<void> => {
      const trimmed = name.trim()
      if (!trimmed) return

      if (useRemote) {
        const updated = await canvasApiService.renameCanvas(canvasId, trimmed)
        setCanvases((current) =>
          current.map((c) => (c.id === canvasId ? updated : c)),
        )
        return
      }

      setCanvases((current) =>
        current.map((canvas) =>
          canvas.id === canvasId
            ? { ...canvas, name: trimmed, updatedAt: new Date().toISOString() }
            : canvas,
        ),
      )
    },
    [useRemote],
  )

  const touchCanvas = useCallback((canvasId: string) => {
    setCanvases((current) =>
      current.map((canvas) =>
        canvas.id === canvasId
          ? { ...canvas, updatedAt: new Date().toISOString() }
          : canvas,
      ),
    )
  }, [])

  const deleteCanvas = useCallback(
    async (canvasId: string): Promise<void> => {
      if (useRemote) {
        await canvasApiService.deleteCanvas(canvasId)
        setCanvases((current) => current.filter((c) => c.id !== canvasId))
        return
      }

      localCanvasRepository.deleteCanvasObjects(canvasId)
      setCanvases((current) =>
        current.filter((canvas) => canvas.id !== canvasId),
      )
    },
    [useRemote],
  )

  const getCanvas = useCallback(
    (canvasId: string) =>
      canvases.find((canvas) => canvas.id === canvasId),
    [canvases],
  )

  return {
    canvases,
    loading,
    createCanvas,
    renameCanvas,
    touchCanvas,
    deleteCanvas,
    getCanvas,
  }
}
