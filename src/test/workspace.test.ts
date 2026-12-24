import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetApiClientState, setAuthToken } from '../services/apiClient'
import { workspaceApiService } from '../services/workspaceService'
import {
  canDeleteWorkspace,
  canEditCanvasContent,
  canEditWorkspaceDetails,
  canManageMembers,
} from '../types/workspace'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Workspace API & Permissions', () => {
  beforeEach(() => {
    resetApiClientState()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5001/api')
    setAuthToken('valid-jwt')
  })

  it('lists, creates, updates, and deletes workspaces via REST endpoints', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      const method = init?.method ?? 'GET'

      if (url.endsWith('/workspaces') && method === 'GET') {
        return jsonResponse({
          success: true,
          data: [
            {
              id: 'ws-1',
              name: 'Product Brainstorm',
              description: 'Roadmap',
              color: '#0DAB9B',
              members: 2,
              starred: true,
              role: 'owner',
            },
          ],
        })
      }

      if (url.endsWith('/workspaces') && method === 'POST') {
        return jsonResponse({
          success: true,
          data: {
            id: 'ws-2',
            name: 'New Board',
            description: 'Desc',
            color: '#0DAB9B',
            members: 1,
            starred: false,
            role: 'owner',
          },
        }, 201)
      }

      if (url.endsWith('/workspaces/ws-2') && method === 'PATCH') {
        return jsonResponse({
          success: true,
          data: {
            id: 'ws-2',
            name: 'Renamed Board',
            description: 'Desc',
            color: '#0DAB9B',
            members: 1,
            starred: true,
            role: 'owner',
          },
        })
      }

      if (url.endsWith('/workspaces/ws-2') && method === 'DELETE') {
        return jsonResponse({ success: true, data: { deleted: true } })
      }

      return jsonResponse({}, 404)
    })

    const list = await workspaceApiService.listWorkspaces()
    expect(list).toHaveLength(1)
    expect(list[0].id).toBe('ws-1')

    const created = await workspaceApiService.createWorkspace({
      name: 'New Board',
      description: 'Desc',
      color: '#0DAB9B',
    })
    expect(created.id).toBe('ws-2')

    const updated = await workspaceApiService.updateWorkspace('ws-2', {
      name: 'Renamed Board',
      starred: true,
    })
    expect(updated.name).toBe('Renamed Board')
    expect(updated.starred).toBe(true)

    await workspaceApiService.deleteWorkspace('ws-2')
    expect(fetchSpy).toHaveBeenCalledTimes(4)
  })

  it('lists, invites, updates roles, and removes workspace members', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      const method = init?.method ?? 'GET'

      if (url.endsWith('/workspaces/ws-1/members') && method === 'GET') {
        return jsonResponse({
          success: true,
          data: [
            {
              id: 'm1',
              userId: 'u1',
              name: 'Ayush',
              email: 'ayush@example.com',
              role: 'owner',
              joinedAt: '2026-12-09T10:00:00.000Z',
            },
          ],
        })
      }

      if (url.endsWith('/workspaces/ws-1/members') && method === 'POST') {
        return jsonResponse({
          success: true,
          data: {
            id: 'm2',
            userId: 'u2',
            name: 'Ankur',
            email: 'ankur@example.com',
            role: 'editor',
            joinedAt: '2026-12-10T10:00:00.000Z',
          },
        }, 201)
      }

      if (url.endsWith('/workspaces/ws-1/members/m2') && method === 'PATCH') {
        return jsonResponse({
          success: true,
          data: {
            id: 'm2',
            userId: 'u2',
            name: 'Ankur',
            email: 'ankur@example.com',
            role: 'viewer',
            joinedAt: '2026-12-10T10:00:00.000Z',
          },
        })
      }

      if (url.endsWith('/workspaces/ws-1/members/m2') && method === 'DELETE') {
        return jsonResponse({ success: true, data: { removed: true } })
      }

      return jsonResponse({}, 404)
    })

    const members = await workspaceApiService.listMembers('ws-1')
    expect(members).toHaveLength(1)

    const invited = await workspaceApiService.inviteMember('ws-1', {
      email: 'ankur@example.com',
      role: 'editor',
    })
    expect(invited.role).toBe('editor')

    const updated = await workspaceApiService.updateMemberRole('ws-1', 'm2', 'viewer')
    expect(updated.role).toBe('viewer')

    await expect(
      workspaceApiService.removeMember('ws-1', 'm2'),
    ).resolves.toBeUndefined()
  })

  it('enforces owner, editor, and viewer permission rules', () => {
    expect(canEditWorkspaceDetails('owner')).toBe(true)
    expect(canManageMembers('owner')).toBe(true)
    expect(canDeleteWorkspace('owner')).toBe(true)
    expect(canEditCanvasContent('owner')).toBe(true)

    expect(canEditWorkspaceDetails('editor')).toBe(false)
    expect(canManageMembers('editor')).toBe(false)
    expect(canDeleteWorkspace('editor')).toBe(false)
    expect(canEditCanvasContent('editor')).toBe(true)

    expect(canEditWorkspaceDetails('viewer')).toBe(false)
    expect(canManageMembers('viewer')).toBe(false)
    expect(canDeleteWorkspace('viewer')).toBe(false)
    expect(canEditCanvasContent('viewer')).toBe(false)
  })
})
