import { useCallback, useEffect, useState } from 'react'
import type { CanvasObject } from '../types/canvas'
import {
  canvasApiService,
  localCanvasRepository,
} from '../services/canvasService'
import { resolveConnectorEndpoints } from '../utils/canvasGeometry'

const MAX_HISTORY = 50

type HistoryState = {
  objects: CanvasObject[]
  past: CanvasObject[][]
  future: CanvasObject[][]
}

type Options = {
  useRemote?: boolean
  onConflict?: (message: string) => void
  onMutate?: () => void
}

export function useCanvasObjects(
  canvasId: string,
  options: Options = {},
) {
  const { useRemote = false, onConflict, onMutate } = options

  const [state, setState] = useState<HistoryState>(() => ({
    objects: useRemote ? [] : localCanvasRepository.loadObjects(canvasId),
    past: [],
    future: [],
  }))

  useEffect(() => {
    if (!useRemote) {
      localCanvasRepository.saveObjects(canvasId, state.objects)
    }
  }, [useRemote, canvasId, state.objects])

  useEffect(() => {
    if (!useRemote) return
    let active = true

    void canvasApiService
      .listObjects(canvasId)
      .then((remoteObjects) => {
        if (!active) return
        setState({ objects: remoteObjects, past: [], future: [] })
      })
      .catch((error) => {
        console.error('Could not load remote canvas objects:', error)
      })

    return () => {
      active = false
    }
  }, [useRemote, canvasId])

  const replaceAllObjects = useCallback((nextObjects: CanvasObject[]) => {
    setState((prev) => ({
      ...prev,
      objects: nextObjects,
    }))
  }, [])

  const applyRemoteObjectUpsert = useCallback((remoteObj: CanvasObject) => {
    setState((prev) => {
      const exists = prev.objects.some((o) => o.id === remoteObj.id)
      return {
        ...prev,
        objects: exists
          ? prev.objects.map((o) => (o.id === remoteObj.id ? remoteObj : o))
          : [...prev.objects, remoteObj],
      }
    })
  }, [])

  const applyRemoteObjectDelete = useCallback((objectId: string) => {
    setState((prev) => ({
      ...prev,
      objects: prev.objects.filter((o) => o.id !== objectId),
    }))
  }, [])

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
    (obj: CanvasObject, skipRemote = false) => {
      const localObj = { ...obj, version: obj.version ?? 1 }
      commitObjects((current) => [...current, localObj])

      if (!skipRemote && useRemote && canvasApiService.isEnabled()) {
        void canvasApiService
          .createObject(canvasId, localObj)
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              objects: prev.objects.map((item) =>
                item.id === localObj.id ? saved : item,
              ),
            }))
          })
          .catch((error) => {
            console.error('Failed to persist object creation:', error)
          })
      }
    },
    [canvasId, commitObjects, useRemote],
  )

  const updateObject = useCallback(
    (
      id: string,
      patch: Partial<CanvasObject>,
      commit = true,
      skipRemote = false,
    ) => {
      const currentTarget = state.objects.find((o) => o.id === id)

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

        if (!skipRemote && useRemote && canvasApiService.isEnabled() && currentTarget) {
          void canvasApiService
            .updateObject(canvasId, currentTarget, patch)
            .then((result) => {
              if (result.conflict) {
                applyRemoteObjectUpsert(result.latestObject)
                onConflict?.(result.message)
              } else {
                applyRemoteObjectUpsert(result.object)
              }
            })
            .catch((error) => {
              console.error('Failed to persist object update:', error)
            })
        }
      } else {
        previewObjects(updater)
      }
    },
    [
      applyRemoteObjectUpsert,
      canvasId,
      commitObjects,
      onConflict,
      previewObjects,
      state.objects,
      useRemote,
    ],
  )

  const deleteObjects = useCallback(
    (ids: string[], skipRemote = false) => {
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

      if (!skipRemote && useRemote && canvasApiService.isEnabled()) {
        for (const id of ids) {
          void canvasApiService.deleteObject(canvasId, id).catch((error) => {
            console.error('Failed to delete remote object:', error)
          })
        }
      }
    },
    [canvasId, commitObjects, useRemote],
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
    replaceAllObjects,
    applyRemoteObjectUpsert,
    applyRemoteObjectDelete,
    undo,
    redo,
  }
}
