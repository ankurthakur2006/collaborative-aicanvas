import {
  INITIAL_WORKSPACES,
  type Workspace,
  type WorkspaceInput,
} from '../types/workspace'

const WORKSPACE_STORAGE_KEY = 'aicanvas-workspaces'

/**
 * Persistence boundary for workspaces.
 * Currently backed by localStorage; ready to swap or sync with REST + Socket.IO services.
 */
export interface WorkspaceRepository {
  loadAll: () => Workspace[]
  saveAll: (workspaces: Workspace[]) => void
}

export const localWorkspaceRepository: WorkspaceRepository = {
  loadAll(): Workspace[] {
    try {
      const stored = localStorage.getItem(WORKSPACE_STORAGE_KEY)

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
  },

  saveAll(workspaces: Workspace[]): void {
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspaces))
    } catch (error) {
      console.error('Could not save workspaces:', error)
    }
  },
}

export function createLocalWorkspace(input: WorkspaceInput): Workspace {
  return {
    ...input,
    id: crypto.randomUUID(),
    updated: 'Just now',
    members: 1,
    starred: false,
    createdAt: new Date().toISOString(),
  }
}
