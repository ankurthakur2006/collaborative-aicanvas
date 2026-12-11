import { useEffect, useState } from 'react'
import type { Workspace, WorkspaceInput } from '../types/workspace'
import {
  createLocalWorkspace,
  localWorkspaceRepository,
} from '../services/workspaceService'
import { localCanvasRepository } from '../services/canvasService'

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() =>
    localWorkspaceRepository.loadAll(),
  )

  useEffect(() => {
    localWorkspaceRepository.saveAll(workspaces)
  }, [workspaces])

  const createWorkspace = (input: WorkspaceInput) => {
    const workspace = createLocalWorkspace(input)
    setWorkspaces((current) => [workspace, ...current])
    return workspace
  }

  const updateWorkspace = (id: string, input: WorkspaceInput) => {
    setWorkspaces((current) =>
      current.map((workspace) =>
        workspace.id === id
          ? { ...workspace, ...input, updated: 'Just now' }
          : workspace,
      ),
    )
  }

  const deleteWorkspace = (id: string) => {
    localCanvasRepository.deleteWorkspaceCanvases(id)
    setWorkspaces((current) =>
      current.filter((workspace) => workspace.id !== id),
    )
  }

  const toggleFavorite = (id: string) => {
    setWorkspaces((current) =>
      current.map((workspace) =>
        workspace.id === id
          ? { ...workspace, starred: !workspace.starred }
          : workspace,
      ),
    )
  }

  const getWorkspace = (id: string) =>
    workspaces.find((workspace) => workspace.id === id)

  return {
    workspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    toggleFavorite,
    getWorkspace,
  }
}
