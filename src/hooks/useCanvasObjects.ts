import { useCallback, useEffect, useState } from 'react'
import type { CanvasObject } from '../types/canvas'
import { localCanvasRepository } from '../services/canvasService'
import { resolveConnectorEndpoints } from '../utils/canvasGeometry'

const MAX_HISTORY = 50

type HistoryState = {
  objects: CanvasObject[]
  past: CanvasObject[][]
  future: CanvasObject[][]
}

export function useCanvasObjects(
  canvasId: string,
  onMutate?: () => void,
) {
  const [state, setState] = useState<HistoryState>(() => ({
    objects: localCanvasRepository.loadObjects(canvasId),
    past: [],
    future: [],
  }))

  useEffect(() => {
    localCanvasRepository.saveObjects(canvasId, state.objects)
  }, [canvasId, state.objects])

  const commitObjects = useCallback(
    (updater: (current: CanvasObject[]) => CanvasObject[]) => {
      setState((prev) => {
        const nextObjects = updater(prev.objects)
        if (nextObjects === prev.objects) return prev
        return {
          objects: nextObjects,
          past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.objects],
          future: [],
        }
      })
      onMutate?.()
    },
    [onMutate],
  )

  const previewObjects = useCallback(
    (updater: (current: CanvasObject[]) => CanvasObject[]) => {
      setState((prev) => ({
        ...prev,
        objects: updater(prev.objects),
      }))
    },
    [],
  )

  const pushHistorySnapshot = useCallback(
    (snapshot: CanvasObject[]) => {
      setState((prev) => ({
        ...prev,
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }))
      onMutate?.()
    },
    [onMutate],
  )

  const addObject = useCallback(
    (obj: CanvasObject) => {
      commitObjects((current) => [...current, obj])
    },
    [commitObjects],
  )

  const updateObject = useCallback(
    (id: string, patch: Partial<CanvasObject>, commit = true) => {
      const updater = (current: CanvasObject[]) =>
        current.map((obj) =>
          obj.id === id
            ? ({
                ...obj,
                ...patch,
                updatedAt: new Date().toISOString(),
              } as CanvasObject)
            : obj,
        )

      if (commit) {
        commitObjects(updater)
      } else {
        previewObjects(updater)
      }
    },
    [commitObjects, previewObjects],
  )

  const deleteObjects = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return
      const idSet = new Set(ids)

      commitObjects((current) => {
        const objectsById = new Map(current.map((obj) => [obj.id, obj]))

        return current
          .filter((obj) => !idSet.has(obj.id))
          .map((obj) => {
            if (obj.type !== 'connector') return obj
            const fromDeleted = obj.fromId && idSet.has(obj.fromId)
            const toDeleted = obj.toId && idSet.has(obj.toId)
            if (!fromDeleted && !toDeleted) return obj

            const resolved = resolveConnectorEndpoints(obj, objectsById)
            return {
              ...obj,
              fromId: fromDeleted ? undefined : obj.fromId,
              toId: toDeleted ? undefined : obj.toId,
              startX: resolved.start.x,
              startY: resolved.start.y,
              endX: resolved.end.x,
              endY: resolved.end.y,
              updatedAt: new Date().toISOString(),
            }
          })
      })
    },
    [commitObjects],
  )

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.past.length === 0) return prev
      const previous = prev.past[prev.past.length - 1]
      return {
        objects: previous,
        past: prev.past.slice(0, -1),
        future: [prev.objects, ...prev.future],
      }
    })
    onMutate?.()
  }, [onMutate])

  const redo = useCallback(() => {
    setState((prev) => {
      if (prev.future.length === 0) return prev
      const next = prev.future[0]
      return {
        objects: next,
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.objects],
        future: prev.future.slice(1),
      }
    })
    onMutate?.()
  }, [onMutate])

  return {
    objects: state.objects,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    addObject,
    updateObject,
    deleteObjects,
    commitObjects,
    previewObjects,
    pushHistorySnapshot,
    undo,
    redo,
  }
}
