import { apiRequest, isBackendConfigured } from './apiClient'
import {
  INITIAL_WORKSPACES,
  WORKSPACE_COLORS,
  type Workspace,
  type WorkspaceInput,
  type WorkspaceMember,
  type WorkspaceMemberInviteInput,
  type WorkspaceRole,
} from '../types/workspace'

const WORKSPACE_STORAGE_KEY = 'aicanvas-workspaces'

type BackendWorkspaceDto = {
  id: string
  name: string
  description?: string | null
  color?: string
  members?: number
  starred?: boolean
  role?: WorkspaceRole
  createdAt?: string
  updatedAt?: string
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return 'Just now'
  const ts = Date.parse(iso)
  if (Number.isNaN(ts)) return iso

  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay}d ago`
}

function resolveWorkspaceColorClass(rawColor?: string): string {
  if (!rawColor) return WORKSPACE_COLORS[0].value
  if (!rawColor.startsWith('#')) return rawColor

  const hex = rawColor.toLowerCase()
  if (hex.includes('6366f1') || hex.includes('8b5cf6') || hex.includes('7c3aed')) {
    return WORKSPACE_COLORS[1].value
  }
  if (hex.includes('0284c7') || hex.includes('38bdf8') || hex.includes('3b82f6')) {
    return WORKSPACE_COLORS[2].value
  }
  if (hex.includes('10b981') || hex.includes('059669') || hex.includes('22c55e')) {
    return WORKSPACE_COLORS[3].value
  }
  if (hex.includes('f43f5e') || hex.includes('e11d48') || hex.includes('ec4899')) {
    return WORKSPACE_COLORS[4].value
  }
  return WORKSPACE_COLORS[0].value
}

export function fromBackendWorkspace(dto: BackendWorkspaceDto): Workspace {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description ?? '',
    color: resolveWorkspaceColorClass(dto.color),
    members: typeof dto.members === 'number' ? dto.members : 1,
    starred: Boolean(dto.starred),
    createdAt: dto.createdAt ?? new Date().toISOString(),
    updatedAt: dto.updatedAt,
    updated: formatRelativeTime(dto.updatedAt ?? dto.createdAt),
    role: dto.role,
  }
}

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
    role: 'owner',
  }
}

export const workspaceApiService = {
  isEnabled(): boolean {
    return isBackendConfigured()
  },

  async listWorkspaces(): Promise<Workspace[]> {
    const dtos = await apiRequest<BackendWorkspaceDto[]>('/workspaces', {
      method: 'GET',
    })
    return dtos.map(fromBackendWorkspace)
  },

  async createWorkspace(input: WorkspaceInput): Promise<Workspace> {
    const dto = await apiRequest<BackendWorkspaceDto>('/workspaces', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return fromBackendWorkspace(dto)
  },

  async updateWorkspace(
    id: string,
    patch: Partial<WorkspaceInput> & { starred?: boolean },
  ): Promise<Workspace> {
    const dto = await apiRequest<BackendWorkspaceDto>(`/workspaces/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    })
    return fromBackendWorkspace(dto)
  },

  async deleteWorkspace(id: string): Promise<void> {
    await apiRequest<unknown>(`/workspaces/${id}`, {
      method: 'DELETE',
    })
  },

  async listMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    return apiRequest<WorkspaceMember[]>(`/workspaces/${workspaceId}/members`, {
      method: 'GET',
    })
  },

  async inviteMember(
    workspaceId: string,
    input: WorkspaceMemberInviteInput,
  ): Promise<WorkspaceMember> {
    return apiRequest<WorkspaceMember>(`/workspaces/${workspaceId}/members`, {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  async updateMemberRole(
    workspaceId: string,
    memberId: string,
    role: WorkspaceRole,
  ): Promise<WorkspaceMember> {
    return apiRequest<WorkspaceMember>(
      `/workspaces/${workspaceId}/members/${memberId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
    )
  },

  async removeMember(workspaceId: string, memberId: string): Promise<void> {
    await apiRequest<unknown>(
      `/workspaces/${workspaceId}/members/${memberId}`,
      {
        method: 'DELETE',
      },
    )
  },
}
