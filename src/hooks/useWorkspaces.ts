import { useCallback, useEffect, useState } from 'react'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import {
  createLocalWorkspace,
  localWorkspaceRepository,
  workspaceApiService,
} from '../services/workspaceService'
import { localCanvasRepository } from '../services/canvasService'

type Options = {
  useRemote?: boolean
}

export function useWorkspaces(options: Options = {}) {
  const useRemote = Boolean(options.useRemote && workspaceApiService.isEnabled())

  const [workspaces, setWorkspaces] = useState<Workspace[]>(() =>
    useRemote ? [] : localWorkspaceRepository.loadAll(),
  )
  const [loading, setLoading] = useState<boolean>(useRemote)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!useRemote) {
      localWorkspaceRepository.saveAll(workspaces)
    }
  }, [useRemote, workspaces])

  useEffect(() => {
    if (!useRemote) return

    let active = true

    void workspaceApiService
      .listWorkspaces()
      .then((remote) => {
        if (!active) return
        setWorkspaces(remote)
      })
      .catch((err: unknown) => {
        if (!active) return
        setWorkspaces([])
        const msg =
          err instanceof Error ? err.message : 'Failed to load workspaces.'
        setError(msg)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [useRemote])

  const createWorkspace = useCallback(
    async (input: WorkspaceInput): Promise<Workspace> => {
      if (useRemote) {
        const created = await workspaceApiService.createWorkspace(input)
        setWorkspaces((current) => [created, ...current])
        return created
      }

      const workspace = createLocalWorkspace(input)
      setWorkspaces((current) => [workspace, ...current])
      return workspace
    },
    [useRemote],
  )

  const updateWorkspace = useCallback(
    async (id: string, input: WorkspaceInput): Promise<void> => {
      if (useRemote) {
        const updated = await workspaceApiService.updateWorkspace(id, input)
        setWorkspaces((current) =>
          current.map((w) => (w.id === id ? updated : w)),
        )
        return
      }

      setWorkspaces((current) =>
        current.map((workspace) =>
          workspace.id === id
            ? { ...workspace, ...input, updated: 'Just now' }
            : workspace,
        ),
      )
    },
    [useRemote],
  )

  const deleteWorkspace = useCallback(
    async (id: string): Promise<void> => {
      if (useRemote) {
        await workspaceApiService.deleteWorkspace(id)
        setWorkspaces((current) => current.filter((w) => w.id !== id))
        return
      }

      localCanvasRepository.deleteWorkspaceCanvases(id)
      setWorkspaces((current) =>
        current.filter((workspace) => workspace.id !== id),
      )
    },
    [useRemote],
  )

  const toggleFavorite = useCallback(
    async (id: string): Promise<void> => {
      const target = workspaces.find((w) => w.id === id)
      if (!target) return

      if (useRemote) {
        const nextStarred = !target.starred
        setWorkspaces((current) =>
          current.map((w) => (w.id === id ? { ...w, starred: nextStarred } : w)),
        )
        try {
          const updated = await workspaceApiService.updateWorkspace(id, {
            starred: nextStarred,
          })
          setWorkspaces((current) =>
            current.map((w) => (w.id === id ? updated : w)),
          )
        } catch (err) {
          setWorkspaces((current) =>
            current.map((w) =>
              w.id === id ? { ...w, starred: target.starred } : w,
            ),
          )
          throw err
        }
        return
      }

      setWorkspaces((current) =>
        current.map((workspace) =>
          workspace.id === id
            ? { ...workspace, starred: !workspace.starred }
            : workspace,
        ),
      )
    },
    [useRemote, workspaces],
  )

  const getWorkspace = useCallback(
    (id: string) => workspaces.find((workspace) => workspace.id === id),
    [workspaces],
  )

  return {
    workspaces,
    loading,
    error,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    toggleFavorite,
    getWorkspace,
  }
}
