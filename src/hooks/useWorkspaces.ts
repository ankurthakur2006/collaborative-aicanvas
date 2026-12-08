
import { useEffect, useState } from 'react'
import {
  INITIAL_WORKSPACES,
  type Workspace,
  type WorkspaceInput,
} from '../types/workspace'

const STORAGE_KEY = 'aicanvas-workspaces'

function loadWorkspaces(): Workspace[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      const parsed: unknown = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed as Workspace[]
      }
    }
  } catch (error) {
    console.error('Could not load workspaces:', error)
  }

  return INITIAL_WORKSPACES
}

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(loadWorkspaces)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces))
    } catch (error) {
      console.error('Could not save workspaces:', error)
    }
  }, [workspaces])

  const createWorkspace = (input: WorkspaceInput) => {
    const workspace: Workspace = {
      ...input,
      id: crypto.randomUUID(),
      updated: 'Just now',
      members: 1,
      starred: false,
      createdAt: new Date().toISOString(),
    }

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
